// Authoring utility only. Figma URLs expire; never included in the CMS package.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {execFile} = require('node:child_process');
const {promisify} = require('node:util');
const run = promisify(execFile);
const queue = Object.entries(require('./asset-sources.json'));
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'max-benefit-assets-'));
async function worker() {
  while (queue.length) {
    const [name, url] = queue.shift();
    const destination = path.join(__dirname, 'assets', name);
    const raw = path.join(temp, name + '.download');
    await run('curl', ['-f', '-L', '--max-time', '60', '--retry', '2', '-sS', '-o', raw, url]);
    if (name.endsWith('.jpg')) {
      await run('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '85', '-Z', '1800', raw, '--out', destination]);
    } else fs.copyFileSync(raw, destination);
    console.log(name, fs.statSync(destination).size);
  }
}
Promise.all(Array.from({length: 5}, worker)).then(() => fs.rmSync(temp, {recursive:true, force:true})).catch(error => {console.error(error.message);process.exitCode=1;});
