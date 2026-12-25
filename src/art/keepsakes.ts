import { C } from './palette';
import { Px } from './px';

const W = '#ffffff';
/** The things a heart can be hidden in, one inside the other, plus what was wrapped round it. */
export function drawKeepsake(kind: 'chest' | 'hare' | 'duck' | 'egg' | 'needle' | 'letter' | 'cup'): Px {
  if (kind === 'chest') {
    const p = new Px(36, 30);
    p.ball(17.5, 11, 15, 9, [C.steel0, C.steel1, C.steel2, C.steel3]).rect(0, 12, 36, 18, null);
    p.rect(3, 12, 30, 15, C.steel2).rect(3, 12, 30, 2, C.steel1).rect(3, 24, 30, 3, C.steel3).rect(3, 11, 30, 1, C.ink);
    for (const x of [6, 27]) p.rect(x, 4, 3, 23, C.steel3).rect(x, 4, 1, 23, C.steel1).set(x + 1, 15, C.gold1).set(x + 1, 22, C.gold1);
    return p.rect(14, 9, 8, 9, C.gold2).rect(14, 9, 8, 1, C.gold0).rect(15, 10, 6, 7, C.gold1).ellipse(17.5, 12.5, 1.4, 1.4, C.ink).rect(17, 13, 2, 3, C.ink).outline(C.ink);
  }
  if (kind === 'hare') {
    const p = new Px(34, 40);
    const fur = [C.butter, C.fur0, C.fur1, C.fur2];
    p.ball(5, 31, 3, 3, [W, C.cream0, C.cream2]); // tail
    p.ball(14, 28, 9, 8, fur).ball(22, 21, 6, 8, fur).ball(10, 33, 6, 4, fur);
    for (const [x, lean] of [[19, -0.25], [24, 0.12]]) for (let y = 0; y < 13; y++) p.rect(x + y * -lean, 14 - y, 4, 1, C.fur0).rect(x + 1 + y * -lean, 14 - y, 2, 1, y > 1 && y < 11 ? C.pink : C.fur0);
    p.ball(24, 17, 6.4, 5.4, fur).ellipse(26, 16, 1.6, 2, W).rect(26, 15, 2, 3, C.ink).set(26, 15, W).rect(30, 17, 1, 2, C.pink).rect(28, 20, 2, 1, C.fur2);
    p.rect(20, 34, 7, 3, C.fur0).rect(9, 36, 10, 2, C.fur0).ball(22, 25, 2.4, 3.4, [C.cream0, C.cream1]);
    return p.rect(17, 23, 3, 4, C.cream0).rect(18, 24, 1, 2, C.imp1).outline(C.ink); // the auction tag
  }
  if (kind === 'duck') {
    const p = new Px(38, 32);
    p.ball(15, 21, 12, 7.5, [C.gold0, C.gold0, C.gold1, C.gold2]).rect(1, 15, 5, 4, C.gold1).rect(2, 13, 3, 3, C.gold0);
    p.ball(25, 10, 7, 6.6, [W, C.gold0, C.gold1, C.gold2]).rect(21, 14, 7, 4, C.gold1);
    p.ball(13, 20, 7, 4, [C.butter, C.gold1, C.gold2]).rect(8, 23, 8, 1, C.gold2);
    return p.rect(31, 10, 6, 2, C.imp0).rect(31, 12, 5, 2, C.gold2).rect(26, 7, 2, 3, C.ink).set(26, 7, W).rect(11, 28, 2, 3, C.imp0).rect(18, 28, 2, 3, C.imp0).rect(11, 30, 4, 1, C.imp0).rect(18, 30, 4, 1, C.imp0).outline(C.ink);
  }
  if (kind === 'egg') {
    const p = new Px(26, 32);
    p.ball(12.5, 18, 10, 11.5, [W, C.cream0, C.butter, C.gold1, C.gold2]).ball(12.5, 12, 8, 9.4, [W, W, C.cream0, C.butter, C.gold1]);
    for (const [x, y] of [[7, 20], [15, 24], [17, 15], [10, 27], [13, 18]]) p.rect(x, y, 2, 2, C.gold1);
    return p.rect(8, 7, 2, 4, W).outline(C.ink);
  }
  if (kind === 'needle') {
    const p = new Px(34, 34);
    for (let i = 0; i < 26; i++) p.rect(4 + i, 29 - i, i > 19 ? 3 : i > 6 ? 2 : 1, i > 19 ? 3 : i > 6 ? 2 : 1, i % 7 < 2 ? W : C.steel1);
    p.rect(26, 6, 3, 3, C.ink).set(27, 7, C.imp1);
    // A loop of red thread still through the eye.
    for (let a = 0; a < 5.6; a += 0.12) p.set(22 + Math.cos(a) * (3 + a), 14 + Math.sin(a) * (3 + a * 1.1), a % 1 < 0.5 ? C.imp1 : C.imp0);
    p.outline(C.ink);
    for (const [x, y] of [[8, 14], [28, 24], [14, 6]]) p.rect(x, y - 1, 1, 3, C.gold0).rect(x - 1, y, 3, 1, C.gold0);
    return p;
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
