/** What is left standing for a minute or two, when a stronghold has come down. */
import { C } from './palette';
import { Px } from './px';
import { px, slab, STEEL, still, STONE, W, wall, WOOD, type Def } from './scenic';

const ICE = [C.frost0, C.frost1, C.frost2, C.frost3];
const MARBLE = [W, C.cream0, C.cream1, C.cream2];

/** A heap of whatever it used to be. */
const heap = (ramps: string[][], extra: (p: Px, r: () => number) => void, seed: number): Def => still(() => px(110, 44, (p, r) => {
  for (let row = 0; row < 3; row++) for (let k = 0; k < 9 - row * 3; k++) {
    const s = 8 + r() * 8;
    const [x, y] = [4 + row * 17 + k * 11.5 + r() * 5, 42 - row * 11 - s];
    p.rect(x - 1, y - 1, s * 1.35 + 2, s + 2, C.ink);
    slab(p, Math.round(x), Math.round(y), Math.round(s * 1.35), Math.round(s), ramps[Math.floor(r() * ramps.length)]);
  }
  extra(p, r);
}, seed));

/** Small things that somebody was fond of, about a dozen pixels each, standing on y. */
const LOVED: ((p: Px, x: number, y: number) => void)[] = [
  (p, x, y) => p.ball(x + 5, y - 8, 3.4, 3.4, [C.skin0, C.skin1]).rect(x + 2, y - 5, 7, 5, C.imp1).rect(x + 2, y - 11, 7, 3, C.wood1).set(x + 4, y - 8, C.ink).set(x + 6, y - 8, C.ink), // a doll
  (p, x, y) => p.ball(x + 5, y - 4, 4, 4, [C.wood0, C.wood1, C.wood2]).rect(x + 4, y - 12, 2, 6, C.wood3).rect(x + 3, y - 5, 4, 1, C.ink), // a fiddle
  (p, x, y) => { for (let j = 0; j < 8; j++) p.rect(x + 5 - Math.min(j, 7 - j), y - 9 + j, Math.min(j, 7 - j) * 2 + 1, 1, j < 4 ? C.coral : C.blue1); p.line(x + 5, y - 2, x + 9, y, C.cream0); }, // a kite
  (p, x, y) => p.rect(x + 1, y - 6, 9, 6, C.blue0).rect(x + 1, y - 6, 9, 1, W).rect(x + 9, y - 5, 3, 1, C.blue0).rect(x - 1, y - 5, 2, 3, C.blue0).rect(x + 4, y - 8, 3, 2, C.blue1), // a teapot
  (p, x, y) => p.ball(x + 5, y - 5, 4.6, 4.6, [C.butter, C.imp1, C.imp2]).rect(x + 1, y - 5, 9, 1, W), // a ball
  (p, x, y) => p.rect(x + 1, y - 7, 4, 5, W).rect(x + 6, y - 7, 4, 5, W).rect(x, y - 2, 5, 1, C.steel1).rect(x + 6, y - 2, 5, 1, C.steel1), // skates
  (p, x, y) => p.rect(x + 1, y - 9, 8, 9, C.slime2).rect(x + 1, y - 9, 1, 9, C.slime3).rect(x + 3, y - 7, 5, 1, C.gold1).rect(x + 2, y - 1, 7, 1, C.cream0), // a book
  (p, x, y) => p.rect(x + 2, y - 5, 7, 5, C.night1).rect(x, y - 6, 11, 2, C.night0).rect(x + 2, y - 7, 7, 2, C.imp2), // a hat
];
const ticket = (p: Px, x: number, y: number) => p.rect(x, y, 6, 4, W).rect(x + 1, y + 1, 4, 1, C.ink).rect(x + 1, y + 3, 2, 1, C.imp1);

