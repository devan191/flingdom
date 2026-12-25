import type { Look } from '../levels/props';
import { makeRng } from '../sim/rng';
import { C } from './palette';
import { Px } from './px';

type Paint = (p: Px, w: number, h: number, v: number) => void;
const W = '#ffffff';
const WOOD = [C.wood0, C.wood1, C.wood2, C.wood3];
const STEEL = [C.steel0, C.steel1, C.steel2, C.steel3];
const GOLD = [C.gold0, C.gold1, C.gold2, C.gold3];
const MARBLE = [W, C.cream0, C.cream1, C.cream2];
const TINTS = [[C.imp0, C.imp1, C.imp2], [C.blue0, C.blue1, C.blue2], [C.slime1, C.slime2, C.slime3], [C.lord0, C.lord1, C.lord2]];
/** A slab lit from the upper left. */
const slab = (p: Px, x: number, y: number, w: number, h: number, [hi, mid, lo]: readonly string[]) =>
  p.rect(x, y, w, h, mid).rect(x, y, w, 1, hi).rect(x, y, 1, h, hi).rect(x, y + h - 1, w, 1, lo).rect(x + w - 1, y, 1, h, lo);
const box = (p: Px, w: number, h: number, ramp: readonly string[]) => slab(p, 0, 0, w, h, ramp);
const barrel = (p: Px, w: number, h: number, ramp: readonly string[], hoop: string) => {
  for (let y = 0; y < h; y++) {
    const half = w / 2 - Math.pow(Math.abs(y / (h - 1) - 0.5) * 2, 2) * 2;
    for (let x = Math.ceil(w / 2 - half); x < w / 2 + half; x++) p.set(x, y, x % 5 === 4 ? ramp[2] : x < w * 0.3 ? ramp[0] : x > w * 0.72 ? ramp[2] : ramp[1]);
  }
  p.rect(1, 4, w - 2, 2, hoop).rect(1, h - 6, w - 2, 2, hoop);
};
const jar = (p: Px, w: number, h: number, ramp: readonly string[], neck = 0.45) => {
  p.ball((w - 1) / 2, h * 0.58, w / 2 - 0.6, h * 0.4, ramp).rect(w * 0.3, h - 3, w * 0.4, 3, ramp[2]);
  p.rect(w * (0.5 - neck / 2), 1, w * neck, h * 0.3, ramp[1]).rect(w * (0.5 - neck / 2) - 1, 0, w * neck + 2, 2, ramp[0]);
};

