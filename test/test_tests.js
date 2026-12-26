/* Practice-test checks. Run: node test/test_tests.js */
global.window = global;
const d = __dirname + '/../js/'; global.addEventListener = () => {};
require(d + 'config.js'); ['core', 'figures', 'algebra', 'advanced', 'data', 'geometry', 'tests-extra', 'tests'].forEach(f => require(d + 'bank/' + f + '.js'));
const assert = require('assert'), bank = new Set(Bank.all().map(q => q.q + q.fig)); let clash = 0;
for (let t = 1; t <= Tests.COUNT; t++) {
  const T = Tests.get(t);
  ['m1', 'm2easy', 'm2hard'].forEach(m => {
    const qs = T[m], c = {}; qs.forEach(q => { c[q.domain] = (c[q.domain] || 0) + 1; assert.strictEqual(q.ok, true); if (bank.has(q.q + q.fig)) clash++; });
    const typed = qs.filter(q => q.type === 'spr').length;
    assert.strictEqual(qs.length, 22, t + m); assert(typed >= 4 && typed <= 6, `test ${t} ${m}: ${typed} typed`);
    const pos = [0, 0, 0, 0]; qs.forEach(q => { if (q.type === 'mc') pos[q.answer]++; });
    assert(Math.max(...pos) - Math.min(...pos) <= 2, `test ${t} ${m}: letters ${pos}`);
    console.log(`Test ${t} ${m}: ${JSON.stringify(c)} typed ${typed}, answers A-D ${pos}`);
  });
  ['m2easy', 'm2hard'].forEach(m => assert.strictEqual(new Set(T.m1.concat(T[m]).map(q => q.key)).size, 44));
}
for (const r of ['m2easy', 'm2hard']) for (let i = 1; i <= 44; i++) assert(Tests.score(i, r) >= Tests.score(i - 1, r));
assert.strictEqual(Tests.score(44, 'm2hard'), 800); assert.strictEqual(Tests.score(0, 'm2easy'), 200);
console.log('questions that also appear in the bank:', clash); assert(clash === 0, 'clash');
/* No question type may appear in two tests, and each module must match PLAN. */
const owner = {}, wording = {};
for (let t = 1; t <= Tests.COUNT; t++) {
  const T = Tests.get(t);
  for (const m in Tests.PLAN) for (const dom in Tests.PLAN[m]) Tests.PLAN[m][dom].forEach((n, i) => assert.strictEqual(T[m].filter(q => q.domain === dom && q.level === i + 1).length, n, `${t} ${m} ${dom} ${i + 1}`));
  new Set([].concat(T.m1, T.m2easy, T.m2hard).map(q => q.key)).forEach(k => { assert(!owner[k], `${k} is in tests ${owner[k]} and ${t}`); owner[k] = t; });
}
console.log('question types used:', Object.keys(owner).length, '- shared between tests: 0');
console.log('ALL PASS');
