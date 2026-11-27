const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {blockCSS}=require('../../tools/new-year-room-theme.cjs');
const source=fs.readFileSync(path.join(__dirname,'../../new-year-belokurikha-rooms/rooms.css'),'utf8');
function luminance(hex){
  const values=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
  return values[0]*.2126+values[1]*.7152+values[2]*.0722;
}
test('Sibir room booking matches the supplied coral reference with readable labels',()=>{
  const css=blockCSS(source,'sibir');
  const rule=css.match(/\.ny-room__book\{([^}]+)\}/)[1];
  const bg=rule.match(/background:(#[0-9a-f]{6})/)[1];
  const fg=rule.match(/color:(#[0-9a-f]{3,6})/)[1];
  assert.equal(bg,'#f55361','match the supplied Siberian Format accent in sRGB');
  const text=fg.length===4?'#'+[...fg.slice(1)].map(c=>c+c).join(''):fg;
  const contrast=(Math.max(luminance(bg),luminance(text))+.05)/(Math.min(luminance(bg),luminance(text))+.05);
  const size=Number(rule.match(/font-size:([\d.]+)px/)[1]);
  const bold=/font-weight:700/.test(rule);
  assert.ok(contrast>=4.5||(contrast>=3&&bold&&size>=18.67),'labels must meet text contrast for their rendered size');
  assert.match(css,/\.ny-room__caption\{[^}]*color:#fff/,'photo captions must stay white');
});

test('Sibir room cards remain white at rest and on hover',()=>{
  const css=blockCSS(source,'sibir');
  for(const selector of [/\.ny-room\{([^}]+)\}/,/\.ny-room:hover\{([^}]+)\}/]){
    const rule=css.match(selector)[1];
    assert.match(rule,/background:#fff(?:fff)?(?:;|$)/,'do not tint the room surface');
  }
});
