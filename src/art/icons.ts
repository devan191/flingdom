import type { Rarity } from '../sim/defs';
import type { NodeKind } from '../run/types';
import { C } from './palette';
import { Px } from './px';

const W = '#ffffff';
const GOLD = [C.gold0, C.gold1, C.gold1, C.gold2, C.gold3];
const STEEL = [C.steel0, C.steel1, C.steel2, C.steel3];
const RED = [C.imp0, C.imp1, C.imp1, C.imp2, C.imp3];
const VIOLET = [C.lord0, C.lord1, C.lord2, C.lord3];

const flame = (p: Px, x: number, y: number, h: number, a: string = C.gold0, b: string = C.gold1, c: string = C.imp1) => {
  for (let j = 0; j < h; j++) {
    const half = Math.sin((j / h) * 2.7) * h * 0.3;
    p.rect(x - half, y - h + j, half * 2 + 1, 1, c);
    if (j > h * 0.3) p.rect(x - half * 0.6, y - h + j, half * 1.2 + 1, 1, b);
    if (j > h * 0.6) p.rect(x - half * 0.3, y - h + j, half * 0.6 + 1, 1, a);
  }
  return p;
};
const zig = (p: Px, x: number, y: number, s = 1, c: string = C.gold1) => {
  for (let i = 0; i < 5 * s; i++) p.rect(x + 4 * s - i * 0.8, y + i, 3 * s, 1, c);
  p.rect(x, y + 5 * s, 7 * s, s, c);
  for (let i = 0; i < 6 * s; i++) p.rect(x + 4 * s - i * 0.7, y + 5 * s + i, Math.max(1, 3 * s - i * 0.45), 1, c);
  return p;
};
const thick = (p: Px, x0: number, y0: number, x1: number, y1: number, t: number, hi: string, mid: string) => {
  for (let k = 0; k < t; k++) p.line(x0 + (Math.abs(y1 - y0) > Math.abs(x1 - x0) ? k : 0), y0 + (Math.abs(y1 - y0) > Math.abs(x1 - x0) ? 0 : k), x1 + (Math.abs(y1 - y0) > Math.abs(x1 - x0) ? k : 0), y1 + (Math.abs(y1 - y0) > Math.abs(x1 - x0) ? 0 : k), k ? mid : hi);
  return p;
};
const skull = (p: Px, x: number, y: number, eyes: string = C.ink) => p.ball(x + 4, y + 3.5, 4.2, 3.8, [W, C.cream0, C.cream1, C.cream2]).rect(x + 2, y + 6, 5, 3, C.cream1)
  .rect(x + 1, y + 3, 3, 3, eyes).rect(x + 5, y + 3, 3, 3, eyes).set(x + 4, y + 6, C.ink).rect(x + 3, y + 8, 1, 1, C.ink).rect(x + 5, y + 8, 1, 1, C.ink);

