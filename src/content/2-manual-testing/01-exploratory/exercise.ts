import type { LessonDef } from '../../../engine/types';

export default {
  id: 'exploratory',
  title: 'Exploratory testing',
  summary: 'Your first bug hunt: a signup form with four defects planted in it.',
  skill: 'Exploratory testing',
  minutes: 15,
  exercise: {
    type: 'bughunt',
    sandbox: 'signup',
    brief: `
**Charter:** explore the signup form with invalid and edge-case inputs to discover values it accepts that it should reject.

This build has **four bugs** planted in it. Find at least **two**. The form on the left is live: use it like a user would, compare what it does with the requirements under it, and file a short report for each defect.

For now, a title, the right area and a severity are enough to get credit. The next lesson is about writing the report properly. A report only counts if you actually made the bug happen in the app.`,
    bugs: ['email-at', 'pw-min', 'age-lower', 'terms-skip'],
    required: 2,
  },
  review: [
    {
      id: 'exploratory-q1',
      prompt: 'What separates exploratory testing from clicking around at random?',
      choices: [
        'It follows a script written in advance.',
        'It has a charter, and each result deliberately shapes the next test.',
        'It is always automated.',
        'It only covers valid inputs.',
      ],
      answer: 1,
      explain: 'Exploration is simultaneous test design, execution and learning, aimed by a charter. That is structure, just not a script.',
    },
    {
      id: 'exploratory-q2',
      prompt: 'You submit a form with an invalid email and an invalid age at once, and one error appears. Why was that a weak test?',
      choices: [
        'Forms should be tested with valid data only.',
        'Two things changed, so you cannot tell which input the form mishandled without testing again.',
        'Errors should never be tested.',
        'It took too long.',
      ],
      answer: 1,
      explain: 'Change one thing at a time and keep the rest valid. Then any wrong behaviour points at exactly one cause.',
    },
    {
      id: 'exploratory-q3',
      prompt: 'You notice something that looks like a bug. What should you do first?',
      choices: ['Report it immediately.', 'Move on and come back later.', 'Reproduce it, then find the smallest case that triggers it.', 'Ask a developer whether it is intended.'],
      answer: 2,
      explain: 'A reproducible, minimal case is what makes a bug reportable and fixable.',
    },
  ],
} satisfies LessonDef;
