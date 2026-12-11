import {readFile,writeFile} from 'node:fs/promises';
let s=await readFile('worker/index.js','utf8');
s=s.replace('<aside class="brand-editorial"><div class="brand-editorial-top">','<aside class="brand-editorial"><span class="brand-tag brand-tag-web">Web &amp; Design</span><span class="brand-tag brand-tag-ai">AI Automation</span><div class="brand-editorial-top">');
s=s.replace('<body><a class="skip"','<body><div class="scroll-progress" aria-hidden="true"></div><a class="skip"');
await writeFile('worker/index.js',s);
