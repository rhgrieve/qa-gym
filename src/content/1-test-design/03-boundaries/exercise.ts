import type { LessonDef } from '../../../engine/types';

const whole = (v: string) => /^\d+$/.test(v.trim());
const is = (n: number) => (r: Record<string, string>) => whole(r.age) && Number(r.age) === n;

export default {
  id: 'boundaries',
  title: 'Boundary value analysis',
  summary: 'Bugs live at the edges. Test on the boundary and just outside it.',
  skill: 'Test design',
  minutes: 8,
  exercise: {
    type: 'design',
    brief: `
Same rule as before: Age accepts a **whole number from 13 to 120**.

This time, forget the odd inputs and go after off-by-one mistakes. Write the cases that pin down **both edges** of the valid range, plus one ordinary value from the middle. Five cases is the target.`,
    inputs: [{ key: 'age', label: 'Value typed into Age', type: 'text', placeholder: 'e.g. 30' }],
    expected: [{ key: 'result', label: 'Result', type: 'select', options: ['Accepted', 'Rejected'] }],
    oracle: (r) => (whole(r.age) ? { result: Number(r.age) >= 13 && Number(r.age) <= 120 ? 'Accepted' : 'Rejected' } : null),
    rules: [
      { id: 'b12', label: '12: just below the lower boundary', hint: 'Which value sits just outside the lower edge?', match: is(12) },
      { id: 'b13', label: '13: on the lower boundary', hint: 'Is the lowest allowed value itself accepted? Test it.', match: is(13) },
      { id: 'b120', label: '120: on the upper boundary', hint: 'Is the highest allowed value itself accepted? Test it.', match: is(120) },
      { id: 'b121', label: '121: just above the upper boundary', hint: 'Which value sits just outside the upper edge?', match: is(121) },
      { id: 'mid', label: 'An ordinary value from the middle', hint: 'Add one unremarkable valid age, well away from both edges.', match: (r) => whole(r.age) && Number(r.age) > 14 && Number(r.age) < 119 },
    ],
    leanSize: 5,
    reference: [
      { age: '12', result: 'Rejected' },
      { age: '13', result: 'Accepted' },
      { age: '120', result: 'Accepted' },
      { age: '121', result: 'Rejected' },
      { age: '40', result: 'Accepted' },
    ],
    weak: [
      { age: '5', result: 'Rejected' },
      { age: '30', result: 'Accepted' },
      { age: '200', result: 'Rejected' },
    ],
  },
  review: [
    {
      id: 'boundaries-q1',
      prompt: 'A username must be 3 to 20 characters long. Which lengths does boundary value analysis tell you to test?',
      choices: ['1, 10, 30', '2, 3, 20, 21', '3, 20', '0, 3, 10, 20, 100'],
      answer: 1,
      explain: 'On each boundary (3 and 20) and just outside each (2 and 21).',
    },
    {
      id: 'boundaries-q2',
      prompt: '"Free shipping on orders of $50 or more." Prices are in dollars and cents. Which pair of subtotals pins down the boundary?',
      choices: ['$49.00 and $51.00', '$49.99 and $50.00', '$50.00 and $60.00', '$0.00 and $100.00'],
      answer: 1,
      explain: 'The smallest step is one cent, so the value just outside is $49.99 and the value on the boundary is $50.00.',
    },
    {
      id: 'boundaries-q3',
      prompt: 'Why do boundaries attract bugs?',
      choices: [
        'Users type boundary values more often.',
        'Boundary values are slower to process.',
        'A small slip in a comparison (> for >=, or the wrong constant) only shows at the edge.',
        'Requirements never mention them.',
      ],
      answer: 2,
      explain: 'Off-by-one errors change behaviour for a single value at the edge. Only a test at that edge can see them.',
    },
  ],
} satisfies LessonDef;
