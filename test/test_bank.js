/* Checks every bank and practice-test question.
   Run all:      node test/test_bank.js
   Run a shard:  node test/test_bank.js 0 4     (shard 0 of 4; run 0-3 at once)
   Each archetype is built with 300 seeds. `ok` in every archetype re-checks the
   answer a second way (usually by substituting it back). */
global.window = global;
const dir = __dirname + '/../js/';
const katex = require(dir + '../vendor/katex/katex.min.js');
['core', 'figures', 'algebra', 'advanced', 'data', 'geometry', 'tests-extra'].forEach(f => require(dir + 'bank/' + f + '.js'));
const [I, N] = process.argv.length > 3 ? process.argv.slice(2).map(Number) : [0, 1];
const fails = {}, note = (k, w, q) => { const s = k + ': ' + w; (fails[s] = fails[s] || []).push(q); };
let built = 0;
function math(k, s, q) {
  const parts = String(s).replace(/\\\$/g, '\u0001').split(/(\$\$[^$]+\$\$|\$[^$]+\$)/);
  parts.forEach(p => {
    if (p[0] === '$') { try { katex.renderToString(p.replace(/\$/g, '').replace(/\u0001/g, '\\$'), { throwOnError: true, strict: false }); } catch (e) { note(k, 'bad TeX', p); }
      if (/(^|[^\d.,}])1[a-z](?![a-z])/.test(p.replace(/\\[a-z]+/g, ' ')) ) note(k, 'coefficient 1 shown', p);
      if (/\+ -|- -|\+-|--/.test(p)) note(k, 'double sign', p); }
    else if (p.includes('$')) note(k, 'unbalanced $', s);
  });
  if (/NaN|undefined|Infinity|\[object|null/.test(s)) note(k, 'bad value', s);
}
Bank.archetypes.filter((_, i) => i % N === I).forEach(a => {
  const seen = new Set(), pos = [0, 0, 0, 0];
  for (let v = 1; v <= 300; v++) {
    let q; try { q = Bank.build(a, v); } catch (e) { note(a.key, 'throws ' + e.message.slice(0, 60), v); break; }
    built++; seen.add(q.q + q.fig);
    if (q.ok !== true) note(a.key, 'answer check failed (' + q.ok + ')', q.q);
    [q.q, q.ex].concat(q.choices || [], q.why || []).forEach(s => math(a.key, s, q));
    if (/NaN|undefined|Infinity/.test(q.fig)) note(a.key, 'bad figure', q.id);
    if (!q.ex) note(a.key, 'no explanation', q.id);
    if (q.type === 'mc') { pos[q.answer]++; if (new Set(q.choices).size !== 4 || q.answer < 0 || q.why.filter(x => !x).length !== 1) note(a.key, 'choices', q.choices.join(' | ')); }
    else q.answer.forEach(x => {
      const f = typeof x === 'object' ? (x.d === 1 ? String(x.n) : x.n + '/' + x.d) : String(x), len = f.replace('-', '').length;
      const dec = typeof x === 'object' && x.d > 1 ? String(x.n / x.d).replace(/^(-?)0\./, '$1.').slice(0, x.n < 0 ? 6 : 5) : f;
      if (!Bank.correct(q, dec) || (len <= 5 && !Bank.correct(q, f))) note(a.key, 'own answer rejected', f + ' / ' + dec);
      if (len > 5 && dec.replace('-', '').length > 5) note(a.key, 'answer too long to type', f);
    });
  }
  if (seen.size < 5) note(a.key, 'only ' + seen.size + ' distinct questions', '');
});
if (I === 0) {
  const all = Bank.all(), ids = new Set(all.map(q => q.id));
  console.log('bank:', all.length, 'questions,', Bank.archetypes.length, 'archetypes, typed answers', (all.filter(q => q.type === 'spr').length / all.length * 100).toFixed(0) + '%');
  if (ids.size !== all.length) note('bank', 'duplicate ids', '');
  Object.keys(Bank.SKILLS).forEach(s => [1, 2, 3].forEach(l => { if (!all.some(q => q.skill === s && q.level === l)) note(s, 'no level ' + l + ' questions', ''); }));
  const g = { type: 'spr', answer: [{ n: 3, d: 17 }] }, T = (x, w) => { if (Bank.correct(g, x) !== w) note('grading', x + ' should be ' + w, ''); };
  T('3/17', true); T('.1764', true); T('.1765', true); T('0.176', true); T('.176', false); T('.18', false); T('6/34', true);
}
const ks = Object.keys(fails);
ks.forEach(k => console.log('FAIL', k, 'x' + fails[k].length, '|', String(fails[k][0]).slice(0, 170)));
console.log(ks.length ? ks.length + ' problem types' : 'ALL PASS', '(shard ' + I + ' of ' + N + ', ' + built + ' questions built)');
process.exit(ks.length ? 1 : 0);
