import type { LessonDef } from '../../../engine/types';

const helper = `async function signUp(page, overrides = {}) {
  const data = { email: 'sam@example.com', password: 'correct-horse-1', age: '30', terms: true, ...overrides };
  await page.getByLabel('Email').fill(data.email);
  await page.getByLabel('Password').fill(data.password);
  await page.getByLabel('Age').fill(data.age);
  if (data.terms) await page.getByLabel('I accept the terms').check();
  await page.getByRole('button', { name: 'Create account' }).click();
}
`;

const starter = `${helper}
test('a valid signup is accepted', async ({ page }) => {
  await signUp(page);
  await expect(page.getByRole('status')).toContainText('Welcome');
});

// Add tests for the validation rules in the requirements.
// Choose values at the boundaries, and assert the exact error message.
//
// test('age 12 is rejected', async ({ page }) => {
//   await signUp(page, { age: '12' });
//   await expect(page.getByRole('alert')).toHaveText('...');
// });
`;

const solution = `${helper}
test('a valid signup is accepted', async ({ page }) => {
  await signUp(page);
  await expect(page.getByRole('status')).toContainText('Welcome');
});

test('age 12 is rejected', async ({ page }) => {
  await signUp(page, { age: '12' });
  await expect(page.getByRole('alert')).toHaveText('Age must be a whole number from 13 to 120.');
});

test('age 13 is accepted', async ({ page }) => {
  await signUp(page, { age: '13' });
  await expect(page.getByRole('status')).toContainText('Welcome');
});

test('a 7-character password is rejected', async ({ page }) => {
  await signUp(page, { password: 'abcdef1' });
  await expect(page.getByRole('alert')).toHaveText('Password must be 8 to 64 characters and include a number.');
});

test('an 8-character password is accepted', async ({ page }) => {
  await signUp(page, { password: 'abcdefg1' });
  await expect(page.getByRole('status')).toContainText('Welcome');
});

test('an email without a domain ending is rejected', async ({ page }) => {
  await signUp(page, { email: 'sam@example' });
  await expect(page.getByRole('alert')).toHaveText('Enter a valid email address.');
});

test('the terms must be accepted', async ({ page }) => {
  await signUp(page, { terms: false });
  await expect(page.getByRole('alert')).toHaveText('You must accept the terms.');
});
`;

export default {
  id: 'assertions',
  title: 'Assertions that catch bugs',
  summary: 'Write a validation suite precise enough to catch four different off-by-one and missing-check bugs.',
  skill: 'Automation basics',
  minutes: 20,
  exercise: {
    type: 'automation',
    sandbox: 'signup',
    brief: `
You start with a helper and one passing test. Build it into a suite that covers the signup form's validation rules.

**Check my suite** will plant four bugs, one at a time: each lets through exactly one value that the requirements reject. You found some of them by hand in the last track. Now make the machine find all four.

Error messages have the role \`alert\`. Their exact wording is what the requirements imply; submit a bad value in the app to read one.`,
    starter,
    variants: [
      { label: 'The working app', bugs: [], expect: 'pass', hint: 'A test expects something the working app does not do. Check the exact error text against the app.' },
      { label: 'Bug: age 12 is accepted', bugs: ['age-lower'], expect: 'fail', hint: 'Test the value just below the lower age boundary and assert that it is rejected.' },
      { label: 'Bug: a 7-character password is accepted', bugs: ['pw-min'], expect: 'fail', hint: 'Test a password one character shorter than the minimum. It still needs a number in it, or it is rejected for a different reason.' },
      { label: 'Bug: an email like sam@example is accepted', bugs: ['email-at'], expect: 'fail', hint: 'Test an email that is almost valid: it has an @ but no dot after it.' },
      { label: 'Bug: the terms box is not enforced', bugs: ['terms-skip'], expect: 'fail', hint: 'Submit valid details with the terms box unticked and assert the error.' },
    ],
    solution,
    weak: starter,
  },
  review: [
    {
      id: 'assertions-q1',
      prompt: 'A test submits age 12 and asserts only that "an error message is visible". When could it pass although the age rule is broken?',
      choices: [
        'Never.',
        'When another field is also invalid and shows its own error.',
        'When the page loads slowly.',
        'When the test runs in a different browser.',
      ],
      answer: 1,
      explain: 'Any error satisfies it. Keep other fields valid and assert the specific message so only the rule under test can produce a pass.',
    },
    {
      id: 'assertions-q2',
      prompt: 'Passwords must be at least 8 characters. Which single test value best catches a developer writing "length >= 7"?',
      choices: ['A 3-character password', 'A 7-character password', 'An 8-character password', 'A 20-character password'],
      answer: 1,
      explain: 'Only a 7-character password behaves differently under the buggy rule: it should be rejected and is not.',
    },
    {
      id: 'assertions-q3',
      prompt: 'A suite tests that ages 5, 10 and 12 are rejected, and nothing else. What bug does it miss?',
      choices: [
        'Age 12 being accepted.',
        'The form rejecting every age, including valid ones.',
        'Age 5 being accepted.',
        'Nothing.',
      ],
      answer: 1,
      explain: 'With only negative tests, a form that rejects everyone passes. Test both sides of each boundary.',
    },
  ],
} satisfies LessonDef;
