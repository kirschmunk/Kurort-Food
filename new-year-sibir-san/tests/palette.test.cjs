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
test('Sibir booking buttons are pale and retain readable dark labels',()=>{
  const css=blockCSS(source,'sibir');
  const rule=css.match(/\.ny-room__book\{([^}]+)\}/)[1];
  const bg=rule.match(/background:(#[0-9a-f]{6})/)[1];
  const fg=rule.match(/color:(#[0-9a-f]{3,6})/)[1];
  assert.ok(luminance(bg)>.6,'booking fill should be a light neutral accent');
  const text=fg.length===4?'#'+[...fg.slice(1)].map(c=>c+c).join(''):fg;
  assert.ok((luminance(bg)+.05)/(luminance(text)+.05)>=4.5,'button label needs normal-text contrast');
  assert.match(css,/\.ny-room__caption\{[^}]*color:#fff/,'photo captions must stay white');
});
