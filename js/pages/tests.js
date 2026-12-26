/* Practice test list: start, resume, retake, review. */
(function () {
  'use strict';
  var list = document.getElementById('list');
  function draw() {
    var d = Store.get(), act = d.active && d.active.kind === 'test' ? d.active : null, out = '';
    for (var t = 1; t <= Tests.COUNT; t++) {
      var runs = d.scores.filter(function (s) { return s.test === t; }), last = runs[runs.length - 1], on = act && act.test === t;
      var best = runs.length ? Math.max.apply(0, runs.map(function (s) { return s.score; })) : 0;
      out += '<article class="test"><div><h2>Practice Test ' + t + '</h2><p>' + (on ? 'In progress: Module ' + act.module + ', ' + UI.clock(act.left) + ' left' : last ? 'Taken ' + UI.fmtDay(last.date) + (runs.length > 1 ? ', ' + runs.length + ' attempts' : '') : 'Not taken yet') + '</p></div>' +
        '<div class="best">' + (last ? last.score + '<small>' + (best > last.score ? 'Latest score. Best: ' + best : 'Latest score') + '</small>' : '<small>70 minutes, 44 questions</small>') + '</div><div class="row">' +
        (last && Tests.reviewable(last) ? '<a class="btn" href="session.html?review=' + encodeURIComponent(last.id) + '">Review answers</a>' : '') +
        '<a class="btn' + (last && !on ? '' : ' primary') + '" href="session.html?' + (on ? 'resume=1' : 'test=' + t) + '">' + (on ? 'Resume' : last ? 'Take again' : 'Start test') + '</a></div></article>';
    }
    list.innerHTML = out;
  }
  window.addEventListener('pageshow', draw); draw();
})();
