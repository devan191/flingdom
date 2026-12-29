import { C } from './palette';
import { sketch } from './aftermath';
import { Px } from './px';

const W = '#ffffff';
/** Things worth holding up to look at. */
export function drawKeepsake(kind: 'chest' | 'letter' | 'cup' | 'lantern' | 'bell' | 'egg' | 'mirror' | 'ticket' | 'musicbox' | 'scarf' | 'card' | 'sketch' | 'tag'): Px {
  if (kind === 'mirror') {
    // A small hand mirror. The glass is a good deal deeper than the mirror is.
    const p = new Px(30, 44);
    p.ellipse(14.5, 14, 13, 13.6, C.steel2).ellipse(14, 13.4, 12.4, 13, C.steel1).ellipse(14.5, 14, 10, 10.6, C.night0);
    p.ball(14.5, 14.6, 9, 9.6, [C.glass1, C.blue1, C.blue2, C.blue3, C.deep1]);
    for (const [x, y] of [[1, 8], [27, 9], [5, 2], [23, 2], [14, 0], [1, 20], [27, 20]]) p.rect(x, y, 2, 2, C.steel0);
    p.line(8, 14, 14, 7, W).line(9, 15, 15, 8, C.glass0).line(16, 19, 19, 16, C.glass0);
    // Something in there, a long way back.
    p.rect(14, 16, 3, 5, C.deep1).rect(15, 14, 1, 2, C.deep1);
    p.rect(12, 27, 5, 15, C.steel2).rect(12, 27, 2, 15, C.steel1).rect(16, 27, 1, 15, C.steel3).rect(11, 30, 7, 2, C.steel0).rect(11, 40, 7, 3, C.steel1).rect(13, 34, 2, 3, C.slime2).rect(12, 37, 2, 2, C.slime3);
    return p.outline(C.ink);
  }
  if (kind === 'musicbox') {
    // Walnut, with a key in the side, and a lid that has never quite shut.
    const p = new Px(42, 36);
    for (let j = 0; j < 9; j++) p.rect(7 - (j >> 2), 2 + j, 28, 1, j < 2 ? C.wood0 : C.wood1);
    p.rect(9, 5, 22, 5, C.imp3).rect(9, 5, 22, 1, C.night0).rect(11, 7, 18, 3, C.imp2);
    p.rect(4, 13, 32, 17, C.wood1).rect(4, 13, 32, 2, C.wood0).rect(4, 27, 32, 3, C.wood3).rect(33, 13, 3, 17, C.wood2).rect(3, 30, 5, 3, C.gold2).rect(31, 30, 5, 3, C.gold3);
    p.rect(8, 11, 22, 2, C.steel2); for (let x = 9; x < 30; x += 2) p.rect(x, 10 + ((x * 7) % 3 ? 0 : 1), 1, 2, C.gold1);
    p.rect(9, 18, 18, 7, C.gold3).rect(10, 19, 16, 5, C.wood3); for (const [x, y] of [[12, 21], [15, 20], [18, 22], [21, 20]]) p.rect(x, y, 2, 2, C.gold1).rect(x + 1, y - 2, 1, 2, C.gold0);
    p.rect(36, 20, 3, 2, C.gold2).ellipse(40, 18, 1.6, 2.2, C.gold1).ellipse(40, 24, 1.6, 2.2, C.gold2);
    return p.outline(C.ink);
  }
  if (kind === 'scarf') {
    // A very old one, folded over. The hole has been darned in the wrong colour.
    const p = new Px(42, 36);
    for (let j = 0; j < 14; j++) p.rect(5 - (j >> 3), 5 + j, 32 + (j >> 2), 1, j < 2 ? C.imp0 : j % 4 === 3 ? C.imp2 : C.imp1);
    for (let j = 0; j < 14; j++) p.rect(7, 18 + j, 11, 1, j % 4 === 3 ? C.imp2 : C.imp1).rect(23, 18 + j, 11, 1, j % 4 === 1 ? C.imp3 : C.imp2);
    for (const x of [7, 10, 13, 16, 23, 26, 29, 32]) p.rect(x, 32, 1, 3, x < 20 ? C.imp0 : C.imp1);
    for (let x = 26; x < 34; x += 2) p.rect(x, 9, 1, 6, C.slime1).rect(26, 9 + (x - 26), 8, 1, C.slime2);
    p.ball(12, 11, 4, 3, [W, C.gold0, C.gold1, C.imp0]);
    return p.outline(C.ink);
  }
  if (kind === 'card') {
    const p = new Px(44, 28);
    p.rect(2, 3, 40, 22, C.cream0).rect(2, 3, 40, 1, W).rect(2, 23, 40, 2, C.cream2).rect(41, 4, 1, 20, C.cream2).rect(5, 6, 34, 16, C.cream0).rect(5, 6, 34, 1, C.cream2).rect(5, 21, 34, 1, C.cream2);
    for (const [x, w] of [[9, 7], [18, 13]] as const) p.rect(x, 10, w, 1, C.ink).rect(x, 12, w - 2, 1, C.ink);
    // He leans on that one.
    p.rect(9, 16, 4, 1, C.ink).rect(15, 15, 7, 3, C.ink).rect(24, 16, 4, 1, C.ink).rect(30, 16, 6, 1, C.ink);
    return p.outline(C.ink);
  }
  if (kind === 'sketch') {
    // One sheet, gone brown, with a corner missing. Two folds in it, from being in somebody's pocket.
    const p = new Px(31, 36);
    p.rect(2, 2, 27, 31, C.cream0).rect(2, 2, 27, 1, W).rect(2, 32, 27, 1, C.cream2).rect(28, 3, 1, 30, C.cream1).rect(2, 17, 27, 1, C.cream1).rect(15, 3, 1, 29, C.cream1).rect(25, 2, 4, 3, null).rect(3, 28, 5, 4, C.cream1);
    return sketch(p, 5, 6).outline(C.ink);
  }
  if (kind === 'tag') {
    // The ticket off a stick.
    const p = new Px(44, 26);
    p.rect(8, 3, 34, 20, C.cream0).rect(8, 3, 34, 1, W).rect(8, 21, 34, 2, C.cream2).rect(6, 6, 2, 14, C.cream0).rect(4, 9, 2, 8, C.cream1).ellipse(10, 13, 2, 2, C.ink).line(0, 4, 10, 13, C.wood1);
    p.rect(15, 8, 3, 2, C.ink).rect(19, 8, 8, 2, C.ink).rect(30, 8, 7, 2, C.ink).rect(15, 14, 22, 1, C.cream2).rect(15, 16, 4, 3, C.imp1).rect(21, 17, 9, 1, C.imp1);
    return p.outline(C.ink);
  }
  if (kind === 'ticket') {
    const p = new Px(44, 28);
    p.rect(6, 3, 36, 21, C.butter).rect(6, 3, 36, 1, W).rect(6, 22, 36, 2, C.gold2).rect(4, 6, 2, 15, C.butter).rect(2, 9, 2, 9, C.gold1).ellipse(8, 13, 2, 2, C.ink).line(0, 6, 8, 13, C.cream2);
    for (const [y, n] of [[7, 22], [11, 15]] as const) for (let x = 0; x < n; x++) if ((x * 5 + y) % 6) p.set(14 + x, y + (x % 3 ? 0 : 1), C.lord3);
    p.rect(14, 17, 21, 2, C.night0).rect(24, 16, 5, 4, C.ink).rect(25, 17, 2, 2, C.butter);
    return p.outline(C.ink);
  }
  if (kind === 'bell') {
    // Green with weather, a nick out of the lip, and nothing inside it to ring.
    const p = new Px(34, 38);
    const brass = [C.gold0, C.gold1, C.gold2, C.wood2];
    p.rect(13, 1, 8, 2, C.wood1).rect(13, 1, 2, 6, C.wood1).rect(19, 1, 2, 6, C.wood2);
    for (let y = 0; y < 24; y++) {
      const w = Math.round(6 + (y / 23) ** 2.4 * 7 + Math.min(3, y * 0.6));
      for (let x = -w; x < w; x++) { const t = (x + w) / (2 * w); p.set(17 + x, 7 + y, brass[t < 0.2 ? 0 : t < 0.52 ? 1 : t < 0.8 ? 2 : 3]); }
    }
    p.rect(1, 31, 32, 3, C.gold1).rect(1, 31, 32, 1, C.gold0).rect(22, 31, 11, 3, C.gold2).rect(4, 34, 26, 1, C.ink);
    for (const [x, y, n] of [[10, 12, 3], [20, 16, 4], [8, 22, 5], [23, 25, 4], [14, 28, 3], [6, 30, 2]]) p.rect(x, y, n, 2, C.slime2).rect(x + 1, y + 2, n - 1, 1, C.slime3);
    p.rect(7, 18, 20, 1, C.wood2).rect(6, 20, 22, 1, C.wood2);
    return p.rect(26, 31, 3, 3, null).outline(C.ink);
  }
  if (kind === 'lantern') {
    // Somebody's best one, dented, with a small blue flame in it.
    const p = new Px(30, 42);
    for (let a = 0; a < Math.PI; a += 0.08) p.rect(14 - Math.cos(a) * 8, 10 - Math.sin(a) * 8, 2, 2, C.steel2);
    p.rect(11, 8, 8, 3, C.wood1).rect(7, 11, 16, 3, C.wood1).rect(7, 11, 16, 1, C.wood0).rect(8, 14, 14, 20, C.night1).rect(5, 34, 20, 4, C.wood1).rect(5, 34, 20, 1, C.wood0).rect(5, 37, 20, 1, C.wood3);
    p.ball(15, 26, 6, 8, [C.glass0, C.blue0, C.blue1, C.blue2]).ball(15, 28, 3, 5, [W, W, C.glass0]).rect(14, 15, 2, 4, C.blue0);
    for (const x of [7, 21]) p.rect(x, 14, 2, 20, C.wood2).rect(x, 14, 1, 20, C.wood0);
    return p.rect(9, 17, 1, 9, W).outline(C.ink);
  }
  if (kind === 'chest') {
    const p = new Px(36, 30);
    p.ball(17.5, 11, 15, 9, [C.steel0, C.steel1, C.steel2, C.steel3]).rect(0, 12, 36, 18, null);
    p.rect(3, 12, 30, 15, C.steel2).rect(3, 12, 30, 2, C.steel1).rect(3, 24, 30, 3, C.steel3).rect(3, 11, 30, 1, C.ink);
    for (const x of [6, 27]) p.rect(x, 4, 3, 23, C.steel3).rect(x, 4, 1, 23, C.steel1).set(x + 1, 15, C.gold1).set(x + 1, 22, C.gold1);
    return p.rect(14, 9, 8, 9, C.gold2).rect(14, 9, 8, 1, C.gold0).rect(15, 10, 6, 7, C.gold1).ellipse(17.5, 12.5, 1.4, 1.4, C.ink).rect(17, 13, 2, 3, C.ink).outline(C.ink);
  }
  if (kind === 'egg') {
    const p = new Px(26, 32);
    p.ball(12.5, 18, 10, 11.5, [W, C.cream0, C.butter, C.gold1, C.gold2]).ball(12.5, 12, 8, 9.4, [W, W, C.cream0, C.butter, C.gold1]);
    for (const [x, y] of [[7, 20], [15, 24], [17, 15], [10, 27], [13, 18]]) p.rect(x, y, 2, 2, C.gold1);
    return p.rect(8, 7, 2, 4, W).outline(C.ink);
  }
  if (kind === 'letter') {
    const p = new Px(34, 38);
    p.rect(3, 2, 28, 33, C.cream0).rect(3, 33, 28, 2, C.cream2).rect(29, 2, 2, 33, C.cream1).rect(3, 12, 28, 1, C.cream1).rect(3, 23, 28, 1, C.cream1);
    [18, 22, 20, 23, 16, 21, 19, 9].forEach((w, i) => { for (let x = 0; x < w; x++) if ((x * 7 + i * 3) % 6) p.set(6 + x, 6 + i * 3 + ((x + i) % 3 ? 0 : 1), C.lord3); });
    return p.ball(25, 29, 3.4, 3.4, [C.imp0, C.imp1, C.imp2]).set(25, 29, C.imp3).outline(C.ink);
  }
  const p = new Px(40, 32);
  for (const [x, a, b] of [[3, C.blue0, C.blue1], [21, C.pink, C.imp1]] as const) {
    p.ellipse(x + 13, 20, 3.4, 4, a).ellipse(x + 13, 20, 1.6, 2, null as unknown as string);
    p.rect(x, 14, 13, 9, C.cream0).rect(x + 1, 23, 11, 2, C.cream1).rect(x + 3, 25, 7, 1, C.cream2).rect(x, 14, 13, 2, C.wood2).rect(x, 18, 13, 2, a).rect(x + 10, 18, 3, 2, b).rect(x - 2, 27, 17, 2, C.cream1);
  }
  p.outline(C.ink);
  for (const x of [8, 26]) for (let y = 0; y < 11; y++) p.set(x + Math.sin(y * 0.8 + x) * 2, 11 - y, y % 4 ? C.cream0 : null);
  return p;
}
