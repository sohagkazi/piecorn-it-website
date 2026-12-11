import {readFile,writeFile} from 'node:fs/promises';
const file='worker/app.js',s=await readFile(file,'utf8'),index=s.indexOf("const f=$('#inquiry')");
if(index>=0)await writeFile(file,s.slice(0,index));
