import { drawKeepsake } from './keepsakes';
import { person, type FoePose } from './heroes';
import { makeRng } from '../sim/rng';
import { C } from './palette';
import { Px, bayer } from './px';

/** Everything you can walk past. Drawn at half size and shown doubled, like the people. */
const W = '#ffffff';
const LEAF = [C.grass0, C.grass1, C.grass2, C.grass3];
const FALL = [C.butter, C.imp0, C.coral, C.imp2];
const WOOD = [C.wood0, C.wood1, C.wood2, C.wood3];
const STONE = [C.cream2, C.cream3, C.cream4, C.night1];
const ROYAL = [C.royal0, C.royal1, C.royal2, C.royal3];
const STEEL = [C.steel0, C.steel1, C.steel2, C.steel3];
const GOLD = [C.gold0, C.gold1, C.gold2, C.gold3];

const px = (w: number, h: number, draw: (p: Px, r: () => number) => void, seed = 1, outline = true): Px => {
  const p = new Px(w, h);
  draw(p, makeRng(seed));
  return outline ? p.outline(C.ink) : p;
};
/** People sitting on their luggage. Every so often somebody looks down. */
const waiting = (who: { x: number; top: [string, string, string]; hair: string; hat: string; legs: string }[], f: number): Px => px(54, 70, (p) => {
  p.blit(drawScenery('luggage'), 0, 24);
  who.forEach((q, i) => {
    const pose: FoePose = f && i === 0 ? 'blink' : 'idle';
    p.blit(new Px(34, 35).blit(person({ top: q.top, hair: q.hair, legs: q.legs }, pose), 0, 0), q.x, 9);
    p.rect(q.x + 9, 17, 16, 4, q.hat).rect(q.x + 6, 20, 22, 2, q.hat).rect(q.x + 9, 20, 16, 1, C.ink);
    for (const x of [11, 18]) p.rect(q.x + x, 43, 4, 11, q.legs).rect(q.x + x - 1, 53, 6, 3, C.ink);
  });
}, 1, true);
/** A block lit from the left. */
const slab = (p: Px, x: number, y: number, w: number, h: number, [a, b, c]: readonly string[]) =>
  p.rect(x, y, w, h, b).rect(x, y, Math.max(1, Math.round(w * 0.22)), h, a).rect(x + w - Math.max(1, Math.round(w * 0.25)), y, Math.max(1, Math.round(w * 0.25)), h, c);
const wall = (p: Px, x: number, y: number, w: number, h: number, ramp: readonly string[], seed = 3) => {
  slab(p, x, y, w, h, ramp);
  const r = makeRng(seed + w * 7 + h);
  for (let j = 0; j * 6 < h - 3; j++) for (let i = 0; i * 12 < w; i++) if (r() < 0.45) p.rect(x + i * 12 + (j % 2) * 6, y + 2 + j * 6, Math.min(7, x + w - 2 - (x + i * 12 + (j % 2) * 6)), 1, ramp[2]);
};
const roof = (p: Px, cx: number, y: number, h: number, half: number, ramp: readonly string[], from = 0.5) => {
  for (let j = 0; j < h; j++) { const q = from + ((half - from) * (j + 1)) / h; for (let i = Math.round(-q); i <= q; i++) p.set(cx + i, y + j, i < -q * 0.35 ? ramp[0] : i > q * 0.4 ? ramp[2] : j % 4 === 3 ? ramp[2] : ramp[1]); }
};
const lit = (p: Px, x: number, y: number, w = 5, h = 7) => p.rect(x - 1, y - 1, w + 2, h + 2, C.ink).rect(x, y, w, h, C.gold1).rect(x, y, w, 2, C.gold0).rect(x + Math.floor(w / 2), y, 1, h, C.wood3);
const crown = (p: Px, r: () => number, cx: number, cy: number, s: number, ramp: readonly string[], n = 9) => {
  p.ball(cx, cy, s, s * 0.8, ramp, 0.9);
  for (let k = 0; k < n; k++) { const a = (k / n) * 6.283; p.ball(cx + Math.cos(a) * s * 0.75, cy + Math.sin(a) * s * 0.5, s * (0.42 + r() * 0.15), s * 0.38, ramp, 0.9); }
  p.ball(cx - s * 0.2, cy - s * 0.3, s * 0.6, s * 0.45, ramp, 0.9);
};

type Draw = (frame: number) => Px;
interface Def { draw: Draw; /** Frames, for things that move by themselves. */ frames?: number }
const still = (draw: () => Px): Def => ({ draw });

/** The front gate, with the bars down or up. */
const frontGate = (up: boolean) => px(150, 150, (p) => { for (const x of [4, 108]) { wall(p, x, 34, 38, 115, ROYAL, x); for (let k = 0; k < 4; k++) p.rect(x - 2 + k * 11, 25, 8, 10, C.royal1).rect(x - 2 + k * 11, 25, 2, 10, C.royal0); roof(p, x + 19, 1, 24, 22, [C.blue1, C.blue2, C.blue3]); lit(p, x + 15, 58, 8, 12); lit(p, x + 15, 90, 8, 12); } wall(p, 42, 52, 66, 97, ROYAL); for (let k = 0; k < 6; k++) p.rect(42 + k * 12, 44, 7, 8, C.royal1); p.ball(75, 98, 24, 24, [C.ink]).rect(51, 98, 49, 51, C.ink); 
  if (up) {
    // A long way back, somebody has left a door open.
    for (let y = 118; y < 149; y++) for (let x = 51; x < 100; x++) if (bayer(x, y) < (y - 112) / 60 && Math.abs(x - 75) < 5 + (y - 118) * 0.7) p.set(x, y, C.gold3);
    p.rect(70, 104, 11, 15, C.gold1).rect(72, 105, 7, 14, C.gold0).ball(75, 104, 5, 4, [C.gold0, C.gold1]);
  }
  for (let x = 54; x < 98; x += 7) p.rect(x, 78, 3, up ? 10 : 71, C.wood2).rect(x, 78, 1, up ? 10 : 71, C.wood0);
  if (!up) for (const y of [100, 124]) p.rect(51, y, 49, 3, C.steel2);
 p.rect(66, 58, 18, 12, C.gold1).rect(68, 60, 14, 8, C.blue2); });
