const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {execFileSync} = require('node:child_process');
const repo = path.resolve(__dirname, '../..');

// Catch generation dropping content/assets or wiring a resort CTA to the portal.
test('resort handoffs preserve approved content and work without the portal folder', () => {
  const builder = path.join(repo, 'tools/package-maximum-benefit-resorts.cjs');
  assert.ok(fs.existsSync(builder), 'Resort package builder is missing');
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'mb-resorts-test-'));
  try {
    require(builder).build(out);
    const original = fs.readFileSync(path.join(repo, 'maximum-benefit-portal/page-content.html'), 'utf8');
    const text = html => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    for (const resort of ['belokurikha', 'katun', 'sibir']) {
      const slug = `maximum-benefit-${resort}`;
      const dest = path.join(out, slug);
      const extract = path.join(out, `extract-${resort}`);
      fs.mkdirSync(extract);
      execFileSync('unzip', ['-q', path.join(dest, 'developer.zip'), '-d', extract]);
      const pkg = path.join(extract, slug);
      const html = fs.readFileSync(path.join(pkg, 'page-content.html'), 'utf8');
      const css = fs.readFileSync(path.join(pkg, 'styles.css'), 'utf8');
      assert.equal(text(html), text(original));
      assert.ok(!/<(?:main|html|head|body|dialog|header)\b/i.test(html));
      assert.ok(!fs.existsSync(path.join(pkg, 'demo.js')));
      assert.ok(!fs.existsSync(path.join(pkg, 'index.html')));
      const buttons = [...html.matchAll(/<button[^>]*data-mb-booking[^>]*>/g)].map(m=>m[0]);
      assert.equal(buttons.length, 4);
      for (const button of buttons) {
        assert.match(button, /type="button"/);
        if (resort === 'sibir') assert.match(button, /data-fancybox data-src="#popup-5"/);
        else {
          assert.match(button, /js-theme-modal/);
          assert.match(button, /data-modal-target="main-modal"/);
          assert.ok(!button.includes('data-fancybox'));
        }
      }
      const refs = [...html.matchAll(/(?:src|href)="(\.\/assets\/[^"#]+)"/g), ...css.matchAll(/url\(['"]?(\.\/assets\/[^)'" ]+)/g)].map(m=>m[1]);
      assert.ok(refs.length > 10);
      for (const ref of refs) assert.ok(fs.statSync(path.resolve(pkg, ref)).size > 0, `Missing ${slug}/${ref}`);
      assert.deepEqual(fs.readFileSync(path.join(pkg, 'assets/calendar-jan-feb-2027.png')), fs.readFileSync(path.join(repo, 'maximum-benefit-portal/assets/calendar-jan-feb-2027.png')));
      assert.deepEqual(fs.readFileSync(path.join(pkg, 'script.js')), fs.readFileSync(path.join(repo, 'maximum-benefit-portal/script.js')));
    }
  } finally { fs.rmSync(out, {recursive:true, force:true}); }
});
