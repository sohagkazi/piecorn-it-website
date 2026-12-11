const action=process.argv[2],url=process.env.PIECORN_SITE_URL,token=process.env.PIECORN_OPS_TOKEN;
if(!['list','retry'].includes(action)||!url||!token){console.error('Set PIECORN_SITE_URL, PIECORN_OPS_TOKEN and run: node scripts/owner-leads.mjs list|retry');process.exit(1)}
const site=new URL(url);if(!['https:','http:'].includes(site.protocol)||site.username||site.password)throw Error('Invalid site URL');
const headers={Authorization:'Bearer '+token};if(process.env.PIECORN_SITES_TOKEN)headers['OAI-Sites-Authorization']='Bearer '+process.env.PIECORN_SITES_TOKEN;
const endpoint=new URL(action==='list'?'/api/owner/inquiries':'/api/owner/notifications/retry',site);
const response=await fetch(endpoint,{method:action==='list'?'GET':'POST',headers,redirect:'error'});if(!response.ok){console.error('Owner operation failed:',response.status);process.exit(1)}console.log(JSON.stringify(await response.json(),null,2));
