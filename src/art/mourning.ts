/** Everything in the king's town, all of it in black, and one house with its lights on. */
import { bayer, Px } from './px';
import { person, type FoePose } from './heroes';
import { C } from './palette';
import { FALL, GOLD, LEAF, px, roof, ROYAL, slab, STEEL, STONE, still, W, wall, WOOD, type Def } from './scenic';

const BLACK = [C.night1, C.night0, C.ink];
const CREPE = [C.royal3, C.night1, C.night0];
const YEW = [C.deep2, C.grass3, C.deep1, C.deep0];
const TIN = [C.steel1, C.steel2, C.steel3];
/** The same stone lady, as they all are. How much of her there is depends on how far he has got. */
function lady(p: Px, x: number, y: number, part: 'feet' | 'frock' | 'all'): void {
  if (part === 'feet') { for (const d of [8, 16]) slab(p, x + d, y + 58, 6, 4, STEEL); slab(p, x + 5, y + 34, 21, 25, STONE); p.line(x + 7, y + 40, x + 22, y + 52, C.cream4).rect(x + 12, y + 30, 8, 5, C.cream3); return; }
  for (let j = 0; j < 36; j++) { const q = 6 + j * 0.2 + (j > 28 ? (j - 28) * 0.3 : 0); for (let i = -q; i <= q; i++) p.set(x + 15 + i, y + 26 + j, i < -q * 0.45 ? C.steel0 : i > q * 0.5 ? C.steel3 : (Math.round(i) + 40) % 5 === 0 ? C.steel2 : C.steel1); }
  if (part === 'frock') { p.rect(x + 11, y + 20, 8, 7, C.steel2); return; }
  // A hood, with nothing in it.
  p.ball(x + 15, y + 15, 9, 11, STEEL).rect(x + 7, y + 22, 17, 5, C.steel1).rect(x + 20, y + 22, 4, 5, C.steel3).ball(x + 15, y + 16, 5.4, 7, [C.steel3, C.night1, C.night0]);
  p.rect(x + 9, y + 31, 5, 4, C.steel0).rect(x + 16, y + 31, 5, 4, C.steel2).rect(x + 14, y + 27, 2, 4, C.steel3).rect(x + 9, y + 30, 13, 2, C.steel2).rect(x + 13, y + 32, 5, 27, C.steel3).rect(x + 14, y + 32, 3, 28, C.steel0).rect(x + 16, y + 32, 1, 28, C.steel1).rect(x + 7, y + 34, 17, 3, C.steel3).rect(x + 7, y + 34, 17, 1, C.steel1).rect(x + 14, y + 25, 3, 8, C.steel3).ball(x + 15, y + 25, 2, 2, [C.steel1, C.steel3]);
}
const wreath = (p: Px, x: number, y: number, s: number) => { for (let a = 0; a < 6.283; a += 0.3) p.ball(x + Math.cos(a) * s, y + Math.sin(a) * s, 2.6, 2.2, [C.aur2, C.grass2, C.grass3]); p.rect(x - 2, y + s - 2, 5, 3, C.night1).line(x, y + s, x - 3, y + s + 6, C.night0).line(x + 1, y + s, x + 4, y + s + 6, C.night0); };
const letter = (p: Px, x: number, y: number, k: number) => p.rect(x, y, 10, 6, k % 5 === 0 ? C.butter : k % 3 ? C.cream0 : W).rect(x, y + 5, 10, 1, C.cream2).rect(x + 9, y, 1, 6, C.cream1).rect(x + 2, y + 2, 5, 1, k % 4 === 0 ? C.blue2 : C.lord3).set(x + 8, y + 1, C.imp1);
/** A drift of post. */
const heap = (w: number, h: number, seed: number): Def => still(() => px(w, h, (p, r) => {
  for (let k = 0; k < w * 2.2; k++) { const x = r() * (w - 12); const top = h - 9 - Math.sin(((x + 6) / w) * Math.PI) ** 0.8 * (h - 14); letter(p, Math.round(x), Math.round(top + (k / (w * 2.2)) * (h - 9 - top) + r() * 5), k); }
}, seed));
const brolly = (p: Px, x: number, y: number) => { for (let j = 0; j < 26; j++) p.rect(x - Math.min(3, 1 + j * 0.22) + (j > 18 ? (j - 18) * 0.3 : 0), y + j, Math.max(1, Math.min(3, 1 + j * 0.22) * 2 - (j > 18 ? (j - 18) * 0.6 : 0)), 1, j % 6 === 5 ? C.night1 : C.ink); p.rect(x - 2, y + 2, 1, 16, C.night1).line(x, y, x, y - 5, C.wood1).line(x, y - 5, x + 3, y - 6, C.wood1).rect(x + 3, y - 5, 1, 2, C.wood1); };
const stand = (p: Px, card: boolean) => {
  for (const x of [6, 58]) p.rect(x, 6, 3, 54, C.wood2).rect(x, 6, 1, 54, C.wood0);
  p.rect(4, 8, 60, 4, C.wood1).rect(4, 8, 60, 1, C.wood0).rect(4, 50, 60, 9, C.wood2).rect(4, 50, 60, 2, C.wood1).rect(4, 57, 60, 2, C.wood3);
  for (let k = 0; k < 6; k++) brolly(p, 13 + k * 7, 20);
  if (card) p.rect(52, 14, 11, 9, W).rect(52, 22, 11, 1, C.cream2).rect(54, 16, 7, 1, C.lord3).rect(54, 19, 5, 1, C.lord3).rect(57, 11, 1, 3, C.gold2);
};
/** Lord Gloam's house, from the road. A hundred and six rooms. */
function house(on: boolean): Px {
  return px(344, 158, (p, r) => {
    const body = [C.royal2, C.royal3, C.royal4];
    const pane = (x: number, y: number, w = 5, h = 8) => {
      if (on) { p.rect(x - 1, y - 1, w + 2, h + 2, C.ink).rect(x, y, w, h, C.gold1).rect(x, y, w, 3, C.gold0).rect(x + (w >> 1), y, 1, h, C.wood3); if (r() < 0.3) p.ball(x + 2, y + h - 2, 1.6, 2.4, [C.night1]); } else p.rect(x - 1, y - 1, w + 2, h + 2, C.ink).rect(x, y, w, h, C.deep0).set(x + 1, y + 1, C.royal2);
    };
    const tower = (x: number, y: number, w: number, tip: number) => { wall(p, x, y, w, 158 - y, body, x); roof(p, x + (w >> 1), y - tip, tip, w / 2 + 4, [C.blue2, C.blue3, C.deep0]); p.rect(x + (w >> 1) - 1, y - tip - 7, 1, 8, C.steel3).rect(x + (w >> 1), y - tip - 7, 7, 4, on ? C.imp1 : C.night1); };
    const block = (x: number, y: number, w: number) => { wall(p, x, y, w, 158 - y, body, x + 3); for (let i = 0; i < w - 5; i += 10) slab(p, x + i, y - 5, 6, 6, body); };
    tower(28, 70, 26, 26); tower(290, 64, 28, 28); tower(84, 44, 28, 30); tower(236, 40, 28, 32);
    block(8, 96, 80); block(256, 94, 80); block(56, 74, 232); block(112, 56, 120); tower(154, 38, 36, 34);
    for (const [x0, x1, y0, y1] of [[15, 46, 104, 136], [297, 328, 104, 136], [92, 106, 52, 60], [244, 258, 48, 56], [66, 142, 84, 140], [202, 280, 84, 140], [120, 150, 64, 76], [196, 226, 64, 76]]) for (let y = y0; y <= y1; y += 16) for (let x = x0; x <= x1; x += 13) pane(x, y);
    for (const [x, y] of [[36, 80], [44, 80], [300, 76], [308, 76], [163, 50], [176, 50], [163, 66], [176, 66], [163, 84], [176, 84]]) pane(x, y, 4, 7);
    // One candle, all by itself, in all the years when there was nothing else.
    if (!on) p.rect(176, 84, 4, 7, C.gold2).rect(177, 87, 2, 4, C.gold0);
    p.ball(172, 128, 16, 17, body).rect(156, 128, 33, 30, body[1]).ball(172, 129, 12, 13, [C.ink]).rect(160, 129, 25, 29, C.ink);
    if (on) { p.ball(172, 131, 10, 11, [C.gold0, C.gold1]).rect(162, 131, 21, 27, C.gold1); for (let y = 131; y < 158; y++) for (let x = 162; x < 183; x++) if (bayer(x, y) < 0.4) p.set(x, y, C.gold0); p.rect(170, 148, 1, 8, C.wood3).rect(170, 152, 6, 1, C.wood3).rect(175, 152, 1, 4, C.wood3); }
    p.rect(150, 154, 45, 4, C.royal1);
  }, 5);
}
/** A place to sit, on the left. */
const hers = (scarf: boolean): Def => still(() => px(58, 76, (p) => {
  p.ball(29, 20, 21, 18, [C.glass1, C.glass2, C.glass3, C.deep2]).rect(8, 20, 42, 34, C.glass2).rect(8, 20, 5, 34, C.glass1).rect(43, 20, 7, 34, C.glass3);
  for (const [x, y] of [[20, 18], [36, 18], [28, 28], [20, 38], [36, 38]]) p.rect(x, y, 2, 2, C.deep2);
  p.ball(29, 52, 19, 6, [C.butter, C.gold1, C.gold2]);
  for (const x of [2, 46]) p.ball(x + 5, 42, 6, 5, [C.glass1, C.glass2, C.glass3]).rect(x, 42, 11, 26, C.glass2).rect(x, 42, 3, 26, C.glass1).rect(x + 8, 42, 3, 26, C.glass3);
  p.rect(12, 56, 35, 13, C.glass3).rect(12, 56, 35, 1, C.deep2); for (const x of [6, 46]) p.rect(x, 69, 6, 5, C.wood2);
  if (scarf) { p.rect(9, 5, 40, 5, C.imp1).rect(9, 5, 40, 1, C.imp0).rect(39, 9, 6, 26, C.imp1).rect(44, 9, 1, 26, C.imp2); for (const x of [39, 41, 43]) p.rect(x, 35, 1, 3, C.imp0); }
}));

