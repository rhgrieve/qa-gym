Written test cases check what you thought of in advance. **Exploratory testing** is how you find what nobody thought of: you design a test, run it, learn from the result, and let that decide the next test, all within minutes.

It is not random clicking. Good exploration is structured, and it is the single most productive way to find bugs in software you have not seen before.

## Start with a charter

A charter is one sentence that gives the session a target:

> Explore **the signup form** with **invalid and edge-case inputs** to discover **values it accepts that it should reject**.

Without one, an hour disappears and you cannot say what you covered.

## Use the requirements as a checklist of claims

Every line of a specification is a claim the software makes. Your job is to try to prove each one false. Take "Password must be 8 to 64 characters and include at least one number" and pull it apart with what you learned in Track 1:

- Partitions: too short, valid, too long, no number, empty
- Boundaries: 7, 8, 64 and 65 characters

Then go one field at a time. **Change one thing per attempt** and keep everything else valid. If you submit a bad email *and* a bad age together and see two errors, you have learned much less than from two separate attempts.

## Heuristics that keep finding bugs

- **Edges.** One below, on, and one above every limit.
- **Nothing.** Leave it empty. Leave it unticked. Submit straight away.
- **Too much.** Very long text, very large numbers.
- **Wrong kind.** Letters where numbers go, spaces only, symbols.
- **Almost right.** `sam@example` is nearly an email. Nearly-valid input slips through weak checks.
- **Skipped steps.** Do things out of order, or leave out a required one.

## Take notes as you go

Write down what you tried and what happened, especially anything odd. When you do find a bug you will need the exact steps, and "I think I typed something like…" is not a bug report. Notes also tell you, and your team, what was covered.

## When something looks wrong

Do it again. A bug you can reproduce on demand is worth ten you saw once. Then narrow it down: what is the smallest change from a working case that triggers it? That minimal case is what you will report in the next lesson.
