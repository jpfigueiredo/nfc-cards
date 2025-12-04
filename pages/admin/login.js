import { useState } from 'react';
import { useRouter } from 'next/router';
export default function Login(){
  const [pass,setPass]=useState(''); const router=useRouter();
  const go=()=>{ if(pass==='A1B2C3D4'){ localStorage.setItem('nfc_admin','ok'); router.push('/admin/panel') } else alert('Senha incorreta') };
  return (<div style={{maxWidth:420,margin:'80px auto'}}><div style={{background:'#071233',padding:24,borderRadius:12,color:'#fff'}}><h2>Painel Admin</h2><input value={pass} onChange={e=>setPass(e.target.value)} placeholder='Senha' style={{width:'100%',padding:12,borderRadius:8,marginTop:12}} /><button onClick={go} style={{marginTop:12,padding:12,borderRadius:8,background:'#06b6d4',border:'none'}}>Entrar</button></div></div>)
}