/** 24x24 relic icons, one recipe each. Drawn inside a 1px margin, inked afterwards. */
const RELIC_ART: Record<string, (p: Px) => unknown> = {
  knuckles: (p) => { for (let i = 0; i < 4; i++) p.ball(4.5 + i * 5, 8.5, 3.2, 4, GOLD).rect(3 + i * 5, 7, 3, 3, null).rect(3 + i * 5, 7, 3, 3, C.ink); p.rect(3, 13, 18, 6, C.gold1).rect(3, 13, 18, 1, C.gold0).rect(3, 18, 18, 1, C.gold3).rect(6, 15, 12, 2, C.gold2); },
  pickaxe: (p) => { thick(p, 5, 20, 16, 7, 3, C.wood0, C.wood1); for (let i = 0; i < 17; i++) p.rect(4 + i, 7 - Math.sin((i / 16) * 3.14) * 4 + (i > 8 ? (i - 8) * 0.7 : 0), 1, 3, i < 4 || i > 13 ? C.steel0 : C.steel1).set(4 + i, 9 - Math.sin((i / 16) * 3.14) * 4 + (i > 8 ? (i - 8) * 0.7 : 0), C.steel3); },
  termites: (p) => { p.rect(5, 6, 14, 15, C.glass1).rect(6, 7, 2, 12, W).rect(16, 7, 2, 13, C.glass2).rect(4, 3, 16, 4, C.wood1).rect(4, 3, 16, 1, C.wood0); for (const [x, y] of [[9, 9], [12, 13], [8, 17], [14, 18], [14, 9]]) p.rect(x, y, 3, 2, C.imp2).set(x - 1, y, C.imp3).set(x + 1, y + 2, C.ink).set(x + 1, y - 1, C.ink); },
  boots: (p) => { p.rect(6, 2, 8, 13, C.lord1).rect(6, 2, 3, 13, C.lord0).rect(12, 5, 2, 10, C.lord2).rect(5, 2, 10, 4, C.cream0).rect(5, 5, 10, 1, C.cream2).ball(9, 16, 4, 4, [C.lord0, C.lord1, C.lord2]).rect(8, 13, 9, 7, C.lord1).ball(17, 16.5, 4, 3.5, [C.lord0, C.lord1, C.lord2]).line(20, 14, 21, 11, C.lord1).line(21, 14, 22, 11, C.lord1).rect(5, 19, 16, 2, C.lord3).rect(5, 21, 5, 1, C.lord3).rect(8, 10, 6, 2, C.gold1).ball(21, 9, 1.8, 1.8, GOLD); for (const y of [10, 13, 16]) p.rect(1, y, 3, 1, C.cream0); },
  springs: (p) => { for (let i = 0; i < 4; i++) { p.line(6, 18 - i * 4, 17, 15 - i * 4, C.steel0).line(6, 19 - i * 4, 17, 16 - i * 4, C.steel2); p.line(17, 15 - i * 4, 6, 14 - i * 4, C.steel3); } p.rect(4, 19, 16, 2, C.imp1).rect(4, 2, 16, 2, C.imp1).rect(4, 2, 16, 1, C.imp0); },
  purse: (p) => { p.ball(11.5, 14, 8.5, 7.5, [C.fur0, C.fur0, C.fur1, C.fur1, C.fur2]).rect(8, 4, 8, 4, C.fur1).rect(6, 3, 12, 2, C.fur0).rect(8, 7, 8, 2, C.gold1).ball(11.5, 15, 3.6, 3.6, GOLD).rect(11, 13, 1, 5, C.gold3); },
  drum: (p) => { p.rect(4, 9, 16, 9, C.imp1).rect(4, 9, 3, 9, C.imp0).rect(17, 9, 3, 9, C.imp2).ellipse(11.5, 18, 8, 3, C.imp2).ellipse(11.5, 8.5, 8, 3.2, C.gold2).ellipse(11.5, 8, 7, 2.4, C.cream0); for (let i = 0; i < 4; i++) p.line(4 + i * 4, 11, 6 + i * 4, 18, C.gold1).line(6 + i * 4, 18, 8 + i * 4, 11, C.gold1); p.line(3, 1, 10, 7, C.wood0).line(21, 1, 14, 7, C.wood0).rect(9, 6, 2, 2, C.cream1).rect(13, 6, 2, 2, C.cream1); },
  encore: (p) => { for (let j = 0; j < 13; j++) p.rect(11.5 - (3 + (j > 9 ? j - 5 : j * 0.35)), 5 + j, (3 + (j > 9 ? j - 5 : j * 0.35)) * 2, 1, j % 12 === 11 ? C.gold2 : C.gold1).rect(11.5 - (2 + j * 0.35), 5 + j, 2, 1, C.gold0); p.rect(3, 17, 18, 2, C.gold2).ball(11.5, 20, 2, 2, GOLD).rect(10, 2, 4, 3, C.gold2).rect(1, 6, 1, 5, C.butter).rect(22, 6, 1, 5, C.butter); },
  gloves: (p) => { p.ball(12, 11, 7.5, 6, [C.lord0, C.lord1, C.lord1, C.lord2]); for (let i = 0; i < 4; i++) p.ball(6 + i * 4, 5.5 + (i % 3 ? -1 : 0), 2.4, 4, [C.lord0, C.lord1, C.lord2]); p.ball(20, 12, 2.4, 3, [C.lord1, C.lord2]); p.rect(5, 16, 14, 5, C.cream0).rect(5, 18, 14, 1, C.cream2).rect(5, 20, 14, 1, C.cream2).rect(10, 9, 4, 4, C.gold1).rect(11, 10, 2, 2, C.imp1); },
  candle: (p) => { p.rect(8, 9, 8, 10, C.lord3).rect(8, 9, 3, 10, C.lord2).rect(6, 10, 3, 6, C.lord2).rect(6, 10, 1, 5, C.lord1).rect(15, 9, 2, 4, C.lord3).ellipse(11.5, 9, 4, 1.4, C.lord1).rect(3, 19, 17, 2, C.gold1).rect(3, 19, 17, 1, C.gold0).rect(6, 21, 11, 1, C.gold2).rect(20, 17, 2, 3, C.gold2).rect(11, 7, 1, 3, C.ink); flame(p, 11, 8, 8, W, C.glass1, C.glass2); },
  fuse: (p) => { p.ball(9, 15, 7, 6.5, [C.steel1, C.steel3, C.night1, C.night0]).rect(5, 11, 2, 2, W).rect(12, 7, 4, 4, C.steel2); for (let i = 0; i < 16; i++) p.rect(14 + Math.sin(i * 0.7) * 2 + i * 0.4, 7 - i * 0.3, 1, 2, i % 2 ? C.cream1 : C.cream2); p.ball(20.5, 3, 2, 2, [W, C.gold0, C.gold1]).set(17, 1, C.gold1).set(22, 6, C.imp0); },
  soup: (p) => { for (let j = 0; j < 8; j++) p.rect(3 + j * 0.8, 12 + j, 18 - j * 1.6, 1, j < 2 ? C.imp0 : C.imp1); p.ellipse(11.5, 11.5, 9, 3, C.cream0).ellipse(11.5, 11.8, 7.5, 2, C.gold2).rect(7, 11, 2, 2, C.slime1).rect(14, 11, 2, 1, C.imp1).rect(11, 12, 2, 1, C.cream0).rect(8, 20, 8, 1, C.imp2); for (const x of [7, 12, 17]) p.set(x, 7, C.cream1).set(x + 1, 6, C.cream1).set(x + 1, 5, C.cream1).set(x, 4, C.cream1).set(x, 3, C.cream2); p.art(9, 14, ['ww.ww', 'wwwww', '.www.', '..w..'], { w: C.pink }); },
  coupon: (p) => { p.rect(2, 6, 20, 12, C.cream0).rect(2, 17, 20, 1, C.cream2).rect(15, 7, 1, 1, C.cream3).rect(15, 10, 1, 1, C.cream3).rect(15, 13, 1, 1, C.cream3).rect(15, 16, 1, 1, C.cream3); p.rect(4, 8, 2, 2, C.imp1).rect(9, 13, 2, 2, C.imp1).line(4, 15, 11, 8, C.imp1).line(5, 15, 12, 8, C.imp1).rect(17, 9, 3, 1, C.cream3).rect(17, 12, 3, 1, C.cream3); for (const y of [6, 11, 16]) p.set(2, y, null).set(21, y, null); },
  pillow: (p) => { p.ball(11.5, 12.5, 9.5, 6.5, [W, C.frost0, C.frost1, C.blue0]).rect(1, 6, 4, 3, C.frost1).rect(19, 6, 4, 3, C.frost1).rect(1, 16, 4, 3, C.blue0).rect(19, 16, 4, 3, C.blue0); p.rect(7, 12, 3, 1, C.blue2).rect(14, 12, 3, 1, C.blue2).rect(10, 15, 4, 1, C.blue2); p.art(17, 1, ['zzz', '.z.', 'zzz'], { z: C.lord0 }); },
  metronome: (p) => { for (let j = 0; j < 17; j++) p.rect(9 - j * 0.35, 3 + j, 6 + j * 0.7, 1, j > 13 ? C.wood3 : C.wood1).rect(9 - j * 0.35, 3 + j, 2, 1, C.wood0); p.rect(9, 7, 6, 9, C.night1).line(12, 16, 19, 3, C.steel0).rect(16, 6, 4, 3, C.gold1).rect(4, 20, 16, 2, C.wood3).rect(10, 9, 1, 1, C.imp1).rect(13, 9, 1, 1, C.imp1); },
  whistle: (p) => { p.ball(8, 14, 6, 5.5, STEEL).rect(8, 8, 14, 5, C.steel1).rect(8, 8, 14, 1, C.steel0).rect(8, 12, 14, 1, C.steel3).rect(11, 8, 4, 2, C.ink).ellipse(8, 14, 2, 2, C.steel3).line(3, 9, 1, 4, C.imp1).line(1, 4, 5, 2, C.imp1); p.set(17, 5, C.butter).set(20, 3, C.butter).set(21, 5, C.butter); },
  matchbox: (p) => { p.rect(2, 10, 17, 10, C.blue2).rect(2, 10, 17, 2, C.blue1).rect(2, 18, 17, 2, C.wood3).ball(10, 14.5, 3.5, 3, RED); for (const [x, h] of [[8, 5], [12, 7]]) p.rect(x, 9 - h, 2, h + 1, C.wood0).rect(x, 8 - h, 2, 2, C.imp1); thick(p, 15, 9, 20, 5, 2, C.wood0, C.wood1); flame(p, 20, 7, 6); },
  lampoil: (p) => { p.rect(8, 8, 8, 10, C.gold0).rect(8, 8, 2, 10, W).rect(14, 8, 2, 10, C.gold1); flame(p, 11.5, 17, 8); p.rect(6, 17, 12, 4, C.gold2).rect(6, 17, 12, 1, C.gold0).rect(7, 5, 10, 3, C.gold2).rect(9, 3, 6, 2, C.gold1); for (let a = 3.2; a < 6.2; a += 0.15) p.set(11.5 + Math.cos(a) * 5, 5 + Math.sin(a) * 4, C.steel1); },
  powderkeg: (p) => { p.rect(5, 5, 14, 16, C.wood1).rect(4, 8, 16, 10, C.wood1).rect(6, 6, 2, 14, C.wood0).rect(17, 6, 2, 14, C.wood2).rect(4, 8, 16, 2, C.steel2).rect(4, 16, 16, 2, C.steel2); p.ellipse(11.5, 5, 6, 1.8, C.fur0); skull(p, 7, 9); p.line(14, 4, 18, 1, C.cream1).rect(18, 0, 2, 2, C.gold1); },
  shards: (p) => { for (const [x, y, w, h, c] of [[4, 3, 5, 11, C.glass1], [12, 1, 6, 13, C.glass0], [8, 11, 5, 10, C.coral], [16, 11, 5, 9, C.gold1]] as const) for (let j = 0; j < h; j++) { const half = (Math.min(j, (h - j) * 1.6) / h) * w; p.rect(x + w / 2 - half / 2, y + j, half + 1, 1, c).set(x + w / 2 - half / 2, y + j, W); } },
  gravestone: (p) => { p.ellipse(11.5, 9, 7, 7, C.cream3).rect(5, 9, 14, 11, C.cream3).rect(5, 8, 2, 12, C.cream2).rect(17, 8, 2, 12, C.cream4).rect(3, 20, 18, 2, C.grass1).rect(3, 20, 18, 1, C.grass0); p.rect(8, 7, 7, 1, C.ink).rect(9, 10, 5, 1, C.ink); skull(p, 7.5, 11); },
  boomerang: (p) => { for (let i = 0; i <= 12; i++) p.ball(5 + i * 0.35, 18 - i * 1.1, 2.4, 2.4, [W, C.cream0, C.cream1, C.cream2]).ball(9 + i * 1, 5 + i * 0.25, 2.4, 2.4, [W, C.cream0, C.cream1, C.cream2]); p.ball(4, 19, 2.6, 2, [C.cream0, C.cream1]).ball(6, 21, 2, 1.6, [C.cream1, C.cream2]).ball(21, 7, 1.8, 2.4, [C.cream0, C.cream1]).line(14, 13, 18, 16, C.butter).line(12, 16, 15, 20, C.butter); },
  rod: (p) => { p.rect(5, 6, 2, 16, C.steel1).rect(6, 6, 1, 16, C.steel3).ball(5.5, 5, 2.4, 2.4, GOLD).rect(2, 20, 8, 2, C.steel3).rect(3, 11, 6, 2, C.gold2); zig(p, 11, 2, 1.7); },
  battery: (p) => { p.rect(3, 6, 18, 15, C.glass3).rect(4, 7, 16, 13, C.glass2).rect(4, 7, 2, 13, C.glass1).rect(7, 2, 3, 4, C.steel1).rect(14, 2, 3, 4, C.gold1).rect(3, 5, 18, 2, C.steel2).rect(3, 5, 18, 1, C.steel0); for (let i = 0; i < 40; i++) { const t = i / 39; p.ball(7 + t * 10, 13.5 + Math.sin(t * 9) * 3.6, 1.5, 1.5, [C.gold0, C.gold1]); } p.ball(17, 15, 2.2, 2, [C.gold0, C.gold1, C.gold2]).set(18, 14, C.ink).set(8, 1, W).set(15, 1, W).set(11, 2, C.gold0).set(12, 3, C.gold0).set(12, 1, C.gold0); },
  snowglobe: (p) => { p.ball(11.5, 10, 8.5, 8.5, [C.frost0, C.frost1, C.frost2, C.frost3]).rect(4, 17, 16, 4, C.imp2).rect(4, 17, 16, 1, C.imp0).rect(3, 20, 18, 2, C.imp3); p.rect(5, 14, 14, 3, W).rect(9, 9, 6, 6, C.night1).rect(8, 8, 8, 1, C.imp1).rect(10, 11, 1, 1, C.gold0).rect(13, 11, 1, 1, C.gold0); for (const [x, y] of [[6, 7], [16, 6], [10, 4], [17, 11], [6, 11]]) p.set(x, y, W); },
  anvil: (p) => { p.rect(2, 7, 20, 6, C.steel2).rect(2, 7, 20, 2, C.steel0).rect(1, 8, 3, 3, C.steel1).rect(8, 13, 8, 4, C.steel3).rect(5, 17, 14, 4, C.steel2).rect(5, 17, 14, 1, C.steel1).rect(5, 20, 14, 1, C.night1); p.set(12, 3, C.gold0).set(8, 4, C.gold1).set(17, 2, C.gold1).set(15, 5, C.imp0); },
  mirror: (p) => { p.ellipse(11.5, 9, 7.5, 8, C.gold1).ellipse(11.5, 9, 5.5, 6, C.glass1).rect(10, 17, 4, 6, C.gold2).line(8, 11, 13, 5, W).line(8, 12, 14, 5, W).ellipse(13, 12, 2.4, 2, C.lord2).set(12, 12, C.gold0).set(14, 12, C.gold0).rect(4, 3, 2, 2, C.imp1).rect(18, 3, 2, 2, C.imp1); },
  mitosis: (p) => { const g = [C.slime0, C.slime1, C.slime2, C.slime3]; p.ball(6.5, 12, 5.8, 6.5, g).ball(16.5, 12, 5.8, 6.5, g).rect(10, 10, 3, 5, C.slime1); for (const x of [4, 14]) p.rect(x, 10, 2, 3, W).rect(x + 4, 10, 2, 3, W).set(x + 1, 11, C.ink).set(x + 5, 11, C.ink).rect(x + 1, 15, 4, 1, C.ink); },
  oven: (p) => { p.ball(11, 9, 7, 7, RED).rect(4, 9, 14, 8, C.imp1).rect(4, 9, 2, 8, C.imp0).ball(19, 11, 3, 4, RED).rect(3, 17, 16, 4, C.cream0).rect(3, 19, 16, 1, C.cream2); p.art(8, 6, ['ww.ww', 'wwwww', 'wwwww', '.www.', '..w..'], { w: C.gold0 }); flame(p, 11, 5, 5); },
  diary: (p) => { p.rect(4, 3, 16, 18, C.imp3).rect(4, 3, 3, 18, C.imp2).rect(18, 5, 2, 15, C.cream0).rect(6, 20, 13, 1, C.cream1).rect(8, 4, 10, 15, C.imp2); skull(p, 8.5, 6, C.gold1); p.rect(16, 11, 5, 3, C.gold1).rect(18, 12, 1, 1, C.ink); },
  dice: (p) => { p.rect(2, 9, 11, 11, C.cream0).rect(2, 18, 11, 2, C.cream2).rect(11, 9, 2, 11, C.cream1).rect(11, 3, 11, 11, C.imp1).rect(11, 3, 11, 1, C.imp0).rect(20, 3, 2, 11, C.imp2); for (const [x, y] of [[4, 11], [9, 11], [4, 16], [9, 16], [6.5, 13.5]]) p.rect(x, y, 2, 2, C.ink); for (const [x, y] of [[13, 5], [18, 5], [13, 10], [18, 10], [13, 7.6], [18, 7.6]]) p.rect(x, y, 2, 2, C.gold0); },
  candlesnuffer: (p) => { thick(p, 3, 20, 15, 8, 2, C.gold0, C.gold2); for (let j = 0; j < 8; j++) p.rect(16 - j * 0.6, 3 + j, 3 + j * 1.2, 1, j === 7 ? C.gold3 : C.gold1).set(16 - j * 0.6, 3 + j, C.gold0); p.ball(17, 2, 1.4, 1.4, GOLD).ball(3.5, 20, 2, 2, GOLD).set(17, 14, C.steel1).set(16, 16, C.steel1).set(18, 18, C.steel1); },
  piggy: (p) => { p.ball(11, 13, 8.5, 6.5, [W, C.pink, C.pink, C.coral, C.rose]).ball(19, 13, 2.4, 2.6, [C.pink, C.coral]).set(19, 12, C.ink).set(19, 14, C.ink).rect(14, 5, 3, 4, C.coral).rect(5, 18, 3, 4, C.coral).rect(14, 18, 3, 4, C.coral).rect(15, 11, 2, 2, C.ink).line(1, 10, 3, 12, C.coral).rect(8, 6, 5, 1, C.ink).ball(10.5, 2.8, 2.6, 2.4, GOLD); },
  quarry: (p) => { for (const [x, y, w, h] of [[2, 14, 10, 7], [11, 12, 11, 9], [6, 7, 10, 8]]) p.rect(x, y, w, h, C.cream2).rect(x, y, w, 1, C.cream0).rect(x, y, 1, h, C.cream1).rect(x, y + h - 1, w, 1, C.cream4).rect(x + w - 1, y, 1, h, C.cream3); p.rect(8, 9, 2, 3, C.slime0).rect(12, 9, 2, 3, C.slime0).rect(4, 16, 2, 2, C.slime1).rect(17, 15, 2, 3, C.slime1).rect(8, 13, 6, 2, C.slime1).rect(9, 15, 1, 3, C.slime1).ellipse(11, 4, 3, 2, C.slime1); },
  icepick: (p) => { thick(p, 4, 20, 11, 12, 4, C.wood0, C.wood2); thick(p, 11, 12, 21, 2, 2, W, C.frost2); p.rect(10, 10, 4, 4, C.steel2); for (const [x, y] of [[18, 12], [7, 5]]) p.rect(x - 3, y, 7, 1, C.glass1).rect(x, y - 3, 1, 7, C.glass1).set(x - 2, y - 2, C.glass0).set(x + 2, y + 2, C.glass0).set(x + 2, y - 2, C.glass0).set(x - 2, y + 2, C.glass0); },
  crownjewel: (p) => { p.rect(5, 6, 14, 2, C.glass0); for (let j = 0; j < 13; j++) { const half = j < 4 ? 7 + j * 0.7 : 9.6 - (j - 4) * 1.05; p.rect(11.5 - half, 7 + j, half * 2, 1, C.glass1).rect(11.5 - half, 7 + j, half * 0.6, 1, C.glass0).rect(11.5 + half * 0.4, 7 + j, half * 0.6, 1, C.glass2); } p.line(3, 10, 20, 10, W); p.rect(3, 3, 1, 3, W).rect(2, 4, 3, 1, W).rect(20, 2, 1, 3, W).rect(19, 3, 3, 1, W); },
  phoenix: (p) => { flame(p, 11.5, 21, 20, C.gold0, C.gold1, C.imp1); p.ball(11.5, 14, 5.5, 7, [W, C.gold0, C.gold1, C.imp0, C.imp1]).line(8, 12, 11, 14, C.imp2).line(11, 14, 10, 17, C.imp2).line(15, 10, 13, 13, C.imp2); },
  smuggler: (p) => { p.rect(3, 4, 14, 17, C.wood2).rect(3, 4, 2, 17, C.wood3).rect(6, 6, 9, 5, C.cream0); for (const y of [7, 9]) p.rect(7, y, 6, 1, C.cream3); p.rect(13, 12, 9, 10, C.imp1).rect(13, 14, 9, 1, C.steel2).rect(13, 19, 9, 1, C.steel2).rect(14, 12, 1, 10, C.imp0).line(18, 12, 20, 8, C.cream1).rect(20, 6, 2, 2, C.gold1).rect(17, 15, 1, 4, C.gold1).rect(16, 16, 3, 1, C.gold1); },
  titan: (p) => { p.rect(5, 12, 14, 9, C.gold2).rect(5, 12, 14, 2, C.gold0).rect(5, 19, 14, 2, C.gold3); for (let i = 0; i < 4; i++) p.rect(4 + i * 4, 3, 4, 9, C.gold1).rect(4 + i * 4, 3, 3, 1, C.gold0).rect(7 + i * 4, 3, 1, 9, C.gold3); p.rect(19, 9, 3, 7, C.gold2); p.ball(11.5, 16, 2.6, 2.6, VIOLET).set(10, 15, W); for (const [x, c] of [[5, C.imp1], [9, C.slime1], [13, C.blue1], [17, C.glass1]] as const) p.rect(x, 9, 2, 2, c); },
  sun: (p) => { for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; p.line(11.5 + Math.cos(a) * 7, 11.5 + Math.sin(a) * 7, 11.5 + Math.cos(a) * (i % 2 ? 9 : 11), 11.5 + Math.sin(a) * (i % 2 ? 9 : 11), i % 2 ? C.imp0 : C.gold1); } p.ball(11.5, 11.5, 6.5, 6.5, [W, C.gold0, C.gold1, C.gold1, C.gold2]).rect(8, 10, 2, 3, C.ink).rect(13, 10, 2, 3, C.ink).line(9, 14, 11, 15, C.ink).line(11, 15, 14, 14, C.ink).set(7, 13, C.coral).set(16, 13, C.coral); },
  leech: (p) => { for (let i = 0; i < 26; i++) p.ball(4 + i * 0.6, 14 + Math.sin(i * 0.33) * 4.5, 2 + Math.sin((i / 26) * 3.1) * 1.6, 2 + Math.sin((i / 26) * 3.1) * 1.6, i % 5 === 4 ? [C.gold2, C.gold3] : GOLD); p.rect(19, 13, 2, 2, C.ink).art(3, 2, ['rr.rr', 'rrrrr', 'rrrrr', '.rrr.', '..r..'], { r: C.imp1 }).set(4, 3, C.pink); },
  hydra: (p) => { const g = [C.slime0, C.slime1, C.slime2, C.slime3]; for (const [x, y] of [[4, 6], [11.5, 3.5], [19, 6]]) { for (let t = 0; t <= 1; t += 0.12) p.ball(11.5 + (x - 11.5) * t, 19 + (y - 19) * t, 2.2, 2.2, g); p.ball(x, y, 3, 2.6, g).set(x - 1, y - 1, C.imp1).set(x + 1, y - 1, C.imp1).rect(x - 1, y + 1, 3, 1, W); } p.ball(11.5, 19, 6, 3, g); },
  meteor: (p) => { for (let i = 0; i < 11; i++) p.ball(11 + i, 13 - i, 5 - i * 0.42, 5 - i * 0.42, [i < 4 ? C.gold0 : C.gold1, C.gold1, C.imp0, C.imp1]); p.ball(8, 15, 6, 6, [C.cream2, C.cream3, C.cream4, C.night1]).rect(5, 13, 2, 2, C.night1).rect(10, 17, 3, 2, C.night1).set(8, 11, C.night1).line(4, 18, 7, 20, C.imp0); },
  contract: (p) => { p.rect(5, 3, 14, 18, C.cream0).rect(3, 2, 16, 3, C.cream1).rect(5, 20, 16, 2, C.cream2).rect(17, 5, 2, 15, C.cream1); for (const [y, w] of [[7, 9], [9, 7], [11, 9]]) p.rect(7, y, w, 1, C.cream3); for (let i = 0; i < 9; i++) p.set(7 + i, 14 + (i % 2), C.cream4).set(7 + i, 16, i % 3 ? C.cream4 : null as unknown as string); p.rect(7, 16, 9, 1, C.cream2).ball(15, 18, 3, 3, RED).rect(14, 17, 2, 2, C.imp3); },
};
export const RELIC_ICON_IDS = Object.keys(RELIC_ART);

