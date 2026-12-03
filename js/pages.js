(()=>{'use strict';const C=Catalog,{h,$}=C,P=document.body.dataset.page,app=$('#app');
const sec=(t,...k)=>h('section',{},h('h2',{text:t}),...k),grid=(c,...k)=>h('div',{class:'grid '+c},...k);
const by=(a,b)=>String(a.name).localeCompare(String(b.name),'es',{numeric:true});
const match=(o,q)=>!q||[o.name,o.short,o.description,...(o.tags||[])].join(' ').toLowerCase().includes(q);
const searchBox=f=>{const i=h('input',{type:'search',class:'inp',maxlength:'60',placeholder:'Buscar por nombre o tags…'});i.addEventListener('input',()=>f(i.value.trim().toLowerCase()));return i};
const none=()=>h('p',{class:'muted',text:'Sin resultados. Prueba otra palabra.'});
const thumb=f=>String(f).replace(/^wallpapers\/(pc|movil)\/(.+)\.\w+$/,'wallpapers/thumbs/$1/$2.jpg');
const wallCard=(o,i=0)=>{const im=h('img',{src:thumb(o.file),alt:o.name||'',loading:'lazy',decoding:'async'});let t=0;im.onerror=()=>{if(!t++)im.src=C.safe(o.file)};
 return C.rv(h('div',{class:'card wall '+(o.device==='movil'?'movil':'pc')},im,h('div',{class:'cb'},h('h3',{text:o.name}),h('div',{},(o.tags||[]).map(t=>h('span',{class:'tag',text:t}))),C.dlBtn(o.file,String(o.file).split('/').pop()))),i)};
const wallGrids=l=>['pc','movil'].map(d=>[d,l.filter(o=>(o.device==='movil'?'movil':'pc')===d)]).filter(x=>x[1].length).map(([d,a])=>h('section',{},h('h2',{text:d==='pc'?'Para PC y TV':'Para móvil'}),grid(d,a.map(wallCard))));

async function list(kind,title){await C.load(kind);let q='';const g=h('div');
 const draw=()=>{const l=C[kind].filter(o=>match(o,q)).sort(by);g.replaceChildren(l.length?grid('',l.map((o,i)=>C.card(kind,o,i))):none())};
 app.append(h('h1',{text:title}),searchBox(v=>{q=v;draw()}),h('br'),g);draw()}

async function home(){await Promise.all(['apps','games','wallpapers'].map(k=>C.load(k)));
 const rec=[...C.apps.map(o=>['apps',o]),...C.games.map(o=>['games',o])].filter(x=>x[1].featured).slice(0,8);
 const words=['APPS','JUEGOS','FONDOS','SPOTIFY','PINTEREST','DESCARGAS'],mq=()=>words.map(w=>h('span',{text:w+' ✱'}));
 app.append(h('section',{class:'hero'},h('img',{class:'lg',src:'images/brand/logo-completo.png',alt:'PixelyAPP'}),h('p',{text:'Apps, juegos y fondos para descargar. Pega un enlace de Spotify o Pinterest y llévatelo.'}),
  h('div',{class:'row c'},h('a',{class:'btn fill',href:'descargador.html',text:'Pegar un enlace'}),h('a',{class:'btn',href:'apps.html',text:'Ver apps'}))),
  h('div',{class:'mq','aria-hidden':'true'},h('div',{},mq(),mq(),mq(),mq())),
  sec('Apps recomendadas',rec.length?grid('',rec.map(([k,o],i)=>C.card(k,o,i))):none()),
  sec('Explora',h('div',{class:'tiles'},[['juegos.html','Juegos'],['fondos.html','Fondos'],['temas.html','Temas'],['descargador.html','Descargador']].map((l,i)=>C.rv(h('a',{class:'tile',href:l[0],text:l[1]}),i)))),
  sec('Fondos recientes',C.wallpapers.length?grid('pc',[...C.wallpapers].sort(by).slice(0,3).map(wallCard)):none()))}

async function walls(){await C.load('wallpapers');let q='',d='all';const g=h('div');
 const draw=()=>{const l=C.wallpapers.filter(o=>(d==='all'||o.device===d)&&match(o,q)).sort(by);g.replaceChildren(...(l.length?wallGrids(l):[none()]))};
 const bs=[['all','Todos'],['pc','PC / TV'],['movil','Móvil']].map(([v,t])=>{const b=h('button',{class:'btn'+(v==='all'?' on':''),text:t});b.addEventListener('click',()=>{d=v;bs.forEach(x=>x.classList.remove('on'));b.classList.add('on');draw()});return b});
 app.append(h('h1',{text:'Fondos de pantalla'}),h('div',{class:'row'},bs),h('br'),searchBox(v=>{q=v;draw()}),h('br'),g);draw()}

async function detail(){const p=new URLSearchParams(location.search),k=p.get('k'),id=p.get('id');
 if(!['apps','games'].includes(k))return app.append(h('p',{text:'Elemento no encontrado.'}));await C.load(k);const o=C[k].find(x=>x.id===id);
 if(!o)return app.append(h('a',{class:'back',href:'apps.html',text:'← Volver'}),h('p',{text:'Elemento no encontrado.'}));document.title=o.name+' · PixelyAPP';
 app.append(h('div',{class:'dt'},h('a',{class:'back',href:k==='apps'?'apps.html':'juegos.html',text:'← Volver'}),C.img(k,o,'big'),h('h1',{text:o.name}),
  h('div',{},(o.tags||[]).map(t=>h('span',{class:'tag',text:t}))),
  h('div',{class:'meta'},[['Versión',o.version],['Peso',o.size],['Info',o.info]].filter(r=>r[1]).map(r=>h('div',{},h('b',{text:r[0]}),String(r[1])))),
  h('p',{text:o.description||o.short||''}),
  h('div',{class:'row c'},o.download?C.dlBtn(o.download,o.id,'Descargar'):null,o.play&&C.safe(o.play)?h('a',{class:'btn',href:o.play,target:'_blank',rel:'noopener noreferrer',text:'Jugar'}):null)))}

// Temas = categorías por tag (de apps, juegos y fondos)
async function themes(){await Promise.all(['apps','games','wallpapers'].map(k=>C.load(k)));
 const all=[...C.apps.map(o=>['apps',o]),...C.games.map(o=>['games',o]),...C.wallpapers.map(o=>['walls',o])],cnt={};
 all.forEach(([,o])=>(o.tags||[]).forEach(t=>{t=String(t).toLowerCase();cnt[t]=(cnt[t]||0)+1}));
 const out=h('div'),pick=t=>{[...bar.children].forEach(b=>b.classList.toggle('on',b.dataset.t===t));const l=all.filter(([,o])=>(o.tags||[]).map(x=>String(x).toLowerCase()).includes(t));
  out.replaceChildren(grid('',l.map(([k,o],i)=>k==='walls'?wallCard(o,i):C.card(k,o,i))))};
 const bar=h('div',{class:'row'},Object.entries(cnt).sort().map(([t,n])=>{const b=h('button',{class:'btn','data-t':t,text:`${t} (${n})`});b.addEventListener('click',()=>pick(t));return b}));
 app.append(h('h1',{text:'Temas'}),h('p',{class:'muted',text:'Elige un tema y mira todo lo que tiene.'}),h('br'),bar,h('br'),out)}

// ---------- Descargador con detección automática ----------
const first=(o,ks)=>{for(const k of ks){const r=(function f(v){if(v&&typeof v==='object'){if(typeof v[k]==='string'&&v[k])return v[k];for(const c of Object.values(v)){const r=f(c);if(r)return r}}})(o);if(r)return r}return''};
const findArr=(o,d=0)=>{if(Array.isArray(o))return o;if(o&&typeof o==='object'&&d<3)for(const v of Object.values(o)){const r=findArr(v,d+1);if(r&&r.length)return r}return null};
const PAGEHOST=/open\.spotify\.com|pinterest\.|pin\.it/i;
const typeOf=s=>/video|mp4/i.test(s)?'video':/audio|mp3|music/i.test(s)?'audio':/image|photo|jpg|png|gif/i.test(s)?'image':null;
function media(d,hint){const out=[],seen=new Set();(function w(o,k,ctx){if(o&&typeof o==='object'){const c=typeof o.type==='string'?typeOf(o.type)||ctx:ctx;for(const[a,b]of Object.entries(o))w(b,a,c)}else if(typeof o==='string'&&/^https?:\/\//i.test(o)&&!seen.has(o)){seen.add(o);const s=(k+' '+o).toLowerCase();
 let t=/\.(mp4|webm|mov|m4v)(\?|$)|video/.test(s)?'video':/\.(mp3|m4a|ogg|wav|aac)(\?|$)|audio|mp3/.test(s)?'audio':/\.(jpe?g|png|webp|gif)(\?|$)|image|thumb|cover|img|photo/.test(s)?'image':null;
 if(!t&&/down|url|link|src|file|media/.test(String(k).toLowerCase())&&!PAGEHOST.test(o))t=ctx||hint;if(t)out.push({t,u:o})}})(d,'',null);return out}
const toUrl=v=>{v=v.trim();if(/\s/.test(v))return null;if(!/^https?:\/\//i.test(v)){if(!/^[\w-]+(\.[\w-]+)+(\/|$)/.test(v))return null;v='https://'+v}try{const u=new URL(v);return/^https?:$/.test(u.protocol)?u:null}catch{return null}};
function dl(){const cfg=window.CFG,out=h('div');let viaProxy=false;
 const inp=h('input',{class:'inp',maxlength:'500',placeholder:'Pega aquí tu enlace (o escribe para buscar)',autocomplete:'off',autocapitalize:'off',spellcheck:'false',inputmode:'url'});
 const chips={spotify:h('span',{class:'chip',text:'Spotify'}),pinterest:h('span',{class:'chip',text:'Pinterest'})},status=h('p',{class:'muted center',text:'Detecto la red automáticamente.'});
 const msg=t=>out.replaceChildren(h('p',{class:'muted pulse center',text:t}));
 const fail=(t,raw,url,det)=>out.replaceChildren(h('div',{class:'err'},h('p',{text:t}),det&&det.length?h('pre',{text:det.join('\n')}):null,url?h('a',{class:'btn',href:url,target:'_blank',rel:'noopener noreferrer',text:'Abrir la API en otra pestaña'}):null,raw?h('details',{},h('summary',{text:'Ver respuesta de la API'}),h('pre',{text:raw})):null));
 const prov=u=>cfg.providers.find(p=>p.re.test(u.hostname));const kindOf=u=>{const p=prov(u);return p&&(p.hint==='audio'?'spotify':p.hint==='image'?'pinterest':'otro')};
 // Prueba rutas en orden: directo -> proxy local (/_api) -> proxies públicos. Recuerda la que funcionó.
 let good=0;
 const api=async(path,params)=>{const q=path+'?'+new URLSearchParams(params),full=cfg.base+q,errs=[];
  const routes=[['directo',()=>full],['proxy local',()=>'/_api'+q],...(cfg.corsProxies||[]).map(x=>['proxy público '+new URL(x).hostname,()=>x+encodeURIComponent(full)])];
  for(let n=0;n<routes.length;n++){const i=(good+n)%routes.length,[name,u]=routes[i],c=new AbortController(),t=setTimeout(()=>c.abort(),25000);
   try{const r=await fetch(u(),{signal:c.signal,credentials:'omit',referrerPolicy:'no-referrer'}),tx=await r.text();let j;try{j=JSON.parse(tx)}catch{throw new Error(r.ok?'no devolvió JSON':'HTTP '+r.status)}
    if(!j||typeof j!=='object')throw new Error('respuesta inválida');const apiMsg=j.status===false||j.success===false||j.error;
    if(!r.ok&&!apiMsg)throw new Error('HTTP '+r.status);good=i;
    if(apiMsg){const e=new Error(String(j.message||j.msg||(typeof j.error==='string'&&j.error)||'La API rechazó la solicitud').slice(0,150));e.api=true;throw e}return j}
   catch(e){if(e.api){e.url=full;throw e}errs.push(name+': '+(e.name==='AbortError'?'tardó demasiado':e.message))}finally{clearTimeout(t)}}
  const e=new Error('No pude conectar con la API desde el navegador.');e.detail=errs;e.url=full;throw e};
 const fname=(t,u,ty)=>{let e='';try{e=(new URL(u).pathname.match(/\.(\w{2,4})$/)||[])[1]||''}catch{}return(t.replace(/[^\w\- ]+/g,'').trim().slice(0,50)||'archivo')+'.'+(e||{audio:'mp3',video:'mp4',image:'jpg'}[ty])};
 function show(d,hint){const m=media(d,hint);if(!m.length)return fail('La API respondió, pero no encontré un archivo para descargar.',JSON.stringify(d).slice(0,1500));
  const title=first(d,['title','name','track']).slice(0,150)||'archivo',sub=first(d,['author','artist','autor','artists']).slice(0,100),cover=m.find(x=>x.t==='image'),main=m.filter(x=>x.t!=='image'),items=main.length?main:m.slice(0,8);
  out.replaceChildren(h('div',{class:'res'},cover&&main.length?h('img',{class:'rc',src:cover.u,alt:'',referrerpolicy:'no-referrer'}):null,
   h('div',{class:'ri'},h('h2',{text:title}),sub?h('p',{class:'muted',text:sub}):null,
    items.map(x=>h('div',{},x.t==='image'?h('img',{class:'pl',src:x.u,alt:'',referrerpolicy:'no-referrer'}):h(x.t,{class:'pl',controls:'',preload:'metadata',src:x.u,playsinline:''}),
     C.dlBtn(x.u,fname(title,x.u,x.t),'Descargar '+({audio:'audio',video:'video',image:'imagen'}[x.t])))),
    cover&&main.length?C.dlBtn(cover.u,fname(title,cover.u,'image'),'Descargar portada'):null)))}
 const run=async u=>{const p=prov(u);if(!p)return fail('Esa red aún no está configurada. Agrégala en js/config.js');msg('Procesando…');try{show(await api(p.path,{url:u.href}),p.hint)}catch(e){fail(e.message,'',e.url,e.detail)}};
 const find=async(site,q)=>{try{const s=cfg.search[site],d=await api(s.path,{[s.param]:q,...(s.limit?{limit:s.limit}:{})}),arr=findArr(d)||[];
  if(!arr.length)return h('p',{class:'muted',text:'Sin resultados en '+site+'.'});
  const its=arr.slice(0,24).map(it=>typeof it==='string'?{image:it,url:it}:{image:first(it,['image','thumbnail','cover','img']),title:first(it,['title','name','description']),sub:first(it,['artist','author','autor','album']),url:first(it,['url','link','spotify','pin'])||first(it,['image'])});
  return h('section',{},h('h2',{text:site==='spotify'?'Spotify':'Pinterest'}),grid('',its.map((it,i)=>{const direct=/\.(jpe?g|png|webp|gif|mp4)(\?|$)/i.test(it.url||'');
   return C.rv(h('div',{class:'card'},/^https?:/.test(it.image||'')?h('img',{class:'cover',src:it.image,alt:'',loading:'lazy',referrerpolicy:'no-referrer'}):h('div',{class:'cover ph',text:'♪'}),
    h('div',{class:'cb'},h('h3',{text:(it.title||'Sin título').slice(0,80)}),it.sub?h('p',{class:'muted',text:it.sub.slice(0,80)}):null,
     h('button',{class:'btn fill',text:'Obtener',onclick:()=>{const u=toUrl(it.url||'');if(!u)return;scrollTo({top:0,behavior:'smooth'});direct?show({image:u.href},'image'):run(u)}}))),i)})))}
  catch(e){return h('p',{class:'muted',text:'Error buscando en '+site+': '+e.message})}};
 const go=async()=>{const v=inp.value.trim();if(!v)return;const u=toUrl(v);if(u)return run(u);msg('Buscando…');const r=await Promise.all([find('spotify',v.slice(0,100)),find('pinterest',v.slice(0,100))]);out.replaceChildren(...r)};
 const detect=()=>{const v=inp.value.trim(),u=toUrl(v);const k=u?kindOf(u):null;chips.spotify.classList.toggle('on',k==='spotify');chips.pinterest.classList.toggle('on',k==='pinterest');
  status.textContent=!v?'Detecto la red automáticamente.':u?(k==='spotify'?'Spotify detectado: se descargará el audio.':k==='pinterest'?'Pinterest detectado: se descargará la imagen o video.':k?'Enlace detectado.':'Esa red aún no está soportada.'):'No es un enlace: buscaré en Spotify y Pinterest.'};
 inp.addEventListener('input',detect);inp.addEventListener('paste',()=>setTimeout(()=>{detect();if(toUrl(inp.value))go()},0));
 const form=h('form',{class:'dlf'},inp,h('button',{class:'btn fill',type:'submit',text:'Descargar'}));form.addEventListener('submit',e=>{e.preventDefault();go()});
 app.append(h('div',{class:'dlh'},h('img',{src:'images/brand/mascota.png',alt:''}),h('h1',{text:'Descargador'}),h('div',{class:'chips'},Object.values(chips))),form,status,h('br'),out)}

({home,apps:()=>list('apps','Apps'),games:()=>list('games','Juegos'),walls,detail,themes,dl})[P]?.();
})();
