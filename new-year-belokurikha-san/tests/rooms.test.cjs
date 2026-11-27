const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const root = path.resolve(__dirname, '../..');
const read = file => fs.existsSync(path.join(root, file)) ? fs.readFileSync(path.join(root, file), 'utf8') : '';
const block = () => read('new-year-belokurikha-rooms/block.html');

// Protect the delivered room data from an accidental cross-sanatorium copy.
test('handoff renders the four verified Belokurikha offers', () => {
  const cards = [...block().matchAll(/<article\b[\s\S]*?<\/article>/g)].map(m => m[0]);
  assert.equal(cards.length, 4);
  const expected = [['8321', 'Стандарт', 'двухместный', 15, 2, 0, 8750], ['12004', 'Стандарт', 'одноместный', 15, 1, 1, 12200], ['11978', 'Комфорт', 'двухместный', 23, 2, 1, 9550], ['11980', 'Комфорт', 'одноместный', 15, 1, 1, 12450]];
  expected.forEach(([id, category, type, area, main, extra, price], i) => {
    const card = cards[i];
    assert.ok(card.includes(`data-room="${id}"`));
    assert.ok(card.includes(category) && card.includes(type));
    assert.deepEqual([...card.matchAll(/<dd>(.*?)<\/dd>/g)].map(m => m[1]), [`${area} м²`, `${main}`, `${extra}`]);
    assert.ok(card.includes(`data-price="${price}"`));
    const image = card.match(/<img[^>]+src="([^"]+)"/)[1];
    assert.ok(image.startsWith('/upload/new-year-belokurikha-rooms/'));
    assert.ok(fs.statSync(path.join(root, image.replace('/upload/', ''))).size > 10000);
  });
});

test('booking controls target the sanatorium template and never navigate', () => {
  const buttons = [...block().matchAll(/<button\b([^>]+)>Забронировать<\/button>/g)];
  assert.equal(buttons.length, 4);
  for (const [, attrs] of buttons) {
    assert.match(attrs, /type="button"/);
    assert.match(attrs, /class="[^"]*js-theme-modal/);
    assert.match(attrs, /data-modal-target="main-modal"/);
    assert.match(attrs, /data-modal-caption="Заявка на Новый год!"/);
    assert.doesNotMatch(attrs, /href=|data-fancybox|hidden_6/);
  }
  assert.match(block(), /href="https:\/\/www\.belokurikha-san\.ru\/room\/"/);
});

test('demo places rooms after all banquets and before stories', () => {
  const html = read('new-year-belokurikha-san/index.html');
  const rooms = html.indexOf('id="new-year-rooms"');
  assert.ok(rooms > html.indexOf('Банкет «Высота 2027»'));
  assert.ok(rooms < html.indexOf('id="stories-title"'));
  assert.equal((html.match(/id="new-year-rooms"/g) || []).length, 1);
});

test('archive contains only the insertable block and its own dependencies', () => {
  const archive = path.join(root, 'downloads/new-year-belokurikha-rooms-block.zip');
  assert.ok(fs.existsSync(archive));
  const files = execFileSync('unzip', ['-Z1', archive], { encoding: 'utf8' }).trim().split('\n').filter(p => !p.endsWith('/'));
  assert.equal(files.length, 9);
  assert.ok(files.includes('new-year-belokurikha-rooms/INSTALL.html'));
  assert.ok(files.includes('new-year-belokurikha-rooms/block.html'));
  assert.ok(files.includes('new-year-belokurikha-rooms/rooms.css'));
  assert.equal(files.filter(f => f.endsWith('.jpg')).length, 4);
  assert.equal(files.filter(f => f.endsWith('.woff')).length, 2);
  assert.doesNotMatch(block(), /<main|<script|<dialog|<!doctype|ny-rooms__terms/);
});
