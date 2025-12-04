import fs from 'fs';
import path from 'path';
export default function handler(req,res){
  const { id } = req.body;
  if(!id) return res.status(400).json({error:'id missing'});
  const base = path.join(process.cwd(),'data');
  if(!fs.existsSync(base)) fs.mkdirSync(base,{recursive:true});
  const file = path.join(base,id+'.json');
  if(fs.existsSync(file)) return res.status(400).json({error:'exists'});
  fs.writeFileSync(file, JSON.stringify({background:{url:'',opacity:0.25},logoUrl:'',buttons:[],contact:{},services:[]},null,2),'utf8');
  return res.status(200).json({ok:true});
}
