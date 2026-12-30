/* Diagnostic: 20 adaptive questions from js/templates.js, then a diagnosis. */
(function(){
  'use strict';

  /* ---------- session construction ----------
     Fixed template mix (Algebra 7, Advanced Math 7, Data 3, Geometry 3)
     so sessions are comparable across students; numbers vary by seed. */
  var PLAN = [
    'alg-linear-eq','alg-linear-eq','alg-linear-eq',
    'alg-systems-word','alg-systems-word',
    'alg-linear-function','alg-linear-function',
    'adv-quadratic-vertex','adv-quadratic-vertex',
    'adv-quadratic-roots','adv-quadratic-roots','adv-quadratic-roots',
    'adv-exponential','adv-exponential',
    'data-percent','data-percent','data-mean',
    'geo-circle-equation','geo-circle-equation','geo-right-triangle'
  ];
  var DOMAIN_NAMES = {
    'algebra':'Algebra',
    'advanced-math':'Advanced Math',
    'problem-solving-data':'Problem-Solving & Data',
    'geometry-trig':'Geometry & Trig'
  };
  var BANK_IDS = {'algebra':'alg','advanced-math':'adv','problem-solving-data':'data','geometry-trig':'geo'};   // the same domains in js/bank/core.js
  var SKILL_NAMES = {
    'linear-equations':'Linear equations','systems-of-equations':'Systems of equations',
    'linear-functions':'Linear functions','quadratics':'Quadratics','exponentials':'Exponentials',
    'percentages':'Percentages','statistics':'Statistics','circles':'Circles','triangles-trig':'Right triangles'
  };
  var STRATEGY_NAMES = {'desmos':'Desmos','algebra':'Algebra','plug-in':'Plug-in','pattern':'Pattern recognition','mental-math':'Mental math'};
  var MISTAKES = {
    'sign-error':['Sign error','The number is right, but the sign is flipped.'],
    'forgot-step':['Stopped a step early','This is a value from the middle of the work.'],
    'setup-error':['Setup error','The equation was set up incorrectly.'],
    'swapped-variables':['Swapped variables','This is the other quantity in the problem.'],
    'misread':['Misread','This answers a slightly different question.'],
    'concept-gap':['Concept gap','This comes from using the wrong rule.'],
    'arithmetic-slip':['Arithmetic slip','A calculation along the way went wrong.']
  };

  var session = null;   // {seed, startedAt, questions[], answers[]}
  var idx = 0, chosen = null, method = null;
  var qBaseMs = 0, qStamp = 0, paused = false, timerId = null;
  var reviewFilter = 'all';

  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s).replace(/[&<>"']/g, function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  /* Light math pretty-printing over the templates' plain-text notation. */
  function math(s){
    return esc(s)
      .replace(/sqrt\(([^)]+)\)/g, '√($1)')
      .replace(/\^\(([^)]+)\)/g, '<sup>($1)</sup>')
      .replace(/\^2/g, '²');
  }
  function fmtTime(sec){
    sec = Math.max(0, Math.round(sec));
    return Math.floor(sec/60) + ':' + String(sec%60).padStart(2,'0');
  }
  function toast(msg){
    var t = $('toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(t._h); t._h = setTimeout(function(){ t.classList.remove('show'); }, 1800);
  }
  function copyText(text, doneMsg){
    function fallback(){
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position='fixed'; ta.style.opacity='0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); toast(doneMsg); }
      catch(e){ toast('Copy failed — select and copy manually'); }
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function(){ toast(doneMsg); }, fallback);
    } else fallback();
  }

  /* Adaptive session: fixed template mix (7/7/3/3) shuffled once; each
     question is generated when reached, at its domain's current tier.
     Domains start at tier 2, step up to tier 3 on a correct answer within
     budget, and step down to tier 1 on a miss (correct but slow: no change). */
  function buildSession(){
    var seed = (Date.now() % 2147483647) ^ Math.floor(Math.random()*2147483647);
    seed = Math.abs(seed) || 1;
    var rng = mulberry32(seed);
    var plan = PLAN.slice();
    for (var attempt = 0; attempt < 200; attempt++) {
      var cand = shuffle(rng, PLAN);
      var ok = cand[0] !== 'geo-circle-equation';
      for (var j = 1; j < cand.length && ok; j++) {
        if (cand[j] === cand[j-1]) ok = false;
      }
      plan = cand;
      if (ok) break;
    }
    return {
      seed: seed, startedAt: new Date().toISOString(),
      plan: plan, questions: [], answers: [],
      /* Each letter is right 5 times, in random order (never A, B, C, D, A...). */
      positions: shuffle(rng, plan.map(function(_, k){ return k % 4; })),
      tierByDomain: {'algebra':2, 'advanced-math':2, 'problem-solving-data':2, 'geometry-trig':2}
    };
  }
  function ensureQuestion(i){
    if (session.questions[i]) return session.questions[i];
    var templateId = session.plan[i];
    var tmpl = templates.find(function(t){ return t.id === templateId; });
    var tier = session.tierByDomain[tmpl.domain];
    var seen = {}, usedVariants = {}, usedAnswers = {};
    session.questions.forEach(function(q){
      if (!q) return;
      seen[q.question] = true;
      if (q.template_id === templateId) {
        usedVariants[q.variant_key] = true;
        usedAnswers[q.choices[q.answer]] = true;
      }
    });
    /* No sub-variant repeats within a session (near-copy flag): every
       template/tier that can repeat in the 20-question plan has at least
       as many branches as plan slots, so searching seeds for an unused
       variant_key with a fresh question always succeeds in practice.
       Prefer a fresh correct value too. */
    var q = null, fallback = null;
    for (var tries = 0; tries < 200 && !q; tries++) {
      var cand = generate(templateId, session.seed + i*104729 + tries*7919, tier);
      if (seen[cand.question]) continue;
      if (!fallback) fallback = cand;
      if (usedVariants[cand.variant_key]) continue;
      if (usedAnswers[cand.choices[cand.answer]] && tries < 40) continue;
      q = cand;
    }
    if (!q) q = fallback || generate(templateId, session.seed + i*104729, tier);
    /* Rotate choices so correct answers spread evenly across A-D. */
    var target = session.positions[i];
    var shift = (target - q.answer + 4) % 4;
    if (shift) {
      var rot = function(arr){ return arr.map(function(_, j){ return arr[(j - shift + 4) % 4]; }); };
      q = Object.assign({}, q, {choices: rot(q.choices),
        distractor_mistakes: rot(q.distractor_mistakes), answer: target});
    }
    session.questions[i] = q;
    return q;
  }

  /* ---------- quiz flow ---------- */
  function show(screenId){
    ['screen-start','screen-quiz','screen-results'].forEach(function(id){
      $(id).classList.toggle('hidden', id !== screenId);
    });
    window.scrollTo(0,0);
  }
  function elapsedMs(){
    return qBaseMs + (paused ? 0 : performance.now() - qStamp);
  }
  function totalElapsedSec(){
    var done = session.answers.reduce(function(s,a){ return s + a.time_sec; }, 0);
    return done + elapsedMs()/1000;
  }
  function tick(){
    if (!session || paused) return;
    var q = ensureQuestion(idx);
    var sec = elapsedMs()/1000;
    var t = $('q-timer');
    t.textContent = fmtTime(sec);
    $('calc-timer').textContent = fmtTime(sec);
    $('calc-timer').classList.toggle('over', sec > q.time_budget_sec);
    t.classList.toggle('over', sec > q.time_budget_sec);
    $('q-budget').textContent = sec > q.time_budget_sec
      ? 'Past ' + fmtTime(q.time_budget_sec)
      : 'Aim for ' + fmtTime(q.time_budget_sec);
    $('q-total-time').textContent = 'Total ' + fmtTime(totalElapsedSec());
  }
  function renderQuestion(){
    var q = ensureQuestion(idx);
    chosen = null; method = null; paused = false;
    qBaseMs = 0; qStamp = performance.now();
    $('q-counter').textContent = 'Question ' + (idx+1) + ' of 20';
    $('calc-q-counter').textContent = 'Question ' + (idx+1) + ' of 20';
    $('progress-bar').setAttribute('aria-valuenow', String(idx));
    $('progress-fill').style.width = (idx/20*100) + '%';
    $('q-text').innerHTML = math(q.question);
    /* Same question in the calculator header, so it stays readable
       while the (now large) calculator panel covers most of the page. */
    $('calc-question').innerHTML = math(q.question);
    var box = $('q-choices'); box.innerHTML = '';
    q.choices.forEach(function(choice, i){
      var b = document.createElement('button');
      b.className = 'choice'; b.setAttribute('aria-pressed','false');
      b.innerHTML = '<span class="letter">' + 'ABCD'[i] + '</span><span>' + math(choice) + '</span>';
      b.addEventListener('click', function(){ selectChoice(i); });
      box.appendChild(b);
    });
    Array.prototype.forEach.call(document.querySelectorAll('#q-methods .method'), function(b){
      b.setAttribute('aria-pressed','false');
    });
    $('btn-next').textContent = idx === 19 ? 'Finish' : 'Next';
    updateNext();
    window.scrollTo(0,0);
    tick();
  }
  function selectChoice(i){
    chosen = i;
    Array.prototype.forEach.call($('q-choices').children, function(b, j){
      b.setAttribute('aria-pressed', j === i ? 'true' : 'false');
    });
    updateNext();
  }
  function selectMethod(m){
    method = m;
    Array.prototype.forEach.call(document.querySelectorAll('#q-methods .method'), function(b){
      b.setAttribute('aria-pressed', b.dataset.method === m ? 'true' : 'false');
    });
    updateNext();
  }
  function updateNext(){
    var ready = chosen !== null && method !== null;
    $('btn-next').disabled = !ready;
    $('next-hint').textContent = ready ? 'You can\u2019t come back to this question.'
      : chosen !== null ? 'Pick how you solved it.' : method !== null ? 'Pick an answer.' : 'Pick an answer and how you solved it.';
  }
  function nextQuestion(){
    if (chosen === null || method === null || paused) return;
    var q = session.questions[idx];
    session.answers.push({
      question_index: idx,
      template_id: q.template_id,
      domain: q.domain,
      skill: q.skill,
      difficulty: q.difficulty,
      tier: q.tier,
      variant_label: q.variant_label,
      variant_key: q.variant_key,
      question: q.question,
      choices: q.choices,
      correct_index: q.answer,
      correct_value: q.choices[q.answer],
      chosen_index: chosen,
      chosen_value: q.choices[chosen],
      correct: chosen === q.answer,
      distractor_mistake: chosen === q.answer ? null : (q.distractor_mistakes[chosen] || 'arithmetic-slip'),
      method: method,
      time_sec: Math.round(elapsedMs()/100) / 10,
      time_budget_sec: q.time_budget_sec,
      best_strategy: q.best_strategy,
      alt_strategy: q.alt_strategy
    });
    var elapsedSec = session.answers[session.answers.length - 1].time_sec;
    if (chosen === q.answer && elapsedSec <= q.time_budget_sec) {
      session.tierByDomain[q.domain] = Math.min(3, session.tierByDomain[q.domain] + 1);
    } else if (chosen !== q.answer) {
      session.tierByDomain[q.domain] = Math.max(1, session.tierByDomain[q.domain] - 1);
    }
    idx++;
    if (idx >= 20) { finish(); } else { renderQuestion(); }
  }
  function startDiagnostic(){
    Calculator.clear();
    Calculator.setOpen(false);
    Calculator.preload(); // preload now so the panel (or its fallback) is ready when opened
    session = buildSession();
    idx = 0;
    show('screen-quiz');
    renderQuestion();
    clearInterval(timerId);
    timerId = setInterval(tick, 250);
  }

  /* ---------- results ---------- */
  function finish(){
    Calculator.setOpen(false);
    clearInterval(timerId);
    session.finishedAt = new Date().toISOString();
    session.diagnosis = buildDiagnosis(session.answers);
    var focus = mostMissed(), diag = { date: UI.iso(new Date()), correct: rightCount(), total: session.answers.length };
    if (focus) diag.focus = { id: BANK_IDS[focus.domain], missed: focus.missed_questions.length, total: focus.sample_size };
    /* diagLast keeps the whole session, so the results are still here after practicing. */
    Store.set({ diag: diag, diagLast: session });
    showResults();
    if (focus) UI.ask('Practice ' + focus.name + ' next?', 'You missed ' + focus.missed_questions.length + ' of ' + focus.sample_size + ' questions there.', 'Start practicing', 'See my results', function(){ location.href = bankLink(focus.domain); });
  }
  function rightCount(){ return session.answers.filter(function(x){ return x.correct; }).length; }
  function bankLink(domain){ return 'bank.html?domain=' + BANK_IDS[domain]; }
  /* The domain with the most misses. A tie goes to the one with the larger share
     missed. null when every answer was right. */
  function mostMissed(){
    return session.diagnosis.domains.filter(function(d){ return d.missed_questions.length; }).sort(function(p, q){
      return q.missed_questions.length - p.missed_questions.length || p.correct/p.sample_size - q.correct/q.sample_size;
    })[0] || null;
  }
  function showResults(){
    reviewFilter = rightCount() < session.answers.length ? 'missed' : 'all';
    renderResults();
    show('screen-results');
  }
  /* ---------- Step 3 diagnosis ----------
     Mistake taxonomy (spec v4): concept gap, setup error, slip, misread,
     wrong strategy, time pressure. Inferred deterministically from the
     distractor chosen, the method tag, and time vs budget — no runtime AI.
     Every inference carries its basis so the student can disagree with it.
     Validity rules: no skill/domain labeled weak or strong on fewer than
     4 questions; ranking is by question-points lost in this session, never
     a predicted SAT score. */
  var TAXONOMY = [
    ['concept-gap', 'Concept gap', 'The rule or formula needs a review.',
      'Relearn the rule with worked examples first, then drill it at tier 2 before tier 3. Guessing here means the setup never appeared — study what the question type is asking for.'],
    ['setup-error', 'Setup error', 'The equation was wrong, or solved for the wrong quantity.',
      'Write what each variable stands for and underline the quantity asked for before solving. Setup first, computation second.'],
    ['slip', 'Small slip', 'A sign, step or calculation went wrong.',
      'Add a 10-second check: estimate the size and sign of the answer before choosing, and re-read the final step. These are the cheapest points to recover.'],
    ['misread', 'Misread', 'Answered something other than what was asked.',
      'Circle the exact quantity asked for (larger/smaller, x-intercept vs y-intercept, time vs value) before touching the choices.'],
    ['wrong-strategy', 'Slow method', 'A faster method was available.',
      'Practice the decision, not just the math: for each question type, name the fastest method (Desmos, algebra, pattern, plug-in) before starting. The review shows the fastest path per question.'],
    ['time-pressure', 'Ran out of time', 'The question took much longer than it should.',
      'Enforce a budget rule: at about 1.5x the suggested budget with no clear path, guess, tag it, and move on. Protect the questions you can actually finish.']
  ];
  var DISTRACTOR_TO_CATEGORY = {
    'concept-gap':'concept-gap', 'setup-error':'setup-error',
    'swapped-variables':'setup-error', 'sign-error':'slip',
    'forgot-step':'slip', 'arithmetic-slip':'slip', 'misread':'misread'
  };
  function methodStrategyKey(m){
    return {'Desmos':'desmos','Algebra':'algebra','Plug-in':'plug-in','Pattern':'pattern'}[m] || null;
  }
  function qRefs(indices){
    return indices.map(function(i){ return 'Q' + (i+1); }).join(', ');
  }
  function diagnoseAnswer(x){
    var ratio = x.time_budget_sec ? x.time_sec / x.time_budget_sec : 1;
    var mk = methodStrategyKey(x.method);
    var slowMethod = !!mk && mk !== x.best_strategy && mk !== x.alt_strategy;
    var flags = [];
    if (x.method === 'Guessed') flags.push('guessed');
    if (ratio > 1) flags.push('over-budget');
    if (slowMethod && (!x.correct || ratio > 1)) flags.push('wrong-strategy');
    if (!x.correct && ratio >= 1.5) flags.push('time-pressure');
    var basis = [
      'method: ' + x.method + ' (fastest: ' + (STRATEGY_NAMES[x.best_strategy] || x.best_strategy) +
        (x.alt_strategy ? ', alternative: ' + (STRATEGY_NAMES[x.alt_strategy] || x.alt_strategy) : '') + ')',
      'time: ' + fmtTime(x.time_sec) + ' vs ' + fmtTime(x.time_budget_sec) + ' budget (' + ratio.toFixed(2) + 'x)'
    ];
    if (!x.correct) {
      basis.unshift('distractor chosen: ' + (MISTAKES[x.distractor_mistake] || [x.distractor_mistake])[0].toLowerCase());
    }
    var primary = null, rule = '';
    if (!x.correct) {
      var fromDistractor = DISTRACTOR_TO_CATEGORY[x.distractor_mistake] || 'slip';
      if (x.method === 'Guessed' && ratio > 1) {
        primary = 'time-pressure';
        rule = 'Guessed after going over budget, so time pressure is primary.';
      } else if (x.method === 'Guessed') {
        primary = 'concept-gap';
        rule = 'Guessed within budget with no method, so concept gap is primary (low confidence).';
      } else if (ratio >= 1.75 && fromDistractor === 'slip') {
        primary = 'time-pressure';
        rule = 'Slip-type distractor after at least 1.75x the budget, so time pressure is primary.';
      } else if (slowMethod && ratio > 1.25 && fromDistractor !== 'concept-gap') {
        primary = 'wrong-strategy';
        rule = 'Slow-path method and over budget, so wrong strategy is primary.';
      } else {
        primary = fromDistractor;
        rule = 'Primary category follows the distractor chosen.';
      }
    }
    return {
      question_index: x.question_index, correct: x.correct,
      primary_category: primary, flags: flags, rule: rule, basis: basis,
      time_ratio: Math.round(ratio * 100) / 100, slow_method: slowMethod
    };
  }
  function buildDiagnosis(a){
    var perAnswer = a.map(diagnoseAnswer);
    var misses = a.filter(function(x){ return !x.correct; });
    var categories = TAXONOMY.map(function(t){
      var qs = perAnswer.filter(function(d){ return d.primary_category === t[0]; })
        .map(function(d){ return d.question_index; });
      return { key: t[0], label: t[1], description: t[2], action: t[3],
        count: qs.length, questions: qs,
        share_of_misses: misses.length ? Math.round(qs.length / misses.length * 100) : 0 };
    });
    var order = ['algebra','advanced-math','problem-solving-data','geometry-trig'];
    var domains = order.map(function(d){
      var rows = a.filter(function(x){ return x.domain === d; });
      var c = rows.filter(function(x){ return x.correct; }).length;
      var pct = rows.length ? c / rows.length : 0;
      var label = null;
      if (rows.length >= 4) {
        label = pct >= 0.85 ? 'Relative strength in this session'
          : pct <= 0.5 ? 'Priority area in this session' : 'Mixed in this session';
      }
      return {
        domain: d, name: DOMAIN_NAMES[d], sample_size: rows.length, correct: c,
        percent: Math.round(pct * 100),
        avg_time_sec: Math.round(rows.reduce(function(s,x){ return s + x.time_sec; }, 0) / rows.length * 10) / 10,
        tier_reached: Math.max.apply(null, rows.map(function(x){ return x.tier; })),
        final_tier: session.tierByDomain[d],
        tier_path: rows.map(function(x){ return x.tier; }),
        label: label,
        missed_questions: rows.filter(function(x){ return !x.correct; })
          .map(function(x){ return x.question_index; })
      };
    });
    var flagCounts = {
      wrong_strategy_on_misses: perAnswer.filter(function(d){ return !d.correct && d.flags.indexOf('wrong-strategy') >= 0; }).length,
      wrong_strategy_on_correct: perAnswer.filter(function(d){ return d.correct && d.flags.indexOf('wrong-strategy') >= 0; }).length,
      over_budget: perAnswer.filter(function(d){ return d.flags.indexOf('over-budget') >= 0; }).length,
      guessed: a.filter(function(x){ return x.method === 'Guessed'; }).length,
      guessed_correct: a.filter(function(x){ return x.method === 'Guessed' && x.correct; }).length
    };

    /* "Fix these 3 first" candidates, ranked by question-points lost.
       Category, skill, and domain candidates compete; greedy selection
       discounts questions already covered by a higher-ranked fix so the
       same miss is never counted twice. Skills/domains sampled fewer
       than 4 times are evidence, never a weak/strong label. */
    var candidates = [];
    categories.forEach(function(cat){
      if (!cat.count) return;
      candidates.push({ kind: 'mistake-type', priority: 0, title: cat.label,
        questions: cat.questions, score: cat.count,
        evidence: cat.count + ' of ' + misses.length + ' misses classified as ' +
          cat.label.toLowerCase() + ' (' + qRefs(cat.questions) + ').',
        action: cat.action });
    });
    var skills = {};
    misses.forEach(function(x){ (skills[x.skill] = skills[x.skill] || []).push(x); });
    Object.keys(skills).forEach(function(skill){
      var rows = skills[skill];
      if (rows.length < 2) return;
      var sampled = a.filter(function(x){ return x.skill === skill; }).length;
      var maxMissTier = Math.max.apply(null, rows.map(function(x){ return x.tier; }));
      candidates.push({ kind: 'skill', priority: 1,
        title: (SKILL_NAMES[skill] || skill) + ' questions',
        questions: rows.map(function(x){ return x.question_index; }),
        score: rows.length,
        evidence: rows.length + ' misses in ' + (SKILL_NAMES[skill] || skill) +
          ' out of ' + sampled + ' sampled (' +
          qRefs(rows.map(function(x){ return x.question_index; })) + ')' +
          (sampled < 4 ? ' — too few sampled to label the skill weak; this is miss evidence, not a verdict.' : '.'),
        action: 'Run a focused ' + (SKILL_NAMES[skill] || skill).toLowerCase() +
          ' set starting at tier ' + Math.max(1, maxMissTier - 1) +
          ', reviewing the fastest strategy after each miss, then step up.' });
    });
    domains.forEach(function(d){
      if (d.sample_size < 4 || d.missed_questions.length < 2) return;
      candidates.push({ kind: 'domain', priority: 2, title: d.name + ' domain',
        questions: d.missed_questions, score: d.missed_questions.length,
        evidence: d.missed_questions.length + ' misses in ' + d.name + ' (' +
          d.correct + '/' + d.sample_size + ' correct, tier ' + d.tier_reached +
          ' reached; ' + qRefs(d.missed_questions) + ').',
        action: 'Targeted ' + d.name + ' practice at tier ' + Math.max(1, d.tier_reached - 1) +
          ' moving to tier ' + d.tier_reached + ', weighted to the skills missed above.' });
    });
    var riskyCorrect = a.filter(function(x){
      var d = perAnswer[x.question_index];
      return x.correct && (x.method === 'Guessed' || d.time_ratio > 1.5);
    });
    if (riskyCorrect.length) {
      var atRisk = riskyCorrect.reduce(function(s,x){
        return s + (x.method === 'Guessed' ? 0.5 : 0.25);
      }, 0);
      candidates.push({ kind: 'pacing', priority: 3,
        title: 'Pacing / unstable points',
        questions: riskyCorrect.map(function(x){ return x.question_index; }),
        score: Math.round(atRisk * 100) / 100,
        evidence: riskyCorrect.length + ' correct answer' + (riskyCorrect.length === 1 ? '' : 's') +
          ' at risk (' + qRefs(riskyCorrect.map(function(x){ return x.question_index; })) +
          '): guessed correctly or over 1.5x budget. Counted as ' +
          (Math.round(atRisk * 100) / 100) + ' question-points at risk, not lost.',
        action: 'Rework those questions untimed to confirm the method, then redo a fresh variant inside the budget. A guessed-correct point is not yet a reliable point.' });
    }
    candidates.sort(function(p, q){ return q.score - p.score || p.priority - q.priority; });
    var covered = {}, fixes = [];
    candidates.forEach(function(cand){
      if (fixes.length >= 3) return;
      var unique = cand.kind === 'pacing' ? cand.questions
        : cand.questions.filter(function(i){ return !covered[i]; });
      var points = cand.kind === 'pacing' ? cand.score : unique.length;
      if (points < (cand.kind === 'pacing' ? 0.5 : 1)) return;
      unique.forEach(function(i){ covered[i] = true; });
      fixes.push({ rank: fixes.length + 1, kind: cand.kind, title: cand.title,
        points_lost: points, questions: unique,
        covered_elsewhere: cand.kind === 'pacing' ? 0 : cand.questions.length - unique.length,
        evidence: cand.evidence, action: cand.action });
    });
    /* Fill remaining slots with watch items, never invented weaknesses. */
    var tier3Count = a.filter(function(x){ return x.tier === 3; }).length;
    var watch = [];
    if (flagCounts.over_budget >= 3) watch.push({
      title: 'Watch: pacing across the session',
      evidence: flagCounts.over_budget + ' of 20 questions ran over their suggested budget.',
      action: 'Practice with the budget visible and a guess-and-move rule at about 1.5x budget.' });
    if (tier3Count < 5) watch.push({
      title: 'Watch: tier-3 exposure',
      evidence: 'Only ' + tier3Count + ' of 20 questions were at tier 3, so the hardest band is barely sampled.',
      action: 'Build accuracy within budget at tier 2 first; tier 3 is where the remaining leaks will show.' });
    if (flagCounts.wrong_strategy_on_correct >= 2) watch.push({
      title: 'Watch: slow-path methods on correct answers',
      evidence: flagCounts.wrong_strategy_on_correct + ' correct answers used neither the fastest method nor the named alternative and ran over budget.',
      action: 'Review the fastest-strategy notes for those questions; the points are safe, the time is not.' });
    if (tier3Count >= 5) watch.push({
      title: 'Protect: tier-3 accuracy within budget',
      evidence: tier3Count + ' of 20 questions were at tier 3, the hardest band.',
      action: 'Keep tier-3 sets timed; the next leak at this level is usually pacing or a slow-path method, not knowledge.' });
    watch.push({
      title: 'Protect: method choice',
      evidence: 'Method tags this session: ' + ['Desmos','Algebra','Plug-in','Pattern','Guessed'].map(function(m){
        return m + ' ' + a.filter(function(x){ return x.method === m; }).length;
      }).join(', ') + '.',
      action: 'Before each practice question, name the fastest method out loud; compare with the review note afterward.' });
    watch.push({
      title: 'Watch: confirm this diagnosis',
      evidence: 'Based on 20 questions with sample sizes shown; small domains are counts, not verdicts.',
      action: 'Check the review below: if an inference disagrees with how a question actually felt, trust the felt version and note it — that disagreement is calibration data.' });
    watch.forEach(function(w){
      if (fixes.length >= 3) return;
      fixes.push({ rank: fixes.length + 1, kind: 'watch', title: w.title,
        points_lost: 0, questions: [], evidence: w.evidence, action: w.action });
    });

    return {
      per_answer: perAnswer, categories: categories, domains: domains,
      flags: flagCounts, fix_first: fixes,
      misses: misses.length,
      inference_rules: [
        'Distractor mapping: concept-gap -> concept gap; setup-error/swapped-variables -> setup error; sign-error/forgot-step/arithmetic-slip -> slip; misread -> misread.',
        'Guessed over budget -> time pressure; guessed within budget -> concept gap (low confidence).',
        'Slip-type distractor at >=1.75x budget -> time pressure.',
        'Method neither fastest nor alternative, over 1.25x budget, non-concept distractor -> wrong strategy.',
        'Ranking: question-points lost in this session (miss = 1, guessed-correct = 0.5 at risk, correct over 1.5x budget = 0.25 at risk); overlaps counted once. No predicted SAT score.'
      ]
    };
  }
  function countRow(name, right, pct, extra){
    return '<div class="count-row"><div class="cr-top"><b>' + esc(name) + '</b><span class="cr-score">' + right + '</span></div>' +
      (pct === null ? '' : '<div class="bar"><i style="width:' + pct + '%"></i></div>') + (extra || '') + '</div>';
  }
  function renderResults(){
    var a = session.answers, diag = session.diagnosis;
    var totalTime = a.reduce(function(s,x){ return s + x.time_sec; }, 0);
    $('results-title').textContent = rightCount() + ' of ' + a.length + ' correct';
    $('results-sub').textContent = fmtTime(totalTime) + ' total, ' + fmtTime(totalTime / a.length) + ' per question';

    $('domain-results').innerHTML = diag.domains.map(function(d){
      return countRow(d.name, d.correct + ' of ' + d.sample_size, d.percent,
        d.missed_questions.length ? '<a href="' + bankLink(d.domain) + '">Practice ' + esc(d.name) + '</a>' : '');
    }).join('');

    $('section-mistakes').hidden = !diag.misses;
    $('diagnosis-breakdown').innerHTML = diag.categories.filter(function(c){ return c.count; })
      .sort(function(p, q){ return q.count - p.count; })
      .map(function(c){ return countRow(c.label, c.count, null, '<p>' + esc(c.description) + '</p>'); }).join('');

    $('method-results').innerHTML = '<table><thead><tr><th>Method</th><th class="num">Correct</th><th class="num">Average time</th></tr></thead><tbody>' +
      ['Desmos','Algebra','Plug-in','Pattern','Guessed'].map(function(m){
        var rows = a.filter(function(x){ return x.method === m; });
        return rows.length ? '<tr><td>' + m + '</td><td class="num">' + rows.filter(function(x){ return x.correct; }).length + ' of ' + rows.length + '</td><td class="num">' +
          fmtTime(rows.reduce(function(s,x){ return s + x.time_sec; }, 0) / rows.length) + '</td></tr>' : '';
      }).join('') + '</tbody></table>';

    $('filter-missed').hidden = !diag.misses;
    $('filter-missed').textContent = 'Missed (' + diag.misses + ')';
    renderReview();
  }
  function renderReview(){
    ['all','missed'].forEach(function(f){ $('filter-' + f).setAttribute('aria-pressed', String(reviewFilter === f)); });
    $('review-list').innerHTML = session.answers.filter(function(x){ return reviewFilter === 'all' || !x.correct; }).map(function(x){
      var q = session.questions[x.question_index], m = MISTAKES[x.distractor_mistake];
      var exprs = (q.desmos_expressions || []).map(function(e){
        return '<span class="expr"><code>' + esc(e) + '</code><button class="copy-btn" data-copy="' + esc(e) + '">Copy</button></span>';
      }).join('');
      return '<details class="review-item"><summary><b>' + (x.question_index+1) + '</b><span class="ri-skill">' + esc(SKILL_NAMES[x.skill] || x.skill) + '</span>' +
          '<span class="ri-time">' + fmtTime(x.time_sec) + '</span><span class="verdict ' + (x.correct ? 'ok' : 'miss') + '">' + (x.correct ? 'Correct' : 'Missed') + '</span></summary>' +
        '<p class="ri-q">' + math(x.question) + '</p>' +
        '<div class="ri-answers">' +
          (x.correct ? '' : '<div class="ri-answer wrong"><span>Your answer</span><b>' + 'ABCD'[x.chosen_index] + '. ' + math(x.chosen_value) + '</b>' + (m ? '<p>' + esc(m[0]) + '. ' + esc(m[1]) + '</p>' : '') + '</div>') +
          '<div class="ri-answer right"><span>Correct answer</span><b>' + 'ABCD'[x.correct_index] + '. ' + math(x.correct_value) + '</b></div>' +
        '</div>' +
        '<h3>How to solve it</h3><p>' + math(q.explanation) + '</p>' +
        '<h3>Fastest way: ' + esc(STRATEGY_NAMES[x.best_strategy] || x.best_strategy) + '</h3><p>' + math(q.strategy_note) + '</p>' +
        (exprs ? '<div class="desmos-exprs">' + exprs + '</div>' : '') +
      '</details>';
    }).join('');
    Array.prototype.forEach.call(document.querySelectorAll('[data-copy]'), function(b){
      b.addEventListener('click', function(){ copyText(b.dataset.copy, 'Copied'); });
    });
  }
  function sessionJSON(){
    var a = session.answers;
    return JSON.stringify({
      app: 'sat-math-diagnostic',
      version: 3,
      adaptive: {
        start_tier: 2,
        rule: 'per domain: correct within budget steps up (max tier 3), miss steps down (min tier 1), correct over budget stays',
        final_tier_by_domain: session.tierByDomain,
        tier_counts: [1,2,3].map(function(tier){
          return a.filter(function(x){ return x.tier === tier; }).length;
        })
      },
      seed: session.seed,
      started_at: session.startedAt,
      finished_at: session.finishedAt || null,
      total_questions: a.length,
      correct: a.filter(function(x){ return x.correct; }).length,
      total_time_sec: Math.round(a.reduce(function(s,x){ return s + x.time_sec; }, 0) * 10) / 10,
      diagnosis: session.diagnosis ? {
        note: 'Question-points lost inside this session only; no predicted SAT score. No skill/domain labeled on fewer than 4 questions.',
        misses: session.diagnosis.misses,
        fix_first: session.diagnosis.fix_first,
        mistake_type_breakdown: session.diagnosis.categories,
        domains: session.diagnosis.domains,
        flags: session.diagnosis.flags,
        inference_rules: session.diagnosis.inference_rules
      } : null,
      answers: a.map(function(x){
        var d = session.diagnosis ? session.diagnosis.per_answer[x.question_index] : null;
        return Object.assign({}, x, d ? {
          inferred_primary_category: d.primary_category,
          inference_flags: d.flags,
          inference_rule: d.rule,
          inference_basis: d.basis,
          time_ratio: d.time_ratio
        } : {});
      })
    }, null, 2);
  }


  $('btn-start').addEventListener('click', startDiagnostic);
  $('btn-next').addEventListener('click', nextQuestion);
  Array.prototype.forEach.call(document.querySelectorAll('#q-methods .method'), function(b){
    b.addEventListener('click', function(){ selectMethod(b.dataset.method); });
  });
  $('btn-pause').addEventListener('click', function(){
    if (paused) return;
    qBaseMs = elapsedMs(); paused = true;
    $('pause-overlay').classList.remove('hidden');
    $('btn-resume').focus();
  });
  $('btn-resume').addEventListener('click', function(){
    paused = false; qStamp = performance.now();
    $('pause-overlay').classList.add('hidden');
    tick();
  });
  $('filter-all').addEventListener('click', function(){ reviewFilter = 'all'; renderReview(); });
  $('filter-missed').addEventListener('click', function(){ reviewFilter = 'missed'; renderReview(); });
  $('btn-download-json').addEventListener('click', function(){
    var blob = new Blob([sessionJSON()], {type:'application/json'});
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = 'sat-math-diagnostic-' + session.seed + '.json';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function(){ URL.revokeObjectURL(url); }, 2000);
    toast('Downloaded');
  });
  $('btn-restart').addEventListener('click', startDiagnostic);
  var lastRun = Store.get().diagLast;
  if (lastRun && lastRun.diagnosis) {
    $('btn-last').hidden = false;
    $('btn-last').addEventListener('click', function(){ session = lastRun; showResults(); });
  }
  document.addEventListener('keydown', function(e){
    var t = e.target;
    if (t && (t.closest && t.closest('#calc-panel, #split-divider') ||
        /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || '') || t.isContentEditable)) return;
    if ($('screen-quiz').classList.contains('hidden') || paused) return;
    var k = e.key.toUpperCase();
    if (['A','B','C','D'].indexOf(k) >= 0) selectChoice('ABCD'.indexOf(k));
    else if (['1','2','3','4'].indexOf(k) >= 0) selectChoice(Number(k) - 1);
    else if (e.key === 'Enter' && !$('btn-next').disabled) nextQuestion();
  });
})();
