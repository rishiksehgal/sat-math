// Invariant tests: every template x tiers 1-3 x 3000 seeds each (90,000 questions).
// Checks: 4 unique choices, exactly one correct, answer in range, named-mistake
// distractors, valid distinct fastest/alternative strategies, positive budget,
// tier recorded, and clean formatting (no 1x/-1x, "+ -", "+ 0", double spaces,
// NaN/undefined/Infinity) in question, choices, explanation, hints, Desmos exprs.
const { templates, generate } = require('../js/templates');

const MISTAKES = new Set(['sign-error', 'forgot-step', 'setup-error', 'swapped-variables',
  'misread', 'concept-gap', 'arithmetic-slip']);
const STRATEGIES = new Set(['desmos', 'algebra', 'plug-in', 'pattern', 'mental-math']);
const SEEDS = 3000;
let failures = 0;
const tally = {};
const failSamples = [];

for (const t of templates) {
  for (const tier of [1, 2, 3]) {
    const seenQuestions = new Set();
    for (let seed = 1; seed <= SEEDS; seed++) {
      const q = generate(t.id, seed * 7919 + tier * 104729, tier);
      const problems = [];
      if (q.choices.length !== 4) problems.push('choices != 4');
      if (new Set(q.choices).size !== 4) problems.push('duplicate choices: ' + q.choices.join(','));
      if (q.answer < 0 || q.answer > 3) problems.push('answer out of range');
      if (q.distractor_mistakes.filter(m => m === null).length !== 1) problems.push('not exactly one correct');
      if (q.distractor_mistakes[q.answer] !== null) problems.push('answer index mismatch');
      for (const m of q.distractor_mistakes) {
        if (m !== null && !MISTAKES.has(m)) problems.push('unknown mistake ' + m);
      }
      if (q.tier !== tier || q.difficulty !== tier) problems.push('tier not recorded');
      if (!STRATEGIES.has(q.best_strategy)) problems.push('bad best_strategy ' + q.best_strategy);
      if (!STRATEGIES.has(q.alt_strategy)) problems.push('bad alt_strategy ' + q.alt_strategy);
      if (q.best_strategy === q.alt_strategy) problems.push('fastest == alternative strategy');
      if (!q.strategy_note || !q.alt_note) problems.push('missing strategy notes');
      if (!(q.time_budget_sec >= 30 && q.time_budget_sec <= 180)) problems.push('budget out of range');
      if (!q.explanation || !Array.isArray(q.hints) || q.hints.length !== 3) problems.push('missing explanation/hints');
      if (!Array.isArray(q.desmos_expressions)) problems.push('desmos_expressions not array');
      const text = [q.question, q.explanation, ...q.hints, ...q.choices,
        ...(q.desmos_expressions || []), q.strategy_note, q.alt_note].join(' | ');
      if (/NaN|undefined|Infinity/.test(text)) problems.push('bad value in text');
      if (/(^|[\s=(+\-])1[xytab](?![0-9])/.test(text)) problems.push('1x-style coefficient');
      if (/\+ -/.test(text) || /\+ 0(?=\s*(=|\?|\||$))/.test(text)) problems.push('"+ -" or zero term');
      if (/  /.test(q.question)) problems.push('double space in question');
      if (!q.question.trim().endsWith('?')) problems.push('question does not end with ?');
      // Rishik's tier-3 verification flags (Dec 25, 2026) — regression checks.
      if (!q.variant_key || !q.variant_key.startsWith(t.id + ':t' + tier + ':')) problems.push('missing variant_key');
      if (t.id === 'alg-linear-function' && tier === 3 && q.question.startsWith('Plan A')) problems.push('break-even still in tier 3');
      if (t.id === 'geo-right-triangle' && tier === 3 && q.question.includes('30°-60°-90°')) problems.push('30-60-90 still in tier 3');
      if (q.variant_key.endsWith(':two-models-meet') && q.best_strategy !== 'algebra') problems.push('two-models-meet not algebra-first');
      if (q.question.startsWith('Quantity B') && q.choices.some(c => c.includes('.00'))) problems.push('non-money percent answer has .00');
      if (/(^|[^\d(])-\d+\^2/.test(q.explanation)) problems.push('negative base squared without parentheses');
      if (/(\d+\/\d+) = \1(?![\d/])/.test(q.explanation)) problems.push('explanation repeats a fraction equality');
      if (q.choices.some(c => !c.trim())) problems.push('empty choice');
      seenQuestions.add(q.question);
      if (problems.length) {
        failures++;
        problems.forEach(pr => { tally[pr.split(':')[0]] = (tally[pr.split(':')[0]] || 0) + 1; });
        if (failSamples.length < 10) failSamples.push(`FAIL ${q.id} ${problems.join('; ')} | ${q.question} | ${q.choices.join(', ')}`);
      }
    }
    console.log(`${t.id} tier ${tier}: ${SEEDS} seeds, ${seenQuestions.size} distinct questions`);
    if (seenQuestions.size < 40) {
      failures++;
      failSamples.push(`FAIL ${t.id} tier ${tier}: only ${seenQuestions.size} distinct questions (degenerate parameter space)`);
    }
  }
}
console.log('failure categories:', JSON.stringify(tally));
// Demoted variants must actually appear at tier 2 (not just vanish).
for (const [id, needle] of [['alg-linear-function', 'Plan A'], ['geo-right-triangle', '30°-60°-90°']]) {
  let found = 0;
  for (let seed = 1; seed <= 300; seed++) {
    if (generate(id, seed * 104729, 2).question.includes(needle)) found++;
  }
  console.log(`${id} tier 2 demoted variant present in ${found}/300 samples`);
  if (!found) { failures++; failSamples.push(`FAIL ${id} tier 2: demoted variant never appears`); }
}
failSamples.forEach(s => console.log(s));
console.log(failures === 0
  ? `ALL PASS: 10 templates x 3 tiers x ${SEEDS} seeds = ${10 * 3 * SEEDS} questions`
  : failures + ' FAILURES');
process.exit(failures ? 1 : 0);
