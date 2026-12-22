import type { SandboxId, SeededBug } from '../engine/types';

export interface SandboxInfo {
  title: string;
  /** The requirements, as the learner sees them. Markdown. */
  spec: string;
  /** Areas a bug report can be filed against. */
  areas: string[];
  bugs: Record<string, SeededBug>;
}

/** Pure data about each practice app. Kept free of React so graders and tests can import it. */
export const SANDBOXES: Record<SandboxId, SandboxInfo> = {
  signup: {
    title: 'Signup form',
    spec: `
- **Email** is required and must look like \`name@domain.tld\`.
- **Password** must be 8 to 64 characters and include at least one number.
- **Age** must be a whole number from 13 to 120.
- The **terms** box must be ticked.
- Each invalid field shows its own error message. Nothing is created until every field is valid.
- A successful signup replaces the form with \`Welcome, <email>!\`
`,
    areas: ['Email', 'Password', 'Age', 'Terms', 'Submit', 'Welcome message'],
    bugs: {
      'email-at': {
        area: 'Email',
        severity: 'Minor',
        summary: 'An email with no dot after the @ is accepted.',
        repro: 'Enter "sam@example" as the email with everything else valid, then submit.',
      },
      'pw-min': {
        area: 'Password',
        severity: 'Major',
        summary: 'A 7-character password is accepted.',
        repro: 'Enter the password "abcdef1" (7 characters) with everything else valid, then submit.',
      },
      'age-lower': {
        area: 'Age',
        severity: 'Major',
        summary: 'Age 12 is accepted, one below the minimum.',
        repro: 'Enter age 12 with everything else valid, then submit.',
      },
      'terms-skip': {
        area: 'Terms',
        severity: 'Major',
        summary: 'The form submits without the terms box ticked.',
        repro: 'Fill every field correctly, leave the terms box unticked, then submit.',
      },
      'no-success': {
        area: 'Submit',
        severity: 'Critical',
        summary: 'Submitting a valid form does nothing.',
        repro: 'Fill every field correctly, tick the terms box, then submit.',
      },
      'welcome-wrong': {
        area: 'Welcome message',
        severity: 'Minor',
        summary: 'The welcome message says "undefined" instead of the email.',
        repro: 'Complete a valid signup and read the welcome message.',
      },
    },
  },
  cart: {
    title: 'Shopping cart',
    spec: `
- Quantity per item is **1 to 10**. The minus button is disabled at 1 and the plus button at 10.
- Line total = price × quantity. Subtotal = the sum of line totals for items still in the cart.
- Coupon **SAVE10** takes 10% off the subtotal. Codes are not case sensitive. It can be applied once.
- Shipping is **$5.00**, and **free when the subtotal after discount is $50.00 or more**.
- Total = subtotal − discount + shipping.
- Every amount is shown with two decimal places.
- Removing an item takes it out of the list and out of every amount.
`,
    areas: ['Quantity', 'Coupon', 'Shipping', 'Remove item', 'Order total'],
    bugs: {
      'qty-zero': {
        area: 'Quantity',
        severity: 'Major',
        summary: 'Quantity can be reduced to 0.',
        repro: 'With an item at quantity 1, press its minus button.',
      },
      'qty-max': {
        area: 'Quantity',
        severity: 'Minor',
        summary: 'Quantity can be raised to 11.',
        repro: 'Press plus on one item until it passes 10.',
      },
      'coupon-stack': {
        area: 'Coupon',
        severity: 'Critical',
        summary: 'Applying SAVE10 again adds another 10% discount each time.',
        repro: 'Apply SAVE10, then apply it a second time and watch the discount.',
      },
      'coupon-case': {
        area: 'Coupon',
        severity: 'Minor',
        summary: 'The coupon is rejected unless typed in capitals.',
        repro: 'Apply the coupon as "save10".',
      },
      'ship-threshold': {
        area: 'Shipping',
        severity: 'Minor',
        summary: 'Shipping is charged when the subtotal is exactly $50.00.',
        repro: 'Remove the pen set and set the notebook to 2, giving a subtotal of exactly $50.00.',
      },
      'ship-prediscount': {
        area: 'Shipping',
        severity: 'Major',
        summary: 'Free shipping is decided before the discount is taken off.',
        repro: 'Remove the notebook (subtotal $52.50), then apply SAVE10. $47.25 is under $50.00, so shipping should be charged.',
      },
      'remove-total': {
        area: 'Remove item',
        severity: 'Critical',
        summary: 'A removed item is still charged for.',
        repro: 'Remove any item and compare the subtotal with the items left.',
      },
      rounding: {
        area: 'Order total',
        severity: 'Minor',
        summary: 'The total drops trailing zeros, for example $57.5.',
        repro: 'Look at the total for the default cart.',
      },
    },
  },
  tasks: {
    title: 'Task list',
    spec: `
- **Add** saves a task to the server. While it saves, \`Saving…\` is shown. The server can be slow.
- A blank title is rejected with \`Enter a task title.\`
- A new task starts as **To do**. **Start** moves it to **In progress**, **Complete** to **Done**, and **Reopen** back to **To do**.
- The counter shows how many tasks are not Done, as \`1 open task\` or \`N open tasks\`.
- **Show** filters the list: All, Open (not Done), or Done.
- **Delete** removes that task and no other.
`,
    areas: ['Add task', 'Saving', 'Task states', 'Open counter', 'Filter', 'Delete'],
    bugs: {
      whitespace: {
        area: 'Add task',
        severity: 'Minor',
        summary: 'A title made only of spaces is accepted.',
        repro: 'Type three spaces as the title and press Add.',
      },
      'save-dup': {
        area: 'Saving',
        severity: 'Major',
        summary: 'Each task is saved twice.',
        repro: 'Add one task and count the rows once saving finishes.',
      },
      reopen: {
        area: 'Task states',
        severity: 'Major',
        summary: 'Reopen moves a task to In progress instead of To do.',
        repro: 'Add a task, Start it, Complete it, then Reopen it.',
      },
      'counter-stale': {
        area: 'Open counter',
        severity: 'Major',
        summary: 'The counter does not go down when a task is completed.',
        repro: 'Add a task, Start it, Complete it, and read the counter.',
      },
      'filter-done': {
        area: 'Filter',
        severity: 'Minor',
        summary: 'The Done filter also shows tasks that are In progress.',
        repro: 'Have one In progress task, then choose Show: Done.',
      },
      'delete-wrong': {
        area: 'Delete',
        severity: 'Critical',
        summary: 'Delete removes the last task in the list, not the one chosen.',
        repro: 'Add two tasks, then delete the first.',
      },
    },
  },
};
