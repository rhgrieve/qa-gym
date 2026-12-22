import type { LessonDef } from '../../../engine/types';

const pageObject = `class TasksPage {
  constructor(page) {
    this.page = page;
  }
  row(title) {
    return this.page.getByRole('listitem').filter({ hasText: title });
  }
  state(title) {
    return this.row(title).getByTestId('state');
  }
  async add(title) {
    await this.page.getByLabel('New task').fill(title);
    await this.page.getByRole('button', { name: 'Add' }).click();
    await expect(this.row(title).first()).toBeVisible();
  }
  async press(title, button) {
    await this.row(title).getByRole('button', { name: button }).click();
  }
}
`;

const starter = `${pageObject}
// In this exercise the app is NOT reset between tests.
// These two pass in this order. Make them pass in any order.

test('adds a task', async ({ page }) => {
  const tasks = new TasksPage(page);
  await tasks.add('Buy milk');
  await expect(tasks.row('Buy milk')).toHaveCount(1);
});

test('completes the task', async ({ page }) => {
  const tasks = new TasksPage(page);
  // Relies on "Buy milk" still being there from the test above.
  await tasks.press('Buy milk', 'Start');
  await tasks.press('Buy milk', 'Complete');
  await expect(tasks.state('Buy milk')).toHaveText('Done');
});
`;

const solution = `${pageObject}
beforeEach(async ({ app }) => {
  await app.reset();
});

test('adds a task', async ({ page }) => {
  const tasks = new TasksPage(page);
  await tasks.add('Buy milk');
  await expect(tasks.row('Buy milk')).toHaveCount(1);
});

test('completes a task', async ({ page }) => {
  const tasks = new TasksPage(page);
  await tasks.add('Buy milk');
  await tasks.press('Buy milk', 'Start');
  await tasks.press('Buy milk', 'Complete');
  await expect(tasks.state('Buy milk')).toHaveText('Done');
});
`;

export default {
  id: 'isolation',
  title: 'Independent tests',
  summary: 'Tests that lean on each other break when run alone or in another order. Make each stand alone.',
  skill: 'Reliable automation',
  minutes: 12,
  exercise: {
    type: 'automation',
    sandbox: 'tasks',
    brief: `
The page object is written for you. The two tests pass, but the second depends on what the first left behind.

Here the app keeps its state from one test to the next, like a shared test environment. **Check my suite** runs your tests in the written order and then in **reverse**. Make each test set up what it needs so both orders pass.`,
    starter,
    variants: [
      { label: 'Tests in the written order', bugs: [], opts: { sharedState: true }, expect: 'pass', hint: 'Use "Run tests" to see the failure.' },
      {
        label: 'The same tests in reverse order',
        bugs: [],
        opts: { sharedState: true },
        reverse: true,
        expect: 'pass',
        hint: 'A test relies on data another test created, or is thrown off by data another test left. Give every test a clean slate with beforeEach and app.reset(), and have each create its own task.',
      },
      {
        label: 'Bug: every task is saved twice',
        bugs: ['save-dup'],
        opts: { sharedState: true },
        expect: 'fail',
        hint: 'Keep an assertion on the exact number of rows a new task produces.',
      },
    ],
    solution,
    weak: starter,
  },
  review: [
    {
      id: 'isolation-q1',
      prompt: 'Test B passes when the whole suite runs but fails when run by itself. What is the most likely cause?',
      choices: [
        'Test B is too slow.',
        'Test B depends on state left behind by an earlier test.',
        'The application has a bug.',
        'Test B has no assertions.',
      ],
      answer: 1,
      explain: 'Passing only in company is the signature of a hidden dependency on another test.',
    },
    {
      id: 'isolation-q2',
      prompt: 'Which practice makes tests independent?',
      choices: [
        'Numbering tests so they run in a fixed order.',
        'Putting all checks in one long test.',
        'Each test creates the data it needs and starts from a known state.',
        'Rerunning failed tests up to three times.',
      ],
      answer: 2,
      explain: 'Own setup plus a known starting state. Fixing the order or retrying only hides the dependency.',
    },
    {
      id: 'isolation-q3',
      prompt: 'What is a simple way to detect hidden dependencies between tests?',
      choices: ['Run the suite more slowly.', 'Run the tests in a random or reversed order.', 'Add more assertions.', 'Increase the timeouts.'],
      answer: 1,
      explain: 'If results change with order, state is leaking between tests.',
    },
  ],
} satisfies LessonDef;
