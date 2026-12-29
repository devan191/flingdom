import type { FoeKind } from '../sim/defs';
import { C } from './palette';
import { Px } from './px';

const W = '#ffffff';
const KEY: Record<string, string> = {
  k: C.ink, w: W, c: C.cream0, e: C.cream1, t: C.cream3, s: C.steel0, S: C.steel1, d: C.steel2, D: C.steel3,
  b: C.blue0, B: C.blue1, N: C.blue2, n: C.blue3, y: C.gold1, Y: C.gold2, G: C.gold0, p: C.skin0, q: C.skin1, h: C.hair, H: C.wood1,
  r: C.imp1, R: C.imp2, x: C.wood2, X: C.wood3, g: C.grass1, j: C.grass2, l: C.grass0, a: C.glass1, A: C.glass2, z: C.glass3, V: C.lord2, v: C.lord3, o: C.imp0,
};

/** worry: watching something come over. sad: just lost a friend. dizzy: rang like a bell. */
export type FoePose = 'idle' | 'blink' | 'talk' | 'laugh' | 'panic' | 'worry' | 'sad' | 'dizzy';
export const FOE_POSES: FoePose[] = ['idle', 'blink', 'talk', 'laugh', 'panic', 'worry', 'sad', 'dizzy'];
const drop = (p: Px, x: number, y: number) => p.rect(x, y, 1, 2, C.glass1).rect(x + 1, y + 2, 1, 2, C.glass0).set(x, y + 2, C.glass1);
const cross = (p: Px, x: number, y: number, c: string) => p.line(x, y, x + 3, y + 3, c).line(x + 3, y, x, y + 3, c);

/** A face twelve wide and ten tall with its top left corner at x, y. */
function face(p: Px, x: number, y: number, pose: FoePose, eye: string = C.ink): Px {
  if (pose === 'panic') {
    p.rect(x + 1, y + 2, 4, 4, W).rect(x + 7, y + 2, 4, 4, W).rect(x + 2, y + 3, 2, 2, eye).rect(x + 8, y + 3, 2, 2, eye);
    p.rect(x + 4, y + 7, 5, 4, C.ink).rect(x + 5, y + 9, 3, 1, C.imp1);
    return p.rect(x + 12, y - 1, 1, 2, C.glass1).rect(x + 13, y + 1, 1, 2, C.glass0);
  }
  if (pose === 'laugh') {
    for (const e of [x + 1, x + 7]) p.set(e, y + 4, eye).set(e + 1, y + 3, eye).set(e + 2, y + 3, eye).set(e + 3, y + 4, eye);
    return p.rect(x + 3, y + 6, 6, 1, C.ink).rect(x + 3, y + 7, 6, 3, C.ink).rect(x + 4, y + 6, 4, 1, W).rect(x + 4, y + 9, 4, 1, C.imp1);
  }
  if (pose === 'worry') {
    p.rect(x + 1, y + 2, 4, 4, W).rect(x + 7, y + 2, 4, 4, W).rect(x + 1, y + 2, 2, 2, eye).rect(x + 7, y + 2, 2, 2, eye);
    p.line(x, y + 1, x + 4, y - 1, C.hair).line(x + 7, y - 1, x + 11, y + 1, C.hair);
    drop(p, x + 12, y);
    return p.rect(x + 5, y + 8, 3, 2, C.ink);
  }
  if (pose === 'sad') {
    p.rect(x + 2, y + 4, 2, 2, eye).rect(x + 7, y + 4, 2, 2, eye).line(x, y + 3, x + 4, y + 1, C.hair).line(x + 7, y + 1, x + 11, y + 3, C.hair);
    p.rect(x + 2, y + 6, 1, 3, C.glass1).rect(x + 8, y + 6, 1, 4, C.glass1);
    return p.rect(x + 4, y + 9, 5, 1, C.ink).set(x + 3, y + 10, C.ink).set(x + 9, y + 10, C.ink);
  }
  if (pose === 'dizzy') {
    cross(p, x + 1, y + 2, eye); cross(p, x + 7, y + 2, eye);
    for (let i = 0; i < 7; i++) p.set(x + 3 + i, y + 8 + (i % 2), C.ink);
    return p;
  }
  if (pose === 'blink') p.rect(x + 1, y + 5, 3, 1, eye).rect(x + 7, y + 5, 3, 1, eye);
  else p.rect(x + 2, y + 3, 2, 3, eye).rect(x + 7, y + 3, 2, 3, eye).set(x + 2, y + 3, W).set(x + 7, y + 3, W);
  p.rect(x + 5, y + 5, 2, 2, C.skin1);
  return pose === 'talk' ? p.rect(x + 3, y + 8, 5, 3, C.ink).rect(x + 4, y + 10, 3, 1, C.imp1) : p.rect(x + 4, y + 9, 4, 1, C.hair);
}

interface Look { top: readonly string[]; legs?: string | null; belt?: string; robe?: boolean; hair?: string; wide?: number; bare?: boolean }
/** A stout person on a 34x42 canvas. The face starts at (11, 14), feet stand on row 40. */
export function person(look: Look, pose: FoePose): Px {
  const p = new Px(34, 42);
  const [hi, mid, lo] = look.top;
  const k = look.wide ?? 0;
  const [x, w] = [10 - k, 14 + k * 2];
  // Legs or a robe, then the body.
  if (look.robe) for (let y = 34; y < 41; y++) { const out = (y - 33) >> 1; p.rect(x - out, y, w + out * 2, 1, mid).rect(x - out, y, 3, 1, hi).rect(x + w + out - 4, y, 4, 1, lo); }
  else p.rect(11, 35, 5, 5, look.legs ?? C.wood2).rect(18, 35, 5, 5, look.legs ?? C.wood2).rect(10, 39, 6, 2, C.ink).rect(17, 39, 6, 2, C.ink);
  p.rect(x, 25, w, 10, mid).rect(x, 25, 3, 10, hi).rect(x + w - 4, 25, 4, 10, lo);
  if (look.belt) p.rect(x, 33, w, 2, look.belt).rect(16, 33, 3, 2, C.gold1);
  // Arms say a lot.
  const hand = (hx: number, hy: number) => p.rect(hx, hy, 3, 3, C.skin0).rect(hx + 2, hy + 1, 1, 2, C.skin1);
  if (pose === 'panic') { p.rect(x - 4, 16, 4, 11, hi).rect(x + w, 16, 4, 11, lo); hand(x - 4, 13); hand(x + w + 1, 13); }
  else if (pose === 'talk') { p.rect(x - 4, 26, 5, 4, hi).rect(x - 5, 23, 3, 4, hi).rect(x + w - 1, 26, 4, 7, lo); hand(x - 6, 20); hand(x + w, 32); }
  else if (pose === 'worry') { p.rect(x - 3, 25, 4, 5, hi).rect(x + w - 1, 25, 4, 5, lo); hand(x + 1, 25); hand(x + w - 4, 25); }
  else if (pose === 'laugh') { p.rect(x - 3, 26, 4, 6, hi).rect(x + w - 1, 26, 4, 6, lo); hand(x + 1, 30); hand(x + w - 4, 30); }
  else { p.rect(x - 3, 26, 4, 7, hi).rect(x + w - 1, 26, 4, 7, lo); hand(x - 3, 32); hand(x + w, 32); }
  // Head.
  p.rect(11, 14, 12, 11, C.skin0).rect(21, 15, 2, 10, C.skin1).rect(12, 25, 10, 1, C.skin1).rect(9, 18, 2, 3, C.skin0).rect(23, 18, 2, 3, C.skin1);
  if (look.hair) p.rect(10, 11, 14, 4, look.hair).rect(10, 14, 2, 5, look.hair).rect(22, 14, 2, 5, look.hair);
  return look.bare ? p : face(p, 11, 14, pose);
}
export const finish = (p: Px) => p.outline(C.ink);
/** Rows that widen from a point: hats, mostly. */
const cone = (p: Px, cx: number, y: number, rows: number, from: number, to: number, [hi, mid, lo]: readonly string[], lean = 0) => {
  for (let j = 0; j < rows; j++) {
    const half = from + ((to - from) * j) / (rows - 1);
    const c = cx + lean * (1 - j / rows) ** 2;
    for (let i = Math.round(c - half); i <= c + half; i++) p.set(i, y + j, i < c - half * 0.35 ? hi : i > c + half * 0.45 ? lo : mid);
  }
};
const STEEL = [C.steel0, C.steel1, C.steel2, C.steel3];

