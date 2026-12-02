const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const file = path.join(__dirname, '../water.js');

// Catch missing initial render, broken wrapping, shared state and invalid empty navigation.
test('water gallery shows one initial slide and loops in both directions', () => {
  assert.ok(fs.existsSync(file), 'Gallery implementation is not present yet');
  const { createGallery } = require(file);
  const shown = [];
  const gallery = createGallery(3, index => shown.push(index));
  assert.deepEqual(shown, [0]);
  gallery.next(); gallery.next(); gallery.next(); gallery.prev();
  assert.deepEqual(shown, [0, 1, 2, 0, 2]);
});

test('water galleries retain independent positions', () => {
  assert.ok(fs.existsSync(file), 'Gallery implementation is not present yet');
  const { createGallery } = require(file);
  const first = [], second = [];
  const a = createGallery(2, n => first.push(n));
  const b = createGallery(2, n => second.push(n));
  a.next(); a.prev(); b.prev();
  assert.deepEqual(first, [0, 1, 0]);
  assert.deepEqual(second, [0, 1]);
});

// Clicking a pagination dot must select its photo and update the arrow position.
test('water pagination selects a photo and arrows continue from that photo', () => {
  const { createGallery } = require(file);
  const shown = [];
  const gallery = createGallery(3, n => shown.push(n));
  assert.equal(typeof gallery.go, 'function');
  gallery.go(2); gallery.next(); gallery.go(1); gallery.prev();
  assert.deepEqual(shown, [0, 2, 0, 1, 0]);
});

test('water pagination ignores unavailable photos and repeated current selection', () => {
  const { createGallery } = require(file);
  const shown = [], empty = [], single = [];
  const gallery = createGallery(2, n => shown.push(n));
  assert.equal(typeof gallery.go, 'function');
  [0, -1, 2, 0.5, NaN, Infinity, '1'].forEach(n => gallery.go(n));
  gallery.go(1); gallery.go(1);
  const a = createGallery(0, n => empty.push(n));
  const b = createGallery(1, n => single.push(n));
  a.go(0); b.go(0); b.go(1);
  assert.deepEqual(shown, [0, 1]);
  assert.deepEqual(empty, []);
  assert.deepEqual(single, [0]);
});

test('empty gallery never announces a nonexistent slide; single stays on its photo', () => {
  assert.ok(fs.existsSync(file), 'Gallery implementation is not present yet');
  const { createGallery } = require(file);
  const empty = [], single = [];
  const a = createGallery(0, n => empty.push(n));
  const b = createGallery(1, n => single.push(n));
  a.next(); a.prev(); b.next(); b.prev();
  assert.deepEqual(empty, []);
  assert.deepEqual(single, [0]);
});