export const SCENERY = {
  // --- the Toll Marches ---
  oak: still(() => px(92, 104, (p, r) => { slab(p, 40, 58, 12, 44, WOOD.slice(1)); p.line(46, 70, 28, 54, C.wood2).line(47, 70, 29, 54, C.wood2).line(48, 66, 66, 50, C.wood3).rect(35, 98, 22, 4, C.wood3); crown(p, r, 46, 36, 34, LEAF, 11); }, 5)),
  maple: still(() => px(80, 96, (p, r) => { slab(p, 36, 56, 8, 38, WOOD.slice(1)); p.rect(32, 91, 16, 3, C.wood3); crown(p, r, 40, 34, 29, FALL, 10); }, 9)),
  bush: still(() => px(44, 26, (p, r) => { crown(p, r, 22, 15, 14, LEAF, 7); for (let k = 0; k < 9; k++) p.rect(8 + r() * 28, 6 + r() * 14, 2, 2, k % 2 ? C.pink : C.cream0); }, 3)),
  hay: still(() => px(52, 38, (p, r) => { p.ball(26, 24, 24, 20, GOLD, 0.8).rect(2, 34, 48, 4, C.gold2); for (let k = 0; k < 60; k++) { const x = 5 + r() * 40; const y = 8 + r() * 28; if (p.get(Math.round(x), Math.round(y))) p.line(x, y, x + 3 - r() * 6, y + 4, r() < 0.5 ? C.gold0 : C.gold3); } }, 4)),
  fence: still(() => px(66, 24, (p) => { for (const y of [6, 14]) p.rect(0, y, 66, 3, C.wood1).rect(0, y, 66, 1, C.wood0).rect(0, y + 2, 66, 1, C.wood3); for (const x of [6, 30, 54]) slab(p, x, 1, 5, 22, WOOD.slice(1)); })),
  cottage: still(() => px(96, 86, (p, r) => { wall(p, 14, 40, 68, 44, [C.cream0, C.cream1, C.cream2]); for (const x of [14, 46, 79]) p.rect(x, 40, 3, 44, C.wood2); p.line(17, 60, 46, 44, C.wood2).line(49, 44, 78, 62, C.wood2); slab(p, 54, 58, 14, 26, [C.wood1, C.wood2, C.wood3]); p.rect(64, 71, 2, 2, C.gold1); lit(p, 24, 62, 12, 10); slab(p, 66, 6, 9, 20, STONE); for (let j = 0; j < 34; j++) { const q = 8 + j * 1.15; for (let i = -q; i <= q; i++) p.set(48 + i, 8 + j, (i + j * 3) % 7 < 1 ? C.gold3 : r() < 0.2 ? C.gold0 : i < 0 ? C.gold1 : C.gold2); } p.rect(1, 42, 94, 3, C.gold3); }, 6)),
  windmill: { frames: 8, draw: (f) => px(110, 128, (p) => { for (let j = 0; j < 74; j++) { const q = 13 + j * 0.14; for (let i = -q; i <= q; i++) p.set(55 + i, 52 + j, i < -q * 0.4 ? C.cream0 : i > q * 0.4 ? C.cream2 : C.cream1); if (j % 9 === 8) p.rect(55 - q, 52 + j, q * 2, 1, C.cream2); } p.ball(55, 50, 16, 13, [C.coral, C.imp1, C.imp2, C.imp3]); lit(p, 52, 76, 6, 8); slab(p, 49, 106, 12, 20, [C.wood1, C.wood2, C.wood3]); for (let a = 0; a < 4; a++) { const t = (a / 4 + f / 32) * 6.283; const [c, s] = [Math.cos(t), Math.sin(t)]; for (let k = 4; k < 48; k++) { p.rect(55 + c * k, 48 + s * k, 2, 2, C.wood3); if (k > 12) for (let q = 1; q < 11; q++) p.set(55 + c * k - s * q, 48 + s * k + c * q, k % 8 === 0 || q === 10 ? C.wood2 : C.cream0); } } p.ball(56, 49, 3.5, 3.5, GOLD); }, 1) },
  waterfall: { frames: 4, draw: (f) => px(120, 132, (p, r) => { for (let y = 0; y < 116; y++) { const q = 44 + Math.sin(y / 9) * 5 + y * 0.12; for (let x = 60 - q; x < 60 + q; x++) p.set(x, y + 4, bayer(Math.round(x), y) > 0.62 ? C.cream4 : Math.sin(x / 7 + Math.floor(y / 11) * 2) > 0.4 ? C.cream3 : C.night1); } for (let k = 0; k < 26; k++) { const x = 14 + r() * 92; const y = 8 + r() * 100; p.rect(x, y, 10, 2, C.grass1).rect(x + 1, y + 2, 7, 1, C.grass3); } for (let x = 40; x < 80; x++) for (let y = 2; y < 122; y++) { const v = Math.sin(x * 1.9) * 7 + y - f * 5; const m = ((Math.floor(v) % 20) + 20) % 20; p.set(x + Math.sin(y / 17) * 1.5, y, m < 3 ? W : m < 8 ? C.glass0 : x < 46 || x > 74 ? C.glass3 : m < 14 ? C.glass1 : C.glass2); } p.ellipse(60, 122, 52, 8, C.glass2).ellipse(60, 122, 46, 6, C.glass1); for (let k = 0; k < 22; k++) p.ball(38 + ((k * 13 + f * 5) % 46), 118 + ((k + f) % 3) * 3, 4, 3, [W, W, C.glass0]); for (let x = 8; x < 112; x += 6) if (x < 38 || x > 80) p.ball(x, 5, 5, 4, LEAF); }, 11) },
  scarecrow: still(() => px(48, 58, (p) => { p.rect(23, 20, 3, 37, C.wood2).rect(5, 24, 38, 3, C.wood1); slab(p, 14, 24, 20, 17, [C.imp0, C.imp1, C.imp2]); for (let x = 14; x < 34; x += 5) p.rect(x, 24, 1, 17, C.imp3); p.ball(24, 15, 8, 8, [C.sand0, C.sand1, C.sand2]).rect(20, 13, 2, 3, C.ink).rect(26, 13, 2, 3, C.ink).line(20, 19, 28, 19, C.ink); p.rect(12, 7, 24, 3, C.gold2).rect(17, 1, 14, 7, C.gold1).rect(17, 5, 14, 2, C.imp2); for (const x of [2, 42]) p.rect(x, 23, 5, 2, C.gold1).rect(x + 1, 26, 4, 2, C.gold0); })),
  booth: still(() => px(74, 92, (p) => { slab(p, 14, 34, 40, 56, [C.blue0, C.blue1, C.blue2]); for (let y = 40; y < 90; y += 8) p.rect(14, y, 40, 1, C.blue3); p.rect(20, 44, 28, 18, C.ink).rect(22, 46, 24, 14, C.gold1).rect(22, 46, 24, 3, C.gold0).rect(16, 62, 36, 4, C.wood1); roof(p, 34, 14, 20, 27, [C.coral, C.imp1, C.imp2], 8); p.rect(6, 33, 56, 3, C.gold1).rect(30, 4, 9, 11, C.cream0).rect(33, 6, 3, 7, C.imp1); slab(p, 58, 50, 6, 40, STONE); for (let k = 0; k < 6; k++) p.rect(60 + k * 0 + 2, 48 - k * 7, 4, 7, k % 2 ? C.imp1 : W); })),
  well: still(() => px(46, 56, (p) => { for (const x of [7, 35]) slab(p, x, 16, 4, 28, WOOD.slice(1)); roof(p, 23, 2, 15, 22, [C.coral, C.imp1, C.imp2], 4); wall(p, 5, 36, 36, 18, STONE); p.ellipse(23, 37, 17, 4, C.night0).rect(22, 17, 1, 14, C.cream2); slab(p, 18, 27, 9, 7, WOOD); })),
  cart: still(() => px(62, 40, (p, r) => { slab(p, 8, 12, 44, 14, WOOD.slice(1)); p.rect(50, 16, 12, 3, C.wood2); for (let k = 0; k < 12; k++) p.ball(12 + k * 3.2, 9 - (k % 3) * 2, 4, 4, k % 4 === 0 ? [C.imp0, C.coral, C.imp1] : [C.gold0, C.imp0, C.wood1]); for (const x of [16, 42]) { p.ellipse(x, 29, 9, 9, C.wood3).ellipse(x, 29, 7, 7, C.wood1).ellipse(x, 29, 5, 5, C.wood3); p.line(x - 6, 29, x + 6, 29, C.wood0).line(x, 23, x, 35, C.wood0); } void r; })),
  // --- the Frozen Audit ---
  pine: still(() => px(56, 98, (p) => { slab(p, 24, 82, 8, 15, WOOD.slice(1)); for (let k = 0; k < 5; k++) { const y = 2 + k * 16; const h = 26; for (let j = 0; j < h; j++) { const q = 2 + (j / h) * (12 + k * 3.4); for (let i = -q; i <= q; i++) p.set(28 + i, y + j, j < 5 + Math.abs(i) * 0.35 ? (i < 0 ? W : C.frost0) : j > h - 4 && Math.round(i) % 4 === 0 ? C.frost1 : i < -q * 0.2 ? C.aur2 : i > q * 0.4 ? C.deep0 : C.deep1); } } })),
  snowman: still(() => px(44, 58, (p) => { p.ball(22, 44, 16, 13, [W, W, C.frost0, C.frost1, C.frost2]).ball(22, 25, 11, 10, [W, W, C.frost0, C.frost1]).ball(22, 12, 8, 7, [W, W, C.frost0, C.frost1]); p.rect(18, 10, 2, 2, C.ink).rect(24, 10, 2, 2, C.ink).rect(21, 13, 8, 2, C.imp0).rect(12, 18, 20, 4, C.imp1).rect(27, 21, 4, 9, C.imp2); for (const y of [24, 29]) p.rect(21, y, 2, 2, C.ink); p.line(11, 25, 1, 17, C.wood2).line(33, 25, 43, 16, C.wood2).line(4, 19, 3, 13, C.wood2); p.rect(13, 5, 18, 2, C.night0).rect(16, 0, 12, 6, C.night1); })),
  icicle: still(() => px(60, 66, (p) => { for (const [x, h, w, l] of [[14, 40, 9, -3], [30, 62, 12, 0], [46, 46, 9, 4], [22, 24, 6, -1], [54, 22, 5, 2]]) for (let j = 0; j < h; j++) { const q = Math.min(w, 0.6 + j * 0.42); const c = x + l * (1 - j / h) * 2; for (let i = -q; i <= q; i++) p.set(c + i, 65 - h + j, i < -q * 0.3 ? W : i < q * 0.25 ? C.glass0 : i < q * 0.7 ? C.glass1 : C.glass2); } })),
  frozenfall: still(() => px(120, 132, (p, r) => { for (let y = 0; y < 116; y++) { const q = 46 + Math.sin(y / 8) * 5; for (let x = 60 - q; x < 60 + q; x++) p.set(x, y + 6, bayer(Math.round(x), y) > 0.6 ? C.frost3 : Math.sin(x / 6 + Math.floor(y / 12)) > 0.4 ? C.frost2 : C.frost4); } for (let x = 32; x < 88; x += 5) { const h = 74 + r() * 44; for (let j = 0; j < h; j++) { const q = 4.4 * (1 - j / h) + 0.8; for (let i = -q; i <= q; i++) p.set(x + i, 4 + j, i < -q * 0.3 ? W : i < q * 0.3 ? C.glass0 : C.glass1); } } p.ellipse(60, 122, 52, 8, C.frost2).ellipse(60, 121, 47, 6, C.glass0).line(30, 121, 52, 124, C.frost2).line(66, 119, 88, 123, C.frost2); for (let x = 10; x < 112; x += 6) p.ball(x, 7, 6, 5, [W, W, C.frost0, C.frost1]); }, 21)),
  cabinet: still(() => px(46, 62, (p) => { slab(p, 6, 10, 34, 50, STEEL); for (let k = 0; k < 4; k++) p.rect(9, 14 + k * 11, 28, 9, C.steel2).rect(10, 15 + k * 11, 26, 7, C.steel1).rect(18, 17 + k * 11, 10, 2, C.ink).rect(15, 20 + k * 11, 14, 1, C.cream0); p.rect(12, 40, 22, 9, C.steel3).rect(14, 34, 18, 8, W).rect(16, 36, 12, 1, C.cream3).rect(16, 38, 9, 1, C.cream3); for (let x = 4; x < 44; x += 5) { const h = 5 + ((x * 7) % 8); for (let j = 0; j < h; j++) p.rect(x + j * 0.25, 9 + j, Math.max(1, 4 - j * 0.5), 1, j < 2 ? W : C.glass0); } p.rect(3, 6, 40, 5, W).rect(3, 9, 40, 2, C.frost1); })),
  igloo: still(() => px(78, 48, (p) => { p.ball(36, 42, 34, 36, [W, W, C.frost0, C.frost1, C.frost2]).rect(0, 47, 78, 1, null); for (let y = 12; y < 48; y += 9) for (let x = ((y / 9) | 0) % 2 ? 4 : 12; x < 70; x += 15) if (p.get(x, y)) p.line(x, y, x + 12, y, C.frost2).line(x, y, x, y + 8, C.frost2); p.ball(58, 42, 15, 16, [W, C.frost0, C.frost1, C.frost2]).ball(61, 43, 9, 11, [C.deep0, C.deep0, C.night0]).rect(0, 47, 78, 1, C.frost2); })),
  penguin: { frames: 2, draw: (f) => px(22, 28, (p) => { p.ball(11, 16, 8, 10, [C.night1, C.night0, C.night0, C.ink]).ball(12, 18, 5, 8, [W, W, C.frost0, C.frost1]).ball(11, 6, 5.5, 5, [C.night1, C.night0, C.ink]).rect(12, 4, 2, 2, W).rect(13, 5, 1, 1, C.ink).rect(15, 7, 5, 2, C.imp0).rect(6 + f, 26, 4, 2, C.imp0).rect(13 - f, 26, 4, 2, C.imp0).rect(f ? 1 : 2, 12, 3, 8, C.night1); }) },
  // --- the Gilded Coast ---
  crates: still(() => px(66, 58, (p) => { const crate = (x: number, y: number, s: number) => { slab(p, x, y, s, s, WOOD); p.rect(x, y, s, 2, C.wood0).rect(x, y + s - 3, s, 3, C.wood3).line(x + 3, y + s - 5, x + s - 4, y + 4, C.wood3).line(x + 3, y + s - 6, x + s - 5, y + 4, C.wood2); p.rect(x - 1, y - 1, s + 2, 1, C.ink); }; crate(4, 30, 27); crate(33, 30, 27); crate(18, 3, 26); })),
  barrel: still(() => px(26, 34, (p) => { for (let y = 0; y < 32; y++) { const q = 9 + Math.sin((y / 31) * 3.14) * 3; for (let i = -q; i <= q; i++) p.set(13 + i, 1 + y, y % 11 === 4 || y % 11 === 5 ? C.steel2 : i < -q * 0.4 ? C.wood0 : i > q * 0.45 ? C.wood3 : Math.round(i) % 5 === 0 ? C.wood2 : C.wood1); } p.ellipse(13, 3, 8, 2, C.wood3); })),
  lamp: still(() => px(20, 70, (p) => { slab(p, 8, 18, 4, 48, [C.steel2, C.steel3, C.night0]); p.rect(5, 64, 10, 5, C.steel3).rect(3, 5, 14, 14, C.ink).rect(5, 7, 10, 10, C.gold1).rect(5, 7, 5, 10, C.gold0).rect(9, 7, 1, 10, C.gold2).rect(1, 3, 18, 3, C.steel3).rect(7, 0, 6, 3, C.steel3); })),
  boat: { frames: 2, draw: (f) => px(104, 92, (p) => { p.rect(50, 8, 3, 62, C.wood2); for (let j = 0; j < 46; j++) { const b = Math.sin((j / 46) * 3.1) * (16 + f * 2); p.rect(53, 12 + j, 8 + j * 0.45 + b * 0.6, 1, j % 12 === 11 ? C.cream2 : j % 24 < 12 ? C.cream0 : C.imp1); p.rect(49 - j * 0.6, 16 + j, j * 0.6, 1, C.cream1); } for (let j = 0; j < 22; j++) { const [a, b] = [4 + j * 0.9, 100 - j * 1.1]; p.rect(a, 66 + j, b - a, 1, j < 3 ? C.gold1 : j < 9 ? C.blue1 : j < 11 ? W : C.blue2); } for (const x of [24, 40, 58, 74]) p.ball(x, 78, 3, 3, [C.glass0, C.gold1, C.gold2]); p.rect(51, 2, 12, 6, C.imp1).rect(51, 2, 12, 2, C.imp0); }) },
  /** A long way up, and moored to everything there is. */
  skyship: { frames: 2, draw: (f) => px(150, 146, (p) => {
    const y = 58 + f;
    for (const [a, b] of [[24, 4], [44, 30], [62, 58], [88, 92], [106, 120], [126, 146]]) for (let j = 0; j < 146 - y - 14; j++) if (j % 3) p.set(Math.round(a + ((b - a) * j) / (146 - y - 14) + Math.sin((j / (132 - y)) * 3.1) * 3), y + 14 + j, C.wood2);
    for (let i = 0; i < 6; i++) {
      const [x, up] = [25 + i * 20, [20, 34, 26, 27, 35, 21][i]];
      for (let j = 0; j < up; j++) p.set(x, y - j, C.wood1);
      p.ball(x, y - up - 8, 10, 11, i % 2 ? [C.butter, C.gold1, C.gold2] : [C.cream0, C.coral, C.imp2]).rect(x - 1, y - up + 3, 3, 2, C.gold2);
    }
    for (let j = 0; j < 17; j++) { const [a, b] = [12 + j * 1.5, 140 - j * 1.9]; p.rect(a, y + 4 + j, b - a, 1, j < 2 ? C.butter : j < 5 ? C.gold0 : j === 9 ? C.gold2 : j < 12 ? C.gold1 : C.gold2); }
    for (const [x, w] of [[12, 24], [114, 26]]) { p.rect(x, y - 9, w, 13, C.gold1).rect(x, y - 9, w, 2, C.gold0).rect(x, y + 2, w, 2, C.gold2); for (let k = 0; k < w; k += 6) p.rect(x + k, y - 12, 3, 3, C.gold0); p.rect(x + 5, y - 4, 4, 4, C.butter).rect(x + 14, y - 4, 4, 4, C.butter); }
    for (let x = 36; x < 114; x += 5) p.rect(x, y, 1, 4, C.gold2); p.rect(36, y, 78, 1, C.gold0);
    for (const x of [40, 54, 68, 82, 96]) p.ball(x, y + 10, 2, 2, [C.glass0, C.butter, C.gold2]);
    p.rect(140, y + 1, 9, 2, C.gold1).rect(142, y - 6 + f, 8, 5, C.imp1);
  }) },
  lighthouse: still(() => px(70, 144, (p) => { for (let j = 0; j < 100; j++) { const q = 11 + j * 0.13; for (let i = -q; i <= q; i++) p.set(35 + i, 40 + j, Math.floor(j / 17) % 2 ? (i < -q * 0.4 ? C.coral : i > q * 0.4 ? C.imp2 : C.imp1) : i < -q * 0.4 ? W : i > q * 0.4 ? C.cream2 : C.cream0); } p.rect(20, 37, 31, 4, C.steel3).rect(25, 20, 21, 17, C.ink).rect(27, 21, 17, 15, C.gold1).rect(27, 21, 7, 15, C.gold0).rect(35, 21, 1, 15, C.steel3); roof(p, 35, 6, 14, 14, [C.coral, C.imp1, C.imp2]); p.rect(34, 0, 3, 7, C.gold1); slab(p, 29, 122, 12, 19, [C.wood1, C.wood2, C.wood3]); lit(p, 33, 62); lit(p, 33, 94); })),
  cannon: still(() => px(50, 34, (p) => { for (let k = 0; k < 34; k++) p.rect(8 + k, 14 - k * 0.28, 2, 11 - k * 0.09, k < 4 || k > 30 ? C.steel2 : C.steel3).rect(8 + k, 14 - k * 0.28, 2, 3, C.steel1); p.ellipse(19, 24, 8, 8, C.wood3).ellipse(19, 24, 6, 6, C.wood1).ellipse(19, 24, 2, 2, C.gold1); })),
  stall: still(() => px(84, 72, (p, r) => { for (const x of [8, 72]) slab(p, x, 18, 4, 52, WOOD.slice(1)); for (let x = 2; x < 82; x++) { const c = Math.floor(x / 10) % 2 ? [W, C.cream0, C.cream2] : [C.blue0, C.blue1, C.blue2]; p.rect(x, 6, 1, 16, c[1]).rect(x, 6, 1, 3, c[0]).rect(x, 20, 1, 3 + (Math.abs((x % 10) - 5) < 3 ? 2 : 0), c[2]); } slab(p, 5, 44, 74, 26, WOOD); for (let k = 0; k < 7; k++) { const x = 9 + k * 10; p.ball(x + 4, 41, 5, 2.6, k % 2 ? [C.steel0, C.steel1, C.blue1] : [C.pink, C.coral, C.imp1]).rect(x - 2, 40, 2, 3, C.steel1).set(x + 7, 40, C.ink); } void r; })),
  anchor: still(() => px(32, 40, (p) => { p.ellipse(16, 5, 4, 4, C.steel2).ellipse(16, 5, 2, 2, null as unknown as string).rect(14, 8, 4, 28, C.steel2).rect(14, 8, 1, 28, C.steel0).rect(7, 12, 18, 3, C.steel1); for (let a = 0; a < 20; a++) { const t = 0.2 + (a / 19) * 2.74; p.rect(16 + Math.cos(t) * 13, 24 + Math.sin(t) * 12, 3, 3, C.steel2); } })),
  // --- your own castle ---
  topiary: still(() => px(36, 76, (p) => { slab(p, 11, 60, 14, 14, STONE); p.rect(9, 58, 18, 3, C.cream2); for (const [y, s] of [[48, 13], [28, 10], [12, 7]]) p.ball(18, y, s, s, [C.aur1, C.aur2, C.deep2, C.deep1], 0.9); })),
  fountain: { frames: 4, draw: (f) => px(112, 92, (p) => { p.ellipse(56, 76, 53, 14, C.royal3).ellipse(56, 72, 53, 13, C.royal0).ellipse(56, 72, 47, 10, C.glass3).ellipse(56, 71, 44, 8, C.glass2); for (let k = 0; k < 14; k++) p.rect(18 + ((k * 23 + f * 6) % 76), 66 + (k % 5) * 2.4, 8, 1, k % 2 ? C.glass0 : C.glass1); slab(p, 51, 38, 10, 32, ROYAL); p.ellipse(56, 40, 24, 6, C.royal2).ellipse(56, 38, 24, 6, C.royal0).ellipse(56, 38, 20, 4, C.glass1); slab(p, 53, 22, 6, 14, ROYAL); p.ball(56, 20, 5, 5, GOLD); for (let k = 0; k < 40; k++) { const u = ((k * 0.61803 + f / 4) % 1); const d = (k % 8) - 3.5; p.rect(56 + d * u * 6, 18 - Math.sin(u * 3.1) * (16 - Math.abs(d) * 1.5) + u * u * 24, 2, 2, k % 3 ? C.glass0 : W); } for (const s of [-1, 1]) for (let j = 0; j < 30; j++) p.rect(56 + s * (22 + Math.sin(j / 12) * 4), 40 + j, 2, 1, (j + f * 3) % 7 < 4 ? C.glass0 : C.glass1); }) },
  statue: still(() => px(50, 96, (p) => { slab(p, 8, 68, 34, 26, ROYAL); p.rect(5, 65, 40, 4, C.royal0).rect(13, 76, 24, 8, C.gold2).rect(15, 78, 20, 1, C.gold0).rect(15, 81, 14, 1, C.gold0); slab(p, 16, 34, 18, 31, STEEL); p.ball(25, 26, 8, 8, STEEL).rect(17, 16, 3, 6, C.steel1).rect(31, 16, 3, 6, C.steel1); p.rect(33, 38, 12, 4, C.steel1).rect(42, 18, 2, 24, C.steel0); for (let j = 0; j < 26; j++) p.rect(11 - j * 0.1, 38 + j, 6, 1, C.steel2); p.rect(26, 25, 5, 4, C.coral); })),
  hedge: still(() => px(70, 34, (p, r) => { slab(p, 2, 8, 66, 25, [C.aur2, C.deep2, C.deep1]); for (let k = 0; k < 90; k++) p.rect(3 + r() * 62, 5 + r() * 26, 2, 2, r() < 0.4 ? C.aur1 : r() < 0.5 ? C.aur2 : C.deep1); for (let k = 0; k < 8; k++) p.ball(7 + k * 8, 12 + (k % 3) * 6, 2.4, 2.4, [C.pink, C.imp1, C.imp2]); }, 8)),
  banner: { frames: 4, draw: (f) => px(36, 92, (p) => { slab(p, 4, 2, 3, 88, GOLD); p.rect(2, 1, 32, 3, C.gold2); for (let j = 0; j < 46; j++) { const o = Math.round(Math.sin(j / 7 + f * 1.57) * (j / 22)); for (let i = 0; i < 24; i++) if (j < 38 || Math.abs(i - 12) > (j - 38) * 1.4) p.set(8 + i + o, 5 + j, i < 3 || i > 20 ? C.gold1 : (i + o) % 9 < 4 ? C.blue1 : C.blue2); } p.ball(20, 24, 6, 6, GOLD); }) },
  gate: still(() => frontGate(false)),
  opengate: still(() => frontGate(true)),
  // --- indoors ---
  throne: still(() => px(74, 104, (p) => { for (let j = 0; j < 62; j++) { const q = 14 + Math.min(12, j * 0.35); p.rect(37 - q, 10 + j, q * 2, 1, j < 3 ? C.gold1 : C.lord3).rect(37 - q, 10 + j, 3, 1, C.gold1).rect(37 + q - 3, 10 + j, 3, 1, C.gold2); } p.rect(18, 24, 38, 42, C.imp3).rect(21, 27, 32, 38, C.imp2); for (const [x, y] of [[28, 34], [44, 34], [36, 44], [28, 54], [44, 54]]) p.rect(x, y, 2, 2, C.gold1); for (const s of [23, 50]) p.art(s - 2, 0, ['..k..', '.kkk.', '.kkk.', 'kkkkk', 'kkkkk', '.kkk.'], { k: C.gold1 }).rect(s, 5, 3, 10, C.gold2); p.ball(37, 8, 7, 6, GOLD).rect(33, 6, 2, 3, C.ink).rect(39, 6, 2, 3, C.ink); p.ball(37, 72, 24, 8, [C.lord0, C.lord1, C.lord2, C.lord3]); p.rect(33, 70, 9, 2, C.lord3); for (const x of [6, 58]) slab(p, x, 58, 10, 42, [C.lord2, C.lord3, C.night0]).rect(x - 2, 56, 14, 5, C.gold1); p.rect(16, 80, 42, 20, C.night0).rect(16, 80, 42, 2, C.gold2).rect(4, 99, 66, 4, C.gold2); })),
  column: still(() => px(34, 132, (p) => { slab(p, 7, 10, 20, 112, ROYAL); for (const x of [12, 17, 21]) p.rect(x, 14, 1, 104, C.royal3); p.rect(3, 4, 28, 7, C.royal0).rect(1, 0, 32, 5, C.royal1).rect(4, 120, 26, 5, C.royal0).rect(1, 125, 32, 6, C.royal2); })),
  window: { frames: 3, draw: (f) => px(48, 88, (p) => { p.ball(24, 24, 22, 23, [C.royal0, C.royal1, C.royal2]).rect(2, 24, 45, 60, C.royal1); p.ball(24, 24, 18, 19, [C.deep1]).rect(6, 24, 37, 56, C.deep1); for (let k = 0; k < 18; k++) { const [x, y] = [9 + ((k * 17) % 31), 12 + ((k * 29 + f * 21) % 62)]; if (y > 26 || Math.abs(x - 24) < 11) p.rect(x, y, 1, 5, k % 3 ? C.royal1 : C.lord0); } for (let k = 0; k < 9; k++) p.rect(8 + ((k * 13) % 32), 70 + ((k * 7) % 9), 1, 1, C.lord0); p.rect(23, 5, 2, 76, C.royal3).rect(6, 30, 37, 2, C.royal3).rect(6, 56, 37, 2, C.royal3).rect(0, 81, 48, 5, C.royal0); }, 1, false) },
  portrait: still(() => px(50, 60, (p) => { p.rect(0, 0, 50, 60, C.gold2).rect(2, 2, 46, 56, C.gold1).rect(5, 5, 40, 50, C.night0).rect(7, 7, 36, 46, C.dirt1); slab(p, 12, 34, 13, 19, [C.lord1, C.lord2, C.lord3]).ball(18, 26, 7, 7, [C.lord0, C.lord1, C.lord2]).rect(12, 16, 2, 5, C.cream1).rect(23, 16, 2, 5, C.cream1).rect(15, 25, 2, 2, C.gold0).rect(20, 25, 2, 2, C.gold0); slab(p, 27, 36, 11, 17, [C.wood1, C.wood2, C.wood3]).rect(26, 34, 13, 3, C.imp1); for (let k = 0; k < 9; k++) p.line(26 + k, 20 + (k % 4), 38 - k * 0.5, 33 - (k % 3) * 2, k % 2 ? C.cream1 : C.ink); })),
  candles: { frames: 2, draw: (f) => px(30, 70, (p) => { p.rect(14, 22, 3, 42, C.gold2).rect(14, 22, 1, 42, C.gold0).rect(7, 63, 17, 5, C.gold2).rect(3, 24, 24, 3, C.gold1); for (const x of [2, 13, 24]) p.rect(x, 14, 4, 10, C.cream0).rect(x + 3, 14, 1, 10, C.cream2).ball(x + 2, 9 - f, 2, 4 + f, [C.gold0, C.gold1, C.imp0]); }) },
  cupboard: still(() => px(58, 82, (p) => { slab(p, 3, 6, 52, 72, [C.wood1, C.wood2, C.wood3]); p.rect(0, 2, 58, 6, C.wood1).rect(0, 2, 58, 1, C.wood0).rect(3, 76, 52, 5, C.wood3); for (const x of [8, 31]) p.rect(x, 13, 19, 58, C.wood3).rect(x + 2, 15, 15, 54, C.wood1).rect(x + 2, 15, 3, 54, C.wood0).rect(x + 4, 18, 11, 22, C.wood2).rect(x + 4, 44, 11, 22, C.wood2); p.line(12, 36, 46, 48, C.steel1).line(12, 48, 46, 36, C.steel2).ball(29, 43, 6, 6, GOLD).rect(28, 42, 2, 4, C.ink); })),
  bath: { frames: 2, draw: (f) => px(92, 54, (p) => { p.ball(46, 26, 43, 22, [W, W, C.cream0, C.cream1, C.cream2]); p.rect(2, 0, 90, 18, null).rect(3, 16, 86, 5, W).rect(3, 20, 86, 1, C.cream2); for (let k = 0; k < 13; k++) p.ball(9 + k * 6.2, 14 - ((k + f) % 3) * 2, 5, 4, [W, W, C.glass0, C.lord0]); for (const x of [14, 74]) p.ball(x, 48, 5, 5, GOLD); p.rect(82, 2, 3, 14, C.gold1).rect(74, 2, 10, 3, C.gold1); }) },
  shelf: still(() => px(66, 92, (p, r) => { slab(p, 1, 1, 64, 90, [C.wood1, C.wood3, C.wood3]); for (let j = 0; j < 4; j++) { p.rect(5, 6 + j * 21, 56, 17, C.night0); let x = 6; while (x < 57) { const w = 3 + Math.floor(r() * 4); const h = 10 + r() * 6; if (r() < 0.85) p.rect(x, 23 + j * 21 - h, w, h, [C.imp2, C.blue2, C.slime3, C.gold2, C.lord2, C.cream3][Math.floor(r() * 6)]).rect(x, 25 + j * 21 - h, w, 1, C.gold1); x += w + 1; } p.rect(3, 23 + j * 21, 60, 3, C.wood1); } }, 14)),
  stove: { frames: 2, draw: (f) => px(62, 76, (p) => { slab(p, 4, 34, 54, 40, [C.steel2, C.steel3, C.night0]); p.rect(2, 32, 58, 4, C.steel2).rect(14, 46, 30, 18, C.ink).rect(16, 48, 26, 14, C.imp2); for (let k = 0; k < 5; k++) p.ball(20 + k * 5, 59 - ((k + f) % 2) * 3, 3, 4, [C.gold0, C.gold1, C.imp0, C.imp1]); p.rect(44, 0, 9, 33, C.steel3); p.ball(24, 25, 11, 8, [C.coral, C.imp1, C.imp2]).rect(22, 14, 5, 4, C.gold1).line(34, 24, 40, 18, C.imp2).line(34, 25, 41, 18, C.imp1); for (let a = 0; a < 12; a++) p.rect(24 + Math.cos(3.3 + a * 0.24) * 11, 20 + Math.sin(3.3 + a * 0.24) * 10, 1, 1, C.ink); }) },
  door: still(() => px(58, 92, (p) => { p.ball(29, 29, 28, 28, ROYAL).rect(1, 29, 57, 62, C.royal1).ball(29, 30, 22, 22, [C.wood1, C.wood2, C.wood3]).rect(7, 30, 45, 61, C.wood2); for (let x = 7; x < 52; x += 9) p.rect(x, 14, 1, 77, C.wood3); for (const y of [36, 70]) p.rect(7, y, 45, 5, C.steel3).rect(7, y, 45, 1, C.steel1); p.ball(43, 58, 3, 3, GOLD); })),
  /** The same door, for the first time in a hundred years. */
  opendoor: { frames: 3, draw: (f) => px(94, 92, (p, r) => {
    p.ball(65, 29, 28, 28, ROYAL).rect(37, 29, 57, 62, C.royal1).ball(65, 30, 22, 22, [C.night0]).rect(43, 30, 45, 61, C.night0);
    for (let y = 62; y < 91; y++) for (let x = 43; x < 88; x++) if (bayer(x, y) < (y - 58) / 60) p.set(x, y, C.deep1);
    for (let k = 0; k < 22; k++) { const [x, y] = [44 + r() * 42, 12 + ((r() * 74 + f * 25) % 74)]; if (Math.hypot(x - 65, Math.min(0, y - 30)) < 21) p.rect(x, y, 1, 5, C.royal0); }
    // The door itself, folded back against the wall.
    for (let x = 0; x < 37; x++) { const top = 14 + (37 - x) * 0.32; p.rect(x, top, 1, 92 - top - (37 - x) * 0.05, x % 7 === 6 ? C.wood3 : C.wood2).set(x, top, C.wood1); }
    for (const y of [38, 70]) p.rect(0, y, 37, 3, C.steel3).rect(0, y, 37, 1, C.steel2);
    p.ball(5, 57, 2.4, 2.4, [C.gold0, C.gold1, C.gold2]);
  }) },
  /** Bram's, on the floor beside him. */
  bluelamp: still(() => drawKeepsake('lantern')),
  table: still(() => px(66, 50, (p) => { slab(p, 6, 24, 6, 24, WOOD.slice(1)); slab(p, 54, 24, 6, 24, WOOD.slice(1)); p.rect(1, 18, 64, 7, C.wood1).rect(1, 18, 64, 2, C.wood0); p.ball(22, 12, 5, 5, [W, C.cream0, C.cream2]).rect(16, 7, 12, 3, C.dirt0).rect(27, 10, 3, 1, C.cream1).rect(29, 10, 1, 5, C.cream1).ball(42, 12, 5, 5, [C.coral, C.imp1, C.imp2]).rect(36, 7, 12, 3, C.dirt0).rect(47, 10, 3, 1, C.imp0).rect(49, 10, 1, 5, C.imp0); })),
  // --- anywhere ---
  wagon: still(() => px(112, 90, (p) => { for (let x = 8; x < 92; x++) { const h = 40 - Math.abs(x - 50) ** 2 * 0.013; const c = Math.floor((x - 8) / 12) % 2 ? [C.lord0, C.lord1, C.lord2] : [C.cream0, C.cream1, C.cream2]; p.rect(x, 52 - h, 1, h, c[1]).rect(x, 52 - h, 1, 6, c[0]).rect(x, 46, 1, 6, c[2]); } slab(p, 6, 50, 88, 20, WOOD); p.rect(6, 50, 88, 2, C.wood0).rect(6, 60, 88, 1, C.wood3).rect(92, 56, 18, 3, C.wood2); p.rect(28, 22, 32, 28, C.ink).rect(30, 24, 28, 26, C.night1); for (const [x, c] of [[34, C.imp1], [42, C.glass1], [50, C.gold1]] as const) p.ball(x, 42, 3, 4, [W, c, c]).rect(x - 1, 35, 2, 4, C.cream1); p.ball(44, 27, 4, 5, [C.gold0, C.gold1, C.imp0]); for (const x of [24, 76]) { p.ellipse(x, 74, 13, 13, C.wood3).ellipse(x, 74, 10, 10, C.wood1).ellipse(x, 74, 8, 8, C.wood3); for (let a = 0; a < 4; a++) p.line(x - Math.cos(a * 0.785) * 9, 74 - Math.sin(a * 0.785) * 9, x + Math.cos(a * 0.785) * 9, 74 + Math.sin(a * 0.785) * 9, C.wood0); p.ball(x, 74, 2.5, 2.5, GOLD); } })),
  sign: still(() => px(40, 46, (p) => { slab(p, 17, 6, 5, 39, WOOD.slice(1)); p.rect(3, 6, 28, 13, C.wood1).rect(3, 6, 28, 2, C.wood0).rect(3, 17, 28, 2, C.wood3); for (let j = 0; j < 7; j++) p.rect(31, 6 + j, j + 1, 1, C.wood1).rect(31, 18 - j, j + 1, 1, C.wood2); p.rect(7, 10, 18, 1, C.cream0).rect(7, 13, 14, 1, C.cream0); })),
  luggage: still(() => px(54, 46, (p) => { slab(p, 3, 18, 48, 26, [C.imp0, C.wood1, C.wood2]); p.rect(3, 18, 48, 3, C.wood0).rect(3, 28, 48, 2, C.wood3); for (const x of [10, 40]) p.rect(x, 18, 4, 26, C.wood3).rect(x + 1, 30, 2, 3, C.gold1); p.rect(23, 26, 8, 8, C.gold1).rect(26, 29, 2, 3, C.ink); p.rect(20, 12, 14, 2, C.wood3).rect(20, 12, 2, 6, C.wood3).rect(32, 12, 2, 6, C.wood3); p.rect(30, 34, 10, 8, C.cream0).rect(32, 36, 6, 1, C.imp1).rect(32, 38, 4, 1, C.cream3); })),
  grave: still(() => px(38, 46, (p) => { p.ball(19, 16, 14, 14, STONE).rect(5, 16, 29, 28, C.cream3).rect(5, 16, 6, 28, C.cream2).rect(27, 16, 7, 28, C.cream4); p.rect(11, 18, 15, 1, C.night1).rect(13, 22, 11, 1, C.night1).rect(12, 26, 13, 1, C.night1); p.ball(9, 42, 5, 4, LEAF).ball(29, 43, 5, 3, LEAF); p.rect(18, 36, 1, 7, C.grass2).ball(18, 34, 3, 3, [C.pink, C.coral, C.imp1]); p.rect(5, 30, 29, 3, C.imp1).rect(28, 32, 5, 9, C.imp2); })),
  tent: still(() => px(100, 72, (p) => { for (let j = 0; j < 66; j++) { const q = 3 + j * 0.68; for (let i = -q; i <= q; i++) p.set(50 + i, 4 + j, Math.floor((i / q + 1) * 4) % 2 ? (i > 0 ? C.cream2 : C.cream1) : i > 0 ? C.imp2 : C.imp1); } for (let j = 0; j < 40; j++) { const q = j * 0.32; p.rect(50 - q, 30 + j, q * 2, 1, j > 25 ? C.gold2 : C.night0); } p.rect(49, 0, 2, 5, C.wood1); })),
  rubble: still(() => px(110, 44, (p, r) => { for (let row = 0; row < 3; row++) for (let k = 0; k < 9 - row * 3; k++) { const s = 8 + r() * 8; const x = 4 + row * 17 + k * 11.5 + r() * 5; const y = 42 - row * 11 - s; const ramp = [STONE, WOOD.slice(1), STONE, [C.cream1, C.cream2, C.cream3]][Math.floor(r() * 4)]; p.rect(x - 1, y - 1, s * 1.35 + 2, s + 2, C.ink); slab(p, Math.round(x), Math.round(y), Math.round(s * 1.35), Math.round(s), ramp); } p.line(30, 20, 62, 4, C.wood2).line(30, 21, 62, 5, C.wood3).line(78, 28, 92, 12, C.wood2).rect(2, 41, 106, 2, C.cream4); }, 17)),
  // The only piece of a corridor that is left: papered on one side, with a boat on it, and plain stone on the other.
  paperwall: still(() => px(84, 78, (p, r) => {
    for (let x = 3; x < 81; x++) {
      const top = Math.round(8 + Math.abs(x - 40) * 0.16 + (Math.floor(x / 9) % 3) * 4);
      for (let y = top; y < 76; y++) p.set(x, y, y > 66 ? (y === 67 ? C.wood1 : C.wood2) : x % 14 < 2 ? C.gold3 : y < top + 2 ? C.cream4 : x > 70 ? C.gold2 : C.cream2);
    }
    for (let y = 20; y < 62; y += 12) for (let x = 9; x < 78; x += 14) if (p.get(x, y)) p.rect(x, y, 3, 3, C.coral).set(x + 1, y + 1, C.gold0);
    for (let k = 0; k < 5; k++) slab(p, 3 + (k % 2) * 70 + r() * 3, 26 + k * 8, 8, 6, STONE);
    p.rect(12, 20, 30, 24, C.ink).rect(13, 21, 28, 22, C.wood1).rect(15, 23, 24, 18, C.blue0).rect(15, 34, 24, 7, C.blue2).rect(17, 36, 8, 1, C.blue0).rect(29, 38, 7, 1, C.blue0);
    p.rect(21, 33, 13, 3, C.wood2).rect(23, 36, 9, 1, C.wood3).rect(27, 24, 1, 9, C.wood3);
    for (let k = 0; k < 8; k++) p.rect(28, 25 + k, 1 + k * 0.8, 1, C.imp1);
    p.rect(24, 30, 2, 3, C.lord2).set(24, 29, C.cream0).line(23, 30, 21, 28, C.lord2);
  }, 5)),
  wallback: still(() => px(84, 78, (p, r) => {
    for (let row = 0; row < 8; row++) for (let k = 0; k < 6; k++) {
      const [x, y] = [3 + k * 13 + (row % 2) * 6, 67 - row * 8];
      if (y < 8 + Math.abs(x - 38) * 0.2 + r() * 6 || x > 72) continue;
      slab(p, x, y, 12, 7, r() < 0.2 ? [C.cream1, C.cream2, C.cream3] : STONE);
    }
    p.ball(10, 72, 8, 4, LEAF).ball(66, 73, 9, 3, LEAF);
  }, 9)),
  mailbox: still(() => px(26, 44, (p) => { slab(p, 11, 18, 4, 25, WOOD.slice(1)); p.ball(13, 10, 11, 9, [C.blue0, C.blue1, C.blue2]).rect(2, 10, 23, 9, C.blue1).rect(2, 10, 5, 9, C.blue0).rect(19, 10, 6, 9, C.blue2).rect(6, 11, 12, 1, C.ink).rect(23, 4, 2, 9, C.imp1).rect(23, 3, 5, 4, C.imp1); })),
  // --- a village after dark, and the insides of houses ---
  lantern: still(() => px(22, 66, (p) => { slab(p, 9, 16, 4, 48, WOOD.slice(1)); p.rect(6, 62, 10, 3, C.wood3).rect(11, 12, 8, 2, C.wood2); p.rect(12, 14, 10, 13, C.ink).rect(13, 16, 8, 9, C.gold1).rect(15, 17, 4, 7, C.gold0).rect(16, 19, 2, 4, W); })),
  // The same one, with nobody in it.
  outlantern: still(() => px(22, 66, (p) => { slab(p, 9, 16, 4, 48, WOOD.slice(1)); p.rect(6, 62, 10, 3, C.wood3).rect(11, 12, 8, 2, C.wood2); p.rect(12, 14, 10, 13, C.ink).rect(13, 16, 8, 9, C.night1).rect(15, 23, 4, 2, C.night0).rect(20, 15, 2, 11, C.gold3).rect(21, 16, 1, 9, C.gold2); })),
  bar: still(() => px(16, 76, (p) => { slab(p, 3, 60, 10, 15, STONE); for (let k = 0; k < 8; k++) p.rect(6, 4 + k * 7, 4, 7, k % 2 ? C.imp1 : W).rect(9, 4 + k * 7, 1, 7, k % 2 ? C.imp2 : C.cream2); p.ball(8, 3, 3, 3, [C.gold0, C.gold1, C.gold2]); })),
  bed: still(() => px(64, 58, (p) => { slab(p, 2, 6, 60, 14, WOOD.slice(1)); p.rect(4, 16, 56, 32, C.cream1).rect(8, 14, 20, 11, W).rect(8, 22, 20, 3, C.cream2).rect(35, 14, 20, 11, W).rect(35, 22, 20, 3, C.cream2); for (let y = 27; y < 48; y++) for (let x = 4; x < 60; x++) p.set(x, y, (Math.floor(x / 8) + Math.floor(y / 7)) % 2 ? C.blue1 : (Math.floor(x / 8) % 2 ? C.imp2 : C.cream3)); p.rect(4, 27, 56, 2, C.cream0); slab(p, 2, 46, 60, 10, WOOD.slice(1)); })),
  rug: still(() => px(104, 44, (p) => { p.ellipse(52, 22, 50, 20, C.imp3).ellipse(52, 22, 46, 18, C.imp2).ellipse(52, 22, 38, 14, C.gold3).ellipse(52, 22, 35, 12, C.imp2).ellipse(52, 22, 20, 7, C.imp3); })),
  pane: still(() => px(44, 46, (p) => { slab(p, 2, 2, 40, 38, WOOD.slice(1)); p.rect(6, 6, 32, 30, C.deep0).rect(6, 26, 32, 10, C.grass3).rect(21, 6, 2, 30, C.wood2).rect(6, 20, 32, 2, C.wood2).rect(29, 24, 2, 2, C.gold1).rect(30, 24, 1, 1, W).rect(0, 38, 44, 4, C.wood1); for (const [x, y] of [[10, 10], [16, 15], [27, 9], [34, 14]]) p.set(x, y, W); })),
  cow: { frames: 2, draw: (f) => px(72, 52, (p) => { for (const x of [14, 22, 46, 54]) p.rect(x, 34, 5, 16, C.cream1).rect(x, 47, 5, 3, C.ink).rect(x + 3, 34, 2, 13, C.cream2); p.ball(36, 26, 26, 13, [W, C.cream0, C.cream1, C.cream2]).ball(28, 20, 8, 6, [C.night1, C.night0]).ball(46, 28, 7, 6, [C.night1, C.night0]).ball(38, 38, 5, 4, [C.pink, C.coral]); p.ball(11, 18, 8, 8, [W, C.cream0, C.cream1]).ball(6, 23, 6, 5, [C.pink, C.pink, C.coral]).rect(3, 22, 2, 2, C.imp3).rect(8, 14, 3, 3, C.ink).rect(8, 14, 1, 1, W).line(13, 10, 16, 4, C.cream2).line(14, 10, 17, 4, C.cream2).rect(17, 14, 7, 4, C.night0).rect(20, 17, 6, 8, C.gold1).rect(21, 19, 4, 1, C.ink).rect(21, 21, 3, 1, C.ink); p.line(62, 22, f ? 69 : 66, 40, C.cream1).ball(f ? 69 : 66, 42, 2, 3, [C.night0]); }) },
  stump: still(() => px(48, 32, (p) => { slab(p, 6, 12, 36, 16, WOOD.slice(1)); p.ellipse(24, 28, 19, 4, C.wood3).ellipse(24, 12, 21, 9, C.wood3).ellipse(24, 11, 20, 8, C.wood0).ellipse(24, 11, 15, 6, C.wood1).ellipse(24, 11, 14, 5, C.wood0); p.ellipse(17, 11, 4, 2, C.wood2).ellipse(17, 11, 3, 1, C.wood0).ellipse(31, 11, 7, 3.4, C.wood2).ellipse(31, 11, 6, 2.4, C.wood0); })),
  longtable: still(() => px(112, 50, (p) => { for (const x of [6, 52, 100]) slab(p, x, 24, 6, 24, WOOD.slice(1)); p.rect(1, 14, 110, 11, C.wood1).rect(1, 14, 110, 2, C.wood0).rect(1, 23, 110, 2, C.wood3); for (let k = 0; k < 7; k++) { const [x, s] = [9 + k * 15.5, k > 2 ? 3 : 4]; p.ellipse(x, 19, 6, 2, C.cream2).ellipse(x, 18, 5, 1.6, W); p.rect(x - s + 1, 14 - s * 2, s * 2, s * 2, [C.imp1, C.blue1, C.gold1, C.slime1, C.lord1, C.pink, C.glass1][k]).rect(x - s + 1, 14 - s * 2, 2, s * 2, W).rect(x + s + 1, 15 - s * 2, 1, 3, C.cream2); } })),
  coldstove: still(() => px(62, 76, (p) => { slab(p, 4, 34, 54, 40, [C.steel3, '#383a60', C.night0]); p.rect(2, 32, 58, 5, C.steel2).rect(2, 32, 58, 1, C.steel1); slab(p, 44, 2, 9, 31, [C.steel3, '#383a60', C.night0]); p.rect(14, 46, 30, 18, C.ink).rect(16, 58, 26, 5, C.cream4).rect(18, 57, 20, 1, C.cream3); p.rect(17, 40, 22, 15, C.cream0).rect(17, 40, 22, 1, W); for (const y of [43, 46, 49]) p.rect(20, y, 15 - (y % 5), 1, C.cream4); p.ball(16, 26, 10, 7, [C.steel2, C.steel3, C.night1]).rect(9, 18, 14, 2, C.steel3); })),
  woolshelf: still(() => px(66, 92, (p) => { slab(p, 1, 1, 64, 90, [C.wood1, C.wood3, C.wood3]); for (let j = 0; j < 3; j++) { const y = 8 + j * 28; p.rect(6, y, 54, 22, C.dirt3).rect(4, y + 22, 58, 4, C.wood1).rect(4, y + 22, 58, 1, C.wood0); for (let k = 0; k < (j === 2 ? 1 : 5 - j); k++) { p.ball(12 + k * 11, y + 16, 5.5, 5.5, [C.coral, C.imp1, C.imp2, C.imp3]); p.line(8 + k * 11, y + 16, 15 + k * 11, y + 12, C.imp3).line(9 + k * 11, y + 19, 16 + k * 11, y + 15, C.imp3); } } for (let k = 0; k < 29; k++) p.rect(2, 5 + k * 3, k % 5 ? 2 : 4, 1, C.cream1); })),
  milestone: still(() => px(30, 38, (p) => { p.ball(15, 13, 11, 11, STONE).rect(4, 13, 22, 23, C.cream3).rect(4, 13, 5, 23, C.cream2).rect(21, 13, 5, 23, C.cream4).rect(9, 15, 12, 1, C.night1).rect(10, 19, 9, 1, C.night1).rect(9, 23, 11, 1, C.night1).ball(6, 35, 5, 3, LEAF).ball(24, 35, 4, 3, LEAF); })),
  swing: still(() => px(64, 92, (p, r) => { slab(p, 6, 20, 8, 70, WOOD.slice(1)); p.rect(8, 22, 52, 5, C.wood2).rect(8, 22, 52, 1, C.wood1).line(30, 27, 28, 72, C.cream3).line(50, 27, 50, 70, C.cream3); p.line(25, 73, 54, 70, C.wood1).line(25, 74, 54, 71, C.wood0).line(25, 75, 54, 72, C.wood3); crown(p, r, 12, 15, 11, FALL, 7); }, 8)),
  slipper: still(() => px(26, 14, (p) => { p.ball(15, 9, 10, 4, [C.lord0, C.lord1, C.lord2]).rect(4, 5, 9, 4, C.lord3).rect(4, 4, 9, 1, C.gold1).ball(22, 7, 3, 3, [W, C.cream0, C.cream2]); })),
  jars: still(() => px(54, 30, (p) => { for (let k = 0; k < 5; k++) { const [x, y] = [3 + k * 10, 6 + (k % 2) * 4]; p.rect(x, y + 4, 9, 18, C.glass3).rect(x, y + 4, 2, 18, C.glass2).rect(x + 2, y, 5, 4, C.wood1); if (k === 4) p.rect(x + 1, y + 11, 7, 10, C.gold1).rect(x + 1, y + 11, 7, 1, C.gold0); } })),
  marks: still(() => px(20, 70, (p) => { slab(p, 4, 0, 12, 69, WOOD.slice(1)); for (const [y, c] of [[14, W], [16, W], [22, C.cream0], [30, W], [32, W], [34, W], [41, C.cream0], [48, W], [50, W], [57, W]] as const) p.rect(5, y, 6, 1, c); }, 1)),
  handcart: still(() => px(110, 60, (p) => { slab(p, 6, 24, 74, 22, WOOD.slice(1)); p.rect(6, 24, 74, 2, C.wood0).rect(80, 32, 26, 3, C.wood2); for (const [x, c] of [[12, C.lord1], [30, C.gold2], [52, C.imp2]] as const) p.rect(x, 10, 16, 15, c).rect(x, 10, 16, 2, C.cream1).rect(x + 7, 10, 2, 15, C.cream2); p.ellipse(24, 47, 11, 11, C.wood3).ellipse(24, 47, 8, 8, C.wood1).ellipse(24, 47, 2, 2, C.ink); p.line(60, 58, 78, 44, C.wood3).line(60, 57, 78, 43, C.wood1); })),
  // --- a village that has been told to be quiet, and the place where they keep everybody ---
  drawers: still(() => px(112, 104, (p, r) => { slab(p, 1, 1, 110, 102, [C.steel2, C.steel3, C.night1]); p.rect(1, 1, 110, 4, C.steel1).rect(1, 1, 110, 1, C.steel0); for (let j = 0; j < 6; j++) for (let i = 0; i < 5; i++) { const [x, y] = [5 + i * 21, 8 + j * 16]; p.rect(x, y, 19, 14, C.night1).rect(x + 1, y + 1, 17, 12, C.steel2).rect(x + 1, y + 1, 17, 1, C.steel1).rect(x + 1, y + 12, 17, 1, C.steel3); p.rect(x + 5, y + 3, 9, 4, C.cream1).rect(x + 6, y + 5, 3 + Math.floor(r() * 4), 1, C.cream4).rect(x + 7, y + 9, 5, 2, C.gold2); if (r() < 0.3) p.rect(x + 1, y + 1, 17, 1, C.ink).rect(x + 2, y + 2, 15, 1, C.glass1); } }, 5)),
  // The one at the top on the left, and the ladder that you need for it.
  filing: still(() => px(52, 104, (p) => { slab(p, 1, 1, 26, 102, [C.steel2, C.steel3, C.night1]); p.rect(1, 1, 26, 4, C.steel1); for (let j = 0; j < 6; j++) { const y = 8 + j * 16; p.rect(4, y, 20, 14, C.night1).rect(5, y + 1, 18, 12, C.steel2).rect(5, y + 1, 18, 1, C.steel1).rect(9, y + 3, 9, 4, C.cream1).rect(10, y + 5, 5, 1, C.cream4).rect(11, y + 9, 5, 2, C.gold2); } p.rect(3, 8, 23, 3, C.ink).rect(5, 9, 19, 1, C.glass0).rect(3, 11, 23, 12, C.steel1).rect(3, 11, 23, 1, C.steel0).rect(3, 22, 23, 1, C.steel3).rect(8, 13, 11, 5, C.gold1).rect(9, 15, 7, 1, C.gold3).rect(12, 19, 5, 2, C.gold2); for (const x of [31, 44]) p.rect(x, 26, 3, 77, C.wood1).rect(x + 2, 26, 1, 77, C.wood3); for (let y = 34; y < 100; y += 11) p.rect(33, y, 12, 3, C.wood0).rect(33, y + 2, 12, 1, C.wood3); })),
  shutfiling: still(() => px(52, 104, (p) => { slab(p, 1, 1, 26, 102, [C.steel2, C.steel3, C.night1]); p.rect(1, 1, 26, 4, C.steel1); for (let j = 0; j < 6; j++) { const y = 8 + j * 16; p.rect(4, y, 20, 14, C.night1).rect(5, y + 1, 18, 12, C.steel2).rect(5, y + 1, 18, 1, C.steel1).rect(9, y + 3, 9, 4, C.cream1).rect(10, y + 5, 5, 1, C.cream4).rect(11, y + 9, 5, 2, C.gold2); } p.rect(9, 11, 9, 4, C.gold1).rect(10, 13, 5, 1, C.gold3); for (const x of [31, 44]) p.rect(x, 26, 3, 77, C.wood1).rect(x + 2, 26, 1, 77, C.wood3); for (let y = 34; y < 100; y += 11) p.rect(33, y, 12, 3, C.wood0).rect(33, y + 2, 12, 1, C.wood3); })),
  outfiling: still(() => px(52, 104, (p) => { slab(p, 1, 1, 26, 102, [C.steel2, C.steel3, C.night1]); p.rect(1, 1, 26, 4, C.steel1); for (let j = 1; j < 6; j++) { const y = 8 + j * 16; p.rect(4, y, 20, 14, C.night1).rect(5, y + 1, 18, 12, C.steel2).rect(5, y + 1, 18, 1, C.steel1).rect(9, y + 3, 9, 4, C.cream1).rect(10, y + 5, 5, 1, C.cream4).rect(11, y + 9, 5, 2, C.gold2); } p.rect(3, 8, 23, 12, C.ink).rect(2, 20, 25, 9, C.steel1).rect(2, 20, 25, 1, C.steel0).rect(2, 28, 25, 1, C.steel3).rect(12, 24, 5, 2, C.gold2).line(13, 19, 13, 11, C.grass1).line(13, 14, 9, 11, C.grass0).line(13, 15, 17, 12, C.grass2); for (const x of [31, 44]) p.rect(x, 26, 3, 77, C.wood1).rect(x + 2, 26, 1, 77, C.wood3); for (let y = 34; y < 100; y += 11) p.rect(33, y, 12, 3, C.wood0).rect(33, y + 2, 12, 1, C.wood3); })),
  desk: still(() => px(66, 46, (p) => { slab(p, 3, 16, 60, 28, WOOD.slice(1)); p.rect(1, 13, 64, 5, C.wood1).rect(1, 13, 64, 1, C.wood0); for (const x of [8, 40]) p.rect(x, 22, 18, 9, C.wood3).rect(x + 1, 23, 16, 7, C.wood2).rect(x + 7, 26, 4, 2, C.gold1); p.rect(20, 7, 26, 7, C.imp3).rect(21, 6, 12, 6, C.cream0).rect(33, 6, 12, 6, C.cream1).rect(33, 6, 1, 6, C.cream3); for (const y of [8, 10]) p.rect(23, y, 8, 1, C.cream4).rect(35, y, 7, 1, C.cream4); p.rect(52, 6, 6, 8, C.ink).rect(53, 8, 4, 5, C.blue2).line(56, 7, 61, 0, W); })),
  stair: still(() => px(74, 118, (p) => { p.rect(3, 2, 68, 114, C.night0); for (let k = 0; k < 11; k++) { const y = 107 - k * 9.6; const [x, w] = [8 + k * 1.6, 58 - k * 3.2]; p.rect(x, y, w, 9, C.wood3).rect(x, y, w, 3, k > 7 ? C.wood3 : k ? C.wood1 : C.wood0).rect(x, y + 3, w, 1, C.ink); if (k === 6) p.line(x + 20, y, x + 25, y + 8, C.ink).line(x + 21, y, x + 26, y + 8, C.ink); if (k && k < 8) for (let i = 0; i < 6; i++) p.rect(x + 3 + ((i * 17 + k * 7) % (w - 6)), y, 2, 1, C.cream3); } for (const x of [3, 66]) p.rect(x, 2, 5, 114, C.wood2).rect(x, 2, 1, 114, C.wood1); p.rect(3, 2, 68, 4, C.wood1).rect(3, 2, 68, 1, C.wood0); })),
  sledge: still(() => px(66, 34, (p) => { for (const y of [24, 29]) p.rect(8, y, 50, 3, C.wood2).rect(8, y, 50, 1, C.wood1); p.line(8, 26, 2, 16, C.wood2).line(9, 26, 3, 16, C.wood1); for (let x = 8; x < 58; x += 4) p.rect(x, 27, 3, 6, x % 8 ? C.gold2 : C.butter).rect(x, 32, 3, 1, C.gold3); for (let k = 0; k < 4; k++) p.rect(8 + k * 12, 13 + (k % 2), 11, 8, C.imp1).rect(8 + k * 12, 13 + (k % 2), 11, 2, C.coral).rect(8 + k * 12, 20 + (k % 2), 11, 1, C.imp3); for (const x of [14, 46]) p.rect(x, 20, 4, 6, C.wood3); })),
  wrapbell: still(() => px(74, 104, (p) => { for (const x of [4, 64]) slab(p, x, 14, 6, 89, WOOD.slice(1)); p.rect(1, 8, 72, 8, C.wood1).rect(1, 8, 72, 2, C.wood0).rect(1, 14, 72, 2, C.wood3); for (let k = 0; k < 7; k++) p.rect(1 + k * 11, 5 - (k % 2), 10, 4, W); const [cx, ty] = [36, 18]; for (let y = 0; y < 42; y++) { const w = Math.round(10 + (y / 41) ** 1.6 * 13 + Math.min(4, y)); for (let x = -w; x < w; x++) { const c = (Math.floor(y / 14) === 0 ? [C.blue1, C.blue2, C.blue3] : Math.floor(y / 14) === 1 ? [C.cream1, C.cream2, C.cream3] : [C.slime2, C.slime3, C.grass3]); p.set(cx + x, ty + y, y % 14 === 0 ? C.ink : x < -w * 0.35 ? c[0] : x > w * 0.45 ? c[2] : (x + y * 2) % 9 === 0 ? c[2] : c[1]); } } p.line(cx - 14, 24, cx + 18, 56, C.wood0).line(cx + 14, 24, cx - 20, 56, C.wood0).rect(cx - 3, 38, 7, 5, C.wood0); p.rect(56, 16, 2, 72, C.cream2).rect(57, 16, 1, 72, C.cream4).rect(54, 84, 6, 9, C.imp1); })),
  socks: still(() => px(44, 26, (p) => { p.line(1, 3, 42, 3, C.cream3); for (const x of [8, 25]) { p.rect(x, 4, 8, 13, C.cream1).rect(x, 4, 2, 13, C.cream0).rect(x, 15, 13, 7, C.cream1).rect(x, 21, 13, 1, C.cream3).rect(x, 6, 8, 2, C.imp1).rect(x, 10, 8, 1, C.imp1).rect(x + 3, 1, 2, 5, C.wood1); } p.rect(34, 16, 4, 4, C.blue1).rect(35, 17, 2, 2, C.blue0); })),
  mirrormark: still(() => px(34, 40, (p) => { p.ellipse(17, 20, 13, 16, '#b98a84').ellipse(17, 20, 11, 14, '#c79b92').rect(16, 0, 2, 3, C.steel1).rect(16, 2, 2, 1, C.steel3); }, 1, false)),
  stool: still(() => px(24, 24, (p) => { p.line(6, 8, 3, 22, C.wood3).line(18, 8, 21, 22, C.wood3).line(7, 8, 4, 22, C.wood2).line(17, 8, 20, 22, C.wood2).rect(5, 15, 14, 2, C.wood3).ellipse(12, 6, 10, 4, C.wood2).ellipse(12, 5, 10, 3.4, C.wood0).ellipse(12, 5, 7, 2, C.wood1); })),
  cups: still(() => px(40, 24, (p) => { p.rect(1, 16, 38, 4, C.wood1).rect(1, 16, 38, 1, C.wood0).rect(1, 20, 38, 1, C.wood3); for (const [x, a, b] of [[7, C.blue0, C.blue1], [24, C.cream2, C.cream3]] as const) p.rect(x, 7, 9, 9, a).rect(x + 6, 7, 3, 9, b).rect(x, 7, 9, 1, W).rect(x + 9, 9, 2, 4, b).rect(x + 3, 3, 2, 4, C.steel2); })),
  // --- Tarry ---
  // Somebody has been standing here for so long that he has been taken for part of the pier.
  post: still(() => px(44, 54, (p) => { p.ball(22, 32, 14, 24, [C.slime1, C.slime2, C.slime2, C.slime3, C.grass3]).rect(0, 50, 44, 4, null); p.ellipse(22, 10, 10, 4, W).ellipse(22, 9, 9, 3, C.cream0); for (const [y, l] of [[26, 0], [30, 1], [38, 0]]) { p.rect(8 - l, y, 29 + l * 2, 3, C.cream2).rect(8 - l, y, 29 + l * 2, 1, C.cream0); for (let x = 9; x < 37; x += 4) p.rect(x, y, 1, 3, C.cream4); } p.line(36, 32, 43, 48, C.cream2).line(37, 32, 43, 46, C.cream4).line(8, 40, 1, 50, C.cream2); p.ball(14, 45, 3, 2.4, [C.cream0, C.cream2, C.cream4]).rect(28, 43, 2, 7, C.grass2).rect(31, 45, 2, 5, C.grass3).rect(10, 20, 2, 4, C.grass2); })),
  outpost: still(() => px(48, 26, (p) => { p.ellipse(24, 14, 18, 8, '#c9936a').ellipse(24, 14, 16, 7, '#d8a67c'); for (let a = 0; a < 6.28; a += 0.16) if (Math.sin(a * 5) > -0.6) p.rect(24 + Math.cos(a) * 22, 13 + Math.sin(a) * 11, 2, 1, W); }, 1, false)),
  strawbox: still(() => px(62, 34, (p, r) => { slab(p, 4, 12, 54, 20, WOOD.slice(1)); p.rect(4, 12, 54, 2, C.wood0).rect(4, 22, 54, 1, C.wood3).rect(18, 16, 24, 8, C.cream0).rect(20, 18, 14, 1, C.imp1).rect(20, 21, 19, 1, C.lord3); for (let k = 0; k < 44; k++) { const x = 5 + r() * 50; p.line(x, 13, x + (r() - 0.5) * 9, 5 + r() * 6, k % 3 ? C.gold1 : C.gold2); } })),
  cake: still(() => px(74, 62, (p, r) => { for (const x of [10, 58]) slab(p, x, 40, 6, 21, WOOD.slice(1)); p.rect(2, 36, 70, 5, W).rect(2, 40, 70, 3, C.cream1); for (let x = 3; x < 72; x += 6) p.rect(x, 43, 3, 2, C.cream1); p.rect(14, 22, 46, 14, C.cream0).rect(14, 22, 8, 14, W).rect(52, 22, 8, 14, C.cream2).rect(14, 29, 46, 2, C.imp1).rect(22, 13, 30, 9, C.cream0).rect(22, 13, 5, 9, W).rect(46, 13, 6, 9, C.cream2); for (let x = 14; x < 60; x += 5) p.rect(x, 22, 3, 3 + (x % 2) * 2, C.pink); for (let x = 22; x < 52; x += 5) p.rect(x, 13, 3, 3, C.pink); for (let k = 0; k < 8; k++) { const x = 23 + k * 3.6; p.rect(x, 7, 2, 6, k % 2 ? C.blue0 : C.coral).rect(x, 4 + r(), 2, 3, C.gold0); } })),
  bunting: still(() => px(180, 40, (p) => { for (let x = 0; x < 180; x++) p.set(x, 4 + Math.sin((x / 60) * Math.PI) ** 2 * -4 + 8, C.cream2); for (let k = 0; k < 13; k++) { const x = 4 + k * 13.6; const y = 13 - Math.sin(((x + 5) / 60) * Math.PI) ** 2 * 4; const c = [C.imp1, C.gold1, C.blue1, C.slime1, C.pink][k % 5]; for (let j = 0; j < 11; j++) p.rect(x + j * 0.45, y + j, 10 - j * 0.9, 1, c); } })),
  orangetree: still(() => px(52, 82, (p, r) => { for (const x of [12, 36]) p.rect(x, 60, 3, 21, C.wood2); p.rect(9, 56, 33, 5, C.wood1).rect(9, 56, 33, 1, C.wood0); for (let j = 0; j < 15; j++) p.rect(16 + (j >> 3), 41 + j, 19 - (j >> 3) * 2, 1, j < 2 ? C.steel1 : C.steel2); p.rect(16, 45, 19, 1, C.steel3).rect(18, 41, 15, 2, C.dirt2).rect(24, 24, 3, 18, C.wood2); crown(p, r, 25, 17, 12, [C.slime1, C.slime2, C.slime3, C.grass3], 9); p.ball(33, 24, 4, 4, [C.butter, C.imp0, C.coral, C.imp2]); })),
  net: still(() => px(118, 40, (p) => { for (let x = 2; x < 116; x++) { const h = 14 + Math.sin(x / 11) * 5 + Math.sin(x / 4.3) * 2; for (let y = 38 - h; y < 38; y++) if ((x + Math.round(y)) % 6 === 0 || (x - Math.round(y) + 120) % 6 === 0) p.set(x, y, y < 32 - h * 0.4 ? C.cream1 : C.cream3); } for (let k = 0; k < 6; k++) p.ball(10 + k * 19, 26 - Math.sin((10 + k * 19) / 11) * 5, 3, 2.6, [C.wood0, C.wood1, C.wood2]); })),
  wrapclock: still(() => px(48, 108, (p) => { slab(p, 18, 40, 12, 66, WOOD.slice(1)); p.rect(12, 101, 24, 6, C.wood2).ball(24, 26, 19, 19, [C.wood1, C.wood2, C.wood3]).ball(24, 26, 15, 15, [W, C.cream0, C.cream1], 0.2).line(24, 26, 24, 15, C.ink).line(24, 26, 32, 29, C.ink); p.rect(5, 20, 39, 3, C.cream2).rect(5, 32, 39, 3, C.cream2).rect(22, 8, 4, 38, C.cream2).rect(20, 18, 8, 6, C.cream1); p.rect(8, 6, 32, 3, C.night0).rect(14, -3, 20, 10, C.night1).rect(14, 3, 20, 3, C.imp2); })),
  bottleship: still(() => px(66, 52, (p) => { for (const x of [8, 52]) slab(p, x, 34, 5, 17, WOOD.slice(1)); p.rect(2, 30, 62, 5, C.wood1).rect(2, 30, 62, 1, C.wood0); p.ball(28, 19, 22, 10, [C.glass0, C.glass1, C.glass2]).rect(48, 15, 9, 8, C.glass1).rect(57, 15, 4, 8, C.wood1).ball(27, 19, 19, 7.6, [C.deep2, C.deep1]).rect(16, 21, 24, 4, C.gold2).rect(18, 25, 20, 1, C.gold3); for (const x of [21, 29, 36]) p.rect(x, 13, 1, 8, C.gold3).rect(x - 3, 14, 7, 5, C.cream0); p.rect(14, 12, 12, 1, W); })),
  beans: still(() => px(56, 52, (p, r) => { slab(p, 3, 28, 50, 22, [C.blue0, C.blue1, C.blue2]); p.rect(3, 28, 50, 3, C.blue3).rect(5, 26, 46, 4, C.dirt2).rect(12, 34, 3, 12, C.wood2).rect(40, 34, 3, 12, C.wood2); for (const x of [11, 22, 33, 44]) { p.line(x, 27, x + 1, 4, C.wood1); for (let y = 5; y < 26; y += 4) p.ball(x + (y % 8 ? 3 : -3), y + r() * 2, 2.6, 2, [C.slime1, C.slime2, C.slime3]); } })),
  oldstep: still(() => px(84, 44, (p) => { slab(p, 4, 32, 76, 11, STONE); p.rect(2, 28, 80, 5, C.cream1).rect(2, 28, 80, 1, W); for (const x of [6, 74]) p.rect(x, 8, 4, 22, C.gold2).rect(x, 8, 1, 22, C.gold0).ball(x + 1.5, 6, 3, 3, [C.gold0, C.gold1, C.gold2]); p.rect(8, 13, 68, 2, C.gold2).rect(8, 13, 68, 1, C.gold0).rect(28, 10, 28, 12, C.gold1).rect(28, 10, 28, 1, C.gold0).rect(28, 21, 28, 1, C.gold3); for (let x = 32; x < 52; x += 3) p.rect(x, 14, 2, 4, C.wood3); })),
  dolls: still(() => px(64, 38, (p) => { p.ball(32, 30, 29, 19, [C.cream0, C.cream1, C.cream2, C.cream3]).rect(0, 37, 64, 1, null); for (let x = 8; x < 58; x += 9) p.line(x, 34, x + 5, 20, C.cream3); p.ball(8, 32, 4, 4, [C.skin0, C.skin1]).rect(4, 27, 8, 3, C.wood2).set(7, 32, C.ink).set(10, 32, C.ink).rect(52, 26, 8, 3, C.imp1).rect(55, 29, 2, 8, C.wood1).ball(48, 34, 4, 3.4, [C.blue0, C.blue1, C.blue2]); })),
  waiters: { frames: 2, draw: (f) => waiting([{ x: -4, top: [C.blue1, C.blue2, C.blue3], hair: C.wood2, hat: C.imp1, legs: C.wood3 }, { x: 22, top: [C.pink, C.rose, C.plum], hair: C.steel1, hat: C.butter, legs: C.lord2 }], f) },
  waiters2: { frames: 2, draw: (f) => waiting([{ x: 8, top: [C.slime1, C.slime2, C.slime3], hair: C.hair, hat: C.cream1, legs: C.blue3 }], f) },
  bareshelf: still(() => px(66, 20, (p) => { p.rect(1, 12, 64, 4, C.wood1).rect(1, 12, 64, 1, C.wood0).rect(1, 16, 64, 1, C.wood3).rect(8, 16, 3, 4, C.wood2).rect(54, 16, 3, 4, C.wood2).rect(24, 11, 16, 1, C.wood0).rect(4, 4, 5, 8, C.glass2).rect(4, 4, 1, 8, C.glass0).rect(56, 6, 6, 6, C.imp2).rect(56, 6, 6, 1, C.coral); })),
  chart: still(() => px(74, 52, (p) => { p.rect(2, 3, 70, 46, C.cream1).rect(2, 3, 70, 1, W).rect(2, 47, 70, 2, C.cream3).rect(5, 6, 64, 40, C.glass1); for (let y = 9; y < 44; y += 5) for (let x = 8; x < 66; x += 9) p.rect(x + (y % 2) * 4, y, 4, 1, C.glass2); p.ball(8, 27, 7, 13, [C.butter, C.sand1, C.sand2]).rect(2, 14, 3, 26, C.cream1); for (let k = 0; k < 15; k++) p.rect(15 + k * 2.9, 28 - Math.sin(k / 3) * 3, 2, 1, C.imp1); p.rect(60, 27, 2, 5, C.wood3).ball(61, 25, 3, 3, [C.lord1, C.lord3]); })),
  hooks: still(() => px(78, 18, (p) => { p.rect(1, 4, 76, 6, C.wood2).rect(1, 4, 76, 1, C.wood0).rect(1, 9, 76, 1, C.wood3); for (let x = 7; x < 76; x += 11) p.rect(x, 7, 2, 7, C.gold2).rect(x, 13, 5, 2, C.gold2).rect(x + 3, 11, 2, 3, C.gold1); })),
  jamjars: still(() => px(66, 28, (p) => { slab(p, 1, 20, 64, 7, WOOD.slice(1)); for (let k = 0; k < 7; k++) { const x = 2 + k * 9; p.rect(x, 8, 8, 13, C.glass2).rect(x, 8, 2, 13, C.glass0).rect(x + 6, 8, 2, 13, C.glass3).rect(x, 5, 8, 3, [C.imp1, C.gold1, C.slime2, C.lord1][k % 4]).rect(x + 3, 12, 3, 4, W); } })),
  // Things for the sky.
  bird: { frames: 2, draw: (f) => px(16, 12, (p) => { p.rect(5, 6, 7, 2, C.night0); if (f) p.line(8, 6, 3, 1, C.night0).line(9, 6, 13, 1, C.night0).line(8, 7, 3, 2, C.night0); else p.line(8, 7, 3, 10, C.night0).line(9, 7, 13, 10, C.night0); }, 1, false) },
  gull: { frames: 2, draw: (f) => px(26, 16, (p) => { p.ball(13, 9, 6, 3, [W, W, C.cream0]).rect(18, 7, 3, 3, W).rect(21, 8, 3, 1, C.imp0); if (f) p.line(12, 8, 4, 2, W).line(12, 9, 4, 3, C.steel1).line(14, 8, 9, 1, W); else p.line(12, 9, 4, 13, W).line(12, 10, 5, 14, C.steel1); }) },
  balloon: still(() => px(70, 104, (p) => { for (let y = -34; y <= 34; y++) for (let x = -31; x <= 31; x++) { const q = (x / 31) ** 2 + (y / (y > 0 ? 38 : 34)) ** 2; if (q > 1) continue; const s = Math.asin(Math.max(-1, Math.min(1, x / 31 / Math.sqrt(1 - (y / 40) ** 2)))); const c = Math.floor((s + 1.6) / 0.53) % 2; const d = x > 10 ? 2 : x < -12 ? 0 : 1; p.set(35 + x, 36 + y, (c ? [C.gold0, C.gold1, C.gold2] : [C.coral, C.imp1, C.imp2])[d]); } p.line(20, 66, 28, 86, C.wood3).line(50, 66, 42, 86, C.wood3); slab(p, 26, 86, 18, 13, WOOD); p.rect(26, 86, 18, 2, C.wood0); p.ball(35, 82, 4, 5, [C.skin0, C.skin0, C.skin1]).rect(31, 77, 9, 3, C.blue1); })),
  biplane: { frames: 2, draw: (f) => px(68, 40, (p) => { slab(p, 14, 17, 40, 10, [C.imp1, C.imp1, C.imp2]); p.rect(14, 24, 40, 3, C.imp3); for (let j = 0; j < 10; j++) p.rect(8 + j * 0.8, 9 + j, 10 - j * 0.6, 1, C.imp2); p.rect(22, 5, 30, 4, C.gold1).rect(22, 5, 30, 1, C.gold0).rect(20, 28, 30, 4, C.gold1).rect(20, 31, 30, 1, C.gold2); for (const x of [26, 46]) p.rect(x, 9, 1, 19, C.wood2); p.ball(34, 14, 4, 4, [C.skin0, C.skin1]).rect(30, 9, 9, 4, C.wood2).rect(35, 13, 4, 2, C.glass1); p.rect(54, 19, 3, 6, C.steel1); if (f) p.rect(57, 6, 2, 30, C.cream1); else p.rect(57, 18, 2, 8, C.cream2); p.ball(38, 36, 3, 3, [C.steel2, C.ink]); }) },
  airship: still(() => px(150, 72, (p) => { p.ball(75, 26, 68, 24, [C.royal0, C.royal1, C.royal2, C.royal3]); for (let k = 0; k < 6; k++) for (let y = 3; y < 50; y++) if (p.get(20 + k * 22, y)) p.set(20 + k * 22, y, C.gold2); p.rect(4, 14, 16, 5, C.blue1).rect(4, 34, 16, 5, C.blue2).rect(60, 19, 30, 13, C.gold1).rect(62, 21, 26, 9, C.blue2).ball(75, 25, 4, 3.5, GOLD); slab(p, 48, 54, 54, 13, WOOD); for (let x = 53; x < 98; x += 9) p.rect(x, 57, 5, 5, C.gold1); for (const x of [54, 95]) p.line(x, 46, x, 55, C.wood3); })),
  whale: still(() => px(96, 40, (p) => { p.ball(44, 26, 40, 18, [C.blue1, C.blue2, C.blue3, C.deep1]); p.rect(0, 30, 96, 10, null); for (let k = 0; k < 9; k++) p.line(12 + k * 5, 26 + (k % 2), 10 + k * 5, 29, C.blue0); p.rect(14, 20, 3, 3, W).rect(14, 21, 2, 2, C.ink); p.line(80, 22, 92, 8, C.blue2).line(81, 23, 93, 9, C.blue2).line(82, 24, 95, 16, C.blue2).line(82, 25, 95, 17, C.blue1); for (let j = 0; j < 9; j++) p.set(32 - j * 0.5, 8 - j, W).set(33 + j * 0.6, 8 - j, C.glass0).set(33, 8 - j, W); })),
} satisfies Record<string, Def>;
export type Scenery = keyof typeof SCENERY;
export const framesOf = (k: Scenery): number => (SCENERY[k] as Def).frames ?? 1;
export const drawScenery = (k: Scenery, frame = 0): Px => (SCENERY[k] as Def).draw(frame);

