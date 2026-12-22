import type { LessonDef } from '../../../engine/types';

export default {
  id: 'bug-reports',
  title: 'Writing a bug report',
  summary: 'Hunt bugs in a shopping cart and report them so a developer can act.',
  skill: 'Bug reporting',
  minutes: 20,
  exercise: {
    type: 'bughunt',
    sandbox: 'cart',
    brief: `
A new app: a shopping cart, with **four bugs** in this build. Find at least **three**.

This time the reports are checked for quality too. Each one needs a specific title, numbered steps with exact values (one per line), and an expected and actual result that differ. Use the decision table and boundary thinking from Track 1: the requirements below contain several limits and one interaction.

More than two reports that cannot be confirmed will block a pass, so reproduce before you file.`,
    bugs: ['qty-zero', 'coupon-stack', 'ship-threshold', 'rounding'],
    required: 3,
  },
  review: [
    {
      id: 'bug-reports-q1',
      prompt: 'Which is the best bug report title?',
      choices: [
        'Cart is broken',
        'Problem with shipping!!',
        'Shipping is charged when the subtotal is exactly $50.00',
        'Shipping calculation code has a bad comparison',
      ],
      answer: 2,
      explain: 'It states the observable problem and the exact condition. The last option guesses at the cause instead of describing what was seen.',
    },
    {
      id: 'bug-reports-q2',
      prompt: 'While reporting a coupon bug you also notice the total is displayed with one decimal place. What should you do?',
      choices: [
        'Add it to the same report to save time.',
        'File a second, separate report.',
        'Ignore it; it is cosmetic.',
        'Mention it in the title of the first report.',
      ],
      answer: 1,
      explain: 'One bug per report. They will be fixed, verified and prioritised separately.',
    },
    {
      id: 'bug-reports-q3',
      prompt: 'A report says: Expected "the discount is correct". Actual "the discount is wrong". What is missing?',
      choices: ['A screenshot.', 'The concrete values: what the discount should be and what was shown.', 'The name of the developer.', 'Nothing; it is clear.'],
      answer: 1,
      explain: 'Expected and actual should be observations someone can compare, such as "$5.75" against "$11.50".',
    },
  ],
} satisfies LessonDef;
