import type { AutomationExercise, RunResult, Variant } from '../types';

export interface VariantResult {
  variant: Variant;
  /** undefined: not run because the suite did not pass on the correct app first. */
  ok?: boolean;
  run?: RunResult;
}

export interface AutomationGrade {
  score: number;
  passed: boolean;
  checks: { label: string; hint: string; ok: boolean }[];
  variants: VariantResult[];
}

export function variantOk(v: Variant, run: RunResult): boolean {
  if (run.error || run.tests.length === 0) return false;
  const allPass = run.tests.every((t) => t.ok);
  return v.expect === 'pass' ? allPass : !allPass;
}

/**
 * Mutation-style grading. The suite must pass on every "pass" variant (the correct app, possibly
 * under different conditions) and must fail on every "fail" variant (the app with one seeded bug).
 * Bugged variants are only run once the suite is green on the correct app: a suite that fails
 * everywhere has not caught anything.
 */
export async function gradeAutomation(
  ex: AutomationExercise,
  code: string,
  runVariant: (v: Variant) => Promise<RunResult>,
): Promise<AutomationGrade> {
  const checks = (ex.checks ?? []).map((c) => ({ label: c.label, hint: c.hint, ok: c.test(code) }));
  const variants: VariantResult[] = [];
  let green = true;
  for (const v of ex.variants.filter((v) => v.expect === 'pass')) {
    const run = await runVariant(v);
    const ok = variantOk(v, run);
    green &&= ok;
    variants.push({ variant: v, ok, run });
  }
  for (const v of ex.variants.filter((v) => v.expect === 'fail')) {
    if (!green) {
      variants.push({ variant: v });
      continue;
    }
    const run = await runVariant(v);
    variants.push({ variant: v, ok: variantOk(v, run), run });
  }
  const total = checks.length + variants.length;
  const good = checks.filter((c) => c.ok).length + variants.filter((v) => v.ok).length;
  return { score: good / total, passed: good === total, checks, variants };
}