/** Moss Tuppence, who will sell you anything and was never here. */
export function drawPeddler(pose: 'idle' | 'talk' | 'blink'): Px {
  return px(40, 46, (p) => {
    for (let j = 0; j < 26; j++) { const q = 7 + j * 0.42; for (let i = -q; i <= q; i++) p.set(20 + i, 19 + j, i < -q * 0.4 ? C.slime2 : i > q * 0.4 ? C.grass3 : C.slime3); }
    p.ball(20, 14, 12, 11, [C.slime2, C.slime3, C.grass3]).ball(20, 16, 8.5, 7.5, [C.fur0, C.fur0, C.fur1, C.fur2]);
    p.ball(8, 6, 4, 4, [C.fur1, C.fur2]).ball(32, 6, 4, 4, [C.fur1, C.fur2]).rect(12, 13, 17, 5, C.night0);
    if (pose === 'blink') p.rect(14, 15, 3, 1, C.gold1).rect(24, 15, 3, 1, C.gold1); else p.rect(14, 14, 3, 3, C.gold0).rect(24, 14, 3, 3, C.gold0).rect(15, 15, 1, 2, C.ink).rect(25, 15, 1, 2, C.ink);
    p.rect(18, 18, 5, 3, C.ink); if (pose === 'talk') p.rect(17, 21, 7, 3, C.ink).rect(18, 23, 5, 1, C.imp1); else p.rect(17, 22, 7, 1, C.fur2);
    p.rect(9, 30, 22, 2, C.gold2); for (const [x, c] of [[11, C.imp1], [17, C.glass1], [23, C.gold1], [28, C.lord1]] as const) p.rect(x, 32, 3, 4, c);
    p.rect(33, 24, 6, 9, C.ink).rect(34, 25, 4, 7, C.gold1).rect(35, 21, 2, 4, C.steel2);
  });
}

