const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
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

test('demo starts with the supplied woman photo, followed by the couple photo', () => {
  const file = path.resolve(__dirname, '../index.html');
  const parser = `
import json,sys
from html.parser import HTMLParser
class Images(HTMLParser):
    def __init__(self): super().__init__(); self.images=[]
    def handle_starttag(self,tag,attrs):
        if tag=='img': self.images.append(dict(attrs).get('src'))
p=Images()
with open(sys.argv[1]) as f: p.feed(f.read())
print(json.dumps(p.images))
`;
  const images = JSON.parse(execFileSync('python3', ['-c', parser, file], { encoding: 'utf8' }));
  assert.deepEqual(images, ['assets/photos/mineral-bath.webp', 'assets/photos/mineral-pool.webp']);
});
