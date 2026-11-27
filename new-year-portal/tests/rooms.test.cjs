const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const rooms = html.match(/<section class="ny-rooms section wrap"[\s\S]*?<\/section>/)[0];
// These controls must use the site's modal contract, not send guests to another page.
const controls = [...rooms.matchAll(/<(a|button)\b([^>]*class="ny-room__book"[^>]*)>/g)];
assert.equal(controls.length, 4);
for (const [, tag, attributes] of controls) {
  assert.equal(tag, 'button', 'Room booking must be a modal button, not a navigation link');
  assert.match(attributes, /type="button"/);
  assert.match(attributes, /data-fancybox(?:\s|=)/);
  assert.match(attributes, /data-src="#hidden_6"/);
  assert.doesNotMatch(attributes, /\bhref=|data-booking\b/);
}
assert.ok(html.indexOf('aria-label="Новогодние банкеты"') < html.indexOf('id="new-year-rooms"'));
assert.ok(html.indexOf('id="new-year-rooms"') < html.indexOf('class="stories section"'));
assert.doesNotMatch(rooms, /ny-rooms__terms|reservation\/|online-rules/);
console.log('PASS: four room buttons target the existing popup; block follows banquets and precedes stories');
