// Uso: node tools/build.js   (regenera js/manifest.js, crea el js de cada imagen nueva y miniaturas)
// Miniaturas (hacen que los fondos carguen rápido): npm i sharp   (opcional)
const fs=require('fs'),path=require('path'),R=p=>path.join(__dirname,'..',p);
const IMG=/\.(jpe?g|png|webp|gif|avif)$/i;let sharp;try{sharp=require('sharp')}catch{}
(async()=>{fs.mkdirSync(R('js/wallpapers'),{recursive:true});
for(const dev of['pc','movil']){fs.mkdirSync(R('wallpapers/'+dev),{recursive:true});fs.mkdirSync(R('wallpapers/thumbs/'+dev),{recursive:true});
 for(const f of fs.readdirSync(R('wallpapers/'+dev)).filter(f=>IMG.test(f))){const base=f.replace(IMG,''),js=R('js/wallpapers/'+dev+'-'+base.replace(/[^\w\-]/g,'_')+'.js'),th=R(`wallpapers/thumbs/${dev}/${base}.jpg`);
  if(sharp&&!fs.existsSync(th)){await sharp(R(`wallpapers/${dev}/${f}`)).resize({width:dev==='pc'?640:360,withoutEnlargement:true}).jpeg({quality:70}).toFile(th);console.log('miniatura:',th)}
  if(fs.existsSync(js))continue; // no pisa tus tags editados
  const words=base.split(/[-_ ]+/).filter(Boolean),name=words.join(' ').replace(/^./,c=>c.toUpperCase());
  fs.writeFileSync(js,"Catalog.add('wallpapers',"+JSON.stringify({file:`wallpapers/${dev}/${f}`,device:dev,name,tags:[...words,dev==='pc'?'pc':'móvil']},null,1)+");\n");console.log('nuevo:',js)}}
const jsOf=d=>fs.existsSync(R(d))?fs.readdirSync(R(d)).filter(f=>/\.js$/.test(f)&&!f.startsWith('_')).sort().map(f=>d+'/'+f):[];
const m={apps:jsOf('js/apps'),games:jsOf('js/games'),wallpapers:jsOf('js/wallpapers')};
fs.writeFileSync(R('js/manifest.js'),'window.MANIFEST='+JSON.stringify(m,null,1)+';\n');
console.log('OK ->',Object.entries(m).map(([k,v])=>k+':'+v.length).join('  '),sharp?'':'(sin sharp: sin miniaturas nuevas)')})();
