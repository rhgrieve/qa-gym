The assertion is the part of a test that can catch a bug. Everything else is setup. A suite's value comes down to **what it asserts, and how precisely**.

## Weak assertions pass when they should not

Suppose the rule is "ages under 13 are rejected with the message *Age must be a whole number from 13 to 120.*" Compare:

```js
// Weak: passes if ANY error appears, including the wrong one
await expect(page.getByRole('alert')).toBeVisible();

// Strong: this exact message, for this reason
await expect(page.getByRole('alert')).toHaveText('Age must be a whole number from 13 to 120.');
```

If you submitted age 12 with an email typo by accident, the weak version passes on the email error and tells you nothing about age.

## Choose the input so only one thing can cause the result

This is "change one thing" from exploratory testing, in code. To test the age rule, make **every other field valid**. Then the only possible reason for an error is the age.

A helper keeps that readable:

```js
async function signUp(page, overrides = {}) {
  const data = { email: 'sam@example.com', password: 'correct-horse-1', age: '30', terms: true, ...overrides };
  await page.getByLabel('Email').fill(data.email);
  await page.getByLabel('Password').fill(data.password);
  await page.getByLabel('Age').fill(data.age);
  if (data.terms) await page.getByLabel('I accept the terms').check();
  await page.getByRole('button', { name: 'Create account' }).click();
}

test('age 12 is rejected', async ({ page }) => {
  await signUp(page, { age: '12' });
  await expect(page.getByRole('alert')).toHaveText('Age must be a whole number from 13 to 120.');
});
```

Each test now states the one thing that is different about it.

## Your Track 1 skills pick the values

Which ages should the suite try? Not 5 and 30. A developer who wrote `age > 11` instead of `age >= 13` is caught only by **12**. A password check that allows 7 characters is caught only by a **7-character** password. Boundary values are where automated tests earn their keep, exactly as with manual ones.

Test both sides: 12 rejected **and** 13 accepted. A suite that only checks rejections would pass on a form that rejects everybody.

## One behaviour per test

Keep each test to one rule, with a name that says which. When `age 12 is rejected` fails, the name alone tells you what broke. When `signup validation works` fails, you have to go digging.
