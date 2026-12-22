import { expect, test } from '@playwright/test';
import partitions from '../src/content/1-test-design/02-partitions/exercise';
import anatomy from '../src/content/1-test-design/01-anatomy/exercise';
import { sandbox, unlockAll } from './helpers';

test('a new learner completes the first lesson and unlocks the second', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Learn testing by doing it.');
  await expect(page.getByText('0 of 17 lessons done')).toBeVisible();

  // The second lesson is locked until the first is done.
  await page.goto('/#/lesson/partitions');
  await expect(page.getByText('This lesson opens when you finish')).toBeVisible();

  await page.goto('/');
  await page.getByRole('link', { name: 'Start the first lesson' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Anatomy of a test case');

  if (anatomy.exercise.type !== 'quiz') throw new Error('expected a quiz');
  for (const q of anatomy.exercise.questions) {
    await page.getByRole('group', { name: q.prompt }).getByRole('radio', { name: q.choices[q.answer] }).check();
  }
  await page.getByRole('button', { name: 'Check answers' }).click();
  await expect(page.getByText('5 of 5 correct')).toBeVisible();
  await expect(page.getByText('Lesson complete with 100%.')).toBeVisible();
  await expect(page.getByTitle('Experience points')).toHaveText('150 XP');

  await page.getByRole('link', { name: 'Next: Equivalence partitioning' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Equivalence partitioning');

  // Progress survives a reload.
  await page.goto('/');
  await page.reload();
  await expect(page.getByText('1 of 17 lessons done')).toBeVisible();
  await expect(page.getByRole('link', { name: /Continue: Equivalence partitioning/ })).toBeVisible();
});

test('a failed quiz does not complete the lesson', async ({ page }) => {
  await page.goto('/#/lesson/anatomy');
  if (anatomy.exercise.type !== 'quiz') throw new Error('expected a quiz');
  for (const q of anatomy.exercise.questions) {
    const wrong = (q.answer + 1) % q.choices.length;
    await page.getByRole('group', { name: q.prompt }).getByRole('radio', { name: q.choices[wrong] }).check();
  }
  await page.getByRole('button', { name: 'Check answers' }).click();
  await expect(page.getByText('0 of 5 correct')).toBeVisible();
  await expect(page.getByText('Not there yet.')).toBeVisible();
  await page.goto('/#/lesson/partitions');
  await expect(page.getByText('This lesson opens when you finish')).toBeVisible();
});

test('design exercise: weak cases get hints, the reference set gets full coverage', async ({ page }) => {
  await unlockAll(page);
  await page.goto('/#/lesson/partitions');
  if (partitions.exercise.type !== 'design') throw new Error('expected a design exercise');
  const { reference } = partitions.exercise;

  // Three valid ages: one partition covered, two rows that add nothing.
  for (const [i, age] of ['20', '30', '40'].entries()) {
    await page.getByLabel(`Case ${i + 1}: Value typed into Age`).fill(age);
    await page.getByLabel(`Case ${i + 1}: Result`).selectOption('Accepted');
  }
  await page.getByRole('button', { name: 'Check my cases' }).click();
  await expect(page.getByRole('heading', { name: 'Coverage: 1 of 7' })).toBeVisible();
  await expect(page.getByText('2 cases add nothing new.')).toBeVisible();
  await expect(page.getByText('Not there yet.')).toBeVisible();

  // A wrong expected result is called out.
  await page.getByLabel('Case 2: Value typed into Age').fill('5');
  await page.getByRole('button', { name: 'Check my cases' }).click();
  await expect(page.getByText('Wrong expected result', { exact: true })).toBeVisible();

  for (let i = 3; i < reference.length; i++) await page.getByRole('button', { name: 'Add a case' }).click();
  for (const [i, row] of reference.entries()) {
    await page.getByLabel(`Case ${i + 1}: Value typed into Age`).fill(row.age);
    await page.getByLabel(`Case ${i + 1}: Result`).selectOption(row.result);
  }
  await page.getByRole('button', { name: 'Check my cases' }).click();
  await expect(page.getByRole('heading', { name: 'Coverage: 7 of 7' })).toBeVisible();
  await expect(page.getByText('Full coverage with a lean set of cases.')).toBeVisible();
  await expect(page.getByText('Lesson complete with 100%.')).toBeVisible();
});

test('bug hunt: reports count only for bugs the learner actually triggered', async ({ page }) => {
  await unlockAll(page);
  await page.goto('/#/lesson/exploratory');
  const app = sandbox(page);
  await expect(app.getByRole('heading', { name: 'Create your account' })).toBeVisible();

  const file = async (title: string, area: string, severity: string) => {
    await page.getByLabel('Title').fill(title);
    await page.getByLabel('Area').selectOption(area);
    await page.getByLabel('Severity').selectOption(severity);
    await page.getByLabel('Steps to reproduce').fill('1. Fill the form with valid values except the one named\n2. Press Create account');
    await page.getByLabel('Expected result').fill('The field shows an error');
    await page.getByLabel('Actual result').fill('The account is created');
    await page.getByRole('button', { name: 'Add report' }).click();
  };

  // Filed without ever triggering it: not confirmed.
  await file('Age 12 is accepted by the form', 'Age', 'Major');
  await page.getByRole('button', { name: 'Submit reports' }).click();
  await expect(page.getByRole('heading', { name: '0 of 4 seeded bugs found (need 2)' })).toBeVisible();
  await expect(page.getByText('Could not confirm.')).toBeVisible();

  const signUp = async (over: { age?: string; password?: string }) => {
    await app.getByLabel('Email').fill('sam@example.com');
    await app.getByLabel('Password').fill(over.password ?? 'correct-horse-1');
    await app.getByLabel('Age').fill(over.age ?? '30');
    await app.getByLabel('I accept the terms').check();
    await app.getByRole('button', { name: 'Create account' }).click();
    await expect(app.getByRole('status')).toContainText('Welcome');
    await page.getByRole('button', { name: 'Reset app' }).click();
    await expect(app.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  };

  await signUp({ age: '12' });
  await signUp({ password: 'abcdef1' });
  await file('A 7 character password is accepted', 'Password', 'Minor');
  await page.getByRole('button', { name: 'Submit reports' }).click();

  await expect(page.getByRole('heading', { name: '2 of 4 seeded bugs found (need 2)' })).toBeVisible();
  await expect(page.getByText('Confirmed: Age 12 is accepted, one below the minimum.')).toBeVisible();
  await expect(page.getByText('we rated this Major')).toBeVisible();
  await expect(page.getByText('Missed: The form submits without the terms box ticked.')).toBeVisible();
  await expect(page.getByText(/Lesson complete with 9\d%\./)).toBeVisible();

  // Reports and triggered bugs survive a reload.
  await page.reload();
  await expect(page.getByText('A 7 character password is accepted')).toBeVisible();
  await page.getByRole('button', { name: 'Submit reports' }).click();
  await expect(page.getByRole('heading', { name: '2 of 4 seeded bugs found (need 2)' })).toBeVisible();
});

test('review: due questions come back and are rescheduled', async ({ page }) => {
  const q = anatomy.review[0];
  await page.addInitScript((qid) => {
    const due = new Date(Date.now() - 1000).toISOString();
    localStorage.setItem(
      'qa-gym:progress',
      JSON.stringify({
        version: 1,
        xp: 150,
        unlockAll: false,
        lessons: { anatomy: { best: 1, attempts: 1, completedAt: due } },
        reviews: { [qid]: { qid, lessonId: 'anatomy', due, stage: 0 } },
      }),
    );
  }, q.id);
  await page.goto('/');
  await page.getByRole('link', { name: /^Review/ }).click();
  await expect(page.getByText('Question 1 of 1')).toBeVisible();
  await page.getByRole('radio', { name: q.choices[q.answer] }).check();
  await expect(page.getByText(q.explain)).toBeVisible();
  await page.getByRole('button', { name: 'Finish' }).click();
  await expect(page.getByText('1 of 1 correct.')).toBeVisible();
  await expect(page.getByTitle('Experience points')).toHaveText('160 XP');
  const stage = await page.evaluate((qid) => JSON.parse(localStorage.getItem('qa-gym:progress')!).reviews[qid].stage, q.id);
  expect(stage).toBe(1);
});

test('progress page shows mastery and can reset', async ({ page }) => {
  await unlockAll(page);
  await page.goto('/#/progress');
  await expect(page.getByRole('meter', { name: 'Test design mastery' })).toHaveAttribute('aria-valuenow', '0');
  await expect(page.getByRole('checkbox', { name: /Unlock every lesson/ })).toBeChecked();
  page.on('dialog', (d) => d.accept());
  await page.getByRole('button', { name: 'Reset progress' }).click();
  await expect(page.getByText('Progress reset.')).toBeVisible();
  await expect(page.getByRole('checkbox', { name: /Unlock every lesson/ })).not.toBeChecked();
});
