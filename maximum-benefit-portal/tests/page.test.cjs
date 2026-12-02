const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const {createHash} = require('node:crypto');
const root = path.join(__dirname, '..');
const source = path.join(root, 'script.js');
// Catch substituted font binaries: these hashes were measured from the portal's
// actual Regular/Bold font responses on 2026-12-02, independently of this package.
test('typography ships the exact Acrom fonts used by the portal', () => {
  const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
  const portalHashes = {
    400: '1e5774f23123e01a0facb9b7f3688fb26e860e971a699438de4905bcf4eefa2c',
    700: '2642aadce051b5e36e2b2f00bbfc8154051f522b35176d9051926e3e17bd703b'
  };
  const faces = [...css.matchAll(/@font-face\s*\{([^}]+)\}/g)].map(([, rule]) => ({
    weight: rule.match(/font-weight:\s*(\d+)/)?.[1],
    url: rule.match(/url\(['"]?([^)'" ]+)/)?.[1]
  }));
  for (const [weight, expected] of Object.entries(portalHashes)) {
    const face = faces.find(face => face.weight === weight);
    assert.ok(face?.url, `Missing Acrom ${weight} font face`);
    const bytes = fs.readFileSync(path.resolve(root, face.url));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), expected, `Acrom ${weight} differs from the portal`);
  }
});
// Catch a carousel advancing out of bounds, galleries sharing state, or lost callbacks.
test('maximum-benefit carousels wrap, notify and keep independent positions', () => {
  assert.ok(fs.existsSync(source), 'Carousel implementation is missing');
  const {createCarousel} = require(source);
  const seen = [];
  const a = createCarousel(3, index => seen.push(index));
  const b = createCarousel(5, () => {});
  a.prev(); a.next(); a.go(1); a.next(); a.next();
  assert.deepEqual(seen, [0, 2, 0, 1, 2, 0]);
  assert.equal(b.index, 0);
  b.prev(); assert.equal(b.index, 4); assert.equal(a.index, 0);
});
test('empty and single-photo galleries never announce nonexistent slides', () => {
  assert.ok(fs.existsSync(source), 'Carousel implementation is missing');
  const {createCarousel} = require(source);
  const empty = []; const one = [];
  const a = createCarousel(0, i => empty.push(i));
  a.next(); a.prev(); a.go(100);
  assert.deepEqual(empty, []);
  const b = createCarousel(1, i => one.push(i));
  b.next(); b.prev();
  assert.deepEqual(one, [0, 0, 0]);
});
// Catch handoff accidentally shipping the entire demo or missing a referenced dependency.
test('CMS package is self-contained and preserves the exact supplied calendar', () => {
  assert.ok(fs.existsSync(path.join(root, 'build.cjs')), 'Package builder is missing');
  // Authoring-only assets must not leak into the integration archive.
  const unusedAsset = path.join(root, 'assets', 'unused-package-test.txt');
  try {
    fs.writeFileSync(unusedAsset, 'Not referenced by the page.');
    execFileSync(process.execPath, [path.join(root, 'build.cjs')]);
  } finally { fs.rmSync(unusedAsset, {force:true}); }
  const fragment = fs.readFileSync(path.join(root, 'page-content.html'), 'utf8');
  assert.ok(!/<(?:header|dialog|html|head|body)\b/i.test(fragment), 'CMS fragment contains demo chrome');
  assert.ok(!/figma\.com\/api\/mcp\/asset/.test(fragment), 'Temporary image URL leaked');
  const calendar = [...fragment.matchAll(/<a\b[^>]+href="([^"]+)"[^>]*>особая программа<\/a>/g)];
  assert.equal(calendar.length, 1);
  assert.match(calendar[0][0], /target="_blank"/);
  const localCalendar = path.resolve(root, calendar[0][1]);
  const hash = p => createHash('sha256').update(fs.readFileSync(p)).digest('hex');
  // SHA-256 of the supplied original, independently measured before packaging.
  assert.equal(hash(localCalendar), '25c2a87ae6110ab4dd5478e24d33b632ba87c1c11e93a57b2ffbfb324d404914');
  const zip = path.join(root, '../downloads/maximum-benefit-portal-source.zip');
  const entries = execFileSync('unzip', ['-Z1', zip], {encoding:'utf8'}).split('\n');
  assert.ok(!entries.some(p => /(?:index\.html|tests\/|demo\.(?:css|js))$/.test(p)));
  const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
  const urls = [...fragment.matchAll(/(?:src|href)="(\.\/assets\/[^"#]+)"/g), ...css.matchAll(/url\(['"]?(\.\/assets\/[^)'" ]+)/g)].map(m=>m[1]);
  assert.ok(urls.length > 10);
  for (const url of urls) {
    assert.ok(fs.statSync(path.resolve(root, url)).size > 0, `Empty asset ${url}`);
    assert.ok(entries.includes('maximum-benefit-portal/' + url.slice(2)), `ZIP missing ${url}`);
  }
  const includedAssets = entries.filter(p => p.startsWith('maximum-benefit-portal/assets/') && !p.endsWith('/'));
  const referencedAssets = [...new Set(urls.map(url => 'maximum-benefit-portal/' + url.slice(2)))];
  assert.deepEqual(includedAssets.sort(), referencedAssets.sort(), 'ZIP contains unused template or authoring assets');
});
