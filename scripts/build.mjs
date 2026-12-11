import {readFile,writeFile,mkdir,cp} from 'node:fs/promises';
const content=await readFile('worker/content.js','utf8');let src=await readFile('worker/index.js','utf8');src=src.replace("import { services, articles } from './content.js';",content.replaceAll('export const','const'));
src=src.replace('/*CSS*/',JSON.stringify((await readFile('worker/style.css','utf8'))+'\n'+(await readFile('worker/motion.css','utf8'))+'\n'+(await readFile('worker/editorial.css','utf8'))+'\n'+(await readFile('worker/modern.css','utf8')))).replace('/*APP*/',JSON.stringify(await readFile('worker/app.js','utf8')));
src=src.replace('/*LOGO*/',JSON.stringify((await readFile('worker/assets/piecorn-logo.jpg')).toString('base64')));
await mkdir('dist/server',{recursive:true});await mkdir('dist/.openai',{recursive:true});await writeFile('dist/server/index.js',src);await cp('.openai/hosting.json','dist/.openai/hosting.json');await cp('drizzle','dist/drizzle',{recursive:true});console.log('Worker built');
