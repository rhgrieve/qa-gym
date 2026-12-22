A test suite that runs only when someone remembers to run it protects nothing. The last step is to make running it automatic.

## Continuous integration

**Continuous integration (CI)** is a service that watches the code repository. Every time someone proposes a change, it builds the software on a clean machine, runs the tests, and reports the result on the change itself: green or red.

The point is **fast feedback at the moment it is cheapest to act on**. A bug caught minutes after it was written, by the person who wrote it, with the change still in their head, costs almost nothing. The same bug found three weeks later in a release candidate costs an investigation.

## A pipeline, fastest first

CI runs stages in order and stops at the first failure:

1. **Static checks** (formatting, linting, type checks): seconds
2. **Unit tests**: seconds to a couple of minutes
3. **Integration tests**: minutes
4. **End-to-end tests**: the slowest, often just a smoke set on every change and the full set before release or overnight

Cheap, precise checks go first so that most mistakes are reported within a minute or two. This is the test pyramid again, expressed as time.

## Keeping the pipeline trusted

A pipeline is worth exactly as much as the team's belief in it.

- **Red means stop.** A failing pipeline blocks the change until it is fixed. If people can merge over red, the tests are decoration.
- **No "just rerun it".** A test that passes on a retry is flaky, and it is hiding either a timing assumption or a real intermittent bug. Quarantine it out of the blocking set at once, fix it within days, and put it back. Automatic retries that hide flakiness are a loan at a terrible rate.
- **Keep it fast.** If feedback takes an hour, people stop waiting for it and batch up changes, which makes failures harder to diagnose. Run tests in parallel (which needs independent tests, as in the last lesson) and move checks down the pyramid.
- **Make failures easy to read.** Clear test names, the assertion message, and for browser tests a screenshot, video or trace attached to the failed run. The person looking should be able to tell what broke without rerunning anything locally.

## What CI does not replace

Automated checks confirm what you already thought to check. They do not notice that a page is confusing, that a new feature has an unhandled case, or that two requirements contradict each other. That still takes a person exploring with a charter, as in Track 2.

A mature team uses both: automation holds the ground already won, so that every change is checked against everything known, and people spend their time on what is new and uncertain.

That is the whole path: choose good tests, find and report what is broken, automate the checks worth repeating, and run them on every change. You now have the foundations of all four.