export function drawRelic(id: string): Px {
  const inner = new Px(24, 24);
  (RELIC_ART[id] ?? ((p: Px) => skull(p, 7, 7)))(inner);
  const p = new Px(24, 24);
  // Keep one pixel free all round so the ink outline is never clipped.
  for (let y = 1; y < 23; y++) for (let x = 1; x < 23; x++) p.set(x, y, inner.get(x, y));
  return p.outline(C.ink);
}

// --- campaign map ---------------------------------------------------------

export function drawNode(kind: NodeKind | 'done'): Px {
  const p = new Px(32, 32);
  const face: Record<string, [string, string]> = {
    battle: [C.imp2, C.imp1], elite: [C.lord2, C.lord1], boss: [C.night1, C.imp2], shop: [C.gold3, C.gold2], event: [C.blue3, C.blue2],
    rest: [C.grass2, C.grass1], treasure: [C.glass3, C.glass2], done: [C.cream4, C.cream3],
  };
  const [dark, light] = face[kind];
  p.ellipse(15.5, 16.5, 14, 14, dark).ellipse(15.5, 15.5, 14, 14, light).ellipse(15.5, 15.5, 12, 12, dark);
  if (kind === 'battle') { // crossed swords
    for (const s of [1, -1]) { const x = (v: number) => 15.5 + s * v; p.line(x(-7), 8, x(5), 20, C.steel0).line(x(-6), 8, x(6), 20, C.steel1).line(x(2), 21, x(7), 16, C.gold1).line(x(6), 21, x(8), 23, C.wood1).line(x(5), 21, x(7), 23, C.wood0); }
  } else if (kind === 'elite') { p.art(8, 6, ['c..............c', 'cc............cc', 'cce..........ecc', '.cceewwwwwweecc.', '..cewwwwwwwwec..', '...wwwwwwwwww...', '...wkkkwwkkkw...', '...wkrkwwkrkw...', '...wkkkwwkkkw...', '....wwwkkwww....', '....wwwwwwww....', '....ekwkkwke....', '....ekwkkwke....'], { c: C.cream0, e: C.cream2, w: C.cream0, k: C.ink, r: C.imp1 }); }
  else if (kind === 'boss') { p.art(6, 6, ['y....y...yy...y....y', 'yy..yyy.yyyy.yyy..yy', 'yyyyyyyyyyyyyyyyyyyY', 'yyryyyyybbbyyyyyryYY', 'yrrryyybbbbbyyyrrrYY', 'yyryyyyybbbyyyyyryYY', 'YYYYYYYYYYYYYYYYYYYY', '....................', '..wwwwwwwwwwwwwwww..', '..wkkkkwwwwwwkkkkw..', '..wkkrkwwwwwwkrkkw..', '..wwkkwwwkkwwwkkww..', '...wwwwwwkkwwwwww...', '....wkwwkwwkwwkw....', '....wkwwkwwkwwkw....'], { y: C.gold1, Y: C.gold2, r: C.imp1, b: C.glass1, w: C.cream0, k: C.ink }); }
  else if (kind === 'shop') { p.ball(15.5, 18, 7, 6, [C.fur0, C.fur0, C.fur1, C.fur2]).rect(12, 8, 8, 4, C.fur1).rect(10, 7, 12, 2, C.fur0).rect(12, 11, 8, 2, C.gold1).ball(15.5, 18.5, 3.4, 3.4, GOLD).rect(15, 16, 1, 5, C.gold3); }
  else if (kind === 'event') p.art(10, 6, ['..wwwwwww..', '.wwwwwwwww.', 'wwww...wwww', 'www.....www', '.......wwww', '......wwww.', '.....wwww..', '....www....', '....www....', '...........', '....www....', '....www....', '....www....'], { w: C.gold0 });
  else if (kind === 'rest') { thick(p, 8, 21, 22, 24, 3, C.wood0, C.wood2); thick(p, 8, 24, 22, 21, 3, C.wood1, C.wood3); flame(p, 15, 22, 15); }
  else if (kind === 'treasure') { p.rect(7, 9, 18, 7, C.wood1).rect(8, 8, 16, 1, C.wood0).rect(7, 16, 18, 8, C.wood2).rect(7, 15, 18, 2, C.gold0); for (const x of [7, 14, 22]) p.rect(x, 9, 3, 15, C.gold1).rect(x + 2, 9, 1, 15, C.gold2); p.rect(14, 15, 4, 5, C.gold0).rect(15, 17, 2, 2, C.ink); }
  else { thick(p, 8, 16, 13, 22, 3, C.slime0, C.slime1); thick(p, 13, 22, 23, 9, 3, C.slime0, C.slime1); }
  return p.outline(C.ink);
}

