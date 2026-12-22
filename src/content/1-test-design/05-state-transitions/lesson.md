Some software gives a different answer to the same input depending on what happened earlier. Pressing **Complete** on a task that is in progress finishes it. Pressing it on a task nobody has started should not be possible at all. The input is the same; the **state** is different.

When behaviour depends on history, test with a **state model**.

## Drawing the model

List the states, then the actions that move between them. For a simple task tracker:

```
            Start                Complete
  To do ──────────▶ In progress ──────────▶ Done
    ▲                                         │
    └─────────────────────────────────────────┘
                     Reopen
```

Three states, three allowed transitions. That drawing is your oracle.

## Two kinds of test

**Valid transitions.** Every arrow gets at least one test: put the task in the starting state, perform the action, check it lands in the right state.

**Invalid transitions.** Every state/action pair with **no arrow** is a test too. Three states and three actions make nine pairs. Three have arrows. The other six should all be impossible: the button is absent or disabled, or the action is refused.

Lay the pairs out as a table and nothing gets forgotten:

| State | Start | Complete | Reopen |
|---|---|---|---|
| To do | → In progress | not possible | not possible |
| In progress | not possible | → Done | not possible |
| Done | not possible | not possible | → To do |

Invalid transitions are where state bugs live. Developers build the arrows on purpose. The missing arrows only stay missing if someone thought to block them: completing an order that was never paid for, editing a document after it was approved, refunding a refund.

## Where the transition lands matters

A valid transition has two ways to be wrong: it can be refused, or it can land in the **wrong state**. "Reopen" that sends a Done task to In progress instead of To do looks like it worked. Always assert the resulting state, not just that something changed.

## When to reach for this technique

Look for words like *status*, *step*, *stage*, *mode*, *workflow*, *draft/published*, *locked*, or any screen where the available buttons change. Logins, checkouts, orders, subscriptions and approvals are all state machines.
