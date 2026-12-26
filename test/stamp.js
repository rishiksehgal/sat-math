/* Run before every push: node test/stamp.js
   Browsers keep the site's files for 10 minutes. Without this, someone who visited just
   before an update gets old and new files mixed together, and pages can break. It puts a
   version, made from the files themselves, on every css and js link in the pages.
   `node test/stamp.js check` only says whether that is up to date. */
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), check = process.argv[2] === 'check';
const files = d => fs.readdirSync(path.join(root, d), { withFileTypes: true }).flatMap(f => f.isDirectory() ? files(d + '/' + f.name) : /\.(js|css)$/.test(f.name) ? [d + '/' + f.name] : []).sort();
const hash = require('crypto').createHash('sha256');
[...files('css'), ...files('js')].forEach(f => hash.update(f + '\0').update(fs.readFileSync(path.join(root, f))));
const v = hash.digest('hex').slice(0, 8); let old = [];
fs.readdirSync(root).filter(f => f.endsWith('.html')).forEach(f => {
  const p = path.join(root, f), a = fs.readFileSync(p, 'utf8'), b = a.replace(/((?:src|href)="(?:js|css)\/[^"?]+)(?:\?v=\w+)?"/g, `$1?v=${v}"`);
  if (a !== b) { old.push(f); if (!check) fs.writeFileSync(p, b); }
});
if (check && old.length) { console.log('OUT OF DATE: ' + old.join(', ') + '. Run: node test/stamp.js'); process.exit(1); }
console.log(check ? 'ALL PASS (version ' + v + ')' : 'version ' + v + ', pages changed: ' + (old.join(', ') || 'none'));