// --- the floor --------------------------------------------------------------

export type Floor = 0 | 1 | 2 | 3 | 'hall' | 'kitchen';
export const FLOOR_W = 256;
export const FLOOR_H = 122;
/** Ground seen from slightly above: a road through the middle, country on both sides. Repeats sideways. */
export function drawFloor(kind: Floor): Px {
  const p = new Px(FLOOR_W, FLOOR_H);
  const r = makeRng(typeof kind === 'number' ? 40 + kind : kind === 'hall' ? 90 : 91);
  if (typeof kind === 'string') {
    const [a, b, line] = kind === 'hall' ? [C.royal3, C.royal4, C.night0] : [C.cream2, C.cream3, C.cream4];
    let y = 0; let h = 8; let row = 0;
    while (y < FLOOR_H) { for (let x = 0; x < FLOOR_W; x++) for (let j = 0; j < h; j++) p.set(x, y + j, j === 0 || (x + (row % 2) * 16) % 32 === 0 ? line : (Math.floor((x + (row % 2) * 16) / 32) + row) % 2 ? a : b); y += h; h += 3; row++; }
    if (kind === 'hall') for (let yy = 50; yy < 88; yy++) for (let x = 0; x < FLOOR_W; x++) p.set(x, yy, yy < 53 || yy > 84 ? (yy === 50 || yy === 87 ? C.gold3 : C.gold1) : (x + yy * 2) % 32 < 2 || (x - yy * 2 + 512) % 32 < 2 ? C.imp3 : bayer(x, yy) > 0.85 ? C.imp1 : C.imp2);
    return p;
  }
  const turf = [LEAF, [W, C.frost0, C.frost1, C.frost2], [C.sand0, C.sand1, C.sand2, C.sand3], [C.aur2, C.deep2, C.deep1, C.deep0]][kind];
  const road = [[C.dirt0, C.dirt1, C.dirt2, C.dirt3], [C.frost2, C.frost3, C.frost4, C.deep1], [C.wood1, C.wood2, C.wood3, C.storm0], [C.royal1, C.royal2, C.royal3, C.royal4]][kind];
  const wob = (x: number, o: number) => Math.sin((x / FLOOR_W) * 6.283 * 2 + o) * 3 + Math.sin((x / FLOOR_W) * 6.283 * 5 + o * 2) * 1.5;
  for (let x = 0; x < FLOOR_W; x++) {
    const [top, bottom] = [30 + (kind === 2 || kind === 3 ? 0 : wob(x, 1)), 96 + (kind === 2 || kind === 3 ? 0 : wob(x, 3))];
    for (let y = 0; y < FLOOR_H; y++) {
      const d = bayer(x, y);
      if (y >= top && y <= bottom) {
        const edge = Math.min(y - top, bottom - y);
        if (kind === 2) p.set(x, y, Math.round(y - 30) % 9 === 0 ? road[3] : (x + Math.floor((y - 30) / 9) * 61) % 85 === 0 ? road[3] : d > 0.8 ? road[0] : Math.floor((y - 30) / 9) % 2 ? road[1] : road[2]);
        else if (kind === 3) { const row = Math.floor((y - 30) / 11); const col = (x + (row % 2) * 16) % 32; p.set(x, y, (y - 30) % 11 === 0 || col === 0 ? road[3] : edge < 3 ? C.gold2 : col < 3 ? road[0] : (row * 5 + Math.floor((x + (row % 2) * 16) / 32) * 3) % 7 < 2 ? road[2] : d > 0.9 ? road[0] : road[1]); }
        else p.set(x, y, edge < 2 ? turf[3] : edge < 5 && d > 0.4 ? road[2] : d > 0.93 ? road[0] : (y > 60 ? d > 0.5 : d > 0.75) ? road[1] : kind ? road[0] : road[1]);
      } else p.set(x, y, y < 2 ? turf[0] : y < 14 ? (d > 0.55 ? turf[2] : turf[1]) : d > 0.86 ? turf[0] : y > 100 ? (d > 0.45 ? turf[3] : turf[2]) : d > 0.5 ? turf[1] : turf[2]);
    }
  }
  for (let k = 0; k < 70; k++) {
    const [x, y] = [Math.floor(r() * FLOOR_W), Math.floor(r() * FLOOR_H)];
    const onRoad = y > 34 && y < 92;
    if (kind === 0) onRoad ? p.rect(x, y, 3, 2, C.cream3).rect(x, y + 1, 3, 1, C.dirt3) : k % 3 ? p.rect(x, y - 2, 1, 4, C.grass0).rect(x + 2, y - 1, 1, 3, C.grass3) : p.rect(x, y, 2, 2, [C.pink, C.butter, W, C.lord0][k % 4]).rect(x, y + 2, 1, 2, C.grass3);
    else if (kind === 1) p.rect(x, y, onRoad ? 6 : 3, 1, onRoad ? C.glass0 : W);
    else if (kind === 2) onRoad ? p.set(x, y, C.steel2) : p.rect(x, y, 3, 1, k % 5 ? C.sand3 : C.pink);
    else if (!onRoad) p.rect(x, y, 1, 3, C.aur1);
  }
  return p;
}
/** The back wall of a room indoors. */
export const WALL_H = 152;
export function drawWall(kind: 'hall' | 'kitchen'): Px {
  const p = new Px(FLOOR_W, WALL_H);
  const [a, b, c] = kind === 'hall' ? [C.lord3, C.royal4, C.night0] : [C.cream3, C.cream4, C.night1];
  for (let y = 0; y < WALL_H; y++) for (let x = 0; x < FLOOR_W; x++) {
    const row = Math.floor(y / 14); const col = (x + (row % 2) * 16) % 32;
    p.set(x, y, y % 14 === 0 || col === 0 ? c : (y / WALL_H) * 0.9 > bayer(x, y) ? a : b);
  }
  p.rect(0, WALL_H - 9, FLOOR_W, 9, c).rect(0, WALL_H - 9, FLOOR_W, 2, kind === 'hall' ? C.gold3 : C.wood2);
  return p;
}

/** One foot up, then the other. Works on anybody whose feet are at the bottom of the picture. */
export function stepping(src: Px, foot: 0 | 1, rows = 7, lift = 2): Px {
  const out = new Px(src.w, src.h);
  const mid = src.w / 2;
  for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) {
    const low = y >= src.h - rows && (x < mid) === (foot === 0);
    const c = src.get(x, y);
    if (!low) { if (c && !out.get(x, y)) out.set(x, y, c); } else if (c) out.set(x, y - lift, c);
  }
  return out;
}
