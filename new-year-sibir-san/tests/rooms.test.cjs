const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..');
const read=p=>fs.existsSync(path.join(root,p))?fs.readFileSync(path.join(root,p),'utf8'):'';
const block=()=>read('new-year-sibir-rooms/block.html');

test('Sibir handoff offers the four selected rooms at their own holiday rates',()=>{
  const cards=[...block().matchAll(/<article\b[\s\S]*?<\/article>/g)].map(m=>m[0]);
  assert.equal(cards.length,4);
  const expected=[['12267','Стандарт','двухместный',15,2,0,8100],['12266','Стандарт','одноместный',15,1,1,11700],['12187','Комфорт','одноместный',15,1,1,11900],['2533','Джуниор сюит','однокомнатный',30,1,3,15800]];
  expected.forEach(([id,name,type,area,main,extra,price],i)=>{
    const c=cards[i];
    assert.ok(c.includes(`data-room="${id}"`));
    assert.ok(c.includes(name)&&c.includes(type));
    assert.deepEqual([...c.matchAll(/<dd>(.*?)<\/dd>/g)].map(m=>m[1]),[`${area} м²`,`${main}`,`${extra}`]);
    assert.ok(c.includes(`data-price="${price}">${String(price).replace(/\B(?=(\d{3})+(?!\d))/g,' ')} ₽`));
    assert.match(c,/<span>3<sup>\*<\/sup><\/span>/);
    assert.ok(fs.statSync(path.join(root,`new-year-sibir-rooms/assets/rooms/${id}-preview.jpg`)).size>10000);
  });
});

test('Sibir booking opens its native Fancybox target, never Katun or online booking',()=>{
  const buttons=[...block().matchAll(/<button\b([^>]+)>Забронировать<\/button>/g)];
  assert.equal(buttons.length,4);
  for(const [,attrs] of buttons){assert.match(attrs,/data-fancybox/);assert.match(attrs,/data-src="#popup-5"/);assert.doesNotMatch(attrs,/href=|js-theme-modal|main-modal/);}
  assert.match(block(),/href="https:\/\/sibir-san.ru\/ceny\/"/);
});

test('Sibir demo places rooms between its own banquets and stories without live forms',()=>{
  const html=read('new-year-sibir-san/index.html');
  assert.ok(html.indexOf('id="new-year-rooms"')>html.indexOf('Банкет «Золотое руно»'));
  assert.ok(html.indexOf('id="new-year-rooms"')<html.indexOf('id="stories-title"'));
  assert.equal((html.match(/id="new-year-rooms"/g)||[]).length,1);
  assert.equal((html.match(/class="banquet-card"/g)||[]).length,2);
  assert.doesNotMatch(html,/<form\b|wpcf7|Банкет «Музыкальный взрыв»|Банкет «Дереза Пати»/);
});

test('both handoffs keep facts together in legacy editors and packages match source',()=>{
  for(const hotel of ['katun','sibir']){
    const html=read(`new-year-${hotel}-rooms/block.html`);
    const facts=[...html.matchAll(/<div class="ny-room__facts">([\s\S]*?)<\/div>/g)];
    assert.equal(facts.length,4,hotel+' must not use div children inside a dl');
    for(const [,fact] of facts) assert.equal((fact.match(/<dl>/g)||[]).length,3);
    const zip=path.join(root,`downloads/new-year-${hotel}-rooms-block.zip`);
    const files=execFileSync('unzip',['-Z1',zip],{encoding:'utf8'}).trim().split('\n').filter(f=>!f.endsWith('/'));
    assert.equal(files.length,9);
    assert.equal(execFileSync('unzip',['-p',zip,`new-year-${hotel}-rooms/block.html`],{encoding:'utf8'}),html);
    assert.doesNotMatch(html,/<main|<script|<dialog|ny-rooms__terms/);
  }
});
