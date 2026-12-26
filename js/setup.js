/* First visit: ask for everything the home page shows. Loaded on every page, and only
   asks when there is no saved profile. The answers are saved by js/store.js. */
(function () {
  'use strict';
  if (Store.get().setup) return;
  var had = Store.get(), today = UI.iso(new Date()), d = document.createElement('dialog');
  var tests = had.scores.length;   // someone who used the site before profiles existed

  d.className = 'setup'; d.setAttribute('aria-labelledby', 't-setup');
  d.innerHTML = '<form method="dialog"><h2 id="t-setup">Set up your page</h2><p class="muted">Your home page is built from these answers. You can change them later.</p>' +
    '<label class="field" for="su-date">When are you taking the SAT?<select id="su-date" required>' + UI.satOptions(had.satDate, true) + '</select><span class="help" id="su-note" aria-live="polite"></span></label>' +
    '<label class="field" for="su-goal">What Math score do you want?<input type="number" id="su-goal" min="200" max="800" step="10" inputmode="numeric" required value="' + (had.goal || '') + '"><span class="help">From 200 to 800, in steps of 10.</span></label>' +
    (tests ? '<p class="help">Your ' + (tests === 1 ? 'saved score is' : tests + ' saved scores are') + ' still here.</p>' :
      '<fieldset><legend>Do you have any SAT Math scores already?</legend><p class="help">From the real SAT or a practice test, such as Bluebook.</p>' +
      '<label class="pick"><input type="radio" name="su-had" value="no" required>Not yet</label><label class="pick"><input type="radio" name="su-had" value="yes">Yes, I will add them</label>' +
      '<div id="su-scores" hidden><div id="su-rows"></div><button type="button" class="btn" id="su-more">Add another score</button></div></fieldset>') +
    '<button class="btn primary big" value="ok">Save and continue</button><p class="help">Saved in this browser with a cookie. No account needed.</p></form>';
  document.body.appendChild(d);
  var $ = function (s) { return d.querySelector(s); }, count = 0;

  function note() { $('#su-note').textContent = UI.satNote($('#su-date').value); }
  $('#su-date').onchange = note; note();

  function addRow() {
    var n = ++count, r = document.createElement('div'); r.className = 'su-row';
    r.innerHTML = '<label class="field">Test name<input type="text" maxlength="40" required></label><label class="field">Math score<input type="number" min="200" max="800" step="10" inputmode="numeric" required></label><label class="field">Date taken<input type="date" max="' + today + '" required></label>' +
      (n > 1 ? '<button type="button" class="link">Remove</button>' : '');
    if (n > 1) r.querySelector('.link').onclick = function () { r.remove(); $('#su-more').focus(); };
    $('#su-rows').appendChild(r); return r;
  }
  if (!tests) {
    d.addEventListener('change', function (e) {
      if (e.target.name !== 'su-had') return;
      var yes = e.target.value === 'yes'; $('#su-scores').hidden = !yes;
      if (yes) addRow(); else { $('#su-rows').textContent = ''; count = 0; }
    });
    $('#su-more').onclick = function () { addRow().querySelector('input').focus(); };
  }

  d.addEventListener('cancel', function (e) { e.preventDefault(); });
  d.addEventListener('close', function () { if (d.isConnected) d.showModal(); });   // browsers let a second Esc close it anyway
  /* Saved on submit, not on close: a browser may hold back the close event. */
  d.querySelector('form').addEventListener('submit', function (e) {
    e.preventDefault();
    var patch = { setup: 1, goal: +$('#su-goal').value, satDate: $('#su-date').value === 'none' ? '' : $('#su-date').value };
    patch.scores = Store.get().scores.concat([].map.call(d.querySelectorAll('.su-row'), function (r, i) {
      var f = r.querySelectorAll('input'); return { id: 's' + Date.now().toString(36) + i, name: f[0].value.trim() || 'Practice test', score: +f[1].value, date: f[2].value };
    }));
    Store.set(patch); d.remove(); window.dispatchEvent(new Event('profile'));
  });
  /* Answered in another tab meanwhile. */
  window.addEventListener('storage', function () { if (d.isConnected && Store.get().setup) { d.remove(); window.dispatchEvent(new Event('profile')); } });
  d.showModal();
})();
