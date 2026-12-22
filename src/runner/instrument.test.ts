import { describe, expect, it } from 'vitest';
import { instrument } from './instrument';
import { GUARD } from './protocol';

/** Runs instrumented code with a guard that throws after `limit` calls. */
function run(code: string, limit = 1000): unknown {
  let calls = 0;
  const guard = () => {
    if (++calls > limit) throw new Error('loop stopped');
  };
  return new Function(GUARD, instrument(code))(guard);
}

describe('instrument', () => {
  it('stops endless loops of every kind', () => {
    expect(() => run('while (true) {}')).toThrow('loop stopped');
    expect(() => run('for (;;) {}')).toThrow('loop stopped');
    expect(() => run('do {} while (true)')).toThrow('loop stopped');
    expect(() => run('let i = 0; while (true) i++;')).toThrow('loop stopped');
    expect(() => run('for (;;) for (;;) ;')).toThrow('loop stopped');
    expect(() => run('const f = async () => { while (true) {} }; f.constructor; (() => { for (const x of [1]) while (true) {} })()')).toThrow('loop stopped');
  });

  it('leaves the behaviour of ordinary loops alone', () => {
    expect(run('let s = 0; for (let i = 0; i < 5; i++) s += i; return s;')).toBe(10);
    expect(run('let s = ""; for (const c of "abc") { s = c + s; } return s;')).toBe('cba');
    expect(run('let n = 0; do n++; while (n < 3); return n;')).toBe(3);
    expect(run('let n = 0; for (const k in { a: 1, b: 2 }) if (k) n++; else n--; return n;')).toBe(2);
    expect(run('let n = 9; while (n > 5) n--; return n;')).toBe(5);
    expect(run('outer: for (let i = 0; ; i++) { for (;;) { if (i > 2) break outer; continue outer; } } return "ok";')).toBe('ok');
  });

  it('does not touch strings, comments or line numbers', () => {
    const code = 'const a = "while (true) {}"; // for (;;) {}\nreturn a;';
    expect(instrument(code)).toBe(code);
    const looped = 'test("x", async () => {\n  while (a) {\n    b();\n  }\n});';
    expect(instrument(looped).split('\n')).toHaveLength(looped.split('\n').length);
  });

  it('returns unfinished code without throwing', () => {
    expect(() => instrument('test("broken", async ({ page }) => { while (')).not.toThrow();
    expect(() => instrument('for (')).not.toThrow();
  });
});
