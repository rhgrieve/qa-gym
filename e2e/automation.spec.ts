import { expect, test } from '@playwright/test';
import firstTest from '../src/content/3-first-automation/01-first-test/exercise';
import locators from '../src/content/3-first-automation/02-locators/exercise';
import assertions from '../src/content/3-first-automation/03-assertions/exercise';
import waiting from '../src/content/3-first-automation/04-waiting/exercise';
import pageObjects from '../src/content/4-automation-practice/01-page-objects/exercise';
import isolation from '../src/content/4-automation-practice/02-isolation/exercise';
import { sandbox, setCode, unlockAll } from './helpers';

const lessons = [firstTest, locators, assertions, waiting, pageObjects, isolation];

test.beforeEach(async ({ page }) => unlockAll(page));

// Every automation lesson ships a reference solution and a deliberately weak one. The reference
// must score 100% in the real in-browser runner, and the weak one (usually the starter) must not.
for (const lesson of lessons) {
  const ex = lesson.exercise;
  if (ex.type !== 'automation') throw new Error('expected an automation exercise');

  test(`${lesson.id}: the weak suite does not pass`, async ({ page }) => {
    await page.goto(`/#/lesson/${lesson.id}`);
    await expect(sandbox(page).getByRole('heading', { level: 1 })).toBeVisible();
    await setCode(page, ex.weak);
    await page.getByRole('button', { name: 'Check my suite' }).click();
    await expect(page.getByRole('heading', { name: /Suite check: \d+%/ })).toBeVisible({ timeout: 60_000 });
    await expect(page.getByRole('heading', { name: 'Suite check: 100%' })).toBeHidden();
    await expect(page.getByText('Not there yet.')).toBeVisible();
  });

  test(`${lesson.id}: the reference solution scores 100%`, async ({ page }) => {
    await page.goto(`/#/lesson/${lesson.id}`);
    await expect(sandbox(page).getByRole('heading', { level: 1 })).toBeVisible();
    await setCode(page, ex.solution);

    await page.getByRole('button', { name: 'Run tests' }).click();
    await expect(page.getByRole('heading', { name: 'Test run on the working app' })).toBeVisible({ timeout: 30_000 });
    await expect(page.locator('.tests li.fail')).toHaveCount(0);

    await page.getByRole('button', { name: 'Check my suite' }).click();
    await expect(page.getByRole('heading', { name: 'Suite check: 100%' })).toBeVisible({ timeout: 60_000 });
    await expect(page.getByText('Lesson complete with 100%.')).toBeVisible();
  });
}

test('the runner reports failures with a useful message', async ({ page }) => {
  await page.goto('/#/lesson/first-test');
  await setCode(
    page,
    `test('wrong text', async ({ page }) => {
  await expect(page.getByRole('heading')).toHaveText('Nope');
});
test('strict', async ({ page }) => {
  await page.getByRole('textbox').fill('x');
});
test('forgot await', async ({ page }) => {
  expect(page.getByLabel('Email').inputValue()).toBe('');
});`,
  );
  await page.getByRole('button', { name: 'Run tests' }).click();
  const results = page.locator('.tests li');
  await expect(results).toHaveCount(3, { timeout: 30_000 });
  await expect(results.nth(0)).toContainText('to have text "Nope"');
  await expect(results.nth(0)).toContainText('Received: "Create your account"');
  await expect(results.nth(1)).toContainText('matched 3 elements');
  await expect(results.nth(2)).toContainText('Did you forget to await');
});

test('the runner reports code that does not parse', async ({ page }) => {
  await page.goto('/#/lesson/first-test');
  await setCode(page, 'test("broken", async ({ page }) => {');
  await page.getByRole('button', { name: 'Run tests' }).click();
  await expect(page.getByText('Your code could not be loaded')).toBeVisible();
});

test('an endless loop in learner code is stopped and reported, and the site stays usable', async ({ page }) => {
  await page.goto('/#/lesson/first-test');
  await expect(sandbox(page).getByRole('heading', { level: 1 })).toBeVisible();
  await setCode(
    page,
    `test('never ends', async () => { while (true) {} });
test('next test still runs', async ({ page }) => {
  let n = 0;
  for (let i = 0; i < 1000; i++) n += i;
  expect(n).toBe(499500);
  await expect(page.getByRole('heading')).toHaveText('Create your account');
});`,
  );
  await page.getByRole('button', { name: 'Run tests' }).click();
  const results = page.locator('.tests li');
  await expect(results).toHaveCount(2, { timeout: 20_000 });
  await expect(results.nth(0)).toContainText('A loop ran for more than 1.5 seconds without pausing');
  await expect(results.nth(1)).toHaveClass('ok');

  // A loop outside any test is caught while the code loads.
  await setCode(page, 'for (;;) {}');
  await page.getByRole('button', { name: 'Run tests' }).click();
  await expect(page.locator('.run-error')).toContainText('A loop ran for more than', { timeout: 20_000 });
});

test('learner code cannot read the site storage', async ({ page }) => {
  await page.goto('/#/lesson/first-test');
  await setCode(
    page,
    `test('storage is out of reach', async () => {
  let blocked = false;
  try { window.parent.localStorage.getItem('qa-gym:progress'); } catch { blocked = true; }
  expect(blocked).toBe(true);
  let own = false;
  try { localStorage.getItem('x'); } catch { own = true; }
  expect(own).toBe(true);
});`,
  );
  await page.getByRole('button', { name: 'Run tests' }).click();
  await expect(page.locator('.tests li.ok')).toHaveCount(1, { timeout: 20_000 });
});
