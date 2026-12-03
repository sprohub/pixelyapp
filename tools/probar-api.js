// Uso: node tools/probar-api.js     (necesita Node 18+)
// Llama a las 4 APIs desde TU computador y muestra qué responden. Copia el resultado si algo falla.
const B='https://api.delirius.online',T=[['spotify búsqueda','/search/spotify?q=Twice&limit=3'],['pinterest búsqueda','/search/pinterest?text=Twice'],
 ['spotify descarga','/download/spotifydl?url=https://open.spotify.com/track/37ZtpRBkHcaq6hHy0X98zn'],['pinterest descarga','/download/pinterestdl?url=https://pin.it/2Vflx5O']];
const keys=(o,d=0)=>o&&typeof o==='object'?Object.entries(o).slice(0,12).map(([k,v])=>' '.repeat(d*2)+k+(v&&typeof v==='object'?(Array.isArray(v)?`[${v.length}]`:''):' = '+String(v).slice(0,70))+(v&&typeof v==='object'&&d<3?'\n'+keys(Array.isArray(v)?v[0]:v,d+1):'')).join('\n'):'';
(async()=>{for(const[n,p]of T){console.log('\n== '+n+'\n'+B+p);try{const r=await fetch(B+p,{signal:AbortSignal.timeout(25000)}),t=await r.text();console.log('HTTP',r.status,'| CORS:',r.headers.get('access-control-allow-origin')||'(no envía)');try{console.log(keys(JSON.parse(t)))}catch{console.log('No es JSON:',t.slice(0,200))}}catch(e){console.log('ERROR:',e.cause?.code||e.message)}}})();
