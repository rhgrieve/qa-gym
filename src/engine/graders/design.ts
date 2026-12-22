import type { DesignExercise, Row } from '../types';

export interface DesignRowResult {
  /** Fields whose expected value does not match what the system should do. */
  wrong: string[];
  /** Input fields left blank; the row is ignored. */
  incomplete: boolean;
  /** Rule ids this row is the first to cover. */
  covers: string[];
}

export interface DesignGrade {
  score: number;
  passed: boolean;
  rows: DesignRowResult[];
  covered: string[];
  missed: string[];
  redundant: number;
  lean: boolean;
}

const norm = (s: string | undefined) => (s ?? '').trim().toLowerCase();

export function gradeDesign(ex: DesignExercise, rows: Row[]): DesignGrade {
  const covered = new Set<string>();
  let redundant = 0;
  const results = rows.map((row): DesignRowResult => {
    const incomplete =
      ex.inputs.some((f) => f.type === 'select' && !row[f.key]) || ex.expected.some((f) => !norm(row[f.key]));
    const truth = incomplete ? null : ex.oracle(row);
    if (!truth) return { wrong: [], incomplete: true, covers: [] };
    const wrong = ex.expected.filter((f) => norm(row[f.key]) !== norm(truth[f.key])).map((f) => f.key);
    if (wrong.length) return { wrong, incomplete, covers: [] };
    const covers = ex.rules.filter((r) => !covered.has(r.id) && r.match(row)).map((r) => r.id);
    covers.forEach((id) => covered.add(id));
    if (!covers.length) redundant++;
    return { wrong, incomplete, covers };
  });
  const missed = ex.rules.filter((r) => !covered.has(r.id)).map((r) => r.id);
  const anyWrong = results.some((r) => r.wrong.length > 0);
  const score = covered.size / ex.rules.length;
  const passed = missed.length === 0 && !anyWrong;
  return {
    score,
    passed,
    rows: results,
    covered: [...covered],
    missed,
    redundant,
    lean: passed && results.filter((r) => !r.incomplete).length <= ex.leanSize,
  };
}
