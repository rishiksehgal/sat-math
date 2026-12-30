/* First visit: ask for everything the home page shows, one question at a time. Loaded on
   every page, and only asks when there is no saved profile. js/store.js saves the answers. */
(function () {
  'use strict';
  if (Store.get().setup) return;
  var had = Store.get(), today = UI.iso(new Date()), d = document.createElement('dialog'), at = 0;

  function tile(v, big, small) { return '<label class="tile"><input type="radio" name="su-date" value="' + v + '" required' + (v === had.satDate ? ' checked' : '') + '><b>' + big + '</b><span>' + small + '</span></label>'; }
  var steps = [
    '<h2 id="su-t0" tabindex="-1">When is your SAT?</h2><div class="tiles" role="radiogroup" aria-labelledby="su-t0">' +
      UI.satDays().map(function (s) { return tile(s.date, UI.fmtDay(s.date, { month: 'short', day: 'numeric' }), s.date.slice(0, 4) + (s.tentative ? ', expected' : '')); }).join('') + tile('none', 'Not sure', 'Pick later') + '</div>',
    '<h2 id="su-t1" tabindex="-1">What Math score do you want?</h2><div class="su-goal"><input type="number" id="su-goal" aria-labelledby="su-t1" aria-describedby="su-of" min="200" max="800" step="10" inputmode="numeric" placeholder="700" required value="' + (had.goal || '') + '"><span id="su-of">out of 800</span></div>'
  ];
  /* Someone who used the site before profiles existed already has scores here. */
  if (!had.scores.length) steps.push('<h2 id="su-t2" tabindex="-1">Any SAT Math scores so far?</h2><div id="su-rows"></div><button type="button" class="btn" id="su-more">Add a score</button>');

  d.className = 'setup';
  d.innerHTML = '<form method="dialog" novalidate><div class="su-bars" role="img">' + steps.map(function () { return '<i></i>'; }).join('') + '</div>' +
    steps.map(function (h) { return '<section class="su-step" hidden>' + h + '</section>'; }).join('') +
    '<p class="su-err" role="alert"></p><div class="su-nav"><button type="button" class="btn" id="su-back">Back</button><button class="btn primary" id="su-next"></button></div></form>';
  document.body.appendChild(d);
  var $ = function (s) { return d.querySelector(s); }, all = function (s) { return [].slice.call(d.querySelectorAll(s)); }, step = function () { return all('.su-step')[at]; };

  function label() { $('#su-next').textContent = at < steps.length - 1 ? 'Next' : steps.length === 3 && !$('.su-row') ? 'Skip' : 'Done'; }
  function draw() {
    all('.su-step').forEach(function (s, i) { s.hidden = i !== at; });
    all('.su-bars i').forEach(function (b, i) { b.className = i <= at ? 'on' : ''; });
    $('.su-bars').setAttribute('aria-label', 'Step ' + (at + 1) + ' of ' + steps.length);
    d.setAttribute('aria-labelledby', 'su-t' + at);
    $('#su-back').hidden = !at; $('.su-err').textContent = ''; label();
    (at === 1 ? $('#su-goal') : step().querySelector('h2')).focus();
  }
  function addRow() {
    var r = document.createElement('div'); r.className = 'su-row';
    r.innerHTML = '<label class="field">Test<input type="text" maxlength="40" placeholder="Bluebook 4" required></label><label class="field">Score<input type="number" min="200" max="800" step="10" inputmode="numeric" required></label><label class="field">Date<input type="date" max="' + today + '" required></label><button type="button" class="su-x" aria-label="Remove this score">\u00d7</button>';
    r.querySelector('.su-x').onclick = function () { r.remove(); $('.su-err').textContent = ''; label(); more(); $('#su-more').focus(); };
    $('#su-rows').appendChild(r); label(); more(); r.querySelector('input').focus();
  }
  function more() { $('#su-more').textContent = $('.su-row') ? 'Add another' : 'Add a score'; }
  if ($('#su-more')) $('#su-more').onclick = addRow;

  /* What is wrong with this step, in one short line, or '' when it is fine. */
  function problem() {
    var bad = [].find.call(step().querySelectorAll('input'), function (i) { return !i.checkValidity(); });
    if (!bad) return '';
    if (bad.type !== 'radio') bad.focus();
    return bad.type === 'radio' ? 'Pick a date, or choose Not sure.' : bad.type === 'number' ? 'Enter a score from 200 to 800 that ends in 0.' : bad.type === 'date' ? 'Enter the date you took it.' : 'Enter the name of the test.';
  }
  $('#su-back').onclick = function () { at--; draw(); };
  d.addEventListener('input', function () { $('.su-err').textContent = ''; });

  d.addEventListener('cancel', function (e) { e.preventDefault(); });
  d.addEventListener('close', function () { if (d.isConnected) d.showModal(); });   // browsers let a second Esc close it anyway
  /* Saved on submit, not on close: a browser may hold back the close event. */
  $('form').addEventListener('submit', function (e) {
    e.preventDefault();
    var p = problem(); $('.su-err').textContent = p; if (p) return;
    if (at < steps.length - 1) { at++; return draw(); }
    var date = $('input[name=su-date]:checked').value;
    Store.set({
      setup: 1, goal: +$('#su-goal').value, satDate: date === 'none' ? '' : date,
      scores: Store.get().scores.concat(all('.su-row').map(function (r, i) {
        var f = r.querySelectorAll('input'); return { id: 's' + Date.now().toString(36) + i, name: f[0].value.trim() || 'Practice test', score: +f[1].value, date: f[2].value };
      }))
    });
    d.remove(); window.dispatchEvent(new Event('profile'));
  });
  /* Answered in another tab meanwhile. */
  window.addEventListener('storage', function () { if (d.isConnected && Store.get().setup) { d.remove(); window.dispatchEvent(new Event('profile')); } });
  d.showModal(); draw();
})();
