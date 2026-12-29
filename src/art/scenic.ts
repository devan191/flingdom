/** What all of the scenery is built out of. Drawn at half size and shown doubled, like the people. */
import { makeRng } from '../sim/rng';
import { C } from './palette';
import { Px } from './px';

export const W = '#ffffff';
export const LEAF = [C.grass0, C.grass1, C.grass2, C.grass3];
export const FALL = [C.butter, C.imp0, C.coral, C.imp2];
export const WOOD = [C.wood0, C.wood1, C.wood2, C.wood3];
export const STONE = [C.cream2, C.cream3, C.cream4, C.night1];
export const ROYAL = [C.royal0, C.royal1, C.royal2, C.royal3];
export const STEEL = [C.steel0, C.steel1, C.steel2, C.steel3];
export const GOLD = [C.gold0, C.gold1, C.gold2, C.gold3];

export const px = (w: number, h: number, draw: (p: Px, r: () => number) => void, seed = 1, outline = true): Px => {
  const p = new Px(w, h);
  draw(p, makeRng(seed));
  return outline ? p.outline(C.ink) : p;
};
/** A block lit from the left. */
export const slab = (p: Px, x: number, y: number, w: number, h: number, [a, b, c]: readonly string[]) =>
  p.rect(x, y, w, h, b).rect(x, y, Math.max(1, Math.round(w * 0.22)), h, a).rect(x + w - Math.max(1, Math.round(w * 0.25)), y, Math.max(1, Math.round(w * 0.25)), h, c);
export const wall = (p: Px, x: number, y: number, w: number, h: number, ramp: readonly string[], seed = 3) => {
  slab(p, x, y, w, h, ramp);
  const r = makeRng(seed + w * 7 + h);
  for (let j = 0; j * 6 < h - 3; j++) for (let i = 0; i * 12 < w; i++) if (r() < 0.45) p.rect(x + i * 12 + (j % 2) * 6, y + 2 + j * 6, Math.min(7, x + w - 2 - (x + i * 12 + (j % 2) * 6)), 1, ramp[2]);
};
export const roof = (p: Px, cx: number, y: number, h: number, half: number, ramp: readonly string[], from = 0.5) => {
  for (let j = 0; j < h; j++) { const q = from + ((half - from) * (j + 1)) / h; for (let i = Math.round(-q); i <= q; i++) p.set(cx + i, y + j, i < -q * 0.35 ? ramp[0] : i > q * 0.4 ? ramp[2] : j % 4 === 3 ? ramp[2] : ramp[1]); }
};
export const lit = (p: Px, x: number, y: number, w = 5, h = 7) => p.rect(x - 1, y - 1, w + 2, h + 2, C.ink).rect(x, y, w, h, C.gold1).rect(x, y, w, 2, C.gold0).rect(x + Math.floor(w / 2), y, 1, h, C.wood3);
export const crown = (p: Px, r: () => number, cx: number, cy: number, s: number, ramp: readonly string[], n = 9) => {
  p.ball(cx, cy, s, s * 0.8, ramp, 0.9);
  for (let k = 0; k < n; k++) { const a = (k / n) * 6.283; p.ball(cx + Math.cos(a) * s * 0.75, cy + Math.sin(a) * s * 0.5, s * (0.42 + r() * 0.15), s * 0.38, ramp, 0.9); }
  p.ball(cx - s * 0.2, cy - s * 0.3, s * 0.6, s * 0.45, ramp, 0.9);
};

export type Draw = (frame: number) => Px;
export interface Def { draw: Draw; /** Frames, for things that move by themselves. */ frames?: number }
export const still = (draw: () => Px): Def => ({ draw });
