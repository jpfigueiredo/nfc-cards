import fs from 'fs';
import path from 'path';
export default function handler(req,res){
  const id = req.query.id;
  const base = path.join(process.cwd(),'data');
  const file = path.join(base, id+'.json');
  if(!fs.existsSync(file)) return res.status(404).json({error:'not found'});
  const data = JSON.parse(fs.readFileSync(file,'utf8'));
  return res.status(200).json({data});
}
