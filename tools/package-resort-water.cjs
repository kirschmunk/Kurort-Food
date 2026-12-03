const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { execFileSync } = require('node:child_process');

const repo = path.resolve(__dirname, '..');
const source = path.join(repo, 'belokurikha-water');
const variants = [
  { slug: 'katun-water', theme: 'katun', name: 'Катунь', href: 'https://www.katun-san.ru/treatment/preimushchestva.html' },
  { slug: 'sibir-water', theme: 'sibir', name: 'Сибирь', href: 'https://sibir-san.ru/profili-lecheniya-2/' },
];

function build(outputRoot) {
  const originalBlock = fs.readFileSync(path.join(source, 'block.html'), 'utf8');
  const originalCss = fs.readFileSync(path.join(source, 'water.css'), 'utf8');
  const responsiveCss = fs.readFileSync(path.join(__dirname, 'resort-water-container.css'), 'utf8');
  for (const resort of variants) {
    const version = resort.theme === 'katun' ? '20261203-2' : '20261203-1';
    const root = path.join(outputRoot, resort.slug);
    fs.mkdirSync(root, { recursive: true });
    const block = originalBlock
      .replace('class="bk-water"', `class="bk-water bk-water--${resort.theme}"`)
      .replace('https://www.belokurikha-san.ru/treatment', resort.href);
    const theme = fs.readFileSync(path.join(repo, resort.slug, 'theme.css'), 'utf8');
    fs.writeFileSync(path.join(root, 'block.html'), block);
    fs.writeFileSync(path.join(root, 'water.css'), originalCss + '\n' + responsiveCss + '\n' + theme);
    fs.copyFileSync(path.join(source, 'water.js'), path.join(root, 'water.js'));
    fs.cpSync(path.join(source, 'assets/photos'), path.join(root, 'assets/photos'), { recursive: true });
    fs.cpSync(path.join(source, 'assets/fonts'), path.join(root, 'assets/fonts'), { recursive: true });
    if (resort.theme === 'sibir') {
      for (const name of ['Onest-Regular.ttf', 'Onest-Bold.ttf', 'Onest-OFL.txt']) {
        const from = path.join(repo, resort.slug, 'assets/fonts', name);
        const to = path.join(root, 'assets/fonts', name);
        if (from !== to) fs.copyFileSync(from, to);
      }
    }
    const readme = fs.readFileSync(path.join(repo, resort.slug, 'README.md'), 'utf8');
    fs.writeFileSync(path.join(root, 'README.md'), readme);
    const padding = resort.theme === 'sibir' ? '12px' : '24px';
    const demo = `<!doctype html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>Термальная вода — блок для санатория «${resort.name}»</title>
<link rel="stylesheet" href="water.css?v=${version}">
<style>body{margin:0;background:#fff;padding:0 ${padding}}@media(max-width:600px){body{padding:0 12px}}</style></head>
<body>${block}<script src="water.js?v=${version}" defer></script></body></html>\n`;
    fs.writeFileSync(path.join(root, 'index.html'), demo);
    fs.writeFileSync(path.join(root, 'preview.html'), demo);
    if (resort.theme === 'katun') {
      const base = 'https://kirschmunk.github.io/Kurort-Food/katun-water/';
      const inlineCss = fs.readFileSync(path.join(root, 'water.css'), 'utf8').replaceAll('url("assets/', `url("${base}assets/`);
      const inlineBlock = block.replaceAll('src="assets/', `src="${base}assets/`).replace('<a ', '<a target="_blank" rel="noopener noreferrer" ');
      const inlineJs = fs.readFileSync(path.join(root, 'water.js'), 'utf8');
      const document = `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><style>html,body{margin:0;background:#fff}${inlineCss}</style></head><body>${inlineBlock}<script>${inlineJs}</script><script>
const reportHeight = () => parent.postMessage({type:'katun-water-preview-height',height:Math.ceil(document.body.getBoundingClientRect().height)}, '*');
new ResizeObserver(reportHeight).observe(document.body);
window.addEventListener('load', reportHeight);
document.fonts.ready.then(reportHeight);
reportHeight();
</script></body></html>`;
      const template = fs.readFileSync(path.join(__dirname, 'katun-water-console.template.js'), 'utf8');
      const consoleCode = template.replace('__PREVIEW_DOCUMENT__', JSON.stringify(document));
      fs.writeFileSync(path.join(root, 'preview-console.js'), consoleCode);
      fs.writeFileSync(path.join(root, 'preview-console.txt'), consoleCode);
    }
    const stage = fs.mkdtempSync(path.join(os.tmpdir(), 'resort-water-package-'));
    try {
      const upload = path.join(stage, 'upload', resort.slug);
      fs.mkdirSync(upload, { recursive: true });
      for (const name of ['water.css', 'water.js']) fs.copyFileSync(path.join(root, name), path.join(upload, name));
      fs.cpSync(path.join(root, 'assets'), path.join(upload, 'assets'), { recursive: true });
      fs.writeFileSync(path.join(stage, 'block.html'), block.replaceAll('src="assets/', `src="/${resort.slug}/assets/`));
      fs.writeFileSync(path.join(stage, 'README.md'), readme);
      const extras = [];
      if (resort.theme === 'katun') {
        fs.copyFileSync(path.join(root, 'preview-console.txt'), path.join(stage, 'preview-console.txt'));
        extras.push('preview-console.txt');
      }
      fs.writeFileSync(path.join(stage, 'preview.html'), demo
        .replaceAll('src="assets/', `src="upload/${resort.slug}/assets/`)
        .replace('href="water.css?', `href="upload/${resort.slug}/water.css?`)
        .replace('src="water.js?', `src="upload/${resort.slug}/water.js?`));
      const zip = path.join(stage, 'developer.zip');
      execFileSync('/usr/bin/zip', ['-qr', zip, 'block.html', 'README.md', 'preview.html', 'upload', ...extras], { cwd: stage });
      fs.copyFileSync(zip, path.join(root, 'developer.zip'));
    } finally { fs.rmSync(stage, { recursive: true, force: true }); }
    console.log(`Built ${resort.slug}: demo, block and developer.zip`);
  }
}

if (require.main === module) {
  if (process.argv.length > 2 && (process.argv[2] !== '--output' || !process.argv[3])) throw new Error('Usage: node tools/package-resort-water.cjs [--output DIRECTORY]');
  build(process.argv[2] === '--output' ? path.resolve(process.argv[3]) : repo);
}
module.exports = { build };
