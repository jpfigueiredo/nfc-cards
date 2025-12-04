import fs from 'fs';
import path from 'path';
export default function handler(req,res){
  const { id } = req.body;
  const base = path.join(process.cwd(),'data');
  const file = path.join(base,id+'.json');
  if(fs.existsSync(file)) fs.unlinkSync(file);
  // also remove published folder
  const pub = path.join(process.cwd(),'public','cards', id);
  if(fs.existsSync(pub)) { fs.rmdirSync(pub,{recursive:true}); }
  return res.status(200).json({ok:true});
}
