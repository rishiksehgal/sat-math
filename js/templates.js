// SAT Math MVP — parameterized question templates, difficulty tiers 1-3.
// Original questions only. Deterministic answers computed from parameters.
// Tier 1 is the Rishik-approved Step 1 set (Dec 24, 2026), with coefficient
// formatting fixed (x, not 1x; zero terms dropped; no "+ -") and strategy
// tags re-checked against Desmos-first / pattern-recognition paths.
// Tiers 2-3 (Dec 25, 2026) add steps, traps, and hidden setups — not bigger
// numbers. Each generator takes a seeded RNG and returns a question instance
// with named-mistake distractors, a fastest strategy, and an alternative.
// Rishik's tier-3 verification flags (Dec 25, 2026): break-even plans and the
// 30-60-90 ratio are tier 2 (medium / reference-sheet), two exponential models
// are algebra-first, non-money percent answers drop ".00", and every question
// carries a variant_key so a session can avoid repeating a sub-variant.

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const ri = (rng, lo, hi) => lo + Math.floor(rng() * (hi - lo + 1)); // inclusive int
const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
const nz = (rng, lo, hi) => { let v = 0; while (v === 0) v = ri(rng, lo, hi); return v; };
function shuffle(rng, arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
// Build MC choices from correct value + named-mistake distractors.
// Distractors that collide with the correct value or each other are dropped;
// generators supply extra candidates so choices stay 4 unique, plausible values.
function makeChoices(rng, correct, distractors) {
  const seen = new Set([String(correct)]);
  const opts = [{ value: correct, mistake: null }];
  for (const d of distractors) {
    if (opts.length >= 4) break;
    const v = d.value;
    if (v === null || v === undefined || v === '' || (typeof v === 'number' && !isFinite(v))) continue;
    if (!seen.has(String(v))) { seen.add(String(v)); opts.push(d); }
  }
  let k = 1;
  while (opts.length < 4) {
    const base = typeof correct === 'number' ? correct : parseFloat(correct);
    const v = isFinite(base) ? base + k * 2 : `${correct} (${k})`;
    if (!seen.has(String(v))) { seen.add(String(v)); opts.push({ value: v, mistake: 'arithmetic-slip' }); }
    k++;
  }
  const shuffled = shuffle(rng, opts);
  return {
    choices: shuffled.map(o => String(o.value)),
    answer: shuffled.findIndex(o => o.mistake === null),
    distractor_mistakes: shuffled.map(o => o.mistake),
  };
}
const fmt = n => (Number.isInteger(n) ? String(n) : String(Math.round(n * 100) / 100));
const money = n => (Math.round(n * 100) / 100).toFixed(2);
function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a || 1; }
// Reduced fraction string: frac(6,4)="3/2", frac(4,2)="2", frac(-1,2)="-1/2".
function frac(n, d = 1) {
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d); n /= g; d /= g;
  return d === 1 ? String(n) : `${n}/${d}`;
}
// One term with coefficient formatting: 1x->x, -1x->-x, 0x dropped by poly().
function termStr(n, v) {
  if (n === 0) return '';
  if (!v) return String(n);
  if (n === 1) return v;
  if (n === -1) return `-${v}`;
  return `${n}${v}`;
}
// Polynomial from [[coef, var], ...]: poly([[2,'x^2'],[1,'x'],[-3,'']]) = "2x^2 + x - 3".
// Zero terms drop out; signs are folded, so "+ -" and "+ 0" never appear.
function poly(terms) {
  const parts = terms.filter(([n]) => n !== 0);
  if (!parts.length) return '0';
  return parts.map(([n, v], i) => {
    const t = termStr(Math.abs(n), v);
    if (i === 0) return n < 0 ? `-${t}` : t;
    return n < 0 ? `- ${t}` : `+ ${t}`;
  }).join(' ');
}
// Compact polynomial for Desmos expressions: "2x^2+x-3".
function cpoly(terms) {
  const parts = terms.filter(([n]) => n !== 0);
  if (!parts.length) return '0';
  return parts.map(([n, v], i) => {
    const t = termStr(Math.abs(n), v);
    if (i === 0) return n < 0 ? `-${t}` : t;
    return n < 0 ? `-${t}` : `+${t}`;
  }).join('');
}
// "(x - 3)^2" / "(y + 2)^2" / "x^2" when the shift is zero.
const shiftedSq = (v, center) =>
  center === 0 ? `${v}^2` : `(${poly([[1, v], [-center, '']])})^2`;
// "6√3" with coefficient 1 dropped.
const sqrtTerm = (coef, rad) => (coef === 1 ? `√${rad}` : `${coef}√${rad}`);

