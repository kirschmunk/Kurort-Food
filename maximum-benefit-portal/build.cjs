const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {execFileSync} = require('node:child_process');
const root = __dirname;
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const fragment = html.match(/<main class="maximum-benefit-page"[\s\S]*?<\/main>/)?.[0];
if (!fragment) throw new Error('Main page fragment not found');
fs.writeFileSync(path.join(root, 'page-content.html'), fragment + '\n');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'maximum-benefit-package-'));
try {
  const dest = path.join(temp, 'maximum-benefit-portal');
  fs.mkdirSync(dest);
  for (const file of ['page-content.html', 'styles.css', 'script.js', 'README.md']) fs.copyFileSync(path.join(root, file), path.join(dest, file));
  const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
  const assets = new Set([
    ...[...fragment.matchAll(/(?:src|href)="(\.\/assets\/[^"#]+)"/g)].map(m=>m[1]),
    ...[...css.matchAll(/url\(['"]?(\.\/assets\/[^)'" ]+)/g)].map(m=>m[1])
  ]);
  for (const asset of assets) {
    const target = path.join(dest, asset);
    fs.mkdirSync(path.dirname(target), {recursive:true});
    fs.copyFileSync(path.join(root, asset), target);
  }
  const archive = path.join(temp, 'source.zip');
  execFileSync('zip', ['-qr', archive, 'maximum-benefit-portal'], {cwd:temp});
  const downloads = path.resolve(root, '../downloads');
  fs.mkdirSync(downloads, {recursive:true});
  fs.copyFileSync(archive, path.join(downloads, 'maximum-benefit-portal-source.zip'));
  console.log('Built CMS fragment and source ZIP with referenced assets only (no template sections or demo dialog).');
} finally {fs.rmSync(temp, {recursive:true, force:true});}
