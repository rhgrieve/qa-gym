export type SandboxId = 'signup' | 'cart' | 'tasks';

export type Skill =
  | 'Test design'
  | 'Exploratory testing'
  | 'Bug reporting'
  | 'Automation basics'
  | 'Reliable automation'
  | 'Test strategy';

export const SEVERITIES = ['Critical', 'Major', 'Minor', 'Trivial'] as const;
export type Severity = (typeof SEVERITIES)[number];

export interface Question {
  id: string;
  prompt: string;
  choices: string[];
  answer: number;
  explain: string;
}

// ---- Design exercises -------------------------------------------------------

export interface Field {
  key: string;
  label: string;
  type: 'text' | 'select';
  options?: string[];
  placeholder?: string;
}

/** One learner test case: input values and expected values, all keyed by field. */
export type Row = Record<string, string>;

export interface DesignRule {
  id: string;
  /** Shown once the learner has covered it. */
  label: string;
  /** Shown while it is still missing. Should nudge without giving the value away. */
  hint: string;
  match: (inputs: Row) => boolean;
}

export interface DesignExercise {
  type: 'design';
  brief: string;
  inputs: Field[];
  expected: Field[];
  /** The true expected result for a set of inputs, or null if the inputs make no sense (row ignored). */
  oracle: (inputs: Row) => Row | null;
  rules: DesignRule[];
  /** A full-coverage set at or under this size earns the "lean suite" note. */
  leanSize: number;
  reference: Row[];
  weak: Row[];
}

// ---- Bug hunts --------------------------------------------------------------

export interface SeededBug {
  area: string;
  severity: Severity;
  summary: string;
  repro: string;
}

export interface BugHuntExercise {
  type: 'bughunt';
  sandbox: SandboxId;
  brief: string;
  /** Ids of the seeded bugs switched on for this hunt. */
  bugs: string[];
  /** How many must be found to pass. */
  required: number;
}

export interface BugReport {
  title: string;
  area: string;
  steps: string;
  expected: string;
  actual: string;
  severity: Severity | '';
}

// ---- Automation exercises ---------------------------------------------------

export interface SandboxOpts {
  /** Simulated server delay in ms (tasks app). */
  latency?: number;
  /** Alternative DOM structure with the same behaviour (signup app). */
  layout?: 'alt';
  /** Keep app state between tests instead of resetting it. */
  sharedState?: boolean;
}

export interface Variant {
  label: string;
  bugs: string[];
  opts?: SandboxOpts;
  /** 'pass': every test must pass. 'fail': at least one test must fail. */
  expect: 'pass' | 'fail';
  /** Run the tests in reverse order. */
  reverse?: boolean;
  hint: string;
}

export interface CodeCheck {
  label: string;
  hint: string;
  test: (code: string) => boolean;
}

export interface AutomationExercise {
  type: 'automation';
  sandbox: SandboxId;
  brief: string;
  starter: string;
  variants: Variant[];
  checks?: CodeCheck[];
  solution: string;
  weak: string;
}

export interface TestResult {
  name: string;
  ok: boolean;
  error?: string;
  ms: number;
}

export interface RunResult {
  tests: TestResult[];
  /** Set when the code could not be loaded or the frame stopped responding. */
  error?: string;
}

// ---- Quizzes ----------------------------------------------------------------

export interface QuizExercise {
  type: 'quiz';
  brief: string;
  questions: Question[];
}

export type Exercise = DesignExercise | BugHuntExercise | AutomationExercise | QuizExercise;

// ---- Lessons ----------------------------------------------------------------

export interface LessonDef {
  id: string;
  title: string;
  summary: string;
  skill: Skill;
  minutes: number;
  exercise: Exercise;
  /** Short questions that come back later in the review queue. */
  review: Question[];
}

export interface Lesson extends LessonDef {
  track: string;
  body: string;
}

export interface Track {
  id: string;
  title: string;
  blurb: string;
  lessons: Lesson[];
}
