/* Practice tests: same format as the real digital SAT Math section.
   Two modules, 22 questions and 35 minutes each. Module 2 is easier or harder
   depending on Module 1. Questions run roughly from easy to hard. Tests use
   their own seeds, so no test question also appears in the question bank, and about
   half of their question types (tests-extra.js) are never in the bank at all. */
(function (root) {
  'use strict';
  var B = root.Bank, COUNT = 4;
  /* [easy, medium, hard] questions per domain */
  var PLAN = {
    m1:     { alg: [3, 3, 1], adv: [2, 3, 2], data: [2, 1, 1], geo: [1, 2, 1] },
    m2easy: { alg: [4, 3, 1], adv: [4, 3, 1], data: [1, 1, 1], geo: [1, 2, 0] },
    m2hard: { alg: [1, 3, 4], adv: [1, 2, 5], data: [0, 1, 2], geo: [0, 1, 2] }
  };
  /* Every question type belongs to one test only, so no two tests feel alike. (A
     student sees only one Module 2, so a test's two versions of it may share types.)
     test/deal_tests.js makes this table. If you change it, raise SET: that stops an
     old attempt from being shown against the new questions. */
  var SET = 2, memo = {}, byKey = null;
  var DEAL = {
    1: {
      m1: 'linf1Trule linf1graph ineq1budget sys2combo linxy2Tpointslope lin12dist linxy3translate nleq1Tcube nlf1Thalving nleq2Thowmany nlf2Tgrowthtable eqex2Tnegativepower nlf3findconst eqex3Tsubtractfractions claim1who rate1ratio pct2change twov3pickmodel area1tri ang2exprs trig2Tladder circ3square',
      m2easy: 'sys1sub lin11Ttriangle ineq1Tequiv lin11fee ineq2max linxy2Trearrange linf2model sys3Tfractions nleq1square eqex1expand nlf1vertexgraph nlf1Tkind nleq2linquad nleq2Tgarden eqex2Tcancel eqex3identity prob1simple onev2missing samp3compare ang1linear circ2radians area2Tarchwindow',
      m2hard: 'lin11fee ineq2max linxy2Trearrange linf2model sys3Tfractions sys3trip lin13mix ineq3Tgreatestn nlf1Tkind nleq2Tgarden eqex2Tcancel eqex3identity nlf3period nleq3Tgreatestc eqex3Tfullyfactored nleq3Tfourth onev2missing samp3compare prob3condmiss area2Tarchwindow ang3third trig3altitude'
    },
    2: {
      m1: 'ineq1Tbounds linf1inverse sys1addsub linf2Tlosevalue ineq2range linxy2perp ineq3system nlf1Tyintgraph nleq1Tnonzero nlf2Tlanding eqex2exponent nlf2Tdecayfactor nlf3projectile eqex3Tradicals prob1table onev1mean samp2margin pct3twostep area1rect ang2iso trig2compl circ3tangent',
      m2easy: 'linxy1context sys1Tgraphed linf1eval lin11multiple lin12Tconsecutive lin12plans linxy2points sys3infinite nleq1Tplainroot nlf1Tabsvalue eqex1combine eqex1gcf nleq2quad nleq2Tabssum nleq2radical eqex3Tsamebase rate1convert twov2slope claim3design trig1pythag ang2similar area2Tcone',
      m2hard: 'lin11multiple lin12Tconsecutive lin12plans linxy2points sys3infinite sys3nosol linf3Tinnerinput linxy3Tfindk eqex1gcf nleq2Tabssum nleq2radical eqex3Tsamebase nleq3Tsumofsquares eqex3Tmiddleterm nlf3Tyearlyrate nleq3tangent twov2slope claim3design rate3area area2Tcone ang3nested trig3other'
    },
    3: {
      m1: 'lin11Ttimes linf1Tgap linxy1Tslopeint linf2twovals sys2Tprices ineq2Tneedscore ineq3table eqex1Tsquares eqex1Tdivide eqex2Tperfectsquare nleq2Tproportion nlf2Tslide nleq3Tsurd eqex3Tfactorgives pct1what twov1predict claim2cause prob3unknown trig1ratio ang2Texterior trig2special area3path',
      m2easy: 'lin11Twords linxy1slope linxy1Tterm ineq1solve sys2count lin12shift sys2Tcoins linf3increase nlf1Tproduct nlf1Tsquaretable nleq1Tformula nleq1Tunderx nleq2Tsolveforr eqex2factor nlf2zeros nlf3minshift rate1unit samp2interval onev3combine circ1circum area2cyl circ2Tdiameterends',
      m2hard: 'ineq1solve sys2count lin12shift sys2Tcoins linf3increase linxy3triangle lin13Ttogether linxy3offset nleq1Tunderx eqex2factor nlf2zeros nlf3minshift nleq3vieta nlf3Tscaleinput nleq3Tothersolution nlf3Tsymmetry samp2interval onev3combine rate3rates2 circ2Tdiameterends area3equil circ3move'
    },
    4: {
      m1: 'linf1Tdirect sys1words linxy1graph ineq2point sys2solve lin12Ttwofractions ineq3two nleq1Tsquarebinomial nleq1factored eqex2Tcompletesquare nleq2isolate eqex2Tsumdifference nleq3disc eqex3rational twov1sign samp1estimate rate2density onev3outlier ang1sum trig2similar area2surface circ3sector',
      m2easy: 'linxy1Tonpoint linf1meaning lin11solve lin11Tover linxy2Tperpline ineq2Ttwolimits linf2table sys3Tcoefficients nleq1abs eqex1Tmonomials nlf1shift eqex1Tmultiply nlf2vertex nlf2graphzeros nlf2Tmaxfromzeros nlf3Ttwopoints twov1bars prob2cond pct3chain ang1parallel area2scale circ2arc',
      m2hard: 'lin11Tover linxy2Tperpline ineq2Ttwolimits linf2table sys3Tcoefficients linxy3Tperpcross lin13none linf3shiftinput eqex1Tmultiply nlf2graphzeros nlf2Tmaxfromzeros nlf3Ttwopoints eqex3quotient nlf3Tfromzeros nleq3extraneous nlf3Tmonths prob2cond pct3chain twov3residual circ2arc ang3bow area3ratio'
    }
  };

  /* A version of this type that is not in the bank. Of the first few, take one whose
     correct letter has come up least in the module (used), flipping A-D to D-A if needed. */
  var inBank = null;
  function question(a, t, used) {
    if (!inBank) { inBank = {}; B.all().forEach(function (q) { inBank[q.q + q.fig] = 1; }); }
    var best = null, low = Math.min.apply(0, used), tries = 0;
    for (var v = 100 * t; v < 100 * t + 60 && tries < 12; v++) {
      var q = B.build(a, v); if (inBank[q.q + q.fig]) continue;
      tries++; if (q.type !== 'mc') return q;
      if (used[3 - q.answer] < used[q.answer]) q = Object.assign({}, q, { choices: q.choices.slice().reverse(), why: q.why.slice().reverse(), answer: 3 - q.answer });
      if (!best || used[q.answer] < used[best.answer]) best = q;
      if (used[best.answer] === low) break;
    }
    if (!best) throw new Error('Every version of ' + a.key + ' is in the bank');
    used[best.answer]++; return best;
  }

  /* Easy to hard, with some overlap between levels like the real test. */
  function buildModule(t, name) {
    var r = B.Rng(B.hash('order' + t + name)), used = [0, 0, 0, 0];
    return DEAL[t][name].split(' ').map(function (k) { return { a: byKey[k], s: byKey[k].level + r.i(0, 99) / 100 * .9 }; })
      .sort(function (x, y) { return x.s - y.s; }).map(function (x) { return question(x.a, t, used); });
  }
  function get(t) {
    if (!byKey) { byKey = {}; B.archetypes.forEach(function (a) { byKey[a.key] = a; }); }
    return memo[t] = memo[t] || { id: t, name: 'Practice Test ' + t, m1: buildModule(t, 'm1'), m2easy: buildModule(t, 'm2easy'), m2hard: buildModule(t, 'm2hard') };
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
  /* Can this saved score still be reviewed question by question? */
  function reviewable(s) { return !!s.answers && s.set === SET; }
  root.Tests = { COUNT: COUNT, SET: SET, get: get, score: score, route: route, reviewable: reviewable, PLAN: PLAN };
  /* A half-finished attempt at an older set of questions cannot be continued. */
  if (root.Store) { var act = root.Store.get().active; if (act && act.kind === 'test' && act.set !== SET) root.Store.set({ active: null }); }
})(typeof window !== 'undefined' ? window : globalThis);
