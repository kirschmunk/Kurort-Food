// node tools/package-new-year-sibir-rooms.cjs [--live /path/to/sibir-page.html]
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {safeFacts,blockCSS,contextCSS}=require('./new-year-room-theme.cjs');
const root=path.resolve(__dirname,'..');
const out=path.join(root,'new-year-sibir-rooms');
const demo=path.join(root,'new-year-sibir-san');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const write=(p,value)=>{fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,value)};
const rooms=[
  {id:'12267',name:'Стандарт',type:'двухместный',bed:'Твин / Дабл',area:15,main:2,extra:0,price:8100},
  {id:'12266',name:'Стандарт',type:'одноместный',bed:'',area:15,main:1,extra:1,price:11700},
  {id:'12187',name:'Комфорт',type:'одноместный',bed:'',area:15,main:1,extra:1,price:11900},
  {id:'2533',name:'Джуниор сюит',type:'однокомнатный',bed:'',area:30,main:1,extra:3,price:15800}
];
const prefix='/upload/new-year-sibir-rooms/';
const template=read('new-year-belokurikha-rooms/block.html');
const cardTemplate=template.match(/<article\b[\s\S]*?<\/article>/)[0];
const cards=rooms.map(room=>{
  let card=cardTemplate.replaceAll('8321',room.id).replaceAll('«Белокуриха»','«Сибирь»').replaceAll('Стандарт',room.name).replaceAll('двухместный',room.type).replaceAll('/upload/new-year-belokurikha-rooms/',prefix).replace('<span>4<sup>','<span>3<sup>').replace('width="523" height="426"','width="1024" height="683"');
  card=card.replace('<p>Твин / Дабл</p>',room.bed?`<p>${room.bed}</p>`:'');
  const values=[`${room.area} м²`,String(room.main),String(room.extra)];let i=0;
  card=card.replace(/<dd>.*?<\/dd>/g,()=>`<dd>${values[i++]}</dd>`)
    .replace('data-price="8750">8 750 ₽',`data-price="${room.price}">${String(room.price).replace(/\B(?=(\d{3})+(?!\d))/g,' ')} ₽`)
    .replace('class="ny-room__book js-theme-modal" data-modal-target="main-modal" data-modal-caption="Заявка на Новый год!"','class="ny-room__book" data-fancybox data-src="#popup-5"');
  assert.ok(fs.statSync(path.join(out,`assets/rooms/${room.id}-preview.jpg`)).size>10000);
  return card;
});
let n=0;
const block=safeFacts(template.replace(/<article\b[\s\S]*?<\/article>/g,()=>cards[n++])
  .replace('https://www.belokurikha-san.ru/room/','https://sibir-san.ru/ceny/')
  .replace('Стандарты и комфорты санатория «Белокуриха»','Стандарты, комфорт и джуниор сюит санатория «Сибирь»'));
write(path.join(out,'block.html'),block);
write(path.join(out,'rooms.css'),blockCSS(read('new-year-belokurikha-rooms/rooms.css').replaceAll('NYBelokRoomsAcrom','NYSibirRoomsAcrom').replace('max-width:1200px','max-width:1196px'),'sibir'));
for(const weight of ['Regular','Bold']){
  const dest=path.join(out,`assets/fonts/Acrom-${weight}.woff`);fs.mkdirSync(path.dirname(dest),{recursive:true});
  fs.copyFileSync(path.join(root,`new-year-rooms/assets/fonts/Acrom-${weight}.woff`),dest);
}
// Balanced div extraction: no fragile non-greedy match across nested form wrappers.
function divAt(html,start){
  const re=/<\/?div\b[^>]*>/gi;re.lastIndex=start;let depth=0,m;
  while((m=re.exec(html))){depth+=m[0].startsWith('</')?-1:1;if(depth===0)return {end:re.lastIndex,html:html.slice(start,re.lastIndex)};}
  throw new Error('Unclosed source section');
}
if(process.argv[2]==='--live'){
  const live=fs.readFileSync(process.argv[3],'utf8').replace(/<!--[\s\S]*?-->/g,'');
  const start=live.indexOf('<div class="new-year-page">');assert.ok(start>=0);
  let context=divAt(live,start).html.replace(/^<div class="new-year-page">/,'').replace(/<\/div>$/,'');
  while(context.includes('<div class="container">')){
    const at=context.indexOf('<div class="container">');const node=divAt(context,at);
    assert.ok(node.html.includes('id="popup-5"'),'Unexpected nested container');
    context=context.slice(0,at)+'<button type="button" class="button-primary" data-fancybox data-src="#popup-5">Оставить заявку</button>'+context.slice(node.end);
  }
  const at=context.indexOf('<div class="video-gallery">');
  if(at>=0){const node=divAt(context,at);context=context.slice(0,at)+'<a class="sibir-demo-video" href="https://vk.com/video_ext.php?oid=-59518897&amp;id=456240275&amp;hd=2" target="_blank" rel="noopener noreferrer"><img src="https://belokurikha.ru/wp-content/uploads/2026/09/img_2189-1.png" alt="Новогодняя программа"><span>Смотреть видео</span></a>'+context.slice(node.end);}
  context=context.replaceAll('https://www.belokurikha.ru/files_ao/documents/new-year2026/','./assets/');
  context=context.replace('./assets/sib-slide.pdf','https://belokurikha.ru/files_ao/documents/new-year2026/sib-slide.pdf');
  assert.ok(!/<script|<form\b|wpcf7/i.test(context));
  write(path.join(demo,'context.html'),context.replace(/\r\n/g,'\n').replace(/[ \t]+$/gm,'').trim()+'\n');
}
const context=read('new-year-sibir-san/context.html');
const content=context.replace('<section class="stories section"',`${block.replaceAll(prefix,'../new-year-sibir-rooms/')}\n<section class="stories section"`);
assert.ok(content.includes('id="new-year-rooms"'),'Stories insertion point missing');
const dialog=read('new-year-sibir-san/rooms-demo.html');
write(path.join(demo,'index.html'),`<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Новый год — санаторий «Сибирь»</title><meta name="robots" content="noindex,nofollow"><link rel="stylesheet" href="./styles.css?v=20261127-neutral"><link rel="stylesheet" href="../new-year-sibir-rooms/rooms.css?v=20261127-neutral"><link rel="stylesheet" href="./rooms-demo.css?v=20261127-neutral"><script src="./rooms-demo.js" defer></script></head><body><main class="new-year-page">${content}</main>${dialog}</body></html>`);
const demoCSS=read('new-year-belokurikha-san/styles.css').replaceAll('1200px','1196px')+contextCSS('sibir');
write(path.join(demo,'styles.css'),demoCSS);
const assetPaths=new Set([...`${context}\n${demoCSS}`.matchAll(/(?:src=["']|url\(["'])\.\/(assets\/[^"')]+)["')]/g)].map(m=>m[1]));
for(const asset of assetPaths){const dest=path.join(demo,asset);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(path.join(root,'new-year-belokurikha-san',asset),dest);}
assert.ok(fs.existsSync(path.join(out,'INSTALL.html')));
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'ny-sibir-rooms-'));
execFileSync('zip',['-qr',path.join(tmp,'block.zip'),'new-year-sibir-rooms','-x','*.DS_Store'],{cwd:root});
fs.copyFileSync(path.join(tmp,'block.zip'),path.join(root,'downloads/new-year-sibir-rooms-block.zip'));
fs.rmSync(tmp,{recursive:true,force:true});
console.log('Built Sibir room block, context demo and standalone ZIP.');