const COMMON: Record<Exclude<FoeKind, 'reginald' | 'archmage' | 'captain' | 'king'>, (pose: FoePose) => Px> = {
  squire(pose) {
    const p = person({ top: [C.blue0, C.blue1, C.blue2], legs: C.hair, belt: C.wood3, hair: C.wood1 }, pose);
    p.rect(14, 27, 6, 5, C.gold1).rect(16, 28, 2, 3, C.imp1);
    // A kettle helmet, one size too big, and ears.
    p.ball(17, 10, 8, 6, STEEL).rect(7, 11, 21, 3, C.steel1).rect(7, 11, 21, 1, C.steel0).rect(7, 13, 21, 1, C.steel3).rect(12, 14, 9, 2, C.wood1);
    if (pose !== 'panic') p.rect(3, 12, 2, 20, C.wood1).rect(4, 12, 1, 20, C.wood2).rect(2, 6, 4, 6, C.steel1).rect(3, 4, 2, 2, C.steel0);
    return finish(p);
  },
  knight(pose) {
    const p = person({ top: [C.steel0, C.steel1, C.steel2], legs: C.steel2, wide: 2, bare: true }, pose);
    p.rect(11, 26, 12, 13, C.blue1).rect(11, 26, 3, 13, C.blue0).rect(20, 26, 3, 13, C.blue2).art(14, 29, ['.yy.y.', 'yyyyyy', '.yyyy.', '..yy..'], KEY);
    p.ball(17, 15, 9, 9, STEEL).rect(8, 15, 19, 10, C.steel1).rect(8, 15, 4, 10, C.steel0).rect(23, 15, 4, 10, C.steel2).rect(8, 24, 19, 1, C.steel3);
    p.rect(16, 6, 3, 19, C.gold1).rect(18, 6, 1, 19, C.gold2).rect(10, 16, 15, 5, C.ink);
    if (pose === 'panic') p.rect(11, 16, 5, 5, W).rect(19, 16, 5, 5, W).rect(13, 18, 2, 2, C.ink).rect(20, 18, 2, 2, C.ink);
    else if (pose === 'dizzy') { cross(p, 11, 17, W); cross(p, 19, 17, W); }
    else if (pose === 'worry') p.rect(11, 16, 4, 4, W).rect(19, 16, 4, 4, W).rect(11, 16, 2, 2, C.ink).rect(19, 16, 2, 2, C.ink);
    else if (pose === 'sad') p.rect(12, 18, 3, 2, W).rect(20, 18, 3, 2, W).rect(13, 21, 1, 3, C.glass1).rect(21, 21, 1, 3, C.glass1);
    else if (pose === 'blink' || pose === 'laugh') p.rect(12, 18, 3, 1, W).rect(20, 18, 3, 1, W);
    else p.rect(12, 17, 3, 3, W).rect(20, 17, 3, 3, W).rect(12, 18, 2, 2, C.ink).rect(20, 18, 2, 2, C.ink);
    for (let i = 0; i < 4; i++) p.rect(11 + i * 4, 22 + (pose === 'talk' || pose === 'laugh' ? 0 : 1), 1, pose === 'talk' || pose === 'laugh' ? 3 : 1, C.ink);
    for (let i = 0; i < 6; i++) p.ball(18 + i * 1.8, 4 + i * i * 0.22, 3, 2.6, [C.imp0, C.imp1, C.imp2, C.imp3]);
    return finish(p);
  },
  archer(pose) {
    const p = person({ top: [C.grass0, C.grass1, C.grass2], legs: C.wood2, belt: C.wood3, hair: C.imp0 }, pose);
    p.rect(9, 9, 16, 5, C.grass1).rect(9, 9, 5, 5, C.grass0).rect(21, 9, 5, 5, C.grass2);
    cone(p, 17, 3, 7, 2, 7.5, [C.grass0, C.grass1, C.grass2], 5);
    p.rect(6, 12, 22, 2, C.grass2).line(22, 8, 29, 1, C.imp1).line(23, 8, 30, 2, C.imp0).line(22, 9, 29, 3, C.imp2);
    p.rect(25, 20, 4, 11, C.wood2).rect(25, 17, 1, 4, C.cream0).rect(27, 16, 1, 4, C.cream0);
    const dx = pose === 'panic' ? -1 : 0;
    for (let i = 0; i < 26; i++) p.rect(4 + dx - Math.round(Math.sin((i / 25) * Math.PI) * 3.4), 13 + i, 2, 1, i % 25 < 2 ? C.gold1 : i % 2 ? C.wood1 : C.wood0);
    p.line(5 + dx, 14, 5 + dx, 38, C.cream1);
    return finish(p);
  },
  priest(pose) {
    const p = person({ top: [W, C.cream0, C.cream2], robe: true, hair: C.steel1 }, pose);
    p.rect(15, 25, 5, 16, C.gold1).rect(19, 25, 1, 16, C.gold2).rect(12, 28, 11, 2, C.gold1);
    p.art(10, 1, ['......w.......', '.....www......', '....wwwee.....', '...wwyyeee....', '..wwwyyweee...', '.wwyyyyyyeee..', '.wwyyyyyyeeee.', '.wwwwyyweeeee.', '.wwwwyyweeeee.', '.wwwwwwweeeee.', '.yyyyyyyyYYYY.', '.yyyyyyyyYYYY.'], KEY);
    p.rect(3, 12, 2, 28, C.gold1).rect(4, 12, 1, 28, C.gold2).ball(4, 8, 3.6, 3.6, [W, C.glass0, C.glass1, C.glass2]).rect(3, 2, 2, 2, C.gold1);
    return finish(p);
  },
  engineer(pose) {
    const p = person({ top: [C.gold0, C.gold1, C.gold2], legs: C.blue3, hair: C.hair }, pose);
    p.rect(12, 26, 10, 9, C.blue2).rect(12, 26, 2, 9, C.blue1).rect(15, 28, 5, 3, C.blue3).rect(12, 25, 2, 2, C.blue1).rect(20, 25, 2, 2, C.blue3);
    p.ball(17, 9, 8, 6, [C.butter, C.gold1, C.gold1, C.gold2]).rect(7, 11, 20, 3, C.gold1).rect(7, 13, 20, 1, C.gold3).rect(15, 3, 4, 8, C.gold0).ball(17, 9, 2.4, 2.4, [W, C.glass0, C.glass1]);
    if (pose !== 'panic') p.rect(12, 21, 10, 3, C.hair).rect(15, 23, 4, 1, C.ink);
    p.rect(3, 14, 3, 20, C.steel1).rect(5, 14, 1, 20, C.steel2).art(0, 7, ['ss....sS', 'ss....sS', 'sss..sSS', 'sssssSSS', '.sssSSS.', '..sSSS..', '..sSSS..'], KEY);
    return finish(p);
  },
  mage(pose) {
    const p = person({ top: [C.blue1, C.blue2, C.blue3], robe: true }, pose);
    cone(p, 17, 0, 12, 0.6, 8, [C.blue1, C.blue2, C.blue3], 7);
    p.rect(6, 12, 23, 2, C.blue3).rect(6, 12, 23, 1, C.blue1).rect(10, 9, 14, 2, C.gold1).rect(15, 5, 2, 2, C.gold0).rect(20, 3, 1, 2, C.gold0).rect(12, 35, 2, 2, C.gold1).rect(20, 37, 2, 2, C.gold1);
    const m = pose === 'talk' || pose === 'laugh' || pose === 'panic';
    p.rect(11, 22 + (m ? 3 : 0), 12, 3, W).rect(12, 25, 10, 5, C.ghost1).rect(14, 30, 6, 3, W).rect(16, 33, 2, 2, C.ghost1).rect(10, 17, 2, 8, W).rect(22, 17, 2, 8, C.ghost1);
    if (pose === 'idle') p.rect(12, 16, 4, 1, W).rect(18, 16, 4, 1, W);
    p.rect(3, 11, 2, 29, C.wood1).rect(4, 11, 1, 29, C.wood2).ball(4, 7, 3.4, 3.4, [W, C.glass0, C.lord0, C.lord1]).set(0, 3, C.glow).set(8, 2, C.glow).set(1, 11, C.lord0);
    return finish(p);
  },
  bombardier(pose) {
    const p = person({ top: [C.imp0, C.imp1, C.imp2], legs: C.steel3, belt: C.gold2, wide: 2, hair: C.wood3 }, pose);
    p.line(9, 25, 22, 33, C.night0).line(9, 26, 21, 33, C.night0).rect(12, 28, 2, 2, C.gold1).rect(16, 30, 2, 2, C.gold1);
    p.rect(9, 6, 16, 8, C.wood2).rect(9, 6, 5, 8, C.wood1).rect(21, 6, 4, 8, C.wood3).rect(8, 10, 18, 4, C.night1).rect(10, 10, 6, 4, C.glass1).rect(18, 10, 6, 4, C.glass1).rect(11, 11, 2, 1, W).rect(19, 11, 2, 1, W);
    if (pose === 'idle' || pose === 'blink') p.rect(10, 21, 14, 2, C.wood3).rect(8, 20, 3, 2, C.wood3).rect(23, 20, 3, 2, C.wood3);
    p.ball(28, 34, 5, 5, [C.steel1, C.steel3, C.night1, C.ink]).rect(28, 26, 1, 3, C.cream2).rect(27, 24, 3, 3, C.gold1).set(28, 23, C.imp0);
    return finish(p);
  },
  bailiff(pose) {
    const p = person({ top: [C.night1, C.blue3, C.night0], legs: C.steel3, wide: 1, hair: C.night0 }, pose);
    p.rect(14, 25, 6, 9, W).rect(16, 26, 2, 7, C.imp1).rect(9, 0, 16, 9, C.blue3).rect(9, 0, 4, 9, C.blue2).rect(9, 7, 16, 3, C.gold1).rect(5, 10, 24, 3, C.blue3).rect(5, 10, 24, 1, C.blue2);
    if (pose !== 'panic') p.rect(18, 16, 5, 1, C.gold1).rect(18, 20, 5, 1, C.gold1).rect(17, 16, 1, 5, C.gold1).rect(23, 16, 1, 8, C.gold2);
    p.rect(12, 21, 4, 2, C.night0).rect(18, 21, 4, 2, C.night0);
    // The notice.
    p.rect(0, 23, 10, 13, C.cream0).rect(0, 23, 10, 1, W).rect(2, 26, 6, 1, C.cream3).rect(2, 28, 6, 1, C.cream3).rect(2, 30, 4, 1, C.cream3).rect(6, 32, 3, 3, C.imp1);
    return finish(p);
  },
  goose(pose) {
    const p = new Px(26, 26);
    const loud = pose === 'talk' || pose === 'laugh' || pose === 'panic' || pose === 'worry';
    p.ball(16, 17, 8, 6, [W, W, C.cream0, C.cream2]).rect(22, 12, 3, 4, W).rect(20, 14, 4, 3, C.cream0).line(12, 16, 19, 15, C.cream2).line(12, 18, 20, 18, C.cream2);
    if (pose === 'panic') p.rect(12, 7, 3, 9, W).rect(20, 6, 3, 9, W);
    for (let i = 0; i < 11; i++) p.rect(7 + Math.round(Math.sin(i / 4.5) * 2), 5 + i, 4, 1, i % 3 ? W : C.cream0);
    p.ball(9, 5, 3.6, 3.2, [W, W, C.cream0]).rect(3, 4, 4, 2, C.imp0).rect(3, loud ? 7 : 6, 4, 1, C.wood1);
    if (loud) p.rect(5, 6, 2, 1, C.imp1);
    if (pose === 'laugh' || pose === 'blink' || pose === 'sad' || pose === 'dizzy') p.rect(8, 4, 2, 1, C.ink); else p.rect(8, 3, 2, pose === 'panic' ? 3 : 2, C.ink).set(8, 3, W);
    p.line(7, 2, 11, 3, C.ink); // the eyebrow
    p.rect(13, 22, 2, 3, C.imp0).rect(18, 22, 2, 3, C.imp0).rect(11, 24, 4, 1, C.imp0).rect(16, 24, 4, 1, C.imp0).rect(7, 13, 5, 2, C.blue1).rect(8, 14, 3, 2, C.gold1);
    return finish(p);
  },
  cook(pose) {
    const p = person({ top: [W, C.cream0, C.cream1], legs: C.steel2, wide: 4, hair: C.wood2 }, pose);
    p.rect(8, 27, 18, 9, W).rect(8, 27, 18, 1, C.cream2).rect(10, 30, 5, 4, C.imp0).rect(18, 32, 4, 2, C.slime1).rect(11, 25, 12, 2, C.imp1);
    p.ball(12, 5, 5, 4.6, [W, W, C.cream0, C.cream1]).ball(22, 5, 5, 4.6, [W, C.cream0, C.cream1]).ball(17, 3.6, 5, 4, [W, W, C.cream0]).rect(10, 7, 14, 6, C.cream0).rect(10, 7, 4, 6, W).rect(10, 12, 14, 1, C.cream2);
    p.rect(9, 19, 3, 3, C.coral).rect(21, 19, 2, 3, C.coral);
    if (pose === 'idle' || pose === 'blink') p.rect(12, 21, 10, 1, C.wood2).rect(11, 20, 3, 1, C.wood2).rect(20, 20, 3, 1, C.wood2);
    p.rect(1, 14, 2, 18, C.wood1).ball(2, 11, 3.6, 4, [C.steel0, C.steel1, C.steel2]);
    return finish(p);
  },
  jester(pose) {
    const p = person({ top: [C.imp0, C.imp1, C.imp2], legs: C.lord1 }, pose);
    p.rect(17, 25, 7, 10, C.lord1).rect(21, 25, 3, 10, C.lord2).rect(11, 35, 5, 4, C.gold1);
    for (let i = 0; i < 6; i++) p.rect(9 + i * 3, 25 + (i % 2), 2, 3, i % 2 ? C.gold1 : C.cream0);
    // Three horns, three bells.
    p.rect(9, 9, 8, 5, C.imp1).rect(17, 9, 8, 5, C.lord1);
    for (let i = 0; i < 9; i++) p.rect(10 - i, 9 - Math.round(Math.sin(i / 3) * 5), 3, 5, C.imp1).rect(21 + i, 9 - Math.round(Math.sin(i / 3) * 5), 3, 5, C.lord1).rect(16 - (i >> 2), 9 - i, 3, 1, C.gold1);
    p.ball(2, 14, 2, 2, [C.gold0, C.gold1, C.gold2]).ball(31, 14, 2, 2, [C.gold0, C.gold1, C.gold2]).ball(15, 1.6, 1.8, 1.6, [C.gold0, C.gold1, C.gold2]).rect(10, 13, 14, 1, C.gold2);
    p.rect(12, 20, 2, 2, C.coral).rect(20, 20, 2, 2, C.coral);
    if (pose !== 'panic') p.rect(3, 22, 2, 14, C.gold2).ball(4, 20, 3, 3, [C.skin0, C.skin0, C.skin1]).rect(1, 16, 3, 2, C.imp1).rect(5, 16, 3, 2, C.lord1).set(3, 20, C.ink).set(5, 20, C.ink);
    return finish(p);
  },
  bard(pose) {
    const p = person({ top: [C.glow, C.lord0, C.lord1], legs: C.slime3, belt: C.gold2, hair: C.gold2 }, pose);
    p.rect(9, 14, 3, 9, C.gold2).rect(22, 14, 3, 9, C.gold2).rect(12, 25, 10, 3, W);
    p.ball(17, 10, 9, 4, [C.glow, C.lord0, C.lord1, C.lord2]).rect(9, 12, 16, 2, C.lord2);
    for (let i = 0; i < 9; i++) p.rect(22 + i, 8 - Math.round(Math.sin(i / 3) * 5), 2, 4, i % 2 ? C.slime0 : C.slime1);
    p.set(12, 24, C.gold2).rect(16, 25, 2, 2, C.gold2);
    p.ball(11, 32, 6, 5, [C.wood0, C.wood1, C.wood2, C.wood3]).ellipse(11, 32, 1.8, 1.8, C.ink).line(15, 29, 28, 20, C.wood3).line(15, 30, 28, 21, C.wood2).rect(27, 18, 4, 4, C.wood3).line(8, 34, 27, 21, C.cream0);
    return finish(p);
  },
  alchemist(pose) {
    const p = person({ top: [C.glass1, C.glass2, C.glass3], robe: true, hair: W }, pose);
    for (const [x, y] of [[8, 9], [12, 6], [17, 4], [22, 6], [25, 10]]) p.ball(x, y, 3.6, 4.2, [W, C.ghost1, C.ghost2]); // it was brown this morning
    p.rect(11, 12, 12, 3, C.skin0).rect(9, 12, 16, 2, C.wood3).ellipse(14, 12.5, 3, 2.8, C.gold1).ellipse(21, 12.5, 3, 2.8, C.gold1).ellipse(14, 12.5, 2, 1.8, C.slime0).ellipse(21, 12.5, 2, 1.8, C.slime0);
    p.rect(10, 29, 14, 2, C.wood2); for (const [x, c] of [[11, C.imp1], [15, C.gold1], [19, C.lord1]] as const) p.rect(x, 30, 3, 4, c).rect(x + 1, 28, 1, 2, C.cream0);
    p.ball(4, pose === 'panic' ? 9 : 30, 4, 4, [C.pink, C.coral, C.imp1, C.imp2]).rect(3, (pose === 'panic' ? 9 : 30) - 8, 3, 5, C.glass0).set(2, (pose === 'panic' ? 9 : 30) - 2, W);
    return finish(p);
  },
  taxman(pose) {
    const p = person({ top: [C.steel2, C.steel3, C.night1], legs: C.night0, hair: C.night0 }, pose);
    p.rect(14, 25, 6, 10, C.cream0).rect(16, 26, 2, 8, C.slime2).ball(17, 9, 8, 7, [C.steel2, C.night1, C.night0, C.ink]).rect(6, 11, 22, 3, C.night0).rect(6, 11, 22, 1, C.steel3).rect(10, 9, 14, 2, C.steel2);
    if (pose !== 'panic') for (const x of [12, 18]) p.rect(x, 16, 4, 1, C.ink).rect(x, 20, 4, 1, C.ink).rect(x, 16, 1, 5, C.ink).rect(x + 4, 16, 1, 5, C.ink);
    p.rect(14, 22, 6, 1, C.night0);
    // A briefcase that was empty when he arrived.
    p.rect(24, 29, 9, 9, C.wood2).rect(24, 29, 9, 1, C.wood0).rect(27, 27, 3, 2, C.wood3).rect(24, 33, 9, 1, C.wood3).rect(28, 32, 2, 3, C.gold1).rect(23, 28, 2, 2, C.gold1).rect(31, 27, 2, 3, C.gold0);
    return finish(p);
  },
  paladin(pose) {
    const p = person({ top: [C.gold0, C.gold1, C.gold2], legs: C.gold2, wide: 2, hair: C.gold0 }, pose);
    p.rect(12, 26, 11, 10, W).rect(16, 27, 3, 8, C.imp1).rect(13, 30, 9, 3, C.imp1);
    p.rect(9, 7, 16, 7, C.gold1).rect(9, 7, 5, 7, C.gold0).rect(21, 7, 4, 7, C.gold2).ball(17, 7, 8, 5, [W, C.gold0, C.gold1, C.gold2]).rect(8, 13, 3, 8, C.gold1).rect(23, 13, 3, 8, C.gold2).rect(16, 9, 3, 5, C.imp1);
    p.art(1, 1, ['www....', 'wwwww..', '.wwwww.', '..wwwww', '....www'], { w: C.cream0 }).art(26, 1, ['....www', '..wwwww', '.wwwww.', 'wwwww..', 'www....'], { w: C.cream1 });
    // The shield, polished daily by somebody else.
    p.rect(0, 19, 11, 15, C.gold2).rect(1, 20, 9, 13, W).rect(1, 20, 3, 13, C.steel0).rect(2, 34, 7, 2, C.gold2).rect(4, 36, 3, 2, C.gold3).rect(4, 21, 3, 12, C.imp1).rect(1, 25, 9, 3, C.imp1).rect(4, 25, 3, 3, C.gold0);
    return finish(p);
  },
};

