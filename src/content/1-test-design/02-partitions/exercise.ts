import type { LessonDef } from '../../../engine/types';

const whole = (v: string) => /^\d+$/.test(v.trim());
const num = (v: string) => Number(v.trim());

export default {
  id: 'partitions',
  title: 'Equivalence partitioning',
  summary: 'Group inputs the software treats alike, then test one from each group.',
  skill: 'Test design',
  minutes: 10,
  exercise: {
    type: 'design',
    brief: `
**The rule under test:** the signup form's Age field accepts a **whole number from 13 to 120**. Anything else is rejected.

Write test cases that cover every partition of input, valid and invalid. For each case give the value to type and what should happen. To test an empty field, leave the value blank and still choose an expected result.

There are seven partitions to find. Aim for one case each.`,
    inputs: [{ key: 'age', label: 'Value typed into Age', type: 'text', placeholder: 'e.g. 30' }],
    expected: [{ key: 'result', label: 'Result', type: 'select', options: ['Accepted', 'Rejected'] }],
    oracle: (r) => ({ result: whole(r.age) && num(r.age) >= 13 && num(r.age) <= 120 ? 'Accepted' : 'Rejected' }),
    rules: [
      { id: 'valid', label: 'A valid age', hint: 'You have no case the form should accept.', match: (r) => whole(r.age) && num(r.age) >= 13 && num(r.age) <= 120 },
      { id: 'low', label: 'A whole number below the range', hint: 'What about someone too young?', match: (r) => whole(r.age) && num(r.age) < 13 },
      { id: 'high', label: 'A whole number above the range', hint: 'What about an age no person has?', match: (r) => whole(r.age) && num(r.age) > 120 },
      { id: 'empty', label: 'An empty field', hint: 'What if the user types nothing?', match: (r) => r.age.trim() === '' },
      { id: 'text', label: 'Text that is not a number', hint: 'A text box accepts more than digits.', match: (r) => /[a-z]/i.test(r.age) },
      { id: 'decimal', label: 'A decimal number', hint: 'The rule says "whole number". Test the kind of number that is not whole.', match: (r) => /^\d+[.,]\d+$/.test(r.age.trim()) },
      { id: 'negative', label: 'A negative number', hint: 'Numbers go below zero too.', match: (r) => /^-\d+([.,]\d+)?$/.test(r.age.trim()) },
    ],
    leanSize: 7,
    reference: [
      { age: '30', result: 'Accepted' },
      { age: '5', result: 'Rejected' },
      { age: '200', result: 'Rejected' },
      { age: '', result: 'Rejected' },
      { age: 'abc', result: 'Rejected' },
      { age: '14.5', result: 'Rejected' },
      { age: '-3', result: 'Rejected' },
    ],
    weak: [
      { age: '20', result: 'Accepted' },
      { age: '30', result: 'Accepted' },
      { age: '40', result: 'Accepted' },
    ],
  },
  review: [
    {
      id: 'partitions-q1',
      prompt: 'A discount applies to orders of 10 to 99 items. Using equivalence partitioning, which set of quantities is the best minimal choice?',
      choices: ['10, 11, 12, 13', '5, 50, 150', '50, 60, 70', '1, 2, 3, 100'],
      answer: 1,
      explain: 'One value from each partition: below the range, inside it, above it. The other sets repeat a partition or skip one.',
    },
    {
      id: 'partitions-q2',
      prompt: 'Why are invalid partitions (empty, wrong type, out of range) especially worth testing?',
      choices: [
        'They are faster to run.',
        'Users never enter invalid data, so the tests always pass.',
        'Developers focus on the path where input is valid, so error handling gets less attention and hides more bugs.',
        'They are required by law.',
      ],
      answer: 2,
      explain: 'Bugs cluster where attention was thinnest. Error paths are written last and tested least.',
    },
    {
      id: 'partitions-q3',
      prompt: 'You already test age 30 (valid). A colleague adds tests for ages 31, 45 and 60. What have they added?',
      choices: [
        'Three times the coverage of valid ages.',
        'Cost without new information: all four values are in the same partition.',
        'Boundary coverage.',
        'Negative tests.',
      ],
      answer: 1,
      explain: 'Values in one partition are expected to behave the same. More of them cost time and find nothing new.',
    },
  ],
} satisfies LessonDef;
