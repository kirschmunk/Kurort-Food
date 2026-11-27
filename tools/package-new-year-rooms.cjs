// Extract only the approved room section. Never include the full portal page in this archive.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const source = path.join(root, 'new-year-portal');
const out = path.join(root, 'new-year-rooms');
const html = fs.readFileSync(path.join(source, 'index.html'), 'utf8');
const pageCSS = fs.readFileSync(path.join(source, 'styles.css'), 'utf8');
const section = html.match(/<section class="ny-rooms section wrap"[\s\S]*?<\/section>/)?.[0];
assert.ok(section, 'Approved room section must exist');
assert.equal((section.match(/<article /g) || []).length, 4);
assert.ok(!section.includes('ny-rooms__terms'));
assert.ok(html.indexOf('aria-label="Новогодние банкеты"') < html.indexOf('id="new-year-rooms"'));
assert.ok(html.indexOf('id="new-year-rooms"') < html.indexOf('class="stories section"'));
const block = section.replace('class="ny-rooms section wrap"', 'class="ny-rooms"')
  .replace('class="section-heading ny-rooms__heading"', 'class="ny-rooms__heading"')
  .replaceAll('./assets/rooms/', '/wp-content/uploads/new-year-rooms/assets/rooms/');
const roomStyles = pageCSS.split('/* New Year rooms:')[1]?.split('/* BEGIN STATIC BANQUETS')[0];
assert.ok(roomStyles, 'Room-only stylesheet must exist');
const css = roomStyles.slice(roomStyles.indexOf('*/') + 2).trim()
  .replaceAll('.new-year-page .ny-rooms{', '#new-year-rooms{')
  .replaceAll('.new-year-page ', '#new-year-rooms ')
  .split('\n').filter(line => !line.includes('.ny-rooms__terms')).join('\n');
const base = `/* Self-contained room block; all rules are isolated to #new-year-rooms. */
@font-face{font-family:NYRoomsAcrom;src:url('./assets/fonts/Acrom-Regular.woff') format('woff');font-weight:400;font-display:swap}
@font-face{font-family:NYRoomsAcrom;src:url('./assets/fonts/Acrom-Bold.woff') format('woff');font-weight:700;font-display:swap}
#new-year-rooms,#new-year-rooms *{box-sizing:border-box}
#new-year-rooms{--muted:#667680;width:100%;max-width:1196px;margin:0 auto;padding:88px 0 32px;font:400 16px/1.55 NYRoomsAcrom,Arial,sans-serif;color:#263746;background:transparent;overflow:visible}
#new-year-rooms h2,#new-year-rooms h3,#new-year-rooms p{margin-top:0}
#new-year-rooms h2{font:700 clamp(28px,3vw,40px)/1.14 NYRoomsAcrom,Arial,sans-serif;letter-spacing:-.035em;text-transform:none;margin:0}
#new-year-rooms h3,#new-year-rooms a,#new-year-rooms dl{font-family:inherit}
#new-year-rooms .ny-rooms__heading{display:flex;justify-content:space-between;gap:24px}
@media(max-width:600px){#new-year-rooms{padding-top:58px}}
`;
fs.mkdirSync(path.join(out, 'assets/rooms'), { recursive: true });
fs.mkdirSync(path.join(out, 'assets/fonts'), { recursive: true });
fs.writeFileSync(path.join(out, 'block.html'), '<!-- Вставить после всех новогодних банкетов, перед разделом «Три новогодних истории». -->\n' + block + '\n');
fs.writeFileSync(path.join(out, 'rooms.css'), base + css + '\n');
for (const id of ['8321', '12004', '11978', '11980']) {
  fs.copyFileSync(path.join(source, `assets/rooms/${id}-preview.jpg`), path.join(out, `assets/rooms/${id}-preview.jpg`));
}
for (const weight of ['Regular', 'Bold']) {
  fs.copyFileSync(path.join(source, `assets/fonts/Acrom-${weight}.woff`), path.join(out, `assets/fonts/Acrom-${weight}.woff`));
}
assert.ok(!/new-year-page|banquet|stories-title|reviews-title|<script|<main|<!doctype/i.test(block));
assert.ok(!css.includes('.new-year-page'));
for (const name of ['block.html', 'rooms.css', 'INSTALL.html']) assert.ok(fs.existsSync(path.join(out, name)));
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'ny-rooms-package-'));
execFileSync('zip', ['-qr', path.join(temp, 'block.zip'), 'new-year-rooms', '-x', '*.DS_Store'], { cwd: root });
fs.copyFileSync(path.join(temp, 'block.zip'), path.join(root, 'downloads/new-year-rooms-block.zip'));
fs.rmSync(temp, { recursive: true, force: true });
console.log('PASS: block-only archive contains HTML, isolated CSS, 4 photographs, 2 fonts and installation instructions');