/** Wren Ashby, the hundredth hero ever sent. 'talk' is her at ninety; anything else is the day she arrived. */
/** sit: in her chair, with a blanket. said: the same, talking. rest: with her eyes shut. */
export function drawWren(old: boolean, pose: FoePose | 'sit' | 'said' | 'rest' = 'idle'): Px {
  const low = pose === 'sit' || pose === 'said' || pose === 'rest';
  const how: FoePose = pose === 'sit' ? 'idle' : pose === 'said' ? 'talk' : pose === 'rest' ? 'blink' : pose;
  const p = person(old ? { top: [C.cream1, C.lord1, C.lord2], robe: true, hair: W } : { top: [C.imp0, C.wood1, C.wood2], legs: C.wood3, belt: C.wood3, hair: C.wood2 }, how);
  p.rect(9, 24, 16, 3, C.imp1).rect(9, 24, 16, 1, C.imp0).rect(22, 26, 4, 9, C.imp1).rect(25, 26, 1, 9, C.imp2); // the red scarf
  if (old) { p.ball(17, 9, 8, 5, [W, W, C.ghost1, C.ghost2]).ball(17, 4, 3.6, 3.4, [W, C.ghost1, C.ghost2]); for (const x of [11, 18]) p.rect(x, 16, 5, 1, C.gold2).set(x, 17, C.gold2).set(x + 4, 17, C.gold2); p.rect(16, 17, 2, 1, C.gold2); } else {
    p.ball(17, 10, 8, 5, [C.wood0, C.wood1, C.wood2, C.wood3]).rect(23, 9, 5, 4, C.wood2).ball(28, 13, 3, 4, [C.wood1, C.wood2, C.wood3]);
    // One sock is a different colour from the other, and it has got a hole in it.
    p.rect(11, 35, 5, 3, C.butter).rect(18, 35, 5, 3, C.blue0).set(20, 36, C.skin0);
  }
  // One side of her smile always goes up before the other.
  if (how === 'idle' || how === 'blink') p.rect(15, 23, 4, 1, C.imp3).set(19, 22, C.imp3).set(20, 21, C.imp3);
  if (!low) return finish(p);
  // In a chair, with a blanket over her knees.
  const q = new Px(p.w, 36);
  for (let y = 0; y < 34; y++) for (let x = 0; x < p.w; x++) q.set(x, y, p.get(x, y));
  for (let j = 0; j < 9; j++) q.rect(7 - (j >> 2), 26 + j, 20 + (j >> 2) * 2, 1, j % 3 === 2 ? C.butter : j % 3 ? C.blue1 : C.blue0);
  return finish(q.rect(12, 27, 4, 3, C.skin0).rect(18, 27, 4, 3, C.skin1));
}

