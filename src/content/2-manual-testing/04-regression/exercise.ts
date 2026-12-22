import type { LessonDef } from '../../../engine/types';

export default {
  id: 'regression',
  title: 'Retesting and regression',
  summary: 'A new build claims your bugs are fixed. Verify it, then check what the fixes broke.',
  skill: 'Exploratory testing',
  minutes: 15,
  exercise: {
    type: 'bughunt',
    sandbox: 'cart',
    brief: `
The developers have shipped **cart build 2.1**. Its release notes say:

> **Fixed:** quantity can no longer be reduced to 0.
> **Fixed:** the SAVE10 coupon can no longer be applied more than once.
> **Fixed:** the total now always shows two decimal places.
> **Fixed:** shipping is free at exactly $50.00.

First **retest** each claimed fix using the original steps. Then **regression test** the features around them: the fixes touched the coupon and the totals.

This build has **three** problems: a fix that did not work, and things that worked in the last build and no longer do. Report at least **two**.`,
    bugs: ['coupon-stack', 'remove-total', 'coupon-case'],
    required: 2,
  },
  review: [
    {
      id: 'regression-q1',
      prompt: 'What is the difference between retesting and regression testing?',
      choices: [
        'They are the same thing.',
        'Retesting checks that a reported bug is fixed; regression testing checks that unchanged features still work.',
        'Retesting is automated; regression testing is manual.',
        'Regression testing is done before the fix, retesting after.',
      ],
      answer: 1,
      explain: 'Retesting confirms the fix. Regression testing looks for damage elsewhere.',
    },
    {
      id: 'regression-q2',
      prompt: 'A fix was made to how the cart applies coupons. With one hour for regression testing, where do you start?',
      choices: [
        'The account settings page, because it has not been tested recently.',
        'Discount, subtotal, shipping and total, because they share logic and data with the change.',
        'Every feature, in alphabetical order.',
        'Nowhere; the developer already tested the fix.',
      ],
      answer: 1,
      explain: 'Regression risk is highest near the change. Start with what shares code or data with it, then the critical paths.',
    },
    {
      id: 'regression-q3',
      prompt: 'Why are regression tests the strongest candidates for automation?',
      choices: [
        'They are the hardest tests to design.',
        'They find the most new bugs.',
        'They are stable checks repeated on every release, which machines do faster and more reliably than people.',
        'Automated tests never need maintenance.',
      ],
      answer: 2,
      explain: 'Repetition is what automation is good at. It frees people for exploration, which machines are bad at.',
    },
  ],
} satisfies LessonDef;
