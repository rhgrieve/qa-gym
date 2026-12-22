A developer says your bug is fixed. Two different jobs follow, and skipping either is how bugs come back.

## Retesting: is the bug gone?

**Retesting** (also called confirmation testing) means running the **exact steps from the bug report** against the new build and checking that the expected result now happens.

- Use the original steps and values, not something similar.
- Then try close variations. If "apply SAVE10 twice" was fixed, try three times, and try `save10` in lower case. Fixes are often narrower than the bug.
- If it still fails, reopen the report with what you saw. "Fixed" in the release notes is a claim, and you test claims.

## Regression testing: did the fix break something else?

A **regression** is something that used to work and no longer does. Every change to code risks one, because code is connected in ways that are not visible from the outside. A fix to the coupon logic can break the totals. A fix to the totals can break removing an item.

**Regression testing** is re-running tests on things that were *not* supposed to change, to check that they did not.

## You cannot re-run everything by hand

So choose by risk:

1. **Near the change.** Features that share code or data with what was fixed. A coupon fix means retesting discounts, subtotal, shipping and total.
2. **The critical paths.** Whatever the business cannot afford to have broken: sign in, pay, save. These get checked on every release whatever changed. A short pass over them is called a **smoke test**.
3. **Where bugs have clustered before.** Bug-prone areas stay bug-prone.

## Why this leads to automation

Regression tests are the same checks, repeated on every release, forever. People are poor at that: it is slow, dull, and attention slips on the fortieth repetition. Machines are good at it. That is the real reason test automation exists, and it is what the next two tracks teach: turn stable, repeatable checks into code so that human testers can spend their time exploring.
