import { noComments } from '../../../engine/codeChecks';
import type { LessonDef } from '../../../engine/types';

const starter = `// This test passes today. It is also one redesign away from breaking,
// because every selector describes where an element sits in the page.
// Rewrite it to find elements by label and role.

test('a valid signup shows a welcome message', async ({ page }) => {
  await page.locator('form > div:nth-child(2) > input').fill('sam@example.com');
  await page.locator('form > div:nth-child(3) > input').fill('correct-horse-1');
  await page.locator('#age').fill('30');
  await page.locator('#terms').check();
  await page.locator('.btn-primary').click();

  await expect(page.locator('p.success')).toHaveText('Welcome, sam@example.com!');
});
`;

const solution = `test('a valid signup shows a welcome message', async ({ page }) => {
  await page.getByLabel('Email').fill('sam@example.com');
  await page.getByLabel('Password').fill('correct-horse-1');
  await page.getByLabel('Age').fill('30');
  await page.getByRole('checkbox', { name: 'I accept the terms' }).check();
  await page.getByRole('button', { name: 'Create account' }).click();

  await expect(page.getByRole('status')).toHaveText('Welcome, sam@example.com!');
});
`;

export default {
  id: 'locators',
  title: 'Locators that survive change',
  summary: 'Find elements the way a user does, so a redesign does not break your tests.',
  skill: 'Automation basics',
  minutes: 10,
  exercise: {
    type: 'automation',
    sandbox: 'signup',
    brief: `
The starting test passes, but every locator is a CSS selector tied to the page structure. Rewrite it using \`getByLabel\` and \`getByRole\`.

**Check my suite** will run it against the current page and against a **redesigned** version of the same form: new layout, new class names and ids, same labels and behaviour. A well-written test passes on both without changes.`,
    starter,
    checks: [
      {
        label: 'No CSS selectors',
        hint: 'The code still uses page.locator(), page.click() or page.fill() with a CSS selector. Replace each with getByLabel or getByRole.',
        test: (code) => !/\.locator\s*\(|page\.(click|fill)\s*\(/.test(noComments(code)),
      },
    ],
    variants: [
      { label: 'The current page', bugs: [], expect: 'pass', hint: 'Use "Run tests" to see which step fails.' },
      {
        label: 'The same form after a redesign',
        bugs: [],
        opts: { layout: 'alt' },
        expect: 'pass',
        hint: 'The app still works; only the structure changed. A locator that depends on structure, ids or class names broke.',
      },
      {
        label: 'Bug: submitting a valid form does nothing',
        bugs: ['no-success'],
        expect: 'fail',
        hint: 'Keep the assertion on the welcome message.',
      },
    ],
    solution,
    weak: starter,
  },
  review: [
    {
      id: 'locators-q1',
      prompt: 'Which locator is most likely to survive a visual redesign of a login page?',
      choices: [
        "page.locator('div.col-2 > button.btn-blue')",
        "page.locator('#root > div > form > button:nth-child(4)')",
        "page.getByRole('button', { name: 'Sign in' })",
        "page.locator('button').nth(2)",
      ],
      answer: 2,
      explain: 'It depends only on what the user perceives: a button called "Sign in". The others depend on layout, class names or order.',
    },
    {
      id: 'locators-q2',
      prompt: 'A test fails after a refactor even though the application behaves exactly as before. What is this called, and why does it matter?',
      choices: [
        'A true positive; the test did its job.',
        'A false alarm from a brittle test; repeated false alarms teach the team to ignore failures.',
        'A regression; the app must be rolled back.',
        'A flaky test; rerun it.',
      ],
      answer: 1,
      explain: 'The test was coupled to implementation detail. Each false alarm costs investigation time and erodes trust in the suite.',
    },
    {
      id: 'locators-q3',
      prompt: 'When is getByTestId the right choice?',
      choices: [
        'Always; it is the most stable.',
        'Never; it is bad practice.',
        'When no role, label or visible text identifies the element.',
        'Only for buttons.',
      ],
      answer: 2,
      explain: 'Test ids are stable but invisible to users, so they verify nothing about what the user sees. Prefer role, label and text, and fall back to test ids.',
    },
  ],
} satisfies LessonDef;
