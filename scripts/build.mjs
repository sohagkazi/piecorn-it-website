import {readFile,writeFile,mkdir,cp} from 'node:fs/promises';
const content=await readFile('worker/content.js','utf8');let src=await readFile('worker/index.js','utf8');src=src.replace("import { services, articles, monthlyPackages } from './content.js';",content.replaceAll('export const','const'));
const styleFiles=['style.css','motion.css','editorial.css','modern.css','all-pages.css','laptop.css','realistic-laptop.css'];
src=src.replace('/*CSS*/',JSON.stringify((await Promise.all(styleFiles.map(file=>readFile('worker/'+file,'utf8')))).join('\n'))).replace('/*APP*/',JSON.stringify(await readFile('worker/app.js','utf8')));
src=src.replace('/*LOGO*/',JSON.stringify((await readFile('worker/assets/piecorn-logo-transparent.png')).toString('base64')));
await mkdir('dist/server',{recursive:true});await mkdir('dist/.openai',{recursive:true});await writeFile('dist/server/index.js',src);await cp('.openai/hosting.json','dist/.openai/hosting.json');await cp('drizzle','dist/drizzle',{recursive:true});console.log('Worker built');
