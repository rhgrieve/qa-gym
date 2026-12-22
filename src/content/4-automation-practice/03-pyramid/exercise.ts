import type { LessonDef, Question } from '../../../engine/types';

const levels = ['Unit test', 'Integration test', 'End-to-end test'];

const questions: Question[] = [
  {
    id: 'pyramid-q1',
    prompt: 'You want to check all eight combinations of member status, coupon and order size in the discount calculation. Best level?',
    choices: levels,
    answer: 0,
    explain: 'It is pure logic. Unit tests on the pricing function cover all eight in milliseconds and point straight at the fault.',
  },
  {
    id: 'pyramid-q2',
    prompt: 'You want confidence that a customer can sign in, add an item, pay, and see a confirmation. Best level?',
    choices: levels,
    answer: 2,
    explain: 'Only an end-to-end test shows that all the parts are wired together for a real journey.',
  },
  {
    id: 'pyramid-q3',
    prompt: 'You want to check that saving an order writes the correct rows to the database. Best level?',
    choices: levels,
    answer: 1,
    explain: 'It is about the seam between the code and the database, which is what integration tests are for.',
  },
  {
    id: 'pyramid-q4',
    prompt: 'Compared with unit tests, end-to-end tests are…',
    choices: [
      'Faster and more precise about where a fault is.',
      'Slower, more realistic, and less precise about where a fault is.',
      'Cheaper to maintain.',
      'Less likely to be flaky.',
    ],
    answer: 1,
    explain: 'They exercise everything, which is their value and their cost: slow, sensitive to environment, and vague about the cause.',
  },
  {
    id: 'pyramid-q5',
    prompt: 'A team has 900 browser tests, 40 unit tests, and a suite that takes three hours and fails most nights. What shape is this, and what is the usual cause?',
    choices: [
      'A pyramid, caused by too many unit tests.',
      'An ice-cream cone, caused by automating every manual test case through the UI.',
      'A diamond, caused by too many integration tests.',
      'A healthy suite; long runs are normal.',
    ],
    answer: 1,
    explain: 'Most checks sit at the slowest, most fragile level. Moving rule and edge-case checks down to unit tests is the fix.',
  },
  {
    id: 'pyramid-q6',
    prompt: 'A bug reaches production: shipping was charged at exactly $50.00. What is the cheapest test that would have caught it?',
    choices: [
      'A browser test that builds a $50.00 cart.',
      'A unit test of the shipping function with 5000 cents.',
      'A manual check before each release.',
      'A load test.',
    ],
    answer: 1,
    explain: 'It is a boundary in one function. A unit test catches it in a millisecond and fails with an obvious message.',
  },
];

export default {
  id: 'pyramid',
  title: 'The test pyramid',
  summary: 'Unit, integration and end-to-end: put each check at the cheapest level that can catch the bug.',
  skill: 'Test strategy',
  minutes: 8,
  exercise: {
    type: 'quiz',
    brief: 'Decide where each check belongs. You need five of six to pass.',
    questions,
  },
  review: [questions[0], questions[4], questions[5]],
} satisfies LessonDef;
