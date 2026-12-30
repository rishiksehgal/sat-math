/* Question bank: pick a difficulty and domain, then practice a shuffled set.
   The questions themselves are never listed here.
   The filters live in the address bar, so a filtered view can be linked to:
   bank.html?skill=circ,trig&level=3&type=spr&status=wrong */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, all = Bank.all().concat(extras()), GROUPS = ['skill', 'level', 'type', 'status'];
  var STATUS = [['new', 'Not answered'], ['wrong', 'Missed'], ['right', 'Correct'], ['marked', 'Marked for review']], TYPES = [['mc', 'Multiple choice'], ['spr', 'Typed answer']];
  var P = new URLSearchParams(location.search), F = {}; GROUPS.forEach(function (k) { F[k] = set(k); });
  /* bank.html?domain=alg is short for every skill in that domain. */
  Bank.DOMAINS.forEach(function (D) { if ((P.get('domain') || '').split(',').indexOf(D.id) >= 0) D.skills.forEach(function (s) { F.skill.add(s.id); }); });
  /* Questions met in continuous practice after the bank ran out, so misses can be redone. */
  function extras() {
    var d = Store.get(), known = {}; Bank.all().forEach(function (q) { known[q.id] = 1; });
    return Object.keys(Object.assign({}, d.answers, d.marked)).filter(function (id) { return !known[id]; }).map(Bank.get).filter(Boolean);
  }
  /* Values that are not real options are ignored, so an old or mistyped link still finds questions. */
  function set(k) {
    var known = { skill: Object.keys(Bank.SKILLS), level: ['1', '2', '3'], type: ['mc', 'spr'], status: ['new', 'wrong', 'right', 'marked'] }[k];
    return new Set((P.get(k) || '').split(',').filter(function (v) { return known.indexOf(v) >= 0; }));
  }

  function status(q, d) { var a = d.answers[q.id], s = [a ? (a.ok ? 'right' : 'wrong') : 'new']; if (d.marked[q.id]) s.push('marked'); return s; }
  /* Does q pass every filter except `skip`? (Counts beside each option use this.) */
  function pass(q, d, skip) {
    return (skip === 'skill' || !F.skill.size || F.skill.has(q.skill)) && (skip === 'level' || !F.level.size || F.level.has(String(q.level))) && (skip === 'type' || !F.type.size || F.type.has(q.type)) &&
      (skip === 'status' || !F.status.size || status(q, d).some(function (s) { return F.status.has(s); }));
  }
  function matches() { var d = Store.get(); return all.filter(function (q) { return pass(q, d); }); }

  /* ---------- drawing: the boxes are built once, then only counts and ticks change ---------- */
  function box(group, v, label) { return '<label class="opt"><input type="checkbox" id="f-' + group + '-' + v + '" data-g="' + group + '" value="' + v + '"><span>' + label + '</span><span class="n" id="n-' + group + '-' + v + '"></span></label>'; }
  function build() {
    $('levels').innerHTML = [1, 2, 3].map(function (l) { return box('level', l, UI.pips(l) + '<b>' + Bank.LEVELS[l] + '</b>'); }).join('');
    $('domains').innerHTML = Bank.DOMAINS.map(function (D) {
      return '<div class="domain">' + box('domain', D.id, '<b>' + D.name + '</b>') + '<details id="d-' + D.id + '"><summary>Choose skills</summary><div class="skills">' + D.skills.map(function (s) { return box('skill', s.id, s.name); }).join('') + '</div></details></div>';
    }).join('');
    $('status').innerHTML = STATUS.map(function (s) { return box('status', s[0], s[1]); }).join('');
    $('types').innerHTML = TYPES.map(function (s) { return box('type', s[0], s[1]); }).join('');
    /* Open the sections a link has already filtered by, so nothing is filtered out of sight. */
    if (F.status.size || F.type.size) $('extra').open = true;
    Bank.DOMAINS.forEach(function (D) { var k = picked(D); if (k && k < D.skills.length) $('d-' + D.id).open = true; });
  }
  function picked(D) { return D.skills.filter(function (s) { return F.skill.has(s.id); }).length; }
  function paint(group, v, n, on) {
    $('n-' + group + '-' + v).textContent = n; $('f-' + group + '-' + v).checked = on;
    $('f-' + group + '-' + v).parentNode.classList.toggle('zero', !n && !on);
  }
  function draw() {
    var d = Store.get(), n = { skill: {}, level: {}, type: {}, status: {} }, count = matches().length, add = function (g, v) { n[g][v] = (n[g][v] || 0) + 1; };
    all.forEach(function (q) {
      if (pass(q, d, 'skill')) add('skill', q.skill);
      if (pass(q, d, 'level')) add('level', q.level);
      if (pass(q, d, 'type')) add('type', q.type);
      if (pass(q, d, 'status')) status(q, d).forEach(function (s) { add('status', s); });
    });
    [1, 2, 3].forEach(function (l) { paint('level', l, n.level[l] || 0, F.level.has(String(l))); });
    STATUS.forEach(function (s) { paint('status', s[0], n.status[s[0]] || 0, F.status.has(s[0])); });
    TYPES.forEach(function (s) { paint('type', s[0], n.type[s[0]] || 0, F.type.has(s[0])); });
    Bank.DOMAINS.forEach(function (D) {
      var k = picked(D);
      D.skills.forEach(function (s) { paint('skill', s.id, n.skill[s.id] || 0, F.skill.has(s.id)); });
      paint('domain', D.id, D.skills.reduce(function (t, s) { return t + (n.skill[s.id] || 0); }, 0), k === D.skills.length);
      $('f-domain-' + D.id).indeterminate = k > 0 && k < D.skills.length;
    });
    $('count').textContent = count; $('count-label').textContent = count === 1 ? 'question matches' : count ? 'questions match' : 'questions match. Try removing a filter.';
    $('clear').hidden = !GROUPS.some(function (k) { return F[k].size; }); $('go').disabled = !count;
    var u = GROUPS.filter(function (k) { return F[k].size; }).map(function (k) { return k + '=' + Array.from(F[k]).join(','); }).join('&');
    try { history.replaceState(null, '', location.pathname + (u ? '?' + u : '')); } catch (e) {}
  }

  $('filters').addEventListener('change', function (e) {
    var g = e.target.dataset.g, v = e.target.value, on = e.target.checked; if (!g) return;
    if (g === 'domain') Bank.DOMAINS.find(function (D) { return D.id === v; }).skills.forEach(function (s) { F.skill[on ? 'add' : 'delete'](s.id); });
    else F[g][on ? 'add' : 'delete'](v);
    draw();
  });
  $('clear').onclick = function () { GROUPS.forEach(function (k) { F[k].clear(); }); draw(); };

  function start() {
    var list = matches(), ids = list.map(function (q) { return q.id; }), n = +$('set-size').value;
    for (var i = ids.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = ids[i]; ids[i] = ids[j]; ids[j] = t; }
    var set = { kind: 'bank', ids: n ? ids.slice(0, n) : ids.slice(0, 1), idx: 0, answers: {}, checked: {}, times: {}, back: location.search };
    /* 0 means Continuous: see more() in session.js. */
    if (!n) Object.assign(set, { endless: true, queue: ids.slice(1), keys: Array.from(new Set(list.map(function (q) { return q.key; }))), type: F.type.size === 1 ? Array.from(F.type)[0] : '', v: 40 });
    Store.set({ bankSize: n, active: set });
    location.href = 'session.html?resume=1';
  }
  $('go').onclick = function () {
    var act = Store.get().active;
    if (act && act.kind === 'test') UI.ask('Leave your practice test?', 'Practice Test ' + act.test + ' is still in progress. Starting a question set will discard it.', 'Discard test and start', 'Keep my test', start);
    else start();
  };
  $('set-size').value = Store.get().bankSize || 0;
  window.addEventListener('pageshow', function (e) { if (e.persisted) draw(); });
  build(); draw();
})();
