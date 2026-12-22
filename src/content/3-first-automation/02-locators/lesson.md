Before a test can click or check anything it has to **find** it. How you find elements decides whether your suite survives the next redesign.

## The brittle way

Every element can be reached with a CSS selector that describes its position in the page:

```js
await page.locator('form > div:nth-child(2) > input').fill('sam@example.com');
await page.locator('.btn-primary').click();
```

This works today. Then a designer wraps the fields in a new container, or renames a class, and every test using those selectors fails, **although the app still works perfectly**. Nobody trusts a suite that cries wolf, and a suite nobody trusts is soon ignored or deleted.

Tests like these are coupled to **how the page is built**. Users do not care how the page is built.

## The resilient way: find things like a user does

A user finds the email field by its label and the button by the words on it. So should a test:

```js
await page.getByLabel('Email').fill('sam@example.com');
await page.getByRole('button', { name: 'Create account' }).click();
```

These keep working through any redesign that keeps the form usable. And if someone removes the label or changes the button to say something else, the test fails, which is correct, because a user would be affected too.

## Order of preference

1. **`getByRole`** with a name: buttons, links, headings, checkboxes, alerts. This is how assistive technology sees the page, so it doubles as an accessibility check.
2. **`getByLabel`** for form fields.
3. **`getByText`** for other visible content.
4. **`getByTestId`** when nothing user-visible identifies the element. It needs a `data-testid` attribute added to the app for the purpose. It is stable, though it checks nothing about what the user sees.
5. **CSS selectors** only as a last resort.

## Strictness

If a locator matches several elements and you try to click it, which one did you mean? Here, as in Playwright, that is an error rather than a guess. Narrow it down:

```js
page.getByRole('listitem').filter({ hasText: 'Buy milk' })   // the row about milk
  .getByRole('button', { name: 'Delete' })                    // its Delete button
```

Chaining like this reads the way you would describe it to a person: "the Delete button in the Buy milk row".
