import { parser } from '@lezer/javascript';
import { GUARD } from './protocol';

const LOOPS = new Set(['WhileStatement', 'ForStatement', 'DoStatement']);

/**
 * Adds a guard call to the start of every loop body in learner code. The sandbox frame shares a
 * thread with the page, so an endless synchronous loop would freeze the whole site; the guard
 * throws once a loop has held the thread for too long (see frame.tsx). Nothing is inserted on a
 * new line, so line numbers in error messages stay true.
 */
export function instrument(code: string): string {
  const inserts: { at: number; text: string }[] = [];
  parser.parse(code).iterate({
    enter(ref) {
      if (!LOOPS.has(ref.name)) return;
      const loop = ref.node;
      // do <body> while (...)   |   while (...) <body>   |   for (...) <body>
      const body = ref.name === 'DoStatement' ? loop.firstChild?.nextSibling : loop.lastChild;
      if (!body || body.type.isError || body.from === body.to) return;
      if (body.name === 'Block') {
        inserts.push({ at: body.from + 1, text: `${GUARD}();` });
      } else {
        inserts.push({ at: body.from, text: `{${GUARD}();` }, { at: body.to, text: '}' });
      }
    },
  });
  let out = code;
  for (const { at, text } of inserts.sort((a, b) => b.at - a.at)) out = out.slice(0, at) + text + out.slice(at);
  return out;
}
