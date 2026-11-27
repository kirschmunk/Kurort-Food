// Shared presentation only; room data and native popup contracts remain hotel-specific.
const themes={
  katun:{main:'#4f806d',hover:'#3f6f5d',dark:'#284d42',muted:'#62746a',line:'#d8e8df',pale:'#f5f8f6',tint:'#edf4f0',active:'#e1eee5'},
  sibir:{main:'#8a6b6f',hover:'#74565a',dark:'#665456',muted:'#746d6d',line:'#e7dfdd',pale:'#fcfbfa',tint:'#f6f2f1',active:'#f0e7e5',button:'#ead9d7',buttonHover:'#dfc7c5',buttonText:'#594447',ink:'#383435',roomButton:'#f55361',roomButtonHover:'#d64250',roomButtonText:'#fff',roomButtonSize:'19px'}
};
function safeFacts(html){
  return html.replace(/<dl class="ny-room__facts">([\s\S]*?)<\/dl>/g,(_,facts)=>
    `<div class="ny-room__facts">${facts.replaceAll('<div>','<dl>').replaceAll('</div>','</dl>')}</div>`);
}
function blockCSS(css,hotel){
  const t=themes[hotel];
  const map={'#289cd8':t.main,'#147cac':t.hover,'#126ea2':t.dark,'#12668f':t.dark,'#265b78':t.dark,'#667680':t.muted,'#647885':t.muted,'#c8e4f2':t.line,'#e2eaf0':t.line,'#dce7ed':t.line,'#f7fafc':t.pale,'#edf7fc':t.tint,'#dff1fb':t.active,'#e9f5fc':t.active,'#8fc7e3':t.main,'#85c4e3':t.main,'#126ea212':t.dark+'12','#23439316':t.dark+'16'};
  let result=css.replace(/#[0-9a-f]{8}\b|#[0-9a-f]{6}\b/gi,c=>map[c.toLowerCase()]||c)
    .replace('.ny-room__facts>div{','.ny-room__facts>dl{margin:0;padding:0;border:0;');
  if(t.button){
    result=result.replace(/(\.ny-room__book\{)([^}]+)(\})/,(_,start,rule,end)=>start+rule.replace(`background:${t.main}`,`background:${t.roomButton||t.button}`).replace('color:#fff',`color:${t.roomButtonText||t.buttonText}`).replace('font-size:16px',`font-size:${t.roomButtonSize||'16px'}`)+end)
      .replace(`.ny-room__book:hover{background:${t.hover}}`,`.ny-room__book:hover{background:${t.roomButtonHover||t.buttonHover}}`)
      .replaceAll('#263746',t.ink);
  }
  if(hotel==='sibir'){
    result=result.replace(/(\.ny-room(?::hover)?\{)([^}]+)\}/g,(_,selector,rule)=>selector+rule
      .replace(/background:#[0-9a-f]+/,'background:#ffffff')
      .replace(/border:1px solid #[0-9a-f]+/,'border:1px solid #e6e6e6')
      .replace(/border-color:#[0-9a-f]+/,'border-color:#d4d4d4')
      .replace(/box-shadow:[^;]+/,'box-shadow:0 10px 20px #00000014')+'}');
  }
  return result;
}
function contextCSS(hotel){
  const t=themes[hotel];
  return `\n/* Preview theme: adapted to ${hotel}; not included in the standalone handoff. */
.new-year-page{--blue:${t.main};--blue-dark:${t.dark};--line:${t.line};--ice:${t.tint};--mint:${t.active};--muted:${t.muted}${t.ink?`;--ink:${t.ink}`:''}}
.new-year-page .period,.new-year-page .booking-strip,.new-year-page .stories{background-color:${t.tint};background-image:linear-gradient(${t.tint}c9,${t.tint}c9),url('./assets/brief/background-stories.png')}
.new-year-page .banquet-card{background-color:${t.pale};background-image:linear-gradient(${t.pale}cf,${t.pale}cf),url('./assets/brief/background-banquets.png');border-color:${t.line}}
.new-year-page .button-primary,.new-year-page .banquet-booking{background:${t.button||t.main};color:${t.buttonText||'#fff'};border-radius:20px;box-shadow:0 8px 22px ${t.dark}18}
.new-year-page .button-primary:hover,.new-year-page .banquet-booking:hover{background:${t.buttonHover||t.hover}}
.new-year-page .dinner-card,.new-year-page [aria-labelledby="dinner-title"]>div[style]{background:${t.tint}!important;border-color:${t.line}}
.new-year-page .banquet-phone,.new-year-page .card-actions a,.new-year-page .story-lines a{color:${t.dark}}
.new-year-page .banquet-details a{color:${t.dark}!important}
.new-year-page .banquet-details li::marker,.new-year-page .dinner-card li::marker{color:${t.main}}
.new-year-page .highlight{box-shadow:0 12px 28px ${t.dark}0d}.new-year-page .highlight:hover{border-color:${t.main};box-shadow:0 20px 40px ${t.dark}20}
.new-year-page .review{border-color:${t.line};border-top-color:#d2aa39}
`;
}
module.exports={safeFacts,blockCSS,contextCSS,themes};
