An automated test is a test case written as code. It has the same parts you learned in Track 1, and a simple shape to hold them: **arrange, act, assert**.

```js
test('a valid signup shows a welcome message', async ({ page }) => {
  // Arrange and act: get the app into the situation under test
  await page.getByLabel('Email').fill('sam@example.com');
  await page.getByRole('button', { name: 'Create account' }).click();

  // Assert: check the expected result
  await expect(page.getByRole('status')).toHaveText('Welcome, sam@example.com!');
});
```

The tests you write here use an API modelled closely on [Playwright](https://playwright.dev), one of the most widely used browser automation tools. What you learn carries straight over.

## Reading the code

- `test('name', async ({ page }) => { ... })` defines one test. The name should say what behaviour is being checked, so a failure report reads like a sentence.
- `page` is the browser page. `page.getByLabel('Email')` finds the input labelled "Email". The result is called a **locator**.
- `.fill(...)` and `.click()` are **actions**: they do what a user would do.
- `expect(...).toHaveText(...)` is an **assertion**: it checks the page against the expected result, and fails the test if they differ.
- `await` appears before every action and assertion because the browser takes time to respond. **Forgetting `await` is the most common beginner mistake.** The test races ahead and checks the page before anything has happened.

## A test without an assertion is not a test

This passes as long as nothing crashes:

```js
test('signup works', async ({ page }) => {
  await page.getByLabel('Email').fill('sam@example.com');
  await page.getByRole('button', { name: 'Create account' }).click();
});
```

It would pass if the button did nothing at all. It only proves the page did not fall over. The assertion is where the expected result lives, and without it there is no oracle.

## How your tests are checked here

Passing on a working app is the easy half. A test earns its keep on the day the app **breaks**. So "Check my suite" runs your tests twice over: once against the correct app, where they must pass, and then against copies of the app with one bug planted in each, where at least one test must **fail**. A bug your tests sail past is a bug that would have reached users.

This is a real technique called **mutation testing**, and it is the most honest measure there is of whether a test suite checks anything.
