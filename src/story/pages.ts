import { wrap } from '../run/wrap';

/** Where words go: high up, so they never cover the people saying them. */
export const TALK = { x: 40, y: 54, w: 880, h: 150, face: 116, lines: 3, scale: 3 };

/** Splits a speech into boxfuls, between sentences where possible. */
export function pages(say: string, face: boolean): string[] {
  const max = TALK.w - 48 - (face ? TALK.face : 0);
  const fits = (s: string) => wrap(s, max, TALK.scale).split('\n').length <= TALK.lines;
  if (fits(say)) return [wrap(say, max, TALK.scale)];
  const out: string[] = [];
  let now = '';
  for (const bit of say.split(/(?<=[.!?]["']?) /)) {
    const next = now ? `${now} ${bit}` : bit;
    if (now && !fits(next)) { out.push(now); now = bit; } else now = next;
  }
  out.push(now);
  // One endless sentence simply runs over into the next box.
  return out.flatMap((s) => { const l = wrap(s, max, TALK.scale).split('\n'); return Array.from({ length: Math.ceil(l.length / TALK.lines) }, (_, i) => l.slice(i * TALK.lines, (i + 1) * TALK.lines).join('\n')); });
}
