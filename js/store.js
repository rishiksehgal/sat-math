/* Everything the site remembers about a student, in their own browser.
   - The cookie "sat_math" holds the profile: goal, SAT day, every score, diagnostic result.
     A visitor with no saved profile gets the first-visit questions (js/setup.js).
   - localStorage holds the same plus what is too big for a cookie (browsers allow about
     4 KB): the answers to each question, marked questions and work in progress.
   If one of the two is missing, the profile is restored from the other.
   Shape: { setup, goal, satDate ('' = not picked yet), scores:[{id,name,date,score,...}],
            diag:{date,correct,total,focus:{id,missed,total}} (focus = most missed domain, if any),
            diagLast (the last diagnostic in full), answers:{questionId:{ok,at,secs}},
            marked:{questionId:1}, bankSize, active } */
(function () {
  'use strict';
  var KEY = 'sat-math-v1', COOKIE = 'sat_math', ROOM = 3800, DAYS = 400, mem = null;   // 400 days is the longest browsers allow
  var isDay = function (s) { return /^\d{4}-\d\d-\d\d$/.test(s); }, num = function (v) { return typeof v === 'number' && isFinite(v); };

  /* ---------- the cookie: base64 of a compact list, newest scores first ---------- */
  function pack(o) { return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function unpack(s) { return JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))))); }
  function toCookie(d) {
    var rows = d.scores.map(function (s) { return [s.id, s.name, s.date, s.score].concat(s.test ? [s.test, s.set || 0, s.route, s.m1, s.m2] : []); }).reverse(), g = d.diag, out;
    /* If a cookie ever fills up, the oldest scores stay in localStorage only. */
    do { out = pack({ v: 1, g: d.goal, d: d.satDate || '', s: rows, x: g ? [g.date, g.correct, g.total].concat(g.focus ? [g.focus.id, g.focus.missed, g.focus.total] : []) : 0 }); } while (out.length > ROOM && rows.pop());
    return out;
  }
  function diagFrom(x) {
    if (!x || !isDay(x[0]) || !num(x[1]) || !num(x[2])) return undefined;
    var g = { date: x[0], correct: x[1], total: x[2] };
    if (num(x[4]) && num(x[5])) g.focus = { id: String(x[3]), missed: x[4], total: x[5] };
    return g;
  }
  function fromCookie() {
    try {
      var m = document.cookie.match(new RegExp('(?:^|; )' + COOKIE + '=([^;]+)')), c = m && unpack(m[1]);
      if (!c || c.v !== 1 || !num(c.g)) return null;
      return {
        setup: 1, goal: c.g, satDate: isDay(c.d) ? c.d : '', diag: diagFrom(c.x),
        scores: c.s.filter(function (r) { return isDay(r[2]) && num(r[3]); }).reverse().map(function (r) {
          var s = { id: String(r[0]), name: String(r[1]), date: r[2], score: r[3] };
          if (num(r[4])) { s.test = r[4]; s.set = r[5]; s.route = r[6]; s.m1 = r[7]; s.m2 = r[8]; s.raw = r[7] + r[8]; }
          return s;
        })
      };
    } catch (e) { return null; }
  }
  function saveCookie() {
    if (!mem.setup) return;
    try { document.cookie = COOKIE + '=' + toCookie(mem) + '; Max-Age=' + DAYS * 86400 + '; Path=' + location.pathname.replace(/[^/]*$/, '') + '; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : ''); } catch (e) {}
  }

  function read() {
    if (mem) return mem;
    try { mem = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { mem = {}; }
    mem.scores = mem.scores || []; mem.answers = mem.answers || {}; mem.marked = mem.marked || {};
    if (!mem.setup) {
      var c = fromCookie(), have = {};
      if (c) { mem.scores.forEach(function (s) { have[s.id] = 1; }); c.scores = c.scores.filter(function (s) { return !have[s.id]; }).concat(mem.scores); Object.assign(mem, c); }
    }
    return mem;
  }
  function write() {
    saveCookie();
    try { localStorage.setItem(KEY, JSON.stringify(mem)); return true; } catch (e) { return false; }
  }
  window.addEventListener('storage', function (e) { if (e.key === KEY) mem = null; });
  window.addEventListener('pageshow', function (e) { if (e.persisted) mem = null; });
  window.Store = {
    get: read,
    set: function (patch) { mem = null; Object.assign(read(), patch); return write(); },
    addScore: function (s) {
      mem = null; var d = read();
      s.id = s.id || 's' + Date.now().toString(36) + d.scores.length;
      d.scores.push(s); write(); return s;
    },
    removeScore: function (id) { mem = null; var d = read(); d.scores = d.scores.filter(function (s) { return s.id !== id; }); write(); },
    recordAnswer: function (qid, ok, secs) { mem = null; read().answers[qid] = { ok: ok, at: Date.now(), secs: Math.round(secs || 0) }; write(); },
    toggleMark: function (qid) { mem = null; var m = read().marked; if (m[qid]) delete m[qid]; else m[qid] = 1; write(); return !!m[qid]; }
  };
  /* Each visit restores whichever copy is missing and restarts the cookie's 400 days. */
  if (read().setup) write();
})();