const templates = [
  {
    id: 'alg-linear-eq', domain: 'algebra', skill: 'linear-equations',
    best_strategy: 'algebra', alt_strategy: 'desmos', time_budget_sec: 45,
    alt_note: 'Graph both sides as y = ... in Desmos and read the x-value of the intersection; reliable, but typing two lines is slower than two algebra steps.',
    generate(rng) {
      const kind = pick(rng, ['two-sided', 'context', 'parentheses']);
      if (kind === 'context') {
        const m = ri(rng, 2, 9), f = ri(rng, 5, 40), x = ri(rng, 3, 18);
        const total = f + m * x;
        const mc = makeChoices(rng, x, [
          { value: x + 2, mistake: 'arithmetic-slip' },
          { value: Math.round(total / m), mistake: 'forgot-step' },
          { value: Math.max(1, x - 2), mistake: 'setup-error' },
          { value: f, mistake: 'misread' },
        ]);
        return {
          question: `A gym charges a $${f} sign-up fee plus $${m} per month. A member has paid $${total} in total. For how many months has the member belonged to the gym?`,
          ...mc,
          explanation: `Subtract the sign-up fee: ${total} - ${f} = ${total - f}. Divide by the monthly charge: ${total - f} / ${m} = ${x} months.`,
          hints: ['The sign-up fee is paid once; the rest is monthly charges.', `Monthly charges total $${total - f}.`, `Divide by $${m} per month.`],
          desmos_expressions: [`y=${f}+${m}x`, `y=${total}`],
          strategy_note: 'Algebra: subtract the fixed fee first, then divide. Dividing the whole total by the monthly rate is the trap.',
        };
      }
      if (kind === 'parentheses') {
        const a = ri(rng, 2, 6), x = ri(rng, -6, 12), b = nz(rng, -8, 8);
        const c = a * (x + b);
        const mc = makeChoices(rng, x, [
          { value: x + b, mistake: 'forgot-step' },
          { value: -x, mistake: 'sign-error' },
          { value: c - a, mistake: 'setup-error' },
          { value: x + a, mistake: 'arithmetic-slip' },
        ]);
        return {
          question: `If ${a}(${poly([[1, 'x'], [b, '']])}) = ${c}, what is the value of x?`,
          ...mc,
          explanation: `Divide both sides by ${a}: ${poly([[1, 'x'], [b, '']])} = ${x + b}. Then x = ${x}.`,
          hints: ['Undo the multiplication outside the parentheses first.', `Divide both sides by ${a}.`, `Then isolate x; watch the sign of ${b}.`],
          desmos_expressions: [`y=${a}(x${b >= 0 ? '+' + b : b})`, `y=${c}`],
          strategy_note: 'Algebra: divide first, then isolate. Stopping at x + (' + b + ') is the trap.',
        };
      }
      const x = ri(rng, -9, 15);
      const a = ri(rng, 2, 6), c = ri(rng, 1, a - 1);
      const b = nz(rng, -12, 12);
      const d = (a - c) * x + b; // a*x + b = c*x + d  => x solution
      const mc = makeChoices(rng, x, [
        { value: -x, mistake: 'sign-error' },
        { value: d - b, mistake: 'forgot-step' },
        { value: Math.round((d - b) / (a + c)), mistake: 'setup-error' },
        { value: x + 2, mistake: 'arithmetic-slip' },
      ]);
      return {
        question: `If ${poly([[a, 'x'], [b, '']])} = ${poly([[c, 'x'], [d, '']])}, what is the value of x?`,
        ...mc,
        explanation: `Subtract ${termStr(c, 'x')} from both sides: ${poly([[a - c, 'x'], [b, '']])} = ${d}. Then ${termStr(a - c, 'x')} = ${d - b}, so x = ${x}.`,
        hints: ['Get x terms on one side, constants on the other.', `Subtract ${termStr(c, 'x')} from both sides first.`, `You should get ${termStr(a - c, 'x')} = ${d - b}.`],
        desmos_expressions: [`y=${cpoly([[a, 'x'], [b, '']])}`, `y=${cpoly([[c, 'x'], [d, '']])}`],
        strategy_note: 'Algebra is faster than graphing for a one-variable linear equation.',
      };
    },
  },
  {
    id: 'alg-systems-word', domain: 'algebra', skill: 'systems-of-equations',
    best_strategy: 'desmos', alt_strategy: 'algebra', time_budget_sec: 90,
    alt_note: 'Elimination or substitution (a = total - b) gets there without a calculator; slower than graphing when the counts are two-digit.',
    generate(rng) {
      if (rng() < 0.5) {
        const small = ri(rng, 3, 30), diff = ri(rng, 2, 20);
        const large = small + diff, sum = large + small;
        const mc = makeChoices(rng, large, [
          { value: small, mistake: 'swapped-variables' },
          { value: frac(sum, 2), mistake: 'forgot-step' },
          { value: diff, mistake: 'misread' },
          { value: large + 2, mistake: 'arithmetic-slip' },
        ]);
        return {
          question: `The sum of two numbers is ${sum}, and the larger number is ${diff} more than the smaller number. What is the larger number?`,
          ...mc,
          explanation: `Let L and S be the numbers: L + S = ${sum} and L - S = ${diff}. Adding gives 2L = ${sum + diff}, so L = ${large}.`,
          hints: ['Write both facts as equations.', 'Adding the equations eliminates the smaller number.', `2L = ${sum} + ${diff}.`],
          desmos_expressions: [`x+y=${sum}`, `x-y=${diff}`],
          strategy_note: 'Pattern: add the sum and difference equations; the smaller number cancels.',
          best_strategy: 'pattern', alt_strategy: 'desmos',
          alt_note: 'Desmos: graph both equations and read the x-coordinate of the intersection.',
        };
      }
      let p1 = ri(rng, 2, 7), p2 = ri(rng, 2, 9); if (p2 === p1) p2 += 2;
      const n2 = ri(rng, 8, 30), n1 = ri(rng, 8, 30);
      const total = n1 + n2, moneyTotal = p1 * n1 + p2 * n2;
      const items = pick(rng, [['muffins', 'scones', 'bakery'], ['notebooks', 'pens', 'store'], ['apples', 'pears', 'market stall']]);
      const mc = makeChoices(rng, n2, [
        { value: n1, mistake: 'swapped-variables' },
        { value: n2 + 2, mistake: 'arithmetic-slip' },
        { value: Math.max(1, n2 - 3), mistake: 'setup-error' },
        { value: total - n1 + 4, mistake: 'arithmetic-slip' },
      ]);
      return {
        question: `A ${items[2]} sells ${items[0]} for $${p1} each and ${items[1]} for $${p2} each. One day it sold ${total} items total and earned $${moneyTotal}. How many ${items[1]} were sold?`,
        ...mc,
        explanation: `Let a = ${items[0]}, b = ${items[1]}. a + b = ${total} and ${p1}a + ${p2}b = ${moneyTotal}. Solving gives b = ${n2}.`,
        hints: ['Two unknowns need two equations: one for count, one for money.', `a + b = ${total} and ${p1}a + ${p2}b = ${moneyTotal}.`, 'Graph both lines in Desmos and read the intersection, or substitute a = ' + total + ' - b.'],
        desmos_expressions: [`x+y=${total}`, `${p1}x+${p2}y=${moneyTotal}`],
        strategy_note: 'Desmos first: type both equations and click the intersection; the y-coordinate is the answer. Setting up the two equations is the real work.',
      };
    },
  },
  {
    id: 'alg-linear-function', domain: 'algebra', skill: 'linear-functions',
    best_strategy: 'algebra', alt_strategy: 'pattern', time_budget_sec: 75,
    alt_note: 'Pattern check: the y-values change by a constant amount per unit x, so slope is that per-unit change; graphing two points adds nothing.',
    generate(rng) {
      if (rng() < 0.5) {
        const m = pick(rng, [2, 3, 4, -2, -3, 5, -4]);
        const b = nz(rng, -9, 12), a = nz(rng, -6, 8);
        const ans = m * a + b;
        const mc = makeChoices(rng, ans, [
          { value: m * a, mistake: 'forgot-step' },
          { value: m + b * a, mistake: 'swapped-variables' },
          { value: m * a - b, mistake: 'sign-error' },
          { value: ans + m, mistake: 'arithmetic-slip' },
        ]);
        return {
          question: `The function f is defined by f(x) = ${poly([[m, 'x'], [b, '']])}. What is the value of f(${a})?`,
          ...mc,
          explanation: `Substitute x = ${a}: f(${a}) = ${m}(${a}) ${b >= 0 ? '+ ' + b : '- ' + Math.abs(b)} = ${ans}.`,
          hints: ['f(a) means substitute a for x everywhere.', `Compute ${m}(${a}) first.`, 'Then add the constant; watch signs.'],
          desmos_expressions: [`y=${cpoly([[m, 'x'], [b, '']])}`],
          strategy_note: 'Algebra: one substitution. Multiplying the constant by the input is the swap trap.',
        };
      }
      const m = pick(rng, [2, 3, 4, -2, -3, 5]);
      const b = ri(rng, -8, 12);
      const x1 = ri(rng, -3, 4), x2 = x1 + ri(rng, 2, 5);
      const y1 = m * x1 + b, y2 = m * x2 + b;
      const mc = makeChoices(rng, m, [
        { value: frac(1, m), mistake: 'setup-error' },
        { value: y2 - y1, mistake: 'forgot-step' },
        { value: -m, mistake: 'sign-error' },
        { value: frac(x2 - x1, y2 - y1), mistake: 'swapped-variables' },
      ]);
      return {
        question: `A line passes through (${x1}, ${y1}) and (${x2}, ${y2}). What is the slope of the line?`,
        ...mc,
        explanation: `Slope = (${y2} - (${y1})) / (${x2} - (${x1})) = ${y2 - y1} / ${x2 - x1} = ${m}.`,
        hints: ['Slope is rise over run.', 'Subtract the y-values, subtract the x-values, divide.', `(${y2} - ${y1}) / (${x2} - ${x1}).`],
        desmos_expressions: [`(${x1},${y1})`, `(${x2},${y2})`],
        strategy_note: 'Direct formula beats graphing here.',
      };
    },
  },
  {
    id: 'adv-quadratic-vertex', domain: 'advanced-math', skill: 'quadratics',
    best_strategy: 'desmos', alt_strategy: 'algebra', time_budget_sec: 45,
    alt_note: 'Algebra: vertex x = -b/(2a), then evaluate f there. Two steps and a sign to watch.',
    generate(rng) {
      const h = ri(rng, -5, 6), k = ri(rng, -12, 8);
      const sgn = rng() < 0.5 ? 1 : -1; // 1 = minimum, -1 = maximum
      const b = -2 * sgn * h, c = sgn * h * h + k;
      if (rng() < 0.5) {
        const mc = makeChoices(rng, h, [
          { value: k, mistake: 'swapped-variables' },
          { value: -h, mistake: 'sign-error' },
          { value: c, mistake: 'misread' },
          { value: h + 2, mistake: 'arithmetic-slip' },
        ]);
        return {
          question: `The function f is defined by f(x) = ${poly([[sgn, 'x^2'], [b, 'x'], [c, '']])}. What is the x-coordinate of the vertex of the graph of f?`,
          ...mc,
          explanation: `Vertex x-coordinate is -b/(2a) = ${h}. The vertex is (${h}, ${k}); the question asks for the x-coordinate, not the extreme value ${k}.`,
          hints: ['Vertex x = -b/(2a).', 'The leading coefficient here is ' + sgn + '.', 'Or graph it in Desmos and click the vertex; read its x-coordinate.'],
          desmos_expressions: [`y=${cpoly([[sgn, 'x^2'], [b, 'x'], [c, '']])}`],
          strategy_note: 'Desmos: graph and click the vertex; read the x-coordinate, not the y.',
        };
      }
      const mc = makeChoices(rng, k, [
        { value: c, mistake: 'misread' },
        { value: h, mistake: 'swapped-variables' },
        { value: -k, mistake: 'sign-error' },
        { value: k + 4, mistake: 'arithmetic-slip' },
      ]);
      return {
        question: `The function f is defined by f(x) = ${poly([[sgn, 'x^2'], [b, 'x'], [c, '']])}. What is the ${sgn === 1 ? 'minimum' : 'maximum'} value of f?`,
        ...mc,
        explanation: `Vertex x-coordinate is ${h}. f(${h}) = ${k}, so the ${sgn === 1 ? 'minimum' : 'maximum'} value is ${k}.`,
        hints: ['The extreme value of a parabola is at its vertex.', `Vertex x = ${h}.`, `Evaluate f(${h}), or graph it and click the vertex.`],
        desmos_expressions: [`y=${cpoly([[sgn, 'x^2'], [b, 'x'], [c, '']])}`],
        strategy_note: 'Desmos: graph and click the vertex; read its y-coordinate, not the x.',
      };
    },
  },
  {
    id: 'adv-quadratic-roots', domain: 'advanced-math', skill: 'quadratics',
    best_strategy: 'desmos', alt_strategy: 'pattern', time_budget_sec: 90,
    alt_note: 'Pattern: spot the factor pair that multiplies to the constant and adds to the x coefficient, then flip both signs for the roots.',
    generate(rng) {
      let r1 = ri(rng, -8, 8), r2 = ri(rng, -8, 8);
      if (r2 === r1) r2 += 3;
      const b = -(r1 + r2), c = r1 * r2;
      const bigger = Math.max(r1, r2);
      const kind = pick(rng, ['standard', 'factored', 'check']);
      if (kind === 'factored') {
        const mc = makeChoices(rng, bigger, [
          { value: Math.min(r1, r2), mistake: 'misread' },
          { value: -bigger, mistake: 'sign-error' },
          { value: r1 + r2, mistake: 'concept-gap' },
          { value: bigger + 2, mistake: 'arithmetic-slip' },
        ]);
        return {
          question: `What is the larger solution to (${poly([[1, 'x'], [-r1, '']])})(${poly([[1, 'x'], [-r2, '']])}) = 0?`,
          ...mc,
          explanation: `Each factor can be zero: x = ${r1} or x = ${r2}. The larger solution is ${bigger}. The signs inside the factors flip.`,
          hints: ['A product is zero only if a factor is zero.', 'Set each factor equal to zero separately.', 'Watch the signs, then pick the larger solution.'],
          desmos_expressions: [`y=(x${-r1 >= 0 ? '+' + (-r1) : -r1})(x${-r2 >= 0 ? '+' + (-r2) : -r2})`],
          strategy_note: 'Pattern: factored form gives the roots directly, with signs flipped.',
          best_strategy: 'pattern', alt_strategy: 'desmos',
          alt_note: 'Desmos: graph and read the x-intercepts; pick the larger one.',
        };
      }
      if (kind === 'check') {
        const mc = makeChoices(rng, r1, [
          { value: -r1, mistake: 'sign-error' },
          { value: -r2, mistake: 'sign-error' },
          { value: r1 + r2, mistake: 'concept-gap' },
          { value: r1 + 2, mistake: 'arithmetic-slip' },
        ]);
        return {
          question: `Which of the following values is a solution to ${poly([[1, 'x^2'], [b, 'x'], [c, '']])} = 0?`,
          ...mc,
          explanation: `The equation factors as (${poly([[1, 'x'], [-r1, '']])})(${poly([[1, 'x'], [-r2, '']])}) = 0, so the solutions are x = ${r1} and x = ${r2}. Of the choices, ${r1} is a solution.`,
          hints: ['Factor, or test each choice by substitution.', `Numbers multiplying to ${c} and adding to ${b}.`, 'A solution makes the left side equal zero.'],
          desmos_expressions: [`y=${cpoly([[1, 'x^2'], [b, 'x'], [c, '']])}`],
          strategy_note: 'Plug-in: substitute each choice; the one giving zero wins. Factoring is the alternative.',
          best_strategy: 'plug-in', alt_strategy: 'pattern',
          alt_note: 'Pattern: factor and read both roots, then match against the choices.',
        };
      }
      const mc = makeChoices(rng, bigger, [
        { value: Math.min(r1, r2), mistake: 'misread' },
        { value: -bigger, mistake: 'sign-error' },
        { value: r1 + r2, mistake: 'concept-gap' },
        { value: bigger + 2, mistake: 'arithmetic-slip' },
      ]);
      return {
        question: `What is the larger solution to ${poly([[1, 'x^2'], [b, 'x'], [c, '']])} = 0?`,
        ...mc,
        explanation: `Factor: (x - (${r1}))(x - (${r2})) = 0, so x = ${r1} or x = ${r2}. The larger is ${bigger}.`,
        hints: ['Try factoring: two numbers that multiply to the constant and add to the x coefficient.', `Numbers multiplying to ${c} and adding to ${b}.`, 'Set each factor to zero; watch the signs.'],
        desmos_expressions: [`y=${cpoly([[1, 'x^2'], [b, 'x'], [c, '']])}`],
        strategy_note: 'Desmos: graph and read the x-intercepts; pick the larger one.',
      };
    },
  },
  {
    id: 'adv-exponential', domain: 'advanced-math', skill: 'exponentials',
    best_strategy: 'plug-in', alt_strategy: 'pattern', time_budget_sec: 75,
    alt_note: 'Pattern: the exponent counts periods, so it is t divided by the period length; the base is the per-period multiplier.',
    generate(rng) {
      const start = pick(rng, [50, 80, 100, 150, 200, 300, 400, 500, 600, 800, 1000, 1200]);
      const period = pick(rng, [2, 3, 4, 5, 6, 8, 10, 12]);
      if (rng() < 0.5) {
        const n = ri(rng, 2, 5), T = n * period;
        const ans = start * Math.pow(2, n);
        const mc = makeChoices(rng, ans, [
          { value: start * Math.pow(2, n - 1), mistake: 'forgot-step' },
          { value: start + start * n, mistake: 'concept-gap' },
          { value: start * Math.pow(2, n + 1), mistake: 'arithmetic-slip' },
          { value: start * T, mistake: 'setup-error' },
        ]);
        return {
          question: `A bacteria culture starts with ${start} cells and doubles every ${period} hours. How many cells will there be after ${T} hours?`,
          ...mc,
          explanation: `${T} hours is ${T}/${period} = ${n} doubling periods, so the count is ${start} x 2^${n} = ${ans} cells.`,
          hints: ['Count doubling periods, not hours.', `${T} / ${period} = ${n} periods.`, `Multiply ${start} by 2^${n}.`],
          desmos_expressions: [`y=${start}*2^(x/${period})`],
          strategy_note: 'Pattern: periods = time / period length; multiply by 2 once per period.',
          best_strategy: 'pattern', alt_strategy: 'plug-in',
          alt_note: 'Plug in t = ' + T + ' to P = ' + start + '(2)^(t/' + period + ') and evaluate.',
        };
      }
      const correct = `P = ${start}(2)^(t/${period})`;
      const mc = makeChoices(rng, correct, [
        { value: `P = ${start}(2)^(${period}t)`, mistake: 'setup-error' },
        { value: `P = ${start} + 2t`, mistake: 'concept-gap' },
        { value: `P = ${start}(${period})^(t/2)`, mistake: 'swapped-variables' },
        { value: `P = ${start}(2)^(t/${period}) + ${period}`, mistake: 'forgot-step' },
      ]);
      return {
        question: `A bacteria culture starts with ${start} cells and doubles every ${period} hours. Which function gives the number of cells P after t hours?`,
        ...mc,
        explanation: `Each ${period}-hour period multiplies the count by 2, so the exponent counts periods: t/${period}. P = ${start}(2)^(t/${period}).`,
        hints: ['Doubling means multiply by 2 repeatedly, not add.', 'How many doubling periods fit in t hours?', `Periods = t/${period}, so the exponent is t/${period}.`],
        desmos_expressions: [`y=${start}*2^(x/${period})`],
        strategy_note: 'Plug in t = ' + period + ': the function must give ' + start * 2 + '. That one check eliminates most choices.',
      };
    },
  },
  {
    id: 'data-percent', domain: 'problem-solving-data', skill: 'percentages',
    best_strategy: 'mental-math', alt_strategy: 'algebra', time_budget_sec: 60,
    alt_note: 'Algebra: write price x discount multiplier x tax multiplier and evaluate; same two multiplications, written out.',
    generate(rng) {
      if (rng() < 0.5) {
        const N = pick(rng, [60, 80, 120, 150, 200, 240, 300, 400, 500]);
        const p = pick(rng, [5, 10, 15, 20, 25, 30, 40, 60]);
        const ans = N * p / 100;
        const mc = makeChoices(rng, fmt(ans), [
          { value: fmt(N * (1 + p / 100)), mistake: 'misread' },
          { value: fmt(N - ans), mistake: 'concept-gap' },
          { value: fmt(ans / 10), mistake: 'setup-error' },
          { value: fmt(N + p), mistake: 'arithmetic-slip' },
        ]);
        return {
          question: `A town's population of ${N} thousand grows by ${p}% in a year. By how many thousand people does the population grow?`,
          ...mc,
          explanation: `The growth is ${p}% of ${N} thousand: ${fmt(p / 100)} x ${N} = ${fmt(ans)} thousand. The new population would be ${fmt(N + ans)} thousand, which is not what was asked.`,
          hints: ['The growth amount is a percent of the starting population.', `Compute ${fmt(p / 100)} x ${N}.`, 'Do not add the starting population back in.'],
          desmos_expressions: [],
          strategy_note: 'Mental math: percent of the base. Answering with the new total is the misread trap.',
        };
      }
      const price = pick(rng, [40, 50, 60, 80, 100, 120, 200]);
      const disc = pick(rng, [10, 20, 25, 30, 40, 50]);
      const tax = pick(rng, [5, 8, 10]);
      const final = price * (1 - disc / 100) * (1 + tax / 100);
      const mc = makeChoices(rng, money(final), [
        { value: money(price * (1 - disc / 100)), mistake: 'forgot-step' },
        { value: money(price * (1 - (disc - tax) / 100)), mistake: 'concept-gap' },
        { value: money(price * (1 + tax / 100)), mistake: 'misread' },
        { value: money(price * (1 - disc / 100) * (1 - tax / 100)), mistake: 'sign-error' },
      ]);
      return {
        question: `An item originally priced at $${price} is discounted by ${disc}%, and then ${tax === 8 ? 'an' : 'a'} ${tax}% sales tax is applied to the discounted price. What is the final price in dollars?`,
        ...mc,
        explanation: `Discounted price: ${price} x ${fmt(1 - disc / 100)} = ${fmt(price * (1 - disc / 100))}. With tax: x ${fmt(1 + tax / 100)} = ${money(final)}.`,
        hints: ['Apply the discount first, then tax on the new price.', `Multiply by ${fmt(1 - disc / 100)}, then by ${fmt(1 + tax / 100)}.`, 'Percentages do not add or subtract directly here.'],
        desmos_expressions: [],
        strategy_note: 'Two multiplications. Adding -' + disc + '% and +' + tax + '% is the trap.',
      };
    },
  },
  {
    id: 'data-mean', domain: 'problem-solving-data', skill: 'statistics',
    best_strategy: 'pattern', alt_strategy: 'algebra', time_budget_sec: 45,
    alt_note: 'Algebra: set (known sum + x) / count = mean and solve; the total shortcut skips writing the equation.',
    generate(rng) {
      const n = pick(rng, [4, 5, 6]);
      const mean = ri(rng, 10, 30);
      const known = Array.from({ length: n - 1 }, () => mean + ri(rng, -8, 8));
      const knownSum = known.reduce((s, v) => s + v, 0);
      const missing = n * mean - knownSum;
      const mc = makeChoices(rng, missing, [
        { value: mean, mistake: 'concept-gap' },
        { value: Math.round(knownSum / (n - 1)), mistake: 'setup-error' },
        { value: missing + known[0], mistake: 'forgot-step' },
        { value: missing - n, mistake: 'arithmetic-slip' },
      ]);
      return {
        question: `The mean of ${['', '', '', 'three', 'four', 'five', 'six'][n]} numbers is ${mean}. ${['', '', 'Two', 'Three', 'Four', 'Five'][n - 1]} of the numbers are ${known.join(', ')}. What is the remaining number?`,
        ...mc,
        explanation: `Total must be ${n} x ${mean} = ${n * mean}. Known sum is ${knownSum}, so the missing number is ${missing}.`,
        hints: ['Mean times count gives the total.', `Total = ${n} x ${mean} = ${n * mean}.`, 'Subtract the known numbers from the total.'],
        desmos_expressions: [],
        strategy_note: 'Pattern: work with the total (mean x count), not the average.',
      };
    },
  },
  {
    id: 'geo-circle-equation', domain: 'geometry-trig', skill: 'circles',
    best_strategy: 'desmos', alt_strategy: 'algebra', time_budget_sec: 105,
    alt_note: 'Algebra: complete the square for x and y separately, then take the square root of the right side.',
    generate(rng) {
      const h = ri(rng, -4, 5), k = ri(rng, -4, 5);
      const r = ri(rng, 2, 10);
      if (rng() < 0.5) {
        const ans = `(${h}, ${k})`;
        const mc = makeChoices(rng, ans, [
          { value: `(${-h}, ${-k})`, mistake: 'sign-error' },
          { value: `(${k}, ${h})`, mistake: 'swapped-variables' },
          { value: `(${h}, ${-k})`, mistake: 'sign-error' },
          { value: `(${r}, ${r})`, mistake: 'misread' },
        ]);
        return {
          question: `A circle in the xy-plane has equation ${shiftedSq('x', h)} + ${shiftedSq('y', k)} = ${r * r}. What are the coordinates of the center of the circle?`,
          ...mc,
          explanation: `Standard form is (x - h)^2 + (y - k)^2 = r^2 with center (h, k). Here the center is ${ans} and the radius is ${r}. Signs inside the squares flip.`,
          hints: ['Standard form is (x-h)^2 + (y-k)^2 = r^2.', 'Read h and k with signs flipped from inside the squares.', 'The right side is r^2, not a coordinate.'],
          desmos_expressions: [`${shiftedSq('x', h)}+${shiftedSq('y', k)}=${r * r}`],
          strategy_note: 'Pattern: read the center from standard form, flipping both signs.',
          best_strategy: 'pattern', alt_strategy: 'desmos',
          alt_note: 'Desmos: graph the equation and read the center of the circle.',
        };
      }
      const b = -2 * h, c = -2 * k, d = r * r - h * h - k * k;
      const mc = makeChoices(rng, r, [
        { value: r * r, mistake: 'forgot-step' },
        { value: Math.abs(h) + Math.abs(k), mistake: 'concept-gap' },
        { value: r + 2, mistake: 'arithmetic-slip' },
        { value: Math.max(1, r - 2), mistake: 'setup-error' },
      ]);
      return {
        question: `A circle in the xy-plane has equation ${poly([[1, 'x^2'], [1, 'y^2'], [b, 'x'], [c, 'y']])} = ${d}. What is the radius of the circle?`,
        ...mc,
        explanation: `Complete the square: ${shiftedSq('x', h)} + ${shiftedSq('y', k)} = ${[d, h * h, k * k].filter(v => v !== 0).join(' + ')} = ${r * r}. Radius = ${r}.`,
        hints: ['Standard form is (x-h)^2 + (y-k)^2 = r^2.', 'Complete the square for x and for y separately.', `Right side becomes ${r * r}; radius is its square root. Or graph it in Desmos.`],
        desmos_expressions: [`${cpoly([[1, 'x^2'], [1, 'y^2'], [b, 'x'], [c, 'y']])}=${d}`],
        strategy_note: 'Desmos graphs the equation directly; read the radius off the graph instead of completing the square.',
      };
    },
  },
  {
    id: 'geo-right-triangle', domain: 'geometry-trig', skill: 'triangles-trig',
    best_strategy: 'pattern', alt_strategy: 'algebra', time_budget_sec: 75,
    alt_note: 'Algebra: Pythagorean theorem, sqrt(a^2 + b^2). Correct but slower than recognizing the triple.',
    generate(rng) {
      const [a, b, c] = pick(rng, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41], [12, 35, 37]]);
      const scale = pick(rng, [1, 1, 2, 3]);
      const legA = a * scale, legB = b * scale, hyp = c * scale;
      const [firstLeg, secondLeg] = rng() < 0.5 ? [legA, legB] : [legB, legA];
      const mc = makeChoices(rng, hyp, [
        { value: legA + legB, mistake: 'concept-gap' },
        { value: hyp + 2, mistake: 'arithmetic-slip' },
        { value: Math.abs(legB - legA) + hyp - 4, mistake: 'setup-error' },
        { value: hyp - scale, mistake: 'forgot-step' },
      ]);
      return {
        question: `A right triangle has legs of length ${firstLeg} and ${secondLeg}. What is the length of the hypotenuse?`,
        ...mc,
        explanation: `By the Pythagorean theorem: sqrt(${legA}^2 + ${legB}^2) = sqrt(${legA * legA + legB * legB}) = ${hyp}.`,
        hints: ['Pythagorean theorem: a^2 + b^2 = c^2.', `${legA}^2 + ${legB}^2 = ${legA * legA + legB * legB}.`, 'Take the square root. Recognizing the triple is faster.'],
        desmos_expressions: [`sqrt(${legA}^2+${legB}^2)`],
        strategy_note: 'Pattern: recognize the Pythagorean triple (scaled) and skip the arithmetic.',
      };
    },
  },
];