const PAINT: Record<Look, Paint> = {
  crate: (p, w, h, v) => {
    box(p, w, h, WOOD);
    for (let y = 6; y < h - 4; y += 5) p.rect(1, y, w - 2, 1, C.wood2);
    for (let k = 0; k < 3; k++) p.line(3, h - 5 + k, w - 5, 3 + k, k === 1 ? C.wood0 : C.wood3);
    slab(p, 0, 0, w, 4, WOOD); slab(p, 0, h - 4, w, 4, WOOD); slab(p, 0, 0, 4, h, WOOD); slab(p, w - 4, 0, 4, h, WOOD);
    if (v % 3 === 0) p.rect(w / 2 - 3, h / 2 - 3, 7, 7, C.cream0).rect(w / 2 - 2, h / 2 - 1, 5, 1, C.imp1).rect(w / 2, h / 2 - 2, 1, 4, C.imp1);
  },
  barrel: (p, w, h, v) => { barrel(p, w, h, WOOD, C.steel3); if (v % 2) p.rect(w / 2 - 1, h / 2, 3, 3, C.gold2).rect(w / 2, h / 2 + 3, 1, 3, C.lord1); },
  sack: (p, w, h) => { p.ball(w / 2 - 0.5, h * 0.6, w / 2 - 0.5, h * 0.42, [C.sand0, C.sand1, C.sand2, C.sand3]).rect(w / 2 - 3, 0, 6, 4, C.sand1).rect(w / 2 - 4, 4, 8, 1, C.imp2).rect(w / 2 - 3, h / 2 + 1, 6, 1, C.sand3).rect(w / 2 - 3, h / 2 + 3, 4, 1, C.sand3); },
  bookshelf: (p, w, h, v) => {
    box(p, w, h, WOOD); p.rect(3, 3, w - 6, h - 5, C.wood3);
    const c = [C.imp1, C.blue1, C.gold1, C.slime2, C.lord1, C.cream1, C.glass2];
    for (let row = 0; row < 3; row++) {
      const y = 3 + row * 10;
      for (let x = 4, i = v + row * 3; x < w - 5; i++) { const bw = 2 + (i % 3 === 0 ? 1 : 0); const bh = 7 - (i * 5) % 3; p.rect(x, y + 8 - bh, bw, bh, c[(i * 3 + row) % 7]).rect(x, y + 9 - bh, bw, 1, C.cream0); x += bw + (i % 5 === 4 ? 2 : 0); }
      p.rect(3, y + 8, w - 6, 2, C.wood1);
    }
  },
  desk: (p, w, h) => { slab(p, 0, 5, w, 4, WOOD); slab(p, 1, 9, 12, h - 9, WOOD); slab(p, w - 5, 9, 4, h - 9, WOOD); for (const y of [11, 15]) p.rect(3, y, 8, 3, C.wood2).rect(6, y + 1, 2, 1, C.gold1); p.rect(15, 3, 9, 2, C.cream0).rect(16, 1, 9, 2, C.cream1).rect(28, 1, 4, 4, C.ink).line(30, 0, 33, 0, C.blue0); },
  cabinet: (p, w, h) => { box(p, w, h, STEEL.slice(1)); for (let i = 0; i < 3; i++) { const y = 2 + i * 10; slab(p, 2, y, w - 4, 9, STEEL.slice(1)); p.rect(w / 2 - 3, y + 2, 6, 2, C.cream0).rect(w / 2 - 2, y + 6, 4, 1, C.ink); } p.rect(3, 1, 9, 2, C.cream0); },
  papers: (p, w, h) => { for (let y = 0; y < h; y++) { const off = (y * 7) % 3; p.rect(off, y, w - 2, 1, y % 3 === 0 ? C.cream2 : y % 3 === 1 ? C.cream0 : C.cream1); } p.rect(w - 5, 3, 3, 2, C.imp1).rect(w - 4, 9, 3, 2, C.blue1).rect(w - 5, 15, 3, 2, C.gold1).rect(4, 0, 8, 1, W); },
  safe: (p, w, h) => { box(p, w, h, STEEL.slice(1)); slab(p, 3, 3, w - 6, h - 6, STEEL.slice(1)); p.ball(w / 2, h / 2, 5, 5, GOLD).ellipse(w / 2, h / 2, 2, 2, C.steel3).rect(w - 8, h / 2 - 3, 2, 7, C.gold1).rect(1, 6, 2, 4, C.gold2).rect(1, h - 10, 2, 4, C.gold2); },
  bed: (p, w, h, v) => { const [a, b, c] = TINTS[v % 4]; slab(p, 0, 0, 4, h, WOOD); slab(p, w - 4, 6, 4, h - 6, WOOD); p.rect(4, 12, w - 8, 5, C.wood2).rect(4, 9, w - 8, 4, C.cream0).rect(14, 7, w - 18, 7, b).rect(14, 7, w - 18, 1, a).rect(14, 13, w - 18, 1, c).ball(9, 8, 5, 3, [W, C.cream0, C.cream1]); for (let x = 17; x < w - 6; x += 6) p.rect(x, 9, 2, 2, C.gold1); },
  wardrobe: (p, w, h) => { box(p, w, h, WOOD); p.rect(0, 0, w, 3, C.wood0).rect(1, 3, w - 2, 1, C.wood3); for (const x of [3, w / 2 + 1]) { slab(p, x, 6, w / 2 - 4, h - 11, WOOD); p.rect(x + 2, 9, w / 2 - 8, 8, C.wood2); } p.rect(w / 2 - 3, 18, 2, 2, C.gold1).rect(w / 2 + 2, 18, 2, 2, C.gold1).rect(w / 2 - 6, h - 9, 3, 5, C.imp1); },
  clock: (p, w, h) => { box(p, w, h, WOOD); p.rect(2, 0, w - 4, 1, C.gold1).ellipse(w / 2 - 0.5, 8, 5.4, 5.4, C.gold2).ellipse(w / 2 - 0.5, 8, 4.4, 4.4, C.cream0).line(w / 2 - 0.5, 8, w / 2 - 0.5, 5, C.ink).line(w / 2 - 0.5, 8, w / 2 + 2, 9, C.ink); p.rect(4, 16, w - 8, h - 20, C.wood3).rect(w / 2, 16, 1, 9, C.gold1).ball(w / 2 + 0.5, 26, 2, 2, GOLD); },
  armour: (p, w, h) => { p.ball(w / 2 - 0.5, 6, 5, 6, STEEL).rect(4, 6, w - 8, 2, C.ink).rect(w / 2 - 1, 0, 2, 4, C.imp1).rect(w / 2 + 1, 1, 4, 2, C.imp2); p.ball(w / 2 - 0.5, 17, 6, 6.5, STEEL).ball(2.5, 14, 2.6, 3, STEEL).ball(w - 3.5, 14, 2.6, 3, STEEL).rect(1, 17, 3, 7, C.steel2).rect(w - 4, 17, 3, 7, C.steel3); p.rect(4, 23, 4, 8, C.steel1).rect(w - 8, 23, 4, 8, C.steel2).rect(2, h - 3, w - 4, 3, C.wood2).rect(2, h - 3, w - 4, 1, C.wood0); },
  rack: (p, w, h) => { slab(p, 0, 7, w, 3, WOOD); slab(p, 0, h - 5, w, 5, WOOD); slab(p, 1, 3, 3, h - 5, WOOD); slab(p, w - 4, 3, 3, h - 5, WOOD); p.rect(8, 0, 2, h - 5, C.wood1).art(5, 0, ['..s....', '.sss...', 'sssss..'], { s: C.steel1 }); p.rect(14, 2, 3, h - 8, C.steel1).rect(16, 2, 1, h - 8, C.steel3).rect(12, h - 10, 7, 2, C.gold1); p.rect(23, 0, 2, h - 5, C.wood1).ball(24, 3, 4, 4, STEEL); p.rect(4, 10, w - 8, 1, C.wood3); },
  anvil: (p, w, h) => { p.rect(3, 0, w - 3, 6, C.steel2).rect(3, 0, w - 3, 1, C.steel0).rect(0, 1, 4, 3, C.steel2).rect(8, 6, w - 15, 6, C.steel3).rect(4, 12, w - 7, h - 12, C.steel2).rect(4, 12, w - 7, 1, C.steel1).rect(4, h - 2, w - 7, 2, C.steel3); },
  stove: (p, w, h) => { box(p, w, h, [C.steel2, C.steel3, C.night0]); p.rect(0, 0, w, 3, C.steel1).rect(5, 9, w - 10, 11, C.ink); for (let i = 0; i < 4; i++) p.rect(7 + i * 4, 14 - (i % 2) * 2, 3, 5 + (i % 2) * 2, i % 2 ? C.gold1 : C.imp0); p.rect(5, 23, w - 10, 2, C.steel1); for (const x of [5, 11, 17]) p.rect(x, 5, 2, 2, C.gold1); p.rect(2, h - 2, 4, 2, C.steel2).rect(w - 6, h - 2, 4, 2, C.steel2); },
  cauldron: (p, w, h) => { p.ball(w / 2 - 0.5, h * 0.55, w / 2 - 1, h * 0.44, [C.wood0, C.wood1, C.wood2, C.wood3]).rect(1, 4, w - 2, 3, C.wood0).rect(3, 2, w - 6, 3, C.slime1).rect(6, 0, 4, 3, C.slime0).rect(15, 1, 3, 2, C.slime0).rect(4, h - 2, 3, 2, C.wood3).rect(w - 7, h - 2, 3, 2, C.wood3); },
  table: (p, w, h, v) => { slab(p, 0, 7, w, 4, WOOD); slab(p, 3, 11, 4, h - 11, WOOD); slab(p, w - 7, 11, 4, h - 11, WOOD); p.rect(4, 7, w - 8, 1, C.cream0).rect(6, 8, w - 12, 2, v % 2 ? C.imp1 : C.blue1); p.ball(11, 5, 4, 2.5, [C.wood0, C.wood1, C.wood2]).rect(19, 3, 3, 4, C.gold1).rect(18, 2, 5, 1, C.gold0).ball(29, 4, 3, 3, [C.slime0, C.imp0, C.imp1]); },
  wheel: (p, w, h) => { p.rect(0, 2, w, h - 2, C.gold1).rect(0, 2, w, 2, C.gold0).rect(0, h - 3, w, 3, C.gold2).rect(1, 0, w - 2, 3, C.gold0); for (const [x, y, r] of [[5, 8, 2], [12, 6, 1.4], [18, 10, 2.4], [9, 12, 1.4]]) p.ellipse(x, y, r, r, C.gold2); p.rect(w - 9, 2, 8, h - 3, C.sand1).rect(w - 9, 2, 1, h - 3, C.gold3); },
  gateau: (p, w, h) => { for (const [i, y] of [[0, h - 10], [1, h - 18], [2, h - 25]]) { const x = i * 4; p.rect(x, y, w - x * 2, 10 - (i === 2 ? 1 : 0), C.pink).rect(x, y, w - x * 2, 3, W).rect(x, y + 6, w - x * 2, 1, C.imp1); for (let k = x + 1; k < w - x - 1; k += 4) p.rect(k, y + 3, 2, 2, W); } p.ball(w / 2 - 0.5, 1.5, 2, 2, [C.coral, C.imp1, C.imp2]); },
  vase: (p, w, h, v) => { const t = TINTS[v % 4]; jar(p, w, h, [W, C.cream0, C.cream1, C.cream2]); p.rect(2, h * 0.5, w - 4, 1, t[1]).rect(1, h * 0.7, w - 2, 1, t[1]); for (let x = 2; x < w - 2; x += 3) p.set(x, h * 0.6, t[2]).set(x + 1, h * 0.6 - 1, t[1]); },
  statue: (p, w, h, v) => { slab(p, 1, h - 7, w - 2, 7, MARBLE.slice(1)); p.ball(w / 2 - 0.5, 5, 4, 4.6, MARBLE).ball(w / 2 - 0.5, 16, 5.5, 6, MARBLE).rect(w / 2 - 4, 18, 8, 10, C.cream1).rect(w / 2 - 4, 18, 2, 10, W).rect(w / 2, 20, 1, 8, C.cream3); if (v % 2) p.line(w / 2 + 3, 12, w - 2, 4, C.cream1).line(w / 2 + 3, 13, w - 2, 5, C.cream2).rect(w - 3, 1, 2, 3, C.cream0); else p.rect(1, 12, 4, 3, C.cream1).rect(w - 5, 12, 4, 6, C.cream2); p.rect(w / 2 - 3, 5, 2, 1, C.cream3).rect(w / 2 + 1, 5, 2, 1, C.cream3).rect(5, h - 4, w - 10, 1, C.cream3); },
  bust: (p, w, h) => { slab(p, 2, h - 8, w - 4, 8, [C.lord1, C.lord2, C.lord3]); p.ball(w / 2 - 0.5, 13, w / 2 - 1, 4.5, MARBLE).ball(w / 2 - 0.5, 6, 4.5, 6, MARBLE).rect(w / 2 - 3, 6, 2, 1, C.cream3).rect(w / 2 + 1, 6, 2, 1, C.cream3).rect(w / 2 - 3, 9, 6, 2, C.cream2); },
  throne: (p, w, h) => { box(p, w, h, GOLD); p.rect(4, 5, w - 8, 15, C.imp2).rect(5, 6, w - 10, 13, C.imp1); for (const [x, y] of [[8, 9], [14, 9], [11, 14]]) p.rect(x, y, 2, 2, C.gold1); slab(p, 0, 18, 5, h - 18, GOLD); slab(p, w - 5, 18, 5, h - 18, GOLD); p.rect(5, 20, w - 10, 4, C.imp0).rect(5, 24, w - 10, h - 24, C.gold3).rect(w / 2 - 2, 0, 4, 4, C.glass1); },
  piano: (p, w, h) => { box(p, w, h, [C.steel3, C.night1, C.ink]); p.rect(3, 3, w - 6, 8, C.night0).rect(w / 2 - 6, 4, 12, 6, C.cream0); for (let i = 0; i < 4; i++) p.rect(w / 2 - 5, 5 + i, 10, 1, i % 2 ? C.cream0 : C.cream3); p.rect(0, 13, w, 5, C.night1).rect(2, 14, w - 4, 3, W); for (let x = 3; x < w - 3; x += 3) p.rect(x, 14, 1, 2, C.ink); p.rect(2, 18, 4, h - 18, C.night1).rect(w - 6, 18, 4, h - 18, C.night1).rect(w / 2 - 2, h - 3, 4, 2, C.gold1); },
  harp: (p, w, h) => { p.rect(0, 2, 4, h - 4, C.gold2).rect(0, 2, 1, h - 4, C.gold0); for (let i = 0; i < w - 3; i++) p.rect(2 + i, 2 + Math.round(Math.sin(i / 4) * 2), 1, 4, C.gold1); p.line(w - 2, 5, 5, h - 3, C.gold3).line(w - 3, 5, 4, h - 3, C.gold1).line(w - 4, 5, 3, h - 3, C.gold1); for (let x = 6; x < w - 4; x += 3) p.line(x, 6, x, h - 4 - (x - 3) * 1.25, C.cream0); p.rect(0, h - 3, w - 6, 3, C.gold3); },
  globe: (p, w, h) => { p.ball(w / 2 - 0.5, 9.5, 8.5, 8.5, [C.glass0, C.glass1, C.glass2, C.glass3]).ellipse(7, 8, 3, 3, C.slime2).ellipse(13, 12, 3, 2, C.slime2).rect(12, 5, 3, 2, C.slime1); for (let a = -0.4; a < 2.2; a += 0.04) p.set(w / 2 + Math.cos(a) * 9.4, 9.5 + Math.sin(a) * 9.4, C.gold1); p.rect(w / 2 - 1, 18, 3, 4, C.gold2).rect(3, h - 4, w - 6, 4, C.wood2).rect(3, h - 4, w - 6, 1, C.wood0); },
  telescope: (p, w, h) => { for (let k = 0; k < 6; k++) p.line(2, 12 + k, w - 4, 1 + k, k === 0 ? C.gold0 : k > 3 ? C.gold3 : C.gold1); for (let k = 0; k < 8; k++) p.line(w - 6, k, w - 2, k - 1, C.gold2); p.rect(8, 11, 2, 6, C.gold3).line(13, 11, 6, h - 1, C.wood2).line(14, 11, 21, h - 1, C.wood1).line(13, 11, 14, h - 1, C.wood1).line(14, 11, 7, h - 1, C.wood1).line(13, 11, 20, h - 1, C.wood2).line(14, 11, 15, h - 1, C.wood2); },
  plant: (p, w, h, v) => { p.rect(4, h - 11, w - 8, 11, C.wood1).rect(4, h - 11, 2, 11, C.wood0).rect(w - 6, h - 11, 2, 11, C.wood2).rect(3, h - 12, w - 6, 3, C.wood0); for (let i = 0; i < 9; i++) { const a = -2.9 + i * 0.33; const l = 9 + (i % 3) * 3; for (let k = 0; k < l; k++) p.rect(w / 2 + Math.cos(a) * k * 0.72, h - 12 + Math.sin(a) * k * 1.25 + (k * k) / 40, 2, 2, i % 2 ? C.slime2 : k > l - 4 ? C.slime1 : C.slime3); } if (v % 2) for (const [x, y] of [[5, 6], [13, 4], [9, 9]]) p.rect(x, y, 3, 3, C.pink).set(x + 1, y + 1, C.gold1); },
  gnome: (p, w) => { for (let y = 0; y < 9; y++) p.rect(w / 2 - 0.5 - y * 0.5, y, y + 1, 1, y < 2 ? C.imp0 : C.imp1); p.rect(3, 9, w - 6, 4, C.skin0).rect(4, 10, 1, 1, C.ink).rect(8, 10, 1, 1, C.ink).rect(6, 11, 2, 1, C.coral).rect(3, 13, w - 6, 4, W).rect(4, 17, w - 8, 2, C.cream1); p.rect(1, 14, 3, 5, C.blue1).rect(w - 4, 14, 3, 5, C.blue2).rect(3, 19, 4, 3, C.wood3).rect(8, 19, 4, 3, C.wood3); },
  gourd: (p, w, h, v) => { for (const [x, r] of [[5, 5], [w - 6, 5], [w / 2 - 0.5, 6.5]]) p.ball(x, h * 0.58, r, h * 0.42, [C.wood0, C.imp0, C.wood1, C.wood2]); p.rect(w / 2 - 1, 0, 3, 4, C.slime3).rect(w / 2 + 1, 0, 3, 1, C.slime2); if (v % 2 === 0) p.art(w / 2 - 5, 6, ['.k.....k..', 'kkk...kkk.', '..........', 'k.kk.kk.k.', '.kkkkkkk..'], { k: C.ink }); },
  haybale: (p, w, h) => { box(p, w, h, [C.gold0, C.gold1, C.gold2]); const r = makeRng(7 + w); for (let i = 0; i < 90; i++) p.rect(r() * (w - 3), 1 + r() * (h - 3), 2 + r() * 4, 1, [C.gold2, C.sand2, C.gold0, C.sand3][i % 4]); for (const x of [7, w - 9]) p.rect(x, 0, 2, h, C.wood3); },
  coffin: (p, w, h) => { for (let y = 0; y < h; y++) { const half = y < 10 ? 5 + y * 0.35 : 8.5 - (y - 10) * 0.14; p.rect(w / 2 - half, y, half * 2, 1, y % 9 === 8 ? C.wood3 : C.wood2).rect(w / 2 - half, y, 1, 1, C.wood0); } p.rect(w / 2 - 1, 7, 2, 11, C.gold1).rect(w / 2 - 3, 10, 6, 2, C.gold1); },
  urn: (p, w, h) => { jar(p, w, h, [C.steel1, C.royal1, C.royal2, C.royal3], 0.5); p.rect(2, h * 0.55, w - 4, 1, C.gold1).rect(5, 0, 4, 1, C.gold1); },
  tomb: (p, w, h) => { for (let y = 0; y < h; y++) { const half = y < 9 ? Math.sqrt(Math.max(0, 81 - (9 - y) * (9 - y))) + 1 : 10; p.rect(w / 2 - half, y, half * 2, 1, C.cream3).rect(w / 2 - half, y, 2, 1, C.cream2).rect(w / 2 + half - 2, y, 2, 1, C.cream4); } p.rect(0, h - 4, w, 4, C.cream4).art(6, 7, ['kk..k.kk.', 'k.k.k.k.k', 'kk..k.kk.', 'k.k.k.k..', 'k.k.k.k..'], { k: C.ink }).rect(6, 15, 12, 1, C.cream4).rect(6, 18, 9, 1, C.cream4).rect(2, h - 5, 3, 2, C.grass1); },
  tub: (p, w) => { p.rect(1, 5, w - 2, 11, C.cream0).rect(1, 5, w - 2, 1, W).rect(3, 14, w - 6, 3, C.cream2).rect(0, 4, w, 2, W); for (let x = 5; x < w - 6; x += 5) p.ball(x, 3 + (x % 2), 3, 2.6, [W, C.glass0, C.glass1]); p.rect(4, 17, 4, 3, C.gold2).rect(w - 8, 17, 4, 3, C.gold2).rect(w - 4, 0, 2, 5, C.gold1).rect(w - 7, 0, 4, 1, C.gold1).art(14, 0, ['.yy.', 'yyyo', 'yyy.'], { y: C.gold1, o: C.imp0 }); },
  loo: (p, w, h) => { p.rect(w - 7, 0, 7, 12, C.cream0).rect(w - 7, 0, 7, 2, W).rect(w - 5, 4, 3, 1, C.gold1); p.ball(w / 2 - 1, 13, w / 2 - 1, 6, [W, C.cream0, C.cream1, C.cream2]).rect(0, 9, w - 4, 3, C.wood1).rect(4, 17, 8, 5, C.cream1).rect(2, h - 2, 12, 2, C.cream2); },
  outhouse: (p, w, h) => { for (let y = 0; y < 7; y++) p.rect(w / 2 - 6 - y, y, 12 + y * 2, 1, y % 2 ? C.imp2 : C.imp1); p.rect(1, 7, w - 2, h - 7, C.wood1); for (let x = 1; x < w; x += 5) p.rect(x, 7, 1, h - 7, C.wood2); slab(p, 6, 10, w - 12, h - 10, WOOD); p.art(9, 13, ['..mm.', '.mm..', '.mm..', '..mm.'], { m: C.ink }).rect(w - 9, 22, 2, 2, C.gold1); },
  snowman: (p, w, h) => { p.ball(w / 2 - 0.5, h - 9, 9, 8.5, [W, W, C.frost1, C.frost2]).ball(w / 2 - 0.5, 11, 6.5, 6, [W, W, C.frost1, C.frost2]).rect(5, 1, 10, 6, C.ink).rect(3, 6, 14, 2, C.ink).rect(5, 5, 10, 1, C.imp1); p.set(7, 10, C.ink).set(12, 10, C.ink).rect(3, 12, 7, 2, C.imp0).rect(4, 16, 12, 2, C.imp1).rect(13, 17, 3, 5, C.imp2); for (const y of [21, 25]) p.rect(9, y, 2, 2, C.ink); },
  swan: (p, w, h) => { const ice = [W, C.frost0, C.glass1, C.frost2]; p.ball(15, h - 9, 10, 7, ice).rect(3, h - 3, w - 5, 3, C.frost2).ball(20, h - 13, 5, 5, ice); for (let i = 0; i < 16; i++) p.rect(5 + Math.sin(i / 4) * 3, 4 + i, 4, 1, i % 3 ? C.frost0 : W); p.ball(6, 4, 3.4, 3, ice).rect(1, 4, 3, 2, C.gold1).set(6, 3, C.ink); },
  mortar: (p, w, h) => { for (let k = 0; k < 9; k++) p.line(2 + k * 0.6, 8 - k * 0.8 + k, 20, 16 - 9 + k, k < 2 ? C.steel1 : k > 6 ? C.steel3 : C.steel2); p.ellipse(5, 8, 3.4, 4.6, C.steel1).ellipse(5, 8, 2, 3.2, C.ink); slab(p, 8, h - 6, w - 9, 6, WOOD); p.ball(16, h - 5, 5, 5, WOOD).ellipse(16, h - 5, 1.4, 1.4, C.gold1); },
  crabpot: (p, w, h) => { p.rect(0, 4, w, h - 4, C.wood3); for (let y = 4; y < h; y++) for (let x = 0; x < w; x++) if ((x + y) % 5 === 0 || (x - y + 40) % 5 === 0) p.set(x, y, C.grass0); p.rect(0, h - 3, w, 3, C.wood1).rect(4, 0, w - 8, 4, C.wood1).ball(w / 2, 11, 5, 3, [C.imp0, C.imp1, C.imp2]).set(w / 2 - 2, 9, W).set(w / 2 + 2, 9, W).rect(w / 2 - 7, 8, 3, 2, C.imp1).rect(w / 2 + 4, 8, 3, 2, C.imp1); },
  fishbowl: (p, w, h) => { p.ball(w / 2 - 0.5, h * 0.55, w / 2 - 0.8, h * 0.44, [C.glass0, C.glass1, C.glass1, C.glass2]).rect(4, 0, w - 8, 2, C.glass0).rect(4, h - 3, w - 8, 2, C.gold1).art(5, 8, ['o.ooo.', 'oooooo', 'o.ooo.'], { o: C.imp0 }).set(10, 8, C.ink); },
  potion: (p, w, h, v) => { const [a, b, c] = TINTS[(v + 3) % 4]; p.ball(w / 2 - 0.5, h - 7, w / 2 - 0.6, 6.5, [a, b, b, c]).rect(4, 3, 6, 6, C.glass1).rect(4, 0, 6, 3, C.wood1).rect(3, h - 11, 2, 3, W).set(8, h - 5, W).set(9, h - 9, a); },
  alembic: (p, w, h) => { p.ball(8, h - 8, 7.4, 7.4, [C.glass0, C.lord0, C.lord1, C.lord2]).rect(6, 2, 5, 8, C.glass1).line(10, 3, w - 3, 9, C.glass0).line(10, 4, w - 3, 10, C.glass2).ball(w - 4, h - 5, 3.4, 4, [C.glass0, C.slime0, C.slime1]).rect(w - 5, 9, 3, 6, C.glass1).rect(4, 0, 9, 2, C.wood1).rect(4, h - 12, 2, 4, W); },
  oil: (p, w, h) => { barrel(p, w, h, [C.storm2, C.storm1, C.storm0], C.gold2); p.art(w / 2 - 3, h / 2 - 4, ['..o...', '.oo...', '.oyo..', 'ooyyo.', '.oyy..'], { o: C.imp0, y: C.gold1 }); },
  chill: (p, w, h) => { barrel(p, w, h, [W, C.frost1, C.frost2], C.frost4); p.art(w / 2 - 3, h / 2 - 3, ['b..b..b', '.b.b.b.', '..bbb..', 'bbbbbbb', '..bbb..', '.b.b.b.', 'b..b..b'], { b: C.blue1 }); },
  coal: (p, w, h) => { for (let i = 0; i < 9; i++) p.ball(3 + ((i * 7) % (w - 6)), h - 3 - (i % 3) * 4, 4, 3.6, [C.steel2, C.steel3, C.night0, C.ink]); p.rect(5, h - 5, 2, 1, C.imp0).rect(15, h - 8, 2, 1, C.imp0); },
  chandelier: (p, w) => { p.rect(w / 2 - 1, 0, 2, 8, C.gold2).rect(1, 9, w - 2, 3, C.gold1).rect(1, 9, w - 2, 1, C.gold0).ball(w / 2 - 0.5, 12, 4, 3.4, GOLD); for (const x of [1, 9, w - 11, w - 3]) p.rect(x, 4, 2, 5, C.cream0).rect(x, 2, 2, 2, C.imp0); for (const x of [5, 13, w - 14, w - 6]) p.rect(x, 12, 1, 3, C.glass0); },
  bell: (p, w, h) => { for (let y = 2; y < h - 4; y++) { const half = 3 + Math.pow(y / (h - 5), 1.7) * (w / 2 - 3.5); p.rect(w / 2 - half, y, half * 2, 1, C.gold2).rect(w / 2 - half + 1, y, half * 0.6, 1, C.gold1).set(w / 2 - half + 2, y, C.gold0); } p.rect(0, h - 5, w, 2, C.gold1).rect(w / 2 - 2, 0, 4, 2, C.gold3).ball(w / 2 - 0.5, h - 2, 2, 2, STEEL); },
  cage: (p, w, h) => { p.rect(1, 6, w - 2, h - 9, C.night0).ball(w / 2, h - 9, 4, 5, [C.slime0, C.gold1, C.gold2]).set(w / 2 - 2, h - 11, C.ink).rect(w / 2 - 5, h - 10, 2, 1, C.imp0); for (let x = 1; x < w; x += 4) p.rect(x, 5, 1, h - 8, C.steel1); for (let y = 0; y < 5; y++) p.rect(w / 2 - 2 - y * 1.7, y, 4 + y * 3.4, 1, C.steel2); p.rect(0, h - 4, w, 4, C.steel2).rect(0, h - 4, w, 1, C.steel0); },
  lantern: (p, w, h) => { p.rect(3, 0, w - 6, 3, C.steel3).rect(0, 3, w, 2, C.steel2).rect(1, 5, w - 2, h - 8, C.gold0).rect(3, 7, w - 6, h - 11, C.gold1).rect(w / 2 - 1, 8, 2, 4, W).rect(0, h - 3, w, 3, C.steel3); },
};

export function drawProp(look: string, w: number, h: number, variant: number): Px {
  const p = new Px(w, h);
  PAINT[look as Look](p, w, h, variant);
  return p;
}
