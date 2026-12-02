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
  fs.cpSync(path.join(root, 'assets'), path.join(dest, 'assets'), {recursive:true, filter:p=>!p.endsWith('.DS_Store') && !p.endsWith('/logo.png')});
  const archive = path.join(temp, 'source.zip');
  execFileSync('zip', ['-qr', archive, 'maximum-benefit-portal'], {cwd:temp});
  const downloads = path.resolve(root, '../downloads');
  fs.mkdirSync(downloads, {recursive:true});
  fs.copyFileSync(archive, path.join(downloads, 'maximum-benefit-portal-source.zip'));
  console.log('Built CMS fragment and source ZIP (no demo header, dialog, analytics or submission code).');
} finally {fs.rmSync(temp, {recursive:true, force:true});}
