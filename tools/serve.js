// Servidor local sin dependencias:  node tools/serve.js   ->  http://localhost:8080
// Sirve el sitio y hace de proxy para la API (/_api) y para descargas (/_media), así el navegador no bloquea nada (CORS).
const http=require('http'),https=require('https'),fs=require('fs'),path=require('path'),dns=require('dns').promises,net=require('net'),os=require('os');
const ROOT=path.join(__dirname,'..'),PORT=+process.env.PORT||8080,API=new URL(process.env.API_BASE||'https://api.delirius.online'),UA='Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120 Safari/537.36';
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.gif':'image/gif','.avif':'image/avif','.json':'application/json'};
const priv=ip=>net.isIP(ip)===4?/^(10\.|127\.|0\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip):/^(::1?$|f[cd]|fe80)/i.test(ip);
async function proxy(u,req,res,depth=0){ // protege contra SSRF: solo http(s) y nada de redes privadas
 try{if(!/^https?:$/.test(u.protocol))throw 0;if(!process.env.ALLOW_LOCAL&&priv((await dns.lookup(u.hostname)).address))throw 0}catch{res.writeHead(400);return res.end('bloqueado')}
 const r=(u.protocol==='https:'?https:http).get(u,{headers:{'user-agent':UA,accept:'*/*',...(req.headers.range?{range:req.headers.range}:{})},timeout:30000},p=>{
  if([301,302,303,307,308].includes(p.statusCode)&&p.headers.location&&depth<4){p.resume();return proxy(new URL(p.headers.location,u),req,res,depth+1)}
  const hd={};for(const k of['content-type','content-length','content-range','accept-ranges'])if(p.headers[k])hd[k]=p.headers[k];res.writeHead(p.statusCode,hd);p.pipe(res)});
 r.on('error',()=>{if(!res.headersSent)res.writeHead(502);res.end()});r.on('timeout',()=>r.destroy())}
http.createServer((req,res)=>{let u;try{u=new URL(req.url,'http://x')}catch{res.writeHead(400);return res.end()}
 if(u.pathname.startsWith('/_api/'))return proxy(new URL(API.origin+u.pathname.slice(5)+u.search),req,res);
 if(u.pathname==='/_media'){try{return proxy(new URL(u.searchParams.get('u')),req,res)}catch{res.writeHead(400);return res.end()}}
 let rel;try{rel=decodeURIComponent(u.pathname)}catch{res.writeHead(400);return res.end()}if(rel==='/')rel='/index.html';
 const f=path.normalize(path.join(ROOT,rel));if(!f.startsWith(ROOT+path.sep)||/^(tools|node_modules)([\\/]|$)/.test(path.relative(ROOT,f))){res.writeHead(404);return res.end('no encontrado')}
 fs.readFile(f,(e,b)=>{if(e){res.writeHead(404);return res.end('no encontrado')}res.writeHead(200,{'content-type':MIME[path.extname(f).toLowerCase()]||'application/octet-stream','x-content-type-options':'nosniff','x-frame-options':'DENY','referrer-policy':'no-referrer'});res.end(b)})
}).listen(PORT,()=>{console.log('Listo: http://localhost:'+PORT);for(const l of Object.values(os.networkInterfaces()).flat())if(l&&l.family==='IPv4'&&!l.internal)console.log('En tu red (celular/TV): http://'+l.address+':'+PORT)});
