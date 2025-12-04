import fs from 'fs'; import path from 'path';
export default function handler(req,res){
  const base = path.join(process.cwd(),'data');
  if(!fs.existsSync(base)) return res.status(200).json({cards:[]});
  const files = fs.readdirSync(base).filter(f=>f.endsWith('.json')).map(f=>f.replace('.json',''));
  return res.status(200).json({cards:files});
}