/** People about their business, in black. */
const mourners = (who: { x: number; hair: string; hat: boolean; pose: FoePose }[], more: (p: Px) => void): Px => px(62, 58, (p) => {
  for (const q of who) {
    p.blit(person({ top: [C.royal3, C.night1, C.night0], robe: true, hair: q.hair }, q.pose), q.x, 14);
    if (q.hat) p.rect(q.x + 10, 13, 14, 9, C.night1).rect(q.x + 10, 13, 3, 9, C.royal3).rect(q.x + 6, 22, 22, 2, C.ink).rect(q.x + 6, 22, 22, 1, C.royal3);
    p.rect(q.x + 5, 41, 5, 3, C.ink).rect(q.x + 5, 41, 5, 1, C.royal2);
  }
  more(p);
}, 1, true);
const basket = (p: Px, x: number, y: number): void => { p.rect(x, y, 14, 9, C.wood1).rect(x, y, 14, 1, C.wood0).rect(x, y + 8, 14, 1, C.wood3); for (let i = 1; i < 14; i += 3) p.rect(x + i, y + 2, 1, 6, C.wood2); }


export const MOURNING = {
  stonelady: still(() => px(50, 98, (p) => { slab(p, 8, 72, 34, 24, STONE); p.rect(5, 68, 40, 5, C.cream2).rect(5, 68, 40, 1, C.cream1).rect(13, 78, 24, 11, C.gold2).rect(13, 78, 24, 1, C.gold0); for (const y of [81, 84, 87]) p.rect(16, y, y === 87 ? 10 : 18, 1, C.gold3); lady(p, 10, 6, 'all'); })),
  ladies: still(() => px(142, 70, (p) => { lady(p, 0, 5, 'feet'); lady(p, 27, 5, 'frock'); lady(p, 55, 5, 'frock'); lady(p, 82, 5, 'all'); lady(p, 110, 5, 'all'); p.rect(91, 12, 13, 4, C.wood2).rect(90, 15, 17, 2, C.wood3).rect(118, 24, 14, 10, C.cream1).rect(118, 24, 14, 2, W).rect(121, 27, 6, 4, C.wood1); })),
  herself: still(() => px(56, 102, (p) => {
    slab(p, 8, 76, 40, 24, STONE); p.rect(5, 72, 46, 5, C.cream2).rect(5, 72, 46, 1, W).rect(12, 82, 32, 12, C.gold2).rect(12, 82, 32, 1, C.gold0).rect(16, 85, 24, 2, C.gold3).rect(19, 89, 18, 1, C.gold3);
    for (let j = 0; j < 40; j++) { const q = 7 + j * 0.16; for (let i = -q; i <= q; i++) p.set(27 + i, 32 + j, i < -q * 0.45 ? C.steel0 : i > q * 0.5 ? C.steel3 : (Math.round(i) + 40) % 6 === 0 ? C.steel2 : C.steel1); }
    // One side of the mouth goes up first.
    p.ball(27, 11, 11, 9, [C.steel1, C.steel2, C.steel2, C.steel3]).rect(17, 11, 4, 14, C.steel2).rect(33, 11, 5, 14, C.steel3).rect(20, 13, 14, 14, C.steel0).rect(31, 13, 3, 14, C.steel1).rect(20, 13, 9, 2, C.steel2).rect(22, 27, 10, 4, C.steel1).rect(23, 18, 2, 3, C.night0).rect(30, 18, 2, 3, C.night0).rect(22, 16, 4, 1, C.steel3).rect(29, 15, 4, 1, C.steel3).line(23, 23, 27, 25, C.night0).line(27, 25, 32, 24, C.night0).ball(40, 18, 4, 6, [C.steel1, C.steel2, C.steel3]);
    p.rect(18, 30, 18, 5, C.steel2).rect(18, 30, 18, 1, C.steel0).rect(12, 34, 6, 5, C.steel0).rect(8, 38, 6, 4, C.steel1).rect(36, 36, 5, 14, C.steel2);
    p.ball(7, 46, 6, 5, STEEL).rect(0, 43, 3, 2, C.steel1).rect(4, 38, 7, 1, C.steel3).rect(6, 40, 3, 2, C.steel2);
    p.rect(20, 69, 6, 4, C.steel0).rect(29, 69, 6, 4, C.steel1).rect(31, 70, 2, 2, C.night0);
  })),
  tinwreaths: still(() => px(58, 46, (p) => { wreath(p, 13, 32, 8); wreath(p, 30, 32, 8); wreath(p, 46, 32, 8); wreath(p, 22, 15, 8); wreath(p, 39, 15, 8); })),
  ribbonbin: still(() => px(34, 44, (p) => { slab(p, 6, 16, 22, 26, TIN); for (const y of [20, 30, 38]) p.rect(6, y, 22, 1, C.steel3); p.rect(4, 13, 26, 4, C.steel1).ball(17, 13, 11, 6, BLACK); for (const [x, y] of [[8, 10], [15, 4], [24, 8], [27, 16], [5, 20]]) p.line(x, y, x + 5, y + 9, C.night1).line(x + 1, y, x + 6, y + 8, C.night0); p.line(28, 14, 32, 40, C.night1); })),
  stoppedclock: still(() => px(48, 124, (p) => { slab(p, 19, 44, 10, 76, CREPE); p.rect(12, 114, 24, 8, C.night1).rect(15, 58, 18, 3, C.royal3).ball(24, 26, 20, 20, ROYAL).ball(24, 26, 16, 16, [W, C.cream0, C.cream1], 0.2); for (let a = 0; a < 12; a++) p.rect(24 + Math.sin(a * 0.5236) * 13, 26 - Math.cos(a * 0.5236) * 13, 1, 1, C.ink); p.line(24, 26, 15, 27, C.ink).line(24, 27, 15, 28, C.ink).line(24, 26, 33, 16, C.ink); p.rect(17, 24, 9, 2, C.night1).rect(18, 21, 4, 3, C.night0).rect(14, 22, 4, 3, C.night0).line(19, 26, 16, 36, C.night0).line(22, 26, 24, 38, C.night1); roof(p, 24, 0, 8, 13, CREPE, 2); })),
  blackstall: still(() => px(84, 72, (p) => { for (const x of [8, 72]) slab(p, x, 18, 4, 52, WOOD.slice(1)); for (let x = 2; x < 82; x++) { const c = Math.floor(x / 10) % 2 ? CREPE : BLACK; p.rect(x, 6, 1, 16, c[1]).rect(x, 6, 1, 3, c[0]).rect(x, 20, 1, 3 + (Math.abs((x % 10) - 5) < 3 ? 2 : 0), c[2]); } slab(p, 5, 44, 74, 26, WOOD); for (let k = 0; k < 6; k++) { p.rect(10 + k * 11, 38 - (k % 3) * 2, 9, 7 + (k % 3) * 2, k % 2 ? C.night0 : C.night1).rect(10 + k * 11, 40, 9, 1, C.royal3); } p.rect(26, 50, 32, 10, C.cream0).rect(29, 53, 24, 1, C.ink).rect(29, 56, 18, 1, C.ink); })),
  blackwash: still(() => px(150, 74, (p) => {
    for (const x of [3, 143]) slab(p, x, 6, 4, 66, WOOD.slice(1));
    const y = (x: number) => 12 + Math.sin(((x - 5) / 140) * Math.PI) * 7;
    for (let x = 5; x < 145; x++) p.set(x, y(x), C.cream2);
    for (const [x, w, h] of [[12, 18, 26], [36, 12, 18], [54, 20, 24], [80, 10, 20], [96, 18, 28]] as const) { slab(p, x, Math.round(y(x)) + 1, w, h, CREPE); p.rect(x + 2, y(x) - 1, 2, 4, C.wood0).rect(x + w - 4, y(x) - 1, 2, 4, C.wood0).rect(x, y(x) + h - 1, w, 2, C.night0); }
    p.rect(126, y(126), 5, 11, C.gold1).rect(126, y(126), 2, 11, C.gold0).rect(126, y(126) + 9, 10, 4, C.gold1).rect(128, y(126) - 1, 2, 3, C.wood0);
  })),
  halfmast: { frames: 4, draw: (f) => px(38, 124, (p) => { slab(p, 5, 6, 3, 114, TIN); p.ball(6, 5, 3, 3, GOLD).rect(1, 116, 11, 6, C.cream3).rect(1, 116, 11, 1, C.cream1).rect(9, 8, 1, 46, C.cream3); for (let j = 0; j < 22; j++) for (let i = 0; i < 27; i++) { const o = Math.round(Math.sin(i / 5 + f * 1.57) * (i / 13)); p.set(9 + i, 56 + j + o, j < 2 || j > 19 ? C.night1 : (i + f) % 9 < 4 ? C.night0 : C.ink); } }) },
  yew: still(() => px(30, 92, (p, r) => { p.rect(13, 84, 4, 7, C.wood3); for (let j = 0; j < 82; j++) { const q = 3 + Math.sin(Math.min(1, j / 62) * 1.57) * 9 - Math.max(0, j - 72) * 0.5; for (let i = -q; i <= q; i++) p.set(15 + i, 3 + j, i < -q * 0.35 ? YEW[bayer(i + 40, j) > 0.5 ? 0 : 1] : i > q * 0.4 ? YEW[3] : YEW[bayer(i + 40, j) > 0.75 ? 1 : 2]); } for (let k = 0; k < 36; k++) p.rect(6 + r() * 17, 12 + r() * 70, 2, 1, YEW[k % 3]); })),
  railing: still(() => px(72, 40, (p) => { for (let x = 3; x < 70; x += 8) p.rect(x, 8, 3, 31, C.night0).rect(x, 8, 1, 31, C.royal3).rect(x, 4, 3, 5, C.royal3).rect(x + 1, 2, 1, 3, C.royal2); p.rect(0, 13, 72, 3, C.night1).rect(0, 13, 72, 1, C.royal2).rect(0, 33, 72, 3, C.night0); })),
  urn: still(() => px(30, 52, (p) => { slab(p, 6, 32, 18, 18, STONE); p.rect(3, 30, 24, 3, C.cream2).ball(15, 18, 10, 9, STONE).rect(11, 26, 8, 4, C.cream3).rect(6, 9, 18, 3, C.cream1).rect(6, 11, 18, 1, C.cream3).rect(5, 16, 20, 2, C.night0); for (let k = 0; k < 6; k++) p.line(15, 9, 5 + k * 4, 2 + (k % 2) * 2, C.grass3); })),
  bench: still(() => px(70, 40, (p) => { for (const x of [6, 58]) slab(p, x, 10, 5, 29, CREPE); for (const y of [6, 13]) p.rect(2, y, 66, 5, C.wood2).rect(2, y, 66, 1, C.wood1); p.rect(2, 24, 66, 5, C.wood1).rect(2, 24, 66, 1, C.wood0).rect(2, 28, 66, 2, C.wood3).rect(20, 7, 30, 9, C.gold2).rect(20, 7, 30, 1, C.gold0).rect(23, 10, 19, 1, C.gold3).rect(23, 13, 8, 1, C.gold3).rect(32, 12, 4, 3, C.wood3); })),
  dryfount: still(() => px(112, 80, (p) => { p.ellipse(56, 64, 53, 14, C.royal3).ellipse(56, 60, 53, 13, C.royal0).ellipse(56, 60, 47, 10, C.royal4).ellipse(56, 61, 44, 8, C.royal3); for (const [x, y] of [[30, 62], [72, 64], [48, 66]]) p.ball(x, y, 2, 1, FALL.slice(1)); slab(p, 51, 26, 10, 32, ROYAL); p.ellipse(56, 28, 24, 6, C.royal2).ellipse(56, 26, 24, 6, C.royal0).ellipse(56, 26, 20, 4, C.royal3); slab(p, 53, 12, 6, 13, ROYAL); p.ball(56, 9, 5, 5, GOLD).rect(42, 40, 28, 13, C.cream0).rect(42, 40, 28, 1, W).rect(45, 44, 21, 1, C.ink).rect(45, 48, 15, 1, C.ink).line(48, 40, 56, 30, C.cream2).line(63, 40, 56, 30, C.cream2); })),
  umbrellas: still(() => px(72, 64, (p) => { stand(p, false); p.rect(57, 11, 1, 5, C.gold2); for (const x of [53, 60]) p.rect(x, 14, 3, 4, C.lord1).rect(x - 1, 14, 2, 1, C.lord0).rect(x + 3, 14, 1, 1, C.lord0); for (let j = 0; j < 25; j++) { const q = Math.min(7, 3 + j * 0.5) - Math.max(0, j - 17) * 0.75; for (let i = -q; i <= q; i++) p.set(58 + i, 17 + j, i < -q * 0.4 ? C.lord2 : i > q * 0.3 ? C.night0 : Math.abs(i) < 1 ? C.night0 : C.lord3); } })),
  outumbrellas: still(() => px(72, 64, (p) => stand(p, true))),
  letterheap: heap(76, 46, 4),
  letterhill: heap(200, 110, 9),
  letterwall: still(() => px(118, 92, (p, r) => { slab(p, 2, 2, 114, 88, WOOD.slice(1)); for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { const [x, y] = [6 + i * 18, 6 + j * 21]; p.rect(x, y, 16, 18, C.wood3).rect(x, y, 16, 3, C.ink); const n = 2 + Math.floor(r() * 5); for (let k = 0; k < n; k++) { p.rect(x + 1, y + 15 - k * 2.4, 13 + (k % 2), 2, k % 4 === 3 ? C.butter : k % 2 ? W : C.cream1).rect(x + 1, y + 16.4 - k * 2.4, 13, 1, C.cream2); } p.rect(x + 3, y + 17, 9, 3, C.cream0).rect(x + 4, y + 18, 6, 1, C.lord3); } p.rect(0, 0, 118, 4, C.wood1).rect(0, 0, 118, 1, C.wood0); })),
  cardwall: still(() => px(118, 92, (p) => { slab(p, 2, 2, 114, 88, WOOD.slice(1)); for (let j = 0; j < 9; j++) { p.rect(5, 6 + j * 9.4, 108, 8, C.wood3); for (let x = 6; x < 111; x += 3) p.rect(x, 7 + j * 9.4 + ((x * 7 + j) % 5 === 0 ? 1 : 0), 2, 6, W).rect(x + 1, 8 + j * 9.4, 1, 5, C.cream1); } p.rect(0, 0, 118, 4, C.wood1).rect(0, 0, 118, 1, C.wood0); })),
  slotmat: still(() => px(48, 20, (p) => { p.rect(2, 8, 44, 11, C.wood3).rect(2, 8, 44, 2, C.wood2); for (let x = 3; x < 46; x += 3) p.rect(x, 18, 1, 2, C.wood1); p.ball(24, 9, 15, 5, [C.pink, C.rose, C.plum]).set(24, 8, C.butter); letter(p, 20, 3, 4); })),
  feetshelf: still(() => px(80, 40, (p) => { p.rect(1, 30, 78, 4, C.wood1).rect(1, 30, 78, 1, C.wood0).rect(1, 33, 78, 1, C.wood3).rect(9, 34, 3, 6, C.wood2).rect(66, 34, 3, 6, C.wood2); for (let k = 0; k < 6; k++) { const [x, y] = [4 + k * 12, 22 - (k % 3)]; slab(p, x, y - 5, 5, 13 + (k % 3), STEEL); slab(p, x, y + 3, 10, 5 + (k % 3), STEEL); for (let t = 0; t < 3; t++) p.rect(x + 6 + t, y + 4, 1, 2, C.steel3); } })),
  slate: still(() => px(26, 32, (p) => { for (let j = 0; j < 28; j++) p.rect(3 + j * 0.1, 2 + j, 20, 1, j < 2 ? C.steel2 : C.steel3); for (const y of [9, 13, 18, 22]) p.rect(6, y, y % 2 ? 13 : 10, 1, W).rect(8, y + 1, 3, 1, C.steel1); })),
  rawblock: still(() => px(52, 48, (p, r) => { slab(p, 3, 6, 44, 40, STONE); p.rect(3, 6, 44, 3, C.cream1); for (let k = 0; k < 14; k++) p.rect(6 + r() * 36, 12 + r() * 30, 4, 1, C.cream4); p.rect(30, 2, 3, 9, C.steel1).rect(29, 1, 5, 2, C.steel0).rect(12, 4, 11, 4, C.wood2).rect(9, 3, 5, 6, C.steel2); for (let k = 0; k < 9; k++) p.rect(r() * 48, 44 + r() * 3, 3, 2, C.cream2); }, 12)),
  onions: still(() => px(46, 44, (p, r) => { p.ball(23, 30, 17, 14, [C.sand0, C.sand1, C.sand2, C.sand3]).rect(0, 43, 46, 1, null); for (let k = 0; k < 10; k++) { const [x, y] = [11 + r() * 24, 12 + r() * 8]; p.ball(x, y, 4, 3.6, [C.butter, C.wood0, C.wood1, C.wood2]).rect(x, y - 5, 1, 2, C.sand1); } for (let x = 9; x < 38; x += 4) p.rect(x, 24, 1, 14, C.sand2); }, 6)),
  oldchair: still(() => px(38, 54, (p) => { for (const x of [5, 27]) p.rect(x, 2, 4, 50, C.wood2).rect(x, 2, 1, 50, C.wood0); for (const y of [6, 14, 22]) p.rect(8, y, 20, 4, C.wood1).rect(8, y, 20, 1, C.wood0); p.rect(3, 32, 31, 5, C.wood1).rect(3, 32, 31, 1, C.wood0).rect(3, 36, 31, 2, C.wood3).ball(18, 31, 13, 3, [C.imp1, C.imp2, C.imp3]); })),
  dolltable: still(() => px(60, 40, (p) => { for (const x of [6, 50]) slab(p, x, 18, 4, 21, WOOD.slice(1)); p.rect(1, 13, 58, 6, C.wood1).rect(1, 13, 58, 1, C.wood0).rect(1, 18, 58, 1, C.wood3).ball(30, 9, 5, 4.4, [C.butter, C.wood0, C.wood1, C.wood2]).rect(30, 3, 1, 3, C.sand1).rect(40, 12, 12, 1, C.steel1).rect(50, 11, 5, 2, C.wood3); })),
  tomb: still(() => px(168, 150, (p) => {
    slab(p, 10, 52, 148, 84, [C.steel0, C.steel1, C.steel2]);
    for (let j = 0; j < 36; j++) { const q = 6 + j * 2.1; p.rect(84 - q, 14 + j, q * 2, 1, j < 3 ? W : j > 32 ? C.steel2 : C.steel1).rect(84 - q, 14 + j, 4, 1, W).rect(84 + q - 5, 14 + j, 5, 1, C.steel2); }
    wreath(p, 84, 34, 9); p.rect(4, 48, 160, 7, C.steel0).rect(4, 54, 160, 2, C.steel3);
    for (const x of [16, 38, 118, 140]) { slab(p, x, 58, 12, 74, [W, C.steel1, C.steel2]); p.rect(x + 4, 60, 1, 70, C.steel2).rect(x - 2, 55, 16, 4, C.steel0).rect(x - 2, 130, 16, 5, C.steel0).rect(x + 7, 60, 1, 70, C.steel3); }
    p.rect(58, 62, 52, 74, C.steel3).rect(61, 65, 46, 71, C.ink).rect(63, 67, 42, 69, C.gold3); for (const x of [63, 85]) p.rect(x, 67, 20, 69, C.gold3).rect(x, 67, 2, 69, C.gold2).rect(x + 4, 72, 12, 24, C.wood3).rect(x + 4, 102, 12, 26, C.wood3).rect(x + 5, 73, 10, 1, C.gold2).rect(x + 5, 103, 10, 1, C.gold2);
    p.ball(82, 101, 2, 2, GOLD).ball(87, 101, 2, 2, GOLD).rect(68, 56, 32, 5, C.cream1).rect(68, 56, 32, 1, W);
    for (const [k, w] of [[0, 124], [1, 146], [2, 166]] as const) { slab(p, 84 - w / 2, 135 + k * 5, w, 5, [W, C.steel0, C.steel2]); p.rect(84 - w / 2, 139 + k * 5, w, 1, C.steel3); }
    // Worn down in the middle, by the same person.
    p.ellipse(84, 135, 13, 1.6, C.steel2).ellipse(84, 135, 11, 1, C.steel3);
    p.rect(156, 60, 2, 1, C.night1);
  })),
  tombdoor: still(() => px(62, 88, (p) => { slab(p, 2, 6, 58, 78, [W, C.steel1, C.steel2]); p.rect(0, 3, 62, 6, C.steel0).rect(0, 8, 62, 1, C.steel3).rect(8, 12, 46, 72, C.ink); for (const x of [10, 32]) p.rect(x, 14, 20, 70, C.gold3).rect(x, 14, 2, 70, C.gold2).rect(x + 4, 19, 12, 24, C.wood3).rect(x + 4, 50, 12, 26, C.wood3).rect(x + 5, 20, 10, 1, C.gold2).rect(x + 5, 51, 10, 1, C.gold2); p.ball(29, 48, 2, 2, GOLD).ball(34, 48, 2, 2, GOLD).rect(0, 83, 62, 5, C.steel0).rect(0, 86, 62, 2, C.steel2).line(3, 20, 7, 40, C.steel3).line(56, 9, 58, 30, C.steel3); })),
  rabbitplate: still(() => px(26, 14, (p) => { p.ellipse(13, 7, 12, 5.6, C.steel1).ellipse(13, 6, 12, 5.4, W).ellipse(13, 6, 8, 3.4, C.cream0).rect(11, 4, 4, 3, C.cream3).rect(11, 2, 1, 3, C.cream3).rect(14, 2, 1, 3, C.cream3).set(21, 4, C.sand2).set(6, 8, C.sand2); })),
  bouquets: still(() => px(84, 34, (p, r) => { for (let k = 0; k < 5; k++) { const x = 3 + k * 16; for (let j = 0; j < 16; j++) p.rect(x + 7 - j * 0.45, 32 - j, 1 + j * 0.9, 1, j % 4 === 3 ? C.cream2 : C.cream0); for (let q = 0; q < 8; q++) p.ball(x + 2 + r() * 12, 8 + r() * 8, 2.4, 2, q % 3 ? [W, C.ghost1, C.ghost2] : [C.ghost2, C.ghost3]); p.rect(x + 4, 25, 7, 2, C.night0); } })),
  wirewillow: still(() => px(110, 122, (p, r) => { slab(p, 50, 44, 9, 76, WOOD.slice(1)); p.line(52, 60, 30, 36, C.wood2).line(57, 56, 80, 34, C.wood3); for (let q = 0; q < 46; q++) { const k = (q * 25) / 45; const x = 5 + k * 4; const top = 30 - Math.sin((k / 25) * Math.PI) * 24 + (q % 3) * 3; const len = 48 + r() * 34; for (let j = 0; j < len; j++) { const o = Math.round(Math.sin(j / 9 + k) * 1.4); p.set(x + o, top + j, j % 5 < 3 ? LEAF[(q + (j >> 4)) % 3] : C.grass3).set(x + o + 1, top + j, (j + q) % 4 ? C.grass3 : C.grass2); } if (q % 8 === 1) for (let j = 0; j < len + 14; j++) p.set(x + 2, top + j, j % 3 ? C.steel1 : C.steel2); if (q % 8 === 1) p.rect(x, top + len + 13, 5, 3, C.steel2); } }, 3, false)),
  tearsoffice: still(() => px(74, 92, (p) => { slab(p, 14, 34, 40, 56, CREPE); for (let y = 40; y < 90; y += 8) p.rect(14, y, 40, 1, C.ink); p.rect(20, 44, 28, 18, C.ink).rect(22, 46, 24, 14, C.steel3); for (let y = 47; y < 60; y += 3) p.rect(22, y, 24, 1, C.steel2); p.rect(16, 62, 36, 4, C.wood1); roof(p, 34, 14, 20, 27, BLACK, 8); p.rect(6, 33, 56, 3, C.royal2).rect(24, 66, 20, 8, W).rect(27, 69, 14, 1, C.ink).rect(29, 71, 10, 1, C.ink); p.ball(34, 9, 5, 6, [C.blue0, C.blue1, C.blue2]).rect(33, 1, 3, 4, C.blue0); slab(p, 58, 50, 6, 40, STONE); for (let k = 0; k < 6; k++) p.rect(62, 48 - k * 7, 4, 7, k % 2 ? C.night0 : W); })),
  schooldesk: still(() => px(48, 40, (p) => { for (const x of [5, 38]) slab(p, x, 16, 4, 23, WOOD.slice(1)); for (let j = 0; j < 9; j++) p.rect(3 - (j >> 2), 6 + j, 40 + (j >> 1), 1, j < 1 ? C.wood0 : C.wood1); p.rect(1, 15, 45, 8, C.wood2).rect(1, 22, 45, 1, C.wood3).rect(14, 17, 18, 6, C.wood3).rect(15, 16, 13, 3, W).rect(17, 14, 12, 3, C.cream0).art(18, 8, ['c.c.c', 'ccccc', 'ccccc'], { c: C.wood3 }).rect(35, 5, 4, 4, C.blue3); })),
  openwindow: { frames: 3, draw: (f) => px(84, 88, (p) => { p.ball(42, 24, 22, 23, [C.royal0, C.royal1, C.royal2]).rect(20, 24, 45, 60, C.royal1); p.ball(42, 24, 18, 19, [C.deep1]).rect(24, 24, 37, 56, C.deep1); for (let k = 0; k < 26; k++) { const [x, y] = [25 + ((k * 17) % 35), 12 + ((k * 29 + f * 21) % 66)]; if (y > 26 || Math.abs(x - 42) < 11) p.line(x + 2, y, x, y + 6, k % 3 ? C.royal0 : C.lord0); } for (const [x, s] of [[20, -1], [63, 1]] as const) for (let j = 0; j < 58; j++) { p.rect(s < 0 ? x - 15 : x, 24 + j - (s < 0 ? 0 : 0), 16, 1, j < 2 || j > 55 || (j > 26 && j < 29) ? C.royal2 : C.deep2); } p.rect(5, 24, 2, 58, C.royal2).rect(77, 24, 2, 58, C.royal2); for (let j = 0; j < 46; j++) { const o = Math.sin(j / 9 + f * 2) * 3 + j * 0.25; p.rect(23 + o * 0.6, 18 + j, 6, 1, j % 7 < 2 ? C.imp3 : C.imp2).rect(55 - o * 0.4, 18 + j, 6, 1, j % 7 < 2 ? C.imp3 : C.imp2); } p.rect(18, 81, 48, 5, C.royal0); for (let k = 0; k < 9; k++) p.rect(20 + ((k * 13 + f * 5) % 44), 82 + (k % 3), 2, 1, C.blue0); }, 1, false) },
  herchair: hers(false),
  herchairscarf: hers(true),
  hearth: { frames: 2, draw: (f) => px(92, 92, (p, r) => { wall(p, 4, 8, 84, 83, ROYAL); p.rect(0, 4, 92, 7, C.royal0).rect(0, 10, 92, 1, C.royal3).ball(46, 50, 27, 22, [C.ink]).rect(19, 50, 55, 41, C.ink); for (let k = 0; k < 22; k++) { const x = 26 + k * 1.9; const h = 9 + r() * 20 + (k % 2 === f ? 6 : 0) - Math.abs(k - 11) * 0.9; for (let j = 0; j < h; j++) p.rect(x + Math.sin(j / 4 + k + f) * 1.6, 84 - j, 2, 1, j > h * 0.7 ? C.imp1 : j > h * 0.35 ? C.gold1 : C.gold0); } for (const [x, y] of [[24, 84], [36, 86], [50, 84]]) p.rect(x, y, 20, 4, C.wood2).rect(x, y, 20, 1, C.wood0); p.rect(12, 89, 68, 3, C.steel3); }, 2 + f) },
  twocups: still(() => px(40, 22, (p) => { p.rect(3, 2, 20, 17, C.lord1).rect(3, 2, 5, 17, C.lord0).rect(18, 2, 5, 17, C.lord2).rect(5, 2, 16, 2, C.wood3).rect(23, 6, 4, 2, C.lord1).rect(26, 7, 2, 6, C.lord1).rect(23, 12, 4, 2, C.lord2); p.rect(30, 11, 7, 8, C.imp1).rect(30, 11, 2, 8, C.imp0).rect(31, 11, 5, 1, C.wood3).rect(37, 13, 2, 3, C.imp1); })),
  mourners: { frames: 2, draw: (f) => mourners([{ x: -2, hair: C.wood2, hat: true, pose: f ? 'talk' : 'idle' }, { x: 26, hair: C.steel1, hat: false, pose: f ? 'idle' : 'blink' }], (p) => { basket(p, 4, 40); p.ball(11, 39, 5, 4, [C.slime0, C.slime1, C.slime2]); basket(p, 44, 40); }) },
  mourners2: { frames: 2, draw: (f) => mourners([{ x: 0, hair: W, hat: true, pose: f ? 'blink' : 'idle' }, { x: 22, hair: C.steel1, hat: true, pose: 'idle' }], (p) => { p.rect(20, 32, 22, 15, C.cream0).rect(30, 32, 1, 15, C.cream2).rect(20, 46, 22, 1, C.cream2).rect(22, 34, 7, 2, C.ink); for (let y = 38; y < 45; y += 2) p.rect(22, y, 7, 1, C.cream3).rect(33, y, 7, 1, C.cream3); }) },
  mourners3: { frames: 2, draw: (f) => mourners([{ x: 0, hair: C.imp2, hat: false, pose: 'idle' }, { x: 27, hair: C.imp2, hat: false, pose: f ? 'laugh' : 'idle' }], (p) => { p.line(24, 36, 34, 36, C.royal1).rect(25, 37, 8, 1, C.royal2); }) },
  darkhouse: still(() => house(false)),
  lithouse: still(() => house(true)),
} satisfies Record<string, Def>;
