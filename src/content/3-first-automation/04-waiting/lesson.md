A test that sometimes passes and sometimes fails, with no change to the code, is called **flaky**. Flaky tests are the main reason automation projects fail: people learn to rerun and ignore failures, and then real bugs are ignored with them.

The most common cause is **timing**.

## The problem

Modern apps do things in the background. You press Add; the app sends the task to a server; the task appears when the server answers. That might take 50 milliseconds or two seconds.

A test runs much faster than a person. It presses Add and looks at the list immediately, before the answer has arrived, and finds it empty.

## The wrong fix: sleeping

```js
await page.getByRole('button', { name: 'Add' }).click();
await page.waitForTimeout(400);                 // "should be enough"
const count = await page.getByRole('listitem').count();
expect(count).toBe(1);
```

A fixed pause is wrong in both directions:

- **Too short** on a slow day (busy server, loaded CI machine), and the test fails though the app is fine.
- **Too long** every other day. Add two seconds to each of 500 tests and the suite takes seventeen minutes longer for nothing.

Raising the number only makes failures rarer and the suite slower. It never makes the test correct.

## The right fix: wait for the condition

State **what you are waiting for** and let the tool poll until it is true:

```js
await page.getByRole('button', { name: 'Add' }).click();
await expect(page.getByRole('listitem')).toHaveCount(1);
```

Assertions on a locator **retry automatically** until they pass or a timeout runs out (2 seconds here, 5 in Playwright by default). The test moves on the instant the row appears: fast when the app is fast, patient when it is slow.

## The trap in the first example

Look again at these two lines:

```js
const count = await page.getByRole('listitem').count();
expect(count).toBe(1);
```

`count()` reads the page **once**, at that moment, and hands back a plain number. `expect(number)` has nothing to retry. Compare `expect(locator).toHaveCount(1)`, which keeps the locator and can look again.

The rule: **pass the locator to `expect`, not a value you pulled out of it.**

## Other causes of flakiness

Timing is the biggest. You will meet two more in the next track: tests that depend on each other, and tests that depend on shared data. The cure is always the same kind of thing: remove the assumption, do not paper over it with a retry.
