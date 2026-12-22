import type { LessonDef, Row } from '../../../engine/types';

const amount = (r: Row) => {
  const s = r.subtotal.trim().replace(/^\$/, '');
  return /^\d+(\.\d{1,2})?$/.test(s) ? Number(s) : NaN;
};
const valid = (r: Row) => r.coupon === 'SAVE10';
const after = (r: Row) => (valid(r) ? amount(r) * 0.9 : amount(r));

export default {
  id: 'decision-tables',
  title: 'Decision tables',
  summary: 'When rules combine, lay out every combination and find the one nobody thought about.',
  skill: 'Test design',
  minutes: 12,
  exercise: {
    type: 'design',
    brief: `
**The rules under test** (the shopping cart you will meet in the next track):

- Coupon **SAVE10** takes 10% off the subtotal. Any other code is not recognised and changes nothing.
- Shipping is **$5.00**, and **free when the subtotal after discount is $50.00 or more**.

Write the test cases a decision table would give you. For each, choose a subtotal and a coupon, then say what discount and shipping the customer should get. Six things need covering, including the combination where the coupon changes the shipping outcome.`,
    inputs: [
      { key: 'subtotal', label: 'Subtotal ($)', type: 'text', placeholder: 'e.g. 30.00' },
      { key: 'coupon', label: 'Coupon entered', type: 'select', options: ['None', 'SAVE10', 'BOGUS'] },
    ],
    expected: [
      { key: 'discount', label: 'Discount', type: 'select', options: ['None', '10%'] },
      { key: 'shipping', label: 'Shipping', type: 'select', options: ['$5.00', 'Free'] },
    ],
    oracle: (r) =>
      Number.isNaN(amount(r)) || amount(r) <= 0
        ? null
        : { discount: valid(r) ? '10%' : 'None', shipping: after(r) >= 50 ? 'Free' : '$5.00' },
    rules: [
      { id: 'none-low', label: 'No valid coupon, under the threshold', hint: 'Start with the plainest case: no coupon and a small order.', match: (r) => !valid(r) && amount(r) < 50 },
      { id: 'none-high', label: 'No valid coupon, at or over the threshold', hint: 'No coupon, but an order big enough for free shipping.', match: (r) => !valid(r) && amount(r) >= 50 },
      { id: 'save-low', label: 'SAVE10 on an order under the threshold', hint: 'A coupon on an order that was never going to ship free.', match: (r) => valid(r) && amount(r) < 50 },
      { id: 'save-high', label: 'SAVE10, still at or over the threshold after discount', hint: 'A coupon on an order big enough to keep free shipping even after 10% off.', match: (r) => valid(r) && after(r) >= 50 },
      {
        id: 'save-cross',
        label: 'SAVE10 pulls the order below the threshold',
        hint: 'Find a subtotal that earns free shipping on its own but loses it once 10% comes off.',
        match: (r) => valid(r) && amount(r) >= 50 && after(r) < 50,
      },
      { id: 'bogus', label: 'An unrecognised code behaves like no coupon', hint: 'One coupon option has not been tried yet.', match: (r) => r.coupon === 'BOGUS' },
    ],
    leanSize: 6,
    reference: [
      { subtotal: '30.00', coupon: 'None', discount: 'None', shipping: '$5.00' },
      { subtotal: '60.00', coupon: 'None', discount: 'None', shipping: 'Free' },
      { subtotal: '30.00', coupon: 'SAVE10', discount: '10%', shipping: '$5.00' },
      { subtotal: '80.00', coupon: 'SAVE10', discount: '10%', shipping: 'Free' },
      { subtotal: '52.00', coupon: 'SAVE10', discount: '10%', shipping: '$5.00' },
      { subtotal: '60.00', coupon: 'BOGUS', discount: 'None', shipping: 'Free' },
    ],
    weak: [
      { subtotal: '30.00', coupon: 'None', discount: 'None', shipping: '$5.00' },
      { subtotal: '80.00', coupon: 'SAVE10', discount: '10%', shipping: 'Free' },
    ],
  },
  review: [
    {
      id: 'decision-tables-q1',
      prompt: 'A rule depends on three independent yes/no conditions. How many columns does the full decision table have?',
      choices: ['3', '6', '8', '9'],
      answer: 2,
      explain: 'Each yes/no condition doubles the combinations: 2 × 2 × 2 = 8.',
    },
    {
      id: 'decision-tables-q2',
      prompt: 'What kind of bug is a decision table best at exposing?',
      choices: [
        'Slow page loads.',
        'A rule that works alone but gives the wrong result in combination with another rule.',
        'Spelling mistakes in labels.',
        'Off-by-one errors in a single field.',
      ],
      answer: 1,
      explain: 'Tables enumerate combinations, so they reach interactions that single-rule tests never exercise.',
    },
    {
      id: 'decision-tables-q3',
      prompt: 'Free shipping applies at $50.00 after discount. Which test best checks the interaction between a 10% coupon and shipping?',
      choices: [
        'Subtotal $10.00 with the coupon.',
        'Subtotal $200.00 with the coupon.',
        'Subtotal $52.00 with the coupon.',
        'Subtotal $52.00 without the coupon.',
      ],
      answer: 2,
      explain: '$52.00 qualifies before the discount and $46.80 does not after it. Only that case shows whether the threshold is applied at the right moment.',
    },
  ],
} satisfies LessonDef;
