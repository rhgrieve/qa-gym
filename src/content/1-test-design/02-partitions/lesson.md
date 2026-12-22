An age field accepts whole numbers from 13 to 120. You could test 30, 31, 32, 33… but if 30 works, 31 almost certainly works too, because the software treats them the same way. Testing both buys you nothing.

**Equivalence partitioning** turns that observation into a method.

## The method

1. Split all possible inputs into groups (**partitions**) that the software should treat the same way.
2. Test **one value from each group**.

If one value in a group passes, assume the rest do. If one fails, assume the rest might.

## Valid and invalid partitions

For the age field the obvious groups are:

| Partition | Example | Should be |
|---|---|---|
| Valid age | 30 | Accepted |
| Too low | 5 | Rejected |
| Too high | 200 | Rejected |

Beginners stop there. But "all possible inputs" is wider than "all numbers". A text box takes anything a keyboard can type:

- Nothing at all
- Text that is not a number: `abc`
- A decimal: `14.5`
- A negative number: `-3`

Each of these can go down a different path in the code, and each has broken real systems. The invalid partitions are usually where the bugs are, because developers spend most of their attention on the path where everything goes right.

## How to find partitions

Ask of every input: what **kinds** of value could arrive here? Think about type (number, text, empty), range (below, inside, above), format, and anything the requirement mentions by name. When two values would make you say "that is the same test again", they are in the same partition.

## The discipline

One value per partition also means **not** writing five tests from the same partition. Extra tests feel thorough, but each one costs time to run and maintain forever, and finds nothing the first did not.