/** Grows pixel art by half without blurring it: Scale3x, then every second pixel. */
export function grow(src: Px): Px {
  const { w, h } = src;
  const big = new Px(w * 3, h * 3);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const g = (dx: number, dy: number) => src.get(x + dx, y + dy);
    const [a, b, c, d, e, f, k, l, m] = [g(-1, -1), g(0, -1), g(1, -1), g(-1, 0), g(0, 0), g(1, 0), g(-1, 1), g(0, 1), g(1, 1)];
    const o = [e, e, e, e, e, e, e, e, e];
    if (b !== l && d !== f) {
      if (d === b) o[0] = d;
      if ((d === b && e !== c) || (b === f && e !== a)) o[1] = b;
      if (b === f) o[2] = f;
      if ((d === b && e !== k) || (d === l && e !== a)) o[3] = d;
      if ((b === f && e !== m) || (l === f && e !== c)) o[5] = f;
      if (d === l) o[6] = d;
      if ((d === l && e !== m) || (l === f && e !== k)) o[7] = l;
      if (l === f) o[8] = f;
    }
    o.forEach((v, i) => big.set(x * 3 + (i % 3), y * 3 + Math.floor(i / 3), v));
  }
  const out = new Px(Math.ceil(w * 1.5), Math.ceil(h * 1.5));
  // Keep the bottom row, so feet stay on the floor.
  for (let y = 0; y < out.h; y++) for (let x = 0; x < out.w; x++) out.set(x, y, big.get(x * 2 + 1 < big.w ? x * 2 + 1 : big.w - 1, big.h - 1 - (out.h - 1 - y) * 2));
  return out;
}

