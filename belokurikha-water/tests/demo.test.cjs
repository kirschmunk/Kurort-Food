const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');

test('published demo contains only the requested water block, without site chrome', () => {
  const file = path.resolve(__dirname, '../index.html');
  const parser = `
import json,sys
from html.parser import HTMLParser
class Body(HTMLParser):
    def __init__(self):
        super().__init__(); self.depth=0; self.children=[]
    def handle_starttag(self,tag,attrs):
        if tag=='body': self.depth=1; return
        if self.depth:
            if self.depth==1: self.children.append([tag,dict(attrs).get('class','')])
            if tag not in ('area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr'): self.depth+=1
    def handle_endtag(self,tag):
        if self.depth: self.depth-=1
p=Body()
with open(sys.argv[1]) as f: p.feed(f.read())
print(json.dumps(p.children))
`;
  const children = JSON.parse(execFileSync('python3', ['-c', parser, file], { encoding: 'utf8' }));
  assert.deepEqual(children, [['section', 'bk-water'], ['script', '']]);
});

test('all block versions show the four supplied originals in the requested order with matching dots', () => {
  const parser = `
import json,sys
from html.parser import HTMLParser
class Images(HTMLParser):
    def __init__(self): super().__init__(); self.images=[]; self.dots=[]; self.slides=[]
    def handle_starttag(self,tag,attrs):
        attrs=dict(attrs)
        if tag=='img': self.images.append(attrs.get('src'))
        if 'data-bk-water-go' in attrs: self.dots.append([attrs['data-bk-water-go'],attrs.get('aria-pressed')])
        if 'data-bk-water-slide' in attrs: self.slides.append('hidden' in attrs)
p=Images()
with open(sys.argv[1]) as f: p.feed(f.read())
print(json.dumps([p.images,p.dots,p.slides]))
`;
  // Hashes of the four supplied originals: stream, woman, pool equipment, blue bath.
  const expectedHashes = [
    'b1b4ed1a3755d6211a8bb59426e649449e03a8d01d6bcac951300bc106cb0f32',
    '6a2bc5ed29925f8c83aa79bb0796417256c8fa35588211db226d084627b7c299',
    'fcb9f03a7fea3d29d886f5f5238a4ef7f8cb679b6d360c65e30979364c29bd0f',
    '2cdccfabfb96129107d4da4cc56c0ea7402b9b25f132bedb029240cc3278b58e',
  ];
  for (const name of ['block.html', 'index.html', 'preview.html']) {
    const file = path.resolve(__dirname, '..', name);
    const [images, dots, hidden] = JSON.parse(execFileSync('python3', ['-c', parser, file], { encoding: 'utf8' }));
    const hashes = images.map(src => createHash('sha256').update(fs.readFileSync(path.resolve(path.dirname(file), src))).digest('hex'));
    assert.deepEqual(hashes, expectedHashes, name);
    assert.deepEqual(dots, [['0', 'true'], ['1', 'false'], ['2', 'false'], ['3', 'false']], name);
    assert.deepEqual(hidden, [false, true, true, true], name);
  }
});
