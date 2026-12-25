/** Country seen from above: islands of road in the dark, with an edge you could fall off. */
import { makeRng } from '../sim/rng';
import { C } from './palette';
import { Px, bayer } from './px';

export interface Dot { x: number; y: number; /** Half its width; it is a little flatter than it is wide. */ r: number; /** Earth without a road worn into it. */ plain?: boolean }
export interface GroundPlan { w: number; h: number; region: number; dots: Dot[]; seed: number }
export const FLAT = 0.8;

/** Colours packed the way a browser canvas wants them. */
const pack = (hex: string): number => { const n = parseInt(hex.slice(1), 16); return (0xff000000 | ((n & 0xff) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; };
const ramp = (...hex: string[]): number[] => hex.map(pack);
const LOOK = [
  { top: ramp(C.grass0, C.grass1, C.grass2, C.grass3), road: ramp(C.cream4, C.dirt0, C.dirt1), side: ramp(C.dirt0, C.dirt1, C.dirt2, C.dirt3), drop: 9 },
  { top: ramp('#ffffff', C.frost0, C.frost1, C.frost2), road: ramp(C.frost1, C.frost2, C.frost3), side: ramp(C.frost2, C.frost3, C.frost4, C.deep1), drop: 13 },
  { top: ramp(C.wood0, C.wood1, C.wood2, C.wood3), road: ramp(C.wood1, C.wood2, C.wood3), side: ramp(C.wood3, C.storm1, C.storm0, C.ink), drop: 8 },
  { top: ramp(C.gold2, C.royal1, C.royal2, C.royal3), road: ramp(C.royal0, C.royal1, C.royal2), side: ramp(C.royal2, C.royal3, C.royal4, C.night0), drop: 15 },
];

/** How far every pixel is from the middle of the nearest road, where 1 is its edge. */
function measure({ w, h, dots }: GroundPlan): { near: Float32Array; worn: Float32Array } {
  const near = new Float32Array(w * h).fill(9);
  const worn = new Float32Array(w * h).fill(9);
  // One stamp at a time in its own function, which browsers get fast at much sooner than one long loop.
  const stamp = ({ x, y, r, plain }: Dot): void => {
    const reach = r * 1.2;
    const [x0, x1] = [Math.max(0, Math.floor(x - reach)), Math.min(w - 1, Math.ceil(x + reach))];
    const [y0, y1] = [Math.max(0, Math.floor(y - reach * FLAT)), Math.min(h - 1, Math.ceil(y + reach * FLAT))];
    for (let j = y0; j <= y1; j++) {
      const dy = (j - y) / FLAT;
      for (let i = x0; i <= x1; i++) {
        const d = Math.sqrt((i - x) ** 2 + dy * dy) / r;
        const k = j * w + i;
        if (d < near[k]) near[k] = d;
        if (!plain && d < worn[k]) worn[k] = d;
      }
    }
  };
  dots.forEach(stamp);
  return { near, worn };
}

/** Paints the whole map. Whatever is not ground stays see-through. */
export function paintGround(plan: GroundPlan): Uint32Array {
  const { w, h, region } = plan;
  const { near, worn } = measure(plan);
  const { top, road, side, drop } = LOOK[region];
  const out = new Uint32Array(w * h);
  const rough = region < 2 ? 0.07 : 0.012;
  // Row by row, because that is how the pixels lie and it is several times quicker.
  const firm = new Uint8Array(w * h);
  const sift = (y: number): void => { for (let x = 0, k = y * w; x < w; x++, k++) {
    const d = near[k];
    if (d < 0.8 || (d < 1.2 && d + (Math.sin(x * 0.31 + y * 0.12) + Math.sin(y * 0.43 - x * 0.17)) * rough < 1)) firm[k] = 1;
  } };
  for (let y = 0; y < h; y++) sift(y);
  // How far below the edge each column has got.
  const below = new Uint8Array(w).fill(99);
  const row = (y: number): void => {
    for (let x = 0; x < w; x++) {
      const k = y * w + x;
      if (!firm[k]) {
        if (below[x] >= drop) continue;
        const under = ++below[x];
        if (region === 2) { if (under < 3) out[k] = side[0]; else if (x % 15 < 3) out[k] = side[x % 15 === 0 ? 0 : 1]; continue; }
        if (region === 3) { out[k] = under % 5 === 0 || (x + (Math.floor(under / 5) % 2) * 6) % 12 === 0 ? side[3] : side[under < 6 ? 1 : 2]; continue; }
        out[k] = side[Math.min(3, Math.floor((under / drop) * 3.2 + bayer(x, y) * 0.9))];
        continue;
      }
      below[x] = 0;
      const d = near[k];
      const b = bayer(x, y);
      const rim = d > 0.93 || (y + 1 < h && !firm[k + w]);
      if (region === 2) {
        const n = Math.floor(y / 7);
        out[k] = rim ? top[0] : y % 7 === 0 || (x + n * 37) % 52 === 0 ? top[3] : b > 0.86 ? top[0] : n % 3 ? top[1] : top[2];
      } else if (region === 3) {
        const n = Math.floor(y / 10);
        const col = (x + (n % 2) * 9) % 18;
        const odd = (n * 7 + Math.floor((x + (n % 2) * 9) / 18) * 5) % 6 === 0;
        out[k] = rim ? top[0] : y % 10 === 0 || col === 0 ? top[3] : worn[k] < 0.42 && !odd ? road[b > 0.7 ? 0 : 1] : odd ? top[3] : top[b > 0.6 ? 1 : 2];
      } else {
        const track = worn[k] + Math.sin(x * 0.19 + y * 0.23) * 0.05 + (b - 0.5) * 0.12;
        if (rim) out[k] = top[0];
        else if (track < 0.5) out[k] = road[b > 0.9 ? 0 : b > 0.42 ? 1 : 2];
        else if (track < 0.56) out[k] = top[3];
        else out[k] = top[region ? (b > 0.7 ? 2 : b > 0.2 ? 1 : 0) : b > 0.75 ? 1 : b > 0.12 ? 2 : 3];
      }
    }
  };
  for (let y = 0; y < h; y++) row(y);
  // Tufts, stones, sparkles, moss.
  const r = makeRng(plan.seed);
  const put = (x: number, y: number, c: number) => { if (x >= 0 && y >= 0 && x < w && y < h && near[y * w + x] < 0.9) out[y * w + x] = c; };
  const [pink, butter, white, glint] = ramp(C.pink, C.butter, '#ffffff', C.glass0);
  for (let i = 0; i < (w * h) / 260; i++) {
    const [x, y] = [Math.floor(r() * w), Math.floor(r() * h)];
    const d = worn[y * w + x];
    if (near[y * w + x] > 0.88) continue;
    if (region === 0) {
      if (d < 0.45) { put(x, y, road[0]); put(x + 1, y, road[0]); put(x, y + 1, side[2]); put(x + 1, y + 1, side[2]); } else if (i % 9 === 0) { put(x, y, [pink, butter, white][i % 3]); put(x, y + 1, top[3]); } else for (let j = 0; j < 3; j++) { put(x, y - j, top[0]); put(x + 2, y - j + 1, top[1]); }
    } else if (region === 1) { if (d < 0.5) { put(x, y, road[1]); put(x + 1, y, road[1]); } else { put(x, y, white); if (i % 5 === 0) { put(x + 1, y, glint); put(x - 1, y, glint); put(x, y - 1, glint); } } } else if (region === 2) put(x, y, side[1]);
    else if (d > 0.6) for (let j = 0; j < 2; j++) { put(x + j, y, pack(C.aur2)); put(x, y + j, pack(C.deep2)); }
  }
  return out;
}

/** What is below, a long way down. Repeats in every direction. */
export const VOID = 128;
export function drawVoid(region: number): Px {
  const p = new Px(VOID, VOID);
  const r = makeRng(600 + region);
  const [base, mark, far] = [['#120b1c', '#22192e', '#2c1f33'], ['#0b1128', '#141d3c', '#1c2a50'], ['#0c1a30', '#173150', '#235070'], ['#0e0919', '#1b1330', '#271b42']][region];
  p.rect(0, 0, VOID, VOID, base);
  const wrap = (x: number, y: number, c: string) => p.set(((Math.round(x) % VOID) + VOID) % VOID, ((Math.round(y) % VOID) + VOID) % VOID, c);
  if (region === 2) for (let k = 0; k < 34; k++) { const [x, y, n] = [r() * VOID, Math.floor(r() * VOID / 6) * 6, 6 + r() * 22]; for (let i = 0; i < n; i++) wrap(x + i, y + Math.round(Math.sin(i / 3)), k % 4 ? mark : far); }
  else if (region === 1) for (let k = 0; k < 15; k++) { const [x, y, n] = [r() * VOID, r() * VOID, 5 + r() * 14]; for (let j = 0; j < n * 0.5; j++) for (let i = 0; i < n * (1 - Math.abs(j / (n * 0.5) - 0.5)); i++) wrap(x + i + j, y + j, j < 1 ? far : mark); }
  else if (region === 0) for (let k = 0; k < 90; k++) { const [x, y] = [r() * VOID, r() * VOID]; for (let j = 0; j < 3 + r() * 5; j++) { wrap(x, y - j, k % 5 ? mark : far); wrap(x + 2 + j * 0.3, y - j * 0.7, mark); } }
  else for (let k = 0; k < 44; k++) { const [x, y, n] = [r() * VOID, r() * VOID, 3 + r() * 9]; for (let i = 0; i < n; i++) { wrap(x + i, y - Math.abs(i - n / 2) * 0.6, mark); if (k % 6 === 0) wrap(x + i, y, far); } }
  return p;
}