export const AFTERMATH = {
  icerubble: heap([ICE, ICE, STEEL, [C.glass0, C.glass1, C.glass2]], (p, r) => { for (let k = 0; k < 9; k++) { const x = 8 + r() * 92; p.line(x, 40, x + 4, 30 - r() * 14, W); } p.rect(2, 41, 106, 2, C.frost1); }, 21),
  giltrubble: heap([WOOD, WOOD.slice(1), STONE, STEEL], (p, r) => { p.line(24, 18, 66, 3, C.wood1).line(24, 19, 66, 4, C.wood3).line(80, 30, 100, 9, C.steel2).line(81, 30, 101, 9, C.steel3); for (let k = 0; k < 16; k++) p.rect(6 + r() * 92, 14 + r() * 26, 3, 1, C.gold1); p.rect(2, 41, 106, 2, C.wood3); }, 22),
  marblerubble: heap([MARBLE, MARBLE, STONE, [C.gold0, C.gold1, C.gold2]], (p) => { for (const [x, y] of [[20, 24], [70, 30]]) { p.rect(x, y, 26, 9, C.cream0).rect(x, y, 26, 2, W).rect(x, y + 7, 26, 2, C.cream2); for (let k = 3; k < 26; k += 5) p.rect(x + k, y, 1, 9, C.cream2); } p.rect(2, 41, 106, 2, C.cream2); }, 23),

  /** Three hundred of them, or half of it, which is all that is still up. */
  drawerwall: still(() => px(336, 74, (p) => {
    p.rect(1, 1, 334, 72, C.steel3).rect(1, 1, 334, 3, C.steel0).rect(1, 4, 334, 1, C.steel1);
    for (let j = 0; j < 5; j++) for (let i = 0; i < 30; i++) {
      const [x, y] = [3 + i * 11, 6 + j * 13];
      p.rect(x, y, 10, 12, C.night1).rect(x + 1, y + 1, 8, 10, C.steel2).rect(x + 1, y + 1, 8, 1, C.steel1).rect(x + 1, y + 10, 8, 1, C.steel3).rect(x + 2, y + 3, 6, 2, C.cream0).rect(x + 4, y + 7, 2, 1, C.gold1);
    }
    for (let k = 0; k < 44; k++) p.rect(2 + ((k * 53) % 330), 0, 6, 2, W); // the snow that was on the roof
  })),
  /** The inside of the Custom House, once there is nothing in front of it. */
  giftshelves: still(() => px(330, 76, (p, r) => {
    wall(p, 1, 1, 328, 74, [C.wood2, C.wood3, C.sand4]);
    for (let j = 0; j < 4; j++) {
      const y = 17 + j * 18;
      p.rect(3, y, 324, 3, C.wood1).rect(3, y, 324, 1, C.wood0).rect(3, y + 2, 324, 1, C.wood3);
      for (let x = 6; x < 312;) { if (r() < 0.93) { LOVED[Math.floor(r() * LOVED.length)](p, x, y); if (r() < 0.5) ticket(p, x + 6, y - 4); } x += 13 + Math.floor(r() * 6); }
    }
    for (const x of [1, 82, 164, 246, 325]) slab(p, x, 1, 5, 74, [C.wood0, C.wood1, C.wood3]);
  }, 5)),
  /** And what there was in front of it. */
  customfront: still(() => px(342, 82, (p) => {
    wall(p, 2, 10, 338, 71, [C.steel1, C.steel2, C.steel3]);
    p.rect(0, 6, 342, 6, C.steel0).rect(0, 10, 342, 2, C.steel3);
    for (let x = 14; x < 330; x += 40) if (Math.abs(x - 158) > 24) { p.rect(x, 24, 16, 24, C.ink).rect(x + 1, 25, 14, 22, C.night1); for (let k = 3; k < 14; k += 4) p.rect(x + k, 25, 1, 22, C.steel1); }
    p.rect(146, 34, 50, 47, C.wood3).rect(148, 36, 46, 45, C.wood2).rect(170, 36, 2, 45, C.wood3).rect(165, 58, 3, 5, C.gold1).rect(174, 58, 3, 5, C.gold1);
    p.rect(128, 14, 86, 15, C.cream0).rect(128, 28, 86, 1, C.cream2);
    for (const [y, w] of [[17, 70], [22, 54]]) for (let x = 0; x < w; x += 4) p.rect(171 - w / 2 + x, y, 3, 3, C.ink);
  })),
  /** For weighing what makes you happy, with you. */
  bigscales: still(() => px(64, 76, (p) => {
    slab(p, 6, 66, 52, 8, STEEL); p.rect(4, 64, 56, 3, C.steel0).rect(4, 66, 56, 1, C.steel3);
    slab(p, 44, 24, 6, 42, STEEL); p.ball(47, 17, 14, 14, [C.gold0, C.gold1, C.gold2, C.gold3]).ellipse(47, 17, 11, 11, C.cream0);
    for (let a = 0; a < 12; a++) p.set(47 + Math.cos(a * 0.523) * 9, 17 + Math.sin(a * 0.523) * 9, C.ink);
    p.line(47, 17, 40, 12, C.imp1).rect(46, 16, 3, 3, C.ink);
  })),
  stick: still(() => px(20, 6, (p) => { p.rect(1, 2, 18, 2, C.wood1).rect(1, 2, 18, 1, C.wood0).rect(13, 1, 2, 1, C.wood1).rect(6, 4, 2, 1, C.wood2); })),

  /** The end of the pier, from a good way off. */
  farpier: still(() => px(250, 34, (p) => {
    for (let x = 8; x < 246; x += 26) slab(p, x, 10, 5, 23, [C.wood1, C.wood2, C.wood3]);
    p.rect(0, 7, 250, 6, C.wood2).rect(0, 7, 250, 1, C.wood0).rect(0, 11, 250, 2, C.wood3); for (let x = 6; x < 250; x += 8) p.rect(x, 8, 1, 3, C.wood3);
    slab(p, 237, 0, 5, 12, [C.wood1, C.wood2, C.wood3]); p.rect(236, 0, 7, 2, W);
  })),
  rope: still(() => px(4, 58, (p) => { for (let y = 0; y < 58; y++) p.rect(1, y, 2, 1, y % 4 < 2 ? C.wood0 : C.wood1); }, 1, false)),

  /** Five, up to the gates. He has only ever come down them with somebody holding his arm. */
  palacesteps: still(() => px(168, 52, (p) => {
    for (let k = 4; k >= 0; k--) {
      const half = 46 + (4 - k) * 9;
      const y = 2 + (4 - k) * 9;
      p.rect(84 - half, y, half * 2, 50 - y, C.cream2).rect(84 - half, y, half * 2, 5, k % 2 ? C.cream1 : C.cream0).rect(84 - half, y, half * 2, 1, W).rect(84 - half, y + 5, half * 2, 4, C.cream3).rect(84 - half, y + 8, half * 2, 1, C.cream4);
    }
    // A black carpet, which has been cleaned a great deal.
    for (let y = 1; y < 50; y++) p.rect(70 - (y >> 3), y, 28 + (y >> 3) * 2, 1, (y - 2) % 9 > 4 ? C.ink : C.night1);
  })),
  /** One picture that is the right way up, on a nail. */
  hungsketch: still(() => px(30, 58, (p) => {
    slab(p, 13, 6, 5, 51, WOOD.slice(1)); p.rect(15, 5, 1, 4, C.steel0).line(15, 6, 8, 13, C.cream2).line(16, 6, 22, 13, C.cream2);
    p.rect(4, 12, 23, 27, C.cream1).rect(5, 13, 21, 25, C.cream0).rect(5, 36, 21, 2, C.cream2);
    sketch(p, 5, 13);
  })),
} satisfies Record<string, Def>;

