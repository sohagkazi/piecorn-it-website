import http from 'node:http';
import worker from '../dist/server/index.js';
import {DatabaseSync} from 'node:sqlite';
import {mkdir,readFile,readdir} from 'node:fs/promises';
const port=Number(process.env.PIECORN_PREVIEW_PORT||4173);
await mkdir('.local',{recursive:true});
const database=new DatabaseSync('.local/inquiries.sqlite');
database.exec('CREATE TABLE IF NOT EXISTS local_migrations (name TEXT PRIMARY KEY)');
for(const name of (await readdir('drizzle')).filter(x=>x.endsWith('.sql')).sort()){
  if(database.prepare('SELECT name FROM local_migrations WHERE name=?').get(name))continue;
  database.exec('BEGIN');
  try{database.exec(await readFile('drizzle/'+name,'utf8'));database.prepare('INSERT INTO local_migrations(name) VALUES (?)').run(name);database.exec('COMMIT')}catch(error){database.exec('ROLLBACK');throw error}
}
const DB={prepare(sql){let args=[];return {bind(...values){args=values;return this},async first(){return database.prepare(sql).get(...args)},async all(){return {results:database.prepare(sql).all(...args)}},async run(){return database.prepare(sql).run(...args)}}},async batch(statements){database.exec('BEGIN');try{const results=await Promise.all(statements.map(statement=>statement.run()));database.exec('COMMIT');return results}catch(e){database.exec('ROLLBACK');throw e}}};
const server=http.createServer(async(req,res)=>{try{
  const body=[];let size=0;
  for await(const chunk of req){size+=chunk.length;if(size>60000){res.writeHead(413);res.end('Request too large');return}body.push(chunk)}
  const host=req.headers.host||'localhost:'+port;
  const headers=new Headers(req.headers);headers.delete('oai-authenticated-user-id');headers.delete('oai-authenticated-user-email');if(process.env.PIECORN_LOCAL_ADMIN==='1'){headers.set('oai-authenticated-user-id','local-owner');headers.set('oai-authenticated-user-email','local@example.test')}headers.set('cf-connecting-ip',req.socket.remoteAddress||'local');
  const request=new Request('http://'+host+req.url,{method:req.method,headers,...(!['GET','HEAD'].includes(req.method)?{body:Buffer.concat(body)}:{})});
  const result=await worker.fetch(request,{DB,ADMIN_EMAILS:process.env.PIECORN_LOCAL_ADMIN==='1'?'local@example.test':''},{waitUntil:p=>p.catch(error=>console.error('Local background task failed',error.message))});
  res.writeHead(result.status,Object.fromEntries(result.headers));res.end(Buffer.from(await result.arrayBuffer()));
}catch(error){console.error(error);res.writeHead(500,{'Content-Type':'text/plain'});res.end('Local preview error')}});
server.listen(port,'127.0.0.1',()=>console.log('Local: http://localhost:'+port+'/bn/\nLocal form storage: .local/inquiries.sqlite (separate from hosted database)'));
server.on('error',error=>{console.error('Preview could not start:',error.message);process.exitCode=1});
