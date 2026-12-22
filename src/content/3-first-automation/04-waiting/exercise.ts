import { noComments } from '../../../engine/codeChecks';
import type { LessonDef } from '../../../engine/types';

const starter = `// This test passes when the server is quick and fails when it is slow.
// Remove the fixed pause and wait for the condition instead.

test('a new task appears in the list', async ({ page }) => {
  await page.getByLabel('New task').fill('Write the test plan');
  await page.getByRole('button', { name: 'Add' }).click();

  await page.waitForTimeout(400);
  const count = await page.getByRole('listitem').count();
  expect(count).toBe(1);
});
`;

const solution = `test('a new task appears in the list', async ({ page }) => {
  await page.getByLabel('New task').fill('Write the test plan');
  await page.getByRole('button', { name: 'Add' }).click();

  await expect(page.getByRole('listitem')).toHaveCount(1);
  await expect(page.getByRole('listitem')).toContainText('Write the test plan');
});
`;

export default {
  id: 'waiting',
  title: 'Waiting without sleeping',
  summary: 'Fix a flaky test: replace a fixed pause with an assertion that waits for the condition.',
  skill: 'Reliable automation',
  minutes: 10,
  exercise: {
    type: 'automation',
    sandbox: 'tasks',
    brief: `
A new app: a task list that saves to a server, and the server is not always fast.

The starting test uses a fixed 400ms pause. **Check my suite** runs it against a fast server and a slow one. Rewrite the test so it passes on both, with no fixed pause, and still notices when the app saves a task twice.`,
    starter,
    checks: [
      {
        label: 'No fixed pauses',
        hint: 'The code still calls waitForTimeout. Wait for what you expect to see instead.',
        test: (code) => !/waitForTimeout/.test(noComments(code)),
      },
    ],
    variants: [
      { label: 'A fast server (100ms)', bugs: [], opts: { latency: 100 }, expect: 'pass', hint: 'Use "Run tests" to see the failure.' },
      {
        label: 'A slow server (900ms)',
        bugs: [],
        opts: { latency: 900 },
        expect: 'pass',
        hint: 'The app is working, only slowly. A value read from the page once cannot wait; an assertion on a locator can.',
      },
      {
        label: 'Bug: every task is saved twice',
        bugs: ['save-dup'],
        opts: { latency: 100 },
        expect: 'fail',
        hint: 'Assert exactly how many rows there should be, with toHaveCount.',
      },
    ],
    solution,
    weak: starter,
  },
  review: [
    {
      id: 'waiting-q1',
      prompt: 'Why is `await page.waitForTimeout(2000)` a poor way to wait for data to load?',
      choices: [
        'It does not work in all browsers.',
        'It is too short on a slow run and wasted time on a fast one; it never waits for the actual condition.',
        'It makes the test fail immediately.',
        'It can only be used once per test.',
      ],
      answer: 1,
      explain: 'A fixed pause guesses. Waiting for the condition is both faster and correct.',
    },
    {
      id: 'waiting-q2',
      prompt: 'Which assertion retries until the list has three rows?',
      choices: [
        "expect(await page.getByRole('listitem').count()).toBe(3)",
        "await expect(page.getByRole('listitem')).toHaveCount(3)",
        "expect(page.getByRole('listitem').count()).toBe(3)",
        'Both of the first two',
      ],
      answer: 1,
      explain: 'Only an assertion that receives the locator can look again. count() returns a number read at a single moment.',
    },
    {
      id: 'waiting-q3',
      prompt: 'What is the biggest long-term cost of flaky tests?',
      choices: [
        'They use more memory.',
        'People stop believing failures, so real bugs get rerun and ignored.',
        'They cannot be run in parallel.',
        'They make the code coverage number lower.',
      ],
      answer: 1,
      explain: 'A suite is only useful while a red result means "something is broken". Flakiness destroys that meaning.',
    },
  ],
} satisfies LessonDef;