// ---------------------------------------------------------------------------
// Tier 2 and tier 3 variants. Difficulty comes from an extra step, a trap
// answer, or a hidden setup. Each variant returns its own strategy tags,
// time budget, and a short label describing the variant (used in review/JSON).
// ---------------------------------------------------------------------------
const tierVariants = {
  'alg-linear-eq': {
    2: {
      label: 'distribution both sides, literal equation, or inequality boundary',
      best_strategy: 'algebra', alt_strategy: 'desmos', time_budget_sec: 75,
      alt_note: 'Desmos: graph both sides, read x at the intersection, then still compute the expression — one step more than algebra.',
      generate(rng) {
        const kind = pick(rng, ['distribution', 'literal', 'inequality']);
        if (kind === 'literal') {
          const a = ri(rng, 2, 6), b = ri(rng, 2, 5), c = nz(rng, -20, 30);
          const coef = (n, d) => { const f = frac(n, d); return f === '1' ? '' : f === '-1' ? '-' : f; };
          const line = (n, d, k, e) => `y = ${coef(n, d)}x ${k >= 0 ? '+ ' + frac(k, e) : '- ' + frac(-k, e)}`;
          const ans = line(-a, b, c, b);
          const mc = makeChoices(rng, ans, [
            { value: line(a, b, c, b), mistake: 'sign-error' },
            { value: line(-a, b, -c, b), mistake: 'sign-error' },
            { value: line(-b, a, c, a), mistake: 'swapped-variables' },
            { value: line(-a, 1, c, 1), mistake: 'forgot-step' },
          ]);
          return {
            question: `If ${poly([[a, 'x'], [b, 'y']])} = ${c}, which equation gives y in terms of x?`,
            ...mc,
            explanation: `Subtract ${a}x from both sides: ${b}y = ${c} - ${a}x. Divide by ${b}: ${ans}. Both terms get divided, and the x term changes sign.`,
            hints: ['Isolate the y term first.', `Move ${a}x to the right side; its sign flips.`, `Divide every term by ${b}.`],
            desmos_expressions: [`${a}x+${b}y=${c}`],
            strategy_note: 'Algebra: isolate, then divide every term. Forgetting to divide the constant is the trap.',
            alt_strategy: 'pattern',
            alt_note: 'Pattern check: the slope must be -a/b and the intercept c/b; eliminate choices that break either.',
          };
        }
        if (kind === 'inequality') {
          const a = ri(rng, 2, 6), b = nz(rng, -12, 12), xAns = ri(rng, -4, 14);
          const d = ri(rng, 1, a - 1);
          const c = a * (xAns - 1) + d + b; // boundary x > xAns - 1 + d/a
          const mc = makeChoices(rng, xAns, [
            { value: xAns - 1, mistake: 'forgot-step' },
            { value: xAns + 1, mistake: 'arithmetic-slip' },
            { value: -xAns, mistake: 'sign-error' },
            { value: xAns + a, mistake: 'setup-error' },
          ]);
          return {
            question: `What is the smallest integer x that satisfies ${poly([[a, 'x'], [b, '']])} > ${c}?`,
            ...mc,
            explanation: `Isolate x: ${a}x > ${c - b}, so x > ${frac(c - b, a)}. The smallest integer greater than that boundary is ${xAns}. Rounding the boundary down gives an x that fails the inequality.`,
            hints: ['Solve it like an equation first to find the boundary.', `x > ${frac(c - b, a)}.`, 'The answer is the first integer strictly above the boundary.'],
            desmos_expressions: [`y=${cpoly([[a, 'x'], [b, '']])}`, `y=${c}`],
            strategy_note: 'Algebra: find the boundary, then round up to the next integer. The boundary itself does not satisfy a strict inequality.',
          };
        }
        const x = ri(rng, -6, 9);
        const a = ri(rng, 3, 6), d = ri(rng, 1, a - 2);
        const b = nz(rng, -5, 7), c = ri(rng, -8, 8);
        const f = a * (x + b) - c - d * x;
        const k = ri(rng, 2, 4), m = nz(rng, -7, 9);
        const ans = k * x + m;
        const left = `${a}(${poly([[1, 'x'], [b, '']])})` + (c > 0 ? ` - ${c}` : c < 0 ? ` + ${-c}` : '');
        const mc = makeChoices(rng, ans, [
          { value: x, mistake: 'misread' },
          { value: k * x, mistake: 'forgot-step' },
          { value: k * (x + m), mistake: 'setup-error' },
          { value: -k * x + m, mistake: 'sign-error' },
          { value: x + m, mistake: 'concept-gap' },
        ]);
        return {
          question: `If ${left} = ${poly([[d, 'x'], [f, '']])}, what is the value of ${poly([[k, 'x'], [m, '']])}?`,
          ...mc,
          explanation: `Distribute: ${poly([[a, 'x'], [a * b - c, '']])} = ${poly([[d, 'x'], [f, '']])}, so ${termStr(a - d, 'x')} = ${f - a * b + c} and x = ${x}. Then ${poly([[k, 'x'], [m, '']])} = ${k}(${x}) ${m >= 0 ? '+ ' + m : '- ' + Math.abs(m)} = ${ans}.`,
          hints: ['Distribute first, then collect x terms.', `You should get ${termStr(a - d, 'x')} = ${f - a * b + c}.`, `Solve for x, then substitute into ${poly([[k, 'x'], [m, '']])} — the question does not ask for x itself.`],
          desmos_expressions: [`y=${a}(x${b >= 0 ? '+' + b : b})${c === 0 ? '' : c > 0 ? '-' + c : '+' + (-c)}`, `y=${cpoly([[d, 'x'], [f, '']])}`],
          strategy_note: 'Algebra: distribute, solve for x, then evaluate the expression. Stopping at x is the trap.',
        };
      },
    },
    3: {
      label: 'absolute-value symmetry, no-solution parameter, or fractional-coefficient equation',
      best_strategy: 'pattern', alt_strategy: 'desmos', time_budget_sec: 90,
      alt_note: 'Desmos: graph both sides and read the intersection x-values; for the parameter version, compare slopes instead of graphing.',
      generate(rng) {
        const kind = pick(rng, ['absolute', 'no-solution', 'fractions']);
        if (kind === 'fractions') {
          // (x+a)/p - (x+b)/q = r, built from a chosen integer solution.
          const x = ri(rng, -8, 12);
          const pp = pick(rng, [2, 3, 4]), qq = pick(rng, [3, 4, 6].filter(v => v !== pp));
          const a = nz(rng, -9, 9), b = nz(rng, -9, 9);
          const rNum = qq * (x + a) - pp * (x + b), rDen = pp * qq;
          const lcm = pp * qq / gcd(pp, qq);
          const mc = makeChoices(rng, x, [
            { value: -x, mistake: 'sign-error' },
            { value: x + pp, mistake: 'arithmetic-slip' },
            { value: x - qq, mistake: 'forgot-step' },
            { value: frac(rNum, qq - pp), mistake: 'setup-error' },
            { value: a - b, mistake: 'concept-gap' },
            { value: x + 2, mistake: 'arithmetic-slip' },
          ]);
          return {
            question: `What is the solution to (${poly([[1, 'x'], [a, '']])})/${pp} - (${poly([[1, 'x'], [b, '']])})/${qq} = ${frac(rNum, rDen)}?`,
            ...mc,
            explanation: `Multiply every term by ${lcm} to clear the denominators, distributing the minus sign over the second numerator. The resulting linear equation gives x = ${x}.`,
            hints: ['Clear denominators before distributing.', `Multiply every term — including the right side — by ${lcm}.`, 'Watch the minus sign: it applies to both terms of the second numerator.'],
            desmos_expressions: [`y=(x${a >= 0 ? '+' + a : a})/${pp}-(x${b >= 0 ? '+' + b : b})/${qq}`, `y=${frac(rNum, rDen)}`],
            strategy_note: 'Algebra: multiply through by the common denominator first. Forgetting the right side, or the minus distribution, are the traps.',
            best_strategy: 'algebra', alt_strategy: 'desmos',
            alt_note: 'Desmos: graph both sides and read the intersection x-value; typing the fractions is slower than clearing them.',
          };
        }
        if (kind === 'absolute') {
          const h = nz(rng, -6, 6), dist = ri(rng, 2, 7), a = pick(rng, [2, 3]);
          const ans = 2 * h;
          const mc = makeChoices(rng, ans, [
            { value: h + dist, mistake: 'misread' },
            { value: h - dist, mistake: 'misread' },
            { value: 2 * dist, mistake: 'concept-gap' },
            { value: -2 * h, mistake: 'sign-error' },
            { value: h, mistake: 'forgot-step' },
          ]);
          return {
            question: `What is the sum of all solutions to |${poly([[a, 'x'], [-a * h, '']])}| = ${a * dist}?`,
            ...mc,
            explanation: `Divide by ${a}: |${poly([[1, 'x'], [-h, '']])}| = ${dist}, so x = ${h - dist} or x = ${h + dist}. Their sum is ${ans} — twice the center ${h}, by symmetry.`,
            hints: ['Divide both sides by the coefficient inside the absolute value first.', `The solutions sit ${dist} units either side of ${h}.`, 'By symmetry the sum is twice the center; you may not need both solutions.'],
            desmos_expressions: [`y=abs(${cpoly([[a, 'x'], [-a * h, '']])})`, `y=${a * dist}`],
            strategy_note: 'Pattern: absolute-value solutions are symmetric around the center, so their sum is twice the center.',
          };
        }
        const r = ri(rng, 2, 6), q = ri(rng, 2, 7);
        let s = ri(rng, -10, 20); if (s === r * q) s += 3;
        const mc = makeChoices(rng, r, [
          { value: frac(s, q), mistake: 'concept-gap' },
          { value: -r, mistake: 'sign-error' },
          { value: q, mistake: 'swapped-variables' },
          { value: r + 1, mistake: 'arithmetic-slip' },
          { value: s - r, mistake: 'setup-error' },
        ]);
        return {
          question: `In the equation k(x + ${q}) = ${poly([[r, 'x'], [s, '']])}, k is a constant. For what value of k does the equation have no solution?`,
          ...mc,
          explanation: `Expand: kx + ${q}k = ${poly([[r, 'x'], [s, '']])}. No solution needs equal x coefficients (k = ${r}) but unequal constants (${q} x ${r} = ${q * r} ≠ ${s}), so k = ${r}.`,
          hints: ['No solution means the two sides can never be equal: same x coefficient, different constants.', 'Expand the left side first.', `Match the x coefficients: k = ${r}. Check the constants really differ.`],
          desmos_expressions: [`y=${cpoly([[r, 'x'], [s, '']])}`],
          strategy_note: 'Pattern: no solution = parallel lines = equal slopes, different intercepts. Matching constants instead gives infinitely many solutions — the trap.',
        };
      },
    },
  },
  'alg-systems-word': {
    2: {
      label: 'find a combination by adding the equations, or scaled-elimination purchase',
      best_strategy: 'pattern', alt_strategy: 'desmos', time_budget_sec: 90,
      alt_note: 'Desmos: graph both equations, read each price at the intersection, then add — correct but two extra steps.',
      generate(rng) {
        if (rng() < 0.5) {
          let a, b, c, d, x, y, tries = 0;
          do {
            a = ri(rng, 2, 5); b = ri(rng, 1, 4); c = ri(rng, 1, 4); d = ri(rng, 2, 6);
            x = ri(rng, 2, 9); y = ri(rng, 2, 9);
            tries++;
          } while ((a * d - b * c === 0 || (a === d && b === c) || x === y) && tries < 100);
          if (a * d - b * c === 0) { a = 3; b = 2; c = 1; d = 4; x = 5; y = 3; }
          const t1 = a * x + b * y, t2 = c * x + d * y;
          const mc = makeChoices(rng, x, [
            { value: y, mistake: 'swapped-variables' },
            { value: x + 2, mistake: 'arithmetic-slip' },
            { value: Math.max(1, x - 1), mistake: 'setup-error' },
            { value: frac(t1, a + b), mistake: 'concept-gap' },
          ]);
          return {
            question: `A first purchase of ${a} notebooks and ${b} pens costs $${t1}. A second purchase of ${c} notebooks and ${d} pens costs $${t2}. What is the price, in dollars, of one notebook?`,
            ...mc,
            explanation: `Let n = notebook price and p = pen price: ${a}n + ${b}p = ${t1} and ${c}n + ${d}p = ${t2}. Solving the system gives n = ${x} dollars (and p = ${y}).`,
            hints: ['Two unknowns, two purchase equations.', `${a}n + ${b}p = ${t1} and ${c}n + ${d}p = ${t2}.`, 'Graph both in Desmos; the x-coordinate is the notebook price.'],
            desmos_expressions: [`${cpoly([[a, 'x'], [b, 'y']])}=${t1}`, `${cpoly([[c, 'x'], [d, 'y']])}=${t2}`],
            strategy_note: 'Desmos first: graph both purchases and read the intersection; elimination needs scaling both equations here.',
            best_strategy: 'desmos', alt_strategy: 'algebra',
            alt_note: 'Algebra: scale one equation to eliminate p, then solve for n.',
          };
        }
        const a = ri(rng, 3, 6), b = ri(rng, 2, a - 1);
        let x = ri(rng, 2, 9), y = ri(rng, 2, 9); if (y === x) y += 1;
        const t1 = a * x + b * y, t2 = b * x + a * y;
        const items = pick(rng, [['notebook', 'pen'], ['muffin', 'scone'], ['apple', 'pear'], ['ticket', 'program']]);
        const mc = makeChoices(rng, x + y, [
          { value: t1 + t2, mistake: 'forgot-step' },
          { value: Math.abs(x - y), mistake: 'swapped-variables' },
          { value: x, mistake: 'misread' },
          { value: y, mistake: 'misread' },
          { value: frac(t1 + t2, a - b), mistake: 'setup-error' },
        ]);
        return {
          question: `At a store, ${a} ${items[0]}s and ${b} ${items[1]}s cost $${t1} in total, and ${b} ${items[0]}s and ${a} ${items[1]}s cost $${t2} in total. What is the total cost, in dollars, of 1 ${items[0]} and 1 ${items[1]}?`,
          ...mc,
          explanation: `Add the two purchases: ${a + b} ${items[0]}s and ${a + b} ${items[1]}s cost $${t1 + t2}, so one of each costs ${t1 + t2} / ${a + b} = $${x + y}. Neither individual price is needed.`,
          hints: ['You do not need each price separately.', 'Add the two equations together.', `That gives ${a + b} of each item for $${t1 + t2}; divide by ${a + b}.`],
          desmos_expressions: [`${a}x+${b}y=${t1}`, `${b}x+${a}y=${t2}`],
          strategy_note: 'Pattern: symmetric coefficients mean adding the equations gives the combination directly.',
        };
      },
    },
    3: {
      label: 'price change on a hidden total count, or mixture system',
      best_strategy: 'pattern', alt_strategy: 'desmos', time_budget_sec: 105,
      alt_note: 'Desmos: solve the system for both counts, then recompute the new total — much slower than using the total count. For the mixture version, graph both equations and read the intersection.',
      generate(rng) {
        if (rng() < 0.5) {
          // Mixture: n1 liters at p% + n2 liters at q% -> total at r%.
          let p, q, n1, n2, r, tries = 0;
          do {
            p = pick(rng, [10, 20, 25, 30, 40]);
            q = pick(rng, [50, 60, 70, 75, 80, 90]);
            n1 = ri(rng, 2, 12); n2 = ri(rng, 2, 12);
            r = (p * n1 + q * n2) / (n1 + n2);
            tries++;
          } while ((!Number.isInteger(r) || n1 === n2) && tries < 200);
          if (!Number.isInteger(r) || n1 === n2) { p = 20; q = 60; n1 = 6; n2 = 4; r = 36; }
          const total = n1 + n2;
          const mc = makeChoices(rng, n1, [
            { value: n2, mistake: 'swapped-variables' },
            { value: frac(total, 2), mistake: 'concept-gap' },
            { value: n1 + 2, mistake: 'arithmetic-slip' },
            { value: Math.max(1, n1 - 2), mistake: 'setup-error' },
            { value: frac(total * (r - p), q - p), mistake: 'setup-error' },
          ]);
          return {
            question: `A chemist mixes a ${p}% acid solution with a ${q}% acid solution to make ${total} liters of a ${r}% acid solution. How many liters of the ${p}% solution are used?`,
            ...mc,
            explanation: `Let a = liters of ${p}% solution and b = liters of ${q}% solution. Then a + b = ${total} and ${p}a + ${q}b = ${r} x ${total} = ${r * total} (acid amounts, in percent-liters). Solving gives a = ${n1} liters. Averaging the percents ignores the different amounts.`,
            hints: ['Two equations: total volume and total acid.', `a + b = ${total} and ${p}a + ${q}b = ${r * total}.`, 'Graph both in Desmos and read a, or substitute b = ' + total + ' - a.'],
            desmos_expressions: [`x+y=${total}`, `${p}x+${q}y=${r * total}`],
            strategy_note: 'Desmos first: type both equations and click the intersection; the x-coordinate is the amount of the weaker solution. Setting up the acid equation is the real work.',
            best_strategy: 'desmos', alt_strategy: 'algebra',
            alt_note: 'Algebra: substitute b = total - a into the acid equation and solve.',
          };
        }
        let p = ri(rng, 2, 8), q = ri(rng, 2, 9); if (q === p) q += 2;
        const n1 = ri(rng, 8, 30), n2 = ri(rng, 8, 30);
        const total = n1 + n2, earned = p * n1 + q * n2;
        const inc = ri(rng, 2, 4);
        const items = pick(rng, [['muffins', 'scones', 'bakery'], ['notebooks', 'pens', 'store'], ['apples', 'pears', 'market stall']]);
        const ans = earned + inc * total;
        const mc = makeChoices(rng, ans, [
          { value: earned + inc, mistake: 'forgot-step' },
          { value: earned + inc * n1, mistake: 'setup-error' },
          { value: earned + inc * n2, mistake: 'setup-error' },
          { value: earned + inc * (p + q), mistake: 'concept-gap' },
          { value: ans + inc, mistake: 'arithmetic-slip' },
        ]);
        return {
          question: `A ${items[2]} sells ${items[0]} for $${p} each and ${items[1]} for $${q} each. One day it sold ${total} items total and earned $${earned}. If the price of every item had been $${inc} higher that day and the same items were sold, how many dollars would it have earned?`,
          ...mc,
          explanation: `Every one of the ${total} items earns $${inc} more, so earnings rise by ${inc} x ${total} = $${inc * total}, to $${ans}. The split between ${items[0]} and ${items[1]} never matters.`,
          hints: ['Ask what actually changes: every item, or just one kind?', `There are ${total} items, each earning $${inc} more.`, `New total = ${earned} + ${inc} x ${total}.`],
          desmos_expressions: [`x+y=${total}`, `${p}x+${q}y=${earned}`],
          strategy_note: 'Pattern: a uniform price change acts on the total count. Solving the system is the slow path the question invites.',
        };
      },
    },
  },
  'alg-linear-function': {
    2: {
      label: 'context model solved backwards, intercept from a function value, or break-even plans',
      best_strategy: 'algebra', alt_strategy: 'desmos', time_budget_sec: 75,
      alt_note: 'Desmos: graph the function and a horizontal line at the target value; read the x-coordinate of the intersection. For break-even plans, graph both plans and read the intersection.',
      generate(rng) {
        const kind = pick(rng, ['tank', 'intercept', 'break-even']);
        if (kind === 'tank') {
          const rate = ri(rng, 2, 6), t = ri(rng, 5, 15);
          const target = ri(rng, 10, 60);
          const start = target + rate * t;
          const mc = makeChoices(rng, t, [
            { value: t + 2, mistake: 'arithmetic-slip' },
            { value: frac(target, rate), mistake: 'setup-error' },
            { value: frac(start + target, rate), mistake: 'sign-error' },
            { value: start - target, mistake: 'forgot-step' },
            { value: t + rate, mistake: 'concept-gap' },
          ]);
          return {
            question: `A tank contains ${start} liters of water and drains at a constant rate of ${rate} liters per minute. After how many minutes will the tank contain ${target} liters of water?`,
            ...mc,
            explanation: `Volume after t minutes is ${start} - ${rate}t. Setting ${start} - ${rate}t = ${target} gives ${rate}t = ${start - target}, so t = ${t} minutes.`,
            hints: ['Write the volume as a function of time first.', `V(t) = ${start} - ${rate}t; set it equal to ${target}.`, `Solve ${rate}t = ${start - target}.`],
            desmos_expressions: [`y=${start}-${rate}x`, `y=${target}`],
            strategy_note: 'Algebra: build the model, set it equal to the target, solve backwards.',
          };
        }
        if (kind === 'intercept') {
        const m = pick(rng, [2, 3, 4, -2, -3, 5, -4]);
        const a = nz(rng, -4, 6), b = ri(rng, -9, 12);
        const y = m * a + b;
        const mc = makeChoices(rng, b, [
          { value: y + m * a, mistake: 'sign-error' },
          { value: y - m, mistake: 'setup-error' },
          { value: m * a, mistake: 'forgot-step' },
          { value: y, mistake: 'misread' },
          { value: b + m, mistake: 'arithmetic-slip' },
        ]);
        return {
          question: `The function f is defined by f(x) = ${poly([[m, 'x'], [1, 'b']])}, where b is a constant. If f(${a}) = ${y}, what is the value of b?`,
          ...mc,
          explanation: `Substitute x = ${a}: ${m}(${a}) + b = ${y}, so ${m * a} + b = ${y} and b = ${b}.`,
          hints: ['f(a) means substitute a for x.', `${m}(${a}) + b = ${y}.`, 'Isolate b; watch the sign of the product.'],
          desmos_expressions: [`y=${cpoly([[m, 'x']])}+b`, `(${a},${y})`],
          strategy_note: 'Algebra: one substitution, one isolation. Graphing cannot find an unknown constant directly.',
        };
        }
        // Break-even plans: demoted from tier 3 (Rishik: medium, Dec 25, 2026).
        const m1 = ri(rng, 2, 5), m2 = m1 + ri(rng, 2, 4);
        const n = ri(rng, 6, 20), b2 = ri(rng, 5, 30);
        const b1 = b2 + (m2 - m1) * n;
        const cost = b1 + m1 * n;
        const ans = `(${n}, $${cost})`;
        const mc = makeChoices(rng, ans, [
          { value: `(${n}, $${b1})`, mistake: 'forgot-step' },
          { value: `($${cost}, ${n})`, mistake: 'swapped-variables' },
          { value: `(${b1 - b2}, $${cost})`, mistake: 'setup-error' },
          { value: `(${n + 2}, $${cost + 2 * m1})`, mistake: 'arithmetic-slip' },
          { value: `(${n}, $${b2 + m2 * n + (m2 - m1)})`, mistake: 'arithmetic-slip' },
        ]);
        return {
          question: `Plan A charges a $${b1} monthly fee plus $${m1} per gigabyte of data. Plan B charges a $${b2} monthly fee plus $${m2} per gigabyte. For how many gigabytes do the two plans cost the same, and what is that cost?`,
          ...mc,
          explanation: `Set the costs equal: ${b1} + ${m1}x = ${b2} + ${m2}x gives x = ${n} gigabytes. The cost then is ${b1} + ${m1}(${n}) = $${cost}.`,
          hints: ['Write each plan as fee + rate x gigabytes.', `Set ${b1} + ${m1}x = ${b2} + ${m2}x.`, 'Solve for x, then substitute back for the cost — both are asked for.'],
          desmos_expressions: [`y=${b1}+${m1}x`, `y=${b2}+${m2}x`],
          strategy_note: 'Desmos first: graph both plans and click the intersection — it gives gigabytes and cost in one read. Algebra confirms.',
          best_strategy: 'desmos', alt_strategy: 'algebra',
          alt_note: 'Algebra: set the two cost expressions equal, solve, then substitute back for the cost.',
        };
      },
    },
    3: {
      label: 'perpendicular line from standard form, or perpendicular through a point (x-intercept)',
      best_strategy: 'algebra', alt_strategy: 'desmos', time_budget_sec: 105,
      alt_note: 'Desmos: graph the given line and the point to sanity-check the direction and the intercept.',
      generate(rng) {
        if (rng() < 0.5) {
          let A = ri(rng, 2, 5), B = ri(rng, 2, 5); if (B === A) B += 1;
          const C = ri(rng, -6, 18);
          const x0 = nz(rng, -4, 5), y0 = ri(rng, -5, 8);
          // Original slope -A/B; perpendicular slope B/A; intercept y0 - (B/A)x0.
          const ans = frac(y0 * A - B * x0, A);
          const mc = makeChoices(rng, ans, [
            { value: frac(y0 * B + A * x0, B), mistake: 'concept-gap' },
            { value: frac(y0 * B - A * x0, B), mistake: 'setup-error' },
            { value: frac(y0 * A + B * x0, A), mistake: 'sign-error' },
            { value: y0, mistake: 'misread' },
            { value: frac(B, A), mistake: 'forgot-step' },
          ]);
          return {
            question: `Line l is defined by ${poly([[A, 'x'], [B, 'y']])} = ${C}. Line m is perpendicular to line l and passes through the point (${x0}, ${y0}). What is the y-intercept of line m?`,
            ...mc,
            explanation: `Line l has slope -${A}/${B}, so line m has slope ${B}/${A} (negative reciprocal). Through (${x0}, ${y0}): y-intercept = ${y0} - (${B}/${A})(${x0}) = ${ans}.`,
            hints: ['First find the slope of line l from standard form.', `Slope of l is -${A}/${B}; perpendicular slope flips and negates.`, `Use point-slope form through (${x0}, ${y0}), then read the intercept.`],
            desmos_expressions: [`${A}x+${B}y=${C}`, `(${x0},${y0})`],
            strategy_note: 'Algebra: standard form hides the slope; extract it, take the negative reciprocal, then use the point.',
          };
        }
        // Perpendicular to a line through two points; ask for the x-intercept,
        // so slope, negative reciprocal, point-slope, and intercept all chain.
        let dx = nz(rng, -4, 5), dy = nz(rng, -5, 5);
        if (Math.abs(dx) === Math.abs(dy)) dy += dy > 0 ? 1 : -1;
        const x1 = ri(rng, -4, 4), y1 = ri(rng, -5, 5);
        const x2 = x1 + dx, y2 = y1 + dy;
        const x0 = nz(rng, -4, 5), y0 = nz(rng, -6, 6);
        // Perpendicular slope is -dx/dy. x-intercept: x0 + y0*dy/dx.
        const ans = frac(x0 * dx + y0 * dy, dx);
        const yInt = frac(y0 * dy + dx * x0, dy);
        const mc = makeChoices(rng, ans, [
          { value: yInt, mistake: 'misread' },
          { value: frac(x0 * dx - y0 * dy, dx), mistake: 'sign-error' },
          { value: frac(x0 * dy + y0 * dx, dy), mistake: 'setup-error' },
          { value: x0, mistake: 'forgot-step' },
          { value: frac(-dx, dy), mistake: 'concept-gap' },
          { value: frac(x0 * dx + y0 * dy + dx, dx), mistake: 'arithmetic-slip' },
        ]);
        return {
          question: `Line l passes through the points (${x1}, ${y1}) and (${x2}, ${y2}). Line m is perpendicular to line l and passes through the point (${x0}, ${y0}). What is the x-intercept of line m?`,
          ...mc,
          explanation: `Line l has slope (${y2} - (${y1})) / (${x2} - (${x1})) = ${frac(dy, dx)}, so line m has slope ${frac(-dx, dy)} (negative reciprocal). Through (${x0}, ${y0}), line m reaches y = 0 at x = ${ans}.`,
          hints: ['First find the slope of line l from the two points.', `Slope of l is ${frac(dy, dx)}; perpendicular slope flips and negates to ${frac(-dx, dy)}.`, `Use point-slope form through (${x0}, ${y0}), set y = 0, and solve for x — the x-intercept, not the y-intercept.`],
          desmos_expressions: [`(${x1},${y1})`, `(${x2},${y2})`, `(${x0},${y0})`],
          strategy_note: 'Algebra: two-point slope, negative reciprocal, then point-slope with y = 0. Answering with the y-intercept is the trap.',
        };
      },
    },
  },
  'adv-quadratic-vertex': {
    2: {
      label: 'maximum in context with leading coefficient not 1, or axis from x-intercepts',
      best_strategy: 'desmos', alt_strategy: 'algebra', time_budget_sec: 75,
      alt_note: 'Algebra: vertex time is -b/(2a); evaluate the height there. The leading coefficient makes both steps less clean.',
      generate(rng) {
        if (rng() < 0.5) {
          let r1 = ri(rng, -9, 3), r2 = r1 + ri(rng, 3, 12);
          const ans = frac(r1 + r2, 2);
          const mc = makeChoices(rng, ans, [
            { value: r1 + r2, mistake: 'forgot-step' },
            { value: r2 - r1, mistake: 'concept-gap' },
            { value: frac(-(r1 + r2), 2), mistake: 'sign-error' },
            { value: frac(r2 - r1, 2), mistake: 'setup-error' },
          ]);
          return {
            question: `The graph of a quadratic function has x-intercepts at (${r1}, 0) and (${r2}, 0). What is the x-coordinate of the vertex of the graph?`,
            ...mc,
            explanation: `The vertex lies midway between the x-intercepts by symmetry: (${r1} + (${r2})) / 2 = ${ans}.`,
            hints: ['A parabola is symmetric about the vertical line through its vertex.', 'The vertex x-coordinate is the midpoint of the intercepts.', `Average ${r1} and ${r2}.`],
            desmos_expressions: [`(${r1},0)`, `(${r2},0)`],
            strategy_note: 'Pattern: midpoint of the intercepts. Adding without dividing by 2 is the trap.',
            best_strategy: 'pattern', alt_strategy: 'algebra',
            alt_note: 'Algebra: expand (x - (' + r1 + '))(x - (' + r2 + ')) and use -b/(2a); slower than the midpoint.',
          };
        }
        const a = ri(rng, 2, 5), h = ri(rng, 2, 7);
        const c = ri(rng, 5, 40);
        const k = c + a * h * h; // maximum value
        const b = 2 * a * h;
        const mc = makeChoices(rng, k, [
          { value: c, mistake: 'misread' },
          { value: h, mistake: 'swapped-variables' },
          { value: b, mistake: 'concept-gap' },
          { value: k + a, mistake: 'arithmetic-slip' },
          { value: c + a * h, mistake: 'forgot-step' },
        ]);
        return {
          question: `The height, in meters, of a projectile t seconds after launch is modeled by h(t) = ${poly([[-a, 't^2'], [b, 't'], [c, '']])}. What is the maximum height, in meters, reached by the projectile?`,
          ...mc,
          explanation: `The vertex is at t = ${b} / (2 x ${a}) = ${h} seconds. h(${h}) = ${k}, so the maximum height is ${k} meters. The constant ${c} is the launch height, not the maximum.`,
          hints: ['Maximum height is the vertex value, not the constant term.', `Vertex time t = -b/(2a) = ${h}.`, `Evaluate h(${h}), or graph it and click the vertex.`],
          desmos_expressions: [`y=${cpoly([[-a, 'x^2'], [b, 'x'], [c, '']])}`],
          strategy_note: 'Desmos: graph and click the vertex; read the height (y), not the time (x).',
        };
      },
    },
    3: {
      label: 'recover the leading coefficient from vertex and point, or half-integer vertex',
      best_strategy: 'algebra', alt_strategy: 'desmos', time_budget_sec: 105,
      alt_note: 'Desmos: graph y = a(x-h)^2 + k with a slider for a and match the given point; for standard form, graph and click the vertex.',
      generate(rng) {
        if (rng() < 0.5) {
          const a = pick(rng, [-4, -3, -2, 2, 3, 4]);
          const h = ri(rng, -4, 5), k = ri(rng, -10, 10);
          const dp = pick(rng, [-4, -3, -2, 2, 3, 4]);
          let ds = pick(rng, [-5, -3, -2, 2, 3, 5]); if (Math.abs(ds) === Math.abs(dp)) ds += 1;
          const p = h + dp, s = h + ds;
          const q = a * dp * dp + k, ans = a * ds * ds + k;
          const kTerm = k === 0 ? '' : k > 0 ? ` + ${k}` : ` - ${Math.abs(k)}`;
          const mc = makeChoices(rng, ans, [
            { value: ds * ds + k, mistake: 'concept-gap' },
            { value: q, mistake: 'misread' },
            { value: -a * ds * ds + k, mistake: 'sign-error' },
            { value: a * ds + k, mistake: 'forgot-step' },
            { value: k, mistake: 'swapped-variables' },
          ]);
          return {
            question: `The function f is defined by f(x) = a${shiftedSq('x', h)}${kTerm}, where a is a constant. If f(${p}) = ${q}, what is the value of f(${s})?`,
            ...mc,
            explanation: `Substitute x = ${p}: a(${dp})^2${kTerm} = ${q}, so a = ${a}. Then f(${s}) = ${a}(${ds})^2${kTerm} = ${ans}.`,
            hints: ['The vertex form is given; the unknown is a.', `Use f(${p}) = ${q} to solve for a first.`, `Then evaluate at x = ${s}, using distance from the vertex ${h}.`],
            desmos_expressions: [`y=a${shiftedSq('x', h).replace('^2', '^2')}${k === 0 ? '' : k > 0 ? '+' + k : k}`, `(${p},${q})`],
            strategy_note: 'Algebra: recover a from the known point, then evaluate. Assuming a = 1 is the trap.',
          };
        }
        const a = pick(rng, [-4, -3, -2, 2, 3, 4]);
        const hNum = pick(rng, [-9, -7, -5, -3, -1, 1, 3, 5, 7, 9]); // vertex x = hNum/2
        const b = -a * hNum; // -2ah
        const c = ri(rng, -12, 15);
        // Vertex value k = c - a*h^2 = c - a*hNum^2/4.
        const kNum = 4 * c - a * hNum * hNum;
        const ans = frac(kNum, 4);
        const mc = makeChoices(rng, ans, [
          { value: c, mistake: 'misread' },
          { value: frac(hNum, 2), mistake: 'swapped-variables' },
          { value: frac(-kNum, 4), mistake: 'sign-error' },
          { value: frac(kNum, 2), mistake: 'forgot-step' },
          { value: frac(kNum + 4 * a, 4), mistake: 'arithmetic-slip' },
          { value: frac(kNum - 8, 4), mistake: 'arithmetic-slip' },
        ]);
        return {
          question: `The function f is defined by f(x) = ${poly([[a, 'x^2'], [b, 'x'], [c, '']])}. What is the ${a > 0 ? 'minimum' : 'maximum'} value of f?`,
          ...mc,
          explanation: `Vertex x = -b/(2a) = ${frac(hNum, 2)}. f(${frac(hNum, 2)}) = ${ans}, so the ${a > 0 ? 'minimum' : 'maximum'} value is ${ans}.`,
          hints: ['The extreme value is at the vertex; the leading coefficient is not 1, so -b/(2a) matters.', `Vertex x = ${frac(hNum, 2)} — a half-integer is fine.`, 'Evaluate f there, or graph it and click the vertex.'],
          desmos_expressions: [`y=${cpoly([[a, 'x^2'], [b, 'x'], [c, '']])}`],
          strategy_note: 'Desmos: graph and click the vertex; the half-integer vertex makes hand evaluation error-prone.',
          best_strategy: 'desmos', alt_strategy: 'algebra',
          alt_note: 'Algebra: vertex x = -b/(2a), then evaluate carefully with fractions.',
        };
      },
    },
  },
  'adv-quadratic-roots': {
    2: {
      label: 'sum, product, or reciprocal sum of roots without solving (Vieta)',
      best_strategy: 'pattern', alt_strategy: 'desmos', time_budget_sec: 75,
      alt_note: 'Desmos: graph, read both x-intercepts, then add or multiply them — slower and easy to misread.',
      generate(rng) {
        const a = ri(rng, 2, 5);
        let r1 = nz(rng, -8, 8), r2 = nz(rng, -8, 8); if (r2 === r1) r2 += 3;
        const b = -a * (r1 + r2), c = a * r1 * r2;
        if (rng() < 1 / 3 && r1 + r2 !== 0) {
          const S = r1 + r2, P = r1 * r2;
          const ans = frac(S, P);
          const mc = makeChoices(rng, ans, [
            { value: frac(P, S), mistake: 'swapped-variables' },
            { value: frac(-S, P), mistake: 'sign-error' },
            { value: S, mistake: 'concept-gap' },
            { value: frac(1, P), mistake: 'forgot-step' },
            { value: frac(S, c), mistake: 'setup-error' },
            { value: frac(S + a, P), mistake: 'arithmetic-slip' },
          ]);
          return {
            question: `The solutions to ${poly([[a, 'x^2'], [b, 'x'], [c, '']])} = 0 are p and q. What is the value of 1/p + 1/q?`,
            ...mc,
            explanation: `1/p + 1/q = (p + q) / (pq). By Vieta, p + q = -b/a = ${S} and pq = c/a = ${P}, so 1/p + 1/q = ${ans === `${S}/${P}` ? ans : `${S}/${P} = ${ans}`}.`,
            hints: ['Combine the fractions first: 1/p + 1/q = (p + q)/(pq).', 'Vieta gives the sum and the product; note the leading coefficient.', `Compute ${S}/${P} and reduce.`],
            desmos_expressions: [`y=${cpoly([[a, 'x^2'], [b, 'x'], [c, '']])}`],
            strategy_note: 'Pattern: reciprocal sum is sum over product, both from Vieta. Answering with the product over the sum is the trap.',
          };
        }
        const askSum = rng() < 0.5;
        const ans = askSum ? r1 + r2 : r1 * r2;
        const mc = makeChoices(rng, ans, askSum ? [
          { value: -b, mistake: 'forgot-step' },
          { value: frac(b, a), mistake: 'sign-error' },
          { value: r1 * r2, mistake: 'swapped-variables' },
          { value: -(r1 + r2), mistake: 'sign-error' },
          { value: frac(-b, a) + 2, mistake: 'arithmetic-slip' },
          { value: (r1 + r2) + a, mistake: 'arithmetic-slip' },
        ] : [
          { value: c, mistake: 'forgot-step' },
          { value: frac(-c, a), mistake: 'sign-error' },
          { value: r1 + r2, mistake: 'swapped-variables' },
          { value: -(r1 * r2), mistake: 'sign-error' },
          { value: frac(c, a) + 2, mistake: 'arithmetic-slip' },
        ]);
        return {
          question: `What is the ${askSum ? 'sum' : 'product'} of the solutions to ${poly([[a, 'x^2'], [b, 'x'], [c, '']])} = 0?`,
          ...mc,
          explanation: askSum
            ? `For ax^2 + bx + c = 0 the sum of solutions is -b/a = ${-b}/${a} = ${ans}. Solving for each root is unnecessary.`
            : `For ax^2 + bx + c = 0 the product of solutions is c/a = ${c}/${a} = ${ans}. Solving for each root is unnecessary.`,
          hints: ['You do not need the individual solutions.', askSum ? 'Sum of roots = -b/a. Note the leading coefficient.' : 'Product of roots = c/a. Note the leading coefficient.', askSum ? `Compute ${-b}/${a}.` : `Compute ${c}/${a}.`],
          desmos_expressions: [`y=${cpoly([[a, 'x^2'], [b, 'x'], [c, '']])}`],
          strategy_note: 'Pattern: Vieta — sum is -b/a, product is c/a. Forgetting to divide by a is the trap.',
        };
      },
    },
    3: {
      label: 'sum of squares of roots, discriminant condition, or other root from Vieta',
      best_strategy: 'pattern', alt_strategy: 'desmos', time_budget_sec: 105,
      alt_note: 'Desmos: read both roots off the graph and combine them; for the discriminant version, graph with a slider for k until the parabola touches the axis once.',
      generate(rng) {
        const kind = pick(rng, ['sum-squares', 'discriminant', 'other-root']);
        if (kind === 'other-root') {
          const a = ri(rng, 2, 4);
          let r1 = nz(rng, -8, 8), r2 = nz(rng, -8, 8); if (r2 === r1) r2 += 3;
          const b = -a * (r1 + r2), c = a * r1 * r2;
          const mc = makeChoices(rng, r2, [
            { value: -r2, mistake: 'sign-error' },
            { value: r1 + r2, mistake: 'concept-gap' },
            { value: r1 * r2, mistake: 'swapped-variables' },
            { value: -b - r1, mistake: 'forgot-step' },
            { value: r2 + a, mistake: 'arithmetic-slip' },
          ]);
          return {
            question: `One solution to ${poly([[a, 'x^2'], [b, 'x'], [c, '']])} = 0 is x = ${r1}. What is the other solution?`,
            ...mc,
            explanation: `The product of the solutions is c/a = ${c}/${a} = ${r1 * r2}. With one solution ${r1}, the other is ${r1 * r2} / ${r1} = ${r2}. (Equivalently, the sum is -b/a = ${r1 + r2}.)`,
            hints: ['Use Vieta: product of solutions is c/a, sum is -b/a. Note the leading coefficient.', `Product = ${r1 * r2}; one solution is ${r1}.`, `Divide the product by ${r1}.`],
            desmos_expressions: [`y=${cpoly([[a, 'x^2'], [b, 'x'], [c, '']])}`],
            strategy_note: 'Pattern: Vieta product divided by the known root. Forgetting to divide by the leading coefficient is the trap.',
          };
        }
        if (kind === 'sum-squares') {
          const a = ri(rng, 2, 4);
          let r1 = nz(rng, -8, 8), r2 = nz(rng, -8, 8); if (r2 === r1) r2 += 3;
          const b = -a * (r1 + r2), c = a * r1 * r2;
          const S = r1 + r2, P = r1 * r2;
          const ans = r1 * r1 + r2 * r2;
          const mc = makeChoices(rng, ans, [
            { value: S * S, mistake: 'forgot-step' },
            { value: P, mistake: 'concept-gap' },
            { value: (r1 - r2) * (r1 - r2), mistake: 'setup-error' },
            { value: S * S + 2 * P, mistake: 'sign-error' },
            { value: ans + 4, mistake: 'arithmetic-slip' },
          ]);
          return {
            question: `The solutions to ${poly([[a, 'x^2'], [b, 'x'], [c, '']])} = 0 are p and q. What is the value of p^2 + q^2?`,
            ...mc,
            explanation: `Sum p + q = ${S} and product pq = ${P} (Vieta, dividing by ${a}). Then p^2 + q^2 = (p + q)^2 - 2pq = ${S * S} - 2(${P}) = ${ans}.`,
            hints: ['Find the sum and product of the roots first (Vieta).', `p + q = ${S}, pq = ${P}.`, 'Use p^2 + q^2 = (p + q)^2 - 2pq.'],
            desmos_expressions: [`y=${cpoly([[a, 'x^2'], [b, 'x'], [c, '']])}`],
            strategy_note: 'Pattern: Vieta plus the square identity. Squaring the sum alone forgets the -2pq term.',
          };
        }
        const b = pick(rng, [-12, -10, -8, -6, -4, 4, 6, 8, 10, 12]);
        const ans = (b * b) / 4;
        const mc = makeChoices(rng, ans, [
          { value: b * b, mistake: 'forgot-step' },
          { value: -ans, mistake: 'sign-error' },
          { value: b / 2, mistake: 'swapped-variables' },
          { value: 2 * Math.abs(b), mistake: 'setup-error' },
          { value: ans + Math.abs(b), mistake: 'arithmetic-slip' },
        ]);
        return {
          question: `In the equation ${poly([[1, 'x^2'], [b, 'x'], [1, 'k']])} = 0, k is a constant. For what value of k does the equation have exactly one real solution?`,
          ...mc,
          explanation: `Exactly one real solution means the discriminant is zero: (${b})^2 - 4k = 0, so k = ${b * b}/4 = ${ans}. The repeated solution is x = ${-b / 2}.`,
          hints: ['One real solution means a repeated root — the parabola just touches the x-axis.', 'Set the discriminant b^2 - 4ac equal to zero.', `Solve ${b * b} - 4k = 0.`],
          desmos_expressions: [`y=x^2${b >= 0 ? '+' + b + 'x' : b + 'x'}+k`],
          strategy_note: 'Pattern: exactly one solution = discriminant zero. Answering b^2 forgets the division by 4.',
          alt_strategy: 'algebra',
          alt_note: 'Algebra: complete the square and set the squared term equal to zero; or graph with a slider for k.',
        };
      },
    },
  },
  'adv-exponential': {
    2: {
      label: 'half-life solved backwards, or percent-decay model',
      best_strategy: 'pattern', alt_strategy: 'desmos', time_budget_sec: 75,
      alt_note: 'Desmos: graph the decay function and a horizontal line at the target amount; read the time at the intersection.',
      generate(rng) {
        if (rng() < 0.5) {
          const halfLife = ri(rng, 2, 12), n = ri(rng, 2, 5);
          const base = ri(rng, 5, 60);
          const start = base * Math.pow(2, n), target = base;
          const ans = n * halfLife;
          const mc = makeChoices(rng, ans, [
            { value: n, mistake: 'forgot-step' },
            { value: halfLife, mistake: 'swapped-variables' },
            { value: (n - 1) * halfLife, mistake: 'forgot-step' },
            { value: (n + 1) * halfLife, mistake: 'arithmetic-slip' },
            { value: Math.pow(2, n), mistake: 'setup-error' },
          ]);
          return {
            question: `A sample of a radioactive substance has an initial mass of ${start} milligrams and a half-life of ${halfLife} years. After how many years will the mass of the sample be ${target} milligrams?`,
            ...mc,
            explanation: `Going from ${start} to ${target} is dividing by ${Math.pow(2, n)}, which is ${n} halvings. At ${halfLife} years each, that takes ${n} x ${halfLife} = ${ans} years.`,
            hints: ['Count how many times the mass must halve.', `${start} to ${target} is a factor of ${Math.pow(2, n)}, so ${n} half-lives.`, `Multiply ${n} by the half-life, ${halfLife} years.`],
            desmos_expressions: [`y=${start}*(1/2)^(x/${halfLife})`, `y=${target}`],
            strategy_note: 'Pattern: count halvings from the ratio, then multiply by the half-life. No logarithms needed.',
          };
        }
        const start = pick(rng, [8000, 12000, 15000, 20000, 24000, 30000, 45000]);
        const p = pick(rng, [5, 8, 10, 12, 15, 20, 25, 30]);
        const mult = fmt(1 - p / 100), wrongMult = fmt(1 + p / 100), lostMult = fmt(p / 100);
        const correct = `V = ${start}(${mult})^t`;
        const mc = makeChoices(rng, correct, [
          { value: `V = ${start}(${wrongMult})^t`, mistake: 'sign-error' },
          { value: `V = ${start}(${lostMult})^t`, mistake: 'setup-error' },
          { value: `V = ${start} - ${Math.round(start * p / 100)}t`, mistake: 'concept-gap' },
          { value: `V = ${start}(${mult})^(t/${p})`, mistake: 'swapped-variables' },
        ]);
        return {
          question: `A car is purchased for $${start} and its value decreases by ${p}% each year. Which function gives the value V, in dollars, of the car t years after purchase?`,
          ...mc,
          explanation: `Losing ${p}% each year means keeping ${100 - p}% each year, a multiplier of ${mult}. So V = ${start}(${mult})^t.`,
          hints: ['Percent decrease means multiply by what remains.', `Keeping ${100 - p}% is a multiplier of ${mult}.`, 'Check t = 1: the value should drop by ' + p + '%.'],
          desmos_expressions: [`y=${start}*${mult}^x`],
          strategy_note: 'Pattern: decay multiplier is 1 minus the rate. Using the rate itself (' + lostMult + ') is the trap.',
          alt_strategy: 'plug-in',
          alt_note: 'Plug in t = 1 and check which choice drops the value by exactly ' + p + '%.',
        };
      },
    },
    3: {
      label: 'matching-bases exponential equation, or two models that meet',
      best_strategy: 'pattern', alt_strategy: 'desmos', time_budget_sec: 105,
      alt_note: 'Desmos: graph both sides (or both models) and read the x-coordinate of the intersection.',
      generate(rng) {
        if (rng() < 0.5) {
          // u^(k(x+c)) = u^(x+d) style, built from a chosen solution.
          const u = pick(rng, [2, 3]), k = pick(rng, [2, 3]);
          const x = ri(rng, 2, 6), c = nz(rng, -3, 3);
          const d = k * (x + c) - x; // exponents equal at solution x
          const bigBase = Math.pow(u, k);
          const mc = makeChoices(rng, x, [
            { value: x + 1, mistake: 'arithmetic-slip' },
            { value: x - 1, mistake: 'arithmetic-slip' },
            { value: -x, mistake: 'sign-error' },
            { value: d - c, mistake: 'setup-error' },
            { value: k * x, mistake: 'forgot-step' },
          ]);
          return {
            question: `What is the solution to ${bigBase}^(${poly([[1, 'x'], [c, '']])}) = ${u}^(${poly([[1, 'x'], [d, '']])})?`,
            ...mc,
            explanation: `Rewrite ${bigBase} as ${u}^${k}: the left side is ${u}^(${k}(${poly([[1, 'x'], [c, '']])})). Equating exponents, ${k}(${poly([[1, 'x'], [c, '']])}) = ${poly([[1, 'x'], [d, '']])}, which gives x = ${x}.`,
            hints: ['Both bases are powers of the same number.', `Rewrite ${bigBase} as ${u}^${k}, then equate exponents.`, `Solve ${k}(${poly([[1, 'x'], [c, '']])}) = ${poly([[1, 'x'], [d, '']])}.`],
            desmos_expressions: [`y=${bigBase}^(x${c >= 0 ? '+' + c : c})`, `y=${u}^(x${d >= 0 ? '+' + d : d})`],
            strategy_note: 'Pattern: matching bases turns an exponential equation into a linear one. No logarithms.',
          };
        }
        // Two models equal at t = n: a0 * r^n = b0 * s^n with integer b0.
        let a0, r, s, n, b0, tries = 0;
        do {
          r = pick(rng, [2, 3, 4]); s = pick(rng, [2, 3]); n = ri(rng, 2, 4);
          a0 = pick(rng, [3, 5, 6, 10, 12, 15, 20, 24, 30, 40, 60]);
          b0 = a0 * Math.pow(r, n) / Math.pow(s, n);
          tries++;
        } while ((r === s || !Number.isInteger(b0) || b0 === a0) && tries < 100);
        if (r === s || !Number.isInteger(b0)) { r = 4; s = 2; n = 3; a0 = 5; b0 = 40; }
        const mc = makeChoices(rng, n, [
          { value: n + 1, mistake: 'arithmetic-slip' },
          { value: n - 1, mistake: 'forgot-step' },
          { value: frac(b0, a0), mistake: 'setup-error' },
          { value: frac(r, s), mistake: 'concept-gap' },
          { value: 2 * n, mistake: 'arithmetic-slip' },
        ]);
        return {
          question: `Population A starts at ${a0} thousand and multiplies by ${r} each year. Population B starts at ${b0} thousand and multiplies by ${s} each year. After how many years will the two populations be equal?`,
          ...mc,
          explanation: `Set the models equal: ${a0}(${r})^t = ${b0}(${s})^t. Divide both sides by ${a0}(${s})^t to get (${frac(r, s)})^t = ${frac(b0, a0)}. Since (${frac(r, s)})^${n} = ${frac(b0, a0)}, t = ${n} years (both populations are then ${a0 * Math.pow(r, n)} thousand).`,
          hints: ['Write each population as start x multiplier^t.', `Set ${a0}(${r})^t = ${b0}(${s})^t, then divide both sides by ${a0}(${s})^t.`, `That leaves (${frac(r, s)})^t = ${frac(b0, a0)}; match the power.`],
          desmos_expressions: [`y=${a0}*${r}^x`, `y=${b0}*${s}^x`],
          strategy_note: 'Algebra first: divide the models to get one exponential, then match powers (for example 2^t = 8 gives t = 3). Graphing both models is slower here.',
          best_strategy: 'algebra', alt_strategy: 'desmos',
          alt_note: 'Desmos: graph both models and click the intersection; reliable, but typing two exponentials is slower than dividing them.',
        };
      },
    },
  },
  'data-percent': {
    2: {
      label: 'reverse percent, or percent change from two values',
      best_strategy: 'algebra', alt_strategy: 'plug-in', time_budget_sec: 75,
      alt_note: 'Plug-in: test each choice by increasing it by the percent and checking against the given final price.',
      generate(rng) {
        if (rng() < 0.5) {
          const A = pick(rng, [40, 50, 60, 80, 100, 120, 150, 200, 250, 300, 400]);
          const p = pick(rng, [10, 20, 25, 30, 40, 50, 60, 75]);
          const up = rng() < 0.6;
          const B = up ? A * (1 + p / 100) : A * (1 - Math.min(p, 60) / 100);
          const ans = up ? p : Math.min(p, 60);
          const mc = makeChoices(rng, fmt(ans), [
            { value: fmt(Math.abs(B - A) / B * 100), mistake: 'setup-error' },
            { value: fmt(Math.abs(B - A)), mistake: 'concept-gap' },
            { value: fmt(ans + 10), mistake: 'arithmetic-slip' },
            { value: fmt(Math.max(1, ans - 5)), mistake: 'forgot-step' },
          ]);
          return {
            question: `The price of an item ${up ? 'increased' : 'decreased'} from $${fmt(A)} to $${fmt(B)}. By what percent did the price ${up ? 'increase' : 'decrease'}?`,
            ...mc,
            explanation: `The change is $${fmt(Math.abs(B - A))}. Percent change divides by the original price: ${fmt(Math.abs(B - A))} / ${fmt(A)} = ${fmt(ans / 100)}, so the price ${up ? 'increased' : 'decreased'} by ${fmt(ans)}%. Dividing by the new price is the trap.`,
            hints: ['Percent change is change divided by the original value.', `Change = ${fmt(Math.abs(B - A))}; original = ${fmt(A)}.`, 'Divide, then convert to a percent.'],
            desmos_expressions: [],
            strategy_note: 'Algebra: change over original. Using the new price as the base is the classic trap.',
            alt_strategy: 'mental-math',
            alt_note: 'Mental math: estimate the change as a fraction of the original price to eliminate choices.',
          };
        }
        const original = pick(rng, [40, 50, 60, 80, 100, 120, 150, 200, 250, 300, 400]);
        const p = pick(rng, [10, 20, 25, 30, 40, 50, 60]);
        const final = original * (1 + p / 100);
        const mc = makeChoices(rng, money(original), [
          { value: money(final * (1 - p / 100)), mistake: 'concept-gap' },
          { value: money(final / (1 - p / 100)), mistake: 'setup-error' },
          { value: money(final - p), mistake: 'forgot-step' },
          { value: money(final * (1 + p / 100)), mistake: 'sign-error' },
          { value: money(final - original * p / 100 + p), mistake: 'arithmetic-slip' },
        ]);
        return {
          question: `After a ${p}% increase, the price of an item is $${money(final)}. What was the price of the item, in dollars, before the increase?`,
          ...mc,
          explanation: `The final price is ${fmt(1 + p / 100)} times the original, so the original is ${money(final)} / ${fmt(1 + p / 100)} = $${money(original)}. Taking ${p}% off the final price is wrong — the percent was taken of the original.`,
          hints: ['The increase was a percent of the original price, not of the final price.', `Final = original x ${fmt(1 + p / 100)}.`, `Divide ${money(final)} by ${fmt(1 + p / 100)}.`],
          desmos_expressions: [`y=${fmt(1 + p / 100)}x`, `y=${money(final)}`],
          strategy_note: 'Algebra: divide by the multiplier. Subtracting the percent from the final price is the classic trap.',
        };
      },
    },
    3: {
      label: 'two successive changes reversed, or a percent chain',
      best_strategy: 'algebra', alt_strategy: 'plug-in', time_budget_sec: 105,
      alt_note: 'Plug-in: run each choice forward through both percent changes and see which lands on the given final value.',
      generate(rng) {
        if (rng() < 0.5) {
          const original = pick(rng, [100, 150, 200, 250, 300, 400, 500]);
          let p = pick(rng, [10, 20, 25, 40, 50]);
          let q = pick(rng, [10, 20, 25, 40, 50]); if (q === p) q = p === 50 ? 20 : 50;
          if ((1 + p / 100) * (1 - q / 100) === 1) q = 10; // avoid combined multiplier of exactly 1
          const up = 1 + p / 100, down = 1 - q / 100;
          const final = original * up * down;
          const mc = makeChoices(rng, money(original), [
            { value: money(final / (1 + (p - q) / 100)), mistake: 'concept-gap' },
            { value: money(final / down), mistake: 'forgot-step' },
            { value: money(final / up), mistake: 'forgot-step' },
            { value: money(final * (1 - p / 100) * (1 + q / 100)), mistake: 'setup-error' },
            { value: money(final), mistake: 'misread' },
          ]);
          return {
            question: `The price of an item was increased by ${p}%, and then the new price was decreased by ${q}%. The final price is $${money(final)}. What was the original price, in dollars?`,
            ...mc,
            explanation: `The two changes multiply: final = original x ${fmt(up)} x ${fmt(down)} = original x ${fmt(up * down)}. So the original is ${money(final)} / ${fmt(up * down)} = $${money(original)}. The percents do not cancel or combine into a net ${p - q}%.`,
            hints: ['Each percent acts on a different base; combine the multipliers, not the percents.', `Combined multiplier: ${fmt(up)} x ${fmt(down)} = ${fmt(up * down)}.`, `Divide the final price by ${fmt(up * down)}.`],
            desmos_expressions: [`y=${fmt(up * down)}x`, `y=${money(final)}`],
            strategy_note: 'Algebra: one combined multiplier, then divide. Netting the percents is the trap.',
          };
        }
        const C = pick(rng, [200, 250, 300, 400, 500, 600, 800]);
        const q = pick(rng, [10, 20, 25, 40, 50]);
        const p = pick(rng, [10, 20, 25, 50, 60]);
        const B = C * (1 - q / 100), A = B * (1 + p / 100);
        const mc = makeChoices(rng, fmt(A), [
          { value: fmt(C * (1 + (p - q) / 100)), mistake: 'concept-gap' },
          { value: fmt(C * (1 + p / 100)), mistake: 'forgot-step' },
          { value: fmt(B), mistake: 'misread' },
          { value: fmt(C * (1 - q / 100) * (1 - p / 100)), mistake: 'sign-error' },
          { value: fmt(C * (1 + q / 100) * (1 + p / 100)), mistake: 'setup-error' },
        ]);
        return {
          question: `Quantity B is ${q}% less than quantity C, and quantity A is ${p}% greater than quantity B. If C = ${C}, what is the value of A?`,
          ...mc,
          explanation: `B = ${C} x ${fmt(1 - q / 100)} = ${fmt(B)}. Then A = ${fmt(B)} x ${fmt(1 + p / 100)} = ${fmt(A)}. Each percent has a different base, so they do not net out.`,
          hints: ['Work along the chain: find B first.', `B = ${C} x ${fmt(1 - q / 100)} = ${fmt(B)}.`, `Then A = B x ${fmt(1 + p / 100)}.`],
          desmos_expressions: [],
          strategy_note: 'Algebra: apply each multiplier to its own base, in order.',
        };
      },
    },
  },
  'data-mean': {
    2: {
      label: 'weighted mean of two groups',
      best_strategy: 'algebra', alt_strategy: 'mental-math', time_budget_sec: 90,
      alt_note: 'Mental math: estimate which group mean the combined mean sits closer to, to eliminate choices on the wrong side.',
      generate(rng) {
        let n1, n2, m1, m2, combined, tries = 0;
        do {
          n1 = pick(rng, [10, 15, 20, 25, 30, 40]);
          n2 = pick(rng, [10, 15, 20, 25, 30, 40]);
          m1 = ri(rng, 62, 92); m2 = ri(rng, 62, 95);
          combined = (n1 * m1 + n2 * m2) / (n1 + n2);
          tries++;
        } while ((n1 === n2 || m1 === m2 || !Number.isInteger(combined * 2)) && tries < 200);
        if (n1 === n2 || m1 === m2 || !Number.isInteger(combined * 2)) {
          n1 = 20; n2 = 30; m1 = 80; m2 = 90; combined = 86;
        }
        const mc = makeChoices(rng, fmt(combined), [
          { value: fmt((m1 + m2) / 2), mistake: 'concept-gap' },
          { value: fmt((n2 * m1 + n1 * m2) / (n1 + n2)), mistake: 'swapped-variables' },
          { value: fmt(combined + Math.abs(m2 - m1) / 2), mistake: 'arithmetic-slip' },
          { value: m1, mistake: 'misread' },
          { value: m2, mistake: 'misread' },
        ]);
        return {
          question: `A class of ${n1} students has a mean test score of ${m1}, and a class of ${n2} students has a mean test score of ${m2}. What is the mean test score of all ${n1 + n2} students combined?`,
          ...mc,
          explanation: `Total points: ${n1} x ${m1} + ${n2} x ${m2} = ${n1 * m1 + n2 * m2}. Divide by ${n1 + n2} students: ${fmt(combined)}. Averaging the two means ignores the different class sizes.`,
          hints: ['Convert each mean back to a total first.', `Totals: ${n1 * m1} and ${n2 * m2} points.`, `Add the totals and divide by ${n1 + n2}.`],
          desmos_expressions: [],
          strategy_note: 'Algebra: totals, then divide by the combined count. The simple average of means is the trap when group sizes differ.',
        };
      },
    },
    3: {
      label: 'added value that moves the mean, or unknown group size',
      best_strategy: 'algebra', alt_strategy: 'desmos', time_budget_sec: 105,
      alt_note: 'Desmos: graph the mean equation as y = ... in the unknown and a horizontal line at the target mean.',
      generate(rng) {
        if (rng() < 0.5) {
          const n = ri(rng, 4, 12), m = ri(rng, 10, 40), k = ri(rng, 2, 6);
          const ans = m + (n + 1) * k;
          const mc = makeChoices(rng, ans, [
            { value: m + k, mistake: 'concept-gap' },
            { value: n * k, mistake: 'forgot-step' },
            { value: (n + 1) * k, mistake: 'forgot-step' },
            { value: m + n * k, mistake: 'setup-error' },
            { value: ans + k, mistake: 'arithmetic-slip' },
          ]);
          return {
            question: `The mean of ${n} numbers is ${m}. When one more number is added to the list, the mean of the ${n + 1} numbers is ${m + k}. What is the number that was added?`,
            ...mc,
            explanation: `Old total: ${n} x ${m} = ${n * m}. New total: ${n + 1} x ${m + k} = ${(n + 1) * (m + k)}. The added number is the difference: ${ans}. It must cover its own share plus lift every other number by ${k}.`,
            hints: ['Compare totals, not means.', `Old total ${n * m}; new total ${(n + 1) * (m + k)}.`, 'The added number is the difference of the totals.'],
            desmos_expressions: [`y=(${n * m}+x)/${n + 1}`, `y=${m + k}`],
            strategy_note: 'Algebra: difference of totals. The added value is far above the new mean — that is the point of the question.',
          };
        }
        let n1, n2, m1, m2, combined, tries = 0;
        do {
          n1 = pick(rng, [10, 15, 20, 25, 30]);
          n2 = pick(rng, [10, 15, 20, 25, 30, 40]);
          m1 = ri(rng, 65, 85); m2 = m1 + ri(rng, 6, 18);
          combined = (n1 * m1 + n2 * m2) / (n1 + n2);
          tries++;
        } while ((!Number.isInteger(combined) || combined <= m1 || combined >= m2) && tries < 300);
        if (!Number.isInteger(combined)) { n1 = 20; n2 = 20; m1 = 80; m2 = 90; combined = 85; }
        const mc = makeChoices(rng, n2, [
          { value: n1, mistake: 'swapped-variables' },
          { value: Math.round(n1 * (m2 - combined) / (combined - m1)), mistake: 'setup-error' },
          { value: Math.round(n1 * (combined - m1) / (m2 - m1)), mistake: 'forgot-step' },
          { value: n2 + 5, mistake: 'arithmetic-slip' },
          { value: Math.max(5, n2 - 5), mistake: 'arithmetic-slip' },
        ]);
        return {
          question: `A group of ${n1} students has a mean score of ${m1}. When a second group of students with a mean score of ${m2} is combined with the first group, the mean score of all the students is ${combined}. How many students are in the second group?`,
          ...mc,
          explanation: `Let n be the second group size. Totals: ${n1} x ${m1} + n x ${m2} = ${combined}(${n1} + n). Solving gives n = ${n2}.`,
          hints: ['Write the combined total two ways.', `${n1 * m1} + ${m2}n = ${combined}(${n1} + n).`, 'Solve the linear equation for n.'],
          desmos_expressions: [`y=(${n1 * m1}+${m2}x)/(${n1}+x)`, `y=${combined}`],
          strategy_note: 'Algebra: totals equation with the unknown group size. Desmos intersection confirms.',
        };
      },
    },
  },
  'geo-circle-equation': {
    2: {
      label: 'center with half-integer coordinates, or circumference from the equation',
      best_strategy: 'desmos', alt_strategy: 'algebra', time_budget_sec: 90,
      alt_note: 'Algebra: complete the square; the center is half of each linear coefficient, with signs flipped.',
      generate(rng) {
        if (rng() < 0.5) {
          const h = ri(rng, -4, 5), k = ri(rng, -4, 5), r = ri(rng, 2, 9);
          const ans = `${2 * r}π`;
          const mc = makeChoices(rng, ans, [
            { value: `${r * r}π`, mistake: 'concept-gap' },
            { value: `${r}π`, mistake: 'forgot-step' },
            { value: `${4 * r}π`, mistake: 'setup-error' },
            { value: `${2 * r * r}π`, mistake: 'arithmetic-slip' },
          ]);
          return {
            question: `A circle in the xy-plane has equation ${shiftedSq('x', h)} + ${shiftedSq('y', k)} = ${r * r}. What is the circumference of the circle?`,
            ...mc,
            explanation: `The radius is sqrt(${r * r}) = ${r}. Circumference is 2πr = 2π(${r}) = ${ans}. The area, ${r * r}π, is the trap.`,
            hints: ['Read the radius from standard form: right side is r^2.', `Radius = ${r}.`, 'Circumference = 2πr, not πr^2.'],
            desmos_expressions: [`${shiftedSq('x', h)}+${shiftedSq('y', k)}=${r * r}`],
            strategy_note: 'Pattern: radius from r^2, then 2πr. Answering with the area is the trap.',
            best_strategy: 'pattern', alt_strategy: 'desmos',
            alt_note: 'Desmos: graph the circle and read the radius, then compute 2πr.',
          };
        }
        const hNum = pick(rng, [-9, -7, -5, -3, -1, 1, 3, 5, 7, 9]);
        const kNum = pick(rng, [-7, -5, -3, -1, 1, 3, 5, 7, 9]);
        const b = -hNum, c = -kNum; // x^2 + y^2 + bx + cy = d, center (hNum/2, kNum/2)
        const d = ri(rng, 5, 35);
        const ans = `(${frac(hNum, 2)}, ${frac(kNum, 2)})`;
        const mc = makeChoices(rng, ans, [
          { value: `(${frac(-hNum, 2)}, ${frac(-kNum, 2)})`, mistake: 'sign-error' },
          { value: `(${b}, ${c})`, mistake: 'forgot-step' },
          { value: `(${frac(hNum, 2)}, ${frac(-kNum, 2)})`, mistake: 'sign-error' },
          { value: `(${frac(kNum, 2)}, ${frac(hNum, 2)})`, mistake: 'swapped-variables' },
          { value: `(${hNum}, ${kNum})`, mistake: 'forgot-step' },
        ]);
        return {
          question: `A circle in the xy-plane has equation ${poly([[1, 'x^2'], [1, 'y^2'], [b, 'x'], [c, 'y']])} = ${d}. What are the coordinates of the center of the circle?`,
          ...mc,
          explanation: `Completing the square gives (x - (${frac(hNum, 2)}))^2 + (y - (${frac(kNum, 2)}))^2 = ${frac(4 * d + hNum * hNum + kNum * kNum, 4)}, so the center is ${ans}. Each center coordinate is half the corresponding linear coefficient, with the sign flipped.`,
          hints: ['Standard form is (x-h)^2 + (y-k)^2 = r^2.', 'The center coordinates are half the linear coefficients, signs flipped.', `h = ${frac(hNum, 2)} and k = ${frac(kNum, 2)}; or graph it in Desmos.`],
          desmos_expressions: [`${cpoly([[1, 'x^2'], [1, 'y^2'], [b, 'x'], [c, 'y']])}=${d}`],
          strategy_note: 'Desmos: graph the equation and read the center. By hand, halving and sign-flipping are the two error points.',
        };
      },
    },
    3: {
      label: 'scaled circle equation, or missing coordinate of a point on the circle',
      best_strategy: 'desmos', alt_strategy: 'algebra', time_budget_sec: 105,
      alt_note: 'Algebra: divide through by the leading coefficient, then complete the square; for a point on the circle, substitute and solve.',
      generate(rng) {
        if (rng() < 0.5) {
          const a = ri(rng, 2, 4);
          const h = ri(rng, -3, 4), k = ri(rng, -3, 4);
          const r = ri(rng, 4, 9);
          const bx = -2 * a * h, by = -2 * a * k;
          const rhs = a * (r * r - h * h - k * k);
          const mc = makeChoices(rng, r, [
            { value: r * r, mistake: 'forgot-step' },
            { value: a * r, mistake: 'setup-error' },
            { value: r + Math.abs(h) + Math.abs(k), mistake: 'concept-gap' },
            { value: r + 2, mistake: 'arithmetic-slip' },
            { value: Math.max(1, r - a), mistake: 'setup-error' },
          ]);
          return {
            question: `A circle in the xy-plane has equation ${poly([[a, 'x^2'], [a, 'y^2'], [bx, 'x'], [by, 'y']])} = ${rhs}. What is the radius of the circle?`,
            ...mc,
            explanation: `Divide every term by ${a}: ${poly([[1, 'x^2'], [1, 'y^2'], [-2 * h, 'x'], [-2 * k, 'y']])} = ${rhs / a}. Completing the square gives ${shiftedSq('x', h)} + ${shiftedSq('y', k)} = ${r * r}, so the radius is ${r}.`,
            hints: ['The x^2 and y^2 coefficients must be 1 before completing the square.', `Divide through by ${a} first.`, `Then complete the square; the right side becomes ${r * r}. Or graph it in Desmos.`],
            desmos_expressions: [`${cpoly([[a, 'x^2'], [a, 'y^2'], [bx, 'x'], [by, 'y']])}=${rhs}`],
            strategy_note: 'Desmos: graph the equation as given and read the radius; the leading coefficient is only a trap for hand work.',
          };
        }
        const [legA, legB, hyp] = pick(rng, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]);
        const scale = pick(rng, [1, 1, 2]);
        const h = ri(rng, -4, 5), k = ri(rng, -4, 5);
        const px = h + (rng() < 0.5 ? -1 : 1) * legA * scale;
        const ans = k + legB * scale;
        const mc = makeChoices(rng, ans, [
          { value: k - legB * scale, mistake: 'sign-error' },
          { value: k + hyp * scale, mistake: 'misread' },
          { value: legB * scale, mistake: 'forgot-step' },
          { value: h + legB * scale, mistake: 'swapped-variables' },
          { value: ans + scale, mistake: 'arithmetic-slip' },
        ]);
        return {
          question: `A circle in the xy-plane has equation ${shiftedSq('x', h)} + ${shiftedSq('y', k)} = ${hyp * hyp * scale * scale}. The point (${px}, y) lies on the circle and y is greater than ${k}. What is the value of y?`,
          ...mc,
          explanation: `The center is (${h}, ${k}) and the radius is ${hyp * scale}. The point is ${legA * scale} units horizontally from the center, so its vertical distance is sqrt(${hyp * hyp * scale * scale} - ${legA * legA * scale * scale}) = ${legB * scale}. Since y > ${k}, y = ${k} + ${legB * scale} = ${ans}.`,
          hints: ['Read the center and radius from standard form.', `Horizontal distance from center: ${legA * scale}; radius ${hyp * scale}.`, 'Pythagorean theorem gives the vertical distance; add it to the center y-coordinate.'],
          desmos_expressions: [`${shiftedSq('x', h)}+${shiftedSq('y', k)}=${hyp * hyp * scale * scale}`],
          strategy_note: 'Pattern: center, radius, and horizontal offset form a Pythagorean triple. The condition y > center picks the upper point.',
          best_strategy: 'pattern', alt_strategy: 'algebra',
          alt_note: 'Algebra: substitute the x-coordinate and solve the resulting equation for y, choosing the larger root.',
        };
      },
    },
  },
  'geo-right-triangle': {
    2: {
      label: 'complementary-angle trig ratio, or 30-60-90 triangle',
      best_strategy: 'pattern', alt_strategy: 'algebra', time_budget_sec: 75,
      alt_note: 'Algebra: label opposite/adjacent/hypotenuse for the complementary angle and write the ratio directly.',
      generate(rng) {
        if (rng() < 0.4) {
          // 30-60-90 ratio: demoted from tier 3 (Rishik: on the reference
          // sheet, too easy for tier 3, Dec 25, 2026).
          const s = ri(rng, 3, 12);
          const ans = sqrtTerm(s, 3);
          const mc = makeChoices(rng, ans, [
            { value: 2 * s, mistake: 'misread' },
            { value: sqrtTerm(s, 2), mistake: 'concept-gap' },
            { value: s % 2 === 0 ? sqrtTerm(s / 2, 3) : '(' + frac(s, 2) + ')√3', mistake: 'forgot-step' },
            { value: 3 * s, mistake: 'setup-error' },
            { value: sqrtTerm(s + 1, 3), mistake: 'arithmetic-slip' },
          ]);
          return {
            question: `In a 30°-60°-90° triangle, the shortest side has length ${s}. What is the length of the longer leg?`,
            ...mc,
            explanation: `In a 30°-60°-90° triangle the sides are in ratio 1 : √3 : 2. With shortest side ${s}, the longer leg is ${ans} and the hypotenuse is ${2 * s}.`,
            hints: ['Recall the 30-60-90 side ratio: 1 : √3 : 2.', `Shortest side ${s} sets the scale.`, `Longer leg = ${s} x √3.`],
            desmos_expressions: [`sqrt(${(2 * s) * (2 * s)}-${s * s})`],
            strategy_note: 'Pattern: 1 : √3 : 2. Answering with the hypotenuse (2x) is the trap.',
          };
        }
        const [a, b, c] = pick(rng, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]]);
        const scale = pick(rng, [1, 2, 3]);
        const swap = rng() < 0.5;
        const opp = (swap ? b : a) * scale, adj = (swap ? a : b) * scale, hyp = c * scale;
        const ask = pick(rng, ['sin-comp', 'cos-comp', 'tan']);
        const ans = ask === 'sin-comp' ? frac(adj, hyp) : ask === 'cos-comp' ? frac(opp, hyp) : frac(opp, adj);
        const mc = makeChoices(rng, ans, [
          { value: frac(opp, hyp), mistake: 'misread' },
          { value: frac(adj, hyp), mistake: 'misread' },
          { value: frac(adj, opp), mistake: 'swapped-variables' },
          { value: frac(hyp, adj), mistake: 'setup-error' },
          { value: frac(opp, adj), mistake: 'concept-gap' },
        ]);
        const askText = ask === 'sin-comp' ? 'sin(90° - A)' : ask === 'cos-comp' ? 'cos(90° - A)' : 'tan A';
        return {
          question: `In a right triangle, angle A has opposite side of length ${opp}, adjacent side of length ${adj}, and hypotenuse of length ${hyp}. What is the value of ${askText}?`,
          ...mc,
          explanation: ask === 'tan'
            ? `tan A = opposite/adjacent = ${ans === `${opp}/${adj}` ? ans : `${opp}/${adj} = ${ans}`}.`
            : `${ask === 'sin-comp' ? 'sin' : 'cos'}(90° - A) = ${ask === 'sin-comp' ? 'cos' : 'sin'} A = ${ask === 'sin-comp' ? 'adjacent/hypotenuse' : 'opposite/hypotenuse'} = ${ans}.`,
          hints: ask === 'tan'
            ? ['Tangent is opposite over adjacent.', `tan A = ${opp}/${adj}.`, 'Reduce the fraction.']
            : ['The acute angles of a right triangle are complementary.', `${ask === 'sin-comp' ? 'sin(90° - A) = cos A' : 'cos(90° - A) = sin A'}.`, 'Write that ratio from the side lengths and reduce.'],
          desmos_expressions: [],
          strategy_note: 'Pattern: sin and cos swap for complementary angles. Answering with the un-swapped ratio is the trap.',
        };
      },
    },
    3: {
      label: 'similar-triangle area ratio, or trig from a given ratio (incl. complementary angles)',
      best_strategy: 'pattern', alt_strategy: 'algebra', time_budget_sec: 90,
      alt_note: 'Algebra: Pythagorean theorem or scale-factor arithmetic; recognizing the pattern is faster.',
      generate(rng) {
        const kind = pick(rng, ['similar', 'ratio']);
        if (kind === 'similar') {
          const [p, q] = pick(rng, [[2, 3], [2, 5], [3, 4], [3, 5], [4, 5], [1, 3], [2, 7]]);
          const u = ri(rng, 2, 9);
          const smallArea = p * p * u, ans = q * q * u;
          const mc = makeChoices(rng, ans, [
            { value: frac(smallArea * q, p), mistake: 'concept-gap' },
            { value: frac(smallArea * p * p, q * q), mistake: 'setup-error' },
            { value: smallArea * (q - p), mistake: 'forgot-step' },
            { value: ans + q, mistake: 'arithmetic-slip' },
            { value: smallArea + q * q, mistake: 'setup-error' },
          ]);
          return {
            question: `Two similar triangles have corresponding side lengths in the ratio ${p} to ${q}, smaller to larger. The smaller triangle has area ${smallArea}. What is the area of the larger triangle?`,
            ...mc,
            explanation: `Areas scale by the square of the side ratio: (${q}/${p})^2 = ${q * q}/${p * p}. Larger area = ${smallArea} x ${q * q}/${p * p} = ${ans}.`,
            hints: ['Area ratios are the square of side ratios.', `Scale factor ${q}/${p}; area factor ${q * q}/${p * p}.`, `Multiply ${smallArea} by ${q * q}/${p * p}.`],
            desmos_expressions: [],
            strategy_note: 'Pattern: square the ratio for areas. Scaling the area linearly is the trap.',
          };
        }
        const [a, b, c] = pick(rng, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]]);
        const askCosB = rng() < 0.5;
        const ans = askCosB ? frac(a, c) : frac(b, a);
        const mc = makeChoices(rng, ans, [
          { value: frac(b, c), mistake: 'misread' },
          { value: frac(c, a), mistake: 'setup-error' },
          { value: frac(a, b), mistake: 'swapped-variables' },
          { value: frac(a, c), mistake: 'misread' },
          { value: frac(b, a), mistake: 'concept-gap' },
        ]);
        return {
          question: `In right triangle ABC, the right angle is at C and sin A = ${frac(a, c)}. What is the value of ${askCosB ? 'cos B' : 'tan B'}?`,
          ...mc,
          explanation: askCosB
            ? `Angles A and B are complementary, so cos B = sin A = ${ans}.`
            : `sin A = ${frac(a, c)} gives sides opposite A = ${a}, hypotenuse = ${c}, so the other leg is ${b}. tan B = opposite B / adjacent B = ${ans === `${b}/${a}` ? ans : `${b}/${a} = ${ans}`}.`,
          hints: ['Sketch the triangle from sin A: opposite ' + a + ', hypotenuse ' + c + '.', askCosB ? 'A and B are complementary; cos B = sin A.' : `The remaining leg is ${b} by the Pythagorean theorem.`, askCosB ? 'No side lengths are needed.' : `tan B = ${b}/${a}.`],
          desmos_expressions: [],
          strategy_note: askCosB
            ? 'Pattern: complementary angles swap sin and cos, so cos B is given away by sin A.'
            : 'Pattern: rebuild the triple from the given ratio, then read off tan B.',
        };
      },
    },
  },
};

