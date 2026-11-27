const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const root = path.resolve(__dirname, '../..');
const read = file => fs.existsSync(path.join(root,file)) ? fs.readFileSync(path.join(root,file),'utf8') : '';
const block = () => read('new-year-katun-rooms/block.html');

test('Katun handoff displays its own four room offers and daily holiday prices', () => {
  const cards = [...block().matchAll(/<article\b[\s\S]*?<\/article>/g)].map(m=>m[0]);
  assert.equal(cards.length,4);
  const expected = [['12138','Стандарт','двухместный',15,2,0,8350],['12137','Стандарт','одноместный',15,1,0,11900],['12139','Комфорт','двухместный',15,2,0,9150],['12140','Комфорт','одноместный',15,1,1,12050]];
  expected.forEach(([id,category,type,area,main,extra,price],i)=>{
    const card=cards[i];
    assert.ok(card.includes(`data-room="${id}"`));
    assert.ok(card.includes(category)&&card.includes(type));
    assert.deepEqual([...card.matchAll(/<dd>(.*?)<\/dd>/g)].map(m=>m[1]),[`${area} м²`,`${main}`,`${extra}`]);
    assert.ok(card.includes(`data-price="${price}"`));
    assert.ok(card.includes(String(price).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' ₽'));
    const image=card.match(/<img[^>]+src="([^"]+)"/)[1];
    assert.equal(image,`/upload/new-year-katun-rooms/assets/rooms/${id}-preview.jpg`);
    assert.ok(fs.statSync(path.join(root,image.replace('/upload/',''))).size>10000);
  });
  assert.match(cards[0],/<p>Твин \/ Дабл<\/p>/);
  assert.match(cards[2],/<p>Дабл<\/p>/);
});

test('Katun booking buttons integrate with the existing site popup',()=>{
  const buttons=[...block().matchAll(/<button\b([^>]+)>Забронировать<\/button>/g)];
  assert.equal(buttons.length,4);
  for(const [,attrs] of buttons){
    assert.match(attrs,/type="button"/);
    assert.match(attrs,/class="[^"]*js-theme-modal/);
    assert.match(attrs,/data-modal-target="main-modal"/);
    assert.match(attrs,/data-modal-caption="Заявка на Новый год!"/);
    assert.doesNotMatch(attrs,/href=|data-fancybox/);
  }
  assert.match(block(),/href="https:\/\/www\.katun-san\.ru\/pricing\/"/);
});

test('Katun demo inserts exactly one room section between its banquets and stories',()=>{
  const html=read('new-year-katun-san/index.html');
  const rooms=html.indexOf('id="new-year-rooms"');
  assert.ok(rooms>html.indexOf('Банкет «Музыкальный взрыв»'));
  assert.ok(rooms<html.indexOf('id="stories-title"'));
  assert.equal((html.match(/id="new-year-rooms"/g)||[]).length,1);
  assert.equal((html.match(/class="banquet-card"/g)||[]).length,2);
  assert.doesNotMatch(html,/Банкет «Дереза Пати»|Банкет «Высота 2027»|data-fancybox/);
});

test('Katun ZIP is a standalone block, not a copy of the whole demo',()=>{
  const zip=path.join(root,'downloads/new-year-katun-rooms-block.zip');
  assert.ok(fs.existsSync(zip));
  const files=execFileSync('unzip',['-Z1',zip],{encoding:'utf8'}).trim().split('\n').filter(f=>!f.endsWith('/'));
  assert.equal(files.length,9);
  assert.ok(files.includes('new-year-katun-rooms/INSTALL.html'));
  assert.ok(files.includes('new-year-katun-rooms/block.html'));
  assert.ok(files.includes('new-year-katun-rooms/rooms.css'));
  assert.equal(files.filter(f=>f.endsWith('.jpg')).length,4);
  assert.equal(files.filter(f=>f.endsWith('.woff')).length,2);
  assert.doesNotMatch(block(),/<main|<script|<dialog|<!doctype|ny-rooms__terms/);
  const zipped=execFileSync('unzip',['-p',zip,'new-year-katun-rooms/block.html'],{encoding:'utf8'});
  assert.equal(zipped,block());
});
