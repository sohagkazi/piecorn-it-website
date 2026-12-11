import {readFile,writeFile} from 'node:fs/promises';
let s=await readFile('worker/index.js','utf8');
s=s.replace('const head=(ey,title,desc)=>`<section class="page-head"><div class="wrap">','const head=(ey,title,desc)=>`<section class="page-head"><div class="wrap"><div class="breadcrumb" aria-label="${t(\'অবস্থান\',\'Breadcrumb\')}">${link(\'/\',t(\'হোম\',\'Home\'))}<span aria-hidden="true">/</span><span>${title}</span></div>');
s=s.replace("const alt=r==='/'?'/':r,canonical=origin+b+alt;",`const pageKind=r.startsWith('/services/')?'detail':r.startsWith('/resources/')?'article':r==='/'?'home':r.slice(1);\nconst alt=r==='/'?'/':r,canonical=origin+b+alt;`);
s=s.replace('<body><div class="scroll-progress"','<body class="page-${pageKind}"><div class="scroll-progress"');
s=s.replace('ABOUT PIEÇORN','ABOUT PIECORN');
await writeFile('worker/index.js',s);