/** Ten minutes, in pencil, of somebody who would not keep still. About 21 by 24. */
export function sketch(p: Px, x: number, y: number): Px {
  const c = C.royal3;
  p.line(x + 6, y + 5, x + 9, y + 2, c).line(x + 9, y + 2, x + 14, y + 3, c).line(x + 14, y + 3, x + 16, y + 7, c).line(x + 6, y + 5, x + 6, y + 10, c).line(x + 6, y + 10, x + 9, y + 13, c).line(x + 9, y + 13, x + 13, y + 13, c).line(x + 13, y + 13, x + 16, y + 9, c);
  p.set(x + 8, y + 7, c).set(x + 13, y + 6, c);
  // Up on one side first.
  p.rect(x + 9, y + 11, 3, 1, C.imp2).set(x + 12, y + 10, C.imp2).set(x + 13, y + 9, C.imp2).set(x + 14, y + 8, C.imp2);
  p.line(x + 14, y + 2, x + 18, y + 5, c).line(x + 16, y + 2, x + 18, y + 8, c);
  return p.line(x + 9, y + 14, x + 4, y + 21, c).line(x + 13, y + 14, x + 17, y + 21, c).line(x + 7, y + 15, x + 15, y + 15, C.imp1).line(x + 8, y + 16, x + 14, y + 16, C.imp1);
}
