import {createHash} from 'node:crypto';
import {readFile,writeFile,mkdir,cp} from 'node:fs/promises';
const content=await readFile('worker/content.js','utf8');let src=await readFile('worker/index.js','utf8');src=src.replace("import { services, articles, monthlyPackages } from './content.js';",content.replaceAll('export const','const'));
for(const file of ['mentoring.js','business.js','business-ui.js','leads.js','catalog.js','cms.js','loading.js','founder.js','chat-server.js','showcase.js']){
 const module=(await readFile('worker/'+file,'utf8')).replace(/^import .*?;\r?\n/gm,'').replace(/export /g,'');
 src=src.replace(new RegExp('import \\{[^\\n]+\\} from \'\\./'+file.replace('.','\\.')+'\';'),module);
}
const styleFiles=['style.css','motion.css','editorial.css','modern.css','all-pages.css','laptop.css','realistic-laptop.css','business.css','refined.css','premium.css','founder.css','studio.css','chat.css','palette.css','quality.css','showcase.css','mentoring.css'];
src=src.replace('/*CSS*/',JSON.stringify((await Promise.all(styleFiles.map(file=>readFile('worker/'+file,'utf8')))).join('\n').replace(/@import url\([^;]+;\s*/g,''))).replace('/*APP*/',JSON.stringify((await readFile('worker/app.js','utf8'))+'\n'+(await readFile('worker/inquiry-form.js','utf8'))+'\n'+(await readFile('worker/order-form.js','utf8'))+'\n'+(await readFile('worker/founder-app.js','utf8'))));
src=src.replace('/*ADMIN_CSS*/',JSON.stringify((await readFile('worker/palette.css','utf8'))+'\n'+(await readFile('worker/admin-refined.css','utf8'))+'\n'+(await readFile('worker/chat.css','utf8'))));
const cryptoUI=(await readFile('worker/chat-crypto.js','utf8'))+'\n'+(await readFile('worker/chat-ui.js','utf8'));
src=src.replace('/*VISITOR_CHAT_APP*/',JSON.stringify(cryptoUI+'\n'+await readFile('worker/chat-visitor.js','utf8')));
src=src.replace('/*ADMIN_CHAT_APP*/',JSON.stringify(cryptoUI+'\n'+await readFile('worker/chat-admin.js','utf8')+'\n'+await readFile('worker/chat-alerts.js','utf8')));
src=src.replace('/*ADMIN_APP*/',JSON.stringify(await readFile('worker/admin-app.js','utf8')));
src=src.replace('/*APP_EXTRA*/','');
src=src.replace('/*LOGO*/',JSON.stringify((await readFile('worker/assets/piecorn-logo-small.png')).toString('base64')));
src=src.replace('/*ASSET_VERSION*/',JSON.stringify(createHash('sha256').update(src).digest('hex').slice(0,16)));
await mkdir('dist/server',{recursive:true});await mkdir('dist/.openai',{recursive:true});await writeFile('dist/server/index.js',src);await cp('.openai/hosting.json','dist/.openai/hosting.json');await cp('drizzle','dist/drizzle',{recursive:true});console.log('Worker built');
