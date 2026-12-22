Finding a bug is half the job. The other half is getting it fixed, and that depends almost entirely on the report. A developer who can reproduce a bug in two minutes will usually fix it. One who cannot will close it as "works for me".

## The parts of a good report

**Title.** One line that says *what* is wrong and *where*, specific enough to tell this bug from every other.

- Weak: `Coupon broken`
- Strong: `SAVE10 can be applied repeatedly, adding 10% discount each time`

**Steps to reproduce.** Numbered, one action per line, with exact values. Start from a known state. Someone who has never seen the feature should be able to follow them.

```
1. Open the cart with its default three items.
2. Type SAVE10 in the coupon field and press Apply.
3. Press Apply again.
```

**Expected result.** What should have happened, and ideally why: *"Coupon already applied" and the discount stays at $5.75. The requirement says the coupon can be applied once.*

**Actual result.** What did happen, stated as observation: *The discount doubles to $11.50.*

**Severity.** How bad the impact is. The next lesson covers this properly.

**Environment and evidence.** Browser, device, build number, a screenshot or recording. The practice form here skips these, but real reports need them.

## Rules that save everyone time

- **One bug per report.** Two bugs in one ticket means one gets fixed and the ticket gets closed.
- **Minimal steps.** Remove every step that is not needed to trigger the problem. Each extra step is a place for the reader to go wrong.
- **Facts, not theories or blame.** "The total is $57.5" is a fact. "The rounding code is sloppy" is a guess and an insult. Report what you saw.
- **Expected and actual must differ.** If you cannot state both clearly, you may not understand the bug yet, or it may not be one.

## Before you file

Check that it really violates a requirement or a reasonable user expectation, reproduce it once more from a fresh start, and search for an existing report. Duplicate and unconfirmable reports cost the team time and cost you credibility. The tester whose reports are always real gets their bugs fixed first.
