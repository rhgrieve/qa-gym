import type { LessonDef, Question } from '../../../engine/types';

const levels = ['Critical', 'Major', 'Minor', 'Trivial'];

const questions: Question[] = [
  {
    id: 'severity-q1',
    prompt: 'In an online shop, applying a coupon twice gives the discount twice, and it can be repeated until the order is free. Severity?',
    choices: levels,
    answer: 0,
    explain: 'Direct financial loss that anyone can trigger with no special access. That is Critical.',
  },
  {
    id: 'severity-q2',
    prompt: 'The order total displays as $57.5 instead of $57.50. The amount charged is correct. Severity?',
    choices: levels,
    answer: 2,
    explain: 'Wrong against the requirement and visible to every customer, but nobody is blocked or overcharged. Minor.',
  },
  {
    id: 'severity-q3',
    prompt: 'A signup form that must reject under-13s accepts age 12. Everything else works. Severity?',
    choices: levels,
    answer: 1,
    explain: 'A core rule with legal weight is broken, though only for one age and with no data loss. Major. Some teams would argue Critical on legal grounds; nobody should call it Minor.',
  },
  {
    id: 'severity-q4',
    prompt: 'Which statement about severity and priority is true?',
    choices: [
      'They are two names for the same thing.',
      'Priority is set by the tester and severity by the product owner.',
      'A low-severity bug can be high priority.',
      'High severity always means fix first.',
    ],
    answer: 2,
    explain: 'They are independent. A typo in the company name on the home page is low severity and gets fixed immediately.',
  },
  {
    id: 'severity-q5',
    prompt: 'The app crashes on launch, but only on a tablet model used by a handful of customers. How would you classify it?',
    choices: [
      'Low severity, low priority.',
      'High severity; priority is a business call that may well be low.',
      'Low severity, high priority.',
      'It is not a bug.',
    ],
    answer: 1,
    explain: 'For the affected user the product is unusable, which is severe. How soon to fix it depends on reach and cost, which is priority.',
  },
  {
    id: 'severity-q6',
    prompt: 'A tester marks every bug they file as Critical so that it gets attention. What happens over time?',
    choices: [
      'Their bugs get fixed faster.',
      'The team stops trusting their severity ratings, and real Critical bugs get lost.',
      'Nothing changes.',
      'Developers write fewer bugs.',
    ],
    answer: 1,
    explain: 'Severity only helps triage if it is honest. Inflation destroys the signal and your credibility.',
  },
];

export default {
  id: 'severity',
  title: 'Severity versus priority',
  summary: 'How bad a bug is and how soon it should be fixed are different questions.',
  skill: 'Bug reporting',
  minutes: 7,
  exercise: {
    type: 'quiz',
    brief: 'Classify these. You need five of six to pass.',
    questions,
  },
  review: [questions[0], questions[3], questions[4]],
} satisfies LessonDef;
