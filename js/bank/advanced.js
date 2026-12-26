/* Advanced Math: original questions. See core.js for the format. */
(function (root) {
  'use strict';
  var B = root.Bank, Fig = root.Fig, h = B.h, add = B.add, frac = h.frac, num = h.num, usd = h.usd, cm = h.cm, lin = h.lin, quad = h.quad, sum = h.sum, sys = h.sys, off = h.off, rad = h.rad;
  var m = function (s) { return '$' + s + '$'; };
  var sg = function (n) { return n < 0 ? '- ' + num(-n) : '+ ' + num(n); };

  /* ===== Nonlinear functions ===== */
  add('nlf', 1, 'eval', function (r) {
    var a = r.i(2, 6), b = r.nz(-9, 15), x = r.i(2, 5), p = r.of([2, 3]), y = a * Math.pow(x, p) + b;
    return { q: `The function $f$ is defined by $f(x) = ${sum([[a, 'x^' + p], [b, '']])}$. What is the value of $f(${x})$?`, c: y, ok: (y - b) / a === Math.pow(x, p),
      w: [[Math.pow(a * x, p) + b, `This raises $${a}x$ to the power. Only $x$ has the exponent.`], [a * x * p + b, `This multiplies by $${p}$ instead of using it as an exponent.`], [a * Math.pow(x, p), 'This leaves off the constant term.']],
      ex: `$f(${x}) = ${a}(${x})^${p} ${sg(b)} = ${a}(${Math.pow(x, p)}) ${sg(b)} = ${num(y)}$.` };
  });
  add('nlf', 1, 'initial', function (r) {
    var a = r.step(200, 900, 20), g = r.i(2, 9), t = r.of([['the number of subscribers a channel has', 'months after it launched', 'The channel had', 'subscribers when it launched'], ['the number of birds on an island', 'years after a survey began', 'There were', 'birds when the survey began'], ['the value, in dollars, of an account', 'years after it was opened', 'The account held', 'dollars when it was opened']]);
    return { q: `The function $f(t) = ${a}(1.0${g})^t$ models ${t[0]} $t$ ${t[1]}. What is the best interpretation of $${a}$ in this context?`, c: `${t[2]} $${a}$ ${t[3]}.`, ok: true,
      w: [[`The amount increases by $${a}$ each ${t[1].split(' ')[0].slice(0, -1)}.`, 'The growth is a percent, not a fixed amount.'], [`The amount increases by $${a}\\%$ each ${t[1].split(' ')[0].slice(0, -1)}.`, `The percent increase comes from $1.0${g}$.`], [`The amount after $${g}$ ${t[1].split(' ')[0]} is $${a}$.`, 'That would be $f(' + g + ')$.']],
      ex: `At $t = 0$, $(1.0${g})^0 = 1$, so $f(0) = ${a}$. That is the starting value.` };
  });
  add('nlf', 1, 'shift', function (r) {
    var a = r.i(2, 7), k = r.i(2, 9), p = r.of([2, 3]), up = r.coin();
    return { q: `The function $f$ is defined by $f(x) = ${a}x^${p}$. The graph of $y = g(x)$ is the result of shifting the graph of $y = f(x)$ ${up ? 'up' : 'down'} $${k}$ units in the $xy$-plane. Which equation defines $g$?`, c: m(`g(x) = ${a}x^${p} ${up ? '+' : '-'} ${k}`), ok: true,
      w: [[m(`g(x) = ${a}x^${p} ${up ? '-' : '+'} ${k}`), 'This shifts the graph the other way.'], [m(`g(x) = ${a}(x ${up ? '+' : '-'} ${k})^${p}`), 'This shifts the graph left or right.'], [m(`g(x) = ${a * k}x^${p}`), 'This stretches the graph.']],
      ex: `A vertical shift changes the output, so ${up ? 'add' : 'subtract'} $${k}$ ${up ? 'to' : 'from'} $f(x)$.` };
  });
  add('nlf', 1, 'vertexgraph', function (r) {
    var H = r.i(2, 6), k = r.i(4, 8), w = r.of([[10, 'Horizontal distance (feet)', 'Height (feet)', 'a ball']]), a = k / (H * H) * .9;
    return { fig: Fig.plane({ x: [0, 12, 2], y: [0, 10, 2], fns: [function (x) { return k - a * (x - H) * (x - H); }], pts: [[H, k]], xl: w[1], yl: w[2] }), q: `The graph shows the height of ${w[3]} above the ground as a function of its horizontal distance from where it was thrown. According to the graph, what was the maximum height of the ball, in feet?`, c: k, ok: H !== k || null,
      w: [[H, 'This is the horizontal distance at which the maximum happens.'], [k + H, 'This adds the two coordinates of the highest point.'], [H * 2, 'This is close to where the ball lands.']],
      ex: `The highest point of the graph is $(${H}, ${k})$. The second coordinate is the height, so the maximum is $${k}$ feet.` };
  }, { max: 14 });
  add('nlf', 2, 'expmodel', function (r) {
    var a = r.step(300, 950, 50), p = r.i(3, 18), dn = r.coin(), f = dn ? (100 - p) / 100 : (100 + p) / 100, t = r.of(dn ? [['A lake has', 'fish. The number of fish decreases by', 'each year'], ['A sample has', 'milligrams of a compound. The mass decreases by', 'each hour']] : [['A town library has', 'members. Membership increases by', 'each year'], ['A culture has', 'cells. The number of cells increases by', 'each hour']]);
    var F = function (A, b) { return m(`P(t) = ${A}(${b})^t`); };
    return { q: `${t[0]} $${a}$ ${t[1]} $${p}\\%$ ${t[2]}. Which function models the amount $P(t)$ after $t$ ${t[2].split(' ')[1]}s?`, c: F(a, num(f)), ok: Math.abs(a * f - (a + (dn ? -1 : 1) * a * p / 100)) < 1e-6,
      w: [[F(a, num(p / 100)), `This keeps only $${p}\\%$ each time.`], [F(a, num(2 - f)), dn ? 'This models growth.' : 'This models decay.'], [m(`P(t) = ${a} ${dn ? '-' : '+'} ${num(a * p / 100)}t`), 'This changes by the same amount each time, so it is linear.']],
      ex: `Each step leaves $100\\% ${dn ? '-' : '+'} ${p}\\% = ${dn ? 100 - p : 100 + p}\\%$ of the amount before it. Multiply by $${num(f)}$ each time.` };
  });
  add('nlf', 2, 'vertex', function (r) {
    var a = r.of([1, 2, 3]), H = r.nz(-6, 7), k = r.nz(-20, 20), b = -2 * a * H, c = a * H * H + k;
    return { q: `The function $f$ is defined by $f(x) = ${quad(a, b, c)}$. For what value of $x$ does $f(x)$ reach its minimum?`, a: H, ok: a * H * H + b * H + c === k,
      ex: `The vertex of a parabola is at $x = -\\frac{b}{2a} = -\\frac{${b}}{2(${a})} = ${H}$. Since $${a} > 0$, that is the minimum.`, d: [`y=${a}x^2${b < 0 ? b : '+' + b}x${c < 0 ? c : '+' + c}`] };
  });
  add('nlf', 2, 'zeros', function (r) {
    var p = r.nz(-8, 8), q = r.nz(-8, 8), a = r.of([1, 2, 3, -1, -2]); if (p === q || p === -q) return null;
    var y = a * p * q;
    return { q: `In the $xy$-plane, what is the $y$-coordinate of the $y$-intercept of the graph of $y = ${a === 1 ? '' : a === -1 ? '-' : a}(${lin(1, -p)})(${lin(1, -q)})$?`, c: y, ok: a * (0 - p) * (0 - q) === y,
      w: [[-y, 'This has the wrong sign.'], [p, 'This is an $x$-intercept.'], [a === 1 ? p + q : p * q, a === 1 ? 'This adds the zeros.' : 'This leaves out the leading coefficient.']],
      ex: `Set $x = 0$: $y = ${a}(${-p})(${-q}) = ${num(y)}$.` };
  });
  add('nlf', 2, 'graphzeros', function (r) {
    var p = r.i(-5, 0), q = p + r.i(1, 4) * 2, a = r.of([1, -1]), md = (p + q) / 2, top = Math.pow((q - p) / 2, 2); if (top > 9 || q > 6 || q === -p) return null;
    var P = q === 0 || p === 0;
    var F = function (s, t, A) { return m('y = ' + (A < 0 ? '-' : '') + (s ? '(' + lin(1, -s) + ')' : 'x') + (t ? '(' + lin(1, -t) + ')' : (s ? 'x' : ''))); };
    if (P) return null;
    return { fig: Fig.plane({ x: [-6, 6, 1], y: [-10, 10, 2], h: 330, fns: [function (x) { return a * (x - p) * (x - q); }], pts: [[p, 0], [q, 0]] }), q: 'The graph of a quadratic function is shown. Which equation defines the function?', c: F(p, q, a), ok: Math.abs(top) <= 10,
      w: [[F(-p, -q, a), 'This has the signs of both zeros reversed.'], [F(p, q, -a), 'This parabola opens the other way.'], [F(-p, -q, -a), 'Both the zeros and the direction are wrong.']],
      ex: `The graph crosses the $x$-axis at $${p}$ and $${q}$, so the factors are $(${lin(1, -p)})$ and $(${lin(1, -q)})$. It opens ${a > 0 ? 'up' : 'down'}, so the leading coefficient is ${a > 0 ? 'positive' : 'negative'}.` };
  });
  add('nlf', 3, 'projectile', function (r) {
    var t = r.of([1, 1.5, 2, 2.5, 3]), v = 32 * t, c = r.i(4, 60), top = 16 * t * t + c;
    return { q: `An object is launched from a platform. Its height above the ground, in feet, $t$ seconds after launch is modeled by $h(t) = -16t^2 + bt + ${c}$, where $b$ is a constant. The object reaches its maximum height $${num(t)}$ seconds after launch. What is the maximum height of the object, in feet?`, a: top, ok: Math.abs(-16 * t * t + v * t + c - top) < 1e-9,
      ex: `The maximum is at $t = -\\frac{b}{2(-16)} = \\frac{b}{32}$. So $\\frac{b}{32} = ${num(t)}$ and $b = ${num(v)}$. Then $h(${num(t)}) = -16(${num(t)})^2 + ${num(v)}(${num(t)}) + ${c} = ${num(top)}$.` };
  });
  add('nlf', 3, 'period', function (r) {
    var a = r.step(100, 900, 50), k = r.of([2, 3, 4, 6, 8, 12]), g = r.of([2, 3]), n = r.i(2, 4), u = r.of([['days', 'day'], ['hours', 'hour'], ['weeks', 'week']]);
    return { q: `$$N(t) = ${a}(${g})^{\\frac{t}{${k}}}$$The function $N$ models the number of cells in a sample $t$ ${u[0]} after an experiment begins. How many ${u[0]} does it take for the number of cells to become $${Math.pow(g, n)}$ times the starting number?`, c: k * n, ok: Math.abs(Math.pow(g, k * n / k) - Math.pow(g, n)) < 1e-9,
      w: [[n, `This is the value of the exponent, $\\frac{t}{${k}}$, not of $t$.`], [k, `After $${k}$ ${u[0]}, the number is only multiplied by $${g}$.`], [k * Math.pow(g, n), `This multiplies $${k}$ by $${Math.pow(g, n)}$. The growth is not linear.`]],
      ex: `$${Math.pow(g, n)} = ${g}^${n}$, so you need $\\frac{t}{${k}} = ${n}$. That gives $t = ${k * n}$.`, d: [`y=${g}^(x/${k})`, `y=${Math.pow(g, n)}`] };
  });
  add('nlf', 3, 'findconst', function (r) {
    var p = r.nz(-6, 5), q = p + r.i(1, 4) * 2, a = r.nz(-4, 4), x = (p + q) / 2, k = a * (x - p) * (x - q); if (Math.abs(a) === 1 && r.coin() || !p || !q) return null;
    var c = a * p * q;
    return { q: `In the $xy$-plane, a parabola has vertex $(${x}, ${num(k)})$ and intersects the $x$-axis at $(${p}, 0)$ and at one other point. If the equation of the parabola is written as $y = ax^2 + bx + c$, where $a$, $b$ and $c$ are constants, what is the value of $c$?`, a: c, ok: a * x * x - a * (p + q) * x + c === k,
      ex: `Write $y = a${off('x', x)}^2 ${sg(k)}$. Substitute $(${p}, 0)$: $0 = ${sum([[Math.pow(p - x, 2), 'a'], [k, '']])}$, so $a = ${a}$. The value of $c$ is $y$ at $x = 0$: $${a}(${x * x}) ${sg(k)} = ${num(c)}$.` };
  });
  add('nlf', 3, 'minshift', function (r) {
    var a = r.of([2, 3, 4]), H = r.nz(-6, 6), k = r.i(-15, 15), s = r.i(2, 7);
    return { q: `The function $f$ is defined by $f(x) = ${a}${off('x', H)}^2${k ? ' ' + sg(k) : ''}$, and $g(x) = f(x + ${s})$. For what value of $x$ does $g(x)$ reach its minimum?`, c: H - s, ok: H - s + s === H,
      w: [[H + s, 'This shifts the graph the wrong way. $x + ' + s + '$ moves it left.'], [H, 'This is where $f$ reaches its minimum.'], [k - s, 'This uses the minimum value, not where it occurs.']],
      ex: `$f$ has its minimum at $x = ${H}$. For $g$, you need $x + ${s} = ${H}$, so $x = ${H - s}$.` };
  });
  add('nlf', 3, 'expvals', function (r) {
    var a = r.i(2, 9), b = r.of([2, 3, 4, 5]), k = r.i(3, 12), n = r.of([2, 3]), y0 = a - k, y1 = a * b - k;
    return { q: `The function $f$ is defined by $f(x) = a \\cdot b^x - ${k}$, where $a$ and $b$ are positive constants. In the $xy$-plane, the graph of $y = f(x)$ passes through $(0, ${y0})$ and $(1, ${y1})$. What is the value of $f(${n})$?`, a: a * Math.pow(b, n) - k, ok: a * Math.pow(b, 0) - k === y0,
      ex: `At $x = 0$: $a - ${k} = ${y0}$, so $a = ${a}$. At $x = 1$: $${a}b - ${k} = ${y1}$, so $b = ${b}$. Then $f(${n}) = ${a}(${b})^${n} - ${k} = ${num(a * Math.pow(b, n) - k)}$.` };
  });

  /* ===== Nonlinear equations and systems ===== */
  add('nleq', 1, 'square', function (r) {
    var x = r.i(4, 15), k = r.i(2, 40), c = x * x + k;
    return { q: `$$x^2 + ${k} = ${c}$$What is the positive solution to the given equation?`, a: x, ok: x * x + k === c, ex: `Subtract $${k}$: $x^2 = ${x * x}$. The positive square root is $x = ${x}$.` };
  });
  add('nleq', 1, 'factored', function (r) {
    var p = r.i(2, 12), q = r.i(2, 12); if (p === q) return null;
    return { q: `$$(x - ${p})(x + ${q}) = 0$$Which of the following is a solution to the given equation?`, c: p, ok: true,
      w: [[-p, `Substituting $${-p}$ makes neither factor $0$.`], [q, `The factor $x + ${q}$ is $0$ at $-${q}$, not $${q}$.`], [p * q, 'This multiplies the two constants.']], ex: `A product is $0$ when one factor is $0$. $x - ${p} = 0$ gives $x = ${p}$.` };
  });
  add('nleq', 1, 'abs', function (r) {
    var a = r.i(2, 14), b = r.i(3, 18); if (b === a) return null;
    var A = a + b, C = a - b, neg = r.coin(); if (C >= 0) return null;
    return { q: `$$|x - ${a}| = ${b}$$What is the ${neg ? 'negative' : 'positive'} solution to the given equation?`, a: neg ? C : A, ok: Math.abs((neg ? C : A) - a) === b,
      ex: `Either $x - ${a} = ${b}$, so $x = ${A}$, or $x - ${a} = -${b}$, so $x = ${C}$. The ${neg ? 'negative' : 'positive'} one is $${neg ? C : A}$.`, d: [`y=abs(x-${a})`, `y=${b}`] };
  });
  add('nleq', 2, 'quad', function (r) {
    var p = r.nz(-9, 10), q = r.nz(-9, 10); if (p === q || p + q === 0) return null;
    var hi = Math.max(p, q), lo = Math.min(p, q), g = r.coin();
    return { q: `$$${quad(1, -(p + q), p * q)} = 0$$What is the ${g ? 'greatest' : 'least'} solution to the given equation?`, c: g ? hi : lo, ok: hi * hi - (p + q) * hi + p * q === 0,
      w: [[g ? lo : hi, `This is the ${g ? 'least' : 'greatest'} solution.`], [g ? -lo : -hi, 'This has the wrong sign.'], [p + q, 'This is the sum of the solutions.']],
      ex: `Factor: $(${lin(1, -p)})(${lin(1, -q)}) = 0$, so $x = ${p}$ or $x = ${q}$. The ${g ? 'greatest' : 'least'} is $${g ? hi : lo}$.`, d: [`y=x^2${-(p + q) < 0 ? -(p + q) : '+' + -(p + q)}x${p * q < 0 ? p * q : '+' + p * q}`] };
  });
  add('nleq', 2, 'isolate', function (r) {
    var a = r.i(2, 9), b = r.i(2, 9); if (a === b) return null;
    var v = r.of([['p', 'q', 'r'], ['u', 'v', 'w'], ['k', 'm', 'n']]), x = v[0], y = v[1], z = v[2];
    return { q: `$$${z} = \\frac{${x} - ${a}${y}}{${b}}$$The given equation relates the positive numbers $${x}$, $${y}$ and $${z}$. Which equation correctly expresses $${x}$ in terms of $${y}$ and $${z}$?`, c: m(`${x} = ${b}${z} + ${a}${y}`), ok: true,
      w: [[m(`${x} = ${b}${z} - ${a}${y}`), `$${a}${y}$ must be added to both sides, not subtracted.`], [m(`${x} = ${b}(${z} + ${a}${y})`), `This adds $${a}${y}$ before multiplying by $${b}$.`], [m(`${x} = \\frac{${z} + ${a}${y}}{${b}}`), `Multiply by $${b}$ to clear the fraction.`]],
      ex: `Multiply both sides by $${b}$: $${b}${z} = ${x} - ${a}${y}$. Add $${a}${y}$: $${x} = ${b}${z} + ${a}${y}$.` };
  });
  add('nleq', 2, 'linquad', function (r) {
    var p = r.i(-5, 5), q = p + r.i(1, 7), s = p + q, c = -p * q; if (!s || !c) return null;
    return { q: sys('y = x^2', `y = ${lin(s, c)}`) + 'The graphs of the given equations intersect at two points in the $xy$-plane. What is the $x$-coordinate of the intersection point that is farther to the right?', a: q, ok: q * q === s * q + c,
      ex: `Set them equal: $x^2 = ${lin(s, c)}$, so $${quad(1, -s, -c)} = 0$. This factors as $(${lin(1, -p)})(${lin(1, -q)}) = 0$. The larger solution is $${q}$.`, d: ['y=x^2', `y=${s}x${c < 0 ? c : '+' + c}`] };
  });
  add('nleq', 2, 'radical', function (r) {
    var s = r.i(3, 11), a = r.i(2, 6), x = r.i(2, 15), b = s * s - a * x; if (!b) return null;
    return { q: `$$\\sqrt{${lin(a, b)}} = ${s}$$What is the solution to the given equation?`, c: x, ok: a * x + b === s * s,
      w: [[frac(s - b, a), `This forgets to square $${s}$.`], [s * s, 'This is the value under the square root.'], [frac(s * s + b, a), 'This has a sign error when moving the constant.']],
      ex: `Square both sides: $${lin(a, b)} = ${s * s}$. Then $${a}x = ${s * s - b}$, so $x = ${x}$.`, d: [`y=sqrt(${a}x${b < 0 ? b : '+' + b})`, `y=${s}`] };
  });
  add('nleq', 3, 'disc', function (r) {
    var a = r.i(2, 9), n = r.i(2, 9), b = 2 * n * r.of([1, 2]), c = frac(b * b, 4 * a);
    return { q: `$$${a}x^2 - ${b}x + c = 0$$In the given equation, $c$ is a constant. The equation has exactly one real solution. What is the value of $c$?`, a: c, ok: Math.abs(b * b - 4 * a * h.val(c)) < 1e-9,
      ex: `One real solution means the discriminant is $0$: $(-${b})^2 - 4(${a})c = 0$. So $${b * b} = ${4 * a}c$ and $c = ${num(c)}$.` };
  });
  add('nleq', 3, 'tangent', function (r) {
    var a = r.of([1, 2, 3]), x = r.nz(-5, 6), s = r.nz(-6, 6), k0 = r.i(-9, 15); // y = ax^2 + bx + c touches y = sx + k at x
    var b = s - 2 * a * x, c = a * x * x + k0; if (!b || !c) return null;
    return { q: sys(`y = ${quad(a, b, c)}`, `y = ${s === 1 ? '' : s === -1 ? '-' : s}x + k`) + 'In the given system, $k$ is a constant. The graphs of the equations intersect at exactly one point in the $xy$-plane. What is the value of $k$?', a: k0, ok: Math.pow(b - s, 2) === 4 * a * (c - k0),
      ex: `Set them equal: $${quad(a, b - s, c)} - k = 0$. One intersection means the discriminant is $0$: $${Math.pow(b - s, 2)} - ${4 * a}(${num(c)} - k) = 0$. So $${num(c)} - k = ${num(Math.pow(b - s, 2) / 4 / a)}$ and $k = ${num(k0)}$.`, d: [`y=${a}x^2${b < 0 ? b : '+' + b}x${c < 0 ? c : '+' + c}`, `y=${s}x+k`] };
  });
  add('nleq', 3, 'extraneous', function (r) {
    var s = r.i(2, 7), x = r.i(3, 14), k = x - s, c = s * s - x; if (k < 1 || !c) return null;   // sqrt(x + c) = x - k
    var o = 2 * k + 1 - x; if (o === x || o >= k) return null;                             // other root of the squared equation
    return { q: `$$\\sqrt{${lin(1, c)}} = x - ${k}$$What is the solution to the given equation?`, c: x, ok: s === x - k && Math.abs(Math.sqrt(Math.max(0, o + c)) - (o - k)) > 1e-9,
      w: [[o, `This solves the squared equation, but it makes $x - ${k}$ negative, and a square root is never negative.`], [x + o, 'This is the sum of the two solutions of the squared equation.'], [s, 'This is the value of each side of the equation, not of $x$.']],
      ex: `Square both sides: $${lin(1, c)} = x^2 - ${2 * k}x + ${k * k}$, so $${quad(1, -(2 * k + 1), k * k - c)} = 0$. The solutions are $${x}$ and $${o}$. Check both: at $x = ${o}$ the right side is negative, so only $${x}$ works.`, d: [`y=sqrt(x${c < 0 ? c : '+' + c})`, `y=x-${k}`] };
  });
  add('nleq', 3, 'vieta', function (r) {
    var a = r.i(2, 7), b = r.i(5, 40), c = r.i(1, 9), s = frac(b, a); if (b * b <= 4 * a * c || s.d === 1) return null;
    return { q: `$$${a}x^2 - ${b}x + ${c} = 0$$What is the sum of the solutions to the given equation?`, c: s, ok: Math.abs((b + Math.sqrt(b * b - 4 * a * c)) / 2 / a + (b - Math.sqrt(b * b - 4 * a * c)) / 2 / a - b / a) < 1e-9,
      w: [[frac(-b, a), 'This has the wrong sign. The sum is $-\\frac{b}{a}$, and $b$ is already negative.'], [frac(c, a), 'This is the product of the solutions.'], [frac(b, 2 * a), 'This is the $x$-coordinate of the vertex, which is half the sum.']],
      ex: `For $ax^2 + bx + c = 0$ the solutions add to $-\\frac{b}{a} = \\frac{${b}}{${a}}$${s.d < a ? ', which is $' + num(s) + '$' : ''}. No need to solve for each one.` };
  });

  /* ===== Equivalent expressions ===== */
  add('eqex', 1, 'combine', function (r) {
    var a = r.i(3, 12), b = r.i(2, 9), c = r.i(2, 11), d = r.i(2, 9); if (a === c || b === d) return null;
    return { q: `Which expression is equivalent to $(${a}x^2 + ${b}x) - (${c}x^2 - ${d}x)$?`, c: m(sum([[a - c, 'x^2'], [b + d, 'x']])), ok: a - b === (a - c) - (b + d) + c + d,
      w: [[m(sum([[a - c, 'x^2'], [b - d, 'x']])), 'The minus sign must be applied to both terms in the second group.'], [m(sum([[a + c, 'x^2'], [b - d, 'x']])), 'This adds the first terms.'], [m(sum([[a + c, 'x^2'], [b + d, 'x']])), 'This adds the $x^2$ terms instead of subtracting.']],
      ex: `Distribute the minus sign: $${a}x^2 + ${b}x - ${c}x^2 + ${d}x$. Combine like terms: $${sum([[a - c, 'x^2'], [b + d, 'x']])}$.` };
  });
  add('eqex', 1, 'gcf', function (r) {
    var g = r.i(2, 7), a = r.i(2, 7), b = r.i(2, 9); if (h.gcd(a, b) > 1) return null;
    return { q: `Which expression is equivalent to $${g * a}x^3 + ${g * b}x$?`, c: m(`${g}x(${a}x^2 + ${b})`), ok: true,
      w: [[m(`${g}x(${a}x^3 + ${b})`), 'Multiplying this out gives an $x^4$ term.'], [m(`${g}x(${a}x^2 + ${b}x)`), 'Multiplying this out gives $' + g * b + 'x^2$ in the second term.'], [m(`${g * a}x(x^2 + ${g * b})`), 'The second term is not divided by the common factor.']],
      ex: `Both terms share the factor $${g}x$. Factoring it out leaves $${a}x^2 + ${b}$.` };
  });
  add('eqex', 1, 'expand', function (r) {
    var a = r.i(2, 9), b = r.i(2, 9), c = r.nz(-9, 9); if (c === 0) return null;
    return { q: `Which expression is equivalent to $${a}x(${lin(b, c)})$?`, c: m(sum([[a * b, 'x^2'], [a * c, 'x']])), ok: true,
      w: [[m(sum([[a * b, 'x^2'], [c, 'x']])), `The $${a}x$ must multiply both terms.`], [m(sum([[a * b, 'x^2'], [a * c, '']])), 'The second term is missing its $x$.'], [m(sum([[a + b, 'x^2'], [a + c || 1, 'x']])), 'This adds the coefficients instead of multiplying.']],
      ex: `Distribute: $${a}x \\cdot ${b}x = ${a * b}x^2$ and $${a}x \\cdot ${c < 0 ? '(' + c + ')' : c} = ${a * c}x$.` };
  });
  add('eqex', 2, 'factor', function (r) {
    var a = r.i(2, 5), p = r.nz(-7, 7), q = r.nz(-7, 7), b = a * q + p; if (!b || h.gcd(a, p) > 1 || p === q) return null;
    var E = function (s, t) { return m(`(${lin(a, s)})(${lin(1, t)})`); };
    return { q: `Which expression is equivalent to $${quad(a, b, p * q)}$?`, c: E(p, q), ok: (a + p) * (1 + q) === a + b + p * q,
      w: [[E(-p, -q), 'The middle term has the wrong sign.'], [E(q, p), 'Swapping the constants changes the middle term.'], [E(p, -q), 'The constant term has the wrong sign.']],
      ex: `Multiply to check: $(${lin(a, p)})(${lin(1, q)}) = ${sum([[a, 'x^2'], [a * q, 'x'], [p, 'x'], [p * q, '']])} = ${quad(a, b, p * q)}$.` };
  });
  add('eqex', 2, 'exponent', function (r) {
    var n = r.of([2, 3, 4, 5]), p = r.i(2, 11); if (p % n === 0) return null;
    var k = r.of([2, 3]), c = Math.pow(k, n), R = function (i, e) { return i === 2 ? `\\sqrt{${e}}` : `\\sqrt[${i}]{${e}}`; };
    return { q: `Which expression is equivalent to $${R(n, `${c}x^{${p}}`)}$, where $x > 0$?`, c: m(`${k}x^{\\frac{${p}}{${n}}}`), ok: Math.abs(Math.pow(c * Math.pow(1.7, p), 1 / n) - k * Math.pow(1.7, p / n)) < 1e-6,
      w: [[m(`${k}x^{\\frac{${n}}{${p}}}`), 'This flips the exponent. The root goes in the denominator.'], [m(`${c}x^{\\frac{${p}}{${n}}}`), 'The root must be applied to the coefficient too.'], [m(`${k}x^{${p * n}}`), 'This multiplies by the root instead of dividing.']],
      ex: `Take the root of each factor: $${R(n, c)} = ${k}$ and $${R(n, `x^{${p}}`)} = x^{\\frac{${p}}{${n}}}$.` };
  });
  add('eqex', 2, 'fractions', function (r) {
    var a = r.i(2, 9), b = r.i(2, 9), p = r.i(1, 7); if (a === b) return null;
    return { q: `Which expression is equivalent to $\\frac{${a}}{x} + \\frac{${b}}{x + ${p}}$, where $x > 0$?`, c: m(`\\frac{${lin(a + b, a * p)}}{x(x + ${p})}`), ok: Math.abs(a / 3 + b / (3 + p) - ((a + b) * 3 + a * p) / (3 * (3 + p))) < 1e-9,
      w: [[m(`\\frac{${a + b}}{x(x + ${p})}`), 'The numerators must be rewritten over the common denominator first.'], [m(`\\frac{${a + b}}{2x + ${p}}`), 'You cannot add denominators.'], [m(`\\frac{${lin(a + b, b * p)}}{x(x + ${p})}`), `The $${p}$ multiplies $${a}$, not $${b}$.`]],
      ex: `The common denominator is $x(x + ${p})$: $\\frac{${a}(x + ${p}) + ${b}x}{x(x + ${p})} = \\frac{${lin(a + b, a * p)}}{x(x + ${p})}$.` };
  });
  add('eqex', 3, 'identity', function (r) {
    var a = r.i(2, 6), b = r.nz(-7, 7), c = r.i(2, 6), d = r.nz(-7, 7), mid = a * d + b * c; if (!mid) return null;
    return { q: `$$(${lin(a, b)})(px ${sg(d)}) = ${a * c}x^2 + qx ${sg(b * d)}$$The given equation is true for all values of $x$, where $p$ and $q$ are constants. What is the value of $q$?`, a: mid, ok: (a * 2 + b) * (c * 2 + d) === a * c * 4 + mid * 2 + b * d,
      ex: `Match the $x^2$ terms: $${a}p = ${a * c}$, so $p = ${c}$. The $x$ terms are $${a}x(${d}) + (${b})(${c}x) = ${sum([[mid, 'x']])}$, so $q = ${num(mid)}$.` };
  });
  add('eqex', 3, 'quotient', function (r) {
    var a = r.i(2, 6), b = r.nz(-6, 6), k = r.i(2, 7), R = r.nz(-9, 9); // ax^2+... over (x + k) = ax + b + R/(x+k)
    var B1 = a * k + b, C = b * k + R; if (!B1 || !C) return null;
    return { q: `The expression $\\frac{${quad(a, B1, C)}}{x + ${k}}$ is equivalent to $${lin(a, b)} + \\frac{R}{x + ${k}}$, where $R$ is a constant and $x \\ne -${k}$. What is the value of $R$?`, c: R, ok: Math.abs((a * 9 + B1 * 3 + C) / (3 + k) - (a * 3 + b + R / (3 + k))) < 1e-9,
      w: [[-R, 'This has the wrong sign.'], [C, 'This is the constant term of the numerator.'], [b * k, `This is the constant term of $(x + ${k})(${lin(a, b)})$.`]],
      ex: `Multiply by $x + ${k}$: $${quad(a, B1, C)} = (${lin(a, b)})(x + ${k}) + R$. Substitute $x = -${k}$ so the product is $0$: $R = ${a}(${k * k}) ${sg(B1)}(-${k}) ${sg(C)} = ${num(R)}$.` };
  });
  add('eqex', 3, 'rational', function (r) {
    var a = r.i(2, 4), n = r.of([3, 4, 5, 6]), k = r.of([2, 3, 4, 5]), base = a; // (x^(1/n))^k * x^(j)
    var j = r.i(1, 3), e = frac(k + j * n, n); if (e.d === 1) return null;
    return { q: `The expression $\\left(\\sqrt[${n}]{x}\\right)^{${k}} \\cdot x^{${j}}$ is equivalent to $x^{a}$, where $a$ is a constant and $x > 1$. What is the value of $a$?`, a: e, ok: Math.abs(Math.pow(Math.pow(2, 1 / n), k) * Math.pow(2, j) - Math.pow(2, h.val(e))) < 1e-9,
      ex: `$\\left(\\sqrt[${n}]{x}\\right)^{${k}} = x^{\\frac{${k}}{${n}}}$. Multiplying powers adds exponents: $\\frac{${k}}{${n}} + ${j} = ${num(e)}$.` };
  });
})(typeof window !== 'undefined' ? window : globalThis);
