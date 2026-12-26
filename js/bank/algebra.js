/* Algebra: original questions. See core.js for the format. */
(function (root) {
  'use strict';
  var B = root.Bank, Fig = root.Fig, h = B.h, add = B.add, frac = h.frac, num = h.num, usd = h.usd, cm = h.cm, lin = h.lin, sum = h.sum, sys = h.sys, par = h.par;
  var m = function (s) { return '$' + s + '$'; };

  /* ===== Linear equations in one variable ===== */
  add('lin1', 1, 'solve', function (r) {
    var a = r.i(3, 12), x = r.nz(-9, 14), b = r.nz(-30, 40), c = a * x + b;
    return { q: `$$${lin(a, b)} = ${num(c)}$$What value of $x$ is the solution to the given equation?`, a: x, ok: a * x + b === c,
      ex: `${b > 0 ? 'Subtract' : 'Add'} $${Math.abs(b)}$ ${b > 0 ? 'from' : 'to'} both sides: $${a}x = ${num(c - b)}$. Divide both sides by $${a}$: $x = ${x}$.`, d: [`${a}x${b < 0 ? b : '+' + b}=${c}`] };
  });
  add('lin1', 1, 'multiple', function (r) {
    var a = r.i(2, 7), k = r.i(2, 6), x = r.i(3, 15), c = a * x;
    return { q: `If $${a}x = ${c}$, what is the value of $${a * k}x$?`, c: c * k, ok: a * k * x === c * k,
      w: [[x, 'This is the value of $x$, not the value of the expression asked for.'], [c + k, `This adds $${k}$ instead of multiplying by $${k}$.`], [c, `This is the value of $${a}x$.`]],
      ex: `$${a * k}x$ is $${k}$ times $${a}x$. Multiply both sides of the equation by $${k}$: $${a * k}x = ${num(c * k)}$. You never need to find $x$.` };
  });
  add('lin1', 1, 'fee', function (r) {
    var t = r.of([['A kayak rental shop', 'hour', 'rents a kayak', 'hours'], ['A bike shop', 'day', 'rents a bike', 'days'], ['A studio', 'hour', 'rents a practice room', 'hours'], ['A tool library', 'day', 'borrows a pressure washer', 'days']]);
    var fee = r.step(10, 45, 5), rate = r.i(6, 18), n = r.i(3, 9), tot = fee + rate * n;
    return { q: `${t[0]} charges a one-time fee of ${usd(fee)} plus ${usd(rate)} per ${t[1]}. Noor ${t[2]} and pays a total of ${usd(tot)}. For how many ${t[3]} did Noor pay?`, c: n, ok: (tot - fee) / rate === n,
      w: [[n + 1, 'This is one too many; check by substituting it back into the total.'], [Math.floor(tot / rate), 'This divides the whole total by the rate and forgets to remove the one-time fee.'], [n + 3, 'This does not give the stated total.']],
      ex: `Let $h$ be the number of ${t[3]}. Then $${fee} + ${rate}h = ${tot}$. Subtract $${fee}$: $${rate}h = ${tot - fee}$. Divide by $${rate}$: $h = ${n}$.` };
  });
  add('lin1', 2, 'dist', function (r) {
    var a = r.i(2, 6), p = r.nz(-6, 6), c = r.i(1, 5), x = r.nz(-8, 10); if (a === c) return null;
    var d = a * (x + p) - c * x;
    return { q: `$$${a}(${lin(1, p)}) = ${lin(c, d)}$$What value of $x$ satisfies the given equation?`, a: x, ok: a * (x + p) === c * x + d,
      ex: `Distribute: $${lin(a, a * p)} = ${lin(c, d)}$. Collect the $x$ terms: $${lin(a - c, 0)} = ${num(d - a * p)}$. So $x = ${x}$.`, d: [`${a}(x${p < 0 ? p : '+' + p})=${c}x${d < 0 ? d : '+' + d}`] };
  });
  add('lin1', 2, 'shift', function (r) {
    var a = r.i(2, 5), b = r.i(6, 9), k = r.i(2, 12), v = r.i(2, 9), c = (b - a) * v;
    return { q: `If $${b}(x + ${k}) = ${a}(x + ${k}) + ${c}$, what is the value of $x + ${k}$?`, c: v, ok: b * v === a * v + c,
      w: [[v - k, 'This is the value of $x$. The question asks for $x + ' + k + '$.'], [v + k, 'This adds the constant one extra time.'], [c, 'This is $' + (b - a) + '$ times the value asked for.']],
      ex: `Treat $x + ${k}$ as one quantity. Subtract $${a}(x + ${k})$ from both sides: $${b - a}(x + ${k}) = ${c}$. Divide by $${b - a}$: $x + ${k} = ${v}$.` };
  });
  add('lin1', 2, 'plans', function (r) {
    var p = r.i(3, 9), q = p + r.i(2, 6), n = r.i(8, 30), f2 = r.step(5, 30, 5), f1 = f2 + (q - p) * n;
    return { q: `Gym A charges a ${usd(f1)} joining fee and ${usd(p)} per class. Gym B charges a ${usd(f2)} joining fee and ${usd(q)} per class. For what number of classes is the total cost the same at both gyms?`, a: n, ok: f1 + p * n === f2 + q * n,
      ex: `Set the costs equal: $${f1} + ${p}c = ${f2} + ${q}c$. Then $${f1 - f2} = ${q - p}c$, so $c = ${n}$.`, d: [`y=${f1}+${p}x`, `y=${f2}+${q}x`] };
  });
  add('lin1', 3, 'infinite', function (r) {
    var a = r.i(2, 7), b = r.i(3, 9), c = r.i(2, 6), k = r.i(2, 5);
    if (a % c === 0) return null;
    var A = c * a, C = c * b;
    return { q: `$$${c}(px + ${b}) = ${A}x + q$$In the given equation, $p$ and $q$ are constants. If the equation has infinitely many solutions, what is the value of $p + q$?`, a: a + C, ok: [0, 1, k].every(function (x) { return c * (a * x + b) === A * x + C; }),
      ex: `The two sides must be identical. The left side is $${c}px + ${C}$. Matching the $x$ terms gives $${c}p = ${A}$, so $p = ${a}$. Matching constants gives $q = ${C}$. So $p + q = ${a + C}$.` };
  });
  add('lin1', 3, 'none', function (r) {
    var a = r.i(2, 9), d = r.i(2, 5), b = r.i(1, 9), c = r.i(2, 12), e = r.i(2, 7), n = r.i(1, 9); if (h.gcd(b, d) > 1 || c * d === n) return null;
    var k = frac(b + e * d, d);
    return { q: `$$kx - ${e}x + ${c} = \\frac{${b}}{${d}}x + ${frac(n, d).d === 1 ? n / d : '\\frac{' + n + '}{' + d + '}'}$$In the given equation, $k$ is a constant. The equation has no solution. What is the value of $k$?`, a: k, ok: Math.abs(h.val(k) - e - b / d) < 1e-9,
      ex: `Combine like terms on the left: $(k - ${e})x + ${c}$. A linear equation has no solution when the $x$ coefficients match but the constants do not. So $k - ${e} = \\frac{${b}}{${d}}$, which gives $k = ${num(k)}$. The constants differ, so there is no solution.` };
  });
  add('lin1', 3, 'mix', function (r) {
    var x = r.step(20, 90, 10), y = r.step(20, 90, 10), lo = r.of([10, 15, 20]), hi = r.of([40, 45, 50, 60]), tot = x + y, mid = (lo * x + hi * y) / tot;
    if (!Number.isInteger(mid) || x === y) return null;
    return { q: `A chemist mixes $${x}$ milliliters of a $${lo}\\%$ salt solution with $v$ milliliters of a $${hi}\\%$ salt solution. The mixture is a $${mid}\\%$ salt solution. What is the value of $v$?`, c: y, ok: Math.abs((lo * x + hi * y) / (x + y) - mid) < 1e-9,
      w: [[x, 'Equal volumes would give the average of the two percentages, which is not the stated concentration.'], [tot, 'This is the total volume of the mixture.'], [y + 10, 'This makes the mixture slightly too strong.']],
      ex: `Salt in equals salt out: $${lo / 100}(${x}) + ${hi / 100}v = ${mid / 100}(${x} + v)$. So $${num(hi / 100 - mid / 100)}v = ${num((mid - lo) / 100 * x)}$, and $v = ${y}$.` };
  });

  /* ===== Linear functions ===== */
  add('linf', 1, 'eval', function (r) {
    var a = r.nz(-9, 12), b = r.nz(-20, 40), x = r.i(2, 11), y = a * x + b;
    return { q: `The function $f$ is defined by $f(x) = ${lin(a, b)}$. What is the value of $f(${x})$?`, c: y, ok: y - b === a * x,
      w: [[a + b, 'This is $f(1)$.'], [a * x - b, 'This has the wrong sign on the constant term.'], [a * (x + b), 'This multiplies the constant by the coefficient too.']],
      ex: `Substitute $${x}$ for $x$: $f(${x}) = ${num(a)}(${x}) ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${num(y)}$.` };
  });
  add('linf', 1, 'inverse', function (r) {
    var a = r.i(3, 12), b = r.nz(-25, 30), x = r.i(2, 15), y = a * x + b;
    return { q: `The function $g$ is defined by $g(x) = ${lin(a, b)}$. For what value of $x$ is $g(x) = ${num(y)}$?`, a: x, ok: a * x + b === y,
      ex: `Set $${lin(a, b)} = ${num(y)}$. Then $${a}x = ${num(y - b)}$, so $x = ${x}$.`, d: [`y=${a}x${b < 0 ? b : '+' + b}`, `y=${y}`] };
  });
  add('linf', 1, 'meaning', function (r) {
    var c = r.of([
      { f: 'h', of: 'the height of a candle, in centimeters, $t$ hours after it is lit', s: 'The candle is $#$ centimeters tall when it is lit.', rate: 'The candle burns down at a rate of $#$ centimeters per hour.', end: 'The candle burns down completely after $#$ hours.', b: [20, 32], a: [2, 4] },
      { f: 'w', of: 'the amount of water in a tank, in liters, $t$ minutes after a drain is opened', s: 'The tank holds $#$ liters when the drain is opened.', rate: 'The tank drains at a rate of $#$ liters per minute.', end: 'The tank is empty after $#$ minutes.', b: [200, 480], a: [6, 19] },
      { f: 'g', of: 'the balance on a gift card, in dollars, after $t$ bus rides', s: 'The gift card starts with a balance of $#$ dollars.', rate: 'Each bus ride costs $#$ dollars.', end: 'The gift card runs out after $#$ bus rides.', b: [40, 90], a: [2, 4] }]);
    var b = r.i(c.b[0], c.b[1]), a = r.i(c.a[0], c.a[1]), put = function (s, n) { return s.replace('#', n); };
    return { q: `The function $${c.f}(t) = ${b} - ${a}t$ models ${c.of}. What is the best interpretation of $${b}$ in this context?`, c: put(c.s, b), ok: b - a * 0 === b,
      w: [[put(c.rate, b), `The rate of change is the coefficient of $t$, which is $${a}$.`], [put(c.end, b), 'That would be the value of $t$ that makes the function $0$.'], [put(c.s, b - a), `This is $${c.f}(1)$, the amount one unit later.`]],
      ex: `When $t = 0$, $${c.f}(0) = ${b}$. So $${b}$ is the starting amount.` };
  });
  add('linf', 1, 'graph', function (r) {
    var a = r.of([10, 15, 20, 25, 40]), b = r.of([0, 2, 3, 4]) * a, x = r.i(2, 6), c = r.of([['Pages printed', 'Time (minutes)', 'A printer keeps running and its page counter is graphed.', 'pages does the counter show', 'minutes'], ['Boxes packed', 'Time (hours)', 'The total number of boxes packed in a warehouse is graphed.', 'boxes have been packed', 'hours']]);
    return { fig: Fig.plane({ x: [0, 8, 1], y: [0, 12 * a, a * 2], fns: [function (t) { return a * t + b; }], xl: c[1], yl: c[0] }), q: `${c[2]} According to the graph, how many ${c[3]} after $${x}$ ${c[4]}?`, a: a * x + b, ok: a * x + b <= 12 * a,
      ex: `Find $${x}$ on the horizontal axis and go up to the line. The height there is $${num(a * x + b)}$.` };
  });
  add('linf', 2, 'table', function (r) {
    var a = r.nz(-7, 9), b = r.nz(-15, 20), x0 = r.i(-2, 2), s = r.i(2, 4), xs = [x0, x0 + s, x0 + 2 * s]; if (Math.abs(a) === 1) return null;
    return { fig: Fig.table([['x', 'f(x)']].concat(xs.map(function (x) { return [x, a * x + b]; }))), q: 'For the linear function $f$, the table shows three values of $x$ and their corresponding values of $f(x)$. Which equation defines $f$?', c: m('f(x) = ' + lin(a, b)), ok: xs.every(function (x) { return a * x + b - b === a * x; }),
      w: [[m('f(x) = ' + lin(a * s, b)), `This uses the change in $f(x)$ as the slope without dividing by the change in $x$, which is $${s}$.`], [m('f(x) = ' + lin(a, a * x0 + b)), x0 === 0 ? 'Check the second row.' : `This uses the first $f(x)$ value as the $y$-intercept, but that row is $x = ${x0}$, not $x = 0$.`], [m('f(x) = ' + lin(-a, b)), 'This has the opposite slope.']],
      ex: `The slope is $\\frac{${num(a * xs[1] + b)} - ${par(a * x0 + b)}}{${xs[1]} - ${par(x0)}} = ${a}$. Substituting $x = ${x0}$: $${num(a * x0 + b)} = ${a}(${x0}) + b$, so $b = ${num(b)}$.` };
  });
  add('linf', 2, 'twovals', function (r) {
    var a = r.nz(-6, 8), b = r.nz(-12, 18), x1 = r.i(1, 3), x2 = x1 + r.i(2, 4), x3 = x2 + r.i(3, 6);
    return { q: `For the linear function $f$, $f(${x1}) = ${num(a * x1 + b)}$ and $f(${x2}) = ${num(a * x2 + b)}$. What is the value of $f(${x3})$?`, a: a * x3 + b, ok: (a * x3 + b - (a * x2 + b)) / (x3 - x2) === a,
      ex: `The slope is $\\frac{${num(a * x2 + b)} - ${par(a * x1 + b)}}{${x2} - ${x1}} = ${a}$. From $x = ${x2}$ to $x = ${x3}$ is $${x3 - x2}$ more, so $f(${x3}) = ${num(a * x2 + b)} + ${x3 - x2}(${a}) = ${num(a * x3 + b)}$.` };
  });
  add('linf', 2, 'model', function (r) {
    var base = r.step(40, 90, 5), rate = r.i(3, 9), inc = r.of([2, 4, 5]), c = r.of([['A courier charges', 'for a package that weighs up to $1$ pound, plus', 'for each additional pound', 'w', 'a package that weighs $w$ pounds'], ['A plumber charges', 'for the first hour of work, plus', 'for each additional hour', 'w', 'a job that takes $w$ hours']]);
    return { q: `${c[0]} ${usd(base)} ${c[1]} ${usd(rate * inc)} ${c[2]}. Which function gives the total charge $C(w)$, in dollars, for ${c[4]}, where $w$ is a whole number and $w \\ge 1$?`, c: m('C(w) = ' + lin(rate * inc, base - rate * inc, 'w')), ok: rate * inc * 1 + base - rate * inc === base,
      w: [[m('C(w) = ' + lin(rate * inc, base, 'w')), 'This charges the extra rate for the first unit too, which is already covered.'], [m('C(w) = ' + lin(rate * inc, base + rate * inc, 'w')), 'This adds the extra charge when it should be subtracted.'], [m('C(w) = ' + lin(base, rate * inc, 'w')), 'This swaps the one-time charge and the rate.']],
      ex: `There are $w - 1$ additional units, so $C(w) = ${base} + ${rate * inc}(w - 1) = ${lin(rate * inc, base - rate * inc, 'w')}$. Check: $C(1) = ${base}$.` };
  });
  add('linf', 3, 'shiftinput', function (r) {
    var a = r.nz(-6, 7), b = r.nz(-12, 12), k = r.i(2, 7), c = r.nz(-9, 9); if (Math.abs(a) === 1) return null;
    return { q: `The function $f$ is defined by $f(x) = ${lin(a, b)}$. The function $g$ is defined by $g(x) = f(x + ${k}) ${c < 0 ? '-' : '+'} ${Math.abs(c)}$. What is the $y$-coordinate of the $y$-intercept of the graph of $y = g(x)$ in the $xy$-plane?`, c: a * k + b + c, ok: a * (0 + k) + b + c === a * k + b + c,
      w: [[b + c, 'This ignores the change inside the function.'], [b + k + c, `This adds $${k}$ to the output, but $${k}$ is added to the input.`], [a * k + b, `This is $f(${k})$, before the last change is made.`]],
      ex: `At the $y$-intercept, $x = 0$. So $g(0) = f(${k}) ${c < 0 ? '-' : '+'} ${Math.abs(c)} = ${num(a * k + b)} ${c < 0 ? '-' : '+'} ${Math.abs(c)} = ${num(a * k + b + c)}$.` };
  });
  add('linf', 3, 'increase', function (r) {
    var n = r.of([3, 5, 9]), d = r.of([2, 4, 5, 8]), k = r.i(2, 9); if (h.gcd(n, d) > 1) return null;
    var b = r.i(11, 60), dx = d * k + r.of([0, d / 2 % 1 ? 0 : d / 2]), ans = frac(n * dx, d);
    return { q: `$$F(x) = \\frac{${n}}{${d}}(x - ${b}) + ${b * 2}$$The function $F$ converts a reading $x$ on one scale to a reading on a second scale. If a reading increases by $${dx}$ on the first scale, by how much does it increase on the second scale?`, a: ans, ok: Math.abs((n / d * (dx + 7 - b)) - (n / d * (7 - b)) - h.val(ans)) < 1e-9,
      ex: `A change in the output depends only on the slope. Multiply the change in $x$ by the slope: $\\frac{${n}}{${d}}(${dx}) = ${num(ans)}$. The constants shift every reading by the same amount, so they do not matter here.` };
  });
  add('linf', 3, 'relation', function (r) {
    var a = r.nz(-5, 6), p = r.i(2, 4), b = r.nz(-9, 15), k = r.i(3, 8); if (Math.abs(a) < 2) return null;
    return { q: `For the linear function $f$, $f(0) = ${b}$, and $f(x + ${p}) = f(x) ${a < 0 ? '-' : '+'} ${Math.abs(a * p)}$ for all values of $x$. If $f(c) = ${num(a * k + b)}$, what is the value of $c$?`, a: k, ok: a * k + b - b === a * k,
      ex: `Each increase of $${p}$ in $x$ changes $f(x)$ by $${a * p}$, so the slope is $\\frac{${a * p}}{${p}} = ${a}$ and $f(x) = ${lin(a, b)}$. Solve $${lin(a, b, 'c')} = ${num(a * k + b)}$ to get $c = ${k}$.` };
  });

  /* ===== Linear equations in two variables ===== */
  add('linxy', 1, 'slope', function (r) {
    var a = r.nz(-9, 9), b = r.nz(-12, 12); if (Math.abs(a) === 1 || a === b || a === -b) return null;
    return { q: `What is the slope of the graph of $y = ${lin(a, b)}$ in the $xy$-plane?`, c: a, ok: true,
      w: [[b, 'This is the $y$-coordinate of the $y$-intercept.'], [-a, 'This has the wrong sign.'], [frac(1, a), 'This is the reciprocal of the slope.']],
      ex: `The equation is in the form $y = mx + b$, where $m$ is the slope. So the slope is $${a}$.` };
  });
  add('linxy', 1, 'context', function (r) {
    var a = r.i(6, 15), b = r.i(16, 28), x = r.i(5, 20), y = r.i(4, 15), t = a * x + b * y, c = r.of([['student tickets', 'adult tickets'], ['small prints', 'large prints'], ['paperback books', 'hardcover books']]);
    return { q: `A shop sells ${c[0]} for ${usd(a)} each and ${c[1]} for ${usd(b)} each. The equation $${a}s + ${b}t = ${num(t)}$ represents one day of sales, where $s$ is the number of ${c[0]} and $t$ is the number of ${c[1]}. If the shop sold $${x}$ ${c[0]} that day, how many ${c[1]} did it sell?`, a: y, ok: a * x + b * y === t,
      ex: `Substitute $s = ${x}$: $${a * x} + ${b}t = ${num(t)}$. So $${b}t = ${num(t - a * x)}$ and $t = ${y}$.` };
  });
  add('linxy', 1, 'graph', function (r) {
    var p = r.nz(-3, 3), q = r.of([1, 2, 3]), b = r.nz(-3, 3); if (h.gcd(p, q) > 1 || (Math.abs(p) === q && b === 0)) return null;
    var s = frac(p, q), eq = function (sl, i) { return m('y = ' + sum([[sl, 'x'], [i, '']])); };
    if (Math.abs(p) === q) return null;
    return { fig: Fig.plane({ x: [-6, 6, 1], y: [-6, 6, 1], h: 330, fns: [function (x) { return p / q * x + b; }], pts: [[0, b], [q, p + b]] }), q: 'The graph of a line is shown in the $xy$-plane. Which equation represents the line?', c: eq(s, b), ok: true,
      w: [[eq(frac(q, p), b), 'This uses run over rise.'], [eq(frac(-p, q), b), 'This line slopes the other way.'], [eq(s, -b), 'This has the wrong $y$-intercept.']],
      ex: `The line crosses the $y$-axis at $(0, ${b})$. From there to $(${q}, ${p + b})$ it moves ${p > 0 ? 'up' : 'down'} $${Math.abs(p)}$ and right $${q}$, so the slope is $${num(s)}$.` };
  });
  add('linxy', 2, 'perp', function (r) {
    var a = r.i(2, 9), b = r.nz(-9, 9), c = r.i(5, 40); if (h.gcd(a, b) > 1 || Math.abs(b) === 1 || a === Math.abs(b)) return null;
    var par = r.coin(), s = frac(-a, b), t = frac(b, a);
    return { q: `Line $p$ is defined by $${sum([[a, 'x'], [b, 'y']])} = ${c}$. Line $r$ is ${par ? 'parallel' : 'perpendicular'} to line $p$ in the $xy$-plane. What is the slope of line $r$?`, c: par ? s : t, ok: par ? h.val(s) === -a / b : Math.abs(h.val(s) * h.val(t) + 1) < 1e-9,
      w: [[par ? t : s, par ? 'This is the slope of a perpendicular line.' : 'This is the slope of line $p$ itself, so it would be parallel.'], [par ? frac(a, b) : frac(-b, a), 'This has the wrong sign.'], [par ? frac(-b, a) : frac(a, b), 'This mixes up the sign and the reciprocal.']],
      ex: `Solve for $y$: $y = ${sum([[s, 'x'], [frac(c, b), '']])}$, so line $p$ has slope $${num(s)}$. ${par ? 'Parallel lines have equal slopes.' : `Perpendicular slopes are negative reciprocals, so line $r$ has slope $${num(t)}$.`}` };
  });
  add('linxy', 2, 'points', function (r) {
    var s = r.nz(-5, 5), b = r.nz(-10, 12), x1 = r.nz(-4, 3), x2 = x1 + r.i(2, 5); if (!x2 || Math.abs(s) === 1) return null;
    return { q: `A line in the $xy$-plane passes through the points $(${x1}, ${num(s * x1 + b)})$ and $(${x2}, ${num(s * x2 + b)})$. The line also passes through the point $(0, k)$. What is the value of $k$?`, a: b, ok: s * x2 + b - s * x2 === b,
      ex: `The slope is $\\frac{${num(s * x2 + b)} - ${par(s * x1 + b)}}{${x2} - ${par(x1)}} = ${s}$. Using the first point, $${num(s * x1 + b)} = ${s}(${x1}) + k$, so $k = ${num(b)}$.` };
  });
  add('linxy', 2, 'xint', function (r) {
    var x = r.nz(-9, 9), y = r.nz(-9, 9), g = r.i(2, 4); if (h.gcd(x, y) > 1 || x === y || x === -y) return null;
    var A = y * g, Bc = x * g, C = x * y * g; if (A < 0) { A = -A; Bc = -Bc; C = -C; }
    return { q: `The graph of $${sum([[A, 'x'], [Bc, 'y']])} = ${num(C)}$ in the $xy$-plane has an $x$-intercept at $(a, 0)$ and a $y$-intercept at $(0, b)$. What is the value of $a + b$?`, a: x + y, ok: A * x === C && Bc * y === C,
      ex: `Set $y = 0$: $${num(A)}x = ${num(C)}$, so $a = ${x}$. Set $x = 0$: $${num(Bc)}y = ${num(C)}$, so $b = ${y}$. The sum is $${x + y}$.`, d: [`${A}x${Bc < 0 ? Bc : '+' + Bc}y=${C}`] };
  });
  add('linxy', 3, 'offset', function (r) {
    var s = r.nz(-6, 6), x = r.nz(-5, 5), k = r.i(2, 9), y = r.nz(-9, 9), d = r.i(2, 5); if (Math.abs(s) < 2) return null;
    return { fig: Fig.table([['x', 'y'], [x, `n + ${k + Math.abs(s * d)}`], [x + (s > 0 ? -d : d), `n + ${k}`]]), q: `The table shows the coordinates of two points on a line in the $xy$-plane, where $n$ is a constant. The $y$-intercept of the line is $(0, ${y})$. What is the value of $n$?`, a: y + s * x - k - Math.abs(s * d), ok: true,
      ex: `The $n$ cancels when you find the slope: $\\frac{(n + ${k + Math.abs(s * d)}) - (n + ${k})}{${x} - ${par(x + (s > 0 ? -d : d))}} = ${s}$. So the line is $y = ${lin(s, y)}$. At $x = ${x}$, $y = ${num(s * x + y)}$. Then $n + ${k + Math.abs(s * d)} = ${num(s * x + y)}$, so $n = ${num(y + s * x - k - Math.abs(s * d))}$.` };
  });
  add('linxy', 3, 'translate', function (r) {
    var a = r.i(2, 9), b = r.i(2, 9), c = r.i(6, 40), dn = r.i(2, 8); if (h.gcd(a, b) > 1 || a === b) return null;
    var up = r.coin(), sh = up ? dn : -dn, C = c + b * sh, x = frac(C, a); if (C === 0) return null;
    return { q: `The graph of $${a}x + ${b}y = ${c}$ in the $xy$-plane is translated ${up ? 'up' : 'down'} $${dn}$ units. What is the $x$-coordinate of the $x$-intercept of the resulting graph?`, c: x, ok: Math.abs(a * h.val(x) + b * (0 - sh) - c) < 1e-9,
      w: [[frac(c, a), 'This is the $x$-intercept of the original line.'], [frac(c - b * sh, a), `This moves the line ${up ? 'down' : 'up'} instead.`], [frac(c + sh, a), `This adds the shift to the constant without multiplying by the $y$ coefficient.`]],
      ex: `Moving a graph ${up ? 'up' : 'down'} $${dn}$ replaces $y$ with $y ${up ? '-' : '+'} ${dn}$: $${a}x + ${b}(y ${up ? '-' : '+'} ${dn}) = ${c}$. Set $y = 0$: $${a}x = ${num(C)}$, so $x = ${num(x)}$.`, d: [`${a}x+${b}(y${up ? '-' : '+'}${dn})=${c}`] };
  });
  add('linxy', 3, 'triangle', function (r) {
    var p = r.i(3, 12), q = r.i(3, 14), g = r.i(2, 5); if (h.gcd(p, q) > 1 || p * q % 2) return null;
    var A = q * g, Bc = p * g, area = p * q / 2;
    return { q: `In the $xy$-plane, the line $${A}x + ${Bc}y = k$, where $k$ is a positive constant, forms a triangle with the $x$-axis and the $y$-axis. The area of the triangle is $${area}$ square units. What is the value of $k$?`, a: p * q * g, ok: Math.abs(Math.pow(p * q * g, 2) / (2 * A * Bc) - area) < 1e-9,
      ex: `The intercepts are $\\frac{k}{${A}}$ and $\\frac{k}{${Bc}}$, so the area is $\\frac12 \\cdot \\frac{k}{${A}} \\cdot \\frac{k}{${Bc}} = \\frac{k^2}{${num(2 * A * Bc)}}$. Set this equal to $${area}$: $k^2 = ${num(area * 2 * A * Bc)}$, so $k = ${num(p * q * g)}$.` };
  });

  /* ===== Systems ===== */
  add('sys', 1, 'sub', function (r) {
    var k = r.i(2, 6), x = r.i(2, 12), a = r.i(2, 5), y = k * x, c = a * x + y;
    return { q: sys(`y = ${k}x`, `${a}x + y = ${c}`) + 'The solution to the given system of equations is $(x, y)$. What is the value of $y$?', c: y, ok: a * x + y === c,
      w: [[x, 'This is the value of $x$.'], [x + y, 'This is $x + y$.'], [c - y === y ? y + 1 : c - y, `This is the value of $${a}x$.`]],
      ex: `Substitute $${k}x$ for $y$: $${a}x + ${k}x = ${c}$, so $${a + k}x = ${c}$ and $x = ${x}$. Then $y = ${k}(${x}) = ${y}$.`, d: [`y=${k}x`, `${a}x+y=${c}`] };
  });
  add('sys', 1, 'addsub', function (r) {
    var x = r.i(3, 20), y = r.i(1, 15); if (x === y) return null;
    var a = r.i(1, 3), s = a * x + y, d = a * x - y, cx = a === 1 ? '' : a;
    return { q: sys(`${cx}x + y = ${s}`, `${cx}x - y = ${d}`) + 'The solution to the given system of equations is $(x, y)$. What is the value of $x$?', a: x, ok: a * x + y === s && a * x - y === d,
      ex: `Add the equations. The $y$ terms cancel: $${2 * a}x = ${s + d}$, so $x = ${x}$.`, d: [`${cx}x+y=${s}`, `${cx}x-y=${d}`] };
  });
  add('sys', 1, 'words', function (r) {
    var p = r.i(4, 9), q = r.i(10, 18), n = r.step(40, 90, 5), T = r.step(400, 900, 20), c = r.of([['child tickets', 'adult tickets', 'A theater', 'tickets'], ['muffins', 'pies', 'A bakery', 'items'], ['pens', 'notebooks', 'A school store', 'items']]);
    var E = function (a, b, t1, t2) { return sys(`x + y = ${t1}`, `${a}x + ${b}y = ${t2}`); };
    return { q: `${c[2]} sells ${c[0]} for ${usd(p)} each and ${c[1]} for ${usd(q)} each. One day it sold $${n}$ of these ${c[3]} for a total of ${usd(T)}. Which system of equations represents this situation, where $x$ is the number of ${c[0]} and $y$ is the number of ${c[1]}?`, c: E(p, q, n, T), ok: true,
      w: [[E(q, p, n, T), 'This matches each price with the wrong item.'], [E(p, q, T, n), 'This swaps the number sold and the money collected.'], [sys(`x + y = ${n}`, `x + y = ${T}`), 'This leaves out the prices.']],
      ex: `The count gives $x + y = ${n}$. The money gives $${p}x + ${q}y = ${T}$, since each price multiplies the number of that item.` };
  });
  add('sys', 2, 'combo', function (r) {
    var x = r.nz(-6, 9), y = r.nz(-6, 9), a = r.i(2, 7), b = r.i(2, 7), k = r.of([1, 2, 3]); if (a === b) return null;
    var c = a + k, d = b + k; if (a * d === b * c || x + y === 0) return null;
    return { q: sys(`${c}x + ${d}y = ${c * x + d * y}`, `${a}x + ${b}y = ${a * x + b * y}`) + `The solution to the given system of equations is $(x, y)$. What is the value of $x + y$?`, a: x + y, ok: (c - a) * (x + y) === (c * x + d * y) - (a * x + b * y),
      ex: `Subtract the second equation from the first: $${k === 1 ? '' : k}x + ${k === 1 ? '' : k}y = ${k * (x + y)}$. ${k === 1 ? '' : `Divide by $${k}$: `}$x + y = ${x + y}$. There is no need to find $x$ and $y$ separately.`, d: [`${c}x+${d}y=${c * x + d * y}`, `${a}x+${b}y=${a * x + b * y}`] };
  });
  add('sys', 2, 'solve', function (r) {
    var x = r.nz(-7, 9), y = r.nz(-7, 9), a = r.i(2, 6), b = r.nz(-6, 6), c = r.i(2, 6), d = r.nz(-6, 6); if (a * d === b * c || x === y || x === -y) return null;
    return { q: sys(`${sum([[a, 'x'], [b, 'y']])} = ${a * x + b * y}`, `${sum([[c, 'x'], [d, 'y']])} = ${c * x + d * y}`) + 'What is the solution $(x, y)$ to the given system of equations?', c: m(`(${x}, ${y})`), ok: true,
      w: [[m(`(${y}, ${x})`), 'This reverses the coordinates.'], [m(`(${-x}, ${-y})`), 'Both signs are wrong; substitute to check.'], [m(`(${x}, ${-y})`), 'This satisfies at most one of the equations.']],
      ex: `Graph both lines or use elimination. Check $(${x}, ${y})$: $${a}(${x}) ${b < 0 ? '-' : '+'} ${Math.abs(b)}(${y}) = ${a * x + b * y}$ and $${c}(${x}) ${d < 0 ? '-' : '+'} ${Math.abs(d)}(${y}) = ${c * x + d * y}$. Both are true.`, d: [`${a}x${b < 0 ? b : '+' + b}y=${a * x + b * y}`, `${c}x${d < 0 ? d : '+' + d}y=${c * x + d * y}`] };
  });
  add('sys', 2, 'count', function (r) {
    var a = r.i(2, 7), b = r.i(2, 7), k = r.i(2, 4), c = r.i(3, 15), kind = r.i(0, 2); if (a === b) return null;
    var e2 = kind === 0 ? [k * a, k * b, k * c + r.i(1, 9)] : kind === 1 ? [k * a, k * b, k * c] : [k * a, k * b + 1, k * c], names = ['Zero', 'Infinitely many', 'Exactly one'];
    return { q: sys(`${a}x + ${b}y = ${c}`, `${e2[0]}x + ${e2[1]}y = ${e2[2]}`) + 'At how many points do the graphs of the given equations intersect in the $xy$-plane?', c: names[kind], ok: (a * e2[1] - b * e2[0] === 0) === (kind < 2),
      w: [names[(kind + 1) % 3], names[(kind + 2) % 3], 'Exactly two'].map(function (n) { return [n, n === 'Exactly two' ? 'Two different lines never cross twice.' : 'Compare the ratios of the coefficients and constants again.']; }),
      ex: `Multiply the first equation by $${k}$: $${k * a}x + ${k * b}y = ${k * c}$. ` + ['The left sides match but the constants do not, so the lines are parallel and never meet.', 'This is the second equation, so both equations describe the same line.', 'The $y$ coefficient is different, so the lines have different slopes and cross once.'][kind], d: [`${a}x+${b}y=${c}`, `${e2[0]}x+${e2[1]}y=${e2[2]}`] };
  });
  add('sys', 3, 'nosol', function (r) {
    var a = r.i(2, 9), b = r.i(2, 9), n = r.i(2, 7), c = r.i(3, 20), e = r.i(2, 9); if (h.gcd(a, b) > 1 || n === a || a === 1) return null;
    var k = frac(-b * n, a); if (k.d === 1 && r.coin()) return null;
    return { q: sys(`${a}x - ${b}y = ${c}`, `${n}x + ky = ${e}`) + 'In the given system of equations, $k$ is a constant. If the system has no solution, what is the value of $k$?', a: k, ok: Math.abs(a * h.val(k) + b * n) < 1e-9 && a * e !== c * n || null,
      ex: `No solution means parallel lines, so the coefficients are proportional: $\\frac{${n}}{${a}} = \\frac{k}{-${b}}$. So $k = -\\frac{${b * n}}{${a}}${k.d < a ? ' = ' + num(k) : ''}$.` };
  });
  add('sys', 3, 'infinite', function (r) {
    var a = r.i(2, 6), b = r.i(2, 7), c = r.i(3, 11), t = r.i(2, 5); if (a === b) return null;
    return { q: sys(`${a}x + ${b}y = ${c}`, `px + qy = ${c * t}`) + 'In the given system, $p$ and $q$ are constants. The system has infinitely many solutions. What is the value of $\\frac{p}{q}$?', c: frac(a, b), ok: true,
      w: [[frac(b, a), 'This is $\\frac{q}{p}$.'], [frac(-a, b), 'This is the slope of the line, not the ratio of the coefficients.'], [frac(a * t, b), `This multiplies only $p$ by $${t}$.`]],
      ex: `The second equation must be a multiple of the first. Since $${c * t} = ${t}(${c})$, $p = ${a * t}$ and $q = ${b * t}$. So $\\frac{p}{q} = ${num(frac(a, b))}$.` };
  });
  add('sys', 3, 'trip', function (r) {
    var v1 = r.step(8, 14, 2), v2 = r.step(3, 5, 1), t1 = r.of([.5, 1, 1.5, 2]), t2 = r.of([.5, 1, 1.5, 2, 2.5]), D = v1 * t1 + v2 * t2, T = t1 + t2; if (t1 === t2 || !Number.isInteger(D)) return null;
    return { q: `Ana biked at $${v1}$ miles per hour and then walked at $${v2}$ miles per hour. She traveled a total of $${D}$ miles in $${num(T)}$ hours. How many miles did she bike?`, a: v1 * t1, ok: Math.abs(v1 * t1 / v1 + (D - v1 * t1) / v2 - T) < 1e-9,
      ex: `Let $b$ and $w$ be the hours biking and walking: $b + w = ${num(T)}$ and $${v1}b + ${v2}w = ${D}$. Substitute $w = ${num(T)} - b$: $${v1 - v2}b = ${num(D - v2 * T)}$, so $b = ${num(t1)}$. She biked $${v1}(${num(t1)}) = ${num(v1 * t1)}$ miles.`, d: [`x+y=${T}`, `${v1}x+${v2}y=${D}`] };
  });

  /* ===== Inequalities ===== */
  add('ineq', 1, 'budget', function (r) {
    var f = r.step(20, 80, 5), c = r.i(6, 19), t = r.step(150, 400, 10), k = r.of([['A club has at most', 'to spend on shirts. The printer charges', 'per shirt', 'shirts'], ['Theo can spend at most', 'on a party. The venue charges', 'per guest', 'guests']]);
    var I = function (a, b, s) { return m(`${a}n + ${b} ${s} ${t}`); };
    return { q: `${k[0]} ${usd(t)} ${k[1]} a ${usd(f)} setup fee plus ${usd(c)} ${k[2]}. Which inequality represents this situation, where $n$ is the number of ${k[3]}?`, c: I(c, f, '\\le'), ok: true,
      w: [[I(c, f, '\\ge'), '“At most” means less than or equal to.'], [I(f, c, '\\le'), 'This swaps the one-time fee and the per-item price.'], [m(`${c}n - ${f} \\le ${t}`), 'The fee is added to the cost, not subtracted.']],
      ex: `The total cost is $${c}n + ${f}$. It can be at most $${t}$, so $${c}n + ${f} \\le ${t}$.` };
  });
  add('ineq', 1, 'solve', function (r) {
    var a = r.i(2, 9), b = r.nz(-20, 20), x = r.i(2, 12), c = a * x + b, g = r.coin(), s = g ? '>' : '<';
    return { q: `Which of the following is a solution to the inequality $${lin(a, b)} ${s} ${num(c)}$?`, c: g ? x + 2 : x - 2, ok: g ? a * (x + 2) + b > c : a * (x - 2) + b < c,
      w: [[x, `This makes the two sides equal, and the inequality is strict.`], [g ? x - 1 : x + 1, 'Substitute it: the inequality is false.'], [g ? x - 3 : x + 3, 'Substitute it: the inequality is false.']],
      ex: `Solve: $${a}x ${s} ${num(c - b)}$, so $x ${s} ${x}$. Only $${g ? x + 2 : x - 2}$ fits.` };
  });
  add('ineq', 2, 'max', function (r) {
    var f = r.i(15, 60), c = r.i(7, 23), n = r.i(5, 18), t = f + c * n + r.i(1, c - 1), k = r.of([['A freight elevator can hold at most', 'pounds. An operator who weighs', 'loads identical boxes that weigh', 'pounds each. What is the greatest number of boxes the operator can take in one trip?', 110, 5]]);
    var W = f + 120, bx = c + 10, tot = W + bx * n + r.i(1, bx - 1);
    return { q: `${k[0]} $${num(tot)}$ ${k[1]} $${W}$ pounds ${k[2]} $${bx}$ ${k[3]}`, a: n, ok: W + bx * n <= tot && W + bx * (n + 1) > tot,
      ex: `$${W} + ${bx}b \\le ${num(tot)}$, so $${bx}b \\le ${num(tot - W)}$ and $b \\le ${num(Math.floor((tot - W) / bx * 100) / 100)}\\ldots$ Boxes come in whole numbers, so round down: $${n}$.` };
  });
  add('ineq', 2, 'point', function (r) {
    var a = r.i(2, 5), b = r.nz(-6, 6), x = r.i(1, 5), y = a * x + b, d = r.i(1, 4);
    var P = function (u, v) { return m(`(${u}, ${v})`); };
    return { q: `Which point $(x, y)$ is a solution to the inequality $y > ${lin(a, b)}$?`, c: P(x, y + d), ok: y + d > a * x + b,
      w: [[P(x, y), 'This point is on the boundary line, and the inequality is strict.'], [P(x, y - d), 'This point is below the line.'], [P(x + 2, y + d), 'At this larger $x$, the line has risen above this point.']],
      ex: `At $x = ${x}$, $${lin(a, b)} = ${y}$. A solution needs a larger $y$, and $${y + d} > ${y}$.`, d: [`y>${a}x${b < 0 ? b : '+' + b}`] };
  });
  add('ineq', 2, 'range', function (r) {
    var lo = r.i(8, 14), hi = lo + r.i(3, 7), g = r.i(18, 34), n = r.i(6, 12);
    return { q: `A hybrid car travels between $${g}$ and $${g + n}$ miles, inclusive, on each gallon of gas. Which inequality represents all possible distances $d$, in miles, the car can travel on $${lo}$ gallons of gas?`, c: m(`${g * lo} \\le d \\le ${(g + n) * lo}`), ok: true,
      w: [[m(`${g + lo} \\le d \\le ${g + n + lo}`), 'This adds the gallons instead of multiplying.'], [m(`${g} \\le d \\le ${g + n}`), 'This is the distance for one gallon.'], [m(`${g * lo} \\le d \\le ${(g + n) * hi}`), 'The upper limit uses the wrong number of gallons.']],
      ex: `Multiply each limit by $${lo}$: $${g}(${lo}) = ${g * lo}$ and $${g + n}(${lo}) = ${(g + n) * lo}$.` };
  });
  add('ineq', 3, 'two', function (r) {
    var p = r.step(30, 60, 5), q = p + r.step(15, 40, 5), n = r.i(8, 16), k = r.i(2, n - 3), W = p * (n - k) + q * k + r.i(0, q - p - 1);
    return { q: `A delivery van carries small crates that weigh $${p}$ pounds each and large crates that weigh $${q}$ pounds each. Each trip must carry at least $${n}$ crates, and the crates can weigh at most $${num(W)}$ pounds in total. What is the greatest number of large crates the van can carry in one trip?`, a: k, ok: p * (n - k) + q * k <= W && p * (n - k - 1) + q * (k + 1) > W,
      ex: `Let $L$ be large crates and $s$ small crates: $L + s \\ge ${n}$ and $${q}L + ${p}s \\le ${num(W)}$. To leave the most room for large crates, use as few small ones as possible: $s = ${n} - L$. Then $${q}L + ${p}(${n} - L) \\le ${num(W)}$, so $${q - p}L \\le ${num(W - p * n)}$ and $L \\le ${num(Math.floor((W - p * n) / (q - p) * 100) / 100)}$. The greatest whole number is $${k}$.`, d: [`x+y>=${n}`, `${q}x+${p}y<=${W}`] };
  });
  add('ineq', 3, 'table', function (r) {
    var a = r.i(2, 5), b = r.nz(-8, 8), xs = [r.i(1, 3), r.i(4, 6), r.i(7, 9)], off = [r.i(1, 4), r.i(1, 4), r.i(1, 4)];
    var mk = function (ds) { return Fig.table([['x', 'y']].concat(xs.map(function (x, i) { return [x, a * x + b + ds[i]]; }))); };
    var good = [-off[0], -off[1], -off[2]], line = lin(a, b);
    return { q: `$$y < ${line}$$For which of the following sets of points $(x, y)$ are all three points solutions to the given inequality?`, ok: good.every(function (g) { return g < 0; }), 
      c: xs.map(function (x, i) { return m(`(${x}, ${a * x + b + good[i]})`); }).join(', '),
      w: [[[-off[0], 0, -off[2]], 'The middle point is on the boundary, so it is not a solution.'], [[off[0], off[1], off[2]], 'All three points are above the line.'], [[-off[0], -off[1], off[2]], 'The last point is above the line.']].map(function (t) { return [xs.map(function (x, i) { return m(`(${x}, ${a * x + b + t[0][i]})`); }).join(', '), t[1]]; }),
      ex: `The line has $y$-values $${xs.map(function (x) { return a * x + b; }).join(', ')}$ at $x = ${xs.join(', ')}$. Every point must be below its value. Only one set does this for all three.`, d: [`y<${a}x${b < 0 ? b : '+' + b}`] };
  });
  add('ineq', 3, 'system', function (r) {
    var a = r.i(1, 3), b = r.i(4, 12), c = r.i(1, 3), x = r.i(2, 6), d = a * x + b + c * x; if (a === 1 && c === 1) return null;
    return { q: sys(`y = ${a === 1 ? '' : a}x + ${b}`, `y = -${c === 1 ? '' : c}x + ${d}`).replace(/&=/, '&\\ge').replace(/&=/, '&\\le') + 'In the $xy$-plane, the point $(x, y)$ is a solution to the given system of inequalities. What is the greatest possible value of $x$?', c: x, ok: a * x + b === -c * x + d,
      w: [[a * x + b, 'This is the $y$-coordinate where the boundary lines meet.'], [d - b, `This is $${a + c}$ times the answer; divide by $${a + c}$.`], [x + b, 'This does not satisfy both inequalities.']],
      ex: `The region is above one line and below the other, so its farthest point to the right is where the lines meet: $${lin(a, b)} = ${lin(-c, d)}$. Then $${a + c}x = ${d - b}$ and $x = ${x}$.`, d: [`y>=${a}x+${b}`, `y<=-${c}x+${d}`] };
  });
})(typeof window !== 'undefined' ? window : globalThis);
