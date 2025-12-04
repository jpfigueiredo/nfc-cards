// pages/api/publish.js
import fs from 'fs';
import path from 'path';
import fetch from 'node-fetch';
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const GITHUB_REPO = process.env.GITHUB_REPO;
const GITHUB_BRANCH = process.env.GITHUB_BRANCH || 'gh-pages';

// helper to write locally into public/cards/{id}/index.html
function writeLocal(id, html){
  const outDir = path.join(process.cwd(),'public','cards',id);
  if(!fs.existsSync(outDir)) fs.mkdirSync(outDir,{recursive:true});
  fs.writeFileSync(path.join(outDir,'index.html'), html, 'utf8');
  return `/cards/${id}/index.html`;
}

async function getFileSha(repo, branch, pathFile){
  const url = `https://api.github.com/repos/${repo}/contents/${pathFile}?ref=${branch}`;
  const res = await fetch(url, { headers: { Authorization: `token ${GITHUB_TOKEN}`, 'User-Agent':'nfc-publisher' } });
  if(res.status===200){ const j = await res.json(); return j.sha; }
  return null;
}

export default async function handler(req,res){
  if(req.method!=='POST') return res.status(405).json({error:'method'});
  const { id, html } = req.body;
  if(!id || !html) return res.status(400).json({error:'id/html missing'});

  // If GITHUB_TOKEN + GITHUB_REPO present -> publish via GitHub API to gh-pages branch
  if(GITHUB_TOKEN && GITHUB_REPO){
    try{
      const pathFile = `cards/${id}/index.html`;
      const sha = await getFileSha(GITHUB_REPO, GITHUB_BRANCH, pathFile);
      const content = Buffer.from(html,'utf8').toString('base64');
      const body = { message: sha ? `Atualiza cartao ${id}` : `Cria cartao ${id}`, content, branch: GITHUB_BRANCH };
      if(sha) body.sha = sha;
      const url = `https://api.github.com/repos/${GITHUB_REPO}/contents/${pathFile}`;
      const r = await fetch(url, { method:'PUT', headers:{ Authorization:`token ${GITHUB_TOKEN}`, 'User-Agent':'nfc-publisher', 'Content-Type':'application/json' }, body: JSON.stringify(body) });
      const j = await r.json();
      if(!r.ok) return res.status(500).json({error:'github error', details:j});
      const [user,repo] = GITHUB_REPO.split('/');
      const publicUrl = `https://${user}.github.io/${repo}/cards/${id}/`;
      return res.status(200).json({ok:true, url:publicUrl, github:j});
    }catch(e){ return res.status(500).json({error:'github publish failed', details:e.message}); }
  }

  // fallback: write locally to public/cards
  try{
    const rel = writeLocal(id, html);
    const publicUrl = `${req.headers['x-forwarded-proto']||'http'}://${req.headers.host}${rel}`;
    return res.status(200).json({ok:true, url:publicUrl});
  }catch(e){
    return res.status(500).json({error:'local write failed', details:e.message});
  }
}
