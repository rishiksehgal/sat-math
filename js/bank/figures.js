/* Figures drawn as SVG (or an HTML table) so they stay sharp and follow the theme. */
(function (root) {
  'use strict';
  function f(n) { return +n.toFixed(2); }
  function svg(w, h, body, label) { return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" role="img" aria-label="' + label + '" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + body + '</svg>'; }
  function txt(x, y, s, o) { o = o || {}; return '<text x="' + f(x) + '" y="' + f(y) + '" fill="currentColor" stroke="none" font-size="' + (o.size || 14) + '" text-anchor="' + (o.anchor || 'middle') + '"' + (o.it ? ' font-style="italic"' : '') + (o.rot ? ' transform="rotate(-90 ' + f(x) + ' ' + f(y) + ')"' : '') + '>' + s + '</text>'; }
  function ln(a, b, o) { return '<path d="M' + f(a[0]) + ' ' + f(a[1]) + 'L' + f(b[0]) + ' ' + f(b[1]) + '"' + (o || '') + '/>'; }
  function poly(ps, o) { return '<path d="M' + ps.map(function (p) { return f(p[0]) + ' ' + f(p[1]); }).join('L') + 'Z"' + (o || '') + '/>'; }
  function sup(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  /* Coordinate plane. o: {x:[min,max,step], y:[min,max,step], fns:[f], pts:[[x,y]], xl, yl, label, small} */
  function plane(o) {
    var W = 340, H = o.h || 300, L = o.yl ? 62 : 34, B = o.xl ? 46 : 28, T = 18, R = 20;
    var x0 = o.x[0], x1 = o.x[1], y0 = o.y[0], y1 = o.y[1], s = '', v;
    function X(x) { return L + (x - x0) / (x1 - x0) * (W - L - R); }
    function Y(y) { return H - B - (y - y0) / (y1 - y0) * (H - T - B); }
    var ax = Math.max(x0, Math.min(0, x1)), ay = Math.max(y0, Math.min(0, y1)), dec = function (n) { return sup(+n.toFixed(4)); };
    for (v = x0; v <= x1 + 1e-9; v += o.x[2]) s += ln([X(v), Y(y0)], [X(v), Y(y1)], ' stroke-width=".8" opacity=".28"') + (Math.abs(v) > 1e-9 || x0 > 0 || ay === y0 && x0 === 0 && y0 !== 0 ? txt(X(v), Y(ay) + 16, dec(v), { size: 12 }) : '');
    for (v = y0; v <= y1 + 1e-9; v += o.y[2]) s += ln([X(x0), Y(v)], [X(x1), Y(v)], ' stroke-width=".8" opacity=".28"') + (Math.abs(v) > 1e-9 || y0 > 0 ? txt(X(ax) - 6, Y(v) + 4, dec(v), { size: 12, anchor: 'end' }) : '');
    s += ln([X(x0), Y(ay)], [X(x1) + 8, Y(ay)]) + ln([X(ax), Y(y0)], [X(ax), Y(y1) - 8]);
    if (!o.xl) s += txt(X(x1) + 14, Y(ay) + 4, 'x', { it: 1 }) + txt(X(ax) + 10, Y(y1) - 6, 'y', { it: 1 });
    if (x0 <= 0 && y0 <= 0) s += txt(X(ax) - 8, Y(ay) + 15, 'O', { it: 1, size: 13 });
    if (o.xl) s += txt((L + W - R) / 2, H - 8, o.xl, { size: 13 });
    if (o.yl) s += txt(15, (T + H - B) / 2, o.yl, { size: 13, rot: 1 });
    (o.fns || []).forEach(function (fn) {
      var d = '', pen = false, N = 240;
      for (var i = 0; i <= N; i++) {
        var x = x0 + (x1 - x0) * i / N, y = fn(x), inside = isFinite(y) && y <= y1 + 1e-9 && y >= y0 - 1e-9;
        if (inside) { d += (pen ? 'L' : 'M') + f(X(x)) + ' ' + f(Y(y)); pen = true; } else pen = false;
      }
      s += '<path d="' + d + '" stroke-width="2.4"/>';
    });
    (o.pts || []).forEach(function (p) { s += '<circle cx="' + f(X(p[0])) + '" cy="' + f(Y(p[1])) + '" r="3.8" fill="currentColor" stroke="none"/>'; });
    return svg(W, H, s, o.label || 'Graph in the xy-plane');
  }

  function table(rows, o) {
    o = o || {};
    return '<table>' + rows.map(function (r, i) { return '<tr>' + r.map(function (c, j) { var h = (i === 0 && !o.noHead) || (o.side && j === 0); return h ? '<th scope="' + (i === 0 ? 'col' : 'row') + '">' + c + '</th>' : '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>';
  }

  /* counts: {value: how many}. */
  function dots(counts, label) {
    var ks = Object.keys(counts).map(Number).sort(function (a, b) { return a - b; }), lo = ks[0], hi = ks[ks.length - 1], top = Math.max.apply(0, ks.map(function (k) { return counts[k]; }));
    var gap = Math.min(44, 300 / (hi - lo + 1)), W = (hi - lo + 1) * gap + 40, H = top * 16 + 62, s = ln([14, H - 44], [W - 14, H - 44]);
    for (var v = lo; v <= hi; v++) {
      var x = 20 + gap * (v - lo + .5); s += ln([x, H - 47], [x, H - 41]) + txt(x, H - 25, v, { size: 13 });
      for (var i = 0; i < (counts[v] || 0); i++) s += '<circle cx="' + f(x) + '" cy="' + (H - 55 - i * 16) + '" r="5" fill="currentColor" stroke="none"/>';
    }
    return svg(Math.max(W, 220), H, '<g transform="translate(' + f((Math.max(W, 220) - W) / 2) + ' 0)">' + s + txt(W / 2, H - 5, label, { size: 13 }) + '</g>', 'Dot plot of ' + label);
  }
  /* bars([[label, height]...], {yl, xl, step}) */
  function bars(data, o) {
    var top = Math.ceil(Math.max.apply(0, data.map(function (d) { return d[1]; })) / o.step) * o.step, W = 340, H = 250, L = 56, B = 48, T = 12, bw = (W - L - 14) / data.length, s = '';
    function Y(v) { return H - B - v / top * (H - B - T); }
    for (var v = 0; v <= top; v += o.step) s += ln([L, Y(v)], [W - 14, Y(v)], ' stroke-width=".8" opacity=".28"') + txt(L - 7, Y(v) + 4, sup(v), { size: 12, anchor: 'end' });
    data.forEach(function (d, i) { s += '<rect x="' + f(L + bw * i + bw * .16) + '" y="' + f(Y(d[1])) + '" width="' + f(bw * .68) + '" height="' + f(H - B - Y(d[1])) + '" fill="currentColor" fill-opacity=".22"/>' + txt(L + bw * (i + .5), H - B + 17, d[0], { size: 12 }); });
    s += ln([L, T], [L, H - B]) + ln([L, H - B], [W - 14, H - B]) + txt((L + W) / 2, H - 8, o.xl, { size: 13 }) + txt(14, (H - B) / 2, o.yl, { size: 13, rot: 1 });
    return svg(W, H, s, 'Bar graph of ' + o.yl + ' by ' + o.xl);
  }

  /* Triangle or polygon with vertex, side and angle labels.
     o: {p:[[x,y]..], v:['A'..], s:{0:'12'} side i joins p[i],p[i+1]; ang:{0:'x°'}; right:i; extra} */
  function shape(o) {
    var ps = o.p, n = ps.length, cx = 0, cy = 0, s = poly(ps);
    ps.forEach(function (p) { cx += p[0] / n; cy += p[1] / n; });
    function away(x, y, d) { var a = x - cx, b = y - cy, m = Math.hypot(a, b) || 1; return [x + a / m * d, y + b / m * d]; }
    (o.v || []).forEach(function (t, i) { var q = away(ps[i][0], ps[i][1], 15); s += txt(q[0], q[1] + 5, t, { it: 1, size: 15 }); });
    Object.keys(o.s || {}).forEach(function (i) {
      var a = ps[+i], b = ps[(+i + 1) % n], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, nx = b[1] - a[1], ny = a[0] - b[0], m = Math.hypot(nx, ny);
      if ((mx - cx) * nx + (my - cy) * ny < 0) { nx = -nx; ny = -ny; }
      var t = String(o.s[i]), d = 12 + Math.abs(nx / m) * t.length * 3.4;
      s += txt(mx + nx / m * d, my + ny / m * d + 5, t);
    });
    Object.keys(o.ang || {}).forEach(function (i) {
      var p = ps[+i], a = ps[(+i + 1) % n], b = ps[(+i + n - 1) % n], u = [a[0] - p[0], a[1] - p[1]], w = [b[0] - p[0], b[1] - p[1]], mu = Math.hypot(u[0], u[1]), mw = Math.hypot(w[0], w[1]);
      var bx = u[0] / mu + w[0] / mw, by = u[1] / mu + w[1] / mw, m = Math.hypot(bx, by) || 1, half = Math.acos(Math.min(1, Math.max(-1, m / 2))), d = Math.min(52, Math.max(26, 15 / Math.max(.2, Math.sin(half))));
      s += txt(p[0] + bx / m * d, p[1] + by / m * d + 5, o.ang[i], { size: 13 });
    });
    if (o.right !== undefined) {
      var c = ps[o.right], e = ps[(o.right + 1) % n], g = ps[(o.right + n - 1) % n], k = 13, me = Math.hypot(e[0] - c[0], e[1] - c[1]), mg = Math.hypot(g[0] - c[0], g[1] - c[1]);
      var a1 = [c[0] + (e[0] - c[0]) / me * k, c[1] + (e[1] - c[1]) / me * k], b1 = [c[0] + (g[0] - c[0]) / mg * k, c[1] + (g[1] - c[1]) / mg * k];
      s += '<path d="M' + a1.map(f).join(' ') + 'L' + f(a1[0] + b1[0] - c[0]) + ' ' + f(a1[1] + b1[1] - c[1]) + 'L' + b1.map(f).join(' ') + '" stroke-width="1.2"/>';
    }
    return svg(o.w || 320, o.h || 220, s + (o.extra || ''), o.label || 'Triangle') + (o.note === false ? '' : '<figcaption>Note: Figure not drawn to scale.</figcaption>');
  }
  /* Two parallel lines cut by a transversal. a: label at an upper angle, b: label at a lower one.
     spots: 'tl','tr','bl','br' around each crossing. */
  function parallels(a, aSpot, b, bSpot) {
    var P = [190, 62], Q = [130, 152], s = ln([30, 62], [300, 62]) + ln([30, 152], [300, 152]) + ln([215, 24], [104, 191]) + txt(314, 66, 'm', { it: 1 }) + txt(314, 156, 'n', { it: 1 }) + txt(224, 20, 't', { it: 1 });
    var d = { tl: [-20, -9], tr: [32, -9], bl: [-34, 20], br: [16, 20] };
    s += txt(P[0] + d[aSpot][0], P[1] + d[aSpot][1], a, { size: 13 }) + txt(Q[0] + d[bSpot][0], Q[1] + d[bSpot][1], b, { size: 13 });
    return svg(330, 205, s, 'Lines m and n cut by line t') + '<figcaption>Note: Figure not drawn to scale.</figcaption>';
  }
  /* Circle with center O and two radii; deg is the central angle. */
  function circle(o) {
    var c = [120, 112], R = 84, a = (o.start || 20) * Math.PI / 180, b = a + o.deg * Math.PI / 180, A = [c[0] + R * Math.cos(a), c[1] - R * Math.sin(a)], B = [c[0] + R * Math.cos(b), c[1] - R * Math.sin(b)], m = (a + b) / 2;
    var s = '<circle cx="120" cy="112" r="84"/><circle cx="120" cy="112" r="2.6" fill="currentColor"/>' + ln(c, A) + ln(c, B) + txt(c[0] - 12 * Math.cos(m), c[1] + 14 * Math.sin(m) + 5, 'O', { it: 1 });
    s += txt(A[0] + 14 * Math.cos(a), A[1] - 14 * Math.sin(a) + 5, 'A', { it: 1 }) + txt(B[0] + 14 * Math.cos(b), B[1] - 14 * Math.sin(b) + 5, 'B', { it: 1 });
    if (o.ang) s += txt(c[0] + 32 * Math.cos(m), c[1] - 28 * Math.sin(m) + 5, o.ang, { size: 13 });
    return svg(240, 224, s, 'Circle with center O and radii OA and OB') + '<figcaption>Note: Figure not drawn to scale.</figcaption>';
  }
  root.Fig = { plane: plane, table: table, dots: dots, bars: bars, shape: shape, parallels: parallels, circle: circle, ln: ln, txt: txt, svg: svg };
})(typeof window !== 'undefined' ? window : globalThis);
