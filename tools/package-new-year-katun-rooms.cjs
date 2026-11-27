// Reuses the approved design, with independently verified Katun room data.
// node tools/package-new-year-katun-rooms.cjs [--live /path/to/windows-1251-page.html]
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {safeFacts,blockCSS,contextCSS}=require('./new-year-room-theme.cjs');
const root=path.resolve(__dirname,'..');
const out=path.join(root,'new-year-katun-rooms');
const demo=path.join(root,'new-year-katun-san');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const write=(p,value)=>{fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,value)};
const rooms=[
  {id:'12138',category:'Стандарт',type:'двухместный',bed:'Твин / Дабл',main:2,extra:0,price:8350},
  {id:'12137',category:'Стандарт',type:'одноместный',bed:'',main:1,extra:0,price:11900},
  {id:'12139',category:'Комфорт',type:'двухместный',bed:'Дабл',main:2,extra:0,price:9150},
  {id:'12140',category:'Комфорт',type:'одноместный',bed:'',main:1,extra:1,price:12050},
];
const prefix='/upload/new-year-katun-rooms/';
const template=read('new-year-belokurikha-rooms/block.html');
const cardTemplate=template.match(/<article\b[\s\S]*?<\/article>/)[0];
const cards=rooms.map(room=>{
  let card=cardTemplate.replaceAll('8321',room.id).replaceAll('«Белокуриха»','«Катунь»').replaceAll('Стандарт',room.category).replaceAll('двухместный',room.type).replaceAll('/upload/new-year-belokurikha-rooms/',prefix);
  card=card.replace('<p>Твин / Дабл</p>',room.bed?`<p>${room.bed}</p>`:'');
  const values=['15 м²',String(room.main),String(room.extra)];let index=0;
  card=card.replace(/<dd>.*?<\/dd>/g,()=>`<dd>${values[index++]}</dd>`);
  card=card.replace('data-price="8750">8 750 ₽',`data-price="${room.price}">${String(room.price).replace(/\B(?=(\d{3})+(?!\d))/g,' ')} ₽`);
  assert.ok(fs.statSync(path.join(out,`assets/rooms/${room.id}-preview.jpg`)).size>10000,`Missing photograph ${room.id}`);
  return card;
});
let n=0;
const block=safeFacts(template.replace(/<article\b[\s\S]*?<\/article>/g,()=>cards[n++])
  .replace('https://www.belokurikha-san.ru/room/','https://www.katun-san.ru/pricing/')
  .replaceAll('«Белокуриха»','«Катунь»'));
write(path.join(out,'block.html'),block);
write(path.join(out,'rooms.css'),blockCSS(read('new-year-belokurikha-rooms/rooms.css').replaceAll('NYBelokRoomsAcrom','NYKatunRoomsAcrom').replace('max-width:1200px','max-width:1196px'),'katun'));
for(const weight of ['Regular','Bold']){
  const dest=path.join(out,`assets/fonts/Acrom-${weight}.woff`);
  fs.mkdirSync(path.dirname(dest),{recursive:true});
  fs.copyFileSync(path.join(root,`new-year-rooms/assets/fonts/Acrom-${weight}.woff`),dest);
}

if(process.argv[2]==='--live'){
  const live=new TextDecoder('windows-1251').decode(fs.readFileSync(process.argv[3]));
  const match=live.match(/<div class="new-year-page">([\s\S]*?)<\/div>\s*<\/div>\s*<div class="clear">/);
  assert.ok(match,'Official content section not found');
  let context=match[1].replace(/<!--[\s\S]*?-->/g,'');
  context=context.replace(/<div class="video-gallery">[\s\S]*?<div class="video-title">[\s\S]*?<\/div>\s*<\/div>\s*<\/div>/,
    '<a class="katun-demo-video" href="https://vk.com/video_ext.php?oid=-59518897&amp;id=456240275&amp;hd=2" target="_blank" rel="noopener noreferrer"><img src="https://belokurikha.ru/wp-content/uploads/2026/09/img_2189-1.png" alt="Новогодняя программа"><span>Смотреть видео ↗</span></a>');
  context=context.replace(/<a class="e1-btn[^>]*js-theme-modal"[^>]*>(.*?)<\/a>/gs,'<button type="button" class="button-primary js-theme-modal" data-modal-target="main-modal" data-modal-caption="Заявка на Новый год!">$1</button>');
  context=context.replaceAll('https://www.belokurikha.ru/files_ao/documents/new-year2026/','./assets/');
  // PDFs are linked, not bundled as demo assets.
  context=context.replace('./assets/kat-slide.pdf','https://belokurikha.ru/files_ao/documents/new-year2026/kat-slide.pdf');
  assert.ok(!/<script|<form\b/i.test(context));
  write(path.join(demo,'context.html'),context);
}
const context=read('new-year-katun-san/context.html');
const demoBlock=block.replaceAll(prefix,'../new-year-katun-rooms/');
const content=context.replace('<section aria-labelledby="stories-title"',`${demoBlock}\n<section aria-labelledby="stories-title"`);
const dialog=read('new-year-belokurikha-san/rooms-demo.html').replaceAll('ny-belok','ny-katun');
write(path.join(demo,'index.html'),`<!doctype html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Новый год — санаторий «Катунь»</title><meta name="robots" content="noindex,nofollow">
<link rel="stylesheet" href="./styles.css?v=20261127-green"><link rel="stylesheet" href="../new-year-katun-rooms/rooms.css?v=20261127-green"><link rel="stylesheet" href="./rooms-demo.css"><script src="./rooms-demo.js" defer></script></head>
<body><main class="new-year-page">${content}</main>${dialog}</body></html>`);
const demoCSS=read('new-year-belokurikha-san/styles.css').replaceAll('1200px','1196px')+contextCSS('katun');
write(path.join(demo,'styles.css'),demoCSS);
write(path.join(demo,'rooms-demo.js'),read('new-year-belokurikha-san/rooms-demo.js').replaceAll('ny-belok','ny-katun'));
write(path.join(demo,'rooms-demo.css'),read('new-year-belokurikha-san/rooms-demo.css').replaceAll('ny-belok','ny-katun').replaceAll('1200px','1196px')+'\nbody{margin:0}.katun-demo-video{position:relative;display:block;border-radius:20px;overflow:hidden;color:white}.katun-demo-video img{display:block;width:100%;height:auto}.katun-demo-video span{position:absolute;bottom:20px;left:20px;padding:10px 16px;border-radius:10px;background:#173b53e6}.new-year-page .button-primary{display:inline-flex;align-items:center;justify-content:center}.new-year-page .stories a,.new-year-page .card-actions a{color:inherit}\n');
const assetPaths=new Set([...`${context}\n${demoCSS}`.matchAll(/(?:src=["']|url\(["'])\.\/(assets\/[^"')]+)["')]/g)].map(m=>m[1]));
for(const asset of assetPaths){
  const dest=path.join(demo,asset);fs.mkdirSync(path.dirname(dest),{recursive:true});
  fs.copyFileSync(path.join(root,'new-year-belokurikha-san',asset),dest);
}
assert.ok(fs.existsSync(path.join(out,'INSTALL.html')));
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'ny-katun-rooms-'));
execFileSync('zip',['-qr',path.join(tmp,'block.zip'),'new-year-katun-rooms','-x','*.DS_Store'],{cwd:root});
fs.copyFileSync(path.join(tmp,'block.zip'),path.join(root,'downloads/new-year-katun-rooms-block.zip'));
fs.rmSync(tmp,{recursive:true,force:true});
console.log('Built Katun room block, context demo and standalone ZIP.');
