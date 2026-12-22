import { SEVERITIES, type BugHuntExercise, type BugReport, type SeededBug } from '../types';

export interface ReportResult {
  /** Seeded bug this report was credited with, if any. */
  bugId: string | null;
  /** 1 = same severity as the reference, 0.5 = one level off, 0 = further. */
  severity: number;
  /** Things that would make a developer bounce the report back. */
  issues: string[];
}

export interface BugHuntGrade {
  score: number;
  passed: boolean;
  found: string[];
  unconfirmed: number;
  reports: ReportResult[];
}

export const MAX_UNCONFIRMED = 2;

export function reportIssues(r: BugReport): string[] {
  const issues: string[] = [];
  const steps = r.steps.split('\n').filter((l) => l.trim());
  if (r.title.trim().length < 10) issues.push('The title is too short to tell this bug from another one.');
  if (steps.length < 2) issues.push('Give numbered steps, one per line, that someone else could follow.');
  if (!r.expected.trim()) issues.push('Say what you expected to happen.');
  if (!r.actual.trim()) issues.push('Say what actually happened.');
  if (r.expected.trim() && r.expected.trim().toLowerCase() === r.actual.trim().toLowerCase())
    issues.push('Expected and actual are the same, so the report does not describe a failure.');
  if (!r.severity) issues.push('Pick a severity.');
  return issues;
}

/**
 * A report is credited when it names the area of a seeded bug the learner actually triggered.
 * Each bug can be credited once. Reports that match nothing are "unconfirmed".
 */
export function gradeBugHunt(
  ex: BugHuntExercise,
  catalog: Record<string, SeededBug>,
  reports: BugReport[],
  triggered: ReadonlySet<string>,
): BugHuntGrade {
  const credited = new Set<string>();
  const results = reports.map((r): ReportResult => {
    const bugId = ex.bugs.find((id) => catalog[id].area === r.area && triggered.has(id) && !credited.has(id)) ?? null;
    let severity = 0;
    if (bugId) {
      credited.add(bugId);
      const diff = Math.abs(SEVERITIES.indexOf(catalog[bugId].severity) - SEVERITIES.indexOf(r.severity as never));
      severity = r.severity ? (diff === 0 ? 1 : diff === 1 ? 0.5 : 0) : 0;
    }
    return { bugId, severity, issues: reportIssues(r) };
  });
  const good = results.filter((r) => r.bugId);
  const unconfirmed = results.length - good.length;
  const avg = (f: (r: ReportResult) => number) => (good.length ? good.reduce((s, r) => s + f(r), 0) / good.length : 0);
  const foundPart = Math.min(1, good.length / ex.required);
  const score = 0.7 * foundPart + 0.15 * avg((r) => r.severity) + 0.15 * avg((r) => (r.issues.length ? 0 : 1));
  return {
    score,
    passed: good.length >= ex.required && unconfirmed <= MAX_UNCONFIRMED,
    found: [...credited],
    unconfirmed,
    reports: results,
  };
}
