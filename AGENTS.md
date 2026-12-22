# QA Gym

Static Vite + React + TypeScript site that teaches QA. See README.md for the architecture.

- Public repo: `github.com/rhgrieve/qa-gym`. Keep machine names, addresses and anything personal out of it.
- Needs Node 22 or newer.
- Before finishing a change run `npm run test` and `npm run e2e`. The e2e suite builds the site and
  proves every automation lesson's reference solution scores 100% in the real runner.
- On a headless machine, check UI changes with Playwright screenshots (`screenshots/` is gitignored).
- Every lesson's `exercise.ts` must ship a reference solution that passes and a weak one that does not.
- The sandbox iframe must keep `sandbox="allow-scripts allow-forms"` with no `allow-same-origin`.
- Lesson text is plain and direct. No emoji in the UI (the machine has no emoji font, and neither do some users).