function reginald(pose: FoePose): Px {
  const panic = pose === 'panic';
  const open = pose === 'talk' || pose === 'laugh';
  const shut = pose === 'blink' || pose === 'laugh';
  const p = new Px(42, 44);
  const gold = [C.gold0, C.gold1, C.gold1, C.gold2, C.gold3];
  // Plume like a startled rooster.
  for (let i = 0; i < 9; i++) p.ball(21 + i * 1.7, 4 + Math.abs(i - 3) * 0.9, 3.2, 3, [C.imp0, C.imp1, C.imp2, C.imp3]);
  p.rect(27, 8, 9, 6, C.imp2).rect(30, 13, 6, 3, C.imp3);
  p.rect(13, 25, 18, 13, C.blue1).rect(13, 25, 4, 13, C.blue0).rect(27, 25, 4, 13, C.blue2);
  p.art(18, 27, ['..yy..', '.yyyy.', 'yyyyyy', '.yYYy.', '..YY..'], KEY);
  p.rect(12, 35, 20, 3, C.wood3).rect(20, 35, 4, 3, C.gold1);
  p.rect(14, 38, 6, 5, C.steel1).rect(24, 38, 6, 5, C.steel2).rect(12, 41, 8, 2, C.steel2).rect(22, 41, 8, 2, C.steel3);
  p.ball(12, 27, 5, 4.5, gold).ball(32, 27, 5, 4.5, gold);
  p.rect(33, 30, 4, 8, C.steel1).rect(36, 30, 1, 8, C.steel3).rect(33, 37, 4, 3, C.gold2);
  // Bucket helm.
  p.ball(21.5, 14, 9.5, 8, [C.steel0, C.steel1, C.steel1, C.steel2, C.steel3]).rect(12, 14, 19, 10, C.steel1).rect(12, 14, 4, 10, C.steel0).rect(27, 14, 4, 10, C.steel2);
  p.rect(12, 13, 19, 2, C.gold1).rect(20, 6, 3, 18, C.gold1).rect(22, 6, 1, 18, C.gold2);
  p.rect(13, 16, 7, 4, C.ink).rect(23, 16, 7, 4, C.ink);
  if (panic) p.rect(14, 16, 4, 4, W).rect(24, 16, 4, 4, W).rect(15, 17, 2, 2, C.ink).rect(25, 17, 2, 2, C.ink);
  else if (shut) p.rect(14, 18, 4, 1, W).rect(24, 18, 4, 1, W);
  else p.rect(14, 17, 4, 2, W).rect(24, 17, 4, 2, W).rect(14, 17, 2, 2, C.ink).rect(24, 17, 2, 2, C.ink);
  // The moustache does not fit in the helm.
  const m = panic ? -2 : open ? -1 : 0;
  if (open) p.rect(19, 24, 6, 3, C.ink).rect(20, 26, 4, 1, C.imp1);
  for (let i = 0; i < 12; i++) {
    const y = 22 + Math.round(Math.sin(i / 3.2) * 2.4) - (i > 8 ? i - 8 : 0) + (i > 5 ? m : 0);
    p.rect(20 - i, y, 1, 3 - (i > 9 ? 1 : 0), i % 4 ? C.wood1 : C.wood0).rect(23 + i, y, 1, 3 - (i > 9 ? 1 : 0), i % 4 ? C.wood1 : C.wood2);
  }
  // Shield with a coat of arms: a coin, rampant.
  p.rect(2, 25, 12, 11, C.blue2).rect(3, 36, 10, 2, C.blue2).rect(5, 38, 6, 2, C.blue3).rect(2, 25, 12, 1, C.gold1).rect(2, 25, 1, 11, C.gold1).rect(13, 25, 1, 11, C.gold2);
  p.ball(7.5, 31, 3.6, 3.6, gold).rect(7, 29, 1, 5, C.gold3);
  return p.outline(C.ink);
}

