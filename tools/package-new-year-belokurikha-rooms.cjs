// Build a sanatorium-specific handoff from the approved room-card design.
// Run from any directory; the portal and its handoff remain unchanged.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const out = path.join(root, 'new-year-belokurikha-rooms');
const demo = path.join(root, 'new-year-belokurikha-san');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
let block = read('new-year-rooms/block.html')
  .replace('«Три новогодних истории»', '«Новогодние истории»')
  .replaceAll('/wp-content/uploads/new-year-rooms/', '/upload/new-year-belokurikha-rooms/')
  .replace('https://belokurikha.ru/rooms/', 'https://www.belokurikha-san.ru/room/')
  .replaceAll('class="ny-room__book" data-fancybox data-src="#hidden_6"', 'class="ny-room__book js-theme-modal" data-modal-target="main-modal" data-modal-caption="Заявка на Новый год!"')
  .replace(/ data-title="[^"]*"/g, '')
  .replace('Уютные стандарты и комфорты — выберите свой номер для отдыха в зимней Белокурихе.', 'Стандарты и комфорты санатория «Белокуриха» — выберите свой номер для зимних каникул.');
assert.equal((block.match(/data-modal-target="main-modal"/g) || []).length, 4);
assert.ok(!block.includes('hidden_6'));
let css = read('new-year-rooms/rooms.css').replaceAll('NYRoomsAcrom', 'NYBelokRoomsAcrom').replace('max-width:1196px', 'max-width:1200px');
// Keep the block independent of the typography/spacing of the host CMS.
css += '\n#new-year-rooms .ny-room__facts dt{font-weight:400}\n#new-year-rooms .ny-room__price strong{color:#263746}\n';
fs.mkdirSync(path.join(out, 'assets/rooms'), { recursive: true });
fs.mkdirSync(path.join(out, 'assets/fonts'), { recursive: true });
fs.writeFileSync(path.join(out, 'block.html'), block);
fs.writeFileSync(path.join(out, 'rooms.css'), css);
for (const id of ['8321', '12004', '11978', '11980']) {
  assert.ok(fs.statSync(path.join(out, `assets/rooms/${id}-preview.jpg`)).size > 10000, `Missing official photograph ${id}`);
}
for (const weight of ['Regular', 'Bold']) fs.copyFileSync(path.join(root, `new-year-rooms/assets/fonts/Acrom-${weight}.woff`), path.join(out, `assets/fonts/Acrom-${weight}.woff`));

let html = fs.readFileSync(path.join(demo, 'index.html'), 'utf8');
const demoBlock = block.replaceAll('/upload/new-year-belokurikha-rooms/', '../new-year-belokurikha-rooms/');
const marked = `<!-- BEGIN BELOKURIKHA ROOMS -->\n${demoBlock}\n<!-- END BELOKURIKHA ROOMS -->\n\n    `;
if (html.includes('<!-- BEGIN BELOKURIKHA ROOMS -->')) html = html.replace(/<!-- BEGIN BELOKURIKHA ROOMS -->[\s\S]*?<!-- END BELOKURIKHA ROOMS -->\s*/, marked);
else html = html.replace('    <section class="stories section"', `    ${marked}<section class="stories section"`);
if (!html.includes('../new-year-belokurikha-rooms/rooms.css')) html = html.replace('</head>', '  <link rel="stylesheet" href="../new-year-belokurikha-rooms/rooms.css?v=20261127">\n  <link rel="stylesheet" href="./rooms-demo.css?v=20261127">\n  <script src="./rooms-demo.js?v=20261127" defer></script>\n</head>');
if (!html.includes('id="ny-belok-booking-demo"')) html = html.replace('</body>', `${fs.readFileSync(path.join(demo, 'rooms-demo.html'), 'utf8')}\n</body>`);
fs.writeFileSync(path.join(demo, 'index.html'), html);
assert.ok(html.indexOf('id="new-year-rooms"') > html.indexOf('Банкет «Высота 2027»'));
assert.ok(html.indexOf('id="new-year-rooms"') < html.indexOf('id="stories-title"'));
assert.ok(fs.existsSync(path.join(out, 'INSTALL.html')));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ny-belok-rooms-'));
execFileSync('zip', ['-qr', path.join(tmp, 'block.zip'), 'new-year-belokurikha-rooms', '-x', '*.DS_Store'], { cwd: root });
fs.copyFileSync(path.join(tmp, 'block.zip'), path.join(root, 'downloads/new-year-belokurikha-rooms-block.zip'));
fs.rmSync(tmp, { recursive: true, force: true });
console.log('PASS: standalone Belokurikha room block and full-page demo packaged');
