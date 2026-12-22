Ten tests are easy to keep tidy. Five hundred are not. The first thing that goes wrong in a growing suite is **duplication**: the same locators and the same sequences of steps copied into test after test.

```js
test('deleting a task removes it', async ({ page }) => {
  await page.getByLabel('New task').fill('First');
  await page.getByRole('button', { name: 'Add' }).click();
  await expect(page.getByRole('listitem').filter({ hasText: 'First' })).toBeVisible();
  // ...and the same three lines again in the next test, and the next
});
```

Then the "Add" button is renamed "Create", and someone has to edit two hundred files. Worse, the tests are hard to read: the *intent* (add a task, delete it, check it is gone) is buried under the mechanics.

## The page object pattern

Put everything a test needs to know about a page into **one class**: where things are, and how to do things.

```js
class TasksPage {
  constructor(page) {
    this.page = page;
  }
  row(title) {
    return this.page.getByRole('listitem').filter({ hasText: title });
  }
  async add(title) {
    await this.page.getByLabel('New task').fill(title);
    await this.page.getByRole('button', { name: 'Add' }).click();
    await expect(this.row(title)).toBeVisible();   // wait until it is saved
  }
  async delete(title) {
    await this.row(title).getByRole('button', { name: 'Delete' }).click();
  }
}
```

Now the test reads like the test case it is:

```js
test('deleting a task removes only that task', async ({ page }) => {
  const tasks = new TasksPage(page);
  await tasks.add('First');
  await tasks.add('Second');

  await tasks.delete('First');

  await expect(tasks.row('First')).toHaveCount(0);
  await expect(tasks.row('Second')).toHaveCount(1);
});
```

When the button is renamed, **one line** changes.

## What belongs where

- **In the page object:** locators, and actions expressed in the user's terms (`add`, `delete`, `start`). Waiting that is part of an action, like waiting for a save to finish, belongs here too.
- **In the test:** the scenario and the **assertions**. Keep the expected results in the test, where a reader can see what is being checked. A page object should expose *things to assert on* (like `row(title)`), not hide the assertions inside itself.

## Keep it honest

A page object is not a goal in itself. Add methods when a second test needs them. A class with fifty unused methods is its own maintenance problem. The test for whether the abstraction is working: can someone who has never seen the app read a test and say what it verifies?
