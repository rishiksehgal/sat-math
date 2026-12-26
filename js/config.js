/* Site settings. Everything you are likely to change lives here. */
window.SITE = {
  name: 'SAT Math',

  /* Desmos API key (Rishik's personal key). Free for personal / early-feedback
     use only: a public launch needs a paid plan or written OK from Desmos. */
  desmosKey: '0cb8c2e743b74be5ac945559e1f137ff',

  /* SAT dates, from satsuite.collegeboard.org/sat/dates-deadlines (checked
     Dec 25, 2026). `tentative` ones are listed there as anticipated. */
  satDates: [
    { date: '2027-03-06', register: '2027-02-19', late: '2027-02-23' },
    { date: '2027-05-01', register: '2027-04-16', late: '2027-04-20' },
    { date: '2027-06-05', register: '2027-05-21', late: '2027-05-25' },
    { date: '2027-08-28', tentative: true },
    { date: '2027-09-18', tentative: true },
    { date: '2027-10-02', tentative: true },
    { date: '2027-11-06', tentative: true },
    { date: '2027-12-04', tentative: true }
  ],
  defaultGoal: 750,

  /* Real digital SAT Math timing: 2 modules, 22 questions and 35 minutes each. */
  moduleQuestions: 22,
  moduleMinutes: 35,
  /* Module 1 correct answers needed to be sent to the harder Module 2. */
  hardModuleCutoff: 14
};