function archmage(pose: FoePose): Px {
  const panic = pose === 'panic';
  const open = pose === 'talk' || pose === 'laugh';
  const shut = pose === 'blink' || pose === 'laugh';
  const p = new Px(42, 48);
  for (let j = 0; j < 22; j++) { // robe
    const half = 6 + j * 0.36;
    for (let i = -half; i <= half; i++) p.set(21 + i, 25 + j, Math.abs(i) > half - 1.2 ? C.gold1 : i < -half * 0.4 ? C.blue1 : i > half * 0.45 ? C.blue3 : C.blue2);
  }
  for (const [x, y] of [[15, 34], [25, 31], [22, 40], [16, 43], [28, 42]]) p.rect(x, y, 1, 3, C.gold1).rect(x - 1, y + 1, 3, 1, C.gold1);
  p.rect(14, 15, 14, 10, C.skin0).rect(26, 15, 2, 10, C.skin1);
  // Beard in three tiers.
  p.rect(13, 21, 16, 5, W).rect(14, 26, 14, 5, C.ghost1).rect(16, 31, 10, 4, W).rect(18, 35, 6, 3, C.ghost1).rect(20, 38, 2, 2, C.ghost2);
  p.rect(26, 21, 3, 5, C.ghost2).rect(25, 26, 3, 5, C.ghost2);
  if (panic) p.rect(15, 16, 5, 5, W).rect(22, 16, 5, 5, W).rect(17, 18, 2, 2, C.ink).rect(24, 18, 2, 2, C.ink).rect(18, 22, 6, 4, C.ink);
  else p.rect(16, 18, 2, shut ? 1 : 2, C.ink).rect(23, 18, 2, shut ? 1 : 2, C.ink).rect(14, 15, 5, 1, W).rect(22, 15, 5, 1, W).rect(19, 24, 4, 1, C.skin1);
  if (open) p.rect(18, 23, 6, 4, C.ink).rect(19, 26, 4, 1, C.imp1);
  // Jeweller's loupe over one eye.
  p.ellipse(16.5, 18.5, 3.6, 3.6, C.gold1).ellipse(16.5, 18.5, 2.4, 2.4, C.glass0).rect(16, 18, 2, 2, C.ink).line(13, 20, 11, 26, C.gold2);
  p.rect(18, 19, 4, 3, C.skin1).rect(18, 19, 3, 2, C.skin0);
  // Hat, slumped under its own importance.
  for (let j = 0; j < 14; j++) {
    const half = 1.5 + j * 0.62;
    const cx = 21 + (14 - j) * 0.55;
    for (let i = -half; i <= half; i++) p.set(cx + i, 1 + j, i < -half * 0.3 ? C.blue1 : i > half * 0.5 ? C.blue3 : C.blue2);
  }
  p.rect(9, 14, 25, 2, C.blue3).rect(9, 14, 25, 1, C.blue1).rect(14, 11, 16, 3, C.gold1).rect(20, 11, 4, 3, C.imp1).rect(17, 7, 2, 2, C.gold0).rect(27, 3, 3, 3, C.gold0);
  // Brass scales in one hand, a floating ledger by the other.
  p.rect(4, 22, 1, 17, C.gold2).rect(0, 23, 10, 1, C.gold1).rect(0, 29, 4, 2, C.gold1).rect(6, 27, 4, 2, C.gold1).rect(1, 24, 1, 5, C.cream2).rect(7, 24, 1, 3, C.cream2).rect(1, 28, 2, 1, C.glass1);
  p.rect(9, 30, 6, 3, C.blue1).rect(5, 30, 4, 3, C.skin0).rect(29, 28, 5, 3, C.blue3).rect(33, 26, 3, 3, C.skin1);
  p.rect(32, 17, 9, 7, C.imp2).rect(33, 17, 7, 6, C.cream0).rect(36, 17, 1, 6, C.cream2).rect(34, 19, 2, 1, C.cream3).rect(37, 19, 2, 1, C.cream3).rect(34, 21, 2, 1, C.cream3);
  return p.outline(C.ink);
}

function captain(pose: FoePose): Px {
  const panic = pose === 'panic';
  const open = pose === 'talk' || pose === 'laugh';
  const shut = pose === 'blink' || pose === 'laugh';
  const p = new Px(44, 44);
  p.rect(12, 22, 20, 14, C.blue3).rect(12, 22, 4, 14, C.blue2).rect(18, 22, 8, 14, C.cream0).rect(24, 22, 2, 14, C.cream2);
  p.rect(16, 22, 2, 14, C.gold1).rect(26, 22, 2, 14, C.gold2).rect(12, 33, 20, 3, C.wood3).rect(20, 33, 4, 3, C.gold1);
  for (const y of [24, 28]) p.rect(20, y, 1, 1, C.gold2).rect(23, y, 1, 1, C.gold2);
  p.rect(10, 35, 6, 4, C.blue3).rect(28, 35, 6, 4, C.night0);
  p.rect(14, 36, 6, 6, C.ink).rect(12, 40, 8, 3, C.night1).rect(25, 36, 3, 7, C.wood1).rect(24, 36, 5, 2, C.wood2); // peg leg
  p.rect(9, 21, 6, 3, C.gold1).rect(29, 21, 6, 3, C.gold2);
  p.rect(14, 12, 16, 10, C.skin1).rect(14, 12, 12, 9, C.skin0);
  // Ginger beard with ribbons in it.
  p.rect(13, 17, 18, 5, C.wood1).rect(15, 22, 14, 4, C.wood1).rect(18, 26, 8, 2, C.wood2).rect(14, 17, 5, 2, C.wood0).rect(16, 25, 2, 2, C.imp1).rect(26, 25, 2, 2, C.imp1);
  if (panic) p.rect(15, 12, 5, 5, W).rect(17, 14, 2, 2, C.ink).rect(19, 19, 6, 4, C.ink);
  else p.rect(16, 13, 3, 3, W).rect(16, 14, 2, 2, C.ink).rect(18, 19, 7, 1, C.ink).set(20, 19, C.gold1);
  if (open) p.rect(18, 19, 7, 4, C.ink).rect(19, 19, 5, 1, W).rect(20, 22, 3, 1, C.imp1);
  if (shut) p.rect(16, 13, 3, 3, C.skin0).rect(16, 14, 3, 1, C.ink);
  p.rect(23, 12, 5, 4, C.ink).line(14, 10, 30, 14, C.ink); // eye patch
  p.rect(19, 15, 4, 3, C.coral);
  // Bicorne with a price tag still attached.
  for (let i = -15; i <= 15; i++) { const h = Math.round(7 - (i * i) / 34); const y = 11 - h + (Math.abs(i) > 11 ? -1 : 0); p.rect(22 + i, y, 1, h, C.blue3).set(22 + i, y, C.gold1).set(22 + i, 10, C.blue2); }
  p.ball(22, 7, 2.6, 2.6, [C.cream0, C.cream1, C.cream3]).rect(21, 7, 1, 1, C.ink).rect(23, 7, 1, 1, C.ink);
  p.rect(36, 10, 1, 3, C.cream2).rect(34, 13, 5, 4, C.cream0).rect(35, 15, 3, 1, C.imp1);
  // Hook hand holding a contract, sword on the other side.
  p.rect(8, 23, 5, 7, C.blue2).rect(6, 29, 4, 2, C.gold1).art(1, 27, ['.SS..', 'S..S.', '...S.', '..SSS'], KEY).rect(0, 30, 6, 9, C.cream0).rect(1, 32, 4, 1, C.cream3).rect(1, 34, 3, 1, C.cream3).rect(3, 36, 2, 2, C.imp1);
  p.rect(31, 23, 5, 7, C.night0).rect(33, 29, 3, 3, C.skin1).rect(32, 32, 7, 1, C.gold1).line(35, 33, 40, 42, C.steel0).line(36, 33, 41, 42, C.steel2);
  // The parrot is unimpressed.
  p.ball(32, 16, 3, 4, [C.slime0, C.slime1, C.slime2]).rect(29, 14, 2, 2, C.gold2).set(31, 14, C.ink).rect(33, 20, 2, 3, C.imp1);
  return p.outline(C.ink);
}

