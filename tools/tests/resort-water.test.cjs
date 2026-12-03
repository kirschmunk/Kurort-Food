const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const repo = path.resolve(__dirname, '../..');
const builder = path.join(repo, 'tools/package-resort-water.cjs');
const hash = data => createHash('sha256').update(data).digest('hex');
const suppliedHashes = [
  'b1b4ed1a3755d6211a8bb59426e649449e03a8d01d6bcac951300bc106cb0f32',
  '6a2bc5ed29925f8c83aa79bb0796417256c8fa35588211db226d084627b7c299',
  'fcb9f03a7fea3d29d886f5f5238a4ef7f8cb679b6d360c65e30979364c29bd0f',
  '2cdccfabfb96129107d4da4cc56c0ea7402b9b25f132bedb029240cc3278b58e',
];
function parse(html) {
  return JSON.parse(execFileSync('python3', ['-c', `
import json,sys
from html.parser import HTMLParser
class P(HTMLParser):
    def __init__(self): super().__init__(); self.nodes=[]
    def handle_starttag(self,tag,attrs): self.nodes.append([tag,dict(attrs)])
p=P(); p.feed(sys.stdin.read()); print(json.dumps(p.nodes))
`], { input: html, encoding: 'utf8' }));
}
for (const [slug, href] of [
  ['katun-water', 'https://www.katun-san.ru/treatment/preimushchestva.html'],
  ['sibir-water', 'https://sibir-san.ru/profili-lecheniya-2/'],
]) {
  test(`${slug}: fresh build preserves supplied gallery and produces a self-contained handoff for its host`, () => {
    assert.ok(fs.existsSync(builder), 'Resort water builder is required');
    const output = fs.mkdtempSync(path.join(os.tmpdir(), 'resort-water-test-'));
    try {
      execFileSync(process.execPath, [builder, '--output', output]);
      const root = path.join(output, slug);
      const block = fs.readFileSync(path.join(root, 'block.html'), 'utf8');
      for (const name of ['block.html', 'index.html', 'preview.html']) {
        const html = fs.readFileSync(path.join(root, name), 'utf8');
        const nodes = parse(html);
        const images = nodes.filter(([tag]) => tag === 'img').map(([, attrs]) => attrs.src);
        assert.deepEqual(images.map(src => hash(fs.readFileSync(path.join(root, src)))), suppliedHashes);
        const dots = nodes.filter(([,a]) => 'data-bk-water-go' in a).map(([,a]) => [a['data-bk-water-go'],a['aria-pressed']]);
        assert.deepEqual(dots, [['0','true'],['1','false'],['2','false'],['3','false']]);
        assert.deepEqual(nodes.filter(([tag]) => tag === 'a').map(([,a]) => a.href), [href]);
        assert.equal(nodes.filter(([tag]) => ['header','footer','h1'].includes(tag)).length, 0);
        assert.ok(html.includes('В санатории «Белокуриха» — единственные на курорте'), 'Do not reattribute the approved pool claim');
      }
      const css = fs.readFileSync(path.join(root,'water.css'),'utf8');
      for (const [,url] of css.matchAll(/url\(["']?([^\)"']+)["']?\)/g)) {
        assert.ok(fs.existsSync(path.join(root,url)), `Missing local font: ${url}`);
      }
      const zip = path.join(root,'developer.zip');
      if (slug === 'katun-water') {
        const consolePath = path.join(root, 'preview-console.js');
        assert.ok(fs.existsSync(consolePath), 'Katun needs a paste-ready temporary preview');
        const code = fs.readFileSync(consolePath, 'utf8');
        assert.equal(fs.readFileSync(path.join(root, 'preview-console.txt'), 'utf8'), code);
        // Parse the real generated payload without executing it on a live website.
        const payload = JSON.parse(code.match(/^const previewDocument = (.+);$/m)[1]);
        const preview = parse(payload);
        const photos = preview.filter(([tag]) => tag === 'img').map(([,a]) => a.src);
        assert.deepEqual(photos, ['water-on-stones.webp','woman-in-bath.webp','pool-training.webp','man-in-blue-bath.webp'].map(name => `https://kirschmunk.github.io/Kurort-Food/katun-water/assets/photos/${name}`));
        assert.equal(preview.filter(([,a]) => 'data-bk-water-go' in a).length, 4);
        assert.equal(preview.filter(([tag,a]) => tag === 'script' && a.src).length, 0, 'Carousel is included, not loaded as remote executable code');
        new (require('node:vm').Script)(code);
      }
      const entries = execFileSync('unzip',['-Z1',zip],{encoding:'utf8'}).trim().split('\n');
      if (slug === 'katun-water') assert.ok(entries.includes('preview-console.txt'));
      for (const [,url] of css.matchAll(/url\(["']?([^\)"']+)["']?\)/g)) {
        assert.ok(entries.includes(`upload/${slug}/${url}`), `Archive missing font: ${url}`);
      }
      const fromZip = entry => execFileSync('unzip',['-p',zip,entry]);
      assert.equal(fromZip('block.html').toString(), block.replaceAll('src="assets/',`src="/${slug}/assets/`));
      for (const entry of entries.filter(p => p.startsWith(`upload/${slug}/`) && !p.endsWith('/'))) {
        assert.deepEqual(fromZip(entry), fs.readFileSync(path.join(output,entry.slice(7))), entry);
      }
      const previewNodes = parse(fromZip('preview.html').toString());
      for (const [tag, attrs] of previewNodes) {
        const url = tag === 'link' ? attrs.href : attrs.src;
        if (url) assert.ok(entries.includes(url.split('?')[0]), `Archive missing ${url}`);
      }
      assert.equal(entries.filter(p=>p.endsWith('.webp')).length,4);
      const { createGallery } = require(path.join(root,'water.js'));
      let active;
      const gallery = createGallery(4, i => active=i);
      gallery.prev(); assert.equal(active,3);
      gallery.next(); assert.equal(active,0);
      gallery.go(2); assert.equal(active,2);
    } finally { fs.rmSync(output,{recursive:true,force:true}); }
  });
}
