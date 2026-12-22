So far each test looked at one input. Real rules combine several, and the bugs hide in the **combinations**: each condition works alone, and a pair of them together does not.

## A decision table

Take two rules from a shopping cart:

- Coupon `SAVE10` gives 10% off.
- Shipping is free when the subtotal **after discount** is $50.00 or more. Otherwise it is $5.00.

List the **conditions** as questions with yes/no answers, then write a column for each combination and work out the **outcome**:

| | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| Valid coupon? | No | No | Yes | Yes |
| After-discount subtotal ≥ $50? | No | Yes | No | Yes |
| **Discount** | None | None | 10% | 10% |
| **Shipping** | $5.00 | Free | $5.00 | Free |

Two conditions give 2 × 2 = 4 columns. Each column is one test case. Three conditions would give 8, four would give 16.

## Why writing the table is worth it

Filling in every cell forces you to answer questions nobody asked when the rules were written. Look at column 3. A $52.00 order qualifies for free shipping. Apply the coupon and it becomes $46.80, which does not. Should the customer now pay shipping? The rule says yes: the threshold is judged **after** the discount. A developer who checked the subtotal before the discount would get every other column right and this one wrong.

That is the pattern to hunt for: an input where one rule **changes the answer to another rule**. A table makes those cases visible; testing each rule on its own never reaches them.

## Keeping the table small

- Merge columns where a condition cannot matter. If an empty cart always costs nothing, you do not need a column for every coupon state with an empty cart.
- Treat an unrecognised coupon code as its own thing to check once: it should behave exactly like having no coupon.

## From table to tests

For each column pick concrete values that make its conditions true. Where a condition has a boundary, pick values near it. Column 3 with a subtotal of $52.00 is a far sharper test than column 3 with $10.00, even though both satisfy the table.
