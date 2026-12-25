import type { Material } from '../sim/defs';
import { makeRng } from '../sim/rng';
import { DEBRIS_COLORS } from './blocks';
import { C } from './palette';
import { Px, bayer } from './px';

const NIGHT = [36, 24, 58];
/** Pulls a colour into the dusk, so whoever stands in front of it stays easy to see. */
function dim(hex: string, t: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `#${[n >> 16, (n >> 8) & 255, n & 255].map((v, i) => Math.round(v * (1 - t) + NIGHT[i] * t).toString(16).padStart(2, '0')).join('')}`;
}
const TIMBER = new Set<Material>(['wood', 'bamboo', 'hay']);
const METAL = new Set<Material>(['iron', 'copper', 'bronze']);

/** The inside of a room seen through its missing front: masonry in shadow, and usually a lit window. */
export function drawBackwall(w: number, h: number, mat: Material, seed: number): Px {
  const p = new Px(w, h);
  const r = makeRng(seed * 7919 + w * 31 + h);
  const c = DEBRIS_COLORS[mat];
  const [hi, mid, lo] = [dim(c[0], 0.6), dim(c[Math.min(1, c.length - 1)], 0.68), dim(c[Math.min(2, c.length - 1)], 0.76)];
  p.rect(0, 0, w, h, mid);
  if (TIMBER.has(mat)) for (let x = 0; x < w; x += 9) p.rect(x, 0, 1, h, lo).rect(x + 1, 0, 1, h, r() < 0.5 ? hi : mid);
  else if (METAL.has(mat)) for (let y = 0; y < h; y += 16) for (let x = 0; x < w; x += 20) p.rect(x, y, 20, 1, lo).rect(x, y, 1, 16, lo).rect(x + 3, y + 3, 2, 2, hi);
  else for (let y = 0, row = 0; y < h; y += 8, row++) { p.rect(0, y + 7, w, 1, lo); for (let x = row % 2 ? 0 : 8; x < w; x += 16) p.rect(x, y, 1, 8, lo).rect(x + 2, y + 1, 5, 1, r() < 0.4 ? hi : mid); }
  const count = w >= 92 ? 2 : 1;
  const ww = Math.min(16, Math.max(8, Math.round(w * 0.3)));
  const wh = Math.min(26, h - 16);
  for (let i = 0; i < count && w >= 24 && h >= 30; i++) {
    const kind = r();
    const cx = Math.round((w * (i * 2 + 1)) / (count * 2));
    const y = Math.max(5, Math.round(h * 0.42 - wh / 2));
    if (kind > 0.88) continue;
    const lit = kind < 0.6;
    if (lit) for (let j = y - 9; j < y + wh + 10; j++) for (let k = cx - ww / 2 - 9; k < cx + ww / 2 + 9; k++) {
      const d = Math.hypot(k - cx, (j - y - wh / 2) * 0.7) / (ww / 2 + 10);
      if (p.get(Math.round(k), j) && bayer(Math.round(k), j) > d) p.set(k, j, hi);
    }
    const x = cx - (ww >> 1);
    for (let j = -2; j < wh + 2; j++) for (let k = -2; k < ww + 2; k++) {
      const arch = j < ww / 2 ? Math.hypot(k + 0.5 - ww / 2, j + 0.5 - ww / 2) : 0;
      if (arch > ww / 2 + 2) continue;
      const frame = arch > ww / 2 || k < 0 || k >= ww || j < 0 || j >= wh;
      const bar = k === ww >> 1 || j === Math.round(wh * 0.55);
      p.set(x + k, y + j, frame ? lo : bar ? C.ink : lit ? (j < wh * 0.4 ? C.gold0 : C.gold1) : j < wh * 0.5 ? C.deep1 : C.night0);
    }
    p.rect(x - 3, y + wh + 1, ww + 6, 2, hi);
  }
  // The ceiling throws a shadow.
  for (let x = 0; x < w; x++) for (let y = 0; y < 5; y++) if (y < 2 || bayer(x, y) < 0.6 - y * 0.1) p.set(x, y, dim(c[c.length - 1], 0.88));
  p.rect(0, 0, 1, h, lo).rect(w - 1, 0, 1, h, lo);
  return p;
}
