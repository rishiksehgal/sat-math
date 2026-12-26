/* The question screen. Three modes, one layout:
     session.html?test=1       practice test: 2 timed modules, answers at the end
     session.html?resume=1     carry on with Store.active (a test or a bank set)
     session.html?review=ID    read-only review of a finished test
   Progress is saved as you go, so a refresh or an exit loses nothing. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, tex = UI.tex, esc = UI.esc, clock = UI.clock;
  var P = new URLSearchParams(location.search), stage = $('stage');
  var S = null;            // live state, the same object that is saved as Store.active
  var qs = [];             // questions on screen
  var view = 'q';          // q | check | break | done
  var mode = '';           // test | bank | review
  var paused = false, hideClock = false, crossing = false, crossed = {}, last = performance.now(), sinceSave = 0;
  var FLAG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-5-6 5z"/></svg>';

  /* A finished set with every answer checked is only being looked over: no clock, nothing to resume. */
  function over() { return mode === 'bank' && S.finished && qs.every(function (x) { return S.checked[x.id]; }); }
  function save() { if (mode !== 'review' && S && !over()) Store.set({ active: S }); }
  function testQs(t, module, route) { var T = Tests.get(t); return module === 1 ? T.m1 : T[route]; }
  function q() { return qs[S.idx]; }
  function has(x) { var a = S.answers[x.id]; return a !== undefined && a !== null && a !== ''; }
  function rightCount(list, answers) { return list.filter(function (x) { return Bank.correct(x, answers[x.id]); }).length; }
  function ask(title, text, ok, no, fn) { $('ask-title').textContent = title; $('ask-text').textContent = text; $('ask-ok').textContent = ok; $('ask-no').textContent = no; var d = $('dlg-ask'); d.returnValue = ''; d.onclose = function () { fn(d.returnValue === 'ok'); }; d.showModal(); }

  /* ---------- starting ---------- */
  function begin() {
    var act = Store.get().active;
    if (P.get('review')) {
      var s = Store.get().scores.find(function (x) { return x.id === P.get('review'); });
      if (!s || !Tests.reviewable(s)) return lost();
      mode = 'review'; S = { idx: 0, answers: s.answers, times: s.times || {}, rec: s }; qs = Tests.get(s.test).m1.concat(Tests.get(s.test)[s.route]); view = 'done'; return draw();
    }
    var t = +P.get('test');
    if (t >= 1 && t <= Tests.COUNT) {
      if (act && act.kind === 'test' && act.test === t) return resume(act);
      if (act && act.kind === 'test') return ask('Start a new test?', 'Practice Test ' + act.test + ' is still in progress. Starting a new test will discard it.', 'Start new test', 'Resume Test ' + act.test, function (ok) { if (ok) fresh(t); else resume(act); });
      return fresh(t);
    }
    return act ? resume(act) : lost();
  }
  function fresh(t) {
    S = { kind: 'test', set: Tests.SET, test: t, module: 1, route: null, left: SITE.moduleMinutes * 60, idx: 0, answers: {}, times: {}, marks: {} };
    mode = 'test'; qs = testQs(t, 1); view = 'intro'; save();
    try { history.replaceState(null, '', 'session.html?resume=1'); } catch (e) {}
    draw();
  }
  function resume(a) {
    S = a; mode = a.kind;
    if (mode === 'test') { qs = testQs(a.test, a.module, a.route); view = a.onBreak ? 'break' : a.started ? 'q' : 'intro'; }
    else { Bank.all(); qs = a.ids.map(Bank.get).filter(Boolean); if (!qs.length) return lost(); S.idx = Math.min(S.idx, qs.length - 1); }
    draw();
  }
  /* Continuous practice: S.ids holds the questions seen so far and S.queue the ones to
     come. When the queue runs out, it is refilled with new versions of the same types. */
  function endless() { return mode === 'bank' && S.endless && !S.finished; }
  function more() {
    while (!S.queue.length && S.v < 100) {
      S.queue = Bank.fresh(S.keys, S.type, S.v++);
      for (var i = S.queue.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = S.queue[i]; S.queue[i] = S.queue[j]; S.queue[j] = t; }
    }
    if (!S.queue.length) return false;
    var id = S.queue.shift(); S.ids.push(id); qs.push(Bank.get(id)); return true;
  }
  function lost() { mode = ''; view = 'lost'; draw(); }

  /* ---------- timers ----------
     Top centre: time left in the module, practice tests only.
     Bottom right: time spent on the question on screen, always. */
  function running() { return S && !paused && !over() && !document.querySelector('dialog[open]') && view !== 'intro' && view !== 'break' && view !== 'done' && view !== 'lost' && mode !== 'review'; }
  setInterval(function () {
    var now = performance.now(), dt = Math.min(90, (now - last) / 1000); last = now;   // background tabs tick once a minute, so allow that; a sleeping laptop still costs 90 s at most
    if (!running()) return;
    if (view === 'q' && !(mode === 'bank' && S.checked[q().id])) S.times[q().id] = (S.times[q().id] || 0) + dt;
    if (mode === 'test') { S.left = Math.max(0, S.left - dt); if (S.left === 0) { paint(); return endModule(true); } }
    paint();
    sinceSave += dt; if (sinceSave > 3) { sinceSave = 0; save(); }
  }, 250);
  window.addEventListener('pagehide', function () { if (view !== 'done') save(); });
  function paint() {
    var on = mode === 'test' && !!S && view !== 'done' && view !== 'lost', left = on ? clock(S.left > 0 && S.left < 1 ? 1 : S.left) : '';
    document.body.classList.toggle('no-clock', !on);
    $('clock').innerHTML = hideClock && on ? 'Timer hidden' : left.replace(':', '<i>:</i>');
    $('clock').style.fontSize = hideClock ? '1rem' : '';
    $('clock').classList.toggle('low', on && !hideClock && S.left <= 300);
    $('clock-hide').hidden = !on; $('clock-pause').hidden = !on || view === 'intro' || view === 'break'; $('clock-hide').textContent = hideClock ? 'Show' : 'Hide';
    var spent = view === 'q' && S ? clock(Math.floor(S.times[q().id] || 0)) : '';
    $('q-time').hidden = !spent; $('q-time-n').textContent = spent;
    /* On phones the calculator covers both, so its header repeats the one that matters. */
    $('calc-timer').textContent = on ? hideClock ? '' : left : spent;
  }

  /* ---------- question ---------- */
  function revealed() { return mode === 'review' || mode === 'bank' && S.checked[q().id]; }
  function marked(x) { return mode === 'bank' ? !!Store.get().marked[x.id] : !!(S.marks || {})[x.id]; }
  function preview(v) {
    if (!v) return '';
    var n = Bank.parse(v); if (isNaN(n)) return '<span class="muted">Not a number yet</span>';
    var m = /^(-?)([\d.]+)\/([\d.]+)$/.exec(v.trim()); return 'Answer: ' + tex('$' + (m ? m[1] + '\\frac{' + m[2] + '}{' + m[3] + '}' : v.trim()) + '$');
  }
  function question() {
    var x = q(), given = S.answers[x.id], show = revealed(), h = '<div class="wrap">';
    h += '<div class="q-head"><span class="q-no">' + (S.idx + 1) + '</span>' + (mode !== 'test' ? '<span class="tag">' + Bank.SKILLS[x.skill].name + ', ' + Bank.LEVELS[x.level].toLowerCase() + '</span>' : '') + '<span class="right">' +
      (mode !== 'review' ? '<button class="mini" id="mark" aria-pressed="' + marked(x) + '">' + FLAG + '<span>' + (marked(x) ? 'Marked' : 'Mark for review') + '</span></button>' : '') +
      (x.type === 'mc' && !show ? '<button class="mini" id="cross" aria-pressed="' + crossing + '" title="Cross out answer choices"><s>ABC</s><span class="sr">Cross out choices</span></button>' : '') + '</span></div>';
    if (x.fig) h += '<figure class="fig">' + x.fig + '</figure>';
    h += '<div class="q-text">' + tex(x.q) + '</div>';
    if (x.type === 'mc') {
      h += '<ul class="choices">' + x.choices.map(function (c, i) {
        var cls = show ? (i === x.answer ? 'good' : i === given ? 'bad' : '') : '', out = crossed[x.id + i];
        return '<li class="' + (out && !show ? 'out' : '') + '"><button class="choice ' + cls + '" data-c="' + i + '" aria-pressed="' + (given === i) + '"' + (show ? ' disabled' : '') + '><span class="l">' + 'ABCD'[i] + '</span><span class="ct">' + tex(c) + '</span>' + (cls ? '<span class="r">' + (cls === 'good' ? (given === i ? 'Correct' : 'Correct answer') : 'Your answer') + '</span>' : '') + '</button>' +
          (crossing && !show ? '<button class="x" data-x="' + i + '" aria-label="' + (out ? 'Undo cross out ' : 'Cross out ') + 'ABCD'[i] + '">' + 'ABCD'[i] + '</button>' : '') + '</li>';
      }).join('') + '</ul>';
    } else {
      h += '<div class="typed"><label class="sr" for="typed">Your answer</label><input type="text" id="typed" inputmode="text" autocomplete="off" spellcheck="false" maxlength="6" value="' + esc(given || '') + '"' + (show ? ' disabled' : '') + '><span class="prev" id="prev">' + preview(given) + '</span>' + (show ? '' : '<p>Type a whole number, decimal or fraction, such as 12, 3.5, .1765 or 3/17. No mixed numbers, commas or symbols.</p>') + '</div>';
    }
    if (mode === 'bank' && !show) h += '<div class="act"><button class="btn primary" id="check"' + (has(x) ? '' : ' disabled') + '>Check answer</button><button class="btn" id="reveal">Show solution</button></div>';
    if (show) h += solution(x, given);
    stage.innerHTML = h + '</div>';
  }
  function solution(x, given) {
    var ok = Bank.correct(x, given), t = S.times[x.id], empty = given === undefined || given === null || given === '';
    var h = '<section class="sol" id="sol" tabindex="-1"><h2 class="' + (ok ? 'ok' : 'no') + '">' + (ok ? 'Correct' : empty ? 'Not answered' : 'Not quite') + '</h2><p>The answer is <b>' + esc(Bank.answerText(x)) + '</b>.' + (t ? ' You spent ' + clock(t) + ' on this question.' : '') + '</p>';
    if (!ok && x.type === 'mc' && !empty && x.why[given]) h += '<p>You chose ' + 'ABCD'[given] + '. ' + tex(x.why[given]) + '</p>';
    h += '<h3>How to solve it</h3><p>' + tex(x.ex) + '</p>';
    if (x.type === 'mc') h += '<h3>Why the other choices are wrong</h3><ul>' + x.why.map(function (w, i) { return w ? '<li>' + 'ABCD'[i] + ': ' + tex(w) + '</li>' : ''; }).join('') + '</ul>';
    if (x.desmos.length) h += '<h3>Try it in Desmos</h3><div class="dz">' + x.desmos.map(function (d) { return '<button data-copy="' + esc(d) + '" title="Copy">' + esc(d) + '</button>'; }).join('') + '</div><p class="muted" style="font-size:.9rem;font-family:var(--sans)">Select one to copy it, then paste it into the calculator.</p>';
    return h + '</section>';
  }

  /* ---------- other screens ---------- */
  function cells() {
    return '<div class="cells">' + qs.map(function (x, i) {
      var c = 'cell', st = has(x) ? mode === 'bank' ? 'not checked' : 'answered' : 'not answered';
      if (mode === 'review' || mode === 'bank' && S.checked[x.id]) { var ok = Bank.correct(x, S.answers[x.id]); c += ok ? ' ok' : ' no'; st = ok ? 'correct' : 'missed'; } else if (has(x)) c += ' done';
      if (marked(x)) { c += ' mark'; st += ', marked for review'; } if (i === S.idx && view === 'q') c += ' here';
      return '<button class="' + c + '" data-go="' + i + '" aria-label="Question ' + (i + 1) + ', ' + st + '">' + (i + 1) + '</button>';
    }).join('') + '</div>';
  }
  function key() { return '<p class="key">' + (mode === 'review' ? '<span>Green: correct</span><span>Red: missed</span>' : mode === 'bank' ? '<span>Green: correct</span><span>Red: missed</span><span>Filled: not checked</span><span>Dashed: not answered</span><span>Red dot: marked for review</span>' : '<span>Filled: answered</span><span>Dashed: not answered</span><span>Red dot: marked for review</span>') + '</p>'; }
  function page(h) { stage.innerHTML = '<div class="wrap page">' + h + '</div>'; }
  function byDomain() {
    return '<div class="bars">' + Bank.DOMAINS.map(function (D) {
      var l = qs.filter(function (x) { return x.domain === D.id; }), k = rightCount(l, S.answers); if (!l.length) return '';
      return '<div><b>' + D.short + '</b><span class="track"><i style="width:' + k / l.length * 100 + '%"></i></span><span class="v">' + k + ' of ' + l.length + '</span></div>';
    }).join('') + '</div>';
  }
  function screens() {
    if (view === 'intro') page('<h1>Practice Test ' + S.test + '</h1><p>Module 1 has ' + SITE.moduleQuestions + ' questions and ' + SITE.moduleMinutes + ' minutes. You can move between questions, mark them, and come back until time runs out. The calculator is available the whole time. There is no penalty for guessing, so answer everything.</p><button class="btn primary big" data-do="start">Start Module 1</button>');
    if (view === 'check') page('<h1>Check your work</h1><p>' + (function (n) { return n ? n + (n === 1 ? ' question is' : ' questions are') + ' not answered yet. A guess can only help.' : 'Every question is answered.'; })(qs.filter(function (x) { return !has(x); }).length) + ' You cannot return to this module after you submit it.</p>' + cells() + key() + '<div class="act"><button class="btn primary big" data-do="submit">Submit Module ' + S.module + '</button></div>');
    if (view === 'break') page('<h1>Module 1 is done</h1><p>Module 2 has been chosen based on your answers. It also has ' + SITE.moduleQuestions + ' questions and ' + SITE.moduleMinutes + ' minutes. The clock starts when you do.</p><button class="btn primary big" data-do="m2">Start Module 2</button>');
    if (view === 'lost') page('<h1>Nothing to practice yet</h1><p>Pick a practice test or build a set from the question bank.</p><div class="row"><a class="btn primary" href="tests.html">Practice tests</a><a class="btn" href="bank.html">Question bank</a></div>');
    if (view === 'done' && mode === 'review') {
      var r = S.rec, goal = Store.get().goal;
      page('<h1>' + esc(r.name) + '</h1><div class="result"><span class="big">' + r.score + '</span><p>Estimated score out of 800. ' + (!goal ? '' : r.score >= goal ? 'You reached your goal of ' + goal + '.' : goal - r.score + ' points below your goal of ' + goal + '.') + '</p></div><p class="muted">The real scoring formula is not public, so treat this as an estimate.</p>' +
        '<h2>' + r.raw + ' of 44 correct</h2><div class="bars"><div><b>Module 1</b><span class="track"><i style="width:' + r.m1 / 22 * 100 + '%"></i></span><span class="v">' + r.m1 + ' of 22</span></div><div><b>Module 2, ' + (r.route === 'm2hard' ? 'harder' : 'easier') + '</b><span class="track"><i style="width:' + r.m2 / 22 * 100 + '%"></i></span><span class="v">' + r.m2 + ' of 22</span></div></div>' +
        '<h2>By topic</h2>' + byDomain() + '<h2>Review every question</h2>' + cells() + key() + '<div class="act"><a class="btn primary" href="index.html">Go to home</a><a class="btn" href="tests.html">All practice tests</a></div>');
    }
    if (view === 'done' && mode === 'bank') {
      var n = qs.filter(function (x) { return S.checked[x.id]; }).length, k = rightCount(qs.filter(function (x) { return S.checked[x.id]; }), S.answers), tot = qs.reduce(function (t, x) { return t + (S.checked[x.id] ? S.times[x.id] || 0 : 0); }, 0);
      page('<h1>' + (S.endless ? 'Practice results' : 'Set complete') + '</h1><div class="result"><span class="big">' + k + '/' + n + '</span><p>' + (n ? 'correct, at ' + clock(tot / n) + ' per question. The real test gives you about 1:35 each.' : 'No answers checked in this set.') + '</p></div>' +
        '<h2>Go back over the set</h2>' + cells() + key() + '<div class="act"><a class="btn primary" href="bank.html' + esc(S.back || '') + '">Back to question bank</a><a class="btn" href="index.html">Home</a></div>');
    }
  }

  /* ---------- everything around the question ---------- */
  function draw() {
    closeNav();
    var isQ = view === 'q', x = isQ && q();
    if (isQ) question(); else screens();
    if (!isQ && Calculator.isOpen()) Calculator.setOpen(false);
    $('s-title').textContent = mode === 'test' ? 'Practice Test ' + S.test : mode === 'review' ? S.rec.name : mode === 'bank' ? 'Question bank' : SITE.name;
    $('s-sub').textContent = mode === 'test' ? 'Math, Module ' + S.module + ' of 2' : mode === 'review' ? 'Review' : mode === 'bank' ? S.endless ? 'Continuous practice' : qs.length + (qs.length === 1 ? ' question' : ' questions') : '';
    $('foot').hidden = !isQ && view !== 'check';
    document.body.style.setProperty('--calc-bottom', $('foot').hidden ? '0px' : '64px');
    document.querySelector('.bar [data-calc-toggle]').hidden = $('ref-open').hidden = !isQ;
    if (S) {
      $('nav-open').innerHTML = !isQ ? 'All questions' : endless() ? 'Question ' + (S.idx + 1) : '<span class="q-word">Question </span>' + (S.idx + 1) + ' of ' + qs.length;
      $('foot-left').textContent = isQ && mode === 'review' ? 'Module ' + (S.idx < 22 ? 1 : 2) : '';
      $('back').disabled = isQ && S.idx === 0 && mode !== 'review';
      $('next').hidden = view === 'check';
      var end = S.idx === qs.length - 1 && !endless();
      $('next').textContent = !end ? 'Next' : mode === 'test' ? 'Check work' : mode === 'bank' ? 'Finish' : 'Summary';
      $('calc-q-counter').textContent = isQ ? 'Question ' + (S.idx + 1) : ''; $('calc-question').innerHTML = isQ ? tex(x.q) : '';
    }
    paint(); stage.scrollTop = 0;
  }
  function go(i) { view = 'q'; S.idx = i; if (mode === 'test') S.started = true; save(); draw(); stage.focus({ preventScroll: true }); }
  function next() {
    if (S.idx < qs.length - 1 || endless() && more()) return go(S.idx + 1);
    if (mode === 'test') { view = 'check'; draw(); } else if (mode === 'review') { view = 'done'; draw(); }
    else { var left = qs.filter(function (x) { return !S.checked[x.id]; }).length; if (left) ask('Finish this set?', left + (left === 1 ? ' question has' : ' questions have') + ' not been checked.', 'Finish', 'Keep working', function (ok) { if (ok) finishBank(); }); else finishBank(); }
  }
  function back() { if (view === 'check') return go(qs.length - 1); if (S.idx > 0) go(S.idx - 1); else if (mode === 'review') { view = 'done'; draw(); } }

  function endModule(timeUp) {
    document.querySelectorAll('dialog[open]').forEach(function (d) { d.onclose = null; d.close(); });
    if (S.module === 1) {
      S.m1 = rightCount(qs, S.answers); S.route = Tests.route(S.m1); S.module = 2; S.idx = 0; S.left = SITE.moduleMinutes * 60; S.onBreak = true;
      qs = testQs(S.test, 2, S.route); view = 'break'; save(); draw();
      if (timeUp) stage.querySelector('h1').textContent = 'Time is up for Module 1';
    } else {
      var m2 = rightCount(qs, S.answers), rec = Store.addScore({ name: 'Practice Test ' + S.test, test: S.test, set: S.set, date: UI.iso(new Date()), route: S.route, m1: S.m1, m2: m2, raw: S.m1 + m2, score: Tests.score(S.m1 + m2, S.route), answers: S.answers, times: S.times });
      view = 'done'; Store.set({ active: null }); location.replace('session.html?review=' + rec.id);
    }
  }
  function finishBank() { S.finished = true; view = 'done'; Store.set({ active: null }); draw(); }
  function check(x) {
    if (!has(x)) S.answers[x.id] = null;
    S.checked[x.id] = 1; Store.recordAnswer(x.id, Bank.correct(x, S.answers[x.id]), S.times[x.id]); save();
    var y = stage.scrollTop; draw(); stage.scrollTop = y; $('sol').scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); $('sol').focus({ preventScroll: true });
  }
  function choose(i) { S.answers[q().id] = i; delete crossed[q().id + i]; save(); redraw(); }
  function redraw() { var y = stage.scrollTop, id = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.c : null; question(); paint(); stage.scrollTop = y; if (id) { var b = stage.querySelector('[data-c="' + id + '"]'); if (b) b.focus({ preventScroll: true }); } }

  /* ---------- events ---------- */
  stage.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.c !== undefined) choose(+b.dataset.c);
    else if (b.dataset.x !== undefined) { var k = q().id + b.dataset.x; if (crossed[k]) delete crossed[k]; else { crossed[k] = 1; if (S.answers[q().id] === +b.dataset.x) delete S.answers[q().id]; } save(); redraw(); }
    else if (b.dataset.go !== undefined) go(+b.dataset.go);
    else if (b.dataset.copy !== undefined) { if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.copy).then(function () { var t = b.textContent; b.textContent = 'Copied'; setTimeout(function () { b.textContent = t; }, 900); }); }
    else if (b.id === 'mark') { if (mode === 'bank') Store.toggleMark(q().id); else { S.marks[q().id] ? delete S.marks[q().id] : S.marks[q().id] = 1; } save(); redraw(); $('mark').focus(); }
    else if (b.id === 'cross') { crossing = !crossing; redraw(); $('cross').focus(); }
    else if (b.id === 'check') check(q());
    else if (b.id === 'reveal') ask('Show the solution?', 'This counts as a missed question so it comes back when you practice misses.', 'Show solution', 'Keep trying', function (ok) { if (ok) { delete S.answers[q().id]; check(q()); } });
    else if (b.dataset.do === 'start') go(0);
    else if (b.dataset.do === 'm2') { S.onBreak = false; go(0); }
    else if (b.dataset.do === 'submit') { var n = qs.filter(function (x) { return !has(x); }).length; if (n) ask('Submit Module ' + S.module + '?', n + (n === 1 ? ' question is' : ' questions are') + ' not answered.', 'Submit', 'Keep working', function (ok) { if (ok) endModule(); }); else endModule(); }
  });
  stage.addEventListener('input', function (e) {
    if (e.target.id !== 'typed') return;
    var v = e.target.value.replace(/[^\d.\/\-\u2212]/g, ''); if (v[0] !== '-' && v[0] !== '\u2212') v = v.slice(0, 5); if (v !== e.target.value) e.target.value = v;
    S.answers[q().id] = v; save(); $('prev').innerHTML = preview(v); if ($('check')) $('check').disabled = !v;
  });
  $('next').onclick = next; $('back').onclick = back;
  function closeNav() { $('nav').hidden = true; $('nav-open').setAttribute('aria-expanded', 'false'); }
  $('nav-open').onclick = function () {
    if (!$('nav').hidden) return closeNav();
    $('nav').innerHTML = cells() + key() + (mode === 'test' && view === 'q' ? '<button class="btn" id="to-check">Go to check your work</button>' : ''); $('nav').hidden = false; this.setAttribute('aria-expanded', 'true');
  };
  $('nav').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; if (b.id === 'to-check') { view = 'check'; draw(); } else go(+b.dataset.go); };
  document.addEventListener('click', function (e) { if (!$('nav').hidden && !e.target.closest('#nav,#nav-open')) closeNav(); });
  $('clock-hide').onclick = function () { hideClock = !hideClock; paint(); };
  $('clock-pause').onclick = function () { paused = true; Calculator.setOpen(false); $('paused').hidden = false; $('resume').focus(); };
  $('resume').onclick = function () { paused = false; $('paused').hidden = true; last = performance.now(); };
  $('exit').onclick = function () {
    /* Leaving continuous practice shows how it went, unless nothing was checked. */
    if (view === 'q' && endless() && qs.some(function (x) { return S.checked[x.id]; })) {
      while (qs.length > 1 && !S.checked[qs[qs.length - 1].id] && !has(qs[qs.length - 1])) { qs.pop(); S.ids.pop(); }
      S.idx = Math.min(S.idx, qs.length - 1); return finishBank();
    }
    if (view !== 'done') save();
    location.href = mode === 'bank' ? 'bank.html' + (S.back || '') : mode === 'review' ? 'index.html' : 'tests.html';
  };
  $('ref-open').onclick = function () { $('dlg-ref').showModal(); };
  document.addEventListener('keydown', function (e) {
    if (view !== 'q' || paused || e.metaKey || e.ctrlKey || e.altKey || document.querySelector('dialog[open]') || e.target.closest('#calc-panel,#split-divider')) return;
    if (e.target.id === 'typed') { if (e.key === 'Enter') { if ($('check') && !$('check').disabled) check(q()); else if (mode === 'test') next(); } return; }
    var i = 'abcd'.indexOf(e.key.toLowerCase());
    if (e.key.length === 1 && i >= 0 && q().type === 'mc' && !revealed()) choose(i);
    else if (e.key === 'ArrowRight') next(); else if (e.key === 'ArrowLeft') back();
    else if (e.key === 'Enter' && !e.target.closest('button,a')) { if ($('check') && !$('check').disabled) check(q()); else if (revealed()) next(); }
    else if (e.key === 'Escape') closeNav();
  });

  $('ref-body').innerHTML = '<div class="ref">' + [['Circle', 'A = \\pi r^2'], ['Circumference', 'C = 2\\pi r'], ['Rectangle', 'A = \\ell w'], ['Triangle', 'A = \\tfrac12 bh'], ['Pythagorean theorem', 'c^2 = a^2 + b^2'], ['30-60-90 triangle', 'x,\\; x\\sqrt3,\\; 2x'], ['45-45-90 triangle', 's,\\; s,\\; s\\sqrt2'], ['Rectangular prism', 'V = \\ell w h'], ['Cylinder', 'V = \\pi r^2 h'], ['Sphere', 'V = \\tfrac43 \\pi r^3'], ['Cone', 'V = \\tfrac13 \\pi r^2 h'], ['Pyramid', 'V = \\tfrac13 \\ell w h']].map(function (r) { return '<div><b>' + r[0] + '</b>' + tex('$' + r[1] + '$') + '</div>'; }).join('') + '</div><ul class="ref-note"><li>A circle has 360 degrees, or ' + tex('$2\\pi$') + ' radians.</li><li>The angles of a triangle add to 180 degrees.</li></ul>';
  window.addEventListener('profile', function () { if (mode === 'review') draw(); });
  begin();
  if (view !== 'lost') setTimeout(Calculator.preload, 800);
})();
