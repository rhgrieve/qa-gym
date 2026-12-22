Partitioning says any value in a group will do. Experience says otherwise: bugs gather at the **edges** of groups.

The reason is mundane. The rule "13 to 120" becomes code like `age >= 13 && age <= 120`. Type `>` instead of `>=`, or 12 instead of 13, and the program is wrong for exactly one value. A test with age 30 will never notice. These are **off-by-one errors**, and they are among the most common bugs there are.

## Boundary value analysis

For every edge of a range, test the value **on** the boundary and the value **just outside** it:

| | Just outside | On the boundary |
|---|---|---|
| Lower edge (13) | 12 → rejected | 13 → accepted |
| Upper edge (120) | 121 → rejected | 120 → accepted |

Four values, and between them they catch every off-by-one mistake a developer can make at either end.

Add one ordinary value from the middle (say 30) so you also know the normal case works, and you have five tests that are worth more than five hundred picked at random.

## "Just outside" depends on the smallest step

For whole numbers, one below 13 is 12. For money in cents, one below $50.00 is $49.99. For a text field limited to 20 characters, the boundaries are lengths 20 and 21. Always ask: what is the smallest step this value can take?

## Boundaries hide in requirements

Look for the words that create edges: *at least, up to, more than, fewer than, between, maximum, minimum, from … to, or more*. "Free shipping on orders of $50 or more" has a boundary at exactly $50.00. Is $50.00 itself free? The wording says yes. That one value is where the developer and the requirement are most likely to disagree.

## Putting the two techniques together

Partitions tell you **which groups** to test. Boundaries tell you **which values** to pick from them. In practice you use both at once: choose your representative for each partition at its edge.
