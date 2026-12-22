Everything you have automated so far drove the application through its user interface. Those are **end-to-end** (E2E) tests. They are the most realistic kind, and also the slowest and most fragile. A healthy suite does not consist only of them.

## Three levels

**Unit tests** check one small piece of code, a function or a class, with nothing else involved. *Does `shippingFor(4999)` return 500 and `shippingFor(5000)` return 0?* They run in milliseconds, thousands per minute, and when one fails it points at a few lines of code.

**Integration tests** check that pieces work together: code with its database, a service with the API it calls. *Does saving an order write the right rows?* Slower, and a failure narrows things down to an area rather than a line.

**End-to-end tests** drive the whole running system the way a user does. *Can a customer add an item, apply a coupon, and see the right total?* They take seconds each, need everything deployed, and a failure could be caused by almost anything, including timing and test data.

## The pyramid

```
        /  E2E  \          few:   the critical user journeys
       /---------\
      / integration \      some:  the seams between parts
     /---------------\
    /      unit       \    many:  every rule and edge case
```

As you go up, each test covers more, costs more, runs slower, and tells you less about *where* the fault is. So:

- Check each **rule and boundary** at the lowest level that can see it. The eight combinations of a decision table belong in unit tests of the pricing function, not in eight browser tests.
- Use **end-to-end tests** for what only they can show: that the parts are wired together and a real journey works. A handful of journeys, not every variation.

## The ice-cream cone

Turn the pyramid upside down and you get a common failure: hundreds of UI tests, few unit tests, and a lot of manual checking on top. The suite takes hours, fails for unrelated reasons, and gets ignored. Teams end up there by automating their manual test cases one for one through the browser.

## What this means for a tester

When you find a bug or plan coverage, ask: **what is the cheapest test that would have caught this?** An off-by-one in the shipping threshold is a one-line unit test. You do not need to launch a browser to check arithmetic. Push for the test to live at that level, even if a developer is the one to write it, and keep your end-to-end suite small, fast and trusted.

The pyramid is a rule of thumb, not a law. Some systems are mostly glue between services and lean more on integration tests. The reasoning stays the same: prefer the fastest, most precise test that gives real confidence.