// --- interface ------------------------------------------------------------

export function drawHeart(on: boolean): Px {
  const m = on ? { r: C.imp1, R: C.imp2, o: C.imp0, w: W } : { r: C.night1, R: C.night0, o: C.plum, w: C.plum };
  return new Px(16, 14).art(1, 1, ['..rrr....rrr..', '.oorrr..rrrrr.', 'oowwrrrrrrrrrR', 'owwrrrrrrrrrrR', 'orrrrrrrrrrrRR', 'rrrrrrrrrrrrRR', '.rrrrrrrrrrRR.', '..rrrrrrrrRR..', '...rrrrrrRR...', '....rrrrRR....', '.....rrRR.....', '......RR......'], m).outline(C.ink);
}

export function drawCrown(on: boolean): Px {
  const k: Record<string, string> = on ? { y: C.gold1, Y: C.gold2, r: C.imp1, b: C.blue0 } : { y: C.plum, Y: C.night1, r: C.plum, b: C.plum };
  const rows = ['.......y.......', '......yyY......', 'y.....yyY.....y', 'yy...yyyYY...yY', 'yyy.yyyyyYY.yyY', 'yyyyyyyyyyyyyyY', 'yyyyyyyyyyyyYYY', 'yrryyybbyyyrrYY', 'yrryyybbyyyrrYY', 'YYYYYYYYYYYYYYY'];
  return new Px(17, 12).art(1, 1, rows, k).outline(C.ink);
}

