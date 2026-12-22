import type { LessonDef, Question } from '../../../engine/types';

const questions: Question[] = [
  {
    id: 'ci-q1',
    prompt: 'What is the main purpose of running tests in continuous integration?',
    choices: [
      'To replace manual testers.',
      'To give fast, automatic feedback on every change, while it is cheap to fix.',
      'To make the test suite run slower but more carefully.',
      'To produce reports for managers.',
    ],
    answer: 1,
    explain: 'CI shortens the gap between introducing a problem and hearing about it, without relying on anyone remembering to run the tests.',
  },
  {
    id: 'ci-q2',
    prompt: 'In what order should a CI pipeline usually run its stages?',
    choices: [
      'End-to-end, integration, unit, lint.',
      'Whatever order finishes last first.',
      'Lint and type checks, unit, integration, end-to-end.',
      'All at random.',
    ],
    answer: 2,
    explain: 'Fastest and most precise first, so most mistakes are reported within a minute or two and expensive stages are not wasted on a broken build.',
  },
  {
    id: 'ci-q3',
    prompt: 'A browser test fails about one run in ten, and passes when rerun. What should the team do?',
    choices: [
      'Configure three automatic retries and move on.',
      'Delete the test.',
      'Take it out of the blocking set, find the cause (timing, shared state or a real intermittent bug), fix it, and restore it.',
      'Ignore it; one in ten is acceptable.',
    ],
    answer: 2,
    explain: 'Retries hide the problem and teach people to ignore red. Quarantine keeps the pipeline trustworthy while the cause is fixed.',
  },
  {
    id: 'ci-q4',
    prompt: 'The pipeline is red, a deadline is near, and someone suggests merging anyway "because it is probably the flaky test". What is the risk?',
    choices: [
      'None, if the deadline is important.',
      'Once merging over red is normal, real failures are merged too and the suite stops protecting anything.',
      'The CI service will charge more.',
      'The tests will run slower next time.',
    ],
    answer: 1,
    explain: 'The value of a pipeline is that red reliably means stop. Every exception weakens that for everyone.',
  },
  {
    id: 'ci-q5',
    prompt: 'What must be true of tests before they can safely run in parallel on several machines?',
    choices: [
      'They must all be unit tests.',
      'They must be independent: no reliance on order or on shared data.',
      'They must each take the same amount of time.',
      'They must be written in the same file.',
    ],
    answer: 1,
    explain: 'Parallel runs scatter tests across machines in arbitrary order. Any hidden dependency between tests becomes a failure.',
  },
  {
    id: 'ci-q6',
    prompt: 'Which of these will a fully automated pipeline NOT find?',
    choices: [
      'A regression in a feature that has tests.',
      'A type error.',
      'A new screen that works as specified but confuses users.',
      'A unit test that fails.',
    ],
    answer: 2,
    explain: 'Automation checks what someone already decided to check. Noticing what nobody anticipated takes a person exploring.',
  },
];

export default {
  id: 'ci',
  title: 'Tests in CI',
  summary: 'Run the suite on every change, fastest checks first, and keep red meaning stop.',
  skill: 'Test strategy',
  minutes: 8,
  exercise: {
    type: 'quiz',
    brief: 'Six questions to finish the path. You need five to pass.',
    questions,
  },
  review: [questions[1], questions[2], questions[4]],
} satisfies LessonDef;
