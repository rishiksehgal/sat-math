/* Question types used only by the practice tests, never by the question bank.
   They exist so that no two practice tests share a question type (see tests.js).
   Same format as the bank files; see core.js. */
(function (root) {
  'use strict';
  var B = root.Bank, Fig = root.Fig, h = B.h, frac = h.frac, num = h.num, usd = h.usd, cm = h.cm, lin = h.lin, quad = h.quad, sum = h.sum, sys = h.sys, par = h.par, off = h.off;
  function add(skill, level, key, make) { B.add(skill, level, 'T' + key, make, { test: true }); }
  function m(s) { return '$' + s + '$'; }
  function pt(x, y) { return m('(' + num(x) + ', ' + num(y) + ')'); }
  function near(a, b) { return Math.abs(a - b) < 1e-9; }
  function pw(v, n) { return n === 1 ? v : v + '^{' + n + '}'; }
  function pi(x) { return h.val(x) === 1 ? '\\pi' : num(x) + '\\pi'; }
  function pl(n, one) { return '$' + n + '$ ' + one + (n === 1 ? '' : 's'); }
  function both(a, b) { return '$$\\begin{aligned}' + a + '\\\\' + b + '\\end{aligned}$$'; }
  function pm(n) { return n < 0 ? '- ' + num(-n) : '+ ' + num(n); }

  /* ================= Algebra, easy ================= */
  add('lin1', 1, 'triangle', function (r) {
    var t = r.i(5, 20), x = r.i(6, 24), P = 2 * x + t; if (2 * x <= t || x === t) return null;
    return { q: `Two sides of a triangle each have a length of $x$ inches. The third side has a length of $${t}$ inches, and the perimeter of the triangle is $${P}$ inches. What is the value of $x$?`, c: x, ok: x + x + t === P,
      w: [[P - t, 'This is the length of the two equal sides added together.'], [x + t, 'This adds the third side to the perimeter instead of subtracting it.'], [frac(P, 2), 'This halves the whole perimeter without removing the third side.']],
      ex: `The perimeter gives $2x + ${t} = ${P}$. Subtract $${t}$: $2x = ${P - t}$. Divide by $2$: $x = ${x}$.` };
  });
  add('lin1', 1, 'words', function (r) {
    var a = r.i(3, 9), b = r.i(2, 12), x = b + r.i(2, 12), c = a * (x - b); if (a === b) return null;
    return { q: `When a number $x$ is decreased by $${b}$ and the result is multiplied by $${a}$, the final value is $${c}$. Which equation represents this situation?`, c: m(`${a}(x - ${b}) = ${c}`), ok: (x - b) * a === c,
      w: [[m(`${a}x - ${b} = ${c}`), 'This multiplies first and subtracts afterward.'], [m(`${b}(x - ${a}) = ${c}`), 'This swaps the two numbers.'], [m(`${a}(x + ${b}) = ${c}`), 'This increases the number instead of decreasing it.']],
      ex: `Decreasing $x$ by $${b}$ gives $x - ${b}$. Multiplying that whole result by $${a}$ gives $${a}(x - ${b})$, which equals $${c}$.` };
  });
  add('lin1', 1, 'over', function (r) {
    var a = r.i(2, 9), k = r.i(2, 9), b = r.nz(-9, 12), c = k + b;
    return { q: `$$${sum([[1, `\\frac{x}{${a}}`], [b, '']])} = ${num(c)}$$What value of $x$ is the solution to the given equation?`, c: a * k, ok: near(a * k / a + b, c),
      w: [[k, `This is the value of $\\frac{x}{${a}}$, not of $x$.`], [a * c, `This multiplies by $${a}$ before moving the constant term.`], [a * (c + b), 'This moves the constant term the wrong way.']],
      ex: `${b > 0 ? 'Subtract' : 'Add'} $${Math.abs(b)}$ ${b > 0 ? 'from' : 'to'} both sides: $\\frac{x}{${a}} = ${k}$. Multiply both sides by $${a}$: $x = ${a * k}$.` };
  });
  add('lin1', 1, 'times', function (r) {
    var k = r.i(2, 5), n = r.i(8, 30), T = (k + 1) * n, w = ['', '', 'twice', 'three times', 'four times', 'five times'][k];
    var c = r.of([['Priya read', 'pages', 'Leo', 'did Leo read'], ['Marcus planted', 'seeds', 'Ivy', 'did Ivy plant'], ['Elena scored', 'points', 'Sam', 'did Sam score']]);
    return { q: `${c[0]} ${w} as many ${c[1]} as ${c[2]}. Together, their total was $${T}$ ${c[1]}. How many ${c[1]} ${c[3]}?`, c: n, ok: n + k * n === T,
      w: [[k * n, 'This is the larger of the two amounts.'], [frac(T, k), `This divides the total by $${k}$, but the total is made of $${k + 1}$ equal parts.`], [T - k, `This subtracts $${k}$ from the total.`]],
      ex: `Let $n$ be the smaller amount. Then $n + ${k}n = ${T}$, so $${k + 1}n = ${T}$ and $n = ${n}$.` };
  });
  add('linf', 1, 'rule', function (r) {
    var a = r.nz(-8, 9), b = r.nz(-12, 15); if (Math.abs(a) < 2 || Math.abs(a) === Math.abs(b)) return null;
    return { q: `For the linear function $f$, $f(0) = ${b}$, and the value of $f(x)$ ${a > 0 ? 'increases' : 'decreases'} by $${Math.abs(a)}$ each time $x$ increases by $1$. Which equation defines $f$?`, c: m('f(x) = ' + lin(a, b)), ok: a * 0 + b === b && a * 5 + b - (a * 4 + b) === a,
      w: [[m('f(x) = ' + lin(b, a)), 'This swaps the rate of change and the starting value.'], [m('f(x) = ' + lin(-a, b)), 'This has the wrong direction of change.'], [m('f(x) = ' + lin(a, -b)), `This gives $f(0) = ${-b}$.`]],
      ex: `The change in $f(x)$ for each increase of $1$ in $x$ is the slope, $${a}$. The value $f(0) = ${b}$ is the constant term. So $f(x) = ${lin(a, b)}$.` };
  });
  add('linf', 1, 'gap', function (r) {
    var a = r.i(2, 9), b = r.nz(-15, 20), q = r.i(1, 6), p = q + r.i(2, 6);
    return { q: `The function $f$ is defined by $f(x) = ${lin(a, b)}$. What is the value of $f(${p}) - f(${q})$?`, c: a * (p - q), ok: (a * p + b) - (a * q + b) === a * (p - q),
      w: [[a * (p - q) + b, 'The constant term appears in both values, so it cancels when you subtract.'], [p - q, 'This subtracts the inputs instead of the outputs.'], [a * (p + q) + 2 * b, 'This adds the two values instead of subtracting.']],
      ex: `$f(${p}) = ${num(a * p + b)}$ and $f(${q}) = ${num(a * q + b)}$. The difference is $${num(a * p + b)} - ${par(a * q + b)} = ${a * (p - q)}$. (It is also the slope times the change in $x$: $${a}(${p - q})$.)` };
  });
  add('linf', 1, 'direct', function (r) {
    var k = r.of([12, 15, 18, 24, 45, 55, 60]), t = r.i(3, 8), d = k * t, c = r.of([['A train travels at a constant speed. It covers', 'miles', 'D', 'the distance, in miles, the train covers'], ['A printer works at a constant rate. It prints', 'pages', 'P', 'the number of pages it prints'], ['A hose runs at a constant rate. It releases', 'gallons', 'G', 'the amount of water, in gallons, it releases']]);
    return { q: `${c[0]} $${d}$ ${c[1]} in $${t}$ hours. Which function gives ${c[3]} in $h$ hours?`, c: m(`${c[2]}(h) = ${k}h`), ok: k * t === d,
      w: [[m(`${c[2]}(h) = ${d}h`), `This uses the total for $${t}$ hours as the amount for each hour.`], [m(`${c[2]}(h) = \\frac{h}{${k}}`), 'This divides by the rate instead of multiplying.'], [m(`${c[2]}(h) = h + ${k}`), 'This adds the rate once instead of once per hour.']],
      ex: `The rate is $\\frac{${d}}{${t}} = ${k}$ per hour. After $h$ hours the total is $${k}h$.` };
  });
  add('linxy', 1, 'onpoint', function (r) {
    var a = r.i(2, 6), b = r.nz(-9, 9), x = r.nz(-4, 5), y = a * x + b; if (a * y + b === x || y === 0) return null;
    return { q: `Which point $(x, y)$ lies on the graph of $y = ${lin(a, b)}$ in the $xy$-plane?`, c: pt(x, y), ok: y - a * x === b,
      w: [[pt(y, x), 'This reverses the $x$- and $y$-coordinates.'], [pt(x + 1, y), `When $x = ${x + 1}$, $y = ${num(a * (x + 1) + b)}$.`], [pt(x, a * x - b), 'This has the wrong sign on the constant term.']],
      ex: `Substitute each $x$-coordinate. When $x = ${x}$, $y = ${a}(${x}) ${pm(b)} = ${num(y)}$, so $(${x}, ${num(y)})$ is on the line.` };
  });
  add('linxy', 1, 'slopeint', function (r) {
    var p = r.nz(-7, 7), q = r.i(2, 7), b = r.nz(-9, 9); if (Math.abs(p) < 2 || h.gcd(p, q) > 1) return null;
    var eq = function (s, c) { return m('y = ' + sum([[s, 'x'], [c, '']])); };
    return { q: `A line in the $xy$-plane has a slope of $${num(frac(p, q))}$ and passes through the point $(0, ${b})$. Which equation represents this line?`, c: eq(frac(p, q), b), ok: near((p / q * q + b) - b, p),
      w: [[eq(frac(q, p), b), 'This uses the reciprocal of the slope.'], [eq(frac(-p, q), b), 'This has the wrong sign on the slope.'], [eq(frac(p, q), -b), `This line passes through $(0, ${-b})$.`]],
      ex: `In $y = mx + b$, $m$ is the slope and $b$ is the $y$-coordinate of the $y$-intercept. Here $m = ${num(frac(p, q))}$ and $b = ${b}$.` };
  });
  add('linxy', 1, 'term', function (r) {
    var a = r.i(3, 8), b = a + r.i(3, 9), x = r.i(4, 12), y = r.i(3, 11), c = r.of([
      ['A florist makes $x$ small bouquets and $y$ large bouquets.', 'the total number of roses the florist uses', 'roses in the large bouquets', 'large bouquets', 'roses in each large bouquet', 'roses in all of the bouquets'],
      ['A school rents $x$ vans and $y$ buses.', 'the total number of seats on the vehicles', 'seats on the buses', 'buses', 'seats on each bus', 'seats on all of the vehicles'],
      ['A baker fills $x$ small boxes and $y$ large boxes.', 'the total number of rolls the baker packs', 'rolls in the large boxes', 'large boxes', 'rolls in each large box', 'rolls in all of the boxes']]);
    return { q: `${c[0]} The equation $${a}x + ${b}y = ${a * x + b * y}$ represents ${c[1]}. What is the best interpretation of $${b}y$ in this context?`, c: `The total number of ${c[2]}`, ok: a * x + b * y - a * x === b * y,
      w: [[`The number of ${c[3]}`, 'That is $y$ alone.'], [`The number of ${c[4]}`, `That is $${b}$ alone.`], [`The total number of ${c[5]}`, `That is $${a * x + b * y}$.`]],
      ex: `$${b}$ is the number of ${c[4]}, and $y$ is the number of ${c[3]}. Their product, $${b}y$, is the total number of ${c[2]}.` };
  });
  add('sys', 1, 'graphed', function (r) {
    var p = r.nz(-4, 4), q = r.nz(-4, 4), s = r.mix([1, 2, -1, -2, .5, -.5]).slice(0, 2); if (Math.abs(p) === Math.abs(q)) return null;
    return { fig: Fig.plane({ x: [-6, 6, 1], y: [-6, 6, 1], fns: s.map(function (k) { return function (x) { return k * (x - p) + q; }; }), label: 'Two lines in the xy-plane' }), q: 'The graph of a system of two linear equations is shown. What is the solution $(x, y)$ to the system?', c: pt(p, q), ok: s[0] !== s[1],
      w: [[pt(q, p), 'This reverses the $x$- and $y$-coordinates.'], [pt(-p, q), 'This has the wrong sign on the $x$-coordinate.'], [pt(p, -q), 'This has the wrong sign on the $y$-coordinate.']],
      ex: `The solution is the point where the two lines cross. The lines cross at $(${p}, ${q})$.` };
  });
  add('sys', 1, 'more', function (r) {
    var s = r.i(8, 40), d = r.i(3, 15), T = 2 * s + d, c = r.of([['A club has', 'members, and each one is a junior or a senior.', 'juniors', 'seniors'], ['A parking lot holds', 'vehicles, and each one is a car or a truck.', 'cars', 'trucks'], ['A shelf holds', 'books, and each one is a novel or a biography.', 'novels', 'biographies']]);
    return { q: `${c[0]} $${T}$ ${c[1]} There are $${d}$ more ${c[2]} than ${c[3]}. How many ${c[2]} are there?`, c: s + d, ok: (s + d) + s === T,
      w: [[s, `This is the number of ${c[3]}.`], [T - d, `This subtracts $${d}$ from the total but does not split what is left.`], [frac(T, 2), 'This assumes the two groups are the same size.']],
      ex: `Let $x$ be the number of ${c[2]} and $y$ the number of ${c[3]}. Then $x + y = ${T}$ and $x - y = ${d}$. Adding the equations gives $2x = ${T + d}$, so $x = ${s + d}$.` };
  });
  add('ineq', 1, 'bounds', function (r) {
    var c = r.of([['The temperature $t$, in degrees Celsius, in a greenhouse must be', 't', 14, 20, 24, 32], ['The mass $w$, in grams, of a letter in one price group must be', 'w', 20, 50, 60, 100], ['The height $k$, in inches, of a rider on a small roller coaster must be', 'k', 36, 42, 48, 60]]), lo = r.i(c[2], c[3]), hi = r.i(c[4], c[5]), v = c[1];
    return { q: `${c[0]} greater than $${lo}$ but no more than $${hi}$. Which inequality represents this situation?`, c: m(`${lo} < ${v} \\le ${hi}`), ok: lo < hi,
      w: [[m(`${lo} \\le ${v} < ${hi}`), `This allows $${lo}$ and leaves out $${hi}$, which is backward.`], [m(`${lo} < ${v} < ${hi}`), `"No more than $${hi}$" includes $${hi}$.`], [m(`${lo} \\le ${v} \\le ${hi}`), `"Greater than $${lo}$" does not include $${lo}$.`]],
      ex: `"Greater than $${lo}$" is $${v} > ${lo}$. "No more than $${hi}$" is $${v} \\le ${hi}$. Together: $${lo} < ${v} \\le ${hi}$.` };
  });
  add('ineq', 1, 'equiv', function (r) {
    var a = r.i(2, 8), b = r.nz(-15, 15), k = r.nz(-6, 9), c = a * k + b;
    return { q: `Which inequality is equivalent to $${lin(a, b)} \\ge ${num(c)}$?`, c: m('x \\ge ' + num(k)), ok: a * k + b >= c && a * (k - .1) + b < c && a * (k + .1) + b > c,
      w: [[m('x \\le ' + num(k)), `Dividing by a positive number, $${a}$, does not reverse the inequality.`], [m('x \\ge ' + num(frac(c + b, a))), 'This moves the constant term the wrong way.'], [m('x \\ge ' + num(a * k)), `This does not divide by $${a}$.`]],
      ex: `${b > 0 ? 'Subtract' : 'Add'} $${Math.abs(b)}$ ${b > 0 ? 'from' : 'to'} both sides: $${a}x \\ge ${num(c - b)}$. Divide by $${a}$, which is positive, so the sign stays the same: $x \\ge ${k}$.` };
  });

  /* ================= Algebra, medium ================= */
  add('lin1', 2, 'consecutive', function (r) {
    var e = r.coin(), n = 2 * r.i(4, 40) + (e ? 0 : 1), S = 3 * n + 6;
    return { q: `The sum of three consecutive ${e ? 'even' : 'odd'} integers is $${S}$. What is the greatest of the three integers?`, c: n + 4, ok: n + (n + 2) + (n + 4) === S,
      w: [[n, 'This is the least of the three integers.'], [n + 2, 'This is the middle integer.'], [n + 6, 'This is the next one after the greatest.']],
      ex: `Call the integers $n$, $n + 2$ and $n + 4$. Then $3n + 6 = ${S}$, so $n = ${n}$. The greatest is $${n} + 4 = ${n + 4}$.` };
  });
  add('lin1', 2, 'twofractions', function (r) {
    var a = r.i(2, 6), b = r.i(a + 1, 7), k = r.i(2, 5), c = k * (a + b); if (h.gcd(a, b) > 1) return null;
    return { q: `$$\\frac{x}{${a}} + \\frac{x}{${b}} = ${c}$$What value of $x$ is the solution to the given equation?`, c: a * b * k, ok: near(a * b * k / a + a * b * k / b, c),
      w: [[c * (a + b), 'This adds the denominators. Fractions need a common denominator instead.'], [c * a * b, `This multiplies by $${a * b}$ but does not divide by $${a + b}$.`], [k, `This divides $${c}$ by $${a + b}$ but does not multiply by $${a * b}$.`]],
      ex: `Multiply every term by $${a * b}$: $${b}x + ${a}x = ${c * a * b}$. So $${a + b}x = ${c * a * b}$ and $x = ${a * b * k}$.` };
  });
  add('linf', 2, 'losevalue', function (r) {
    var d = r.step(500, 3000, 250), n = r.i(3, 8), v1 = r.step(4000, 15000, 500), v0 = v1 + d * n, c = r.of(['delivery van', 'tractor', 'copy machine', 'food truck']), f = function (b, s, a) { return m(`V(t) = ${num(b)} ${s} ${num(a)}t`); };
    return { q: `A business bought a ${c} for ${usd(v0)}. Its value decreases by the same amount each year, and after $${n}$ years it is worth ${usd(v1)}. Which function gives the value $V(t)$, in dollars, of the ${c} $t$ years after it was bought?`, c: f(v0, '-', d), ok: v0 - d * n === v1,
      w: [[f(v0, '-', v0 - v1), `This takes away the whole $${n}$-year loss every year.`], [f(v1, '-', d), `This starts from the value after $${n}$ years.`], [f(v0, '+', d), 'This makes the value go up.']],
      ex: `The value falls by $${num(v0)} - ${num(v1)} = ${num(v0 - v1)}$ over $${n}$ years, which is $${num(d)}$ per year. Starting from $${num(v0)}$, $V(t) = ${num(v0)} - ${num(d)}t$.` };
  });
  add('linf', 2, 'speedgraph', function (r) {
    var a = r.of([20, 30, 40, 50, 60]), T = r.i(4, 7), D = a * T;
    return { fig: Fig.plane({ x: [0, 8, 1], y: [0, 8 * a, a], fns: [function (t) { return t <= T + 1e-9 ? a * (T - t) : NaN; }], xl: 'Time (hours)', yl: 'Miles from home' }), q: 'The graph shows the distance between a car and its home as the car drives home at a constant speed. What is the speed of the car, in miles per hour?', c: a, ok: near(D / T, a),
      w: [[D, 'This is the distance from home at the start.'], [T, 'This is the number of hours the drive takes.'], [frac(D, 8), 'This divides by the end of the horizontal axis, not by the time when the car reaches home.']],
      ex: `The car starts $${D}$ miles from home and reaches home, a distance of $0$, after $${T}$ hours. The speed is $\\frac{${D}}{${T}} = ${a}$ miles per hour.` };
  });
  add('linxy', 2, 'perpline', function (r) {
    var p = r.nz(-7, 7), q = r.i(2, 7), b = r.nz(-9, 9), c = r.nz(-9, 9); if (Math.abs(p) < 2 || h.gcd(p, q) > 1 || b === c) return null;
    var eq = function (s) { return m('y = ' + sum([[s, 'x'], [c, '']])); };
    return { q: `Line $\\ell$ is defined by $y = ${sum([[frac(p, q), 'x'], [b, '']])}$. Line $k$ is perpendicular to line $\\ell$ in the $xy$-plane and passes through the point $(0, ${c})$. Which equation defines line $k$?`, c: eq(frac(-q, p)), ok: near(p / q * (-q / p), -1),
      w: [[eq(frac(q, p)), 'This flips the slope but does not change its sign.'], [eq(frac(p, q)), 'This line is parallel to line $\\ell$.'], [eq(frac(-p, q)), 'This changes the sign of the slope but does not flip it.']],
      ex: `Perpendicular lines have slopes that multiply to $-1$. The slope of line $\\ell$ is $${num(frac(p, q))}$, so the slope of line $k$ is $${num(frac(-q, p))}$. Its $y$-intercept is $(0, ${c})$.` };
  });
  add('linxy', 2, 'rearrange', function (r) {
    var a = r.nz(-9, 9), b = r.i(2, 7), k = r.nz(-8, 8); if (Math.abs(a) < 2 || h.gcd(a, b) > 1) return null;
    var eq = function (s, c) { return m('y = ' + sum([[s, 'x'], [c, '']])); };
    return { q: `Which equation has the same graph in the $xy$-plane as $${sum([[a, 'x'], [b, 'y']])} = ${num(b * k)}$?`, c: eq(frac(-a, b), k), ok: near(a * 3 + b * (-a / b * 3 + k), b * k),
      w: [[eq(frac(a, b), k), `This does not change the sign of $${a}x$ when it moves to the other side.`], [eq(-a, k), `This divides only the constant by $${b}$.`], [eq(frac(-b, a), k), 'This flips the slope.']],
      ex: `Move the $x$ term: $${b}y = ${sum([[-a, 'x'], [b * k, '']])}$. Divide every term by $${b}$: $y = ${sum([[frac(-a, b), 'x'], [k, '']])}$.` };
  });
  add('linxy', 2, 'pointslope', function (r) {
    var s = r.nz(-6, 6), p = r.nz(-6, 7), q = r.nz(-9, 12); if (Math.abs(s) < 2) return null;
    return { q: `In the $xy$-plane, line $k$ has a slope of $${s}$ and passes through the point $(${p}, ${q})$. What is the $y$-coordinate of the $y$-intercept of line $k$?`, c: q - s * p, ok: s * p + (q - s * p) === q,
      w: [[q + s * p, 'This adds the slope term instead of subtracting it.'], [q, `This is the $y$-coordinate at $x = ${p}$, not at $x = 0$.`], [p - s * q, 'This swaps the coordinates of the point.']],
      ex: `Use $y = mx + b$ with the point: $${q} = ${s}(${p}) + b$. So $b = ${q} - ${par(s * p)} = ${num(q - s * p)}$.` };
  });
  add('sys', 2, 'coins', function (r) {
    var c = r.of([['nickels', 5, 'dimes', 10, '\\$0.05', '\\$0.10'], ['dimes', 10, 'quarters', 25, '\\$0.10', '\\$0.25'], ['nickels', 5, 'quarters', 25, '\\$0.05', '\\$0.25']]), a = r.i(6, 25), b = r.i(5, 22), N = a + b, V = c[1] * a + c[3] * b; if (a === b) return null;
    return { q: `A jar contains $${N}$ coins, all of them ${c[0]} (${c[4]} each) or ${c[2]} (${c[5]} each). The coins are worth a total of ${'\\$' + (V / 100).toFixed(2)}. How many ${c[2]} are in the jar?`, c: b, ok: c[1] * (N - b) + c[3] * b === V,
      w: [[a, `This is the number of ${c[0]}.`], [Math.floor(V / c[3]), `This treats every coin as one of the ${c[2]}.`], [b + 4, `With this many ${c[2]}, the total value would be too high.`]],
      ex: `If all $${N}$ coins were ${c[0]}, they would be worth $${num(c[1] * N)}$ cents. The jar holds $${num(V)}$ cents, which is $${num(V - c[1] * N)}$ more. Each of the ${c[2]} adds $${c[3] - c[1]}$ cents, so there are $${num(V - c[1] * N)} \\div ${c[3] - c[1]} = ${b}$ ${c[2]}.` };
  });
  add('sys', 2, 'prices', function (r) {
    var p = r.i(3, 9), g = r.i(5, 14), a = r.i(2, 5), b = r.i(1, 4), c = r.i(2, 4), d = r.i(2, 5), D = a * d - b * c; if (!D || p === g || a === c || b === d) return null;
    var X = a * p + b * g, Y = c * p + d * g, t = r.of([['bag of apples', 'bags of apples', 'jar of honey', 'jars of honey'], ['notebook', 'notebooks', 'calendar', 'calendars'], ['sandwich', 'sandwiches', 'salad', 'salads']]), n = function (k, i) { return `$${k}$ ${t[k === 1 ? i : i + 1]}`; };
    return { q: `At a store, ${n(a, 0)} and ${n(b, 2)} cost ${usd(X)}, while ${n(c, 0)} and ${n(d, 2)} cost ${usd(Y)}. What is the cost, in dollars, of one ${t[2]}?`, c: g, ok: near((a * Y - c * X) / D, g),
      w: [[p, `This is the cost of one ${t[0]}.`], [p + g, 'This is the cost of one of each item.'], [frac(X, a + b), 'This is the average cost of the items in the first purchase.']],
      ex: `Let $x$ and $y$ be the two prices: $${lin(a, 0)} + ${lin(b, 0, 'y')} = ${X}$ and $${lin(c, 0)} + ${lin(d, 0, 'y')} = ${Y}$. Multiply the first equation by $${c}$ and the second by $${a}$, then subtract to remove $x$: $${lin(Math.abs(D), 0, 'y')} = ${num(Math.abs(a * Y - c * X))}$. So $y = ${g}$.` };
  });
  add('ineq', 2, 'twolimits', function (r) {
    var a = r.i(3, 7), b = a + r.i(2, 7), N = r.step(20, 60, 5), M = N * a + r.step(40, 150, 10), c = r.of([['notebooks', 'binders'], ['pens', 'markers'], ['bottles of juice', 'bags of trail mix']]), one = 'x + y &', two = `${a}x + ${b}y &`;
    return { q: `Dana will buy $x$ ${c[0]} at ${usd(a)} each and $y$ ${c[1]} at ${usd(b)} each. Dana needs at least $${N}$ items in all and can spend no more than ${usd(M)}. Which system of inequalities represents this situation?`, c: both(one + `\\ge ${N}`, two + `\\le ${M}`), ok: N * a <= M,
      w: [[both(one + `\\le ${N}`, two + `\\ge ${M}`), 'Both inequality signs are reversed.'], [both(one + `\\le ${N}`, two + `\\le ${M}`), `"At least $${N}$ items" means $${N}$ or more.`], [both(one + `\\ge ${M}`, two + `\\le ${N}`), 'This swaps the number of items and the amount of money.']],
      ex: `The number of items is $x + y$, which must be at least $${N}$: $x + y \\ge ${N}$. The cost is $${a}x + ${b}y$, which can be at most $${M}$: $${a}x + ${b}y \\le ${M}$.` };
  });
  add('ineq', 2, 'needscore', function (r) {
    var s = [r.i(70, 96), r.i(70, 96), r.i(70, 96)], T = r.i(80, 90), x = 4 * T - s[0] - s[1] - s[2]; if (x < 65 || x > 100) return null;
    return { q: `A student scored $${s[0]}$, $${s[1]}$ and $${s[2]}$ on three quizzes. The student wants the mean of four quiz scores to be at least $${T}$. What is the least score the student can get on the fourth quiz?`, a: x, ok: (s[0] + s[1] + s[2] + x) / 4 >= T && (s[0] + s[1] + s[2] + x - 1) / 4 < T,
      ex: `The four scores must add up to at least $4(${T}) = ${4 * T}$. The first three add up to $${s[0] + s[1] + s[2]}$, so the fourth must be at least $${4 * T} - ${s[0] + s[1] + s[2]} = ${x}$.` };
  });

  /* ================= Algebra, hard ================= */
  add('lin1', 3, 'together', function (r) {
    var t = r.of([[3, 6, 2], [4, 12, 3], [6, 12, 4], [10, 15, 6], [6, 30, 5], [20, 30, 12], [12, 24, 8], [8, 24, 6], [5, 20, 4], [9, 18, 6]]), c = r.of([['pump', 'fill a tank'], ['printer', 'finish a large print job'], ['crew', 'paint a building']]);
    return { q: `Working alone, one ${c[0]} can ${c[1]} in $${t[0]}$ hours, and a second ${c[0]} can do the same job in $${t[1]}$ hours. Working together at these rates, how many hours do they need to ${c[1]}?`, c: t[2], ok: near(t[2] / t[0] + t[2] / t[1], 1),
      w: [[frac(t[0] + t[1], 2), 'This is the average of the two times. Together they must be faster than either one alone.'], [t[0] + t[1], 'This adds the times instead of the rates.'], [t[1] - t[0], 'This subtracts the times.']],
      ex: `In one hour the two complete $\\frac{1}{${t[0]}}$ and $\\frac{1}{${t[1]}}$ of the job. So $\\frac{t}{${t[0]}} + \\frac{t}{${t[1]}} = 1$. Solving gives $t = \\frac{${t[0] * t[1]}}{${t[0] + t[1]}} = ${t[2]}$.` };
  });
  add('linf', 3, 'innerinput', function (r) {
    var a = r.nz(-6, 7), b = r.nz(-9, 12), p = r.i(2, 6), q = r.i(p + 1, 12); if (Math.abs(a) < 2) return null;
    return { q: `The function $f$ satisfies $f(x + ${p}) = ${lin(a, b)}$ for all values of $x$. What is the value of $f(${q})$?`, c: a * (q - p) + b, ok: a * (q - p) + b === a * q + (b - a * p),
      w: [[a * q + b, `This substitutes $${q}$ for $x$, but the input of $f$ is $x + ${p}$.`], [a * (q + p) + b, `This adds $${p}$ to the input instead of subtracting it.`], [a * (q - p), 'This leaves off the constant term.']],
      ex: `For the input to be $${q}$, $x + ${p} = ${q}$, so $x = ${q - p}$. Then $f(${q}) = ${a}(${q - p}) ${pm(b)} = ${num(a * (q - p) + b)}$.` };
  });
  add('linxy', 3, 'perpcross', function (r) {
    var p = r.i(2, 7), q = r.i(2, 6), u = r.nz(-8, 9), v = q * r.nz(-4, 4), b = r.nz(-9, 9); if (h.gcd(p, q) > 1) return null;
    var x = u + p * v / q;
    return { q: `Line $j$ is defined by $y = ${sum([[frac(p, q), 'x'], [b, '']])}$. Line $k$ is perpendicular to line $j$ in the $xy$-plane and passes through the point $(${u}, ${v})$. What is the $x$-coordinate of the $x$-intercept of line $k$?`, a: x, ok: near(-q / p * (x - u) + v, 0),
      ex: `The slope of line $k$ is $${num(frac(-q, p))}$, so line $k$ is $y - ${par(v)} = ${num(frac(-q, p))}(x - ${par(u)})$. At the $x$-intercept, $y = 0$. Solving gives $x - ${par(u)} = ${num(p * v / q)}$, so $x = ${num(x)}$.` };
  });
  add('linxy', 3, 'findk', function (r) {
    var k = r.nz(-6, 9), s = r.i(2, 4), x2 = k + r.nz(-4, 5), y1 = k - s * (x2 - k); if (!x2 || !y1 || s * x2 + y1 === 0) return null;
    return { q: `In the $xy$-plane, a line with a slope of $${s}$ passes through the points $(k, ${num(y1)})$ and $(${num(x2)}, k)$, where $k$ is a constant. What is the value of $k$?`, c: k, ok: near((k - y1) / (x2 - k), s),
      w: [[frac(s * x2 + y1, s), 'This loses one of the $k$ terms when collecting like terms.'], [s * x2 + y1, `This does not divide by $${s + 1}$.`], [-k, 'This has a sign error.']],
      ex: `The slope is $\\frac{k - ${par(y1)}}{${num(x2)} - k} = ${s}$. So $k - ${par(y1)} = ${num(s * x2)} - ${s}k$, which gives $${s + 1}k = ${num(s * x2 + y1)}$ and $k = ${k}$.` };
  });
  add('sys', 3, 'coefficients', function (r) {
    var A = r.i(2, 7), C = r.i(2, 7), p = r.i(2, 6), q = r.nz(-5, 6), b0 = r.i(2, 6), a0 = r.i(2, 6); if (A === C || p === q || Math.abs(q) === 1) return null;
    return { q: `${sys(`ax + ${b0}y = ${num(A * p + b0 * q)}`, `${a0}x + by = ${num(a0 * p + C * q)}`)}In the given system of equations, $a$ and $b$ are constants. The solution to the system is $(${p}, ${q})$. What is the value of $a + b$?`, c: A + C, ok: A * p + b0 * q - b0 * q === A * p && (a0 * p + C * q - a0 * p) / q === C,
      w: [[A, 'This is the value of $a$ alone.'], [C, 'This is the value of $b$ alone.'], [A * C, 'This is the product $ab$.']],
      ex: `Substitute $x = ${p}$ and $y = ${q}$. The first equation becomes $${p}a ${pm(b0 * q)} = ${num(A * p + b0 * q)}$, so $a = ${A}$. The second becomes $${a0 * p} + ${par(q)}b = ${num(a0 * p + C * q)}$, so $b = ${C}$. Then $a + b = ${A + C}$.` };
  });
  add('sys', 3, 'fractions', function (r) {
    var a = r.i(2, 6), b = r.i(2, 6), u = r.i(2, 7), v = r.i(1, 7), x = a * u, y = b * v; if (a === b || x <= y) return null;
    return { q: `${sys(`\\frac{x}{${a}} + \\frac{y}{${b}} = ${u + v}`, `x - y = ${x - y}`)}The solution to the given system of equations is $(x, y)$. What is the value of $x$?`, c: x, ok: near(x / a + y / b, u + v),
      w: [[y, 'This is the value of $y$.'], [x + y, 'This is the value of $x + y$.'], [u, `This is the value of $\\frac{x}{${a}}$.`]],
      ex: `Multiply the first equation by $${a * b}$: $${b}x + ${a}y = ${num(a * b * (u + v))}$. From the second equation, $y = x - ${x - y}$. Substituting gives $${a + b}x = ${num(a * b * (u + v) + a * (x - y))}$, so $x = ${x}$.` };
  });
  add('ineq', 3, 'greatestn', function (r) {
    var s = r.i(2, 7), b = r.nz(-12, 15), c = r.i(20, 60), n = Math.ceil((c - b) / s) - 1;
    return { q: `In the $xy$-plane, the point $(n, ${c})$ is a solution to the inequality $y > ${lin(s, b)}$, where $n$ is an integer. What is the greatest possible value of $n$?`, a: n, ok: c > s * n + b && !(c > s * (n + 1) + b),
      ex: `Substitute the point: $${c} > ${lin(s, b, 'n')}$. So $${s}n < ${c - b}$, or $n < ${num(frac(c - b, s))}$. The greatest integer that works is $${n}$.` };
  });

  /* ================= Advanced Math, easy ================= */
  add('nlf', 1, 'product', function (r) {
    var a = r.i(2, 9), b = r.i(2, 9), c = r.i(1, 10); if (a === c || a === b) return null;
    return { q: `The function $f$ is defined by $f(x) = (x - ${a})(x + ${b})$. What is the value of $f(${c})$?`, c: (c - a) * (c + b), ok: c * c + (b - a) * c - a * b === (c - a) * (c + b),
      w: [[(c + a) * (c + b), `This uses $x + ${a}$ for the first factor.`], [(c - a) + (c + b), 'This adds the two factors instead of multiplying them.'], [(c + a) * (c - b), 'This switches the signs in the two factors.']],
      ex: `$f(${c}) = (${c} - ${a})(${c} + ${b}) = (${c - a})(${c + b}) = ${num((c - a) * (c + b))}$.` };
  });
  add('nlf', 1, 'yintgraph', function (r) {
    var a = r.of([1, -1]), p = r.of([-2, -1, 1, 2]), k = r.nz(-5, 5), y0 = a * p * p + k; if (!y0 || Math.abs(y0) > 5 || a * k > 1) return null;   // keep most of the curve in view
    return { fig: Fig.plane({ x: [-6, 6, 1], y: [-6, 6, 1], fns: [function (x) { return a * (x - p) * (x - p) + k; }] }), q: 'The graph of $y = f(x)$ is shown. What is the $y$-intercept of the graph?', c: pt(0, y0), ok: a * p * p + k === y0,
      w: [[pt(y0, 0), 'This reverses the coordinates. A $y$-intercept has an $x$-coordinate of $0$.'], [pt(p, k), 'This is the vertex of the parabola.'], [pt(0, k), 'This uses the height of the vertex.']],
      ex: `The $y$-intercept is where the graph crosses the $y$-axis, so $x = 0$. The curve crosses at $(0, ${y0})$.` };
  });
  add('nlf', 1, 'squaretable', function (r) {
    var a = r.i(1, 3), c = r.nz(-6, 9), f = function (s) { return m('f(x) = ' + s); }; if (Math.abs(c) === 1) return null;
    return { fig: Fig.table([['x', 'f(x)']].concat([1, 2, 3].map(function (x) { return [x, a * x * x + c]; }))), q: 'The table shows three values of $x$ and their corresponding values of $f(x)$. Which equation could define $f$?', c: f(quad(a, 0, c)), ok: [1, 2, 3].every(function (x) { return a * x * x + c - c === a * x * x; }),
      w: [[f(lin(3 * a, c - 2 * a)), 'This matches the first two rows but not the third.'], [f(quad(a, 0, -c)), 'This has the wrong sign on the constant term.'], [f(off('x', -c) + '^2'), 'This adds the constant before squaring.']],
      ex: `Test the rows. With $f(x) = ${quad(a, 0, c)}$: $f(1) = ${a + c}$, $f(2) = ${4 * a + c}$ and $f(3) = ${9 * a + c}$, which matches every row.` };
  });
  add('nlf', 1, 'halving', function (r) {
    var n = r.i(3, 5), k = r.i(3, 15), A = k * Math.pow(2, n), c = r.of([['milligrams of a medicine are in the bloodstream', 'milligrams remain', 'hour', 'hours'], ['grams of a substance are in a sample', 'grams remain', 'day', 'days'], ['players begin a tournament', 'players remain', 'round', 'rounds']]);
    return { q: `At first, $${A}$ ${c[0]}. After each ${c[2]}, half as many remain as before. How many ${c[1]} after $${n}$ ${c[3]}?`, c: k, ok: k * 2 ** n === A,
      w: [[frac(A, 2 * n), `This divides by $2 \\cdot ${n}$. Halving $${n}$ times divides by $2^{${n}}$.`], [2 * k, 'This is one halving too few.'], [frac(k, 2), 'This is one halving too many.']],
      ex: `Halving $${n}$ times divides the starting amount by $2^{${n}} = ${2 ** n}$. $${A} \\div ${2 ** n} = ${k}$.` };
  });
  add('nlf', 1, 'kind', function (r) {
    var up = r.coin(), exp = r.coin(), p = r.i(3, 12), d = r.step(20, 90, 5), S = r.step(1200, 4800, 100), names = { 11: 'Increasing exponential', 10: 'Increasing linear', '01': 'Decreasing exponential', '00': 'Decreasing linear' }, key = (up ? '1' : '0') + (exp ? '1' : '0');
    return { q: `A town had $${num(S)}$ ${r.of(['registered bicycles', 'library visitors a week', 'trees in its parks'])} in 2020. Each year after that, the number ${up ? 'increased' : 'decreased'} by ${exp ? `$${p}\\%$ of the previous year's number` : `$${d}$`}. Which type of function best models the number as a function of time?`, c: names[key], ok: true,
      w: Object.keys(names).filter(function (k) { return k !== key; }).map(function (k) { return [names[k], k[0] !== key[0] ? `The number ${up ? 'goes up' : 'goes down'} each year.` : exp ? 'The amount of change is a percent of the previous number, so it is not the same every year.' : 'The amount of change is the same every year, so the graph is a line.']; }),
      ex: exp ? `Changing by the same percent each year means multiplying by the same factor, $${num((100 + (up ? p : -p)) / 100)}$, each year. That is ${up ? 'an increasing' : 'a decreasing'} exponential function.` : `Changing by the same amount, $${d}$, each year is a constant rate of change. That is ${up ? 'an increasing' : 'a decreasing'} linear function.` };
  });
  add('nlf', 1, 'absvalue', function (r) {
    var d = r.i(2, 9), c = r.i(1, 6), a = c + d, b = r.i(2, 9); if (b === d) return null;
    return { q: `The function $f$ is defined by $f(x) = |x - ${a}| + ${b}$. What is the value of $f(${c})$?`, c: d + b, ok: Math.abs(c - a) + b === d + b,
      w: [[b - d, 'This does not take the absolute value.'], [c + a + b, `This adds $${a}$ inside the absolute value.`], [d, `This leaves off the $${b}$ outside the absolute value.`]],
      ex: `$|${c} - ${a}| = |${-d}| = ${d}$. Then $f(${c}) = ${d} + ${b} = ${d + b}$.` };
  });
  add('nleq', 1, 'cube', function (r) {
    var x = r.nz(-6, 6), b = r.nz(-20, 30), X = x * x * x; if (Math.abs(x) < 2) return null;
    return { q: `$$${sum([[1, 'x^3'], [b, '']])} = ${num(X + b)}$$What is the real solution to the given equation?`, c: x, ok: x ** 3 + b === X + b,
      w: [[X, 'This is the value of $x^3$.'], [frac(X, 3), 'This divides by $3$ instead of taking the cube root.'], [-x, 'This has the wrong sign. The cube of a negative number is negative.']],
      ex: `${b > 0 ? 'Subtract' : 'Add'} $${Math.abs(b)}$ ${b > 0 ? 'from' : 'to'} both sides: $x^3 = ${num(X)}$. The cube root of $${num(X)}$ is $${x}$.` };
  });
  add('nleq', 1, 'plainroot', function (r) {
    var s = r.i(3, 12), b = r.i(2, 9);
    return { q: `$$\\sqrt{x} + ${b} = ${s + b}$$What value of $x$ is the solution to the given equation?`, c: s * s, ok: near(Math.sqrt(s * s) + b, s + b),
      w: [[s, 'This is the value of $\\sqrt{x}$, not of $x$.'], [2 * s, 'This doubles instead of squaring.'], [(s + b) * (s + b), `This squares before subtracting $${b}$.`]],
      ex: `Subtract $${b}$: $\\sqrt{x} = ${s}$. Square both sides: $x = ${s * s}$.` };
  });
  add('nleq', 1, 'underx', function (r) {
    var x = r.i(3, 12), b = r.i(3, 12), a = b * x; if (x === b) return null;
    return { q: `$$\\frac{${a}}{x} = ${b}$$What value of $x$ is the solution to the given equation?`, c: x, ok: a / x === b,
      w: [[a * b, 'This multiplies the two numbers instead of dividing.'], [frac(b, a), 'This is the reciprocal of the solution.'], [a - b, 'This subtracts instead of dividing.']],
      ex: `Multiply both sides by $x$: $${a} = ${b}x$. Divide by $${b}$: $x = ${x}$.` };
  });
  add('nleq', 1, 'formula', function (r) {
    var c = r.of([['d', 'r', 't', 'the distance $d$ traveled at speed $r$ for time $t$'], ['A', 'w', 'k', 'the area $A$ of a rectangle with width $w$ and length $k$'], ['V', 'I', 'R', 'the voltage $V$, current $I$ and resistance $R$ in a circuit'], ['F', 'm', 'a', 'the force $F$ on an object with mass $m$ and acceleration $a$'], ['E', 'P', 't', 'the energy $E$ used by a device with power $P$ in time $t$'], ['m', 'D', 'V', 'the mass $m$ of an object with density $D$ and volume $V$'], ['W', 'F', 's', 'the work $W$ done by a force $F$ over a distance $s$']]), sw = r.coin(), Y = c[sw ? 2 : 1], Z = c[sw ? 1 : 2], X = c[0];
    return { q: `The formula $${X} = ${c[1]}${c[2]}$ relates ${c[3]}, where all of the quantities are positive. Which equation correctly expresses $${Z}$ in terms of $${X}$ and $${Y}$?`, c: m(`${Z} = \\frac{${X}}{${Y}}`), ok: near(12 / 3 * 3, 12),
      w: [[m(`${Z} = ${X}${Y}`), `This multiplies by $${Y}$ instead of dividing.`], [m(`${Z} = \\frac{${Y}}{${X}}`), 'This fraction is upside down.'], [m(`${Z} = ${X} - ${Y}`), `$${Y}$ is multiplied by $${Z}$, so undo it by dividing, not subtracting.`]],
      ex: `$${Z}$ is multiplied by $${Y}$. Divide both sides of $${X} = ${c[1]}${c[2]}$ by $${Y}$ to get $${Z} = \\frac{${X}}{${Y}}$.` };
  });
  add('nleq', 1, 'nonzero', function (r) {
    var a = r.i(3, 25), k = r.i(1, 4);
    return { q: `$$${sum([[k, 'x^2']])} = ${k * a}x$$What is the nonzero solution to the given equation?`, c: a, ok: k * a * a === k * a * a,
      w: [[-a, 'This has the wrong sign.'], [frac(a, 2), 'This divides by $2$ because of the exponent.'], [a * a, 'This squares the solution.']],
      ex: `Because $x \\ne 0$, both sides can be divided by $${lin(k, 0)}$. That leaves $x = ${a}$.` };
  });
  add('nleq', 1, 'squarebinomial', function (r) {
    var a = r.i(2, 12), s = r.i(3, 11); if (s === a || 2 * a === 2 * s || a - s === s) return null;
    return { q: `$$(x - ${a})^2 = ${s * s}$$Which of the following is a solution to the given equation?`, c: a + s, ok: (a + s - a) ** 2 === s * s && (s - a) ** 2 !== s * s,
      w: [[s, `This is the value of $x - ${a}$, not of $x$.`], [s * s + a, 'This does not take the square root.'], [s - a, `This subtracts $${a}$ instead of adding it.`]].filter(function (w) { return (w[0] - a) * (w[0] - a) !== s * s; }),
      ex: `Take square roots: $x - ${a} = ${s}$ or $x - ${a} = -${s}$. So $x = ${a + s}$ or $x = ${a - s}$. Of these, only $${a + s}$ is a choice.` };
  });
  add('eqex', 1, 'squares', function (r) {
    var b = r.of([1, 1, 2, 3, 5]), a = r.i(2, 12); if (h.gcd(a, b) > 1) return null;
    var L = lin(b, a), M = lin(b, -a);
    return { q: `Which expression is equivalent to $${quad(b * b, 0, -a * a)}$?`, c: m(`(${L})(${M})`), ok: (b * 7 + a) * (b * 7 - a) === b * b * 49 - a * a,
      w: [[m(`(${M})^2`), 'Squaring this gives a middle term.'], [m(`(${L})^2`), `Squaring this gives a middle term and $+${a * a}$.`], [m(`(${lin(b, a * a)})(${lin(b, -1)})`), 'The middle terms do not cancel here.']],
      ex: `This is a difference of squares: $(${lin(b, 0)})^2 - ${a}^2 = (${L})(${M})$.` };
  });
  add('eqex', 1, 'multiply', function (r) {
    var a = r.nz(-9, 9), b = r.nz(-9, 9); if (a === b || a + b === 0 || a * b === a + b) return null;
    return { q: `Which expression is equivalent to $(${lin(1, a)})(${lin(1, b)})$?`, c: m(quad(1, a + b, a * b)), ok: (6 + a) * (6 + b) === 36 + 6 * (a + b) + a * b,
      w: [[m(quad(1, a * b, a + b)), 'This swaps the sum and the product.'], [m(quad(1, 0, a * b)), 'This leaves out the two middle terms.'], [m(quad(1, a + b, a + b)), 'The constant term is the product of the constants, not the sum.']],
      ex: `Multiply each term: $x^2 ${pm(b)}x ${pm(a)}x ${pm(a * b)} = ${quad(1, a + b, a * b)}$.`.replace(/([+-]) 1x/g, '$1 x') };
  });
  add('eqex', 1, 'monomials', function (r) {
    var p = r.i(2, 7), q = r.i(2, 7), a = r.i(2, 6), b = r.i(2, 7); if (a * b === a + b || p * q === p + q) return null;
    return { q: `Which expression is equivalent to $(${p}x^{${a}})(${q}x^{${b}})$?`, c: m(`${p * q}x^{${a + b}}`), ok: p * 2 ** a * q * 2 ** b === p * q * 2 ** (a + b),
      w: [[m(`${p * q}x^{${a * b}}`), 'Multiplying powers of the same base adds the exponents.'], [m(`${p + q}x^{${a + b}}`), 'The coefficients are multiplied, not added.'], [m(`${p + q}x^{${a * b}}`), 'Multiply the coefficients and add the exponents.']],
      ex: `Multiply the coefficients: $${p} \\cdot ${q} = ${p * q}$. Add the exponents: $${a} + ${b} = ${a + b}$.` };
  });
  add('eqex', 1, 'divide', function (r) {
    var k = r.i(2, 9), n = r.i(2, 6), b = r.i(2, 4), a = b + r.i(2, 5), d = r.i(1, 3), c = d + r.i(2, 4); if (k * n - n === k) return null;
    var e = function (K, X, Y) { return m(`${K}${pw('x', X)}${pw('y', Y)}`); };
    return { q: `Which expression is equivalent to $\\frac{${k * n}${pw('x', a)}${pw('y', c)}}{${n}${pw('x', b)}${pw('y', d)}}$, where $x$ and $y$ are positive?`, c: e(k, a - b, c - d), ok: near(k * n * 2 ** a * 3 ** c / (n * 2 ** b * 3 ** d), k * 2 ** (a - b) * 3 ** (c - d)),
      w: [[e(k, a + b, c + d), 'Dividing powers subtracts the exponents. This adds them.'], [e(k * n - n, a - b, c - d), 'The coefficients are divided, not subtracted.'], [e(k, a - b, c + d), 'The exponents of $y$ should be subtracted too.']],
      ex: `Divide the coefficients: $${k * n} \\div ${n} = ${k}$. Subtract the exponents: $${a} - ${b} = ${a - b}$ for $x$ and $${c} - ${d} = ${c - d}$ for $y$.` };
  });

  /* ================= Advanced Math, medium ================= */
  add('nlf', 2, 'decayfactor', function (r) {
    var p = r.i(6, 25), A = r.step(900, 4500, 100), c = r.of(['laptop', 'camera', 'motorcycle', 'piano']), g = 100 - p;
    return { q: `The function $V(t) = ${num(A)}(${num(g / 100)})^t$ models the value, in dollars, of a ${c} $t$ years after it was bought. What is the best interpretation of $${num(g / 100)}$ in this context?`, c: `Each year, the ${c} is worth $${g}\\%$ of what it was worth the year before.`, ok: near(A * (g / 100) ** 3 / (A * (g / 100) ** 2), g / 100),
      w: [[`Each year, the ${c} loses $${g}\\%$ of its value.`, `The ${c} keeps $${g}\\%$ of its value each year. It loses $${p}\\%$.`], [`Each year, the value of the ${c} decreases by \\$${(g / 100).toFixed(2)}.`, 'The factor multiplies the value. It is not subtracted from it.'], [`The ${c} is worth $${g}\\%$ of its original price for every value of $t$.`, 'That is true only when $t = 1$.']],
      ex: `Each time $t$ goes up by $1$, the value is multiplied by $${num(g / 100)}$, which is $${g}\\%$. So each year's value is $${g}\\%$ of the previous year's value.` };
  });
  add('nlf', 2, 'landing', function (r) {
    var k = r.i(2, 7), v = 16 * k;
    return { q: `A ball is kicked from the ground. Its height above the ground, in feet, $t$ seconds after it is kicked is modeled by $h(t) = -16t^2 + ${v}t$. According to the model, how many seconds after it is kicked does the ball hit the ground?${r.coin() ? '' : ' (Ignore any later bounces.)'}`, c: k, ok: -16 * k * k + v * k === 0,
      w: [[frac(k, 2), 'This is when the ball reaches its greatest height.'], [v, 'This is the starting speed, in feet per second.'], [16, 'This is a coefficient in the model, not a time.']],
      ex: `The ball is on the ground when $h(t) = 0$: $-16t^2 + ${v}t = 0$, or $-16t(t - ${k}) = 0$. So $t = 0$, which is the kick, or $t = ${k}$, which is the landing.` };
  });
  add('nlf', 2, 'maxfromzeros', function (r) {
    var a = r.nz(-6, 4), d = r.i(2, 5), b = a + 2 * d; if (!b) return null;
    return { q: `The function $f$ is defined by $f(x) = -${off('x', a)}${off('x', b)}$. What is the maximum value of $f(x)$?`, c: d * d, ok: -(a + d - a) * (a + d - b) === d * d,
      w: [[a + d, 'This is the value of $x$ where the maximum occurs.'], [-a * b, 'This is $f(0)$.'], [2 * d, 'This is the distance between the two $x$-intercepts.']],
      ex: `The $x$-intercepts are at $x = ${a}$ and $x = ${b}$. The maximum is halfway between them, at $x = ${a + d}$. $f(${a + d}) = -(${d})(${-d}) = ${d * d}$.` };
  });
  add('nlf', 2, 'growthtable', function (r) {
    var A = r.i(2, 8), b = r.i(2, 5), f = function (s) { return m('f(x) = ' + s); }; if (A === b) return null;
    return { fig: Fig.table([['x', 'f(x)']].concat([0, 1, 2].map(function (x) { return [x, A * b ** x]; }))), q: 'The table shows three values of $x$ and their corresponding values of $f(x)$, where $f$ is an exponential function. Which equation defines $f$?', c: f(`${A}(${b})^x`), ok: A * b * b === A * b ** 2,
      w: [[f(`${b}(${A})^x`), 'This swaps the starting value and the growth factor.'], [f(lin(A * (b - 1), A)), 'This linear function matches the first two rows but not the third.'], [f(`(${A * b})^x`), `This gives $f(0) = 1$, not $${A}$.`]],
      ex: `When $x = 0$, $f(0) = ${A}$, so the starting value is $${A}$. Each row is $${b}$ times the one before, so the growth factor is $${b}$.` };
  });
  add('nlf', 2, 'slide', function (r) {
    var p = r.nz(-8, 8), k = r.nz(-9, 9), g = function (H, K) { return m('g(x) = ' + sum([[1, off('x', H) + '^2'], [K, '']])); };
    return { q: `The graph of $f(x) = x^2$ in the $xy$-plane is shifted $${Math.abs(p)}$ ${Math.abs(p) === 1 ? 'unit' : 'units'} ${p > 0 ? 'right' : 'left'} and $${Math.abs(k)}$ ${Math.abs(k) === 1 ? 'unit' : 'units'} ${k > 0 ? 'up' : 'down'} to make the graph of $g$. Which equation defines $g$?`, c: g(p, k), ok: (p - p) ** 2 + k === k,
      w: [[g(-p, k), `This shifts the graph ${p > 0 ? 'left' : 'right'}. A shift to the right subtracts inside the parentheses.`], [g(p, -k), `This shifts the graph ${k > 0 ? 'down' : 'up'}.`], [g(-p, -k), 'Both shifts go the wrong way.']],
      ex: `The vertex moves from $(0, 0)$ to $(${p}, ${k})$. A parabola with that vertex is $g(x) = ${sum([[1, off('x', p) + '^2'], [k, '']])}$.` };
  });
  add('nlf', 2, 'bestprice', function (r) {
    var c = r.i(2, 8), x = r.i(6, 30), N = 2 * c * x, t = r.of(['concert ticket', 'phone case', 'museum pass']);
    return { q: `When the price of a ${t} is $p$ dollars, a company's revenue, in dollars, is modeled by $R(p) = p(${num(N)} - ${c}p)$. According to the model, what price, in dollars, gives the greatest revenue?`, c: x, ok: [x - 1, x + 1].every(function (p) { return p * (N - c * p) < x * (N - c * x); }),
      w: [[2 * x, 'At this price the revenue is $0$.'], [x * (N - c * x), 'This is the greatest revenue, not the price.'], [N / 2, `This halves $${num(N)}$ but does not divide by $${c}$.`]],
      ex: `$R(p) = 0$ when $p = 0$ and when $p = \\frac{${num(N)}}{${c}} = ${2 * x}$. The maximum is halfway between those, at $p = ${x}$.` };
  });
  add('nleq', 2, 'abssum', function (r) {
    var a = r.i(2, 5), x1 = r.i(2, 12), x2 = x1 - r.i(3, 14), b = a * (x1 + x2) / 2, c = a * (x1 - x2) / 2; if (b % 1 || b === 0 || x2 === 0 || x1 + x2 === x1) return null;
    return { q: `$$|${lin(a, -b)}| = ${c}$$What is the sum of the solutions to the given equation?`, c: x1 + x2, ok: Math.abs(a * x1 - b) === c && Math.abs(a * x2 - b) === c,
      w: [[x1, 'This is only the greater solution.'], [x2, 'This is only the lesser solution.'], [0, 'The two solutions are not opposites of each other.']],
      ex: `Either $${lin(a, -b)} = ${c}$, which gives $x = ${x1}$, or $${lin(a, -b)} = -${c}$, which gives $x = ${x2}$. The sum is $${num(x1 + x2)}$.` };
  });
  add('nleq', 2, 'proportion', function (r) {
    var c = r.i(2, 7), d = r.i(1, 5), k = r.i(1, 5), a = c + d, b = d * k, x = c * k; if (b === x) return null;
    return { q: `$$\\frac{${a}}{x + ${b}} = \\frac{${c}}{x}$$What value of $x$ is the solution to the given equation?`, c: x, ok: near(a / (x + b), c / x),
      w: [[-x, 'This has a sign error.'], [frac(c * b, a + c), `This adds $${c}x$ to both sides instead of subtracting it.`], [b, `At this value the left side is $${num(frac(a, 2 * b))}$ and the right side is $${num(frac(c, b))}$.`]],
      ex: `Cross multiply: $${a}x = ${c}(x + ${b})$. So $${a}x - ${c}x = ${c * b}$, or $${lin(d, 0)} = ${c * b}$, and $x = ${x}$. This does not make either denominator $0$.` };
  });
  add('nleq', 2, 'howmany', function (r) {
    var a = r.i(1, 4), b = r.nz(-12, 12), c = r.nz(-9, 16), D = b * b - 4 * a * c, want = r.i(0, 2), n = D > 0 ? 2 : D === 0 ? 1 : 0, names = ['Zero', 'Exactly one', 'Exactly two']; if (n !== want || Math.abs(b) === 1) return null;
    return { q: `$$${quad(a, b, c)} = 0$$How many distinct real solutions does the given equation have?`, c: names[n], ok: D === b * b - 4 * a * c,
      w: names.map(function (s, i) { return [s, `That would need a discriminant that is ${['negative', 'zero', 'positive'][i]}.`]; }).filter(function (x, i) { return i !== n; }).concat([['Infinitely many', 'A quadratic equation has at most two solutions.']]),
      ex: `The discriminant is $b^2 - 4ac = ${b * b} - ${par(4 * a * c)} = ${num(D)}$. Because it is ${['negative', 'zero', 'positive'][n]}, the equation has ${names[n].toLowerCase()} real solution${n === 1 ? '' : 's'}.` };
  });
  add('nleq', 2, 'garden', function (r) {
    var w = r.i(4, 14), k = r.i(2, 9), A = w * (w + k), c = r.of(['garden', 'poster', 'patio', 'banner']); if (w === k) return null;
    return { q: `The length of a rectangular ${c} is $${k}$ feet greater than its width. The area of the ${c} is $${A}$ square feet. What is the width, in feet, of the ${c}?`, c: w, ok: w * w + k * w - A === 0,
      w: [[w + k, 'This is the length.'], [2 * w + k, 'This is the length and width added together.'], [frac(A, k), `This divides the area by $${k}$, which is not the length.`]],
      ex: `If the width is $w$, then $w(w + ${k}) = ${A}$, or $w^2 + ${k}w - ${A} = 0$. This factors as $(w - ${w})(w + ${w + k}) = 0$. The width must be positive, so it is $${w}$.` };
  });
  add('nleq', 2, 'solveforr', function (r) {
    var a = r.i(2, 15), v = r.of([['S', 'r'], ['E', 'v'], ['A', 'x'], ['P', 'k']]), X = v[0], z = v[1];
    return { q: `The equation $${X} = ${a}${z}^2$ relates the positive numbers $${X}$ and $${z}$. Which equation correctly expresses $${z}$ in terms of $${X}$?`, c: m(`${z} = \\sqrt{\\frac{${X}}{${a}}}`), ok: near(Math.sqrt(a * 49 / a), 7),
      w: [[m(`${z} = \\frac{\\sqrt{${X}}}{${a}}`), `$${a}$ must be divided out before taking the square root.`], [m(`${z} = \\frac{${X}}{${2 * a}}`), 'This divides by $2$ instead of taking a square root.'], [m(`${z} = \\sqrt{${a}${X}}`), `This multiplies by $${a}$ instead of dividing.`]],
      ex: `Divide both sides by $${a}$: $\\frac{${X}}{${a}} = ${z}^2$. Because $${z}$ is positive, take the positive square root: $${z} = \\sqrt{\\frac{${X}}{${a}}}$.` };
  });
  add('eqex', 2, 'perfectsquare', function (r) {
    var a = r.i(1, 5), b = r.nz(-9, 9); if (h.gcd(a, b) > 1 || Math.abs(b) < 2) return null;
    return { q: `Which expression is equivalent to $${quad(a * a, 2 * a * b, b * b)}$?`, c: m(`(${lin(a, b)})^2`), ok: (a * 3 + b) ** 2 === a * a * 9 + 6 * a * b + b * b,
      w: [[m(`(${lin(a, b)})(${lin(a, -b)})`), 'This product has no $x$ term.'], [m(`(${lin(a, -b)})^2`), 'This gives the wrong sign on the $x$ term.'], [m(`(${lin(a, 2 * b)})^2`), `The constant term would be $${4 * b * b}$.`]],
      ex: `$${a * a === 1 ? 'x^2' : a * a + 'x^2'}$ is $(${lin(a, 0)})^2$ and $${b * b}$ is $(${b})^2$. The middle term is $2(${lin(a, 0)})(${b}) = ${lin(2 * a * b, 0)}$, so this is the perfect square $(${lin(a, b)})^2$.` };
  });
  add('eqex', 2, 'completesquare', function (r) {
    var p = r.nz(-9, 9), c = r.nz(-15, 20), k = c - p * p, f = function (H, K) { return m(sum([[1, off('x', -H) + '^2'], [K, '']])); }; if (!k || Math.abs(p) < 2) return null;
    return { q: `Which expression is equivalent to $${quad(1, 2 * p, c)}$?`, c: f(p, k), ok: (4 + p) ** 2 + k === 16 + 8 * p + c,
      w: [[f(p, c), `This does not subtract the extra $${p * p}$.`], [f(-p, k), 'This gives the wrong sign on the $x$ term.'], [f(2 * p, k), `This uses $${2 * p}$ instead of half of it.`]],
      ex: `Half of $${2 * p}$ is $${p}$, and $(${lin(1, p)})^2 = ${quad(1, 2 * p, p * p)}$. The constant should be $${c}$, not $${p * p}$, so add $${num(c)} - ${p * p} = ${num(k)}$.` };
  });
  add('eqex', 2, 'cancel', function (r) {
    var a = r.i(2, 9), b = r.i(1, 9), f = function (p, q) { return m(`\\frac{${lin(1, p)}}{${lin(1, q)}}`); }; if (a === b) return null;
    return { q: `Which expression is equivalent to $\\frac{${quad(1, 0, -a * a)}}{${quad(1, a + b, a * b)}}$, where $x > ${a}$?`, c: f(-a, b), ok: near((400 - a * a) / (400 + 20 * (a + b) + a * b), (20 - a) / (20 + b)),
      w: [[f(a, b), `This cancels the factor $x - ${a}$, which is not in the denominator.`], [f(-a, a), 'This cancels the wrong factor in the denominator.'], [f(-a, -b), `The other factor in the denominator is $x + ${b}$.`]],
      ex: `Factor both parts: $\\frac{(x + ${a})(x - ${a})}{(x + ${a})(x + ${b})}$. The factor $x + ${a}$ cancels, leaving $\\frac{x - ${a}}{x + ${b}}$.` };
  });
  add('eqex', 2, 'negativepower', function (r) {
    var a = r.i(1, 5), b = r.i(1, 6), c = r.i(2, 4); if (a === b || a + c === a * c && b + c === b * c) return null;
    return { q: `Which expression is equivalent to $\\left(x^{-${a}}${pw('y', b)}\\right)^{${c}}$, where $x$ and $y$ are positive?`, c: m(`\\frac{y^{${b * c}}}{x^{${a * c}}}`), ok: near((2 ** -a * 3 ** b) ** c, 3 ** (b * c) / 2 ** (a * c)),
      w: [[m(`x^{${a * c}}y^{${b * c}}`), 'This ignores the negative exponent.'], [m(`\\frac{y^{${b + c}}}{x^{${a + c}}}`), 'A power raised to a power multiplies the exponents. This adds them.'], [m(`\\frac{x^{${a * c}}}{y^{${b * c}}}`), 'The negative exponent belongs to $x$, so $x$ goes in the denominator.']],
      ex: `Multiply each exponent by $${c}$: $x^{-${a * c}}y^{${b * c}}$. A negative exponent means a reciprocal, so this is $\\frac{y^{${b * c}}}{x^{${a * c}}}$.` };
  });
  add('eqex', 2, 'sumdifference', function (r) {
    var s = r.i(6, 20), d = r.i(2, 5); if (s === d) return null;
    return { q: `If $x + y = ${s}$ and $x - y = ${d}$, what is the value of $x^2 - y^2$?`, c: s * d, ok: near(((s + d) / 2) ** 2 - ((s - d) / 2) ** 2, s * d),
      w: [[s + d, 'This adds the two values instead of multiplying them.'], [s * s - d * d, 'This squares the two values and subtracts.'], [d * d, 'This is $(x - y)^2$, which is not the same as $x^2 - y^2$.']],
      ex: `$x^2 - y^2 = (x + y)(x - y) = (${s})(${d}) = ${s * d}$.` };
  });

  /* ================= Advanced Math, hard ================= */
  add('nlf', 3, 'months', function (r) {
    var p = r.i(3, 18), g = num((100 + p) / 100), A = r.step(200, 900, 50), c = r.of(['members in a club', 'followers on an account', 'plants in a field']);
    return { q: `The function $P(t) = ${A}(${g})^t$ models the number of ${c} $t$ years after 2020. Which function models the number of ${c} $m$ months after 2020?`, c: m(`Q(m) = ${A}(${g})^{\\frac{m}{12}}`), ok: near(A * ((100 + p) / 100) ** (24 / 12), A * ((100 + p) / 100) ** 2),
      w: [[m(`Q(m) = ${A}(${g})^{12m}`), 'This grows by a full year\'s factor $12$ times every month.'], [m(`Q(m) = ${A}\\left(1 + \\frac{${num(p / 100)}}{12}\\right)^m`), 'Splitting the yearly percent into $12$ equal parts does not give the same total growth.'], [m(`Q(m) = \\frac{${A}}{12}(${g})^m`), 'This changes the starting number.']],
      ex: `There are $12$ months in a year, so $t = \\frac{m}{12}$. Substitute that into $P(t)$: $Q(m) = ${A}(${g})^{\\frac{m}{12}}$.` };
  });
  add('nlf', 3, 'yearlyrate', function (r) {
    var p = r.of([10, 20, 30, 40, 5]), g2 = +((1 + p / 100) ** 2).toFixed(4), A = r.step(300, 1200, 50), big = num(+((g2 - 1) * 100).toFixed(2));
    return { q: `$$f(t) = ${num(A)}(${num(g2)})^{\\frac{t}{2}}$$The function $f$ gives the number of visitors to a website $t$ years after it opened. By what percent does the number of visitors increase each year?`, c: m(`${p}\\%`), ok: near(Math.sqrt(g2), 1 + p / 100),
      w: [[m(`${big}\\%`), 'This is the percent increase over $2$ years.'], [m(`${num(+((g2 - 1) * 50).toFixed(3))}\\%`), 'Halving the two-year percent does not give the yearly percent, because growth compounds.'], [m(`${num(+(g2 * 100).toFixed(2))}\\%`), 'This is the two-year growth factor written as a percent.']],
      ex: `$(${num(g2)})^{\\frac{t}{2}} = (\\sqrt{${num(g2)}})^t = (${num(1 + p / 100)})^t$. Multiplying by $${num(1 + p / 100)}$ each year is an increase of $${p}\\%$.` };
  });
  add('nlf', 3, 'symmetry', function (r) {
    var p = r.i(-4, 3), q = p + r.i(4, 10), s = r.i(-6, 9), o = p + q - s; if (s === p || s === q || s === o || !(p + q) || s === 0 || o === 0) return null;
    return { q: `For the quadratic function $f$, $f(${p}) = f(${q})$. For which value of $x$ other than $${s}$ must $f(x) = f(${s})$?`, c: o, ok: near(Math.abs(o - (p + q) / 2), Math.abs(s - (p + q) / 2)),
      w: [[frac(p + q, 2), 'This is the $x$-coordinate of the vertex.'], [-s, 'This would be true only if the vertex were on the $y$-axis.'], [p + q, `This is the sum of $${p}$ and $${q}$.`]],
      ex: `A parabola is symmetric about its vertex. Because $f(${p}) = f(${q})$, the vertex is at $x = \\frac{${p} + ${q}}{2} = ${num(frac(p + q, 2))}$. The number the same distance from the vertex as $${s}$ is $${p + q} - ${par(s)} = ${o}$.` };
  });
  add('nlf', 3, 'scaleinput', function (r) {
    var a = r.i(2, 9), n = r.i(2, 4), k = r.i(2, 5); if (k ** n > 260 || k * n === k ** n) return null;
    return { q: `The function $f$ is defined by $f(x) = ${a}x^${n}$. For any positive number $c$, the value of $f(${k}c)$ is how many times the value of $f(c)$?`, c: k ** n, ok: a * (k * 3) ** n === k ** n * a * 3 ** n,
      w: [[k, `The input is multiplied by $${k}$, but it is then raised to a power.`], [k * n, 'This multiplies by the exponent instead of using it as a power.'], [a * k ** n, `The $${a}$ is in both values, so it cancels.`]],
      ex: `$f(${k}c) = ${a}(${k}c)^${n} = ${a} \\cdot ${k ** n}c^${n} = ${k ** n} \\cdot f(c)$.` };
  });
  add('nlf', 3, 'fromzeros', function (r) {
    var A = r.nz(-4, 4), p = r.nz(-6, 6), q = r.nz(-6, 7), x = r.nz(-5, 8), v = A * (x - p) * (x - q); if (p >= q || x === p || x === q || Math.abs(A) === 1 || Math.abs(p * q) === 1) return null;
    return { q: `The function $f$ is a quadratic function. In the $xy$-plane, the graph of $y = f(x)$ passes through the points $(${p}, 0)$, $(${q}, 0)$ and $(0, ${num(A * p * q)})$. What is the value of $f(${x})$?`, a: v, ok: A * x * x - A * (p + q) * x + A * p * q === v,
      ex: `The $x$-intercepts give $f(x) = a${off('x', p)}${off('x', q)}$. Substituting $(0, ${num(A * p * q)})$: $${num(p * q)}a = ${num(A * p * q)}$, so $a = ${A}$. Then $f(${x}) = ${A}(${x - p})(${x - q}) = ${num(v)}$.` };
  });
  add('nlf', 3, 'twopoints', function (r) {
    var b = r.i(2, 4), A = r.i(1, 7), p = r.i(1, 3), y1 = A * b ** p, y2 = y1 * b * b;
    return { q: `The function $f$ is defined by $f(x) = a \\cdot b^x$, where $a$ and $b$ are positive constants. If $f(${p}) = ${y1}$ and $f(${p + 2}) = ${num(y2)}$, what is the value of $f(${p + 3})$?`, c: y2 * b, ok: A * b ** (p + 3) === y2 * b,
      w: [[y2 + (y2 - y1) / 2, 'This treats the function as linear.'], [y2 * b * b, 'This multiplies by the growth factor for two steps instead of one.'], [y2 + b, 'This adds the growth factor instead of multiplying by it.']],
      ex: `From $x = ${p}$ to $x = ${p + 2}$ the value is multiplied by $b^2 = \\frac{${num(y2)}}{${y1}} = ${b * b}$, so $b = ${b}$. One more step gives $f(${p + 3}) = ${num(y2)} \\cdot ${b} = ${num(y2 * b)}$.` };
  });
  add('nleq', 3, 'greatestc', function (r) {
    var a = r.i(1, 5), b = r.i(5, 19), c = Math.ceil(b * b / (4 * a)) - 1;
    return { q: `$$${sum([[a, 'x^2'], [-b, 'x']])} + c = 0$$In the given equation, $c$ is an integer constant. The equation has two distinct real solutions. What is the greatest possible value of $c$?`, a: c, ok: b * b - 4 * a * c > 0 && b * b - 4 * a * (c + 1) <= 0,
      ex: `Two distinct real solutions require a positive discriminant: $${b * b} - ${4 * a}c > 0$. So $c < ${num(frac(b * b, 4 * a))}$. The greatest integer that works is $${c}$.` };
  });
  add('nleq', 3, 'surd', function (r) {
    var p = r.i(2, 9), c = r.nz(-9, 30), k = p * p - c; if (k < 2 || h.root2(k).k > 1 || c === k) return null;
    return { q: `$$${quad(1, -2 * p, c)} = 0$$One solution to the given equation can be written as $${p} + \\sqrt{k}$, where $k$ is a constant. What is the value of $k$?`, c: k, ok: near((p + Math.sqrt(k)) ** 2 - 2 * p * (p + Math.sqrt(k)) + c, 0),
      w: [[c, 'This is the constant term of the equation.'], [4 * k, 'This is the discriminant. It still has to be divided by $4$ when it comes out of the fraction.'], [p * p, `This leaves out the constant term $${c}$.`]],
      ex: `Complete the square: $(x - ${p})^2 = ${p * p} - ${par(c)} = ${k}$. So $x = ${p} \\pm \\sqrt{${k}}$, and $k = ${k}$.` };
  });
  add('nleq', 3, 'fourth', function (r) {
    var p = r.i(1, 5), q = r.i(p + 1, 8);
    return { q: `$$x^4 - ${p * p + q * q}x^2 + ${num(p * p * q * q)} = 0$$What is the greatest solution to the given equation?`, c: q, ok: q ** 4 - (p * p + q * q) * q * q + p * p * q * q === 0,
      w: [[q * q, 'This is the value of $x^2$, not of $x$.'], [p, 'This is a solution, but it is not the greatest one.'], [p * q, 'This is not a solution; check it in the equation.']].filter(function (w) { return w[0] !== q; }).concat(p === 1 ? [[q + 1, 'This is not a solution; check it in the equation.']] : []),
      ex: `Let $u = x^2$. Then $u^2 - ${p * p + q * q}u + ${num(p * p * q * q)} = 0$ factors as $(u - ${p * p})(u - ${q * q}) = 0$. So $x^2 = ${p * p}$ or $x^2 = ${q * q}$, and $x = \\pm ${p}$ or $x = \\pm ${q}$. The greatest is $${q}$.` };
  });
  add('nleq', 3, 'othersolution', function (r) {
    var a = r.i(2, 5), p = r.nz(-6, 8), q = r.nz(-7, 9), b = -a * (p + q); if (p === q || !b || p + q === q) return null;
    return { q: `$$${sum([[a, 'x^2'], [b, 'x']])} + k = 0$$In the given equation, $k$ is a constant. One solution to the equation is $x = ${p}$. What is the other solution?`, c: q, ok: near(a * q * q + b * q, a * p * p + b * p),
      w: [[p + q, 'This is the sum of the two solutions.'], [-q, 'This has a sign error.'], [a * p * q, 'This is the value of $k$.']],
      ex: `The solutions of $ax^2 + bx + c = 0$ add up to $-\\frac{b}{a}$, which here is $${num(p + q)}$. The other solution is $${num(p + q)} - ${par(p)} = ${q}$.` };
  });
  add('nleq', 3, 'sumofsquares', function (r) {
    var x = r.i(2, 9), y = r.i(2, 9), s = x + y, p = x * y; if (x === y) return null;
    return { q: `${sys(`x + y = ${s}`, `xy = ${p}`)}For the given system of equations, what is the value of $x^2 + y^2$?`, c: s * s - 2 * p, ok: x * x + y * y === s * s - 2 * p,
      w: [[s * s, 'This is $(x + y)^2$, which also includes the term $2xy$.'], [s * s - p, 'This subtracts $xy$ only once.'], [s * s + 2 * p, 'This adds $2xy$ instead of subtracting it.']],
      ex: `$(x + y)^2 = x^2 + 2xy + y^2$. So $x^2 + y^2 = ${s}^2 - 2(${p}) = ${s * s - 2 * p}$.` };
  });
  add('nleq', 3, 'excluded', function (r) {
    var a = r.i(2, 12), k = r.i(1, 5), t = k === 1 ? '' : k;
    return { q: `$$\\frac{${t}x^2}{x - ${a}} = \\frac{${k * a * a}}{x - ${a}}$$What are all of the solutions to the given equation?`, c: m(`-${a}`), ok: near(k * a * a / (-a - a), k * a * a / (-a - a)),
      w: [[m(a), 'This makes both denominators $0$, so it cannot be a solution.'], [`$-${a}$ and $${a}$`, `$${a}$ makes both denominators $0$, so it cannot be a solution.`], ['There is no solution.', `Check $x = -${a}$: both sides are equal.`]],
      ex: `The denominators match, so $${t}x^2 = ${k * a * a}$, which gives $x = ${a}$ or $x = -${a}$. But $x = ${a}$ makes the denominators $0$. The only solution is $-${a}$.` };
  });
  add('eqex', 3, 'factorgives', function (r) {
    var p = r.i(2, 9), q = r.i(2, 12); if (p === q) return null;
    return { q: `The expression $x + ${p}$ is a factor of $x^2 + kx - ${p * q}$, where $k$ is a constant. What is the value of $k$?`, c: p - q, ok: p * p - (p - q) * p - p * q === 0,
      w: [[q - p, 'This has the wrong sign.'], [p + q, 'This would need both constants in the factors to be positive.'], [-q, 'This is the constant in the other factor.']],
      ex: `The constants in the factors multiply to $-${p * q}$, so the other factor is $x - ${q}$. Then $(x + ${p})(x - ${q}) = ${quad(1, p - q, -p * q)}$, so $k = ${p - q}$.` };
  });
  add('eqex', 3, 'commonbinomial', function (r) {
    var a = r.i(2, 6), b = r.nz(-7, 7), c = r.nz(-9, 9), L = `(${lin(1, b)})`; if (a * b + c === 0 || b + c === 0 || a + c === 0 || Math.abs(c) === 1) return null;
    return { q: `Which expression is equivalent to $${sum([[a, L + '^2'], [c, L]])}$?`, c: m(`${L}(${lin(a, a * b + c)})`), ok: a * (5 + b) ** 2 + c * (5 + b) === (5 + b) * (5 * a + a * b + c),
      w: [[m(`${L}(${lin(a, b + c)})`), `This does not multiply $${b}$ by $${a}$.`], [m(sum([[a + c, L + '^2']])), 'The two terms have different powers, so their coefficients cannot be added.'], [m(`${L}(${lin(a, a * b - c)})`), 'This has the wrong sign on the last term.']],
      ex: `Factor out $${lin(1, b)}$: $${L}[${a}${L} ${pm(c)}]$. Inside the brackets, $${lin(a, a * b)} ${pm(c)} = ${lin(a, a * b + c)}$.` };
  });
  add('eqex', 3, 'subtractfractions', function (r) {
    var q = r.i(1, 6), p = q + r.i(1, 5), a = r.i(2, 9), D = quad(1, 0, -a * a), f = function (u, v) { return m(`\\frac{${lin(u, v)}}{${D}}`); };
    return { q: `Which expression is equivalent to $\\frac{${p}}{x - ${a}} - \\frac{${q}}{x + ${a}}$, where $x > ${a}$?`, c: f(p - q, a * (p + q)), ok: near(p / (20 - a) - q / (20 + a), ((p - q) * 20 + a * (p + q)) / (400 - a * a)),
      w: [[f(p - q, a * (p - q)), `This does not distribute the minus sign to $-${q * a}$.`], [f(p + q, a * (p - q)), 'This adds the fractions instead of subtracting.'], [m(`\\frac{${p - q}}{${D}}`), 'The numerators cannot be subtracted until the fractions have a common denominator.']],
      ex: `Use the common denominator $(x - ${a})(x + ${a}) = ${D}$. The numerator is $${p}(x + ${a}) - ${q}(x - ${a}) = ${lin(p, p * a)} - ${lin(q, 0)} + ${q * a} = ${lin(p - q, a * (p + q))}$.` };
  });
  add('eqex', 3, 'radicals', function (r) {
    var c = r.of([[2, 8], [3, 12], [2, 18], [5, 20], [3, 27], [6, 24], [2, 32], [8, 18]]), s = Math.sqrt(c[0] * c[1]), a = r.i(1, 7), b = r.i(3, 9), e = (a + b) / 2; if (e % 1 || a === b) return null;
    return { q: `Which expression is equivalent to $\\sqrt{${c[0]}${pw('x', a)}} \\cdot \\sqrt{${c[1]}${pw('x', b)}}$, where $x > 0$?`, c: m(`${s}${pw('x', e)}`), ok: near(Math.sqrt(c[0] * 2 ** a) * Math.sqrt(c[1] * 2 ** b) / 2 ** e, s),
      w: [[m(`${s}${pw('x', a + b)}`), 'This does not take the square root of the power of $x$.'], [m(`${s * s}${pw('x', e)}`), 'This does not take the square root of the number.'], [m(`${c[0] + c[1]}${pw('x', a + b)}`), 'This adds the numbers and does not take a square root.']],
      ex: `Multiply under one root: $\\sqrt{${s * s}x^{${a + b}}}$. The square root of $${s * s}$ is $${s}$, and the square root of $x^{${a + b}}$ is $${pw('x', e)}$.` };
  });
  add('eqex', 3, 'samebase', function (r) {
    var c = r.of([[2, 2], [2, 3], [2, 4], [3, 2], [3, 3], [5, 2]]), n = r.i(4, 15), b = c[0], k = c[1], P = b ** k;
    return { q: `If $${k}x - y = ${n}$, what is the value of $\\frac{${P}^x}{${b}^y}$?`, c: m(`${b}^{${n}}`), ok: near(P ** 2 / b ** (2 * k - n), b ** n),
      w: [[m(`${P}^{${n}}`), `The common base is $${b}$, not $${P}$.`], [m(`${b}^{${k * n}}`), `The $${k}$ is already part of $${k}x - y$, so it should not be used again.`], ['The value cannot be determined from the information given.', `Writing both powers with base $${b}$ is enough to find it.`]],
      ex: `Because $${P} = ${b}^{${k}}$, $${P}^x = ${b}^{${k}x}$. So the expression is $\\frac{${b}^{${k}x}}{${b}^y} = ${b}^{${k}x - y} = ${b}^{${n}}$.` };
  });
  add('eqex', 3, 'fullyfactored', function (r) {
    var a = r.i(2, 7), b = r.i(2, 9);
    return { q: `Which expression is equivalent to $${sum([[a, 'x^3'], [-a * b * b, 'x']])}$?`, c: m(`${a}x(x + ${b})(x - ${b})`), ok: a * 11 ** 3 - a * b * b * 11 === a * 11 * (11 + b) * (11 - b),
      w: [[m(`${a}x(x - ${b})^2`), 'Expanding this gives an $x^2$ term.'], [m(`${a}(x + ${b})(x - ${b})`), 'This is missing a factor of $x$.'], [m(`${a}x(x + ${b * b})(x - 1)`), 'Expanding this gives an $x^2$ term.']],
      ex: `Factor out $${a}x$: $${a}x(x^2 - ${b * b})$. Then factor the difference of squares: $${a}x(x + ${b})(x - ${b})$.` };
  });
  add('eqex', 3, 'middleterm', function (r) {
    var a = r.i(2, 9), b = r.i(2, 9); if (h.gcd(a, b) > 1) return null;
    return { q: `The expression $${a * a}x^2 + kx + ${b * b}$, where $k$ is a positive constant, can be written as $(ax + b)^2$, where $a$ and $b$ are constants. What is the value of $k$?`, a: 2 * a * b, ok: (a + b) ** 2 === a * a + 2 * a * b + b * b,
      ex: `$(ax + b)^2 = a^2x^2 + 2abx + b^2$. So $a^2 = ${a * a}$ and $b^2 = ${b * b}$, and because $k$ is positive, $k = 2(${a})(${b}) = ${2 * a * b}$.` };
  });

  /* ================= Geometry, medium ================= */
  add('area', 2, 'cone', function (r) {
    var R = r.i(2, 9), H = r.i(3, 15), V = R * R * H; if (V % 3) return null;
    return { q: `A right circular cone has a base radius of $${R}$ centimeters and a height of $${H}$ centimeters. What is the volume, in cubic centimeters, of the cone?`, c: m(pi(V / 3)), ok: near(Math.PI * V / 3, Math.PI * R * R * H / 3),
      w: [[m(pi(V)), 'This is the volume of a cylinder with the same base and height.'], [m(pi(frac(2 * R * H, 3))), 'This doubles the radius instead of squaring it.'], [m(pi(frac(4 * V, 3))), 'This uses the diameter as the radius.']],
      ex: `$V = \\frac{1}{3}\\pi r^2 h = \\frac{1}{3}\\pi(${R})^2(${H}) = ${pi(V / 3)}$.` };
  });
  add('area', 2, 'archwindow', function (r) {
    var R = 2 * r.i(1, 5), w = 2 * R, H = r.i(5, 20), A = w * H, f = function (n) { return m(`${A} + ${pi(n)}`); };
    return { q: `A window is shaped like a rectangle with a semicircle on top. The rectangle is $${w}$ inches wide and $${H}$ inches tall, and the diameter of the semicircle is the same as the width of the rectangle. What is the area, in square inches, of the window?`, c: f(R * R / 2), ok: near(R * R / 2, w * w / 8),
      w: [[f(R * R), 'This adds a whole circle instead of half of one.'], [f(w * w / 2), 'This uses the diameter as the radius.'], [f(R), 'This adds the length of the arc instead of the area of the semicircle.']],
      ex: `The rectangle has area $${w} \\cdot ${H} = ${A}$. The semicircle has radius $${R}$ and area $\\frac{1}{2}\\pi(${R})^2 = ${pi(R * R / 2)}$. The total is $${A} + ${pi(R * R / 2)}$.` };
  });
  add('ang', 2, 'exterior', function (r) {
    var a = r.i(25, 80), b = r.i(30, 85); if (a === b || a + b === 90) return null;
    return { q: `In triangle $ABC$, the measure of angle $A$ is $${a}°$ and the measure of angle $B$ is $${b}°$. Side $AC$ is extended through $C$ to point $D$. What is the measure, in degrees, of angle $BCD$?`, c: a + b, ok: 180 - (180 - a - b) === a + b,
      w: [[180 - a - b, 'This is angle $ACB$, the angle inside the triangle.'], [180 - a, 'This uses only angle $A$.'], [180 - b, 'This uses only angle $B$.']],
      ex: `Angle $ACB$ measures $180 - ${a} - ${b} = ${180 - a - b}$ degrees. Angle $BCD$ and angle $ACB$ form a straight line, so angle $BCD$ measures $180 - ${180 - a - b} = ${a + b}$ degrees.` };
  });
  add('trig', 2, 'ladder', function (r) {
    var t = r.of([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]), k = t[2] > 13 ? 1 : r.i(1, 4), d = t[0] * k, H = t[1] * k, L = t[2] * k, c = r.of([['A ladder', 'leans against a vertical wall. The bottom of the ladder is', 'from the wall', 'above the ground does the ladder touch the wall'], ['A cable', 'runs straight from the top of a pole to the ground. It meets the ground', 'from the base of the pole', 'tall is the pole']]);
    return { q: `${c[0]} that is $${L}$ feet long ${c[1]} $${d}$ feet ${c[2]} on level ground. How many feet ${c[3]}?`, c: H, ok: d * d + H * H === L * L,
      w: [[L - d, 'This subtracts the lengths instead of using the Pythagorean theorem.'], [m(`\\sqrt{${num(L * L + d * d)}}`), 'This adds the squares, but the longest side is already known.'], [L + d, 'This adds the lengths.']],
      ex: `The ${c[0].slice(2)} is the hypotenuse of a right triangle: $${d}^2 + h^2 = ${L}^2$. So $h^2 = ${num(L * L)} - ${num(d * d)} = ${num(H * H)}$ and $h = ${H}$.` };
  });
  add('circ', 2, 'diameterends', function (r) {
    var x = r.nz(-6, 6), y = r.nz(-6, 6), a = r.i(1, 5), b = r.nz(-5, 5), P = [x - a, y - b], Q = [x + a, y + b]; if (Math.abs(x) === Math.abs(a) && Math.abs(y) === Math.abs(b)) return null;
    return { q: `In the $xy$-plane, the points $(${P[0]}, ${P[1]})$ and $(${Q[0]}, ${Q[1]})$ are the endpoints of a diameter of a circle. What are the coordinates of the center of the circle?`, c: pt(x, y), ok: Math.hypot(P[0] - x, P[1] - y) === Math.hypot(Q[0] - x, Q[1] - y),
      w: [[pt(2 * x, 2 * y), 'This adds the coordinates but does not divide by $2$.'], [pt(a, b), 'This is half the difference of the coordinates, not half the sum.'], [pt(y, x), 'This reverses the coordinates.']],
      ex: `The center is the midpoint of the diameter: $\\left(\\frac{${P[0]} + ${par(Q[0])}}{2}, \\frac{${P[1]} + ${par(Q[1])}}{2}\\right) = (${x}, ${y})$.` };
  });
  add('circ', 2, 'slice', function (r) {
    var R = r.i(3, 12), d = r.of([30, 45, 60, 90, 120, 150]), A = frac(d * R * R, 360); if (A.d > 2) return null;
    return { q: `A circle has a radius of $${R}$ inches. What is the area, in square inches, of a sector of the circle with a central angle of $${d}°$?`, c: m(pi(A)), ok: near(h.val(A) / (R * R), d / 360),
      w: [[m(pi(R * R)), 'This is the area of the whole circle.'], [m(pi(frac(2 * R * d, 360))), 'This is the length of the arc, not the area of the sector.'], [m(pi(frac(d * R * R, 180))), `This uses $\\frac{${d}}{180}$ of the circle instead of $\\frac{${d}}{360}$.`]],
      ex: `The sector is $\\frac{${d}}{360}$ of the circle, and the circle has area $\\pi(${R})^2 = ${pi(R * R)}$. So the sector has area $\\frac{${d}}{360} \\cdot ${pi(R * R)} = ${pi(A)}$.` };
  });
})(typeof window !== 'undefined' ? window : globalThis);
