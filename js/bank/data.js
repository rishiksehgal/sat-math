/* Problem-Solving and Data Analysis: original questions. See core.js for the format. */
(function (root) {
  'use strict';
  var B = root.Bank, Fig = root.Fig, h = B.h, add = B.add, frac = h.frac, num = h.num, usd = h.usd, cm = h.cm, lin = h.lin, sum = h.sum;
  var m = function (s) { return '$' + s + '$'; };
  var mean = function (a) { return a.reduce(function (s, x) { return s + x; }, 0) / a.length; };
  var median = function (a) { a = a.slice().sort(function (x, y) { return x - y; }); var k = a.length >> 1; return a.length % 2 ? a[k] : (a[k - 1] + a[k]) / 2; };
  var list = function (a) { return a.slice(0, -1).map(function (x) { return m(num(x)); }).join(', ') + ', ' + m(num(a[a.length - 1])); };

  /* ===== Ratios, rates, units ===== */
  add('rate', 1, 'convert', function (r) {
    var u = r.of([['yards', 'feet', 3], ['gallons', 'quarts', 4], ['hours', 'minutes', 60], ['pounds', 'ounces', 16], ['kilometers', 'meters', 1000], ['feet', 'inches', 12]]), n = r.i(4, 35), a = n * u[2];
    return { q: `How many ${u[1]} are equivalent to $${n}$ ${u[0]}? ($1$ ${u[0] === 'feet' ? 'foot' : u[0].slice(0, -1)} $= ${num(u[2])}$ ${u[1]})`, a: a, ok: a / u[2] === n && String(a).length <= 5,
      ex: `Multiply by the conversion factor: $${n} \\cdot ${num(u[2])} = ${num(a)}$ ${u[1]}.` };
  });
  add('rate', 1, 'ratio', function (r) {
    var a = r.i(2, 7), b = r.i(3, 11), k = r.i(3, 14), c = r.of([['cups of oats', 'cups of milk', 'A recipe'], ['blue tiles', 'white tiles', 'A floor pattern'], ['counselors', 'campers', 'A summer camp']]); if (h.gcd(a, b) > 1 || a === b) return null;
    return { q: `${c[2]} uses a ratio of $${a}$ ${c[0]} to $${b}$ ${c[1]}. At this ratio, how many ${c[1]} go with $${a * k}$ ${c[0]}?`, c: b * k, ok: a * k / (b * k) === a / b,
      w: [[a * k + b - a, 'This keeps the difference the same instead of the ratio.'], [frac(a * a * k, b), 'This sets up the ratio upside down.'], [a * k * b, `This multiplies by $${b}$ without dividing by $${a}$.`]],
      ex: `$${a * k}$ is $${k}$ times $${a}$, so multiply the other part by $${k}$ too: $${b} \\cdot ${k} = ${b * k}$.` };
  });
  add('rate', 1, 'unit', function (r) {
    var v = r.i(12, 65), t = r.i(3, 9), t2 = r.i(10, 16), c = r.of([['A machine fills', 'bottles', 'minutes'], ['A pump moves', 'liters of water', 'minutes'], ['A worker packs', 'boxes', 'hours']]);
    return { q: `${c[0]} $${v * t}$ ${c[1]} in $${t}$ ${c[2]}. At this rate, how many ${c[1]} does it take care of in $${t2}$ ${c[2]}?`.replace('does it take care of', c[0] === 'A worker packs' ? 'does the worker pack' : c[0] === 'A pump moves' ? 'does it move' : 'does it fill'), a: v * t2, ok: v * t2 / t2 === v * t / t,
      ex: `The rate is $\\frac{${v * t}}{${t}} = ${v}$ per ${c[2].slice(0, -1)}. In $${t2}$ ${c[2]}: $${v} \\cdot ${t2} = ${v * t2}$.` };
  });
  add('rate', 2, 'density', function (r) {
    var d = r.i(12, 95) / 10, v = r.step(20, 90, 5), M = +(d * v).toFixed(2), x = r.of(['metal', 'stone', 'plastic', 'glass']);
    return { q: `A sample of ${x} has a mass of $${num(M)}$ grams and a volume of $${v}$ cubic centimeters. What is the density of the sample, in grams per cubic centimeter?`, c: d, ok: Math.abs(d * v - M) < 1e-6,
      w: [[frac(1, 1).n && +(v / M).toFixed(2), 'This divides volume by mass.'], [+(d * 10).toFixed(1), 'This misplaces the decimal point.'], [+(M - v).toFixed(2), 'This subtracts instead of dividing.']],
      ex: `Density is mass divided by volume: $\\frac{${num(M)}}{${v}} = ${num(d)}$.` };
  });
  add('rate', 2, 'speed', function (r) {
    var f = r.step(22, 110, 22), mph = f * 3600 / 5280;
    return { q: `A cyclist, runner or car moving at $${f}$ feet per second is moving at how many miles per hour? ($1$ mile $= 5{,}280$ feet)`.replace('A cyclist, runner or car', 'An object'), a: mph, ok: Number.isInteger(mph) && mph * 5280 / 3600 === f,
      ex: `$\\frac{${f} \\text{ ft}}{1 \\text{ s}} \\cdot \\frac{3{,}600 \\text{ s}}{1 \\text{ hr}} \\cdot \\frac{1 \\text{ mi}}{5{,}280 \\text{ ft}} = ${num(mph)}$ miles per hour.` };
  }, { max: 5 });
  add('rate', 2, 'scale', function (r) {
    var s = r.of([20, 25, 40, 50, 60]), i = r.i(3, 11) + r.of([0, .5]), v = r.of([40, 50, 60]), t = s * i / v * 60; if (!Number.isInteger(t)) return null;
    return { q: `On a map, $1$ inch represents $${s}$ miles. Two towns are $${num(i)}$ inches apart on the map. At a constant speed of $${v}$ miles per hour, how many minutes does it take to drive a straight road between the towns?`, a: t, ok: Math.abs(t / 60 * v - s * i) < 1e-9,
      ex: `The distance is $${num(i)} \\cdot ${s} = ${num(s * i)}$ miles. The time is $\\frac{${num(s * i)}}{${v}} = ${num(+(s * i / v).toFixed(4))}$ hours, which is $${num(t)}$ minutes.` };
  });
  add('rate', 3, 'area', function (r) {
    var u = r.of([['yards', 'feet', 3], ['feet', 'inches', 12], ['meters', 'centimeters', 100]]), n = r.i(3, 24);
    return { q: `A banner has an area of $${n}$ square ${u[0]}. What is the area of the banner, in square ${u[1]}? ($1$ ${u[0] === 'feet' ? 'foot' : u[0].slice(0, -1)} $= ${u[2]}$ ${u[1]})`, c: n * u[2] * u[2], ok: true,
      w: [[n * u[2], `This converts one dimension only. Area needs the factor twice.`], [n * u[2] * 2, 'This doubles the factor instead of squaring it.'], [frac(n * 1, 1).n + u[2] * u[2], 'This adds instead of multiplying.']],
      ex: `One square ${u[0] === 'feet' ? 'foot' : u[0].slice(0, -1)} is $${u[2]} \\cdot ${u[2]} = ${num(u[2] * u[2])}$ square ${u[1]}. So the area is $${n} \\cdot ${num(u[2] * u[2])} = ${num(n * u[2] * u[2])}$.` };
  });
  add('rate', 3, 'rates2', function (r) {
    var w = r.i(3, 8), L = r.i(12, 30), t = r.i(2, 6), g = r.of([2, 3, 4, 5]), tot = w * L * t; if (tot % g) return null;
    var W = r.of([.25, .5]), cost = r.i(3, 9);
    return { q: `A farm waters $${w}$ fields. Each field uses $${L}$ gallons of water per minute for $${t}$ hours a day. The water costs ${usd(cost)} per $1{,}000$ gallons. To the nearest dollar, what is the cost to water all $${w}$ fields for one day?`, a: Math.round(tot * 60 * cost / 1000), ok: Math.abs(tot * 60 * cost / 1000 % 1 - .5) > .02 || null,
      ex: `Each field uses $${L} \\cdot 60 \\cdot ${t} = ${num(L * 60 * t)}$ gallons a day. All $${w}$ use $${num(tot * 60)}$ gallons, which is $${num(tot * 60 / 1000)}$ thousand gallons. The cost is $${num(tot * 60 / 1000)} \\cdot ${cost} \\approx ${Math.round(tot * 60 * cost / 1000)}$ dollars.` };
  });

  /* ===== Percentages ===== */
  add('pct', 1, 'of', function (r) {
    var p = r.step(5, 95, 5), n = r.step(40, 900, 20), a = p * n / 100;
    return { q: `What is $${p}\\%$ of $${n}$?`, c: a, ok: Math.abs(a / n * 100 - p) < 1e-9,
      w: [[n - a, `This is $${100 - p}\\%$ of $${n}$.`], [n - p, 'This subtracts the percent as if it were a number.'], [+(a / 10).toFixed(2), 'This misplaces the decimal point.']], ex: `$${num(p / 100)} \\cdot ${n} = ${num(a)}$.` };
  });
  add('pct', 1, 'what', function (r) {
    var p = r.step(5, 85, 5), n = r.step(60, 600, 20), a = p * n / 100; if (!Number.isInteger(a)) return null;
    var c = r.of([['students at a school', 'walk to school', 'students'], ['seats in a theater', 'are reserved', 'seats'], ['books on a cart', 'are fiction', 'books']]);
    return { q: `Of the $${n}$ ${c[0]}, $${a}$ ${c[1]}. What percent of the ${c[2]} ${c[1]}? (Disregard the % sign when entering your answer.)`, a: p, ok: a / n * 100 - p < 1e-9, ex: `$\\frac{${a}}{${n}} = ${num(p / 100)}$, which is $${p}\\%$.` };
  });
  add('pct', 2, 'reverse', function (r) {
    var p = r.step(10, 45, 5), o = r.step(20, 240, 20), s = o * (100 - p) / 100, k = r.of(['jacket', 'desk lamp', 'backpack', 'pair of headphones']);
    return { q: `During a sale, the price of a ${k} is reduced by $${p}\\%$. The sale price is ${usd(s)}. What was the original price, in dollars, of the ${k}?`, a: o, ok: Math.abs(o - o * p / 100 - s) < 1e-9,
      ex: `The sale price is $${100 - p}\\%$ of the original: $${num((100 - p) / 100)}x = ${num(s)}$. So $x = ${o}$. Adding $${p}\\%$ back to the sale price does not work, because the percent was taken from the original price.` };
  });
  add('pct', 2, 'change', function (r) {
    var o = r.step(40, 400, 20), p = r.step(5, 60, 5), up = r.coin(), n = o * (100 + (up ? p : -p)) / 100; if (!Number.isInteger(n) || p === 50) return null;
    var alt = +(Math.abs(n - o) / n * 100).toFixed(1);
    return { q: `The number of visitors to a museum ${up ? 'increased' : 'decreased'} from $${o}$ on Saturday to $${n}$ on Sunday. What was the percent ${up ? 'increase' : 'decrease'}?`, c: m(p + '\\%'), ok: Math.abs((n - o) / o) * 100 - p < 1e-9,
      w: [[m(num(alt) + '\\%'), 'This divides the change by the new amount instead of the original.'], [m(Math.abs(n - o) + '\\%'), 'This is the change in the number of visitors, not a percent.'], [m((100 - p) + '\\%'), up ? 'This subtracts from $100\\%$.' : 'This is the percent that is left.']],
      ex: `The change is $${Math.abs(n - o)}$. Divide by the original: $\\frac{${Math.abs(n - o)}}{${o}} = ${num(p / 100)} = ${p}\\%$.` };
  });
  add('pct', 3, 'chain', function (r) {
    var a = r.step(120, 280, 20), b = r.step(20, 80, 10), c = r.step(20, 80, 5), p = a * b / 100;
    return { q: `The number $x$ is $${a}\\%$ of the number $y$. The number $y$ is $${b}\\%$ of the number $z$. The number $w$ is $${c}\\%$ of $x$. If $w = kz$, what is the value of $k$?`, a: +(a * b * c / 1e6).toFixed(6), ok: Math.abs(1000 * b / 100 * a / 100 * c / 100 - 1000 * (a * b * c / 1e6)) < 1e-6 && String(+(a * b * c / 1e6).toFixed(6)).replace(/^0/, '').length <= 5,
      ex: `$x = ${num(a / 100)}y$ and $y = ${num(b / 100)}z$, so $x = ${sum([[p / 100, 'z']])}$. Then $w = ${num(c / 100)}(${sum([[p / 100, 'z']])}) = ${num(+(a * b * c / 1e6).toFixed(6))}z$.` };
  });
  add('pct', 3, 'twostep', function (r) {
    var u = r.step(10, 60, 10), d = r.step(10, 60, 10), net = +((1 + u / 100) * (1 - d / 100) * 100 - 100).toFixed(4); if (net === 0 || u === d && r.coin() || Math.abs(net) === Math.abs(u - d)) return null;
    var w = net > 0 ? 'increase' : 'decrease', T = function (x) { return `A $${num(Math.abs(x))}\\%$ ${x > 0 ? 'increase' : 'decrease'}`; };
    if (u === d) return null;
    return { q: `The value of a stamp increased by $${u}\\%$ one year and then decreased by $${d}\\%$ the next year. Which describes the total change in value over the two years?`.replace('Which describes', 'Which of the following describes'), c: T(net), ok: Math.abs(200 * (1 + u / 100) * (1 - d / 100) - 200 - 2 * net) < 1e-6,
      w: [[T(u - d), 'This combines the percents directly. The second percent applies to a new amount.'], [T(-net), 'This has the wrong direction.'], [T(u + d), 'This adds the two percents.']],
      ex: `Multiply the two factors: $${num(1 + u / 100)} \\cdot ${num(1 - d / 100)} = ${num((1 + u / 100) * (1 - d / 100))}$. That is a $${num(Math.abs(net))}\\%$ ${w}.` };
  });
  add('pct', 3, 'more', function (r) {
    var p = r.of([20, 25, 50, 60, 100, 150]), n = r.step(40, 200, 20), a = n * (1 + p / 100), q = r.step(10, 60, 10), b = a * (1 + q / 100); if (!Number.isInteger(b)) return null;
    return { q: `In $2024$, a town planted $${p}\\%$ more trees than it planted in $2023$. In $2025$, it planted $${q}\\%$ more trees than it planted in $2024$. The town planted $${num(b)}$ trees in $2025$. How many trees did it plant in $2023$?`, a: n, ok: Math.abs(n * (1 + p / 100) * (1 + q / 100) - b) < 1e-9,
      ex: `Let $t$ be the number in $2023$. Then $${num(1 + q / 100)}(${num(1 + p / 100)}t) = ${num(b)}$, so $${num((1 + q / 100) * (1 + p / 100))}t = ${num(b)}$ and $t = ${n}$.` };
  });

  /* ===== One-variable data ===== */
  add('onev', 1, 'mean', function (r) {
    var a = [0, 0, 0, 0, 0].map(function () { return r.i(4, 40); }), M = mean(a); if (!Number.isInteger(M) || M === median(a)) return null;
    return { q: `$$${a.join(',\\ ')}$$What is the mean of the data set shown?`, c: M, ok: M * 5 === a.reduce(function (x, y) { return x + y; }),
      w: [[median(a), 'This is the median.'], [Math.max.apply(0, a) - Math.min.apply(0, a), 'This is the range.'], [M * 5, `This is the sum. Divide it by $5$.`]], ex: `The sum is $${M * 5}$. Divide by the $5$ values: $\\frac{${M * 5}}{5} = ${M}$.` };
  });
  add('onev', 1, 'median', function (r) {
    var a = [0, 0, 0, 0, 0, 0, 0].map(function () { return r.i(10, 60); }), s = a.slice().sort(function (x, y) { return x - y; }); if (new Set(a).size < 7 || a[3] === s[3]) return null;
    return { q: `The list gives the number of minutes $7$ students spent reading one evening.$$${a.join(',\\ ')}$$What is the median number of minutes?`, a: s[3], ok: a.filter(function (x) { return x < s[3]; }).length === 3,
      ex: `Put the values in order: $${s.join(', ')}$. The middle (4th) value is $${s[3]}$.` };
  });
  add('onev', 1, 'dots', function (r) {
    var lo = r.i(1, 12), c = {}, tot = 0, k; for (k = 0; k < 6; k++) { c[lo + k] = r.i(1, 6); tot += c[lo + k]; }
    var t = lo + r.i(2, 4), a = 0; for (k = t; k < lo + 6; k++) a += c[k];
    var x = r.of([['Number of pets seen', 'walkers in a park and recorded the number of pets each one saw', 'walkers', 'saw'], ['Books read', 'students and recorded the number of books each one read last year', 'students', 'read']]);
    return { fig: Fig.dots(c, x[0]), q: `Maya surveyed ${x[1]}. The dot plot shows the results. How many of these ${x[2]} ${x[3]} at least $${t}$?`, c: a, ok: a < tot,
      w: [[a - c[t], `“At least $${t}$” includes $${t}$ itself.`], [tot - a, `This counts the ${x[2]} below $${t}$.`], [c[t], `This counts only the dots at $${t}$.`]], ex: `Count the dots at $${t}$ and above. There are $${a}$.` };
  });
  add('onev', 2, 'missing', function (r) {
    var n = r.i(4, 7), M = r.i(70, 92), M2 = M + r.nz(-3, 3), x = M2 * (n + 1) - M * n; if (x < 40 || x > 100) return null;
    return { q: `After $${n}$ quizzes, Leila's mean score is $${M}$. After one more quiz, her mean score is $${M2}$. What was her score on the last quiz?`, a: x, ok: (M * n + x) / (n + 1) === M2,
      ex: `The first $${n}$ scores add to $${n} \\cdot ${M} = ${n * M}$. All $${n + 1}$ add to $${n + 1} \\cdot ${M2} = ${(n + 1) * M2}$. The last score is the difference, $${x}$.` };
  });
  add('onev', 2, 'freq', function (r) {
    var lo = r.i(0, 5), f = [r.i(2, 9), r.i(2, 9), r.i(2, 9), r.i(2, 9), r.i(2, 9)], a = []; f.forEach(function (k, i) { while (k--) a.push(lo + i); });
    var md = median(a); if (a.length % 2 === 0 || md === lo + 2 && r.i(0, 2) || md === median(f)) return null;
    return { fig: Fig.table([['Number of siblings or goals', 'Frequency']].map(function () { return ['Goals scored', 'Number of games']; }).concat(f.map(function (k, i) { return [lo + i, k]; }))), q: 'The frequency table summarizes the number of goals a team scored in each game of a season. What is the median number of goals scored?', c: md, ok: a[(a.length - 1) / 2] === md,
      w: [[median(f), 'This is the median of the frequencies, not of the goals.'], [md === lo + 2 ? md + 1 : lo + 2, md === lo + 2 ? 'Count the games again to find the middle one.' : 'This is the middle row of the table. The rows do not all count the same.'], [a.length, 'This is the number of games.']],
      ex: `There are $${a.length}$ games, so the median is value number $${(a.length + 1) / 2}$ in order. Add the frequencies from the top until you reach it: it falls in the row for $${md}$.` };
  });
  add('onev', 2, 'spread', function (r) {
    var c = r.i(20, 60), d1 = [[-1, -1, 0, 1, 1], [-1, 0, 0, 0, 1], [-2, 0, 0, 0, 2]], d2 = [[-12, -6, 0, 6, 12], [-9, -8, 0, 8, 9], [-10, -5, 0, 5, 10]], f = r.coin(), g = r.i(5, 15);
    var a = r.of(d1).map(function (x) { return x + c; }), b = r.of(d2).map(function (x) { return x + c + (f ? 0 : g); });
    return { q: `Data set A: $${a.join(', ')}$\nData set B: $${b.join(', ')}$\nWhich statement correctly compares the means and standard deviations of the two data sets?`, c: `The means are ${f ? 'equal' : 'different'}, and the standard deviations are different.`, ok: (mean(a) === mean(b)) === f,
      w: [[`The means are ${f ? 'different' : 'equal'}, and the standard deviations are different.`, `Compute both means and compare.`], [`The means are ${f ? 'equal' : 'different'}, and the standard deviations are equal.`, 'The values in B are much farther from their mean.'], [`The means are ${f ? 'different' : 'equal'}, and the standard deviations are equal.`, 'Check both the center and the spread.']],
      ex: `The means are $${mean(a)}$ and $${mean(b)}$. Standard deviation measures how far values are from the mean. The values in A are packed closely and the values in B are spread out, so B has the larger standard deviation.` };
  });
  add('onev', 3, 'combine', function (r) {
    var n1 = r.step(10, 60, 5), n2 = r.step(10, 60, 5), m1 = r.i(60, 95), m2 = r.i(60, 95), M = (n1 * m1 + n2 * m2) / (n1 + n2); if (!Number.isInteger(M) || n1 === n2 || m1 === m2) return null;
    var simple = (m1 + m2) / 2;
    return { q: `A scientist measured the masses of $${n1}$ rock samples from one site and $${n2}$ rock samples from another site. The mean mass was $${m1}$ grams at the first site and $${m2}$ grams at the second. What was the mean mass, in grams, of all $${n1 + n2}$ samples?`, c: M, ok: true,
      w: [[simple, 'This averages the two means. The groups are different sizes, so they do not count equally.'], [m1 + m2 - M, 'This swaps the sizes of the two groups.'], [M + (m1 > m2 ? 1 : -1) * 2 || M + 1, 'Check the total mass again.']],
      ex: `The total mass is $${n1}(${m1}) + ${n2}(${m2}) = ${num(n1 * m1 + n2 * m2)}$ grams. Divide by $${n1 + n2}$: $${M}$.` };
  });
  add('onev', 3, 'outlier', function (r) {
    var a = [0, 0, 0, 0, 0, 0, 0, 0].map(function () { return r.i(40, 60); }).sort(function (x, y) { return x - y; }), big = r.step(120, 200, 10), full = a.concat(big);
    if (median(a) !== median(full) && r.coin()) return null;
    var same = median(a) === median(full);
    return { q: `A data set has $9$ values:$$${full.join(',\\ ')}$$The value $${big}$ is removed to make a new data set with $8$ values. Which statement about the new data set is true?`, c: `The mean decreases by more than the median does.`, ok: mean(full) - mean(a) > median(full) - median(a),
      w: [['The median decreases by more than the mean does.', 'One extreme value moves the mean much more than the median.'], ['The mean and the median decrease by the same amount.', 'Compute both: the changes are different.'], ['The mean increases.', 'Removing the largest value lowers the mean.']],
      ex: `The mean goes from about $${num(+mean(full).toFixed(1))}$ to about $${num(+mean(a).toFixed(1))}$. The median ${same ? `stays at $${num(median(a))}$` : `goes from $${num(median(full))}$ to $${num(median(a))}$`}. An outlier affects the mean far more than the median.` };
  });
  add('onev', 3, 'maxval', function (r) {
    var n = r.of([5, 7]), M = r.i(14, 30), md = M + r.i(2, 6), lo = r.i(1, 6), k = (n - 1) / 2, big = M * n - lo * k - md * k; if (big <= md) return null;
    return { q: `A data set of $${n}$ positive integers has a mean of $${M}$ and a median of $${md}$. The least value in the data set is $${lo}$. What is the greatest possible value in the data set?`, a: big, ok: (lo * k + md * k + big) / n === M,
      ex: `The values add to $${n} \\cdot ${M} = ${n * M}$. To make one value as large as possible, make the others as small as possible: $${k}$ values equal to $${lo}$, and $${k}$ values equal to $${md}$ (the median and any others above it except the largest). The largest is $${n * M} - ${k}(${lo}) - ${k}(${md}) = ${big}$.` };
  });

  /* ===== Two-variable data ===== */
  function cloud(r, a, b, n, x0, x1, jit, dy) { var p = []; for (var i = 0; i < n; i++) { var x = x0 + (x1 - x0) * (i + .5) / n; p.push([+x.toFixed(2), +(a * x + b + r.nz(-10, 10) / 10 * jit).toFixed(2)]); } return p; }
  add('twov', 1, 'predict', function (r) {
    var a = r.of([1, 1.5, 2, -1, -1.5]), b = a > 0 ? r.i(2, 6) : r.i(18, 22), x = r.of([4, 6, 8]), y = a * x + b, p = cloud(r, a, b, 10, 0, 10, 1.6);
    if (y !== Math.round(y)) return null;
    return { fig: Fig.plane({ x: [0, 10, 2], y: [0, 28, 4], fns: [function (t) { return a * t + b; }], pts: p, label: 'Scatterplot with a line of best fit' }), q: `The scatterplot shows the relationship between $x$ and $y$. A line of best fit is also shown. Of the following, which is closest to the $y$-value predicted by the line of best fit when $x = ${x}$?`, c: y, ok: p.every(function (q) { return q[1] > 0 && q[1] < 28; }),
      w: [[y + 5, 'This is well above the line.'], [Math.max(1, y - 5), 'This is well below the line.'], [x, 'This is the $x$-value.']], ex: `Go up from $x = ${x}$ to the line, not to a data point. The line is at about $y = ${y}$.` };
  });
  add('twov', 1, 'sign', function (r) {
    var up = r.coin(), s = r.of([.6, 1, 1.4]) * (up ? 1 : -1), b = up ? r.of([1, 2]) : r.of([15, 16, 17]), p = cloud(r, s, b, 12, 0, 10, 1.2), E = function (a, c) { return m('y = ' + sum([[c, ''], [a, 'x']])); };
    return { fig: Fig.plane({ x: [0, 10, 2], y: [0, 18, 2], pts: p, label: 'Scatterplot' }), q: 'Which equation is the most appropriate linear model for the data shown in the scatterplot?', c: E(s, b), ok: p.every(function (q) { return q[1] >= 0 && q[1] <= 18; }),
      w: [[E(-s, b), 'This line has the wrong direction.'], [E(s, -b), 'This line crosses the $y$-axis below $0$.'], [E(-s, -b), 'Both the slope and the intercept are wrong.']], ex: `The points ${up ? 'rise' : 'fall'} from left to right, so the slope is ${up ? 'positive' : 'negative'}. They would meet the $y$-axis near $${b}$.` };
  });
  add('twov', 1, 'bars', function (r) {
    var y0 = r.i(2015, 2019), v = [0, 0, 0, 0, 0].map(function () { return r.step(20, 100, 10); }), i = r.i(0, 3), d = v[i + 1] - v[i]; if (!d) return null;
    return { fig: Fig.bars(v.map(function (k, j) { return [y0 + j, k]; }), { step: 20, xl: 'Year', yl: 'Members' }), q: `The bar graph shows the number of members of a chess club in each of $5$ years. How many ${d > 0 ? 'more' : 'fewer'} members did the club have in $${y0 + i + 1}$ than in $${y0 + i}$?`, a: Math.abs(d), ok: true, ex: `The club had $${v[i + 1]}$ members in $${y0 + i + 1}$ and $${v[i]}$ in $${y0 + i}$. The difference is $${Math.abs(d)}$.` };
  });
  add('twov', 2, 'above', function (r) {
    var a = r.of([1, 1.5, -1]), b = a > 0 ? 3 : 16, p = cloud(r, a, b, r.i(9, 12), 0, 10, 2.4).filter(function (q) { return Math.abs(q[1] - a * q[0] - b) > .55; }), up = p.filter(function (q) { return q[1] > a * q[0] + b; }).length, g = r.coin(), A = g ? up : p.length - up; if (p.length < 8 || up === p.length - up || A < 2) return null;
    return { fig: Fig.plane({ x: [0, 10, 2], y: [0, 22, 2], fns: [function (t) { return a * t + b; }], pts: p, label: 'Scatterplot with a line of best fit' }), q: `The scatterplot shows $${p.length}$ data points and a line of best fit. For how many of the data points is the actual $y$-value ${g ? 'greater' : 'less'} than the $y$-value predicted by the line of best fit?`, a: A, ok: p.every(function (q) { return q[1] > 0 && q[1] < 22; }), ex: `Count the points ${g ? 'above' : 'below'} the line. There are $${A}$.` };
  });
  add('twov', 2, 'slope', function (r) {
    var a = r.i(12, 48) / 10, b = r.i(30, 90), c = r.of([['the number of hours a student studied, $x$, and the student\'s test score, $y$', 'each additional hour of study', 'points', 'test score'], ['the daily high temperature, $x$, in degrees Celsius, and the number of cold drinks sold, $y$', 'each additional degree Celsius', 'drinks', 'number of drinks sold'], ['the age of a tree, $x$, in years, and its height, $y$, in feet', 'each additional year', 'feet', 'height']]);
    return { q: `A line of best fit for the relationship between ${c[0]}, is $y = ${num(a)}x + ${b}$. Which is the best interpretation of $${num(a)}$ in this context?`, c: `For ${c[1]}, the predicted ${c[3]} increases by $${num(a)}$ ${c[2]}.`, ok: true,
      w: [[`For ${c[1]}, the predicted ${c[3]} increases by $${b}$ ${c[2]}.`, 'This uses the $y$-intercept as the slope.'], [`The predicted ${c[3]} is $${num(a)}$ ${c[2]} when $x = 0$.`, `That value is the $y$-intercept, $${b}$.`], [`The predicted ${c[3]} increases by $${num(a)}\\%$ for ${c[1]}.`, 'A slope is an amount, not a percent.']], ex: `In $y = mx + b$, the slope $m$ is the predicted change in $y$ when $x$ goes up by $1$.` };
  });
  add('twov', 3, 'pickmodel', function (r) {
    var a = r.of([3, 4, 5, 6, 8]), b = r.of([1.5, 2, 3]), x = [0, 1, 2, 3], y = x.map(function (t) { return +(a * Math.pow(b, t)).toFixed(3); }), n = y.map(function (v, i) { return i ? +(v + r.of([-.1, .1, 0])).toFixed(1) : +v.toFixed(1); }), k = +(y[1] - y[0]).toFixed(2);
    return { fig: Fig.table([['x'].concat(x), ['y'].concat(n)], { side: 1, noHead: 1 }), q: 'The table shows four pairs of values for two related quantities. Which equation is the best model for the relationship?', c: m(`y = ${a}(${num(b)})^x`), ok: true,
      w: [[m(`y = ${a} + ${num(k)}x`), 'A line fits the first two points but falls far below the later ones.'], [m(`y = ${num(b)}(${a})^x`), 'This swaps the starting value and the growth factor.'], [m(`y = ${a}(${num(b)})^{-x}`), 'This model decreases.']],
      ex: `Each $y$-value is about $${num(b)}$ times the one before it, so the relationship is exponential. At $x = 0$, $y = ${a}$.`, d: ['y1~a*b^x1'] };
  });
  add('twov', 3, 'residual', function (r) {
    var a = r.i(11, 39) / 10, b = r.i(5, 30), x = r.step(10, 40, 5), e = r.nz(-6, 6), y = +(a * x + b + e).toFixed(1);
    return { q: `A line of best fit for a data set is $y = ${num(a)}x + ${b}$. For the data point $(${x}, k)$, the actual $y$-value is $${Math.abs(e)}$ ${e > 0 ? 'more' : 'less'} than the $y$-value the line predicts. What is the value of $k$?`, c: y, ok: Math.abs(y - e - a * x - b) < 1e-6,
      w: [[+(y - e).toFixed(1), 'This is the predicted value.'], [+(y - 2 * e).toFixed(1), 'This moves in the wrong direction from the line.'], [+(a * x + e).toFixed(1), 'This leaves out the $y$-intercept.']], ex: `The line predicts $${num(a)}(${x}) + ${b} = ${num(+(a * x + b).toFixed(1))}$. The actual value is $${Math.abs(e)}$ ${e > 0 ? 'more' : 'less'}: $${num(y)}$.` };
  });

  /* ===== Probability ===== */
  add('prob', 1, 'simple', function (r) {
    var c = [r.i(3, 14), r.i(3, 14), r.i(3, 14)], n = c[0] + c[1] + c[2], i = r.i(0, 2), k = ['red', 'blue', 'green'];
    return { q: `A bag contains $${c[0]}$ red marbles, $${c[1]}$ blue marbles and $${c[2]}$ green marbles. If one marble is selected at random, what is the probability of selecting a ${k[i]} marble?`, c: frac(c[i], n), ok: true,
      w: [[frac(c[i], n - c[i]), 'This compares the color to the other marbles, not to all of them.'], [frac(n - c[i], n), `This is the probability of not selecting ${k[i]}.`], [frac(1, 3), 'The three colors are not equally likely.']], ex: `There are $${n}$ marbles and $${c[i]}$ are ${k[i]}: $\\frac{${c[i]}}{${n}}${frac(c[i], n).d < n ? ' = ' + num(frac(c[i], n)) : ''}$.` };
  });
  function two(r, lo, hi) { return [[r.i(lo, hi), r.i(lo, hi)], [r.i(lo, hi), r.i(lo, hi)]]; }
  function twoTable(t, R, C) { return Fig.table([[''].concat(C, 'Total')].concat(t.map(function (w, i) { return [R[i], w[0], w[1], w[0] + w[1]]; }), [['Total', t[0][0] + t[1][0], t[0][1] + t[1][1], t[0][0] + t[0][1] + t[1][0] + t[1][1]]]), { side: 1 }); }
  var SETS = [[['Grade 11', 'Grade 12'], ['Bus', 'Car'], 'students', 'how they get to school', ['is in grade 11', 'is in grade 12'], ['rides the bus', 'comes by car']], [['Morning', 'Evening'], ['Tea', 'Coffee'], 'customers', 'when they visited a café and what they ordered', ['visited in the morning', 'visited in the evening'], ['ordered tea', 'ordered coffee']], [['Violin', 'Piano'], ['Beginner', 'Advanced'], 'music students', 'their instrument and level', ['plays violin', 'plays piano'], ['is a beginner', 'is advanced']]];
  add('prob', 1, 'table', function (r) {
    var t = two(r, 8, 45), s = r.of(SETS), i = r.i(0, 1), j = r.i(0, 1), n = t[0][0] + t[0][1] + t[1][0] + t[1][1], row = t[i][0] + t[i][1];
    return { fig: twoTable(t, s[0], s[1]), q: `For $${n}$ ${s[2]}, the table summarizes ${s[3]}. If one of these ${s[2]} is selected at random, what is the probability of selecting one who ${s[4][i]} and ${s[5][j]}? (Express your answer as a decimal or fraction, not as a percent.)`, a: frac(t[i][j], n), ok: row < n, ex: `$${t[i][j]}$ of all $${n}$ ${s[2]} fit both descriptions: $\\frac{${t[i][j]}}{${n}}${frac(t[i][j], n).d < n ? ' = ' + num(frac(t[i][j], n)) : ''}$.` };
  });
  add('prob', 2, 'cond', function (r) {
    var t = two(r, 8, 45), s = r.of(SETS), i = r.i(0, 1), j = r.i(0, 1), n = t[0][0] + t[0][1] + t[1][0] + t[1][1], row = t[i][0] + t[i][1], col = t[0][j] + t[1][j]; if (row === col) return null;
    return { fig: twoTable(t, s[0], s[1]), q: `For $${n}$ ${s[2]}, the table summarizes ${s[3]}. One of these ${s[2]} is selected at random. What is the probability that the person ${s[5][j]}, given that the person ${s[4][i]}?`, c: frac(t[i][j], row), ok: true,
      w: [[frac(t[i][j], n), 'This divides by everyone, not just the group you are told about.'], [frac(t[i][j], col), 'This uses the wrong group as the total.'], [frac(row, n), 'This is the probability of being in the given group.']], ex: `“Given that” limits you to the $${row}$ people in the ${s[0][i]} row. Of those, $${t[i][j]}$ fit: $\\frac{${t[i][j]}}{${row}}${frac(t[i][j], row).d < row ? ' = ' + num(frac(t[i][j], row)) : ''}$.` };
  });
  add('prob', 2, 'count', function (r) {
    var d = r.of([4, 5, 8, 10]), n = r.i(1, d - 1), k = r.i(6, 30), T = d * k; if (h.gcd(n, d) > 1) return null;
    return { q: `Each of the $${T}$ tickets in a drawing is either a winning ticket or a losing ticket. If one ticket is selected at random, the probability of selecting a winning ticket is $${num(n / d)}$. How many losing tickets are there?`, a: T - n * k, ok: Math.abs((T - (T - n * k)) / T - n / d) < 1e-9, ex: `There are $${num(n / d)}(${T}) = ${n * k}$ winning tickets, so $${T} - ${n * k} = ${T - n * k}$ are losing tickets.` };
  });
  add('prob', 3, 'unknown', function (r) {
    var a = r.i(6, 24), b = r.i(6, 24), p = r.i(1, 4), q = r.i(5, 9), x = (q * a - p * (a + b)) / p; if (h.gcd(p, q) > 1 || x < 5 || !Number.isInteger(x) || x > 80) return null;
    return { q: `A box contains $${a}$ silver coins, $${b}$ gold coins and $x$ bronze coins. If one coin is selected at random, the probability of selecting a silver coin is $\\frac{${p}}{${q}}$. What is the value of $x$?`, a: x, ok: Math.abs(a / (a + b + x) - p / q) < 1e-9, ex: `$\\frac{${a}}{${a + b} + x} = \\frac{${p}}{${q}}$. Cross multiply: $${a * q} = ${p === 1 ? a + b + ' + x' : p + '(' + (a + b) + ' + x)'}$. So $${a + b} + x = ${a * q / p}$ and $x = ${x}$.` };
  });
  add('prob', 3, 'condmiss', function (r) {
    var row = r.i(4, 12) * 5, p = r.of([20, 40, 60, 80]), a = row * p / 100, row2 = r.i(4, 14) * 4, q = r.of([25, 50, 75]), b = row2 * q / 100, d = frac(a, a + b); if (a === b) return null;
    return { q: `At a clinic, $${row}$ patients received treatment A and $${row2}$ patients received treatment B. Of the patients who received treatment A, $${p}\\%$ improved. Of the patients who received treatment B, $${q}\\%$ improved. If one patient who improved is selected at random, what is the probability that the patient received treatment A?`, c: d, ok: true,
      w: [[frac(p, 100), 'This is the probability of improving, given treatment A. The condition is reversed.'], [frac(a, row + row2), 'This divides by all patients, not just those who improved.'], [frac(row, row + row2), 'This ignores who improved.']], ex: `Improved with A: $${a}$. Improved with B: $${b}$. Of the $${a + b}$ who improved, $${a}$ had treatment A: $\\frac{${a}}{${a + b}}${d.d < a + b ? ' = ' + num(d) : ''}$.` };
  });

  /* ===== Sample statistics ===== */
  add('samp', 1, 'estimate', function (r) {
    var n = r.of([50, 80, 100, 120, 150, 200]), k = r.i(2, 9), p = r.i(12, 88), a = n * p / 100, N = n * r.i(8, 40), c = r.of([['residents of a town', 'support building a new park'], ['students at a university', 'live on campus'], ['light bulbs made in one day', 'are defective']]); if (!Number.isInteger(a)) return null;
    return { q: `From a population of $${num(N)}$ ${c[0]}, $${n}$ were selected at random. In the sample, $${a}$ ${c[1]}. Based on the sample, which is the best estimate of the number in the population that ${c[1]}?`, c: N * p / 100, ok: Number.isInteger(N * p / 100),
      w: [[N - N * p / 100, 'This estimates the number that do not.'], [a, 'This is the number in the sample only.'], [N - a, 'This subtracts the sample count from the population.']], ex: `The sample proportion is $\\frac{${a}}{${n}} = ${num(p / 100)}$. Apply it to the population: $${num(p / 100)} \\cdot ${num(N)} = ${num(N * p / 100)}$.` };
  });
  add('samp', 2, 'margin', function (r) {
    var M = r.i(22, 78), e = r.i(2, 6), c = r.of([['the mean number of minutes commuters spend traveling to work', 'minutes', 'commuters in the city'], ['the mean age of members of a gym', 'years', 'members of the gym']]);
    return { q: `A random sample was used to estimate ${c[0]}. The estimate is $${M}$ ${c[1]}, with an associated margin of error of $${e}$ ${c[1]}. Which is the most appropriate conclusion about all ${c[2]}?`, c: `It is plausible that the mean is between $${M - e}$ and $${M + e}$ ${c[1]}.`, ok: true,
      w: [[`The mean is exactly $${M}$ ${c[1]}.`, 'A sample gives an estimate, not an exact value.'], [`Every value is between $${M - e}$ and $${M + e}$ ${c[1]}.`, 'The interval describes the mean, not individual values.'], [`It is not possible that the mean is less than $${M}$ ${c[1]}.`, 'The margin of error extends below the estimate too.']], ex: `Subtract and add the margin of error: $${M} - ${e} = ${M - e}$ and $${M} + ${e} = ${M + e}$. Values in this range are plausible for the population mean.` };
  });
  add('samp', 2, 'interval', function (r) {
    var p = r.i(35, 65), e = r.i(2, 7), N = r.step(2000, 9000, 500), hi = (p + e) / 100 * N; if (!Number.isInteger(hi)) return null;
    return { q: `In a random sample of voters in a district, $${p}\\%$ said they favor a proposal. The margin of error is $${e}$ percentage points. The district has $${num(N)}$ voters. Based on the sample, what is the greatest plausible number of voters in the district who favor the proposal?`, a: hi, ok: hi / N * 100 - p - e < 1e-9, ex: `The plausible range is $${p - e}\\%$ to $${p + e}\\%$. The upper end is $${num((p + e) / 100)} \\cdot ${num(N)} = ${num(hi)}$.` };
  });
  add('samp', 3, 'compare', function (r) {
    var a = r.i(40, 60), e1 = r.i(5, 8), e2 = r.i(1, 3), n = r.step(100, 300, 50), b = a + r.nz(-2, 2);
    return { q: `Two random samples were taken from the same population to estimate the percent of households with a pet. Sample A gave $${a}\\%$ with a margin of error of $${e1}\\%$. Sample B gave $${b}\\%$ with a margin of error of $${e2}\\%$. The margins of error were calculated in the same way. Which is the most appropriate reason that the margin of error for sample B is smaller?`, c: 'Sample B included more households.', ok: e2 < e1,
      w: [['Sample B included fewer households.', 'A smaller sample gives a larger margin of error.'], [`Sample B found a ${b > a ? 'higher' : 'lower'} percent of households with a pet.`, 'A difference this small in the estimates does not explain it.'], ['Sample B was not selected at random.', 'Both samples were random, and a poor method would not shrink the margin of error.']], ex: 'Larger random samples vary less, so estimates from them have smaller margins of error.' };
  });

  /* ===== Evaluating claims ===== */
  var ST = [['a stretching routine', 'the number of injuries', 'runners in a running club', 'runners in the club', 'already did a stretching routine'], ['a memory app', 'scores on a recall test', 'residents of a retirement community', 'residents of the community', 'already used a memory app'], ['a new fertilizer', 'tomato yield', 'tomato plants in a greenhouse', 'tomato plants in the greenhouse', 'had been given a new fertilizer'], ['an afternoon snack', 'attention in class', 'students at one middle school', 'students at the school', 'already ate an afternoon snack'], ['a standing desk', 'back pain', 'employees of one company', 'employees of the company', 'already used a standing desk']];
  add('claim', 1, 'who', function (r) {
    var c = r.of([['a city library', 'members of the library', 'weekend hours', 'people who live in the city', 'people who use any library', 'members who visit on weekends'], ['a high school', 'students at the school', 'a later start time', 'high school students in the state', 'people who live near the school', 'students who take the bus'], ['a fitness center', 'members of the center', 'a new pool', 'adults in the town', 'people who exercise regularly', 'members who swim']]), n = r.step(80, 300, 20);
    return { q: `The staff at ${c[0]} selected $${n}$ ${c[1]} at random and asked whether they support ${c[2]}. What is the largest population to which the results can be generalized?`, c: `All ${c[1]}`, ok: true, w: [[`The $${n}$ people surveyed`, 'A random sample lets you go beyond the people asked.'], [`All ${c[3]}`, `The sample came only from ${c[1]}.`], [`All ${c[5]}`, 'This is only part of the group that was sampled.']], ex: `Results from a random sample apply to the group it was drawn from: all ${c[1]}.` };
  });
  add('claim', 2, 'cause', function (r) {
    var s = r.of(ST), n = r.step(60, 200, 20);
    return { q: `A researcher recorded whether each of $${n}$ randomly selected ${s[2]} ${s[4]}, and measured ${s[1]}. The researcher found an association between the two. Which conclusion is best supported?`, c: `There is an association among ${s[3]}, but the study does not show cause and effect.`, ok: true,
      w: [[`${s[0][0].toUpperCase() + s[0].slice(1)} causes a change in ${s[1]} for all ${s[3]}.`, 'Nothing was assigned at random, so other differences could explain the result.'], [`${s[0][0].toUpperCase() + s[0].slice(1)} causes a change in ${s[1]} for everyone everywhere.`, 'The study shows neither cause nor a result beyond the group sampled.'], ['No conclusion about an association is possible.', 'The sample was random, so the association can be generalized to its population.']], ex: 'Random selection allows generalizing to the group sampled. Cause and effect needs random assignment to treatments, and this study only observed.' };
  });
  add('claim', 3, 'design', function (r) {
    var s = r.of(ST), n = r.step(60, 200, 20), vol = r.coin();
    return { q: `${vol ? `From volunteers among the ${s[2]}, $${n}$ were` : `At random, $${n}$ ${s[2]} were selected and`} assigned at random to one of two groups. One group was given ${s[0]} and the other was not. After $8$ weeks, the difference in ${s[1]} between the groups was statistically significant. Which conclusion is most appropriate?`.replace('selected and assigned', 'selected and then assigned').replace(/volunteers among the tomato plants in a greenhouse/, 'the healthiest tomato plants in a greenhouse'),
      c: vol ? `The treatment likely caused the difference for those in the study, but the result may not apply to all ${s[3]}.` : `The treatment likely caused the difference, and the result can be generalized to all ${s[3]}.`, ok: true,
      w: [[vol ? `The treatment likely caused the difference, and the result can be generalized to all ${s[3]}.` : `The treatment likely caused the difference for those in the study, but the result may not apply to all ${s[3]}.`, vol ? 'Those in the study were not a random sample, so the result may not generalize.' : 'Those in the study were randomly selected, so the result does generalize.'], ['The treatment is associated with the difference, but the study cannot show cause.', 'Random assignment to groups is what allows a conclusion about cause.'], ['The result can be generalized to all people and settings.', 'No study of one group supports this.']], ex: `Random assignment supports cause and effect. Random selection supports generalizing. This study had random assignment ${vol ? 'but not random selection' : 'and random selection'}.` };
  });
})(typeof window !== 'undefined' ? window : globalThis);
