import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
export default function Editor(){
  const router = useRouter();
  const [id,setId]=useState(null); const [data,setData]=useState({background:{url:'',opacity:0.25},logoUrl:'',buttons:[],contact:{},services:[]});
  useEffect(()=>{ if(typeof window!=='undefined' && localStorage.getItem('nfc_admin')!=='ok') router.push('/admin/login'); const q=new URLSearchParams(window.location.search); const cid=q.get('card'); if(!cid){ alert('Sem card id'); router.push('/admin/panel'); return; } setId(cid); fetch(`/api/card-data?id=${cid}`).then(r=>r.json()).then(j=>{ if(j.data) setData(j.data) }) },[]);

  async function uploadToDataUrl(file){ return new Promise((res,rej)=>{ const rdr=new FileReader(); rdr.onload=()=>res(rdr.result); rdr.onerror=rej; rdr.readAsDataURL(file); }); }

  function addButton(){ const b = data.buttons || []; b.push({text:'Novo',link:'',iconBase64:''}); setData({...data, buttons:b}); }
  function addService(){ const s = data.services||[]; s.push({title:'Serviço',description:'',price:'',images:[]}); setData({...data, services:s}); }

  async function save(){ try{ document.getElementById('status').innerText='Salvando...'; // collect fields
      data.contact.name=document.getElementById('contactName').value;
      data.contact.company=document.getElementById('contactCompany').value;
      data.contact.phone=document.getElementById('contactPhone').value;
      data.contact.email=document.getElementById('contactEmail').value;
      data.contact.address=document.getElementById('contactAddress').value;
      data.contact.notes=document.getElementById('contactNotes').value;
      data.background.opacity=Number(document.getElementById('bgOpacity').value)||0.25;
      // uploads
      const bgf=document.getElementById('bgFile').files[0]; if(bgf){ data.background.url=await uploadToDataUrl(bgf) }
      const logf=document.getElementById('logoFile').files[0]; if(logf){ data.logoUrl=await uploadToDataUrl(logf) }
      // buttons inputs
      document.querySelectorAll('.btn-text').forEach((el,i)=> data.buttons[i].text=el.value);
      document.querySelectorAll('.btn-link').forEach((el,i)=> data.buttons[i].link=el.value);
      // button icons
      const icons=document.querySelectorAll('.btn-icon'); for(let i=0;i<icons.length;i++){ const f=icons[i].files[0]; if(f){ data.buttons[i].iconBase64=await uploadToDataUrl(f) } }
      // services inputs & imgs
      document.querySelectorAll('.svc-title').forEach((el,i)=> data.services[i].title=el.value);
      document.querySelectorAll('.svc-desc').forEach((el,i)=> data.services[i].description=el.value);
      document.querySelectorAll('.svc-price').forEach((el,i)=> data.services[i].price=el.value);
      const svcImgs=document.querySelectorAll('.svc-img'); for(let k=0;k<svcImgs.length;k++){ const f=svcImgs[k].files[0]; if(f){ data.services[k].images = data.services[k].images || []; data.services[k].images.push(await uploadToDataUrl(f)); } }
      // send to api to save
      await fetch('/api/save-card',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id, data})});
      document.getElementById('status').innerText='Salvo com sucesso!';
    }catch(e){ alert('Erro:'+e.message); document.getElementById('status').innerText=''; } }

  async function publicar(){
    document.getElementById('status').innerText='Gerando HTML...';
    // prepare data with base64 images already in data
    const cardData = data;
    // generate HTML (simple template)
    const html = generateHtml(cardData);
    document.getElementById('status').innerText='Enviando para publicar...';
    const resp = await fetch('/api/publish',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id, html})});
    const j = await resp.json();
    if(j.ok){ document.getElementById('status').innerHTML = 'Publicado! Link: <a href="'+j.url+'" target="_blank">'+j.url+'</a>' } else { alert('Erro ao publicar: '+JSON.stringify(j)); }
  }

  function generateHtml(d){
    const bgStyle = d.background?.url ? `background-image:url('${d.background.url}');` : '';
    const logoTag = d.logoUrl? `<img src="${d.logoUrl}" style="width:120px;height:120px;border-radius:50%;">` : '';
    const buttons = (d.buttons||[]).map(b=>`<a href="${b.link||'#'}" style="display:block;padding:12px;margin:8px 0;border-radius:8px;background:#fff;text-decoration:none;color:#111;"><img src="${b.iconBase64||b.icon||''}" style="width:28px;height:28px;vertical-align:middle;margin-right:8px">${b.text||''}</a>`).join('');
    const services = (d.services||[]).map(s=>`<div style="margin-top:12px;padding:12px;border-radius:8px;background:#f8fafc;"><div style="font-weight:600">${s.title}</div><div style="color:#555">${s.description}</div>${(s.images||[]).map(img=>`<img src="${img}" style="width:100%;height:150px;object-fit:cover;margin-top:8px;border-radius:8px;">`).join('')}<div style="margin-top:8px;font-weight:700">Valor: R$ ${s.price||'--'}</div></div>`).join('');
    return `<!doctype html><html><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'><title>${d.contact?.name||'Cartao'}</title></head><body style="font-family:Arial,Helvetica,sans-serif;margin:0;padding:0;background:#f3f4f6;"><div style="max-width:480px;margin:24px auto;"><div style="height:260px;${bgStyle};background-size:cover;border-radius:12px;"></div><div style="text-align:center;margin-top:-60px;">${logoTag}</div><div style="padding:16px;background:#fff;border-radius:12px;margin-top:12px;">${buttons}<div style="margin-top:12px;color:#666"><div style="font-weight:700">${d.contact?.name||''}</div><div>${d.contact?.company||''}</div><div>Tel: ${d.contact?.phone||''}</div><div>Email: ${d.contact?.email||''}</div></div>${services}</div></div></body></html>`;
  }

  return (<div className="container"><h2>Editando: {id}</h2><div className="card"><label>Imagem de fundo</label><input id="bgFile" type="file" accept="image/*" /><br/><label>Opacidade</label><input id="bgOpacity" defaultValue={data.background?.opacity||0.25} /><br/><label>Logo</label><input id="logoFile" type="file" accept="image/*" /><br/><h3>Contato</h3><input id="contactName" className="input" defaultValue={data.contact?.name||''} placeholder="Nome" /><input id="contactCompany" className="input" defaultValue={data.contact?.company||''} placeholder="Empresa" /><input id="contactPhone" className="input" defaultValue={data.contact?.phone||''} placeholder="Telefone" /><input id="contactEmail" className="input" defaultValue={data.contact?.email||''} placeholder="Email" /><input id="contactAddress" className="input" defaultValue={data.contact?.address||''} placeholder="Endereço" /><textarea id="contactNotes" className="input" defaultValue={data.contact?.notes||''} placeholder="Observações"></textarea><h3>Botoões</h3>{(data.buttons||[]).map((b,idx)=>(<div key={idx} style={{marginBottom:8}}><input className="btn-text input" defaultValue={b.text||''} /><input className="btn-link input" defaultValue={b.link||''} /><input className="btn-icon input" type="file" data-idx={idx} accept="image/*" /></div>))}<button className="btn" onClick={addButton}>+ Adicionar botão</button><h3>Serviços</h3>{(data.services||[]).map((s,si)=>(<div key={si} style={{marginBottom:12}}><input className="svc-title input" defaultValue={s.title||''} /><textarea className="svc-desc input" defaultValue={s.description||''} /><input className="svc-price input" defaultValue={s.price||''} /><input className="svc-img input" data-sidx={si} type="file" accept="image/*" /><div style={{display:'flex',gap:8,marginTop:8}}>{(s.images||[]).map((u,ui)=>(<img key={ui} src={u} style={{width:100,height:70,objectFit:'cover',borderRadius:8}/>))}</div></div>))}<button className="btn" onClick={addService}>+ Adicionar serviço</button><div style={{marginTop:12}}><button className="btn" onClick={save}>Salvar</button><button style={{marginLeft:8}} className="btn" onClick={publicar}>Publicar</button></div><div id="status" className="status"></div></div></div>)
}
