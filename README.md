# SAT Math practice

A free site for the SAT Math section (scored 200 to 800), built by Rishik Sehgal.
No account and no server of our own: scores and answers are saved in the student's browser.

| Page | What it does |
| --- | --- |
| `index.html` | Home: the student's own scores, goal score, next SAT day, what to work on next |
| `tests.html` | 4 full practice tests: 2 modules, 22 questions and 35 minutes each. Module 2 adapts to Module 1. No two tests share a question type |
| `bank.html` | 645 questions, never listed: pick a difficulty and domain (or skill, progress, answer type) and start a shuffled set, continuous by default |
| `session.html` | The question screen for tests and bank sets: Desmos split screen, solutions, time spent on each question (bottom right) and, in tests, time left (top) |
| `diagnostic.html` | 20 adaptive questions. Afterwards it suggests question bank practice in the domain missed most (nothing if all 20 are right) |

## Try it

Open `index.html` in a browser. There is nothing to install or build.

## Where things are

```
css/                 base.css is shared; each page has its own file
js/config.js         Desmos key, SAT dates, test timing  <- edit settings here
js/store.js          what is saved in the browser: a cookie for the profile and scores,
                     localStorage for the same plus every answer
js/setup.js          the questions a first-time visitor answers (SAT day, goal, past scores)
js/ui.js             header, footer, math and date formatting
js/calculator.js     Desmos split screen, with a built-in calculator if Desmos can't load
js/templates.js      question engine for the diagnostic
js/bank/             question bank and practice tests
  core.js              skills, difficulty split, how questions are built and checked
  algebra.js advanced.js data.js geometry.js    the questions
  figures.js           graphs, tables and diagrams
  tests-extra.js       89 more question types, used only by the practice tests
  tests.js             builds the 4 practice tests and scores them
js/pages/            one script per page
test/                checks (need Node)
vendor/              KaTeX and fonts, so the site needs no CDN
```

## Rules we follow

- **Original questions only.** Never copy or closely paraphrase College Board
  questions, and never paste College Board questions into any AI. The question
  bank copies the *shape* of the College Board bank (its 19 skills, how many
  questions are easy, medium and hard, and about 1 in 4 typed answers), not its
  questions.
- **Budget:** under $200 total. Hosting is free (GitHub Pages / Netlify).
- **Desmos:** the key in `js/config.js` is a free trial key for personal and
  early-feedback use, and Desmos shows a "Trial Key" badge. A public launch needs
  a paid plan or a written exception. Without a working key the built-in
  calculator takes over.
- **Scores are estimates.** The real scoring formula is not public.

## Common edits

- **SAT dates:** `satDates` in `js/config.js`. Entries marked `tentative` are
  dates the College Board lists as anticipated. Check them at
  https://satsuite.collegeboard.org/sat/dates-deadlines
- **Add a question type:** copy a similar `Bank.add(...)` entry in `js/bank/`,
  then run the checks. One entry makes many versions of a question.
- **Diagnostic questions:** edit `js/templates.js`. There is no second copy to
  update any more.

## Checks

```
node test/test_bank.js
node test/test_tests.js
node test/test_templates.js
node test/test_store.js
```

## Hosting (GitHub Pages)

Live at https://rishiksehgal.github.io/sat-math/. Every push to `main` updates it
within a minute or two.

Before every push, run `node test/stamp.js`. It marks the css and js links with a new
version so returning visitors don't get old and new files mixed together.
