import type { LessonDef, Question } from '../../../engine/types';

const questions: Question[] = [
  {
    id: 'anatomy-q1',
    prompt: 'A tester runs a new report feature, sees it output 42 rows, and writes a test that expects 42 rows. What is wrong?',
    choices: [
      'Nothing. The test now protects the current behaviour.',
      'The expected result came from the software itself, so the test cannot tell whether 42 is correct.',
      'The test should expect at least 42 rows, not exactly 42.',
      'Reports should not be tested by counting rows.',
    ],
    answer: 1,
    explain:
      'An expected result has to come from an oracle outside the software, such as a requirement. Copying the current output only confirms that the software does what it does.',
  },
  {
    id: 'anatomy-q2',
    prompt: 'Which step is written well enough for someone else to repeat exactly?',
    choices: [
      'Try to log in with bad details.',
      'Enter an invalid password and submit.',
      'Enter the email sam@example.com and the password "abc", then press Sign in.',
      'Check that login validation works.',
    ],
    answer: 2,
    explain: 'It names the exact values and the exact action. The others leave the tester to choose, so two people may run different tests.',
  },
  {
    id: 'anatomy-q3',
    prompt: 'A single test case signs up, edits the profile, uploads a photo and deletes the account. It fails. What is the main cost of this design?',
    choices: [
      'It takes too long to type.',
      'It cannot be automated.',
      'A failure does not tell you which behaviour broke, and later checks never ran.',
      'It uses too many preconditions.',
    ],
    answer: 2,
    explain: 'A test should have one reason to fail. Long chains hide which step broke and skip everything after the failure.',
  },
  {
    id: 'anatomy-q4',
    prompt: 'Why can testing never prove that software has no bugs?',
    choices: [
      'Testers make mistakes.',
      'The number of possible inputs and states is far too large to try them all.',
      'Requirements always change.',
      'Automated tests are unreliable.',
    ],
    answer: 1,
    explain: 'Exhaustive testing is impossible for anything but trivial programs, so testing samples. Good test design is choosing the sample well.',
  },
  {
    id: 'anatomy-q5',
    prompt: 'Which is a precondition, not a step?',
    choices: [
      'Press the Save button.',
      'A user with an empty cart is signed in.',
      'The total shows $57.50.',
      'Enter 11 in the quantity field.',
    ],
    answer: 1,
    explain: 'A precondition is the state that must hold before the steps begin. Pressing and entering are steps; the total is an expected result.',
  },
];

export default {
  id: 'anatomy',
  title: 'Anatomy of a test case',
  summary: 'Preconditions, steps, expected result, and where "expected" comes from.',
  skill: 'Test design',
  minutes: 6,
  exercise: {
    type: 'quiz',
    brief: 'Five questions on what you just read. You need four right to pass.',
    questions,
  },
  review: questions.slice(0, 3),
} satisfies LessonDef;
