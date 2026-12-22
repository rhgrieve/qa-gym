Every team has more bugs than time. Two labels decide what gets fixed first, and they are often confused.

## Severity: how bad is it?

Severity measures **impact** when the bug happens. It is a technical judgement, and the tester usually makes it.

| Severity | Meaning | Example |
|---|---|---|
| **Critical** | Data loss, money lost, security hole, or a core function unusable with no workaround | Customers are charged for items they removed |
| **Major** | An important function is wrong or blocked, but there is a workaround or the reach is limited | Under-13s can create accounts |
| **Minor** | Something is wrong but the user can still do what they came to do | Total shows `$57.5` instead of `$57.50` |
| **Trivial** | Cosmetic, barely noticeable | A label is two pixels out of line |

Ask: *if this happens to a user, what do they lose?* Money, data, access and legal exposure push severity up. Annoyance alone does not.

## Priority: how soon should it be fixed?

Priority measures **urgency**. It is a business judgement, usually made by a product owner, and it weighs severity against how many users are affected, deadlines, reputation and the cost of the fix.

## They are independent

| | High priority | Low priority |
|---|---|---|
| **High severity** | Checkout fails for everyone | App crashes on a browser version used by 0.01% of customers |
| **Low severity** | Company name misspelled on the home page the day before launch | Typo in a help page few people open |

The misspelled name harms nobody's ability to use the product (low severity), and it will be fixed within the hour (high priority). The rare crash is severe for the person it hits, and may reasonably wait.

## Your job as a tester

Set severity honestly and give the evidence that lets someone else set priority: who is affected, how often, and whether there is a workaround. Do not inflate severity to get your bug noticed. When everything is Critical, the label stops meaning anything, and so does your judgement.
