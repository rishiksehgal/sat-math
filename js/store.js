/* Everything the site remembers, in this browser only (localStorage).
   Shape: { goal, satDate, scores:[{id,date,score,source,...}], tests:{id:run},
            answers:{questionId:{ok,at,secs}}, marked:{questionId:1}, active } */
(function () {
  'use strict';
  var KEY = 'sat-math-v1', mem = null;
  function read() {
    if (mem) return mem;
    try { mem = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { mem = {}; }
    mem.scores = mem.scores || []; mem.answers = mem.answers || {}; mem.marked = mem.marked || {};
    return mem;
  }
  function write() {
    try { localStorage.setItem(KEY, JSON.stringify(mem)); return true; } catch (e) { return false; }
  }
  window.addEventListener('storage', function (e) { if (e.key === KEY) mem = null; });
  window.addEventListener('pageshow', function (e) { if (e.persisted) mem = null; });
  window.Store = {
    get: read,
    set: function (patch) { mem = null; Object.assign(read(), patch); return write(); },
    addScore: function (s) {
      mem = null; var d = read();
      s.id = s.id || 's' + Date.now().toString(36);
      d.scores.push(s); write(); return s;
    },
    removeScore: function (id) { mem = null; var d = read(); d.scores = d.scores.filter(function (s) { return s.id !== id; }); write(); },
    recordAnswer: function (qid, ok, secs) { mem = null; read().answers[qid] = { ok: ok, at: Date.now(), secs: Math.round(secs || 0) }; write(); },
    toggleMark: function (qid) { mem = null; var m = read().marked; if (m[qid]) delete m[qid]; else m[qid] = 1; write(); return !!m[qid]; }
  };
})();
