/* Small helpers shared by every page: header/footer, dates, math typesetting. */
(function () {
  'use strict';
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* Question text uses $...$ for inline math, $$...$$ for display math and \$ for a dollar sign. */
  function tex(src) {
    var s = String(src).replace(/\\\$/g, '\u0001');
    return s.split(/(\$\$[^$]+\$\$|\$[^$]+\$)/).map(function (part) {
      var big = part.slice(0, 2) === '$$', m = big ? part.slice(2, -2) : part[0] === '$' ? part.slice(1, -1) : null;
      if (m === null) return esc(part).replace(/\u0001/g, '$').replace(/\n/g, '<br>');
      m = m.replace(/\u0001/g, '\\$');
      return katex.renderToString(m, { displayMode: big, throwOnError: false, strict: false });
    }).join('');
  }

  /* 'YYYY-MM-DD' as a local date (new Date(string) would read it as UTC). */
  function day(iso) { var p = iso.split('-'); return new Date(+p[0], p[1] - 1, +p[2]); }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function fmtDay(s, o) { return day(s).toLocaleDateString('en-US', o || { month: 'short', day: 'numeric', year: 'numeric' }); }
  function daysUntil(s) { return Math.round((day(s) - day(iso(new Date()))) / 864e5); }
  function clock(sec) { sec = Math.max(0, Math.round(sec)); return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); }
  function pips(n) { return '<span class="pips" aria-hidden="true">' + [1, 2, 3].map(function (i) { return '<i' + (i <= n ? ' class="on"' : '') + '></i>'; }).join('') + '</span>'; }

  var LOGO = '<svg viewBox="0 0 28 28" aria-hidden="true"><rect width="28" height="28" rx="5" fill="#ffcf33"/><path d="M5 5v18h18" fill="none" stroke="#17181c" stroke-width="2"/><path d="M8 9c2 13 9 13 13-3" fill="none" stroke="#17181c" stroke-width="2.4" stroke-linecap="round"/></svg>';
  function chrome() {
    var head = document.querySelector('.site-head'), foot = document.querySelector('.site-foot');
    var here = document.body.dataset.page;
    if (head) head.innerHTML = '<a class="brand" href="index.html">' + LOGO + SITE.name + '</a><nav class="site-nav" aria-label="Main">' +
      [['home', 'index.html', 'Home'], ['tests', 'tests.html', 'Practice tests'], ['bank', 'bank.html', 'Question bank'], ['diagnostic', 'diagnostic.html', 'Diagnostic']]
        .map(function (l) { return '<a href="' + l[1] + '"' + (l[0] === here ? ' aria-current="page"' : '') + '>' + l[2] + '</a>'; }).join('') + '</nav>';
    if (foot) foot.innerHTML = '<p>All questions are original. Your scores and answers are saved in this browser, using a cookie and local storage.</p>' +
      '<p>SAT® is a trademark registered by the College Board, which is not affiliated with, and does not endorse, this product.</p>';
  }
  /* The SAT days still to come, for a <select>. `picked` may be '' (not picked yet). */
  function satDays() { var t = iso(new Date()); return SITE.satDates.filter(function (d) { return d.date >= t; }); }
  function satOptions(picked, ask) {
    var up = satDays(), opt = function (v, text) { return '<option value="' + v + '"' + (v === picked ? ' selected' : '') + '>' + text + '</option>'; };
    var group = function (label, list) { return list.length ? '<optgroup label="' + label + '">' + list.map(function (d) { return opt(d.date, fmtDay(d.date, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })); }).join('') + '</optgroup>' : ''; };
    return (ask ? '<option value="">Choose a date</option>' : '') + group('Confirmed dates', up.filter(function (d) { return !d.tentative; })) + group('Expected dates', up.filter(function (d) { return d.tentative; })) +
      '<option value="none"' + (picked === '' && !ask ? ' selected' : '') + '>I have not picked a date yet</option>';
  }
  function satNote(v) {
    var d = SITE.satDates.find(function (x) { return x.date === v; }), t = iso(new Date());
    return !d ? '' : !d.register ? 'The College Board has not confirmed this date yet, so it could change.' : d.register >= t ? 'Register by ' + fmtDay(d.register) + '. Late registration ends ' + fmtDay(d.late) + '.' : d.late >= t ? 'Late registration ends ' + fmtDay(d.late) + '.' : 'Registration for this date is closed.';
  }
  /* A yes/no question in the page itself (some embedded browsers block confirm()). */
  function ask(title, text, ok, no, yes) {
    var d = document.createElement('dialog');
    d.setAttribute('aria-label', title);
    d.innerHTML = '<form method="dialog"><h2>' + esc(title) + '</h2><p style="margin-bottom:18px">' + esc(text) + '</p><div class="row"><button class="btn primary" value="ok">' + esc(ok) + '</button><button class="btn" value="cancel">' + esc(no) + '</button></div></form>';
    d.onclose = function () { d.remove(); if (d.returnValue === 'ok') yes(); };
    document.body.appendChild(d); d.showModal();
  }
  window.UI = { satDays: satDays, satOptions: satOptions, satNote: satNote, ask: ask, esc: esc, tex: tex, day: day, iso: iso, fmtDay: fmtDay, daysUntil: daysUntil, clock: clock, pips: pips };
  chrome();
})();
