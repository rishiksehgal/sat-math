/* The calculator beside every question: Desmos, with a built-in fallback.
   Used by session.html and diagnostic.html. This file adds its own markup, so
   a page only needs a button with [data-calc-toggle] and css/calculator.css.

   window.Calculator = { setOpen(bool), isOpen(), clear(), preload() }

   If Desmos errors, times out or renders nothing (offline, blocked scripts),
   the same panel switches to the built-in graphing calculator below. It always
   starts blank: students type their own expressions, as on test day. */
(function(){
  'use strict';
  function $(id){ return document.getElementById(id); }
  document.body.insertAdjacentHTML('beforeend', `
<div class="split-divider" id="split-divider" role="separator" tabindex="0"
  aria-orientation="vertical" aria-label="Resize question and calculator panels"
  aria-valuemin="25" aria-valuemax="65" aria-valuenow="42"
  aria-valuetext="Question panel 42 percent of the screen"
  title="Drag to resize · double-click to reset"></div>
<aside class="calc-panel" id="calc-panel" aria-label="Graphing calculator" aria-hidden="true">
  <div class="calc-head">
    <div class="calc-head-top">
      <b>Calculator</b>
      <span class="calc-q-counter" id="calc-q-counter"></span>
      <span class="calc-timer" id="calc-timer" aria-label="Time on this question">0:00</span>
      <span class="calc-resize-hint">Drag the divider to resize · double-click resets</span>
      <button class="btn" id="btn-calc-close">Close</button>
    </div>
    <p class="calc-question" id="calc-question"></p>
  </div>
  <div class="calc-body">
    <div id="desmos-calc"></div>
    <div id="builtin-calc" class="hidden">
      <div class="bc-note">Desmos could not load on this page, so this built-in calculator is on instead.
        Type equations the same way, like <b>y = 2x^2 - 3x + 1</b> or <b>x + y = 10</b>.</div>
      <div class="bc-exprs" id="bc-exprs"></div>
      <div class="bc-tools" id="bc-tools" aria-label="Insert symbol"></div>
      <div class="bc-graph">
        <canvas id="bc-canvas" aria-label="Graph. Drag to pan."></canvas>
        <div class="bc-zoom">
          <button id="bc-zoom-in" aria-label="Zoom in">+</button>
          <button id="bc-zoom-out" aria-label="Zoom out">−</button>
          <button id="bc-reset" aria-label="Reset view" style="font-size:.8rem">⌂</button>
        </div>
      </div>
      <div class="bc-readout" id="bc-readout">Intersections, x-intercepts, and vertices will be listed here.</div>
    </div>
    <div class="calc-status" id="calc-status">
      <p id="calc-status-text">Loading the calculator…</p>
    </div>
  </div>
  <div class="calc-foot">
    <span id="calc-attribution">Graphing calculator by <a href="https://www.desmos.com" target="_blank" rel="noopener">Desmos</a></span>
    <a href="https://www.desmos.com/calculator" target="_blank" rel="noopener">Open desmos.com instead ↗</a>
  </div>
</aside>`);

  var DESMOS_API_KEY = SITE.desmosKey;
  var desmosCalc = null, desmosLoading = false, calcOpen = false, builtinActive = false;

  function activateBuiltin(){
    if (builtinActive) return;
    builtinActive = true;
    $('calc-status').classList.add('hidden');
    $('desmos-calc').classList.add('hidden');
    $('builtin-calc').classList.remove('hidden');
    $('calc-attribution').textContent = 'Built-in calculator';
    bcInit();
    bcDrawSoon();
  }
  function loadDesmos(){
    if (desmosCalc || desmosLoading || builtinActive) return;
    desmosLoading = true;
    $('calc-status-text').textContent = 'Loading the calculator…';
    $('calc-status').classList.remove('hidden');
    var done = false;
    function fail(){ if (!done) { done = true; desmosLoading = false; activateBuiltin(); } }
    var timer = setTimeout(fail, 10000);
    var script = document.createElement('script');
    script.src = 'https://www.desmos.com/api/v1.12/calculator.js?apiKey=' + DESMOS_API_KEY;
    script.onload = function(){
      if (done) return;
      try {
        if (typeof Desmos === 'undefined' || !Desmos.GraphingCalculator) { clearTimeout(timer); fail(); return; }
        desmosCalc = Desmos.GraphingCalculator($('desmos-calc'), {
          keypad: true, expressions: true, settingsMenu: true,
          zoomButtons: true, expressionsTopbar: true, border: false
        });
        /* A blocked worker/eval can leave an empty shell instead of
           throwing; if nothing rendered, fall back rather than show
           a blank panel. */
        setTimeout(function(){
          if (done) return;
          if ($('desmos-calc').childElementCount === 0) { desmosCalc = null; clearTimeout(timer); fail(); return; }
          done = true; clearTimeout(timer); desmosLoading = false;
          $('calc-status').classList.add('hidden');
          resizeCalc();
        }, 1200);
      } catch (err) {
        desmosCalc = null; clearTimeout(timer); fail();
      }
    };
    script.onerror = function(){ clearTimeout(timer); fail(); };
    document.head.appendChild(script);
  }
  /* Desmos sizes itself to its container only when told to: without a
     resize() after the panel slides in (or the window changes size) it
     keeps the small size it measured while hidden and leaves the rest
     of the panel empty. The built-in fallback redraws its canvas the
     same way. No-ops while the panel is closed. */
  function resizeCalc(){
    /* Desmos resizes even while the panel is slid away: its container
       keeps the split-view size, so it is already correct on reopen. */
    if (desmosCalc) { try { desmosCalc.resize(); } catch (err) {} }
    if (builtinActive && calcOpen) bcDrawSoon();
  }
  var calcResizeQueued = false;
  function queueCalcResize(){
    if (calcResizeQueued) return;
    calcResizeQueued = true;
    requestAnimationFrame(function(){ calcResizeQueued = false; resizeCalc(); });
  }
  window.addEventListener('resize', queueCalcResize);
  window.addEventListener('orientationchange', function(){ setTimeout(resizeCalc, 300); });

  /* ---------- resizable split (desktop) ----------
     splitPct is the question column's share of the viewport width:
     38% by default, draggable between 25% and 60%. It lives in memory
     only, so it is remembered across questions and close/reopen for
     the whole session but resets on reload. Every change updates the
     --q-width custom property (question column, calculator panel, and
     divider all read it) and tells Desmos / the built-in canvas to
     resize to the panel's new size. */
  var SPLIT_DEFAULT = 42, SPLIT_MIN = 25, SPLIT_MAX = 65;
  var splitPct = SPLIT_DEFAULT;
  function setSplit(pct){
    splitPct = Math.max(SPLIT_MIN, Math.min(SPLIT_MAX, pct));
    document.documentElement.style.setProperty('--q-width', splitPct + 'vw');
    var d = $('split-divider');
    d.setAttribute('aria-valuenow', String(Math.round(splitPct)));
    d.setAttribute('aria-valuetext',
      'Question panel ' + Math.round(splitPct) + ' percent of the screen');
    document.body.classList.toggle('split-wide', splitPct >= 48);
    document.body.classList.toggle('split-narrow', splitPct <= 32);
    queueCalcResize();
  }
  (function(){
    var divider = $('split-divider'), dragging = false;
    divider.addEventListener('pointerdown', function(e){
      if (window.innerWidth <= 820 || !calcOpen) return;
      e.preventDefault();
      dragging = true;
      document.body.classList.add('split-dragging');
      /* Pointer capture keeps move/up coming to the divider even when
         the pointer crosses into the Desmos panel mid-drag. */
      try { divider.setPointerCapture(e.pointerId); } catch (err) {}
      setSplit(e.clientX / window.innerWidth * 100);
    });
    divider.addEventListener('pointermove', function(e){
      if (!dragging) return;
      setSplit(e.clientX / window.innerWidth * 100);
    });
    function endDrag(){
      if (!dragging) return;
      dragging = false;
      document.body.classList.remove('split-dragging');
      resizeCalc(); // final exact fit once the drag settles
    }
    divider.addEventListener('pointerup', endDrag);
    divider.addEventListener('pointercancel', endDrag);
    divider.addEventListener('dblclick', function(){
      setSplit(SPLIT_DEFAULT);
      resizeCalc();
    });
    divider.addEventListener('keydown', function(e){
      var step = e.shiftKey ? 5 : 2, handled = true;
      if (e.key === 'ArrowLeft') setSplit(splitPct - step);
      else if (e.key === 'ArrowRight') setSplit(splitPct + step);
      else if (e.key === 'Home') setSplit(SPLIT_MIN);
      else if (e.key === 'End') setSplit(SPLIT_MAX);
      else handled = false;
      if (handled) { e.preventDefault(); resizeCalc(); }
    });
  })();
  setSplit(SPLIT_DEFAULT);

  /* The panel is hidden with transform/visibility, never removed, so
     typed expressions and graph state survive close/reopen. */
  function setCalcOpen(open){
    calcOpen = open;
    var panel = $('calc-panel');
    panel.classList.toggle('open', open);
    /* Drives the desktop split view: quiz column left, calculator right. */
    document.body.classList.toggle('calc-open', open);
    panel.setAttribute('aria-hidden', open ? 'false' : 'true');
    Array.prototype.forEach.call(document.querySelectorAll('[data-calc-toggle]'), function(b){
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
      (b.querySelector('[data-label]') || b).textContent = open ? 'Close calculator' : (b.dataset.calcToggle || 'Open calculator');
    });
    if (open && !builtinActive) loadDesmos();
    /* Resize now, and again once the .25s slide has finished, on both
       open and close, so Desmos always matches the panel it sits in
       (the resizable split view on desktop, full-screen on mobile).
       The transitionend listener below covers the same ground if the
       timing ever changes. */
    queueCalcResize();
    setTimeout(resizeCalc, 280);
    if (open && builtinActive) setTimeout(bcDraw, 280);
  }
  $('calc-panel').addEventListener('transitionend', function(e){
    if (e.propertyName === 'transform') resizeCalc();
  });

  /* ---------- built-in graphing calculator ----------
     Expression parser (recursive descent, no eval): numbers, x, y, pi, e,
     sqrt/abs/sin/cos/tan/log/ln, + - * / ^, parentheses, and implicit
     multiplication (2x, 3(x+1), (x-1)(x-2)). Handles y = f(x), implicit
     equations (x + y = 10, (x-1)^2 + (y+2)^2 = 25) via marching squares,
     points like (3, 4), and plain arithmetic with its value shown. */
  /* bc-parser-start */
  var BC_FUNCS = { sqrt: Math.sqrt, abs: Math.abs, sin: Math.sin, cos: Math.cos,
                   tan: Math.tan, log: function(v){ return Math.log10(v); }, ln: Math.log };
  function bcTokenize(s){
    var toks = [], i = 0;
    s = s.replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/')
         .replace(/√/g, 'sqrt').replace(/π/g, 'pi');
    while (i < s.length) {
      var ch = s[i];
      if (ch === ' ' || ch === '\t') { i++; continue; }
      if (/[0-9.]/.test(ch)) {
        var m = /^[0-9]*\.?[0-9]+/.exec(s.slice(i));
        if (!m) throw new Error('bad number');
        toks.push({ t: 'num', v: parseFloat(m[0]) }); i += m[0].length; continue;
      }
      if (/[a-zA-Z]/.test(ch)) {
        var rest = s.slice(i).toLowerCase(), name = null;
        ['sqrt', 'abs', 'sin', 'cos', 'tan', 'log', 'ln', 'pi'].forEach(function(n){
          if (!name && rest.indexOf(n) === 0) name = n;
        });
        if (name === 'pi') { toks.push({ t: 'num', v: Math.PI }); i += 2; }
        else if (name) { toks.push({ t: 'func', v: name }); i += name.length; }
        else if (ch === 'x' || ch === 'X') { toks.push({ t: 'var', v: 'x' }); i++; }
        else if (ch === 'y' || ch === 'Y') { toks.push({ t: 'var', v: 'y' }); i++; }
        else if (ch === 'e' || ch === 'E') { toks.push({ t: 'num', v: Math.E }); i++; }
        else throw new Error('unknown letter ' + ch);
        continue;
      }
      if ('+-*/^(),='.indexOf(ch) >= 0) { toks.push({ t: ch }); i++; continue; }
      throw new Error('bad character ' + ch);
    }
    return toks;
  }
  function bcParse(s){
    var toks = bcTokenize(s), pos = 0;
    function peek(){ return toks[pos]; }
    function expr(){
      var n = term();
      while (peek() && (peek().t === '+' || peek().t === '-')) {
        var op = toks[pos++].t; n = { k: 'bin', op: op, l: n, r: term() };
      }
      return n;
    }
    function term(){
      var n = unary();
      for (;;) {
        var p = peek();
        if (p && (p.t === '*' || p.t === '/')) { pos++; n = { k: 'bin', op: p.t, l: n, r: unary() }; }
        else if (p && (p.t === 'num' || p.t === 'var' || p.t === 'func' || p.t === '(')) {
          n = { k: 'bin', op: '*', l: n, r: unary() }; // implicit multiplication
        } else return n;
      }
    }
    function unary(){
      if (peek() && peek().t === '-') { pos++; return { k: 'neg', a: unary() }; }
      if (peek() && peek().t === '+') { pos++; return unary(); }
      return power();
    }
    function power(){
      var base = primary();
      if (peek() && peek().t === '^') { pos++; return { k: 'bin', op: '^', l: base, r: unary() }; }
      return base;
    }
    function primary(){
      var p = toks[pos++];
      if (!p) throw new Error('unexpected end');
      if (p.t === 'num') return { k: 'num', v: p.v };
      if (p.t === 'var') return { k: 'var', v: p.v };
      if (p.t === 'func') {
        if (!peek() || peek().t !== '(') throw new Error(p.v + ' needs (');
        pos++; var arg = expr();
        if (!peek() || peek().t !== ')') throw new Error('missing )');
        pos++; return { k: 'call', name: p.v, a: arg };
      }
      if (p.t === '(') {
        var inner = expr();
        if (!peek() || peek().t !== ')') throw new Error('missing )');
        pos++; return inner;
      }
      throw new Error('unexpected ' + p.t);
    }
    var node = expr();
    if (pos !== toks.length) throw new Error('extra input');
    return node;
  }
  function bcEval(n, x, y){
    if (n.k === 'num') return n.v;
    if (n.k === 'var') return n.v === 'x' ? x : y;
    if (n.k === 'neg') return -bcEval(n.a, x, y);
    if (n.k === 'call') return BC_FUNCS[n.name](bcEval(n.a, x, y));
    var l = bcEval(n.l, x, y), r = bcEval(n.r, x, y);
    if (n.op === '+') return l + r;
    if (n.op === '-') return l - r;
    if (n.op === '*') return l * r;
    if (n.op === '/') return l / r;
    return Math.pow(l, r);
  }
  function bcHasVar(n, v){
    if (n.k === 'var') return n.v === v;
    if (n.k === 'num') return false;
    if (n.k === 'neg' || n.k === 'call') return bcHasVar(n.a, v);
    return bcHasVar(n.l, v) || bcHasVar(n.r, v);
  }
  function bcTopLevel(s, ch){
    var depth = 0, out = [];
    for (var i = 0; i < s.length; i++) {
      if (s[i] === '(') depth++;
      else if (s[i] === ')') depth--;
      else if (s[i] === ch && depth === 0) out.push(i);
    }
    return out;
  }
  /* Classify one typed line. Returns {kind, ...} or throws. */
  function bcClassify(raw){
    var s = raw.trim();
    if (!s) return { kind: 'empty' };
    if (s[0] === '(' && s[s.length - 1] === ')') {
      var commas = bcTopLevel(s.slice(1, -1), ',');
      if (commas.length === 1) {
        var inner = s.slice(1, -1), at = commas[0];
        var px = bcParse(inner.slice(0, at)), py = bcParse(inner.slice(at + 1));
        if (!bcHasVar(px, 'x') && !bcHasVar(px, 'y') && !bcHasVar(py, 'x') && !bcHasVar(py, 'y'))
          return { kind: 'point', x: bcEval(px, 0, 0), y: bcEval(py, 0, 0) };
      }
    }
    var eqs = bcTopLevel(s, '=');
    if (eqs.length > 1) throw new Error('one = only');
    if (eqs.length === 1) {
      var lhs = s.slice(0, eqs[0]).trim(), rhs = s.slice(eqs[0] + 1).trim();
      if (!lhs || !rhs) throw new Error('incomplete equation');
      if (/^y$/i.test(lhs) || /^f\s*\(\s*x\s*\)$/i.test(lhs)) return { kind: 'function', node: bcParse(rhs) };
      if (/^y$/i.test(rhs)) return { kind: 'function', node: bcParse(lhs) };
      if (/^x$/i.test(lhs)) {
        var xv = bcParse(rhs);
        if (!bcHasVar(xv, 'x') && !bcHasVar(xv, 'y')) return { kind: 'vertical', x: bcEval(xv, 0, 0) };
      }
      return { kind: 'implicit',
               node: { k: 'bin', op: '-', l: bcParse(lhs), r: bcParse(rhs) } };
    }
    var node = bcParse(s);
    if (bcHasVar(node, 'x') && !bcHasVar(node, 'y')) return { kind: 'function', node: node };
    if (bcHasVar(node, 'y')) return { kind: 'implicit', node: node };
    return { kind: 'value', node: node, value: bcEval(node, 0, 0) };
  }
  /* If an implicit curve is a straight line, return {m, b} for y = mx + b,
     or {vertical: x}; otherwise null. Lets intersections be computed for
     lines typed as x + y = 10 or 2x + 3y = 12. */
  function bcAsLine(node){
    var c = bcEval(node, 0, 0), a = bcEval(node, 1, 0) - c, b = bcEval(node, 0, 1) - c;
    if (!isFinite(a) || !isFinite(b) || !isFinite(c)) return null;
    var tol = 1e-6 * (1 + Math.abs(a) + Math.abs(b) + Math.abs(c));
    if (Math.abs(bcEval(node, 1, 1) - (a + b + c)) > tol) return null;
    if (Math.abs(bcEval(node, 2, -1) - (2 * a - b + c)) > tol) return null;
    if (Math.abs(b) > 1e-12) return { m: -a / b, b: -c / b };
    if (Math.abs(a) > 1e-12) return { vertical: -c / a };
    return null;
  }
  function bcFmt(v){
    if (!isFinite(v)) return 'undefined';
    if (Math.abs(v - Math.round(v)) < 1e-9) return String(Math.round(v));
    return String(parseFloat(v.toFixed(4)));
  }
  /* bc-parser-end */

  var BC_COLORS = ['#c74440', '#2d70b3', '#388c46', '#6042a6', '#e07b1f', '#0e6b6e', '#b3261e', '#5b6b7d'];
  var bcRows = [], bcReady = false, bcLastInput = null;
  var bcView = { cx: 0, cy: 0, scale: 0 }; // scale 0 = fit on first draw

  function bcInit(){
    if (bcReady) return;
    bcReady = true;
    bcAddRow('', 'y = 2x^2 - 3x + 1');
    bcAddRow('', 'x + y = 10');
    var tools = $('bc-tools');
    ['x', 'y', '^', 'sqrt(', 'abs(', '(', ')', '=', '/', 'pi'].forEach(function(sym){
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = sym === 'sqrt(' ? '√' : sym === 'pi' ? 'π' : sym;
      b.addEventListener('click', function(){ bcInsert(sym); });
      tools.appendChild(b);
    });
    var add = document.createElement('button');
    add.type = 'button'; add.textContent = '+ expression';
    add.addEventListener('click', function(){
      var row = bcAddRow('', '');
      if (row) row.input.focus();
    });
    tools.appendChild(add);
    $('bc-zoom-in').addEventListener('click', function(){ bcZoom(1.3); });
    $('bc-zoom-out').addEventListener('click', function(){ bcZoom(1 / 1.3); });
    $('bc-reset').addEventListener('click', function(){
      bcView.cx = 0; bcView.cy = 0; bcView.scale = 0; bcDraw();
    });
    bcBindCanvas();
    window.addEventListener('resize', function(){ if (builtinActive && calcOpen) bcDrawSoon(); });
  }
  function bcAddRow(value, placeholder){
    if (bcRows.length >= 8) return null;
    var wrap = document.createElement('div'); wrap.className = 'bc-row';
    var dot = document.createElement('span'); dot.className = 'bc-dot';
    var color = BC_COLORS[bcRows.length % BC_COLORS.length];
    dot.style.background = color;
    var input = document.createElement('input');
    input.type = 'text'; input.value = value || '';
    input.placeholder = placeholder || 'Type an equation';
    input.setAttribute('aria-label', 'Expression');
    input.autocomplete = 'off'; input.spellcheck = false;
    var val = document.createElement('span'); val.className = 'bc-val';
    var del = document.createElement('button');
    del.type = 'button'; del.className = 'bc-del'; del.textContent = '×';
    del.setAttribute('aria-label', 'Remove expression');
    var row = { wrap: wrap, input: input, val: val, color: color };
    input.addEventListener('input', function(){
      /* Desmos-like: typing in the last row opens a fresh row below. */
      if (bcRows[bcRows.length - 1] === row && input.value.trim()) bcAddRow('', '');
      bcDrawSoon();
    });
    input.addEventListener('focus', function(){ bcLastInput = input; });
    input.addEventListener('keydown', function(e){
      if (e.key === 'Enter') {
        e.preventDefault();
        var next = bcRows[bcRows.indexOf(row) + 1] || bcAddRow('', '');
        if (next) next.input.focus();
      }
    });
    del.addEventListener('click', function(){
      if (bcRows.length <= 1) { input.value = ''; bcDrawSoon(); return; }
      bcRows.splice(bcRows.indexOf(row), 1);
      wrap.remove();
      bcRows.forEach(function(r, i){
        r.color = BC_COLORS[i % BC_COLORS.length];
        r.wrap.querySelector('.bc-dot').style.background = r.color;
      });
      bcDrawSoon();
    });
    wrap.appendChild(dot); wrap.appendChild(input); wrap.appendChild(val); wrap.appendChild(del);
    $('bc-exprs').appendChild(wrap);
    bcRows.push(row);
    return row;
  }
  function bcInsert(sym){
    var input = bcLastInput || (bcRows[0] && bcRows[0].input);
    if (!input) return;
    var at = input.selectionStart == null ? input.value.length : input.selectionStart;
    input.value = input.value.slice(0, at) + sym + input.value.slice(at);
    input.focus();
    input.setSelectionRange(at + sym.length, at + sym.length);
    input.dispatchEvent(new Event('input'));
  }
  function bcClear(){
    if (!bcReady) return;
    bcRows.forEach(function(r){ r.input.value = ''; r.val.textContent = ''; });
    bcView.cx = 0; bcView.cy = 0; bcView.scale = 0;
    if (builtinActive) bcDrawSoon();
  }
  var bcDrawQueued = false;
  function bcDrawSoon(){
    if (bcDrawQueued) return;
    bcDrawQueued = true;
    requestAnimationFrame(function(){ bcDrawQueued = false; bcDraw(); });
  }
  function bcZoom(factor, px, py){
    var canvas = $('bc-canvas'), w = canvas.clientWidth, h = canvas.clientHeight;
    if (!bcView.scale) bcView.scale = Math.min(w, h) / 22;
    px = px == null ? w / 2 : px; py = py == null ? h / 2 : py;
    var wx = bcView.cx + (px - w / 2) / bcView.scale;
    var wy = bcView.cy - (py - h / 2) / bcView.scale;
    bcView.scale = Math.max(2, Math.min(4000, bcView.scale * factor));
    bcView.cx = wx - (px - w / 2) / bcView.scale;
    bcView.cy = wy + (py - h / 2) / bcView.scale;
    bcDrawSoon();
  }
  function bcBindCanvas(){
    var canvas = $('bc-canvas'), pointers = {}, pinchDist = 0;
    canvas.addEventListener('pointerdown', function(e){
      pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      canvas.setPointerCapture(e.pointerId);
      var ids = Object.keys(pointers);
      if (ids.length === 2) {
        var a = pointers[ids[0]], b = pointers[ids[1]];
        pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
      }
    });
    canvas.addEventListener('pointermove', function(e){
      var prev = pointers[e.pointerId];
      if (!prev) return;
      var ids = Object.keys(pointers);
      pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (ids.length === 2) {
        var a = pointers[ids[0]], b = pointers[ids[1]];
        var d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinchDist > 0 && d > 0) {
          var rect = canvas.getBoundingClientRect();
          bcZoom(d / pinchDist, (a.x + b.x) / 2 - rect.left, (a.y + b.y) / 2 - rect.top);
        }
        pinchDist = d;
      } else if (bcView.scale) {
        bcView.cx -= (e.clientX - prev.x) / bcView.scale;
        bcView.cy += (e.clientY - prev.y) / bcView.scale;
        bcDrawSoon();
      }
    });
    function up(e){ delete pointers[e.pointerId]; pinchDist = 0; }
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('wheel', function(e){
      e.preventDefault();
      var rect = canvas.getBoundingClientRect();
      bcZoom(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX - rect.left, e.clientY - rect.top);
    }, { passive: false });
  }
  function bcCurves(){
    var curves = [];
    bcRows.forEach(function(row){
      var parsed;
      try { parsed = bcClassify(row.input.value); }
      catch (err) { row.val.textContent = row.input.value.trim() ? 'check expression' : ''; return; }
      if (parsed.kind === 'empty') { row.val.textContent = ''; return; }
      if (parsed.kind === 'value') { row.val.textContent = '= ' + bcFmt(parsed.value); return; }
      row.val.textContent = '';
      var curve = { color: row.color, kind: parsed.kind, node: parsed.node || null,
                    fn: null, vertical: null, px: parsed.x, py: parsed.y };
      if (parsed.kind === 'function') {
        curve.fn = function(x){ return bcEval(parsed.node, x, 0); };
      } else if (parsed.kind === 'vertical') {
        curve.vertical = parsed.x;
      } else if (parsed.kind === 'implicit') {
        var line = bcAsLine(parsed.node);
        if (line && line.m != null) curve.fn = function(x){ return line.m * x + line.b; };
        else if (line) curve.vertical = line.vertical;
      }
      curves.push(curve);
    });
    return curves;
  }
  function bcBisect(f, a, b){
    var fa = f(a);
    for (var i = 0; i < 60; i++) {
      var mid = (a + b) / 2, fm = f(mid);
      if (!isFinite(fm)) break;
      if ((fa < 0) === (fm < 0)) { a = mid; fa = fm; } else b = mid;
    }
    return (a + b) / 2;
  }
  function bcSpecialPoints(curves, xmin, xmax){
    var out = [], seen = {};
    function add(label, x, y){
      if (!isFinite(x) || !isFinite(y)) return;
      var key = label + '|' + x.toFixed(3) + '|' + y.toFixed(3);
      if (seen[key]) return;
      seen[key] = true;
      out.push({ label: label, x: x, y: y });
    }
    var fns = curves.filter(function(c){ return c.fn; });
    var N = 500, xs = [], i, j;
    for (i = 0; i <= N; i++) xs.push(xmin + (xmax - xmin) * i / N);
    fns.forEach(function(c){
      var vs = xs.map(c.fn);
      for (i = 0; i < N; i++) {
        if (vs[i] === 0) add('x-intercept', xs[i], 0);
        if (isFinite(vs[i]) && isFinite(vs[i + 1]) && vs[i] !== 0 &&
            (vs[i] < 0) !== (vs[i + 1] < 0) && Math.abs(vs[i + 1] - vs[i]) < 1e4) {
          var root = bcBisect(c.fn, xs[i], xs[i + 1]);
          if (Math.abs(c.fn(root)) < 1e-4 * (1 + Math.abs(vs[i]))) add('x-intercept', root, 0);
        }
      }
      for (i = 1; i < N; i++) {
        if (!isFinite(vs[i - 1]) || !isFinite(vs[i]) || !isFinite(vs[i + 1])) continue;
        var d1 = vs[i] - vs[i - 1], d2 = vs[i + 1] - vs[i];
        if (d1 === 0 || d2 === 0 || (d1 < 0) === (d2 < 0)) continue;
        var lo = xs[i - 1], hi = xs[i + 1], isMin = d1 < 0;
        for (j = 0; j < 50; j++) {
          var m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3;
          if ((c.fn(m1) < c.fn(m2)) === isMin) hi = m2; else lo = m1;
        }
        var vx = (lo + hi) / 2;
        add('turning point', vx, c.fn(vx));
      }
    });
    for (i = 0; i < fns.length; i++) {
      for (j = i + 1; j < fns.length; j++) {
        (function(f, g){
          var diff = function(x){ return f(x) - g(x); };
          var prevX = xs[0], prevV = diff(prevX);
          if (prevV === 0) add('intersection', prevX, f(prevX));
          for (var k = 1; k <= N; k++) {
            var v = diff(xs[k]);
            if (v === 0) add('intersection', xs[k], f(xs[k]));
            if (isFinite(prevV) && isFinite(v) && prevV !== 0 &&
                (prevV < 0) !== (v < 0) && Math.abs(v - prevV) < 1e4) {
              var x = bcBisect(diff, prevX, xs[k]);
              if (Math.abs(diff(x)) < 1e-4 * (1 + Math.abs(prevV))) add('intersection', x, f(x));
            }
            prevX = xs[k]; prevV = v;
          }
        })(fns[i].fn, fns[j].fn);
      }
    }
    curves.forEach(function(c){
      if (c.vertical != null) fns.forEach(function(f){
        add('intersection', c.vertical, f.fn(c.vertical));
      });
      if (c.kind === 'point') add('point', c.px, c.py);
    });
    return out.slice(0, 12);
  }
  function bcDraw(){
    if (!builtinActive) return;
    var canvas = $('bc-canvas');
    var w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    var dpr = window.devicePixelRatio || 1;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    }
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var css = getComputedStyle(document.documentElement);
    var colLine = css.getPropertyValue('--line').trim() || '#d7dee6';
    var colMuted = css.getPropertyValue('--muted').trim() || '#5b6b7d';
    var colBg = css.getPropertyValue('--surface').trim() || '#ffffff';
    if (!bcView.scale) bcView.scale = Math.min(w, h) / 22;
    var scale = bcView.scale;
    function X(wx){ return w / 2 + (wx - bcView.cx) * scale; }
    function Y(wy){ return h / 2 - (wy - bcView.cy) * scale; }
    var xmin = bcView.cx - w / 2 / scale, xmax = bcView.cx + w / 2 / scale;
    var ymin = bcView.cy - h / 2 / scale, ymax = bcView.cy + h / 2 / scale;
    ctx.fillStyle = colBg; ctx.fillRect(0, 0, w, h);
    var rawStep = 60 / scale, pow = Math.pow(10, Math.floor(Math.log10(rawStep)));
    var step = pow * ([1, 2, 5, 10].filter(function(m){ return m * pow >= rawStep; })[0] || 10);
    ctx.font = '11px ' + (css.getPropertyValue('--sans').trim() || 'sans-serif');
    ctx.lineWidth = 1;
    var gx, gy;
    for (gx = Math.ceil(xmin / step) * step; gx <= xmax; gx += step) {
      ctx.strokeStyle = colLine;
      ctx.beginPath(); ctx.moveTo(X(gx), 0); ctx.lineTo(X(gx), h); ctx.stroke();
      if (Math.abs(gx) > step / 2) {
        ctx.fillStyle = colMuted;
        ctx.fillText(bcFmt(gx), X(gx) + 3, Math.min(h - 4, Math.max(12, Y(0) + 14)));
      }
    }
    for (gy = Math.ceil(ymin / step) * step; gy <= ymax; gy += step) {
      ctx.strokeStyle = colLine;
      ctx.beginPath(); ctx.moveTo(0, Y(gy)); ctx.lineTo(w, Y(gy)); ctx.stroke();
      if (Math.abs(gy) > step / 2) {
        ctx.fillStyle = colMuted;
        ctx.fillText(bcFmt(gy), Math.min(w - 28, Math.max(4, X(0) + 5)), Y(gy) - 3);
      }
    }
    ctx.strokeStyle = colMuted; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(X(0), 0); ctx.lineTo(X(0), h); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, Y(0)); ctx.lineTo(w, Y(0)); ctx.stroke();

    var curves = bcCurves();
    curves.forEach(function(c){
      ctx.strokeStyle = c.color; ctx.fillStyle = c.color; ctx.lineWidth = 2.5;
      if (c.kind === 'point') {
        ctx.beginPath(); ctx.arc(X(c.px), Y(c.py), 5, 0, 2 * Math.PI); ctx.fill();
      } else if (c.vertical != null) {
        ctx.beginPath(); ctx.moveTo(X(c.vertical), 0); ctx.lineTo(X(c.vertical), h); ctx.stroke();
      } else if (c.kind === 'function') {
        ctx.beginPath();
        var pen = false, prevY = null;
        for (var px = 0; px <= w; px += 2) {
          var wx = xmin + px / scale, wy = c.fn(wx);
          if (!isFinite(wy) || wy < ymin - (ymax - ymin) || wy > ymax + (ymax - ymin) ||
              (prevY != null && Math.abs(wy - prevY) > (ymax - ymin) * 1.5)) { pen = false; prevY = null; continue; }
          if (pen) ctx.lineTo(px, Y(wy)); else ctx.moveTo(px, Y(wy));
          pen = true; prevY = wy;
        }
        ctx.stroke();
      } else if (c.kind === 'implicit') {
        /* Marching squares over the visible window. */
        var cell = 6, nx = Math.ceil(w / cell), ny = Math.ceil(h / cell), grid = [], ix, iy;
        for (iy = 0; iy <= ny; iy++) {
          grid.push([]);
          for (ix = 0; ix <= nx; ix++)
            grid[iy].push(bcEval(c.node, xmin + ix * cell / scale, ymax - iy * cell / scale));
        }
        ctx.beginPath();
        for (iy = 0; iy < ny; iy++) for (ix = 0; ix < nx; ix++) {
          var corners = [
            { v: grid[iy][ix], x: ix * cell, y: iy * cell },
            { v: grid[iy][ix + 1], x: (ix + 1) * cell, y: iy * cell },
            { v: grid[iy + 1][ix + 1], x: (ix + 1) * cell, y: (iy + 1) * cell },
            { v: grid[iy + 1][ix], x: ix * cell, y: (iy + 1) * cell }
          ];
          var pts = [];
          for (var e = 0; e < 4; e++) {
            var A = corners[e], B = corners[(e + 1) % 4];
            if (!isFinite(A.v) || !isFinite(B.v) || (A.v < 0) === (B.v < 0)) continue;
            var t = A.v / (A.v - B.v);
            pts.push({ x: A.x + (B.x - A.x) * t, y: A.y + (B.y - A.y) * t });
          }
          if (pts.length === 2) { ctx.moveTo(pts[0].x, pts[0].y); ctx.lineTo(pts[1].x, pts[1].y); }
          else if (pts.length === 4) {
            ctx.moveTo(pts[0].x, pts[0].y); ctx.lineTo(pts[1].x, pts[1].y);
            ctx.moveTo(pts[2].x, pts[2].y); ctx.lineTo(pts[3].x, pts[3].y);
          }
        }
        ctx.stroke();
      }
    });

    var specials = bcSpecialPoints(curves, xmin, xmax);
    specials.forEach(function(p){
      if (p.x < xmin || p.x > xmax || p.y < ymin || p.y > ymax) return;
      ctx.fillStyle = colBg; ctx.strokeStyle = colMuted; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), 5, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
      ctx.fillStyle = colMuted;
      ctx.fillText('(' + bcFmt(p.x) + ', ' + bcFmt(p.y) + ')', X(p.x) + 8, Y(p.y) - 8);
    });
    var readout = $('bc-readout');
    if (specials.length) {
      readout.innerHTML = specials.map(function(p){
        return p.label + ': <b>(' + bcFmt(p.x) + ', ' + bcFmt(p.y) + ')</b>';
      }).join(' &nbsp;·&nbsp; ');
    } else {
      readout.textContent = curves.length
        ? 'Drag to pan. Intersections, x-intercepts, and turning points in view will be listed here.'
        : 'Type an equation above. Intersections, x-intercepts, and turning points will be listed here.';
    }
  }

  /* ---------- wiring ---------- */
  document.addEventListener('click', function(e){
    if (e.target.closest && e.target.closest('[data-calc-toggle]')) setCalcOpen(!calcOpen);
  });
  $('btn-calc-close').addEventListener('click', function(){ setCalcOpen(false); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && calcOpen) setCalcOpen(false); });

  window.Calculator = {
    setOpen: setCalcOpen,
    isOpen: function(){ return calcOpen; },
    clear: function(){ if (desmosCalc) desmosCalc.setBlank(); bcClear(); },
    preload: loadDesmos   // fetch Desmos early so the first open is quick
  };
})();
