/* Geometry and Trigonometry: original questions. See core.js for the format. */
(function (root) {
  'use strict';
  var B = root.Bank, Fig = root.Fig, h = B.h, add = B.add, frac = h.frac, num = h.num, lin = h.lin, sum = h.sum, off = h.off, rad = h.rad;
  var m = function (s) { return '$' + s + '$'; }, pi = function (n) { return m((n === 1 ? '' : num(n)) + '\\pi'); };
  var sg = function (n) { return n < 0 ? '- ' + num(-n) : '+ ' + num(n); };
  var TRI = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]];
  function right(o) { return Fig.shape(Object.assign({ p: [[60, 170], [250, 170], [60, 50]], v: ['C', 'B', 'A'], right: 0, label: 'Right triangle ABC' }, o)); }

  /* ===== Area and volume ===== */
  add('area', 1, 'rect', function (r) {
    var w = r.i(4, 15), l = w + r.i(3, 14), k = r.of(['garden', 'rug', 'poster', 'window']);
    return { q: `A rectangular ${k} has a length of $${l}$ feet and a width of $${w}$ feet. What is the area, in square feet, of the ${k}?`, c: l * w, ok: true, w: [[2 * (l + w), 'This is the perimeter.'], [l + w, 'This adds the sides.'], [l * l, 'This is the area of a square with the longer side.']], ex: `Area is length times width: $${l} \\cdot ${w} = ${l * w}$.` };
  });
  add('area', 1, 'box', function (r) {
    var a = r.i(3, 12), b = r.i(3, 12), c = r.i(3, 14), v = a * b * c;
    return { q: `A right rectangular prism has a length of $${a}$ centimeters, a width of $${b}$ centimeters and a volume of $${num(v)}$ cubic centimeters. What is the height, in centimeters, of the prism?`, a: c, ok: v / a / b === c, ex: `$V = \\ell w h$, so $${num(v)} = ${a * b}h$ and $h = ${c}$.` };
  });
  add('area', 1, 'tri', function (r) {
    var b = r.i(3, 14) * 2, H = r.i(5, 19), A = b * H / 2;
    return { fig: Fig.shape({ p: [[50, 170], [270, 170], [120, 50]], s: { 0: String(b) }, extra: Fig.ln([120, 50], [120, 170], ' stroke-dasharray="5 5"') + Fig.txt(135, 120, H, { anchor: 'start' }) + '<path d="M120 158h12v12" stroke-width="1.2"/>', label: 'Triangle with base and height' }), q: `What is the area, in square units, of the triangle shown?`, a: A, ok: A * 2 === b * H, ex: `$A = \\frac12 bh = \\frac12(${b})(${H}) = ${A}$.` };
  });
  add('area', 2, 'cyl', function (r) {
    var R = r.i(2, 9), H = r.i(4, 15), cone = r.coin() && R * R * H % 3 === 0, V = R * R * H / (cone ? 3 : 1);
    return { q: `A right circular ${cone ? 'cone' : 'cylinder'} has a base diameter of $${2 * R}$ inches and a height of $${H}$ inches. What is the volume, in cubic inches, of the ${cone ? 'cone' : 'cylinder'}?`, c: pi(V), ok: true, w: [[pi(V * 4), 'This uses the diameter as the radius.'], [pi(cone ? V * 3 : 2 * R * H), cone ? 'This is the volume of a cylinder. A cone is one third of that.' : 'This is the area of the side of the cylinder.'], [pi(R * H), 'The radius must be squared.']], ex: `The radius is $${R}$. $V = ${cone ? '\\frac13' : ''}\\pi r^2 h = ${cone ? '\\frac13' : ''}\\pi(${R})^2(${H}) = ${num(V)}\\pi$.` };
  });
  add('area', 2, 'scale', function (r) {
    var k = r.i(3, 9), A = r.i(4, 30), w = r.of(['square', 'rectangle', 'triangle', 'hexagon']);
    return { q: `The length of each side of ${w === 'hexagon' ? 'a regular hexagon' : 'a ' + w} is multiplied by $${k}$ to make a larger ${w}. The area of the original ${w} is $${A}$ square meters. What is the area, in square meters, of the larger ${w}?`, a: A * k * k, ok: true, ex: `When every length is multiplied by $${k}$, area is multiplied by $${k}^2 = ${k * k}$. So the area is $${k * k} \\cdot ${A} = ${num(A * k * k)}$.` };
  });
  add('area', 2, 'surface', function (r) {
    var s = r.i(3, 12), V = s * s * s;
    return { q: `A cube has a volume of $${num(V)}$ cubic inches. What is the surface area, in square inches, of the cube?`, c: 6 * s * s, ok: s !== 6 || null, w: [[s * s, 'This is the area of one face.'], [4 * s * s, 'This leaves out the top and bottom faces.'], [12 * s, 'This is the total length of the edges.']], ex: `$s^3 = ${num(V)}$, so each edge is $${s}$. The cube has $6$ faces: $6(${s})^2 = ${6 * s * s}$.` };
  }, { max: 6 });
  add('area', 3, 'ratio', function (r) {
    var a = r.i(2, 5), b = a + r.i(1, 4), t = r.i(2, 9); if (h.gcd(a, b) > 1) return null;
    return { q: `Two solid spheres are made of the same material. The surface area of the larger sphere is $\\frac{${b * b}}{${a * a}}$ times the surface area of the smaller sphere. The smaller sphere has a volume of $${num(a * a * a * t)}$ cubic centimeters. What is the volume, in cubic centimeters, of the larger sphere?`, c: b * b * b * t, ok: true, w: [[frac(a * t * b * b, 1), 'This multiplies the volume by the surface area ratio.'], [a * a * b * t, 'This multiplies the volume by the radius ratio.'], [b * b * b, 'This leaves out the actual volume.']], ex: `Surface area scales by the square of the radius ratio, so the radius ratio is $\\frac{${b}}{${a}}$. Volume scales by the cube: $\\frac{${b * b * b}}{${a * a * a}} \\cdot ${num(a * a * a * t)} = ${num(b * b * b * t)}$.` };
  });
  add('area', 3, 'equil', function (r) {
    var s = r.i(2, 10) * 2, k = s * s / 4, c = r.coin();
    return { q: c ? `An equilateral triangle has an area of $${k === 1 ? '' : k}\\sqrt{3}$ square inches. What is the perimeter, in inches, of the triangle?` : `A regular hexagon has sides of length $${s}$ centimeters. The area of the hexagon is $k\\sqrt{3}$ square centimeters. What is the value of $k$?`, a: c ? 3 * s : 6 * k, ok: Math.abs(s * s * Math.sqrt(3) / 4 - k * Math.sqrt(3)) < 1e-9,
      ex: c ? `The area of an equilateral triangle is $\\frac{\\sqrt3}{4}s^2$. So $\\frac{s^2}{4} = ${k}$, $s = ${s}$ and the perimeter is $${3 * s}$.` : `A regular hexagon is $6$ equilateral triangles with side $${s}$. Each has area $\\frac{\\sqrt3}{4}(${s})^2 = ${k}\\sqrt3$. The total is $${6 * k}\\sqrt3$.` };
  });
  add('area', 3, 'path', function (r) {
    var w = r.i(8, 20), l = w + r.i(4, 15), x = r.i(1, 5), A = (w + 2 * x) * (l + 2 * x) - w * l;
    return { q: `A rectangular pool is $${l}$ feet long and $${w}$ feet wide. A path of uniform width surrounds the pool. The area of the path is $${num(A)}$ square feet. What is the width, in feet, of the path?`, a: x, ok: 4 * x * x + 2 * (w + l) * x === A, ex: `With path width $x$: $(${l} + 2x)(${w} + 2x) - ${l * w} = ${num(A)}$. This is $4x^2 + ${2 * (w + l)}x - ${num(A)} = 0$, and the positive solution is $x = ${x}$.`, d: [`(${l}+2x)(${w}+2x)-${l * w}=${A}`] };
  });

  /* ===== Lines, angles, triangles ===== */
  add('ang', 1, 'parallel', function (r) {
    var a = r.i(48, 76), same = r.coin();
    return { fig: Fig.parallels(a + '°', 'tr', 'x°', same ? 'tr' : 'tl').replace('32', '32'), q: `In the figure, line $m$ is parallel to line $n$, and line $t$ intersects both lines. What is the value of $x$?`, c: same ? a : 180 - a, ok: true, w: [[same ? 180 - a : a, same ? 'These angles are in matching positions, so they are equal, not supplementary.' : 'These angles are supplementary, not equal.'], [90 - a, 'There is no right angle in the figure.'], [2 * a, 'Parallel lines do not double an angle.']], ex: same ? `The two angles are corresponding angles, so they are equal: $x = ${a}$.` : `The angle at line $n$ that matches the $${a}°$ angle is next to $x°$ on a straight line. So $x = 180 - ${a} = ${180 - a}$.` };
  });
  add('ang', 1, 'sum', function (r) {
    var a = r.i(25, 85), b = r.i(25, 85), c = 180 - a - b; if (c < 20 || c === a || c === b) return null;
    return { q: `In triangle $PQR$, the measure of angle $P$ is $${a}°$ and the measure of angle $Q$ is $${b}°$. What is the measure, in degrees, of angle $R$?`, a: c, ok: a + b + c === 180, ex: `The angles of a triangle add to $180°$: $180 - ${a} - ${b} = ${c}$.` };
  });
  add('ang', 1, 'linear', function (r) {
    var k = r.i(2, 5), x = r.i(12, 32), a = k * x, b = 180 - a; if (b < 20) return null;
    return { q: `Two angles form a straight line. One angle measures $${b}°$ and the other measures $${k}x°$. What is the value of $x$?`, c: x, ok: k * x + b === 180, w: [[a, `This is the measure of the angle, $${k}x$.`], [frac(b, k), 'This sets the two angles equal.'], [frac(90 + a - 90 + 180, k), 'This adds instead of subtracting.']], ex: `$${k}x + ${b} = 180$, so $${k}x = ${a}$ and $x = ${x}$.` };
  });
  add('ang', 2, 'similar', function (r) {
    var a = r.i(4, 9), b = r.i(5, 12), k = r.of([1.5, 2, 2.5, 3, 4]); if (a === b || !Number.isInteger(a * k) || !Number.isInteger(b * k)) return null;
    return { q: `Triangle $ABC$ is similar to triangle $DEF$, where $A$, $B$ and $C$ correspond to $D$, $E$ and $F$. $AB = ${a}$, $BC = ${b}$ and $DE = ${a * k}$. What is the length of $\\overline{EF}$?`, c: b * k, ok: b * k / b === a * k / a, w: [[b + a * k - a, 'Similar triangles keep ratios, not differences.'], [frac(a * a * k, b), 'This matches the wrong sides.'], [b, 'This is the length of $\\overline{BC}$.']], ex: `The scale factor is $\\frac{DE}{AB} = \\frac{${a * k}}{${a}} = ${num(k)}$. So $EF = ${num(k)}(${b}) = ${b * k}$.` };
  });
  add('ang', 2, 'iso', function (r) {
    var b = r.i(28, 76), ask = r.coin(), t = 180 - 2 * b;
    return { fig: Fig.shape({ p: [[160, 40], [250, 175], [70, 175]], v: ['A', 'B', 'C'], ang: ask ? { 1: b + '°' } : { 0: t + '°' }, label: 'Isosceles triangle ABC' }), q: `In the triangle shown, $AB = AC$. What is the measure, in degrees, of angle $${ask ? 'A' : 'C'}$?`, a: ask ? t : b, ok: t + 2 * b === 180, ex: ask ? `Equal sides are opposite equal angles, so angle $C$ is also $${b}°$. Angle $A$ is $180 - 2(${b}) = ${t}$.` : `Angles $B$ and $C$ are equal. Together they measure $180 - ${t} = ${2 * b}$, so each is $${b}$.` };
  });
  add('ang', 2, 'exprs', function (r) {
    var x = r.i(8, 24), a = r.i(3, 6), c = r.i(2, a - 1), v = r.i(5, 40), ang = a * x + v, d = ang - c * x; if (ang > 85 && ang < 95 || ang > 150 || ang < 40 || d === v) return null;
    return { q: `Lines $p$ and $q$ are parallel, and line $s$ intersects both. Two alternate interior angles measure $(${a}x + ${v})°$ and $(${c}x + ${d})°$. What is the measure, in degrees, of each of these angles?`, c: ang, ok: c * x + d === ang, w: [[x, 'This is the value of $x$, not the angle.'], [180 - ang, 'This is the measure of the angle next to it.'], [a * x, `This leaves out the $${v}$.`]], ex: `Alternate interior angles are equal: $${a}x + ${v} = ${c}x + ${d}$. So $x = ${x}$, and each angle is $${a}(${x}) + ${v} = ${ang}$.` };
  });
  add('ang', 3, 'nested', function (r) {
    var p = r.i(2, 7), q = r.i(2, 9), k = r.i(2, 6); if (h.gcd(p, q) > 1) return null;
    var AD = p * k, DB = q * k, DE = p * r.i(2, 5), BC = DE / p * (p + q);
    return { fig: Fig.shape({ p: [[70, 180], [270, 180], [150, 35]], v: ['B', 'C', 'A'], extra: Fig.ln([110, 107.5], [210, 107.5]) + Fig.txt(97, 104, 'D', { it: 1 }) + Fig.txt(224, 104, 'E', { it: 1 }), label: 'Triangle ABC with segment DE' }), q: `In the figure, $\\overline{DE}$ is parallel to $\\overline{BC}$. $AD = ${AD}$, $DB = ${DB}$ and $DE = ${DE}$. What is the length of $\\overline{BC}$?`, a: BC, ok: Math.abs(AD / (AD + DB) - DE / BC) < 1e-9, ex: `Triangles $ADE$ and $ABC$ are similar. Use the whole side $AB = ${AD} + ${DB} = ${AD + DB}$: $\\frac{${AD}}{${AD + DB}} = \\frac{${DE}}{BC}$. So $BC = ${BC}$.` };
  });
  add('ang', 3, 'bow', function (r) {
    var a = r.i(35, 80), b = r.i(35, 80), c = 180 - a - b, d = r.i(30, 90), e = 180 - c - d; if (c < 30 || e < 25 || d === a || d === b || e === a || e === b) return null;
    return { fig: Fig.shape({ p: [[60, 40], [60, 180], [165, 105]], v: ['A', 'B', ''], ang: { 0: a + '°', 1: b + '°' }, note: true, w: 330, extra: Fig.ln([165, 105], [290, 194.3]) + Fig.ln([165, 105], [290, 27.6]) + Fig.ln([290, 27.6], [290, 194.3]) + Fig.txt(306, 28, 'D', { it: 1 }) + Fig.txt(306, 202, 'E', { it: 1 }) + Fig.txt(165, 86, 'C', { it: 1 }) + Fig.txt(270, 64, d + '°', { size: 13 }) + Fig.txt(272, 172, 'x°', { size: 13 }), label: 'Two triangles that meet at point C' }), q: `In the figure, $\\overline{AE}$ and $\\overline{BD}$ intersect at point $C$. What is the value of $x$?`, a: e, ok: a + b === d + e, ex: `In triangle $ABC$, angle $C$ is $180 - ${a} - ${b} = ${c}$. The vertical angle in triangle $CDE$ is also $${c}°$. So $x = 180 - ${c} - ${d} = ${e}$.` };
  });
  add('ang', 3, 'third', function (r) {
    var a = r.i(5, 24), b = a + r.i(3, 15), d = b - a, s = a + b;
    return { q: `A triangle has two sides of length $${a}$ and $${b}$. The length of the third side is an integer. How many different lengths are possible for the third side?`, c: s - d - 1, ok: s - d - 1 === 2 * a - 1, w: [[s - d + 1, `The third side cannot equal $${d}$ or $${s}$, because the triangle would be flat.`], [s - d, `One of the endpoints, $${d}$ or $${s}$, is counted, but neither is allowed.`], [s - 1, `This forgets that the third side must be longer than $${d}$.`]], ex: `The third side is greater than $${b} - ${a} = ${d}$ and less than $${a} + ${b} = ${s}$. The integers from $${d + 1}$ to $${s - 1}$ give $${s - d - 1}$ lengths.` };
  });

  /* ===== Right triangles and trig ===== */
  add('trig', 1, 'pythag', function (r) {
    var t = r.of(TRI), k = r.i(1, 4), a = t[0] * k, b = t[1] * k, c = t[2] * k, hyp = r.coin();
    return { fig: right({ s: hyp ? { 0: String(b), 2: String(a), 1: 'x' } : { 0: 'x', 2: String(a), 1: String(c) } }), q: 'What is the value of $x$ in the right triangle shown?', a: hyp ? c : b, ok: a * a + b * b === c * c, ex: hyp ? `$x^2 = ${a}^2 + ${b}^2 = ${num(c * c)}$, so $x = ${c}$.` : `$x^2 = ${c}^2 - ${a}^2 = ${num(b * b)}$, so $x = ${b}$.` };
  });
  add('trig', 1, 'ratio', function (r) {
    var t = r.of(TRI), f = r.i(0, 2), n = ['\\sin', '\\cos', '\\tan'][f], a = t[0], b = t[1], c = t[2], ans = [frac(a, c), frac(b, c), frac(a, b)][f];
    return { fig: right({ s: { 0: String(b), 2: String(a), 1: String(c) } }), q: `In the right triangle shown, what is the value of $${n} B$?`, c: ans, ok: true, w: [[[frac(b, c), frac(a, c), frac(b, a)][f], 'This is the ratio for angle $A$.'], [frac(ans.d, ans.n), 'This ratio is upside down.'], [[frac(a, b), frac(a, b), frac(a, c)][f], `This is $${['\\tan', '\\tan', '\\sin'][f]} B$.`]].filter(function (w, i, A) { return A.findIndex(function (z) { return num(z[0]) === num(w[0]); }) === i; }).concat([[frac(c, b), 'This puts the hypotenuse on top.']]).slice(0, 3), ex: `For angle $B$, the opposite side is $${a}$, the adjacent side is $${b}$ and the hypotenuse is $${c}$. So $${n} B = ${num(ans)}$.` };
  });
  add('trig', 2, 'compl', function (r) {
    var a = r.i(12, 78), t = r.of(TRI), s = r.coin(), v = frac(t[r.i(0, 1)], t[2]); if (a === 45) return null;
    return { q: `If $\\${s ? 'sin' : 'cos'} ${a}° = k$, which expression is also equal to $k$?`, c: m(`\\${s ? 'cos' : 'sin'} ${90 - a}°`), ok: Math.abs(Math.sin(a * Math.PI / 180) - Math.cos((90 - a) * Math.PI / 180)) < 1e-9, w: [[m(`\\${s ? 'cos' : 'sin'} ${a}°`), 'The angle has to change to its complement.'], [m(`\\${s ? 'sin' : 'cos'} ${90 - a}°`), 'The function has to change too.'], [m(`\\${s ? 'cos' : 'sin'} ${180 - a}°`), `The complement comes from $90°$, not $180°$.`]], ex: `The sine of an angle equals the cosine of its complement. $90 - ${a} = ${90 - a}$, so $\\${s ? 'sin' : 'cos'} ${a}° = \\${s ? 'cos' : 'sin'} ${90 - a}°$.` };
  });
  add('trig', 2, 'special', function (r) {
    var k = r.i(3, 16), f = r.coin();
    return f ? { q: `In a right triangle, one angle measures $30°$ and the side opposite that angle has length $${k}$. What is the length of the other leg of the triangle?`, c: m(k + '\\sqrt{3}'), ok: Math.abs(k * k + 3 * k * k - 4 * k * k) < 1e-9, w: [[m(num(2 * k)), 'This is the hypotenuse.'], [m(k + '\\sqrt{2}'), 'This ratio belongs to a 45-45-90 triangle.'], [m(`\\frac{${k}\\sqrt{3}}{3}`), 'This divides by $\\sqrt3$ instead of multiplying.']], ex: `The sides of a 30-60-90 triangle are in the ratio $1 : \\sqrt3 : 2$. The shortest side is $${k}$, so the other leg is $${k}\\sqrt3$.` }
      : { q: `An isosceles right triangle has a hypotenuse of length $${k}\\sqrt{2}$. What is the perimeter of the triangle?`, c: m(`${2 * k} + ${k}\\sqrt{2}`), ok: true, w: [[m(`${3 * k}\\sqrt{2}`), 'The legs are shorter than the hypotenuse.'], [m(`${k} + ${k}\\sqrt{2}`), 'This counts only one leg.'], [m(`${2 * k}\\sqrt{2}`), 'This leaves out a side.']], ex: `In a 45-45-90 triangle the hypotenuse is $\\sqrt2$ times a leg, so each leg is $${k}$. The perimeter is $${k} + ${k} + ${k}\\sqrt2 = ${2 * k} + ${k}\\sqrt2$.` };
  });
  add('trig', 2, 'similar', function (r) {
    var t = r.of(TRI), k = r.i(2, 5), s = r.coin(), ans = s ? frac(t[0], t[2]) : frac(t[0], t[1]);
    return { q: `Triangle $ABC$ is similar to triangle $DEF$, where $A$ corresponds to $D$, and angles $C$ and $F$ are right angles. $${s ? '\\sin' : '\\tan'} A = ${num(ans)}$, and each side of $DEF$ is $${k}$ times as long as the matching side of $ABC$. What is the value of $${s ? '\\sin' : '\\tan'} D$?`, a: ans, ok: true, ex: `Matching angles in similar triangles are equal, so angle $D$ equals angle $A$ and their trigonometric ratios are the same: $${num(ans)}$. The scale factor of $${k}$ cancels.` };
  });
  add('trig', 3, 'fromtan', function (r) {
    var t = r.of(TRI), k = r.i(2, 6), hyp = t[2] * k;
    return { q: `In triangle $JKL$, angle $L$ is a right angle and $\\tan J = \\frac{${t[0]}}{${t[1]}}$. If $JK = ${hyp}$, what is the length of $\\overline{KL}$?`, a: t[0] * k, ok: Math.abs(Math.hypot(t[0] * k, t[1] * k) - hyp) < 1e-9, ex: `$\\tan J = \\frac{KL}{JL}$, so let $KL = ${t[0]}x$ and $JL = ${t[1]}x$. Then the hypotenuse is $${t[2]}x = ${hyp}$, so $x = ${k}$ and $KL = ${t[0] * k}$.` };
  });
  add('trig', 3, 'other', function (r) {
    var t = r.of(TRI), a = t[0], b = t[1], c = t[2], f = r.coin();
    return { q: `In right triangle $RST$, angle $T$ is a right angle and $\\sin R = \\frac{${a}}{${c}}$. What is the value of $${f ? '\\tan S' : '\\sin S'}$?`, c: f ? frac(b, a) : frac(b, c), ok: a * a + b * b === c * c, w: [[f ? frac(a, b) : frac(a, c), `This is the value for angle $R$.`], [f ? frac(b, c) : frac(b, a), `This is $${f ? '\\sin S' : '\\tan S'}$.`], [f ? frac(a, c) : frac(c, b), 'This uses the wrong sides.']], ex: `Let the side opposite $R$ be $${a}$ and the hypotenuse $${c}$. The other leg is $\\sqrt{${c}^2 - ${a}^2} = ${b}$, and it is opposite $S$. So $${f ? `\\tan S = \\frac{${b}}{${a}}` : `\\sin S = \\frac{${b}}{${c}}`}$.` };
  });
  add('trig', 3, 'compleq', function (r) {
    var x = r.i(5, 20), a = r.i(2, 4), c = r.i(1, 3), p = r.i(2, 15), q = 90 - (a + c) * x - p; if (q === 0 || a * x + p > 85 || a * x + p < 5 || Math.abs(q) > 40) return null;
    return { q: `$$\\sin (${a}x + ${p})° = \\cos (${c === 1 ? '' : c}x ${sg(q)})°$$In the given equation, both angles are acute. What is the value of $x$?`, a: x, ok: Math.abs(Math.sin((a * x + p) * Math.PI / 180) - Math.cos((c * x + q) * Math.PI / 180)) < 1e-9, ex: `When $\\sin A = \\cos B$ for acute angles, $A + B = 90$. So $${a + c}x ${sg(p + q)} = 90$, and $x = ${x}$.` };
  });
  add('trig', 3, 'altitude', function (r) {
    var k = r.i(2, 9), s = r.of([2, 4, 6]), H = k * s;
    return { q: `An equilateral triangle has a height of $${H / 2}\\sqrt{3}$ centimeters. What is the area of the triangle, in square centimeters?`, c: m(num(H * H / 4) + '\\sqrt{3}'), ok: true, w: [[m(num(H * H / 2) + '\\sqrt{3}'), 'This leaves out the $\\frac12$ in the area formula.'], [m(num(H * 3)), 'This is the perimeter.'], [m(num(H * H * 3 / 4)), 'This squares the height instead of using the base.']], ex: `The height splits the triangle into two 30-60-90 triangles, so half the base is $${H / 2}$ and the base is $${H}$. The area is $\\frac12(${H})(${H / 2}\\sqrt3) = ${num(H * H / 4)}\\sqrt3$.` };
  });

  /* ===== Circles ===== */
  function eq(a, b, R2) { return `${off('x', a)}^2 + ${off('y', b)}^2 = ${num(R2)}`; }
  add('circ', 1, 'circum', function (r) {
    var R = r.i(3, 25), ar = r.coin();
    return ar ? { q: `A circle has a radius of $${R}$ meters. What is the area, in square meters, of the circle?`, c: pi(R * R), ok: true, w: [[pi(2 * R), 'This is the circumference.'], [pi(4 * R * R), 'This uses the diameter as the radius.'], [pi(R), 'The radius must be squared.']], ex: `$A = \\pi r^2 = \\pi(${R})^2 = ${R * R}\\pi$.` }
      : { q: `A circle has a circumference of $${2 * R}\\pi$ inches. What is the radius, in inches, of the circle?`, a: R, ok: true, ex: `$C = 2\\pi r$, so $2\\pi r = ${2 * R}\\pi$ and $r = ${R}$.` };
  });
  add('circ', 2, 'eq', function (r) {
    var a = r.nz(-9, 9), b = r.nz(-9, 9), R = r.i(2, 12); if (a === b || a === -b) return null;
    return { q: `A circle in the $xy$-plane has its center at $(${a}, ${b})$ and has a radius of $${R}$. Which equation represents this circle?`, c: m(eq(a, b, R * R)), ok: R !== 1, w: [[m(eq(-a, -b, R * R)), 'The signs are reversed. The form is $(x - h)^2 + (y - k)^2$.'], [m(eq(a, b, R)), 'The right side should be the radius squared.'], [m(eq(-a, -b, R)), 'The signs are reversed and the radius is not squared.']], ex: `Use $(x - h)^2 + (y - k)^2 = r^2$ with $h = ${a}$, $k = ${b}$ and $r^2 = ${R * R}$.`, d: [`(x-${a < 0 ? '(' + a + ')' : a})^2+(y-${b < 0 ? '(' + b + ')' : b})^2=${R * R}`] };
  });
  add('circ', 2, 'arc', function (r) {
    var d = r.of([30, 36, 40, 45, 60, 72, 90, 120, 135, 150]), R = r.i(3, 24), L = frac(d * R, 180); if (L.d !== 1) return null;
    return { fig: Fig.circle({ deg: d, ang: d + '°' }), q: `The circle shown has center $O$ and a radius of $${R}$. What is the length of minor arc $AB$?`, c: pi(L.n), ok: Math.abs(d / 360 * 2 * R - L.n) < 1e-9, w: [[pi(2 * R), 'This is the full circumference.'], [m(num(frac(d * R * R, 360)) + '\\pi'), 'This is the area of the sector.'], [m(num(frac(d * R, 360)) + '\\pi'), 'This is half the arc length.']], ex: `The arc is $\\frac{${d}}{360}$ of the circumference: $\\frac{${d}}{360} \\cdot 2\\pi(${R}) = ${L.n}\\pi$.` };
  });
  add('circ', 2, 'radians', function (r) {
    var n = r.i(1, 11), d = r.of([3, 4, 5, 6, 9, 10, 12]); if (h.gcd(n, d) > 1 || n >= 2 * d) return null;
    return { q: `The measure of an angle is $\\frac{${n === 1 ? '' : n}\\pi}{${d}}$ radians. What is the measure of the angle, in degrees?`, a: n * 180 / d, ok: Math.abs(n * Math.PI / d * 180 / Math.PI - n * 180 / d) < 1e-9, ex: `$\\pi$ radians is $180°$. So $\\frac{${n === 1 ? '' : n}\\pi}{${d}} = \\frac{${n === 1 ? '' : n + ' \\cdot '}180°}{${d}} = ${n * 180 / d}°$.` };
  });
  add('circ', 3, 'square', function (r) {
    var a = r.nz(-9, 9), b = r.nz(-9, 9), R = r.i(3, 12), F = a * a + b * b - R * R; if (!F) return null;
    return { q: `$$x^2 ${sg(-2 * a)}x + y^2 ${sg(-2 * b)}y = ${num(-F)}$$The graph of the given equation in the $xy$-plane is a circle. What is the length of the radius of the circle?`, a: R, ok: -F + a * a + b * b === R * R, ex: `Complete both squares: add $${a * a}$ and $${b * b}$ to both sides. $${off('x', a)}^2 + ${off('y', b)}^2 = ${num(-F)} + ${a * a} + ${b * b} = ${R * R}$. The radius is $\\sqrt{${R * R}} = ${R}$.`, d: [`x^2${-2 * a < 0 ? -2 * a : '+' + -2 * a}x+y^2${-2 * b < 0 ? -2 * b : '+' + -2 * b}y=${-F}`] };
  });
  add('circ', 3, 'tangent', function (r) {
    var t = r.of(TRI), a = r.nz(-6, 6), b = r.nz(-6, 6), u = t[0] * r.of([1, -1]), v = t[1] * r.of([1, -1]), s = frac(-u, v);
    return { q: `A circle in the $xy$-plane has its center at $(${a}, ${b})$. Line $\\ell$ is tangent to the circle at the point $(${a + u}, ${b + v})$. What is the slope of line $\\ell$?`, c: s, ok: Math.abs(h.val(s) * v / u + 1) < 1e-9, w: [[frac(v, u), 'This is the slope of the radius.'], [frac(-v, u), 'This is the opposite of the radius slope, but not the reciprocal.'], [frac(u, v), 'This is the reciprocal, but the sign must change.']], ex: `The radius to that point has slope $\\frac{${v}}{${u}}$. A tangent is perpendicular to the radius, so its slope is $${num(s)}$.` };
  });
  add('circ', 3, 'sector', function (r) {
    var d = r.of([40, 45, 60, 72, 80, 90, 120, 135, 144]), R = r.of([3, 4, 5, 6, 8, 9, 10, 12, 15]), A = frac(d * R * R, 360), L = frac(d * R, 180); if (A.d !== 1) return null;
    return { fig: Fig.circle({ deg: d }), q: `In the figure, $O$ is the center of the circle and the radius is $${R}$. The area of the sector formed by minor arc $AB$ is $${A.n === 1 ? '' : A.n}\\pi$. What is the measure, in degrees, of angle $AOB$?`, a: d, ok: Math.abs(d / 360 * R * R - A.n) < 1e-9, ex: `The whole circle has area $${R * R}\\pi$. The sector is $\\frac{${A.n}}{${R * R}}$ of it, so the angle is $\\frac{${A.n}}{${R * R}} \\cdot 360° = ${d}°$.` };
  });
  add('circ', 3, 'move', function (r) {
    var a = r.nz(-7, 7), b = r.nz(-7, 7), R = r.i(3, 9), s = r.i(2, 6), k = r.i(2, 4), dir = r.of([['left', -1, 0], ['right', 1, 0], ['up', 0, 1], ['down', 0, -1]]), A = a + dir[1] * s, C = b + dir[2] * s, N = k * R;
    if (!A || !C) return null; var wa = a - dir[1] * s, wc = b - dir[2] * s; if (!wa && !wc) return null;
    return { q: `Circle $P$ is defined by $${eq(a, b, R * R)}$. Circle $Q$ is the result of shifting circle $P$ ${dir[0]} $${s}$ units and multiplying its radius by $${k}$. Which equation defines circle $Q$?`, c: m(eq(A, C, N * N)), ok: true, w: [[m(eq(A, C, k * R * R)), 'The radius is multiplied, so $r^2$ is multiplied by the square of that number.'], [m(eq(wa, wc, N * N)), 'This shifts the circle in the opposite direction.'], [m(eq(wa, wc, k * R * R)), 'Both the shift and the new radius are wrong.']], ex: `The center moves from $(${a}, ${b})$ to $(${A}, ${C})$. The radius goes from $${R}$ to $${N}$, so $r^2 = ${N * N}$.` };
  });
})(typeof window !== 'undefined' ? window : globalThis);