export const drawStar = (): Px => new Px(13, 13).art(1, 1, ['.....y.....', '.....y.....', '....yyy....', '....yyY....', 'yyyyyyyyyyY', '.yywyyyyyY.', '..yyyyyyY..', '..yyyyyyY..', '..yyyYyyY..', '.yyY...yyY.', '.y.......Y.'], { y: C.gold1, Y: C.gold2, w: C.gold0 }).outline(C.ink);

export function drawFrame(rarity: Rarity): Px {
  const [hi, mid, lo] = rarity === 'common' ? [C.steel1, C.steel2, C.steel3] : rarity === 'uncommon' ? [C.glass1, C.glass2, C.glass3] : [C.gold0, C.gold1, C.gold2];
  const p = new Px(36, 36).rect(1, 1, 34, 34, mid).rect(1, 1, 34, 1, hi).rect(1, 1, 1, 34, hi).rect(1, 34, 34, 1, lo).rect(34, 1, 1, 34, lo).rect(3, 3, 30, 30, C.ink).rect(4, 4, 28, 28, C.night0).rect(4, 4, 28, 10, C.night1);
  for (const [x, y] of [[0, 0], [31, 0], [0, 31], [31, 31]]) if (rarity !== 'common') p.rect(x, y, 5, 5, mid).rect(x + 1, y + 1, 3, 3, hi).rect(x + 2, y + 2, 1, 1, rarity === 'rare' ? C.imp1 : W);
  return p.outline(C.ink);
}

