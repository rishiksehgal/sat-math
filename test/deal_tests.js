/* Shares the question types out between the practice tests and prints the DEAL
   table for js/bank/tests.js. Run: node test/deal_tests.js
   Rules: no two tests share a type; every module has 4 to 6 typed answers; each
   student (Module 1 plus one Module 2) sees as many different skills as possible. */
global.window = global; global.addEventListener = () => {};
const d = __dirname + '/../js/';
require(d + 'config.js'); ['core', 'figures', 'algebra', 'advanced', 'data', 'geometry', 'tests-extra', 'tests'].forEach(f => require(d + 'bank/' + f + '.js'));
const r = Bank.Rng(7), N = Tests.COUNT, PLAN = Tests.PLAN, typed = {}, skill = {}, slots = [], spare = {};
Bank.archetypes.forEach(a => { typed[a.key] = Bank.build(a, 100).type === 'spr'; skill[a.key] = a.skill; });
/* One slot per type a test needs. `in` lists the modules that use it. */
for (const dom in PLAN.m1) for (let i = 0; i < 3; i++) {
  const cell = dom + (i + 1), pool = r.mix(Bank.archetypes.filter(a => a.level === i + 1 && Bank.SKILLS[a.skill].domain.id === dom).map(a => a.key));
  const a = PLAN.m1[dom][i], e = PLAN.m2easy[dom][i], h = PLAN.m2hard[dom][i], k = Math.max(e, h);
  for (let t = 1; t <= N; t++) {
    for (let j = 0; j < a; j++) slots.push({ t, cell, in: ['m1'] });
    for (let j = 0; j < k; j++) slots.push({ t, cell, in: [j < e && 'm2easy', j >= k - h && 'm2hard'].filter(Boolean) });
  }
  slots.filter(s => s.cell === cell).forEach(s => { s.key = pool.pop(); if (!s.key) throw new Error('Not enough question types in ' + cell); });
  spare[cell] = pool;
}
function cost(t) {
  const n = { m1: 0, m2easy: 0, m2hard: 0 }, use = { m2easy: {}, m2hard: {} }; let c = 0;
  slots.forEach(s => { if (s.t !== t) return; s.in.forEach(m => { if (typed[s.key]) n[m]++; });
    ['m2easy', 'm2hard'].forEach(m => { if (s.in[0] === 'm1' || s.in.includes(m)) use[m][skill[s.key]] = (use[m][skill[s.key]] || 0) + 1; }); });
  for (const m in n) c += 50 * (Math.max(0, n[m] - 6) + Math.max(0, 4 - n[m]));
  for (const m in use) for (const s in use[m]) c += use[m][s] ** 2 / 10;
  return c;
}
const costs = [0]; for (let t = 1; t <= N; t++) costs[t] = cost(t);
for (let step = 0, T = 5; step < 150000; step++, T *= .99995) {
  const a = r.of(slots), mates = slots.filter(s => s.cell === a.cell && s !== a), k = r.i(0, mates.length + spare[a.cell].length - 1), b = mates[k], z = k - mates.length;
  const swap = () => { if (b) [a.key, b.key] = [b.key, a.key]; else [a.key, spare[a.cell][z]] = [spare[a.cell][z], a.key]; };
  swap();
  const na = cost(a.t), nb = b && b.t !== a.t ? cost(b.t) : null, diff = na - costs[a.t] + (nb === null ? 0 : nb - costs[b.t]);
  if (diff <= 0 || r.i(0, 1e6) / 1e6 < Math.exp(-diff / T)) { costs[a.t] = na; if (nb !== null) costs[b.t] = nb; } else swap();
}
console.log('  var DEAL = {');
for (let t = 1; t <= N; t++) console.log(`    ${t}: {\n` + ['m1', 'm2easy', 'm2hard'].map(m => `      ${m}: '${slots.filter(s => s.t === t && s.in.includes(m)).map(s => s.key).join(' ')}'`).join(',\n') + '\n    }' + (t < N ? ',' : ''));
console.log('  };');
console.error('cost per test (under 50 means every rule is met):', costs.slice(1).map(c => c.toFixed(1)).join(' '));
