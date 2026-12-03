(()=>{'use strict';
const C=window.Catalog={apps:[],games:[],wallpapers:[]};
C.add=(k,o)=>{if(C[k]&&o&&typeof o==='object')C[k].push(o)};
const $=(s,r=document)=>r.querySelector(s);C.$=$;
const safe=v=>{try{const u=new URL(String(v),location.href);return(u.protocol==='http:'||u.protocol==='https:'||u.protocol===location.protocol)?u.href:null}catch{return null}};C.safe=safe;
// h(): crea nodos sin innerHTML (anti-XSS)
const h=(t,a={},...k)=>{const e=document.createElement(t);
 for(const[n,v]of Object.entries(a)){if(n==='class')e.className=v;else if(n==='text')e.textContent=v;
  else if(/^on/i.test(n)){if(typeof v==='function'&&n[0]==='o')e.addEventListener(n.slice(2),v)}
  else if(n==='href'||n==='src'){const u=safe(v);if(u)e.setAttribute(n,u)}
  else if(/^[a-z-]+$/i.test(n)&&n!=='style'&&n!=='srcdoc')e.setAttribute(n,String(v))}
 for(const c of k.flat(9))if(c!=null&&c!==false)e.append(c);return e};C.h=h;
const loaded={};
C.load=k=>loaded[k]||(loaded[k]=Promise.all(((window.MANIFEST||{})[k]||[]).filter(p=>/^js\/(apps|games|wallpapers)\/[\w.\-]+\.js$/.test(p)).map(p=>new Promise(r=>{const s=document.createElement('script');s.src=p;s.onload=s.onerror=r;document.head.append(s)}))));
// Aparición al hacer scroll
const io='IntersectionObserver'in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('show');io.unobserve(e.target)}}),{rootMargin:'0px 0px 60px 0px'}):null;
C.rv=(el,i=0)=>{el.classList.add('rv');el.style.setProperty('--i',Math.min(i,10));io?io.observe(el):el.classList.add('show');return el};
C.img=(kind,o,cls)=>{const id=encodeURIComponent(o.id),list=o.image&&safe(o.image)?[o.image]:['png','jpg','webp','svg'].map(e=>`images/${kind}/${id}.${e}`);
 let n=0;const i=h('img',{class:cls||'cover',alt:o.name||'',loading:'lazy',decoding:'async',referrerpolicy:'no-referrer'});
 i.onerror=()=>{n++;if(n<list.length)i.src=list[n];else i.replaceWith(h('div',{class:(cls||'cover')+' ph',text:String(o.name||'?')[0].toUpperCase()}))};i.src=list[0];return i};
C.card=(kind,o,i=0)=>C.rv(h('a',{class:'card',href:`app.html?k=${kind}&id=${encodeURIComponent(o.id)}`},C.img(kind,o),
 h('div',{class:'cb'},h('h3',{text:o.name}),h('p',{class:'muted',text:o.short||''}),h('div',{},(o.tags||[]).slice(0,4).map(t=>h('span',{class:'tag',text:t}))),o.size?h('small',{class:'muted',text:o.size}):null)),i);
C.dlBtn=(url,name,label='Descargar')=>{const u=safe(url);let ext=false;try{const x=new URL(u);ext=/^https?:$/.test(x.protocol)&&x.host!==location.host}catch{}
 const a=h('a',{class:'btn fill',href:u,download:name||'',rel:'noopener noreferrer',text:label});if(ext)a.target='_blank';
 a.addEventListener('click',async e=>{if(!ext)return;e.preventDefault();const get=async s=>{const r=await fetch(s,{credentials:'omit'});if(!r.ok)throw 0;return r.blob()};let bl;try{bl=await get(u)}catch{try{bl=await get('/_media?u='+encodeURIComponent(u))}catch{}}
  if(!bl)return void window.open(u,'_blank','noopener,noreferrer');const b=URL.createObjectURL(bl),t=document.createElement('a');t.href=b;t.download=name||'archivo';document.body.append(t);t.click();t.remove();setTimeout(()=>URL.revokeObjectURL(b),5000)});return a};
// Layout
const links=[['index.html','Inicio','home'],['apps.html','Apps','apps'],['juegos.html','Juegos','games'],['fondos.html','Fondos','walls'],['descargador.html','Descargar','dl'],['temas.html','Temas','themes']];
const P=document.body.dataset.page;
$('#top').append(h('a',{href:'index.html'},h('img',{src:'images/brand/logo.png',alt:'PixelyAPP'})));
$('#nav').append(...links.map(l=>h('a',{href:l[0],class:l[2]===P?'on':'',text:l[1]})));
$('#foot').textContent='© '+new Date().getFullYear()+' Sprohub · Creador: Samuel';
requestAnimationFrame(()=>document.body.classList.add('in'));
document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||a.target||a.hasAttribute('download')||e.ctrlKey||e.metaKey||e.button)return;
 const u=new URL(a.href,location.href);if(u.protocol.startsWith('http')&&u.host!==location.host)return;if(u.pathname===location.pathname&&u.search===location.search)return;
 e.preventDefault();document.body.classList.replace('in','out');setTimeout(()=>location.href=u.href,220)});
addEventListener('pageshow',e=>{if(e.persisted)document.body.className='in'});
})();