/** A tired, kind face, and a crown a size and a half too big for it. */
export function aldousHead(p: Px, x = 11, y = 14, crown = true): void {
  p.rect(x - 1, y - 4, 14, 5, C.wood2).rect(x - 1, y, 2, 6, C.wood3).rect(x + 11, y, 2, 6, C.wood3).rect(x + 1, y + 1, 4, 1, C.wood2);
  if (!crown) {
    // Flat, and dripping, and with a mark all the way round it where something has been too heavy for years.
    p.ball(x + 6, y - 3, 8, 5, [C.wood2, C.wood2, C.wood3]).rect(x, y, 12, 1, C.wood3).rect(x + 1, y + 1, 10, 1, C.skin1).rect(x + 7, y + 1, 1, 4, C.wood3).rect(x + 3, y + 1, 1, 2, C.wood3);
    p.rect(x + 1, y + 6, 3, 1, C.skin1).rect(x + 8, y + 6, 3, 1, C.skin1);
    return;
  }
  p.rect(x - 3, y - 6, 18, 5, C.gold1).rect(x - 3, y - 6, 18, 1, C.gold0).rect(x + 10, y - 6, 5, 5, C.gold2).rect(x - 3, y - 2, 18, 1, C.gold3);
  for (const k of [0, 5, 10, 15]) p.rect(x - 3 + k, y - 10, 3, 4, k > 9 ? C.gold2 : C.gold1).rect(x - 2 + k, y - 12, 1, 2, C.gold0);
  p.set(x + 1, y - 4, C.imp1).set(x + 6, y - 4, C.blue1).set(x + 11, y - 4, C.imp1).rect(x + 12, y - 2, 4, 2, W).rect(x + 13, y - 1, 3, 1, C.cream2);
  p.rect(x + 1, y + 6, 3, 1, C.skin1).rect(x + 8, y + 6, 3, 1, C.skin1);
}
function king(pose: FoePose): Px {
  const p = new Px(50, 50);
  // A plain black chair, a good deal too tall for anybody. It was his great-grandfather's.
  p.rect(12, 1, 26, 40, C.night1).rect(12, 1, 3, 40, C.royal3).rect(34, 1, 4, 40, C.night0).rect(16, 5, 17, 34, C.royal3).rect(17, 6, 15, 32, C.royal4).rect(11, 0, 28, 2, C.royal2).ball(12, 1, 2, 2, [C.gold1, C.gold2]).ball(37, 1, 2, 2, [C.gold1, C.gold2]);
  p.rect(9, 40, 32, 6, C.night1).rect(9, 40, 32, 1, C.royal2).rect(10, 46, 5, 4, C.night0).rect(35, 46, 5, 4, C.night0);
  const him = person({ top: [C.royal2, C.royal3, C.night1], robe: true, hair: C.wood3 }, pose);
  aldousHead(him);
  him.rect(14, 25, 6, 4, W).rect(16, 27, 2, 3, C.ink).rect(5, 27, 5, 3, C.ink).rect(5, 27, 5, 1, C.royal1);
  for (let y = 0; y < 35; y++) for (let x = 0; x < 34; x++) { const c = him.get(x, y); if (c) p.set(x + 8, y + 7, c); }
  p.rect(6, 31, 5, 11, C.night1).rect(39, 31, 5, 11, C.night0).rect(5, 29, 7, 3, C.royal2).rect(38, 29, 7, 3, C.royal3);
  // His knees, and both of his feet a little way off the ground.
  p.rect(16, 40, 8, 5, C.royal3).rect(26, 40, 8, 5, C.night1).rect(16, 40, 8, 1, C.royal2).rect(17, 45, 6, 3, C.ink).rect(27, 45, 6, 3, C.ink);
  return finish(p);
}

/** Bosses do not do vulnerable, but they do sweat. */
function boss(draw: (pose: FoePose) => Px, pose: FoePose, face: [x: number, y: number]): Px {
  const p = draw(pose === 'worry' ? 'talk' : pose === 'sad' || pose === 'dizzy' ? 'blink' : pose);
  if (pose === 'worry') { drop(p, face[0] - 3, face[1] - 3); drop(p, face[0] + 17, face[1] - 1); }
  return grow(p);
}
export function drawFoe(kind: FoeKind, pose: FoePose): Px {
  switch (kind) {
    case 'reginald': return boss(reginald, pose, [13, 14]);
    case 'archmage': return boss(archmage, pose, [14, 15]);
    case 'captain': return boss(captain, pose, [14, 12]);
    case 'king': return grow(king(pose));
    default: return trim(COMMON[kind](pose));
  }
}
/** Drops empty rows under the feet and over the hat. */
function trim(p: Px): Px {
  const used = (y: number) => { for (let x = 0; x < p.w; x++) if (p.get(x, y)) return true; return false; };
  let [top, bottom] = [0, p.h - 1];
  while (top < bottom && !used(top)) top++;
  while (bottom > top && !used(bottom)) bottom--;
  return new Px(p.w, bottom - top + 1).blit(p, 0, -top);
}

// --- Lord Gloam ---------------------------------------------------------

export type LordPose = 'idle' | 'blink' | 'talk' | 'point' | 'cheer' | 'sulk' | 'cast' | 'calm' | 'speak' | 'kneel' | 'sit' | 'doze' | 'smirk' | 'smile';

