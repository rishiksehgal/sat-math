/* Home page: score graph, goal, next SAT day, past tests, what to do next. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, esc = UI.esc, today = UI.iso(new Date());

  function scores() { return Store.get().scores.slice().sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; }); }

  function hero(list, goal) {
    var last = list[list.length - 1], left = last && goal ? goal - last.score : 0;
    $('headline').innerHTML = '<span>Latest score</span> ' + (last ? last.score : 'None yet');
    $('headline').classList.toggle('none', !last);
    $('gap').textContent = !last ? 'Take a practice test or add a score you already have.' : !goal ? '' : left > 0 ? left + ' points to go to reach your goal.' : 'You have reached your goal. Aim higher?';
    $('goal').textContent = goal ? goal + ' out of 800' : 'Not set';
    $('edit-goal').textContent = goal ? 'Change goal' : 'Set goal';
    var up = UI.satDays(), mine = Store.get().satDate, d = up.find(function (x) { return x.date === mine; }), first = up[0];
    $('edit-date').textContent = d ? 'Change date' : 'Pick a date';
    if (d) {
      var n = UI.daysUntil(d.date);
      $('sat-day').textContent = UI.fmtDay(d.date, { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' });
      $('sat-count').textContent = n === 0 ? 'Today. Good luck!' : n === 1 ? 'Tomorrow.' : n + ' days away. ' + UI.satNote(d.date);
    } else {
      $('sat-day').textContent = mine && mine < today ? 'Pick your next one' : 'Not picked yet';
      $('sat-count').textContent = first ? 'The next SAT is ' + UI.fmtDay(first.date, { month: 'long', day: 'numeric', year: 'numeric' }) + '.' : '';
    }
  }

  /* One line (your scores) and one reference line (your goal), on graph paper. */
  function chart(list, goal) {
    var box = $('chart'), W = box.clientWidth, H = Math.max(260, box.clientHeight), shown = list.slice(-10);
    var L = 40, R = 26, T = 26, B = 34, lo = Math.max(200, Math.floor((Math.min.apply(0, shown.map(function (s) { return s.score; }).concat(goal || 800, shown.length ? 800 : 460)) - 60) / 100) * 100), hi = 800, s = '';
    var X = function (i) { return shown.length === 1 ? (L + W - R) / 2 : L + 24 + i * (W - L - R - 48) / (shown.length - 1); }, Y = function (v) { return T + (hi - v) / (hi - lo) * (H - T - B); };
    var step = (H - T - B) / ((hi - lo) / 20), x, v;
    for (x = L; x <= W - R + .5; x += step) s += '<path d="M' + x.toFixed(1) + ' ' + T + 'V' + (H - B) + '" stroke="var(--ink)" stroke-opacity=".07"/>';
    for (v = lo; v <= hi; v += 20) s += '<path d="M' + L + ' ' + Y(v).toFixed(1) + 'H' + (W - R) + '" stroke="var(--ink)" stroke-opacity="' + (v % 100 ? '.07' : '.2') + '"/>';
    for (v = lo; v <= hi; v += 100) s += '<text x="' + (L - 9) + '" y="' + (Y(v) + 4) + '" text-anchor="end" font-size="13" fill="var(--muted)">' + v + '</text>';
    if (goal) s += '<path d="M' + L + ' ' + Y(goal) + 'H' + (W - R) + '" stroke="var(--red)" stroke-width="2" stroke-dasharray="7 5"/><text x="' + (L + 6) + '" y="' + (Y(goal) - 8) + '" font-size="14" font-weight="700" fill="var(--red)">Goal ' + goal + '</text>';
    s += '<path d="' + shown.map(function (p, i) { return (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p.score).toFixed(1); }).join('') + '" fill="none" stroke="var(--ink)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>';
    var every = Math.ceil(shown.length / Math.max(2, Math.floor((W - L) / 76)));
    shown.forEach(function (p, i) {
      var end = i === shown.length - 1, near = goal ? Y(goal) - Y(p.score) : 0, below = near < 0 && near > -34;
      s += '<circle cx="' + X(i) + '" cy="' + Y(p.score) + '" r="' + (end ? 7 : 5) + '" fill="' + (end ? 'var(--brand)' : 'var(--ink)') + '" stroke="' + (end ? 'var(--ink)' : 'var(--field-panel)') + '" stroke-width="2.5"/>';
      if (end || i === 0) s += '<text x="' + X(i) + '" y="' + (Y(p.score) + (below ? 28 : -15)) + '" text-anchor="middle" font-size="' + (end ? 18 : 14) + '" font-weight="750" fill="var(--ink)" stroke="var(--field-panel)" stroke-width="5" paint-order="stroke">' + p.score + '</text>';
      if ((shown.length - 1 - i) % every === 0) s += '<text x="' + X(i) + '" y="' + (H - 10) + '" text-anchor="middle" font-size="13" fill="var(--muted)">' + UI.fmtDay(p.date, { month: 'short', day: 'numeric' }) + '</text>';
      s += '<circle class="hit" data-i="' + i + '" cx="' + X(i) + '" cy="' + Y(p.score) + '" r="22" fill="transparent"/>';
    });
    box.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" height="' + H + '" role="img" aria-label="' + (shown.length ? 'SAT Math scores over time, latest ' + shown[shown.length - 1].score + (goal ? ', goal ' + goal : '') + '. The table below lists every score.' : 'Empty score chart' + (goal ? ', goal ' + goal : '')) + '">' + s + '</svg>';
    $('chart-empty').hidden = !!shown.length;
    var tip = $('tip');
    box.onpointerover = box.onpointerdown = function (e) {
      var i = e.target.dataset && e.target.dataset.i; if (i === undefined) return;
      var p = shown[i]; tip.textContent = '';
      var b = document.createElement('b'); b.textContent = p.score; tip.append(b, p.name + ', ' + UI.fmtDay(p.date));
      tip.hidden = false; tip.style.left = Math.min(W - 60, Math.max(90, X(i) + box.offsetLeft)) + 'px'; tip.style.top = Y(p.score) + box.offsetTop + 'px';
    };
    box.onpointerout = function () { tip.hidden = true; };
  }

  function history(list) {
    var rows = list.slice().reverse();
    if (!rows.length) { $('history').innerHTML = '<p class="empty">No scores yet. When you finish a practice test, its score is saved here.</p>'; return; }
    $('history').innerHTML = '<table class="hist"><thead><tr><th>Test</th><th class="opt">Date</th><th class="opt">Correct</th><th>Score</th><th><span class="sr">Actions</span></th></tr></thead><tbody>' + rows.map(function (s, k) {
      var prev = rows[k + 1], diff = prev ? s.score - prev.score : 0;
      return '<tr><td><b>' + esc(s.name) + '</b><span class="sub">' + (s.route ? (s.route === 'm2hard' ? 'Harder Module 2' : 'Easier Module 2') : 'Added by you') + '</span></td><td class="opt">' + UI.fmtDay(s.date) + '</td><td class="opt num">' + (s.raw !== undefined ? s.raw + ' of 44' : 'Not recorded') + '</td><td class="score">' + s.score + (prev ? '<span class="sub">' + (diff > 0 ? '+' + diff : diff < 0 ? '\u2212' + -diff : 'No change') + '</span>' : '') + '</td><td>' +
        (Tests.reviewable(s) ? '<a class="btn" href="session.html?review=' + encodeURIComponent(s.id) + '">Review</a>' : '<button class="btn" data-del="' + esc(s.id) + '" aria-label="Remove ' + esc(s.name) + '">Remove</button>') + '</td></tr>';
    }).join('') + '</tbody></table><p class="note">' + 'Scores from this site are estimates, since the real scoring formula is not public.</p>';
  }

  function next() {
    var d = Store.get(), out = [], act = d.active;
    if (act) out.push(['session.html?resume=1', act.kind === 'test' ? 'Resume Practice Test ' + act.test : 'Resume question set', act.kind === 'test' ? 'Module ' + act.module + ', ' + UI.clock(act.left) + ' left' : 'Question ' + (act.idx + 1) + (act.endless ? '' : ' of ' + act.ids.length)]);
    var taken = {}; d.scores.forEach(function (s) { if (s.test) taken[s.test] = 1; });
    for (var t = 1; t <= Tests.COUNT; t++) if (!taken[t] && !(act && act.kind === 'test' && act.test === t)) { out.push(['session.html?test=' + t, 'Take Practice Test ' + t, '44 questions, 70 minutes']); break; }
    /* Weakest skills need at least 4 answers before they are called weak. */
    var by = {};
    Object.keys(d.answers).forEach(function (id) { var q = Bank.get(id); if (!q) return; var b = by[q.skill] = by[q.skill] || { n: 0, ok: 0 }; b.n++; if (d.answers[id].ok) b.ok++; });
    var weak = Object.keys(by).filter(function (k) { return by[k].n >= 4 && by[k].ok / by[k].n < .8; }).sort(function (a, b) { return by[a].ok / by[a].n - by[b].ok / by[b].n; }).slice(0, 3);
    weak.forEach(function (k) { out.push(['bank.html?skill=' + k, Bank.SKILLS[k].name, by[k].ok + ' of ' + by[k].n + ' correct so far']); });
    if (!weak.length) out.push(['bank.html?level=2', 'Practice medium questions', 'Answer at least 4 in a skill and your weak spots show up here']);
    var g = d.diag, f = g && g.focus, D = f && Bank.DOMAINS.find(function (x) { return x.id === f.id; });
    if (D) out.unshift(['bank.html?domain=' + D.id, 'Practice ' + D.name, 'You missed ' + f.missed + ' of ' + f.total + ' in the diagnostic']);
    if (g) out.push(['diagnostic.html', 'Retake the diagnostic', 'Last time: ' + g.correct + ' of ' + g.total + ' correct on ' + UI.fmtDay(g.date)]);
    else if (!weak.length) out.push(['diagnostic.html', 'Take the diagnostic', '20 adaptive questions, about 30 minutes']);
    var wrong = Object.keys(d.answers).filter(function (id) { return !d.answers[id].ok; }).length;
    if (wrong) out.push(['bank.html?status=wrong', 'Redo missed questions', wrong + (wrong === 1 ? ' question' : ' questions') + ' to fix']);
    $('next').innerHTML = out.map(function (o) { return '<a class="next" href="' + o[0] + '"><b>' + esc(o[1]) + '</b><span>' + esc(o[2]) + '</span></a>'; }).join('');
  }

  function draw() {
    var list = scores(), goal = Store.get().goal;
    hero(list, goal); chart(list, goal); history(list); next();
  }

  function open(id, fill) { fill(); $(id).returnValue = ''; $(id).showModal(); }
  function onSave(id, fn) { $(id).addEventListener('close', function () { if ($(id).returnValue === 'ok') { fn(); draw(); } }); }
  var ten = function (v) { return Math.round(Math.min(800, Math.max(200, +v)) / 10) * 10; };

  $('edit-goal').onclick = function () { open('dlg-goal', function () { $('goal-in').value = Store.get().goal || ''; }); };
  onSave('dlg-goal', function () { Store.set({ goal: ten($('goal-in').value) }); });
  function dateNote() { $('date-note').textContent = UI.satNote($('date-in').value); }
  $('edit-date').onclick = function () { open('dlg-date', function () { $('date-in').innerHTML = UI.satOptions(Store.get().satDate || ''); dateNote(); }); };
  $('date-in').onchange = dateNote;
  onSave('dlg-date', function () { Store.set({ satDate: $('date-in').value === 'none' ? '' : $('date-in').value }); });
  $('add-score').onclick = function () { open('dlg-score', function () { $('score-name').value = ''; $('score-in').value = ''; $('score-date').value = $('score-date').max = today; }); };
  onSave('dlg-score', function () { Store.addScore({ name: $('score-name').value.trim() || 'Practice test', score: ten($('score-in').value), date: $('score-date').value || today }); });
  $('history').addEventListener('click', function (e) { var id = e.target.dataset.del; if (id) UI.ask('Remove this score?', 'It will be deleted from your past tests and the chart.', 'Remove', 'Keep it', function () { Store.removeScore(id); draw(); }); });

  var w = 0; new ResizeObserver(function () { if ($('chart').clientWidth !== w) { w = $('chart').clientWidth; chart(scores(), Store.get().goal); } }).observe($('chart'));
  window.addEventListener('pageshow', draw); window.addEventListener('profile', draw);
  draw();
})();
