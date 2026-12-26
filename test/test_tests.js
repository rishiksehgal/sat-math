/* Practice-test checks. Run: node test/test_tests.js */
global.window = global;
const d = __dirname + '/../js/'; global.addEventListener = () => {};
require(d + 'config.js'); ['core', 'figures', 'algebra', 'advanced', 'data', 'geometry', 'tests'].forEach(f => require(d + 'bank/' + f + '.js'));
const assert = require('assert'), bank = new Set(Bank.all().map(q => q.q + q.fig)); let clash = 0;
for (let t = 1; t <= Tests.COUNT; t++) {
  const T = Tests.get(t);
  ['m1', 'm2easy', 'm2hard'].forEach(m => {
    const qs = T[m], c = {}; qs.forEach(q => { c[q.domain] = (c[q.domain] || 0) + 1; assert.strictEqual(q.ok, true); if (bank.has(q.q + q.fig)) clash++; });
    const typed = qs.filter(q => q.type === 'spr').length;
    assert.strictEqual(qs.length, 22, t + m); assert(typed >= 4 && typed <= 6, `test ${t} ${m}: ${typed} typed`);
    const pos = [0, 0, 0, 0]; qs.forEach(q => { if (q.type === 'mc') pos[q.answer]++; });
    console.log(`Test ${t} ${m}: ${JSON.stringify(c)} typed ${typed}, answers A-D ${pos}`);
  });
  ['m2easy', 'm2hard'].forEach(m => assert.strictEqual(new Set(T.m1.concat(T[m]).map(q => q.key)).size, 44));
}
for (const r of ['m2easy', 'm2hard']) for (let i = 1; i <= 44; i++) assert(Tests.score(i, r) >= Tests.score(i - 1, r));
assert.strictEqual(Tests.score(44, 'm2hard'), 800); assert.strictEqual(Tests.score(0, 'm2easy'), 200);
console.log('questions that also appear in the bank:', clash); assert(clash === 0, 'clash');
const all = {}; let rep = 0;
for (let t = 1; t <= Tests.COUNT; t++) { const T = Tests.get(t), mine = new Set([].concat(T.m1, T.m2easy, T.m2hard).map(q => q.q + q.fig)); mine.forEach(s => { if (all[s]) rep++; all[s] = 1; }); }
console.log('questions repeated across tests:', rep, 'of', Object.keys(all).length); assert(rep <= 6);
console.log('ALL PASS');
