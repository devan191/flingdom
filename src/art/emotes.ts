import { C } from './palette';
import { Px } from './px';

/** Little pictures that pop up over somebody's head. Quicker than words and never in the way. */
export const EMOTES = ['alarm', 'what', 'ha', 'sweat', 'heart', 'anger', 'skull', 'note', 'dots', 'tear', 'bolt', 'idea'] as const;
export type Emote = (typeof EMOTES)[number];

const ART: Record<Emote, [rows: string[], colours: Record<string, string>]> = {
  alarm: [['..aa..', '..aa..', '..aa..', '..aa..', '..aa..', '......', '..aa..', '..aa..'], { a: C.imp1 }],
  what: [['.aaaa.', 'aa..aa', '....aa', '...aa.', '..aa..', '......', '..aa..', '..aa..'], { a: C.blue2 }],
  ha: [['a.a..aa.', 'a.a.a..a', 'aaa.aaaa', 'a.a.a..a', 'a.a.a..a'], { a: C.gold3 }],
  sweat: [['...a....', '..aa....', '..aaa...', '.aabaa.a', '.aabba.a', '..aaa.aa', '......aa'], { a: C.glass2, b: C.glass0 }],
  heart: [['.aa.aa.', 'abaaaaa', 'aaaaaaa', '.aaaaa.', '..aaa..', '...a...'], { a: C.imp1, b: C.pink }],
  anger: [['..a..a..', '..a..a..', 'aaa..aaa', '........', '........', 'aaa..aaa', '..a..a..', '..a..a..'], { a: C.imp1 }],
  skull: [['.aaaaa.', 'aaaaaaa', 'abbabba', 'abbabba', 'aaabaaa', '.aaaaa.', '.a.a.a.'], { a: C.cream4, b: C.cream0 }],
  note: [['...aaaa', '...aaaa', '...a..a', '...a..a', '.aaa.aa', 'aaaaaaa', '.aa..a.'], { a: C.lord2 }],
  dots: [['aa.aa.aa', 'aa.aa.aa'], { a: C.cream4 }],
  tear: [['a.....a', 'aa...aa', '.b...b.', '.b...b.', 'bb...bb', 'bb...bb'], { a: C.ink, b: C.glass2 }],
  bolt: [['...aa.', '..aa..', '.aaaa.', '...aa.', '..aa..', '.aa...', '.a....'], { a: C.gold2 }],
  idea: [['..aaa..', '.abbba.', '.abbba.', '.abbba.', '..aaa..', '..ccc..', '..ccc..'], { a: C.gold2, b: C.gold0, c: C.steel2 }],
};

export function drawEmote(kind: Emote): Px {
  const [rows, key] = ART[kind];
  const [w, h] = [18, 17];
  const p = new Px(w, h);
  // A cream puff with a tail, dark rim, picture in the middle.
  p.rect(2, 1, 14, 12, C.cream0).rect(1, 2, 16, 10, C.cream0).rect(2, 12, 14, 1, C.cream1).rect(7, 13, 3, 1, C.cream0).rect(7, 14, 2, 1, C.cream0);
  p.art(Math.round((w - rows[0].length) / 2), Math.round(1 + (12 - rows.length) / 2), rows, key);
  return p.outline(C.ink);
}