// Sub-variant identity for session de-duplication: which branch of a
// template/tier generated the question, classified from its wording.
// Same sub-variant with fresh numbers => same key, so a diagnostic session
// can avoid serving near-copies (Rishik's flag, Dec 25, 2026) whenever the
// tier offers an alternative branch.
function variantKey(templateId, tier, question) {
  const q = question;
  let sub = 'main';
  if (templateId === 'alg-linear-eq' && tier === 1)
    sub = q.includes('gym') ? 'context-fee' : /^If \d+\(/.test(q) ? 'parentheses' : 'two-sided';
  else if (templateId === 'alg-linear-eq' && tier === 2)
    sub = q.includes('in terms of x') ? 'literal-equation'
      : q.includes('smallest integer') ? 'inequality-boundary' : 'distribution-expression';
  else if (templateId === 'alg-linear-eq' && tier === 3)
    sub = q.includes('|') ? 'absolute-value'
      : q.includes('no solution') ? 'no-solution-parameter' : 'fractional-coefficients';
  else if (templateId === 'alg-systems-word' && tier === 1)
    sub = q.includes('sum of two numbers') ? 'sum-difference' : 'items-count-money';
  else if (templateId === 'alg-systems-word' && tier === 2)
    sub = q.includes('first purchase') ? 'scaled-elimination' : 'combination-by-adding';
  else if (templateId === 'alg-systems-word' && tier === 3)
    sub = q.includes('acid solution') ? 'mixture-system' : 'hidden-total-price-change';
  else if (templateId === 'alg-linear-function' && tier === 1)
    sub = q.includes('value of f(') ? 'evaluate-function' : 'slope-two-points';
  else if (templateId === 'alg-linear-function' && tier === 2)
    sub = q.startsWith('Plan A') ? 'break-even' : q.includes('tank') ? 'tank-model' : 'intercept-from-value';
  else if (templateId === 'alg-linear-function' && tier === 3)
    sub = q.includes('passes through the points') ? 'perpendicular-two-points' : 'perpendicular-standard-form';
  else if (templateId === 'adv-quadratic-vertex' && tier === 1)
    sub = q.includes('x-coordinate of the vertex') ? 'vertex-x' : 'extreme-value';
  else if (templateId === 'adv-quadratic-vertex' && tier === 2)
    sub = q.includes('x-intercepts') ? 'axis-from-intercepts' : 'projectile-maximum';
  else if (templateId === 'adv-quadratic-vertex' && tier === 3)
    sub = q.includes('where a is a constant') ? 'recover-leading-coefficient' : 'half-integer-vertex';
  else if (templateId === 'adv-quadratic-roots' && tier === 1)
    sub = q.includes(')(') ? 'factored-form' : q.includes('Which of the following') ? 'check-solution' : 'standard-form';
  else if (templateId === 'adv-quadratic-roots' && tier === 2)
    sub = q.includes('1/p + 1/q') ? 'vieta-reciprocal-sum'
      : q.includes('sum of the solutions') ? 'vieta-sum' : 'vieta-product';
  else if (templateId === 'adv-quadratic-roots' && tier === 3)
    sub = q.includes('p^2 + q^2') ? 'sum-of-squares'
      : q.includes('other solution') ? 'other-root-vieta' : 'discriminant-condition';
  else if (templateId === 'adv-exponential' && tier === 1)
    sub = q.includes('How many cells') ? 'evaluate-doubling' : 'doubling-model';
  else if (templateId === 'adv-exponential' && tier === 2)
    sub = q.includes('half-life') ? 'half-life-backwards' : 'percent-decay-model';
  else if (templateId === 'adv-exponential' && tier === 3)
    sub = q.startsWith('Population A') ? 'two-models-meet' : 'matching-bases';
  else if (templateId === 'data-percent' && tier === 1)
    sub = q.includes("population of") ? 'percent-growth-amount' : 'discount-then-tax';
  else if (templateId === 'data-percent' && tier === 2)
    sub = q.includes('By what percent') ? 'percent-change' : 'reverse-percent';
  else if (templateId === 'data-percent' && tier === 3)
    sub = q.startsWith('Quantity B') ? 'percent-chain' : 'successive-changes-reversed';
  else if (templateId === 'data-mean' && tier === 3)
    sub = q.includes('second group') ? 'unknown-group-size' : 'added-value-moves-mean';
  else if (templateId === 'geo-circle-equation' && tier === 1)
    sub = q.includes('coordinates of the center') ? 'center-standard-form' : 'radius-complete-square';
  else if (templateId === 'geo-circle-equation' && tier === 2)
    sub = q.includes('circumference') ? 'circumference' : 'center-half-integer';
  else if (templateId === 'geo-circle-equation' && tier === 3)
    sub = q.includes('lies on the circle') ? 'point-on-circle' : 'scaled-equation';
  else if (templateId === 'geo-right-triangle' && tier === 2)
    sub = q.includes('30°-60°-90°') ? 'special-triangle-30-60-90'
      : q.includes('sin(90°') ? 'complementary-sin'
      : q.includes('cos(90°') ? 'complementary-cos' : 'tan-ratio';
  else if (templateId === 'geo-right-triangle' && tier === 3)
    sub = q.includes('similar triangles') ? 'similar-area-ratio'
      : q.includes('cos B') ? 'trig-from-ratio-cos' : 'trig-from-ratio-tan';
  return `${templateId}:t${tier}:${sub}`;
}

function generate(templateId, seed, tier = 1) {
  const t = templates.find(t => t.id === templateId);
  if (!t) throw new Error('unknown template ' + templateId);
  if (![1, 2, 3].includes(tier)) throw new Error('unknown tier ' + tier);
  const rng = mulberry32(seed);
  const variant = tier === 1 ? null : tierVariants[templateId][tier];
  const q = variant ? variant.generate(rng) : t.generate(rng);
  return {
    id: `${t.id}-t${tier}-${seed}`,
    template_id: t.id,
    domain: t.domain,
    skill: t.skill,
    tier,
    difficulty: tier,
    variant_label: variant ? variant.label : 'core template',
    variant_key: variantKey(t.id, tier, q.question),
    type: 'multiple-choice',
    best_strategy: t.best_strategy,
    alt_strategy: t.alt_strategy,
    alt_note: t.alt_note,
    time_budget_sec: t.time_budget_sec,
    verified: false,
    ...(variant ? {
      best_strategy: variant.best_strategy,
      alt_strategy: variant.alt_strategy,
      alt_note: variant.alt_note,
      time_budget_sec: variant.time_budget_sec,
    } : {}),
    ...q, // a variant may override strategy tags for a sub-variant
  };
}

// Rotate choices so correct answers spread evenly across A-D in a session.
function balanceAnswers(questions) {
  return questions.map((q, i) => {
    const target = i % 4;
    const shift = (target - q.answer + 4) % 4;
    if (!shift) return q;
    const rot = arr => arr.map((_, j) => arr[(j - shift + 4) % 4]);
    return { ...q, choices: rot(q.choices), distractor_mistakes: rot(q.distractor_mistakes), answer: target };
  });
}

/* Browser: these are globals. Node (tests): exported. */
if (typeof module !== 'undefined') module.exports = { templates, tierVariants, generate, mulberry32, shuffle, balanceAnswers };
