/* Question engine for the bank and the practice tests.

   A question is written once as an "archetype": a function that picks numbers
   and returns the finished question. Each archetype is then run with fixed
   seeds, so every question has a permanent id and never changes.

     add(skill, level, key, r => ({
       q:   'text with $math$',      // \\$ is a literal dollar sign
       fig: Fig.plane({...}),        // optional SVG or table, shown above q
       c:   correctChoice,           // multiple choice ...
       w:   [[wrong, 'why it is tempting'], x3],
       a:   7  or  frac(3,17)  or [2,-5],   // ... or a typed answer
       ex:  'worked solution',
       d:   ['y=2x+1'],              // optional: what to type in Desmos
       ok:  true/false               // the answer re-checked another way
     }))

   Return null when the numbers do not work out; the engine tries the next seed.
   level: 1 easy, 2 medium, 3 hard. */
(function (root) {
  'use strict';

  /* Domains, skills and `n` (how many of each difficulty the reference question
     bank PDF holds) set the mix: the bank copies those proportions. */
  var DOMAINS = [
    { id: 'alg', name: 'Algebra', skills: [
      { id: 'lin1', name: 'Linear equations in one variable', n: [70, 29, 22] },
      { id: 'linf', name: 'Linear functions', n: [93, 61, 36] },
      { id: 'linxy', name: 'Linear equations in two variables', n: [64, 47, 34] },
      { id: 'sys', name: 'Systems of two linear equations', n: [45, 48, 44] },
      { id: 'ineq', name: 'Linear inequalities', n: [33, 30, 23] }] },
    { id: 'adv', name: 'Advanced Math', skills: [
      { id: 'nlf', name: 'Nonlinear functions', n: [76, 104, 104] },
      { id: 'nleq', name: 'Nonlinear equations and systems', n: [46, 65, 68] },
      { id: 'eqex', name: 'Equivalent expressions', n: [47, 41, 34] }] },
    { id: 'data', name: 'Problem-Solving and Data Analysis', short: 'Data Analysis', skills: [
      { id: 'rate', name: 'Ratios, rates, proportions and units', n: [53, 33, 21] },
      { id: 'pct', name: 'Percentages', n: [32, 25, 36] },
      { id: 'onev', name: 'One-variable data: center and spread', n: [41, 21, 30] },
      { id: 'twov', name: 'Two-variable data: models and scatterplots', n: [37, 28, 14] },
      { id: 'prob', name: 'Probability and conditional probability', n: [24, 16, 12] },
      { id: 'samp', name: 'Sample statistics and margin of error', n: [10, 14, 5] },
      { id: 'claim', name: 'Evaluating statistical claims', n: [2, 3, 7] }] },
    { id: 'geo', name: 'Geometry and Trigonometry', short: 'Geometry and Trig', skills: [
      { id: 'area', name: 'Area and volume', n: [40, 41, 37] },
      { id: 'ang', name: 'Lines, angles and triangles', n: [44, 30, 35] },
      { id: 'trig', name: 'Right triangles and trigonometry', n: [9, 22, 42] },
      { id: 'circ', name: 'Circles', n: [4, 22, 41] }] }
  ];
  var LEVELS = ['', 'Easy', 'Medium', 'Hard'];
  var SKILLS = {};
  DOMAINS.forEach(function (d) { d.short = d.short || d.name; d.skills.forEach(function (s) { s.domain = d; SKILLS[s.id] = s; }); });

  /* ---------- random numbers (seeded) ---------- */
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function Rng(seed) {
    var a = seed >>> 0;
    function next() { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
    var r = {
      i: function (lo, hi) { return lo + Math.floor(next() * (hi - lo + 1)); },          // integer in [lo, hi]
      nz: function (lo, hi) { var v; do v = r.i(lo, hi); while (!v); return v; },          // nonzero integer
      step: function (lo, hi, by) { return lo + by * r.i(0, Math.floor((hi - lo) / by)); },
      of: function (arr) { return arr[Math.floor(next() * arr.length)]; },
      coin: function () { return next() < .5; },
      mix: function (arr) { var b = arr.slice(); for (var i = b.length - 1; i > 0; i--) { var j = r.i(0, i), t = b[i]; b[i] = b[j]; b[j] = t; } return b; }
    };
    return r;
  }

  /* ---------- number and TeX formatting ---------- */
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function frac(n, d) { if (d < 0) { n = -n; d = -d; } var g = gcd(n, d); return { n: n / g, d: d / g }; }
  function val(x) { return typeof x === 'object' ? x.n / x.d : x; }
  function num(x) {                                        // number or fraction -> TeX
    if (typeof x === 'object') return x.d === 1 ? num(x.n) : (x.n < 0 ? '-' : '') + '\\frac{' + num(Math.abs(x.n)) + '}{' + num(x.d) + '}';
    var s = String(+(+x).toFixed(6)), neg = s[0] === '-'; if (neg) s = s.slice(1);
    var p = s.split('.'); if (p[0].length > 3) p[0] = p[0].replace(/\B(?=(\d{3})+$)/g, '{,}');
    return (neg ? '-' : '') + p.join('.');
  }
  function usd(x) { return '\\$' + (Number.isInteger(x) ? num(x).replace(/\{,\}/g, ',') : x.toFixed(2)); }   // in prose
  function cm(x) { return num(x).replace(/\{,\}/g, ','); }                                                       // in prose
  /* sum([[3,'x^2'],[-1,'x'],[5,'']]) -> 3x^2 - x + 5 */
  function sum(terms) {
    var out = '';
    terms.forEach(function (t) {
      var v = val(t[0]); if (!v) return;
      var abs = typeof t[0] === 'object' ? { n: Math.abs(t[0].n), d: t[0].d } : Math.abs(v);
      var body = t[1] && Math.abs(v) === 1 ? t[1] : num(abs) + (t[1] || '');
      out += out ? (v < 0 ? ' - ' : ' + ') + body : (v < 0 ? '-' : '') + body;
    });
    return out || '0';
  }
  function par(n) { return n < 0 ? '(' + num(n) + ')' : num(n); }   // negative numbers in parentheses
  function lin(m, b, v) { return sum([[m, v || 'x'], [b, '']]); }
  function quad(a, b, c, v) { v = v || 'x'; return sum([[a, v + '^2'], [b, v], [c, '']]); }
  function off(v, h) { return h ? '(' + lin(1, -h, v) + ')' : v; }    // (x - h), or x when h = 0
  /* sqrt(n) in simplest form: {k, r} meaning k*sqrt(r) */
  function root2(n) { var k = 1; for (var i = Math.floor(Math.sqrt(n)); i > 1; i--) if (n % (i * i) === 0) { k = i; n /= i * i; break; } return { k: k, r: n }; }
  function rad(n, mul) { var s = root2(n), k = s.k * (mul || 1); return s.r === 1 ? num(k) : (k === 1 ? '' : num(k)) + '\\sqrt{' + s.r + '}'; }
  function sys(a, b) { return '$$\\begin{aligned}' + a.replace('=', '&=') + '\\\\' + b.replace('=', '&=') + '\\end{aligned}$$'; }

  /* ---------- building questions ---------- */
  var archetypes = [], cache = {};
  function add(skill, level, key, make, opts) { archetypes.push(Object.assign({ skill: skill, level: level, key: skill + level + key, make: make }, opts)); }
  function show(x) { return typeof x === 'string' ? x : '$' + num(x) + '$'; }

  /* The v-th question of an archetype. Bank questions use v < 100, tests v >= 100. */
  function build(arch, v) {
    var id = arch.key + '-' + v;
    if (cache[id]) return cache[id];
    for (var t = 0; t < 400; t++) {
      var r = Rng(hash(id + '#' + t)), p = arch.make(r);
      if (!p || p.ok === null) continue;
      var q = { id: id, key: arch.key, skill: arch.skill, domain: SKILLS[arch.skill].domain.id, level: arch.level, q: p.q, fig: p.fig || '', ex: p.ex, desmos: p.d || [], ok: p.ok, type: 'mc' };
      if (p.a !== undefined) { q.type = 'spr'; q.answer = [].concat(p.a); return cache[id] = q; }
      var opts = [{ t: show(p.c), v: p.c, why: '' }].concat(p.w.map(function (w) { return { t: show(w[0]), v: w[0], why: w[1] }; }));
      if (new Set(opts.map(function (o) { return o.t; })).size !== 4) continue;
      var numeric = opts.every(function (o) { return typeof o.v !== 'string'; });
      opts = numeric ? opts.sort(function (a, b) { return val(a.v) - val(b.v); }) : r.mix(opts);
      if (numeric && r.i(0, 2) === 0) opts.reverse();
      q.choices = opts.map(function (o) { return o.t; });
      q.why = opts.map(function (o) { return o.why; });
      q.answer = opts.findIndex(function (o) { return !o.why; });
      return cache[id] = q;
    }
    throw new Error('No valid numbers found for ' + id);
  }

  /* ---------- typed answers, graded like the real test ----------
     Up to 5 characters (6 with a minus sign). Fractions and decimals both
     count; a decimal that does not fit must fill the box, rounded or cut off. */
  function parse(s) {
    s = String(s).trim().replace(/\u2212/g, '-');
    if (/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return parseFloat(s);
    var m = /^(-?)(\d+\.?\d*|\.\d+)\/(\d+\.?\d*|\.\d+)$/.exec(s);
    return m && parseFloat(m[3]) ? (m[1] ? -1 : 1) * parseFloat(m[2]) / parseFloat(m[3]) : NaN;
  }
  function correct(q, given) {
    if (given === undefined || given === null || given === '') return false;
    if (q.type === 'mc') return given === q.answer;
    var x = parse(given), s = String(given).trim().replace(/^[-\u2212]/, '');
    if (isNaN(x)) return false;
    return q.answer.some(function (a) {
      a = val(a);
      if (Math.abs(x - a) < 1e-9) return true;
      if (s.indexOf('/') >= 0 || s.length < 5 || s.indexOf('.') < 0) return false;
      var k = Math.pow(10, s.split('.')[1].length);
      return Math.abs(x - Math.round(a * k) / k) < 1e-9 || Math.abs(x - Math.trunc(a * k) / k) < 1e-9;
    });
  }
  function answerText(q) {
    if (q.type === 'mc') return 'ABCD'[q.answer];
    return q.answer.map(function (a) { return typeof a === 'object' && a.d > 1 ? a.n + '/' + a.d : String(val(a)); }).join(' or ');
  }

  /* ---------- the bank ----------
     About 600 questions, split between skills and levels like the PDF. */
  var bank = null, byId = {};
  function all() {
    if (bank) return bank;
    bank = [];
    Object.keys(SKILLS).forEach(function (s) {
      [1, 2, 3].forEach(function (lv) {
        var arcs = archetypes.filter(function (a) { return a.skill === s && a.level === lv && !a.test; });
        if (!arcs.length) return;
        var mixed = arcs.some(function (a) { return build(a, 1).type === 'mc'; });
        var want = Math.max(4, Math.round(SKILLS[s].n[lv - 1] * 0.3)), seen = {}, got = 0;
        for (var v = 1; got < want && v < 40; v++) arcs.forEach(function (a) {
          if (got >= want || (a.max && v > a.max)) return;
          var q = build(a, v), sig = q.q + q.fig;
          if (seen[sig] || (q.type === 'spr' && mixed && v % 3 !== 1)) return;   // about 1 in 4 answers is typed
          seen[sig] = 1; got++; bank.push(q);
        });
      });
    });
    return bank;
  }
  /* New versions of the given question types, for practice that keeps going after the
     bank runs out. Uses versions 40-99, which neither the bank nor the tests use. */
  function fresh(keys, type, v) {
    var seen = {}; all().forEach(function (q) { seen[q.q + q.fig] = 1; });
    return archetypes.filter(function (a) { return keys.indexOf(a.key) >= 0; }).map(function (a) { return build(a, v); })
      .filter(function (q) { return (!type || q.type === type) && !seen[q.q + q.fig]; }).map(function (q) { return q.id; });
  }
  function get(id) {
    if (byId[id]) return byId[id];
    var m = /^(.+)-(\d+)$/.exec(id), a = m && archetypes.find(function (x) { return x.key === m[1]; });
    return a ? byId[id] = build(a, +m[2]) : null;
  }

  root.Bank = {
    DOMAINS: DOMAINS, SKILLS: SKILLS, LEVELS: LEVELS, archetypes: archetypes, add: add, build: build, all: all, get: get, fresh: fresh,
    correct: correct, parse: parse, answerText: answerText, Rng: Rng, hash: hash,
    h: { gcd: gcd, frac: frac, val: val, num: num, usd: usd, cm: cm, sum: sum, lin: lin, quad: quad, off: off, rad: rad, root2: root2, sys: sys, par: par }
  };
})(typeof window !== 'undefined' ? window : globalThis);
