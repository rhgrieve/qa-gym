# QA Gym

A site that teaches software testing by practice: test case design, manual testing and bug
reporting, then test automation. Static single-page app, no backend. Progress is stored in the
learner's browser.

## Run it

```bash
npm install
npm run dev        # http://127.0.0.1:5173
npm run test       # unit tests (Vitest)
npm run e2e        # browser tests against the production build (Playwright)
npm run build      # type-check and build into dist/
```

First time only, for the browser tests: `npx playwright install chromium`.

## How it works

- **Lessons** live in `src/content/<track>/<lesson>/`: `lesson.md` is the reading, `exercise.ts`
  holds the metadata, the exercise and the review questions. Folder names set the order. Adding a
  lesson needs no engine changes.
- **Four exercise types**, each graded in the browser (`src/engine/graders/`):
  - *design*: the learner writes test cases; rules check which partitions, boundaries or
    combinations are covered.
  - *bughunt*: the learner explores a practice app with seeded bugs and files reports. A report
    counts only if the bug was actually triggered and the right area is named.
  - *automation*: the learner writes Playwright-style tests. The suite must pass on the correct
    app and fail on each copy with one seeded bug (mutation-style grading).
  - *quiz*.
- **Practice apps** (`src/sandboxes/`): signup form, shopping cart, task list. Each takes a set of
  bug ids to switch on. `catalog.ts` describes their requirements and bugs.
- **Test runner** (`src/runner/`): practice apps render in `sandbox.html` inside an
  `<iframe sandbox="allow-scripts allow-forms">`, so learner code has no access to the site's
  storage. `pageApi.ts` is the `page` / `expect` API. `instrument.ts` adds guards to loops in
  learner code so an endless loop fails the test instead of freezing the page.
- **Progress** (`src/engine/progress.ts`): XP, sequential unlocking, per-skill mastery, and a
  spaced review queue (1, 3, 7, 14, 30 days).

## Hosting

The site is set up to deploy to Cloudflare Workers (static assets only) at `qa.rhg.sh`:

- `wrangler.jsonc` names the Worker, points it at `dist/` and declares the custom domain.
- `public/_headers` sets the response headers. The one that matters: the sandbox iframe has an
  opaque origin, so everything under `assets/` must be served with
  `Access-Control-Allow-Origin: *` or the practice apps will not load. `vite dev` and
  `vite preview` send it already.
- `.github/workflows/deploy.yml` runs the unit and browser tests on every push and pull request,
  and on `main` deploys the build that was tested. It needs a GitHub environment called
  `production` with two secrets: `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.

`dist/` is plain static files with hash routing, so any other static host works too, as long as it
sends the same header for `assets/`.

## Known limits

- A learner loop that catches the guard's error and keeps looping can still freeze the tab.
- A test that times out is not cancelled; its remaining steps may still run during the next test.
- Bug reports are matched by area, not by reading the text.
- No accounts or sync; export and import are on the Progress page.
