import { useEffect, useState } from 'react';
export default function Home(){
  const [html, setHtml] = useState(null);
  useEffect(()=>{
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    if(!id) return;
    // Load published HTML from /cards/{id}/index.html if exists
    fetch(`/cards/${id}/index.html`).then(r=>{
      if(!r.ok) throw new Error('Cartão não publicado');
      return r.text();
    }).then(t=>{
      setHtml(t);
    }).catch(()=> setHtml('<div style="padding:20px">Cartão não encontrado.</div>'));
  },[]);
  if(!html) return <div className="container"><div className="card">Carregando...</div></div>;
  return <div dangerouslySetInnerHTML={{__html: html}} />;
}
