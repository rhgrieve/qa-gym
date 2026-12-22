import type { LessonDef } from '../../../engine/types';

const starter = `test('a valid signup shows a welcome message', async ({ page }) => {
  await page.getByLabel('Email').fill('sam@example.com');

  // 1. Fill in the password and the age with valid values.
  // 2. Tick the terms box:      .check()
  // 3. Press "Create account":  page.getByRole('button', { name: '...' }).click()
  // 4. Assert that the welcome message for this email is shown.
  //    The message has the role "status".
});
`;

const solution = `test('a valid signup shows a welcome message', async ({ page }) => {
  await page.getByLabel('Email').fill('sam@example.com');
  await page.getByLabel('Password').fill('correct-horse-1');
  await page.getByLabel('Age').fill('30');
  await page.getByLabel('I accept the terms').check();
  await page.getByRole('button', { name: 'Create account' }).click();

  await expect(page.getByRole('status')).toHaveText('Welcome, sam@example.com!');
});
`;

export default {
  id: 'first-test',
  title: 'Your first automated test',
  summary: 'Arrange, act, assert: drive the signup form and check the result.',
  skill: 'Automation basics',
  minutes: 12,
  exercise: {
    type: 'automation',
    sandbox: 'signup',
    brief: `
Finish the test so that it completes a valid signup and asserts the welcome message.

**Run tests** runs your code against the working app and shows what passed. **Check my suite** then finds out whether your test would notice two different ways the signup could break. The cheat sheet under the app lists everything the test API can do.`,
    starter,
    variants: [
      { label: 'The working app', bugs: [], expect: 'pass', hint: 'Use "Run tests" and read the error message: it says which step could not be done.' },
      {
        label: 'Bug: submitting a valid form does nothing',
        bugs: ['no-success'],
        expect: 'fail',
        hint: 'Your test has no assertion that the signup succeeded, so it cannot tell success from nothing happening.',
      },
      {
        label: 'Bug: the welcome message has the wrong text',
        bugs: ['welcome-wrong'],
        expect: 'fail',
        hint: 'Checking that a message appears is not enough. Assert its exact text with toHaveText, including the email.',
      },
    ],
    solution,
    weak: starter,
  },
  review: [
    {
      id: 'first-test-q1',
      prompt: 'A test fills in a form and clicks Submit, with no expect(). The feature breaks so that Submit does nothing. What does the test do?',
      choices: ['Fails, because the page did not change.', 'Passes, because nothing threw an error.', 'Is skipped.', 'Reports a warning.'],
      answer: 1,
      explain: 'Without an assertion there is no expected result to compare against. The test only checks that the steps could be performed.',
    },
    {
      id: 'first-test-q2',
      prompt: 'What usually happens when you forget `await` before an action such as click()?',
      choices: [
        'The code does not compile.',
        'The action runs twice.',
        'The test carries on before the action has finished, so later steps see the page too early.',
        'Nothing; await is optional.',
      ],
      answer: 2,
      explain: 'Actions are asynchronous. Without await the next line runs immediately, which produces confusing, timing-dependent failures.',
    },
    {
      id: 'first-test-q3',
      prompt: 'What does mutation-style checking of a test suite measure?',
      choices: [
        'How fast the tests run.',
        'How many lines of code the tests execute.',
        'Whether the tests fail when a bug is deliberately introduced.',
        'How many tests there are.',
      ],
      answer: 2,
      explain: 'It plants bugs and counts how many the suite catches. A suite that stays green when the app is broken is not checking much.',
    },
  ],
} satisfies LessonDef;
