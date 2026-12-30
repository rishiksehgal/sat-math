/* Checks what the site saves: the cookie, localStorage, and restoring one from the other. */
const fs = require('fs'), assert = require('assert'), vm = require('vm');
const src = fs.readFileSync(__dirname + '/../js/store.js', 'utf8');
function browser(jar, disk, blocked) {   // one page load; jar and disk outlive it
  const doc = {}; Object.defineProperty(doc, 'cookie', { get: () => jar.v ? 'other=1; ' + jar.v : '', set: v => { jar.raw = v; jar.v = v.split(';')[0]; } });
  const w = { document: doc, location: { pathname: '/sat-math/index.html', protocol: 'https:' }, addEventListener() {}, btoa, atob, escape, unescape,
    localStorage: { getItem: k => { if (blocked) throw 1; return disk[k] || null; }, setItem: (k, v) => { if (blocked) throw 1; disk[k] = v; } } };
  w.window = w; vm.runInNewContext(src, w); return w.Store;
}
const plain = x => JSON.parse(JSON.stringify(x));
let jar = {}, disk = {}, S = browser(jar, disk);
S.set({ bankSize: 10 }); assert(!jar.v, 'no cookie before the first-visit questions');
S.set({ setup: 1, goal: 720, satDate: '2027-03-06' });
S.addScore({ name: 'Bluebook é; "4", 数学', score: 640, date: '2026-12-01' });
S.addScore({ name: 'Practice Test 2', test: 2, set: 2, date: '2026-12-26', route: 'm2hard', m1: 18, m2: 15, raw: 33, score: 680, answers: { a: 1 }, times: {} });
S.set({ diag: { date: '2026-12-26', correct: 14, total: 20 } }); S.recordAnswer('q1', true, 30);
assert(/^sat_math=[\w-]+; Max-Age=34560000; Path=\/sat-math\/; SameSite=Lax; Secure$/.test(jar.raw), jar.raw);

let d = plain(browser(jar, {}).get());   // localStorage gone
assert.deepStrictEqual([d.setup, d.goal, d.satDate, d.diag], [1, 720, '2027-03-06', { date: '2026-12-26', correct: 14, total: 20 }]);
assert.deepStrictEqual(d.scores.map(s => [s.name, s.score, s.raw]), [['Bluebook é; "4", 数学', 640, undefined], ['Practice Test 2', 680, 33]]);

/* the diagnostic's most missed domain survives in the cookie too */
{ const j = {}, g = { date: '2026-12-27', correct: 15, total: 20, focus: { id: 'adv', missed: 3, total: 7 } }, T = browser(j, {}); T.set({ setup: 1, goal: 700, satDate: '', diag: g, diagLast: { big: 'x'.repeat(9000) } });
  assert(j.v.length < 400, 'the full session stays out of the cookie'); assert.deepStrictEqual(plain(browser(j, {}).get().diag), g); }

let jar2 = {}; browser(jar2, disk); assert.strictEqual(jar2.v, jar.v, 'cookie rebuilt from localStorage');
S = browser(jar, disk); S.removeScore(S.get().scores[0].id); assert.strictEqual(browser(jar, {}).get().scores.length, 1, 'a removed score stays removed');
assert.strictEqual(browser(jar, disk).get().answers.q1.ok, true);

S = browser(jar, disk); for (let i = 0; i < 200; i++) S.addScore({ name: 'Practice test number ' + i, score: 500, date: '2026-12-26' });
assert(jar.v.length < 3900, 'cookie fits'); let kept = browser(jar, {}).get().scores;
assert(kept.length > 30 && kept[kept.length - 1].name.endsWith(' 199'), 'the newest scores are kept'); assert.strictEqual(browser(jar, disk).get().scores.length, 201);

for (const bad of ['sat_math=garbage', 'sat_math=' + btoa('{"v":1}'), 'sat_math=' + btoa('{"v":1,"g":700,"s":5}')]) assert(!browser({ v: bad }, {}).get().setup, bad);
let j3 = {}; S = browser(j3, {}, true); S.set({ setup: 1, goal: 600, satDate: '' }); assert.strictEqual(S.get().goal, 600, 'works with localStorage blocked');
console.log('ALL PASS (' + kept.length + ' of 201 long-named scores fit in the cookie)');