export const drawDeed = (): Px => new Px(14, 14).rect(3, 2, 8, 10, C.cream0).rect(1, 1, 10, 2, C.cream1).rect(3, 11, 10, 2, C.cream2).rect(5, 5, 4, 1, C.cream3).rect(5, 7, 3, 1, C.cream3).rect(8, 8, 3, 3, C.imp1).set(9, 9, C.imp0).outline(C.ink);

export function drawMedal(): Px {
  const p = new Px(22, 26);
  for (let j = 0; j < 11; j++) p.rect(5 + j * 0.35, 1 + j, 4, 1, C.lord1).rect(13 - j * 0.35, 1 + j, 4, 1, C.imp1);
  return p.ball(10.5, 16.5, 7.5, 7.5, GOLD).ellipse(10.5, 16.5, 5, 5, C.gold2).art(7, 13, ['y.....y', 'yy...yy', '.yyyyy.', '.ykyky.', '.yyyyy.', '..yyy..'], { y: C.gold0, k: C.ink }).outline(C.ink);
}

export type IconName = 'sound' | 'mute' | 'retry' | 'gear' | 'back' | 'codex' | 'daily' | 'trophy' | 'map' | 'speed';
export function drawIcon(name: IconName): Px {
  const p = new Px(18, 18).rect(1, 1, 16, 16, C.night1).rect(1, 1, 16, 1, C.plum).rect(1, 16, 16, 1, C.night0);
  const b = C.butter;
  const K = { w: b, r: C.coral, d: C.night1, g: C.gold2 };
  if (name === 'retry') p.ellipse(8.5, 9, 4.6, 4.6, b).ellipse(8.5, 9, 2.6, 2.6, C.night1).rect(10, 9, 5, 2, C.night1).art(9, 3, ['..w', '.ww', 'www', '.ww', '..w'], K);
  else if (name === 'sound' || name === 'mute') {
    p.art(3, 4, ['....w', '...ww', 'wwwww', 'wwwww', 'wwwww', 'wwwww', '...ww', '....w'], K);
    if (name === 'sound') p.rect(10, 6, 1, 4, b).rect(12, 5, 1, 6, b).rect(14, 4, 1, 8, b);
    else p.line(10, 5, 14, 11, C.coral).line(14, 5, 10, 11, C.coral);
  } else if (name === 'gear') {
    for (let i = 0; i < 8; i++) p.rect(8.5 + Math.cos((i / 8) * 6.283) * 5 - 1 + 0.5, 8.5 + Math.sin((i / 8) * 6.283) * 5 - 1 + 0.5, 2, 2, b);
    p.ellipse(8.5, 8.5, 4.4, 4.4, b).ellipse(8.5, 8.5, 1.8, 1.8, C.night1);
  } else {
    const art: Record<string, string[]> = {
      back: ['....w......', '...ww......', '..www......', '.wwwwwwwwww', 'wwwwwwwwwww', '.wwwwwwwwww', '..www......', '...ww......', '....w......'],
      codex: ['wwwww.wwwww', 'w...w.w...w', 'w.r.www.r.w', 'w...w.w...w', 'w.r.www.r.w', 'w...w.w...w', 'wwwwwwwwwww', '.wwww.wwww.'],
      daily: ['..w.....w..', 'wwwwwwwwwww', 'wrrrrrrrrrw', 'wwwwwwwwwww', 'w.w.w.w.w.w', 'wwwwwwwwwww', 'w.w.w.r.w.w', 'wwwwwwwwwww', 'wwwwwwwwwww'],
      trophy: ['.wwwwwwwww.', 'wwwwwwwwwww', 'w.wwwwwww.w', 'w.wwwwwww.w', '.wwwwwwwww.', '...wwwww...', '....www....', '.....w.....', '....www....', '...wwwww...'],
      map: ['ww......www', 'wwwww.wwwww', 'wwrww.wwwww', 'wrwww.wwwrw', 'wwrwwrwrwrw', 'wwwwr.wwwrw', 'wwwww.wwwww', 'www....wwww', 'w........ww'],
      speed: ['w....w.....', 'ww...ww....', 'www..www...', 'wwww.wwww..', 'wwwwwwwwwww', 'wwww.wwww..', 'www..www...', 'ww...ww....', 'w....w.....'],
    };
    p.art(4, 4, art[name].map((r) => r.slice(0, 11)), K);
  }
  return p.outline(C.ink);
}
