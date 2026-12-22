import { fromFirstTest, noComments } from '../../../engine/codeChecks';
import type { LessonDef } from '../../../engine/types';

const starter = `// These tests work, but every one repeats the same locators and steps.
// 1. Move the locators and actions into a TasksPage class, above the tests.
// 2. Rewrite the tests to use it. No page.getBy... calls inside a test.
// 3. Add a third test: a Done task that is reopened goes back to "To do".
//    Each row shows its state in an element with the test id "state".

test('deleting a task removes only that task', async ({ page }) => {
  await page.getByLabel('New task').fill('First');
  await page.getByRole('button', { name: 'Add' }).click();
  await expect(page.getByRole('listitem').filter({ hasText: 'First' })).toBeVisible();
  await page.getByLabel('New task').fill('Second');
  await page.getByRole('button', { name: 'Add' }).click();
  await expect(page.getByRole('listitem').filter({ hasText: 'Second' })).toBeVisible();

  await page.getByRole('listitem').filter({ hasText: 'First' }).getByRole('button', { name: 'Delete' }).click();

  await expect(page.getByRole('listitem').filter({ hasText: 'First' })).toHaveCount(0);
  await expect(page.getByRole('listitem').filter({ hasText: 'Second' })).toHaveCount(1);
});

test('completing a task lowers the open count', async ({ page }) => {
  await page.getByLabel('New task').fill('Pay rent');
  await page.getByRole('button', { name: 'Add' }).click();
  await expect(page.getByRole('listitem').filter({ hasText: 'Pay rent' })).toBeVisible();
  await expect(page.getByTestId('open-count')).toHaveText('1 open task');

  await page.getByRole('listitem').filter({ hasText: 'Pay rent' }).getByRole('button', { name: 'Start' }).click();
  await page.getByRole('listitem').filter({ hasText: 'Pay rent' }).getByRole('button', { name: 'Complete' }).click();

  await expect(page.getByTestId('open-count')).toHaveText('0 open tasks');
});
`;

const solution = `class TasksPage {
  constructor(page) {
    this.page = page;
    this.openCount = page.getByTestId('open-count');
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
    await expect(this.row(title)).toBeVisible();
  }
  async press(title, button) {
    await this.row(title).getByRole('button', { name: button }).click();
  }
}

test('deleting a task removes only that task', async ({ page }) => {
  const tasks = new TasksPage(page);
  await tasks.add('First');
  await tasks.add('Second');

  await tasks.press('First', 'Delete');

  await expect(tasks.row('First')).toHaveCount(0);
  await expect(tasks.row('Second')).toHaveCount(1);
});

test('completing a task lowers the open count', async ({ page }) => {
  const tasks = new TasksPage(page);
  await tasks.add('Pay rent');
  await expect(tasks.openCount).toHaveText('1 open task');

  await tasks.press('Pay rent', 'Start');
  await tasks.press('Pay rent', 'Complete');

  await expect(tasks.openCount).toHaveText('0 open tasks');
});

test('a reopened task goes back to To do', async ({ page }) => {
  const tasks = new TasksPage(page);
  await tasks.add('Book flights');
  await tasks.press('Book flights', 'Start');
  await tasks.press('Book flights', 'Complete');
  await expect(tasks.state('Book flights')).toHaveText('Done');

  await tasks.press('Book flights', 'Reopen');

  await expect(tasks.state('Book flights')).toHaveText('To do');
});
`;

export default {
  id: 'page-objects',
  title: 'Page objects',
  summary: 'Refactor a repetitive suite so each test reads like the scenario it checks.',
  skill: 'Reliable automation',
  minutes: 20,
  exercise: {
    type: 'automation',
    sandbox: 'tasks',
    brief: `
Two working tests, full of copy-and-paste. Refactor them around a **TasksPage** class, then use the class to add a third test cheaply.

**Check my suite** looks at the structure of your code and then plants three bugs. The starting tests already catch two of them; your new test needs to catch the third.`,
    starter,
    checks: [
      {
        label: 'Defines a page object class',
        hint: 'Declare a class (for example class TasksPage) that holds the locators and actions.',
        test: (code) => /\bclass\s+\w+/.test(noComments(code)),
      },
      {
        label: 'Tests go through the page object',
        hint: 'A test still calls page.getBy... or page.locator directly. Define the class above the tests and move those calls into it.',
        test: (code) => fromFirstTest(code) !== '' && !/\bpage\s*\.\s*(getBy\w+|locator|click|fill)\s*\(/.test(fromFirstTest(code)),
      },
    ],
    variants: [
      { label: 'The working app', bugs: [], expect: 'pass', hint: 'Use "Run tests" to see which step fails after your refactor.' },
      { label: 'Bug: Delete removes the wrong task', bugs: ['delete-wrong'], expect: 'fail', hint: 'Keep the test with two tasks that deletes the first and checks both rows.' },
      { label: 'Bug: the open counter ignores completed tasks', bugs: ['counter-stale'], expect: 'fail', hint: 'Keep the assertion on the counter text after completing a task.' },
      {
        label: 'Bug: Reopen sends a task to In progress',
        bugs: ['reopen'],
        expect: 'fail',
        hint: 'Add a test that completes a task, reopens it, and asserts its state is exactly "To do".',
      },
    ],
    solution,
    weak: starter,
  },
  review: [
    {
      id: 'page-objects-q1',
      prompt: 'What is the main benefit of the page object pattern?',
      choices: [
        'Tests run faster.',
        'When the UI changes, locators and steps are updated in one place instead of in every test.',
        'It removes the need for assertions.',
        'It makes tests independent of each other.',
      ],
      answer: 1,
      explain: 'Page objects centralise knowledge of the page. They also let tests read as scenarios rather than mechanics.',
    },
    {
      id: 'page-objects-q2',
      prompt: 'Where should the assertion "the deleted task is no longer listed" normally live?',
      choices: [
        'Inside the page object’s delete() method.',
        'In the test, using a locator the page object exposes.',
        'In a separate configuration file.',
        'It does not need asserting.',
      ],
      answer: 1,
      explain: 'Expected results belong in the test so a reader can see what is verified. The page object supplies things to assert on.',
    },
    {
      id: 'page-objects-q3',
      prompt: 'A page object has grown to 60 methods, most used by no test. What is the problem?',
      choices: [
        'Nothing; more methods mean more coverage.',
        'It is unused code that still has to be read and maintained. Add methods when tests need them.',
        'Page objects may only have 10 methods.',
        'It will slow the tests down.',
      ],
      answer: 1,
      explain: 'Abstractions cost maintenance too. Let real tests drive what the page object offers.',
    },
  ],
} satisfies LessonDef;