export const drawLord = (pose: LordPose): Px => grow(lord(pose));
/** Up on the seat of a chair: the same picture, with room underneath. */
export function drawLordSeated(pose: 'sit' | 'doze'): Px {
  const all = drawLord(pose);
  return new Px(all.w, all.h + 18).blit(all, 0, 0);
}
/** Head and collar, for beside the words. */
export function drawLordFace(pose: LordPose): Px {
  const all = lord(pose);
  const o = new Px(33, 28);
  const down = pose === 'sulk' ? 3 : pose === 'kneel' || pose === 'sit' || pose === 'doze' ? 7 : 0;
  for (let y = 0; y < 28; y++) for (let x = 0; x < 33; x++) o.set(x, y, all.get(x, y + down));
  return o;
}
function lord(pose: LordPose): Px {
  const p = new Px(36, 36);
  const skin = [C.lord0, C.lord1, C.lord1, C.lord2, C.lord3];
  const kneel = pose === 'kneel';
  const sat = pose === 'sit' || pose === 'doze';
  const y = kneel || sat ? 7 : pose === 'sulk' ? 3 : 0;
  for (let j = 0; j < 14 - y; j++) {
    const half = 5 + j * 0.5;
    for (let i = -half; i <= half; i++) p.set(16 + i, 20 + y + j, Math.abs(i) > half - 2 ? C.imp1 : i > 1 ? C.imp3 : C.imp2);
  }
  p.rect(12, 21 + y, 9, 11 - y, C.lord3).rect(13, 22 + y, 7, 3, C.night1).rect(15, kneel || sat ? 31 : 26, 3, 2, C.gold1);
  if (sat) p.rect(12, 33, 3, 3, C.ink).rect(18, 33, 3, 3, C.ink);
  else if (!kneel) p.rect(12, 32, 3, 2, C.ink).rect(18, 32, 3, 2, C.ink);
  for (let i = 0; i < 6; i++) p.ellipse(10 + i * 2.4, 21 + y + (i % 2), 1.6, 1.4, i % 2 ? C.cream1 : C.cream0);
  p.ball(16, 14 + y, 8, 7.2, skin);
  p.art(3, 11 + y, ['LL...', '.LLL.', '..LLL', '...LL'], { L: C.lord1 });
  p.art(24, 11 + y, ['...LL', '.LLL.', 'LLL..', 'LL...'], { L: C.lord2 });
  p.art(5, 1 + y, ['c.....', 'cc....', 'cce...', '.cce..', '.ccee.', '..ceet', '...eet'], KEY);
  p.art(21, 1 + y, ['.....c', '....ce', '...cee', '..cee.', '.ceet.', 'ceet..', 'eet...'], KEY);
  p.art(12, 1 + y, ['y...y...y', 'yy.yyy.yY', 'yyyyyyyYY', 'yryybyyrY', 'YYYYYYYYY'], KEY);
  const hollow = pose === 'calm' || pose === 'speak' || kneel || pose === 'sit';
  if (pose === 'blink' || pose === 'sulk' || pose === 'doze') p.rect(11, 14 + y, 4, 1, C.ink).rect(18, 14 + y, 4, 1, C.ink);
  // Nobody at home: heavy lids, level brows, and no teeth.
  else if (hollow) {
    p.rect(11, 13 + y, 4, 3, C.gold0).rect(18, 13 + y, 4, 3, C.gold0).rect(13, 13 + y + (kneel ? 1 : 0), 2, kneel ? 2 : 3, C.ink).rect(19, 13 + y + (kneel ? 1 : 0), 2, kneel ? 2 : 3, C.ink).rect(11, 12 + y, 4, 1, C.lord3).rect(18, 12 + y, 4, 1, C.lord3);
    p.line(10, 10 + y, 13, 9 + y, C.lord3).line(22, 10 + y, 19, 9 + y, C.lord3).rect(11, 17 + y, 3, 1, C.lord2).rect(19, 17 + y, 3, 1, C.lord2);
  } else {
    const iris = pose === 'cast' ? C.glow : C.gold0;
    p.rect(11, 11 + y, 4, 5, iris).rect(18, 11 + y, 4, 5, iris);
    if (pose === 'cast') p.rect(12, 12, 2, 3, W).rect(19, 12, 2, 3, W);
    else p.rect(13, 12 + y, 2, 4, C.ink).rect(19, 12 + y, 2, 4, C.ink);
    // When he forgets to frown, his brows go up instead.
    if (pose === 'smirk' || pose === 'smile') p.line(10, 10, 13, 9, C.lord3).line(22, 10, 19, 9, C.lord3);
    else p.line(10, 9 + y, 14, 11 + y, C.lord3).line(22, 9 + y, 18, 11 + y, C.lord3);
  }
  if (pose === 'cheer' || pose === 'point' || pose === 'cast' || pose === 'talk') p.rect(13, 17, 7, 4, C.ink).rect(14, 17, 1, 1, W).rect(18, 17, 1, 1, W).rect(15, 19, 3, 2, C.imp1);
  else if (pose === 'sulk') p.rect(14, 18 + y, 5, 1, C.ink).set(13, 19 + y, C.ink).set(19, 19 + y, C.ink).set(20, 16 + y, C.glass1).set(20, 17 + y, C.glass2);
  else if (hollow) { if (pose === 'speak') p.rect(15, 18, 4, 3, C.ink).rect(16, 20, 2, 1, C.imp1); else p.rect(14, 19 + y, 5, 1, C.ink); }
  else if (pose === 'doze') p.rect(14, 19 + y, 5, 1, C.ink);
  else if (pose === 'smirk') p.rect(13, 19, 6, 1, C.ink).set(19, 18, C.ink).set(20, 17, C.ink).set(18, 20, W);
  else if (pose === 'smile') p.rect(14, 19, 5, 1, C.ink).set(13, 18, C.ink).set(19, 18, C.ink).set(12, 17, C.ink).set(20, 17, C.ink).set(14, 20, W).set(18, 20, W);
  else p.rect(13, 18, 7, 1, C.ink).set(20, 17, C.ink).set(14, 19, W).set(18, 19, W);
  const arm = (x0: number, y0: number, x1: number, y1: number) => {
    p.line(x0, y0, x1, y1, C.lord1).line(x0, y0 + 1, x1, y1 + 1, C.lord2).rect(x1 - 1, y1 - 1, 3, 3, C.lord0);
  };
  // Both hands out, and held very still.
  if (kneel) { arm(21, 29, 30, 31); arm(20, 31, 28, 33); }
  else if (sat) { arm(22, 29, 26, 31); arm(9, 29, 5, 31); }
  else if (pose === 'point') { arm(21, 24, 31, 19); p.rect(32, 18, 3, 1, C.lord0); arm(10, 24, 7, 28); }
  else if (pose === 'cheer') { arm(22, 23, 30, 14); arm(9, 23, 3, 17); }
  else if (pose === 'cast') {
    arm(22, 23, 30, 15); arm(10, 24, 7, 28);
    p.outline(C.ink);
    p.ball(31, 9, 3.4, 3.4, [W, C.glow, C.lord0, C.lord1]).set(27, 6, C.glow).set(34, 4, C.glow).set(30, 3, C.lord0).set(35, 11, C.lord0);
    return p;
  } else { arm(22, 24, 24, 29); arm(9, 24, 8, 29); }
  return p.outline(C.ink);
}
