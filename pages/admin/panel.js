import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
export default function Panel(){
  const [cards,setCards]=useState([]); const router=useRouter();
  useEffect(()=>{ if(typeof window!=='undefined'){ if(localStorage.getItem('nfc_admin')!=='ok') router.push('/admin/login'); } loadList(); },[]);
  function loadList(){ // load from local data folder listing
    fetch('/api/list-published').then(r=>r.json()).then(j=>setCards(j.cards||[])).catch(()=>setCards([]));
  }
  return (<div className="container"><div style={{display:'flex',justifyContent:'space-between'}}><h1>Painel Admin</h1><div><button className="btn" onClick={()=>{ localStorage.removeItem('nfc_admin'); router.push('/admin/login') }}>Sair</button></div></div><div style={{marginTop:16}}><button className="btn" onClick={()=>{ const id=prompt('ID do novo cartão (ex: cartao1)'); if(id) { fetch('/api/create-card',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id})}).then(()=>loadList()) } }}>+ Novo Cartão</button></div><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(240px,1fr))',gap:12,marginTop:16}}>{cards.map(c=>(<div key={c} className='card'><h3>{c}</h3><div className='muted'>{c}</div><div style={{marginTop:10}}><button className='btn' onClick={()=>router.push(`/admin/editor?card=${c}`)}>Editar</button><button style={{marginLeft:8,background:'#ef4444'}} onClick={()=>{ if(confirm('Excluir '+c+'?')) fetch('/api/delete-card',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:c})}).then(()=>loadList()) }}>Excluir</button></div></div>))}</div></div>)
}
