/** Learner code with comments removed, so a commented-out line does not trip a style check. */
export const noComments = (code: string) => code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');

/** Everything from the first test(...) call onwards. */
export const fromFirstTest = (code: string) => {
  const src = noComments(code);
  const i = src.search(/\btest\s*\(/);
  return i < 0 ? '' : src.slice(i);
};
