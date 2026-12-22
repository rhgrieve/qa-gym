import type { LessonDef, Row } from '../../../engine/types';

const NEXT: Record<string, string> = {
  'To do/Start': 'In progress',
  'In progress/Complete': 'Done',
  'Done/Reopen': 'To do',
};
const pair = (state: string, action: string) => (r: Row) => r.state === state && r.action === action;
const invalidFrom = (state: string) => (r: Row) => r.state === state && !NEXT[`${r.state}/${r.action}`];

export default {
  id: 'state-transitions',
  title: 'State transition testing',
  summary: 'When the same action behaves differently depending on what came before.',
  skill: 'Test design',
  minutes: 10,
  exercise: {
    type: 'design',
    brief: `
**The rules under test:** a task is **To do**, **In progress** or **Done**.

- **Start** moves To do → In progress.
- **Complete** moves In progress → Done.
- **Reopen** moves Done → To do.
- No other move is possible.

Write test cases that cover **every valid transition** and **at least one impossible action from each state**. For each case choose the starting state and the action, then the state the task should end in, or "Not possible".`,
    inputs: [
      { key: 'state', label: 'Starting state', type: 'select', options: ['To do', 'In progress', 'Done'] },
      { key: 'action', label: 'Action', type: 'select', options: ['Start', 'Complete', 'Reopen'] },
    ],
    expected: [{ key: 'result', label: 'Resulting state', type: 'select', options: ['To do', 'In progress', 'Done', 'Not possible'] }],
    oracle: (r) => ({ result: NEXT[`${r.state}/${r.action}`] ?? 'Not possible' }),
    rules: [
      { id: 'start', label: 'Valid: Start a To do task', hint: 'One of the three arrows has no test yet: how does a task begin?', match: pair('To do', 'Start') },
      { id: 'complete', label: 'Valid: Complete an In progress task', hint: 'One of the three arrows has no test yet: how does a task finish?', match: pair('In progress', 'Complete') },
      { id: 'reopen', label: 'Valid: Reopen a Done task', hint: 'One of the three arrows has no test yet: how does a task come back?', match: pair('Done', 'Reopen') },
      { id: 'bad-todo', label: 'Invalid: an impossible action on a To do task', hint: 'Try something that should not work on a task nobody has started.', match: invalidFrom('To do') },
      { id: 'bad-doing', label: 'Invalid: an impossible action on an In progress task', hint: 'Try something that should not work on a task that is under way.', match: invalidFrom('In progress') },
      { id: 'bad-done', label: 'Invalid: an impossible action on a Done task', hint: 'Try something that should not work on a finished task.', match: invalidFrom('Done') },
    ],
    leanSize: 6,
    reference: [
      { state: 'To do', action: 'Start', result: 'In progress' },
      { state: 'In progress', action: 'Complete', result: 'Done' },
      { state: 'Done', action: 'Reopen', result: 'To do' },
      { state: 'To do', action: 'Complete', result: 'Not possible' },
      { state: 'In progress', action: 'Start', result: 'Not possible' },
      { state: 'Done', action: 'Start', result: 'Not possible' },
    ],
    weak: [
      { state: 'To do', action: 'Start', result: 'In progress' },
      { state: 'In progress', action: 'Complete', result: 'Done' },
      { state: 'Done', action: 'Reopen', result: 'To do' },
    ],
  },
  review: [
    {
      id: 'state-transitions-q1',
      prompt: 'An order can be Pending, Paid, Shipped or Cancelled. Which test targets an invalid transition?',
      choices: [
        'Pay for a Pending order and check it becomes Paid.',
        'Ship a Paid order and check it becomes Shipped.',
        'Try to ship a Pending order and check it is refused.',
        'Cancel a Pending order and check it becomes Cancelled.',
      ],
      answer: 2,
      explain: 'Shipping an unpaid order has no arrow in the model. Checking that it is refused is an invalid-transition test.',
    },
    {
      id: 'state-transitions-q2',
      prompt: 'A system has 4 states and 5 actions. 7 state/action pairs are valid transitions. How many invalid pairs are there to consider?',
      choices: ['7', '9', '13', '20'],
      answer: 2,
      explain: '4 × 5 = 20 pairs in total. 20 − 7 = 13 should be impossible, and each is a candidate test.',
    },
    {
      id: 'state-transitions-q3',
      prompt: 'After pressing Reopen on a Done task, a test checks only that the task is no longer Done. What can it miss?',
      choices: [
        'Nothing; the transition happened.',
        'The task landing in the wrong state, such as In progress instead of To do.',
        'The button being slow.',
        'The task title changing colour.',
      ],
      answer: 1,
      explain: 'A transition can fire and still land in the wrong place. Assert the exact resulting state.',
    },
  ],
} satisfies LessonDef;
