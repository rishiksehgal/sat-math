/* Practice tests: same format as the real digital SAT Math section.
   Two modules, 22 questions and 35 minutes each. Module 2 is easier or harder
   depending on Module 1. Questions run roughly from easy to hard. Tests use
   their own seeds, so no test question also appears in the question bank. */
(function (root) {
  'use strict';
  var B = root.Bank, COUNT = 4;
  /* [easy, medium, hard] questions per domain */
  var PLAN = {
    m1:     { alg: [3, 3, 1], adv: [2, 3, 2], data: [2, 1, 1], geo: [1, 2, 1] },
    m2easy: { alg: [4, 3, 1], adv: [4, 3, 1], data: [1, 1, 1], geo: [1, 2, 0] },
    m2hard: { alg: [1, 3, 4], adv: [1, 2, 5], data: [0, 1, 2], geo: [0, 1, 2] }
  };
  var MAX_TYPED = 6, memo = {};

  /* A version of this archetype for test t that is not in the bank (null if there is none). */
  var inBank = null, picked = {};
  function question(a, t) {
    if (!inBank) { inBank = {}; B.all().forEach(function (q) { inBank[q.q + q.fig] = 1; }); }
    var id = a.key + t; if (id in picked) return picked[id];
    for (var v = 100 * t; v < 100 * t + 60; v++) { var q = B.build(a, v); if (!inBank[q.q + q.fig]) return picked[id] = q; }
    return picked[id] = null;
  }

  function pickModule(t, name, used) {
    var r = B.Rng(B.hash('test' + t + name)), out = [], typed = 0, skillUse = {};
    Object.keys(PLAN[name]).forEach(function (dom) {
      PLAN[name][dom].forEach(function (n, i) {
        var pool = r.mix(B.archetypes.filter(function (a) { return a.level === i + 1 && B.SKILLS[a.skill].domain.id === dom && !used[a.key] && question(a, t); }));
        while (n--) {
          pool.sort(function (a, b) { return (skillUse[a.skill] || 0) - (skillUse[b.skill] || 0); });
          var typedTurn = typed < MAX_TYPED && r.i(1, 100) <= 34;
          var k = pool.findIndex(function (a) { return (question(a, t).type === 'spr') === typedTurn; }), a = pool.splice(k < 0 ? 0 : k, 1)[0], q = question(a, t);
          used[a.key] = 1; skillUse[a.skill] = (skillUse[a.skill] || 0) + 1; if (q.type === 'spr') typed++;
          out.push({ q: q, s: a.level + r.i(0, 99) / 100 * .9 });
        }
      });
    });
    var used4 = [0, 0, 0, 0];
    return out.sort(function (a, b) { return a.s - b.s; }).map(function (x) {
      var q = x.q; if (q.type !== 'mc') return q;
      /* Flip A-D to D-A when that spreads the correct letters more evenly. */
      if (used4[3 - q.answer] < used4[q.answer]) q = Object.assign({}, q, { choices: q.choices.slice().reverse(), why: q.why.slice().reverse(), answer: 3 - q.answer });
      used4[q.answer]++; return q;
    });
  }
  function get(t) {
    if (memo[t]) return memo[t];
    var used = {}, m1 = pickModule(t, 'm1', used);
    return memo[t] = { id: t, name: 'Practice Test ' + t, m1: m1, m2easy: pickModule(t, 'm2easy', Object.assign({}, used)), m2hard: pickModule(t, 'm2hard', Object.assign({}, used)) };
  }

  /* Estimated scaled score, 200-800. The College Board does not publish its
     conversion, so this is an approximation: total correct out of 44, with a
     lower ceiling on the easier Module 2. */
  var CURVE = { m2hard: [[0, 200], [14, 440], [18, 490], [22, 540], [26, 590], [30, 640], [34, 690], [38, 730], [41, 770], [43, 800], [44, 800]], m2easy: [[0, 200], [6, 270], [12, 340], [18, 400], [24, 450], [30, 510], [35, 560], [44, 600]] };
  function score(right, route) {
    var c = CURVE[route];
    for (var i = 1; i < c.length; i++) if (right <= c[i][0]) {
      var a = c[i - 1], b = c[i];
      return Math.round((a[1] + (b[1] - a[1]) * (right - a[0]) / (b[0] - a[0])) / 10) * 10;
    }
    return 800;
  }
  function route(right) { return right >= root.SITE.hardModuleCutoff ? 'm2hard' : 'm2easy'; }
  root.Tests = { COUNT: COUNT, get: get, score: score, route: route };
})(typeof window !== 'undefined' ? window : globalThis);
