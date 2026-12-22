Here are two tests. Can you see the problem?

```js
test('adds a task', async ({ page }) => {
  await tasks.add('Buy milk');
  await expect(tasks.row('Buy milk')).toHaveCount(1);
});

test('completes the task', async ({ page }) => {
  await tasks.press('Buy milk', 'Start');      // which "Buy milk"?
  await tasks.press('Buy milk', 'Complete');
  await expect(tasks.state('Buy milk')).toHaveText('Done');
});
```

The second test only works if the first ran before it and left its task behind. They pass together, in this order, today. Then one of these happens:

- Someone runs just the second test while debugging. It fails.
- The suite is split across four machines to run faster. The tests land on different machines. It fails.
- The first test fails for a real reason. The second fails too, and now there are two red tests for one bug.
- A third test is added in between that deletes all tasks.

None of those failures say anything about the application. This is the second great source of flaky suites, after timing.

## The rule: every test stands alone

A test must **set up everything it needs** and must **not rely on anything another test did**. You should be able to run any single test, or all of them in any order, and get the same results.

```js
beforeEach(async ({ app }) => {
  await app.reset();            // start every test from a clean slate
});

test('completes a task', async ({ page }) => {
  await tasks.add('Buy milk');  // create what this test needs
  await tasks.press('Buy milk', 'Start');
  await tasks.press('Buy milk', 'Complete');
  await expect(tasks.state('Buy milk')).toHaveText('Done');
});
```

`beforeEach` runs before every test. It is the place for setup that every test needs.

## Ways to isolate, in real projects

- **Reset state** before each test: a fresh browser context, a cleaned database, a call to a reset endpoint. Playwright gives every test a new browser context by default for exactly this reason.
- **Create your own data** in each test, preferably through an API or directly in the database rather than through the UI, because that is faster and less fragile.
- **Use unique data**, such as a task title with a random suffix, when tests must share an environment that cannot be reset.

In earlier lessons this site reset the app before every test for you. In this exercise it does not: state carries over, as it does against a real shared test environment.

## How to check your suite is isolated

Run the tests in a **different order**. Many test runners can shuffle them. If the results change, something is leaking between tests. The check here runs your suite forwards and backwards.
