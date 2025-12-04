// pages/api/save-card.js
import fs from 'fs';
import path from 'path';
export default function handler(req,res){
  const base = path.join(process.cwd(),'data');
  if(!fs.existsSync(base)) fs.mkdirSync(base,{recursive:true});
  const { id, data } = req.body;
  if(!id) return res.status(400).json({error:'id missing'});
  fs.writeFileSync(path.join(base, id+'.json'), JSON.stringify(data,null,2),'utf8');
  return res.status(200).json({ok:true});
}
