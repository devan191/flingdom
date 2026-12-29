import { ARENA_H, ARENA_W, GRASS, HORIZON, VIEW_H, VIEW_W } from '../config';
import { makeRng } from '../sim/rng';
import { C } from './palette';
import { blaze } from './fxart';
import { Px, bayer } from './px';

/** Layers are drawn a little wider than the screen so they can drift and shake. */
export const BLEED = 24;
export const LAYER_W = ARENA_W + BLEED * 2;
/** Menus are smaller than the battlefield: they show the same country, shifted by this much. */
export const INSET = { x: (ARENA_W - VIEW_W) / 2, y: GRASS - HORIZON };
/** Size of each layer and the screen y of its top edge in a battle. */
export const LAYERS = {
  sky: { w: LAYER_W, h: ARENA_H + 32, y: -16 },
  far: { w: 1500, h: 300, y: GRASS - 290 },
  hills: { w: 2000, h: 150, y: GRASS - 138 },
  ground: { w: 512, h: 110, y: GRASS - 8 },
};
type Rng = () => number;

function gradient(p: Px, bands: string[], end: number, curve = 1.15): void {
  for (let y = 0; y < p.h; y++) {
    const t = Math.pow(Math.min(1, y / end), curve) * (bands.length - 1);
    const i = Math.min(bands.length - 1, Math.floor(t));
    const next = bands[Math.min(bands.length - 1, i + 1)];
    const f = t - i;
    for (let x = 0; x < p.w; x++) p.data[y * p.w + x] = f > bayer(x, y) * 0.8 + 0.1 ? next : bands[i];
  }
}
function stars(p: Px, r: Rng, n: number, depth: number, bright: string, dim: string): void {
  for (let k = 0; k < n; k++) {
    const x = Math.floor(r() * p.w);
    const y = Math.floor(Math.pow(r(), 1.6) * depth);
    p.set(x, y, y < depth * 0.5 ? bright : dim);
    if (k % 17 === 0) p.set(x - 1, y, dim).set(x + 1, y, dim).set(x, y - 1, dim).set(x, y + 1, dim);
  }
}
function streaks(p: Px, r: Rng, n: number, y0: number, y1: number, pick: (y: number) => [string, string], size = 1): void {
  for (let k = 0; k < n; k++) {
    const cx = r() * p.w;
    const cy = y0 + r() * (y1 - y0);
    const [hi, lo] = pick(cy);
    for (let j = 0; j < (5 + r() * 5) * size; j++) p.rect(Math.round(cx + (r() - 0.5) * 80 * size), Math.round(cy) + j, Math.round((20 + r() * 60) * size), 1, j < 2 * size ? hi : lo);
  }
}
function cloud(p: Px, r: Rng, cx: number, cy: number, s: number, ramp: string[]): void {
  for (let k = 0; k < 7; k++) {
    const u = (k - 3) / 3;
    p.ball(cx + u * 34 * s + (r() - 0.5) * 8, cy - (1 - u * u) * 9 * s, (14 - Math.abs(u) * 5) * s, (9 - Math.abs(u) * 3) * s, ramp, 0.9);
  }
}

function ridge(p: Px, base: number, amp: number, seed: number, step: number, fill: string, lit: string | null, sun: number, cap?: string): number[] {
  const r = makeRng(seed);
  const pts = Array.from({ length: Math.ceil(p.w / step) + 2 }, () => base - r() * amp);
  const tops: number[] = [];
  for (let x = 0; x < p.w; x++) {
    const i = Math.floor(x / step);
    const f = (x % step) / step;
    const y = Math.round(pts[i] * (1 - f) + pts[i + 1] * f);
    tops.push(y);
    for (let k = Math.max(0, y); k < p.h; k++) p.data[k * p.w + x] = fill;
    const bright = pts[i + 1] < pts[i] === x > sun;
    if (lit && bright) for (let k = y; k < y + 20; k++) if (bayer(x, k) > (k - y) / 20 + 0.25) p.set(x, k, lit);
    if (cap && y < base - amp * 0.35) {
      const deep = (base - amp * 0.35 - y) * 0.6 + ((x * 7) % 5);
      for (let k = y; k < y + deep; k++) p.set(x, k, bright ? C.frost0 : bayer(x, k) > 0.5 ? cap : C.frost2);
    }
  }
  return tops;
}
function pines(p: Px, tops: number[], r: Rng, color: string, snow: string | null, gap = 20, tall = 18): void {
  for (let x = 6; x < p.w; x += 5 + Math.floor(r() * gap)) {
    const h = 12 + Math.floor(r() * tall);
    const y0 = tops[Math.min(x, p.w - 1)] - h + 4;
    for (let j = 0; j < h; j++) {
      const half = Math.floor((j % 6) / 2 + (j / h) * 5);
      p.rect(x - half, y0 + j, half * 2 + 1, 1, color);
      if (snow && j % 6 < 2) p.rect(x - half, y0 + j, Math.max(1, half), 1, snow);
    }
  }
}

/** The castle everyone is fighting over. Drawn in flat silhouette with lit windows. */
function castle(scale: number, wall: string, roof: string, light: string, flag: string | null, shade?: string): Px {
  const s = scale;
  const p = new Px(Math.ceil(112 * s), Math.ceil(182 * s));
  const box = (x: number, y: number, w: number, h: number, c: string) => p.rect(Math.round(x * s), Math.round((y + 12) * s), Math.max(1, Math.round(w * s)), Math.max(1, Math.round(h * s)), c);
  box(20, 46, 70, 124, wall);
  for (const [x, y, w] of [[14, 34, 14], [82, 30, 14], [34, 22, 12], [66, 26, 12], [47, 12, 18]]) {
    box(x, y, w, 170 - y, wall);
    if (shade) box(x + w * 0.65, y, w * 0.35, 170 - y, shade);
    const rows = Math.round((w / 2 + 3) * 1.6 * s);
    for (let j = 0; j < rows; j++) { const half = ((w / 2 + 2) * s * (j + 1)) / rows; p.rect((x + w / 2) * s - half, (y + 12) * s - rows + j + 1, half * 2, 1, roof); }
    box(x + w / 2 - 1, y + 7, 2, 4, light);
    if (scale > 1.4) { box(x + w / 2 - 1, y + 20, 2, 4, light); if (x % 4 === 2) box(x + w / 2 - 1, y + 34, 2, 4, light); }
  }
  for (let x = 20; x < 90; x += 6) box(x, 43, 3, 3, wall);
  for (const [x, y] of [[30, 60], [44, 66], [60, 62], [76, 68], [55, 36], [38, 80], [68, 84]]) box(x, y, 2, 4, light);
  if (scale > 1.4) { box(48, 96, 16, 30, C.ink); box(50, 92, 12, 4, C.ink); for (let i = 0; i < 4; i++) box(49 + i * 4, 94, 1, 32, wall); }
  if (flag) for (const [x, y] of [[56, -10], [21, 13], [89, 9], [40, 2], [72, 6]]) { const top = (y + 12) * s; p.rect(x * s, top, 1, 9 * s, C.cream1).rect(x * s + 1, top, 8 * s * 0.8, 4 * s * 0.9, flag); }
  return p;
}

// --- skies ----------------------------------------------------------------

function sky(region: number): Px {
  const { w, h } = LAYERS.sky;
  const p = new Px(w, h);
  const ground = GRASS + 16;
  // Suns and moons were placed for the smaller menu screen.
  const sun = () => p.from(INSET.x, INSET.y);
  const plain = () => p.from(0, 0);
  if (region === 0) {
    gradient(p, [C.night0, C.night1, C.plum, C.rose, C.coral, C.peach, C.butter], ground - 26);
    stars(p, makeRng(42), 220, 300, C.cream0, C.coral);
    sun();
    p.ellipse(330, 330, 58, 58, C.butter).ellipse(330, 330, 53, 53, C.cream0);
    for (const [y, n] of [[342, 1], [353, 2], [366, 3], [379, 5]]) p.rect(262, y, 136, n, C.peach);
    p.from(0, INSET.y);
    streaks(p, makeRng(5), 30, 20, 300, (y) => (y < 150 ? [C.rose, C.plum] : y < 235 ? [C.coral, C.rose] : [C.butter, C.coral]));
    plain();
  } else if (region === 1) {
    gradient(p, [C.night0, C.deep0, C.deep1, C.deep2, C.aur2, C.frost2], ground - 10, 1.4);
    stars(p, makeRng(9), 340, 380, C.frost0, C.frost3);
    // Curtains of aurora: bright hem, fading upwards.
    p.from(0, 60);
    const ribbons: [number, number, number, string[]][] = [[150, 34, 0, [C.aur0, C.aur1, C.aur2]], [215, 24, 2.1, [C.aur0, C.aur1, C.deep2]], [110, 20, 4, [C.lord0, C.lord1, C.lord2]]];
    for (const [base, amp, ph, col] of ribbons) for (let x = 0; x < w; x++) {
      const y0 = base + Math.sin(x / 120 + ph) * amp + Math.sin(x / 47 + ph * 2) * amp * 0.35;
      const len = 62 + Math.sin(x / 13 + ph) * 16 + Math.sin(x / 5) * 9;
      for (let j = 0; j < len; j++) {
        const v = 1 - j / len;
        if (v * 0.95 > bayer(x, Math.round(y0 - j)) + 0.12) p.set(x, y0 - j, j < 4 ? col[0] : v > 0.55 ? col[1] : col[2]);
      }
    }
    sun();
    p.ball(770, 100, 26, 26, [C.frost0, C.frost0, C.frost1, C.frost2]).ellipse(762, 92, 5, 5, C.frost1).ellipse(779, 108, 4, 4, C.frost1).ellipse(770, 113, 2, 2, C.frost1);
    plain();
  } else if (region === 2) {
    gradient(p, [C.storm0, C.storm1, C.storm2, C.sand2, C.sand1, C.gold1, C.gold0], ground - 40, 1.25);
    const r = makeRng(77);
    for (let k = 0; k < 13; k++) cloud(p, r, k * 104 - 10, 40 + r() * 26, 2.2 + r(), [C.storm2, C.storm1, C.storm1, C.storm0]);
    for (let k = 0; k < 11; k++) cloud(p, r, r() * w, 140 + r() * 130, 0.9 + r() * 0.7, [C.sand0, C.sand1, C.sand2, C.storm2]);
    // One honest fork of lightning, and rain far out at sea.
    sun();
    let [x, y] = [742, 78];
    for (let k = 0; k < 15; k++) { const [nx, ny] = [x + (r() - 0.45) * 22, y + 9 + r() * 9]; p.line(x, y, nx, ny, '#ffffff').line(x + 1, y, nx + 1, ny, C.gold0); if (k === 5) p.line(x, y, x - 26, y + 34, C.gold0).line(x - 26, y + 34, x - 22, y + 58, C.gold0); x = nx; y = ny; }
    for (let k = 0; k < 170; k++) { const rx = 80 + r() * 210; const ry = 110 + r() * 230; p.line(rx, ry, rx - 5, ry + 12, C.sand2); }
    p.ellipse(560, 366, 40, 40, C.gold0).ellipse(560, 366, 34, 34, '#ffffff');
    plain();
    // The sea.
    const sea = ground - 72;
    for (let yy = sea; yy < h; yy++) for (let xx = 0; xx < w; xx++) {
      const glint = Math.abs(xx - 560 - INSET.x) < 26 + (yy - sea) * 1.1;
      const wave = Math.sin(xx / (5 + (yy - sea) / 6) + yy * 2.1) + Math.sin(xx / 17 + yy);
      p.data[yy * w + xx] = glint && wave > 0.15 ? C.gold0 : wave > 1.25 ? C.sand1 : (yy - sea) / 90 > bayer(xx, yy) ? C.deep1 : C.deep2;
    }
    p.rect(0, sea, w, 1, C.gold0);
  } else {
    gradient(p, [C.ink, C.night0, C.lord3, C.night1, C.plum, C.lord2], ground - 20, 1.3);
    stars(p, makeRng(4), 420, 480, '#ffffff', C.lord0);
    sun();
    p.ellipse(700, 150, 78, 78, C.lord3).ellipse(700, 150, 66, 66, C.cream1).ball(700, 150, 62, 62, ['#ffffff', C.cream0, C.cream0, C.cream1, C.cream2], 0.8);
    for (const [x, y, q] of [[676, 130, 11], [722, 168, 14], [712, 116, 6], [682, 180, 7], [740, 136, 5]]) p.ellipse(x, y, q, q * 0.85, C.cream1).ellipse(x + 1, y + 1, q - 2, q * 0.85 - 2, C.cream2);
    const r = makeRng(31);
    for (const [x, y, q, a, b] of [[180, 96, 40, C.gold0, C.imp0], [330, 170, 28, C.glass0, C.glass1], [470, 74, 34, C.pink, C.coral], [890, 220, 24, C.gold0, C.gold1]] as [number, number, number, string, string][]) {
      for (let k = 0; k < 18; k++) { const t = (k / 18) * 6.283; for (let j = 0.35; j <= 1; j += 0.09) { const drop = j * j * q * 0.22; p.rect(x + Math.cos(t) * q * j, y + Math.sin(t) * q * j + drop, j > 0.85 ? 2 : 1, j > 0.85 ? 2 : 1, j > 0.62 ? a : b); } }
      for (let k = 0; k < 14; k++) p.set(x + (r() - 0.5) * q * 2, y + (r() - 0.4) * q * 2, a);
    }
    p.from(0, INSET.y);
    streaks(p, r, 15, 230, 400, () => [C.lord2, C.lord3], 1.3);
    plain();
  }
  return p;
}

// --- middle distance ------------------------------------------------------

function chimney(p: Px, x: number, base: number, w: number, h: number, body: string, lit: string, r: Rng): void {
  for (let j = 0; j < h; j++) { const half = w / 2 + (j / h) * 2; p.rect(x - half, base - h + j, half * 2, 1, body).rect(x + half - 2, base - h + j, 2, 1, lit); }
  p.rect(x - w / 2 - 2, base - h - 2, w + 4, 4, body).rect(x - w / 2 - 1, base - h - 3, w + 2, 1, C.imp0).rect(x - w / 2, base - h + 12, w, 2, C.storm2);
  for (let k = 0; k < 9; k++) p.ball(x + k * 8 + (r() - 0.5) * 6, base - h - 8 - k * 7, 5 + k * 1.3, 4 + k, [C.sand2, C.storm2, C.storm1, C.storm1], 0.9);
}
function ship(p: Px, x: number, y: number, s: number): void {
  for (let j = 0; j < 9 * s; j++) p.rect(x - (22 - j / s) * s, y + j, (44 - (j / s) * 2) * s, 1, j < 2 ? C.fur1 : C.storm0);
  for (const [dx, h] of [[-12, 30], [2, 38], [14, 26]]) {
    p.rect(x + dx * s, y - h * s, 1, h * s, C.storm0);
    for (let j = 0; j < h * s * 0.7; j++) { const half = (4 + Math.sin((j / (h * s * 0.7)) * 3.1) * 5) * s; p.rect(x + dx * s - half * 0.4, y - h * s * 0.92 + j, half * 1.4, 1, j % 9 === 8 ? C.sand2 : C.cream1); }
  }
  p.rect(x + 2 * s, y - 40 * s, 8 * s, 4 * s, C.blue1);
}

function far(region: number): Px {
  const { w, h } = LAYERS.far;
  const p = new Px(w, h);
  if (region === 0) {
    ridge(p, 215, 96, 9, 66, C.rose, C.coral, 330);
    p.blit(castle(1.35, C.plum, C.night1, C.butter, C.blue0), 220, 28);
    ridge(p, 240, 62, 23, 92, C.plum, C.rose, 330);
    // A lone windmill and a viaduct further along the road.
    const wx = 905; for (let j = 0; j < 52; j++) p.rect(wx - 7 - j * 0.12, 150 + j, 14 + j * 0.24, 1, C.night1);
    for (const a of [0.5, 2.07, 3.64, 5.21]) for (let k = 0; k < 30; k++) p.rect(wx + Math.cos(a) * k, 152 + Math.sin(a) * k, 2, 2, C.night1).set(wx + Math.cos(a) * k + 3, 152 + Math.sin(a) * k + 2, k % 3 ? C.night1 : C.plum);
    p.rect(wx - 1, 172, 3, 5, C.butter);
    for (let k = 0; k < 9; k++) { const x = 1120 + k * 34; p.rect(x, 176, 34, 9, C.night1).rect(x, 185, 7, 70, C.night1); for (let j = 0; j < 10; j++) { const half = 13.5 - Math.sqrt(Math.max(0, 182 - (10 - j) * (10 - j) * 1.8)); p.rect(x + 7, 185 + j, half, 1, C.night1).rect(x + 34 - half, 185 + j, half, 1, C.night1); } }
    ridge(p, 268, 26, 51, 120, C.night1, null, 0);
  } else if (region === 1) {
    ridge(p, 200, 165, 14, 74, C.frost3, C.frost2, 770, C.frost1);
    // An ice palace that is mostly spikes.
    for (const [x, b, hh] of [[600, 12, 130], [624, 16, 170], [652, 20, 205], [682, 15, 160], [706, 11, 118], [1180, 12, 120], [1206, 17, 160], [1232, 11, 104]]) {
      for (let j = 0; j < hh; j++) { const half = Math.min(b, j * 0.22 + 0.6); p.rect(x - half - 1, 250 - hh + j, half * 2 + 2, 1, C.deep1).rect(x - half, 250 - hh + j, half * 0.7, 1, C.glass0).rect(x - half * 0.3, 250 - hh + j, half * 0.7, 1, C.glass1).rect(x + half * 0.4, 250 - hh + j, half * 0.6, 1, C.glass2); if (j > 40 && j % 22 < 6) p.rect(x - 2, 250 - hh + j, 3, 1, C.gold0); }
    }
    ridge(p, 246, 80, 31, 96, C.frost4, C.frost3, 770, C.frost2);
    ridge(p, 280, 30, 12, 150, C.deep1, C.frost4, 770);
  } else if (region === 2) {
    const r = makeRng(3);
    for (const [x, s] of [[140, 1.5], [470, 0.9], [1130, 1.8], [1390, 1]]) ship(p, x, 236 + s * 6, s);
    // The foundry district.
    const roofline = (x0: number, x1: number, base: number) => { for (let x = x0; x < x1; ) { const bw = 24 + r() * 34; const bh = 30 + r() * 46; p.rect(x, base - bh, bw, bh + 80, C.storm0).rect(x, base - bh, bw, 1, C.sand2); if (r() < 0.6) for (let k = 0; k + 11 < bw; k += 12) for (let j = 0; j < 10; j++) p.rect(x + k + j, base - bh - 10 + j, 11 - j, 1, C.storm0); for (let k = 0; k < bw / 9 - 1; k++) for (let j = 0; j < bh / 14; j++) if (r() < 0.55) p.rect(x + 4 + k * 9, base - bh + 8 + j * 14, 4, 5, r() < 0.4 ? C.imp0 : C.gold1); x += bw + r() * 6; } };
    for (const [x, hh, ww] of [[640, 128, 16], [700, 165, 20], [778, 110, 14], [850, 145, 18], [955, 120, 15]]) chimney(p, x, 262, ww, hh, C.storm0, C.storm2, r);
    roofline(590, 1030, 262);
    p.rect(560, 262, 500, 40, C.storm0);
  } else {
    ridge(p, 236, 60, 8, 110, C.lord3, C.night1, 700);
    // Home, at last, in somebody else's colours.
    const big = castle(1.75, C.royal3, C.blue3, C.butter, C.gold1, C.royal4);
    p.blit(big, 560, 0);
    for (const [x, hh] of [[590, 56], [624, 68], [680, 68], [710, 56]]) { p.rect(x, 128, 12, hh, C.blue2).rect(x, 128, 2, hh, C.blue1).rect(x + 4, 144, 4, 9, C.gold1).rect(x, 128 + hh, 12, 2, C.gold1); for (let i = 0; i < 6; i++) p.rect(x + i, 130 + hh + i, 12 - i * 2, 1, C.blue2); }
    for (let x = 300; x < 1010; x++) if (x < 580 || x > 730) { const t = 206 + (x % 64 < 32 ? 0 : 0); p.rect(x, t - (x % 14 < 8 ? 7 : 0), 1, 100, C.royal4); if (x % 14 === 0) p.rect(x, t - 7, 1, 3, C.royal2); if (x % 40 === 20) p.rect(x, t + 16, 2, 5, C.butter); }
    for (const x of [300, 420, 860, 1000]) { p.rect(x - 14, 176, 28, 130, C.royal4).rect(x - 14, 176, 3, 130, C.royal3); for (let j = 0; j < 26; j++) p.rect(x - 17 * ((j + 1) / 26), 151 + j, 34 * ((j + 1) / 26), 1, C.blue3); p.rect(x - 1, 190, 3, 6, C.butter).rect(x, 138, 1, 14, C.cream2).rect(x + 1, 138, 10, 5, C.gold1); }
    ridge(p, 280, 22, 61, 140, C.night0, null, 0);
  }
  return p;
}

// --- hills ----------------------------------------------------------------

function hills(region: number): Px {
  const { w, h } = LAYERS.hills;
  const p = new Px(w, h);
  const r = makeRng(80 + region);
  if (region === 0) {
    const tops = ridge(p, 96, 42, 77, 130, C.night1, null, 0);
    pines(p, tops, r, C.night1, null, 22, 20);
    for (let k = 0; k < 9; k++) { const x = 120 + k * 215 + Math.floor(r() * 60); const y = tops[x]; p.rect(x, y - 10, 18, 14, C.night0).rect(x + 5, y - 6, 3, 4, C.butter); for (let j = 0; j < 8; j++) p.rect(x - 2 + j, y - 11 - j, 22 - j * 2, 1, C.night0); }
    ridge(p, 128, 16, 12, 170, C.night0, null, 0);
  } else if (region === 1) {
    const tops = ridge(p, 92, 40, 15, 140, C.frost3, C.frost2, 900);
    pines(p, tops, r, C.deep1, C.frost1, 26, 24);
    for (let x = 0; x < w; x++) p.rect(x, tops[x], 1, 2, C.frost0);
    const near = ridge(p, 130, 20, 19, 190, C.frost2, C.frost1, 900);
    for (let x = 0; x < w; x++) p.rect(x, near[x], 1, 2, C.frost0);
    pines(p, near, r, C.deep0, C.frost0, 90, 22);
  } else if (region === 2) {
    const tops = ridge(p, 112, 18, 44, 150, C.storm0, null, 0);
    // Dockside cranes, crates and lamps.
    for (const x of [150, 520, 840, 1240, 1660, 1880]) {
      const y = tops[x]; p.rect(x, y - 76, 5, 82, C.storm0).rect(x - 14, y - 78, 74, 4, C.storm0).line(x + 2, y - 92, x + 58, y - 77, C.storm0).line(x + 2, y - 92, x - 13, y - 77, C.storm0).rect(x + 1, y - 92, 3, 16, C.storm0).rect(x + 50, y - 75, 1, 30, C.sand3).rect(x + 44, y - 46, 13, 10, C.sand3).rect(x + 44, y - 46, 13, 1, C.sand1);
      for (let k = 0; k < 9; k++) p.line(x, y - 70 + k * 8, x + 5, y - 63 + k * 8, C.storm2);
    }
    for (let k = 0; k < 40; k++) { const x = Math.floor(r() * (w - 30)); const s = 8 + Math.floor(r() * 8); p.rect(x, tops[x] - s + 3, s, s, k % 3 ? C.storm1 : C.sand4).rect(x, tops[x] - s + 3, s, 1, C.sand2); }
    for (let k = 0; k < 14; k++) { const x = 60 + k * 142; p.rect(x, tops[x] - 28, 2, 30, C.storm0).rect(x - 2, tops[x] - 32, 6, 5, C.gold1).rect(x - 1, tops[x] - 31, 4, 3, C.gold0); }
    ridge(p, 134, 12, 70, 210, C.sand4, null, 0);
  } else {
    const tops = ridge(p, 108, 16, 91, 170, C.night0, null, 0);
    // Topiary the heroes ordered, and lamps they left on.
    for (let k = 0; k < 34; k++) {
      const x = 30 + k * 58 + Math.floor(r() * 14); const y = tops[x]; const q = k % 4;
      if (q === 0) p.rect(x - 1, y - 12, 3, 14, C.night0).ball(x, y - 16, 8, 8, [C.royal2, C.royal4, C.night0, C.night0]).ball(x, y - 29, 5, 5, [C.royal2, C.royal4, C.night0]);
      else if (q === 1) for (let j = 0; j < 34; j++) { const half = Math.floor(j * 0.25); p.rect(x - half, y - 32 + j, half * 2 + 1, 1, C.royal4).rect(x - half, y - 32 + j, Math.ceil(half * 0.5) + 1, 1, C.royal3); }
      else if (q === 2) { p.rect(x, y - 34, 2, 36, C.ink).rect(x - 3, y - 41, 8, 8, C.gold1).rect(x - 2, y - 40, 6, 6, C.gold0).rect(x - 4, y - 43, 10, 2, C.ink); }
      else p.rect(x - 12, y - 12, 24, 14, C.royal4).rect(x - 12, y - 12, 24, 1, C.royal2);
    }
    ridge(p, 134, 12, 17, 200, C.ink, null, 0);
  }
  return p;
}

// --- ground ---------------------------------------------------------------

function ground(region: number): Px {
  const { w, h } = LAYERS.ground;
  const p = new Px(w, h);
  const r = makeRng(3 + region);
  const [d0, d1, d2, d3] = [[C.dirt0, C.dirt1, C.dirt2, C.dirt3], [C.frost3, C.frost4, C.deep1, C.deep0], [C.sand2, C.sand3, C.sand4, C.storm0], [C.royal2, C.royal3, C.royal4, C.night0]][region];
  const turf = [[C.grass0, C.grass1, C.grass2, C.grass3], ['#ffffff', C.frost0, C.frost1, C.frost2], [C.sand0, C.sand1, C.sand2, C.sand3], [C.lord0, C.royal1, C.royal2, C.royal3]][region];
  const top = 8;
  for (let y = top; y < h; y++) for (let x = 0; x < w; x++) p.data[y * w + x] = (y - top) / 60 > bayer(x, y) ? ((y - top - 50) / 60 > bayer(x + 1, y) ? d3 : d2) : d1;
  if (region === 3) for (let y = top + 12; y < h; y += 14) { p.rect(0, y, w, 1, d3); for (let x = ((y / 14) | 0) % 2 ? 16 : 0; x < w; x += 32) p.rect(x, y, 1, 14, d3).rect(x + 1, y + 1, 30, 1, d0); }
  else for (let k = 0; k < 190; k++) { const y = top + 12 + Math.floor(r() * (h - 26)); p.rect(3 + Math.floor(r() * (w - 12)), y, 2 + Math.floor(r() * 5), 2 + (k % 9 === 0 ? 2 : 0), r() < 0.5 ? d0 : d3); }
  // Things people buried.
  if (region === 0) for (const [x, y] of [[120, 60], [390, 80]]) p.rect(x, y, 9, 2, C.cream3).rect(x - 1, y - 1, 2, 4, C.cream3).rect(x + 8, y - 1, 2, 4, C.cream3);
  if (region === 1) for (const x of [70, 210, 330, 460]) for (let j = 0; j < 22; j++) p.rect(x + j * 0.4, 40 + j, 7 - j * 0.3, 1, j % 5 ? C.frost2 : C.glass1);
  if (region === 2) for (const [x, y] of [[90, 52], [300, 74], [440, 46]]) p.ball(x, y, 4, 4, [C.gold0, C.gold1, C.gold2, C.gold3]);
  for (let x = 0; x < w; x++) {
    const d = 5 + Math.floor(r() * 4) + (region === 1 ? 3 : 0);
    for (let y = 0; y < d; y++) p.set(x, top + y, y === 0 ? turf[0] : y < 3 ? turf[1] : y < d - 2 ? turf[2] : turf[3]);
    if (region !== 1 && r() < (region === 2 ? 0.1 : 0.2)) p.rect(x, top - 1 - Math.floor(r() * 3), 1, 4, r() < 0.5 ? turf[0] : turf[1]);
  }
  return p;
}

export type LayerName = keyof typeof LAYERS;
export function drawLayer(name: LayerName, region: number): Px {
  return name === 'sky' ? sky(region) : name === 'far' ? far(region) : name === 'hills' ? hills(region) : ground(region);
}

// --- full screen backdrops ------------------------------------------------

/** The lord's camp: a patched tent, a fire, and a throne made of crates. */
export function drawCamp(): Px {
  const p = new Px(VIEW_W, VIEW_H);
  const r = makeRng(66);
  gradient(p, [C.ink, C.night0, C.night0, C.night1, C.plum, C.rose, C.coral], 420, 1.7);
  stars(p, r, 240, 300, C.cream0, C.lord1);
  p.ball(150, 86, 24, 24, [C.cream0, C.cream0, C.cream1, C.cream2]).ellipse(142, 80, 4, 4, C.cream1).ellipse(158, 94, 5, 4, C.cream1);
  const strip = new Px(VIEW_W, 260);
  ridge(strip, 170, 90, 21, 80, C.plum, C.rose, 900);
  strip.blit(castle(1.1, C.lord3, C.blue3, C.butter, C.blue0), 420, 0);
  ridge(strip, 190, 46, 33, 110, C.night1, C.plum, 900);
  const tops = ridge(strip, 226, 30, 40, 150, C.night0, null, 0);
  pines(strip, tops, r, C.night0, null, 16, 26);
  p.blit(strip, 0, 160);
  // Clearing.
  for (let y = 384; y < VIEW_H; y++) for (let x = 0; x < VIEW_W; x++) {
    const fire = Math.hypot((x - 640) / 2.7, (y - 442) * 1.25);
    const v = fire / 118 + (bayer(x, y) - 0.5) * 0.35;
    p.data[y * VIEW_W + x] = v < 0.3 ? C.fur0 : v < 0.55 ? C.dirt0 : v < 0.85 ? C.dirt1 : v < 1.3 ? C.dirt2 : C.dirt3;
  }
  for (let x = 0; x < VIEW_W; x++) { const d = 3 + Math.floor(r() * 5); p.rect(x, 384 - d + 3, 1, d + 2, x > 480 && x < 800 ? C.grass2 : C.grass3); }
  for (let k = 0; k < 130; k++) { const [x, y] = [r() * VIEW_W, 400 + r() * 130]; p.rect(x, y, 2 + r() * 4, 2, r() < 0.5 ? C.dirt3 : C.dirt0); }
  // Tent, lit from inside, badly patched.
  const t = new Px(260, 190);
  for (let j = 0; j < 170; j++) {
    const half = 8 + j * 0.66;
    for (let i = -half; i <= half; i++) {
      const u = i / half;
      const stripe = Math.floor((u + 1) * 4.5) % 2 === 0;
      const lit = u > 0.35;
      t.set(120 + i, 14 + j, stripe ? (lit ? C.imp1 : u < -0.5 ? C.imp3 : C.imp2) : lit ? C.cream1 : u < -0.5 ? C.cream4 : C.cream3);
    }
  }
  for (let j = 0; j < 112; j++) { const half = j * 0.3; for (let i = -half; i <= half; i++) t.set(132 + i, 72 + j, Math.abs(i) > half - 3 ? C.imp3 : bayer(132 + i | 0, 72 + j) < 0.4 + j / 300 ? C.gold1 : C.gold2); }
  t.rect(126, 150, 14, 34, C.wood3).rect(122, 146, 22, 5, C.wood2);
  for (const [x, y, c] of [[70, 118, C.lord1], [168, 110, C.glass2], [92, 70, C.gold2]] as const) { t.rect(x, y, 18, 15, c); for (let i = 0; i < 18; i += 4) t.rect(x + i, y - 1, 2, 1, C.cream0).rect(x + i, y + 15, 2, 1, C.cream0); }
  t.rect(119, 0, 3, 18, C.wood1).rect(122, 1, 20, 9, C.lord2).rect(122, 1, 20, 1, C.lord0).rect(128, 3, 2, 3, C.gold1).rect(133, 3, 2, 3, C.gold1);
  t.outline(C.ink, true);
  p.blit(t, 118, 236);
  p.line(80, 440, 190, 330, C.cream3).line(400, 440, 300, 330, C.cream3).rect(76, 434, 5, 12, C.wood2).rect(400, 434, 5, 12, C.wood2);
  // Throne of crates, with a cushion he insists is velvet.
  const th = new Px(120, 130);
  const crate = (x: number, y: number, w: number, h: number) => { th.rect(x, y, w, h, C.wood1).rect(x, y, w, 3, C.wood0).rect(x, y + h - 3, w, 3, C.wood2).rect(x, y, 3, h, C.wood0).rect(x + w - 3, y, 3, h, C.wood2); for (let k = 0; k < 3; k++) th.line(x + 4 + k, y + h - 5, x + w - 7 + k, y + 4, k ? C.wood2 : C.wood3); };
  crate(14, 84, 44, 42); crate(58, 84, 44, 42); crate(20, 44, 38, 40); crate(58, 44, 38, 40); crate(34, 8, 46, 36); crate(4, 62, 16, 22); crate(96, 62, 16, 22);
  th.ball(58, 80, 30, 7, [C.lord0, C.lord1, C.lord2, C.lord3]).rect(26, 78, 4, 6, C.gold1).rect(87, 78, 4, 6, C.gold1);
  th.art(26, 0, ['c.......', 'cc......', '.cce....', '..ccee..', '...ceett'], { c: C.cream0, e: C.cream1, t: C.cream3 }).art(80, 0, ['.......c', '......cc', '....cce.', '..ccee..', 'ttcee...'], { c: C.cream0, e: C.cream1, t: C.cream3 });
  p.blit(th.outline(C.ink), 800, 330);
  // Campfire and a pot of something.
  for (let k = 0; k < 9; k++) { const a = (k / 9) * 6.283; p.ball(640 + Math.cos(a) * 30, 452 + Math.sin(a) * 9, 6, 4.5, [C.cream2, C.cream3, C.cream4]); }
  for (const [x0, x1] of [[616, 660], [664, 620]]) for (let k = 0; k < 6; k++) p.line(x0, 442 + k, x1, 452 + k, k < 2 ? C.wood1 : C.wood3);
  blaze(p, 640, 450, 44, 68, 0.15);
  for (let k = 0; k < 34; k++) p.rect(640 + (r() - 0.5) * 90, 376 - r() * 150, r() < 0.3 ? 2 : 1, r() < 0.3 ? 2 : 1, r() < 0.5 ? C.gold1 : C.imp0);
  // Signpost with priorities.
  p.rect(516, 372, 6, 74, C.wood2).rect(516, 372, 2, 74, C.wood0);
  for (const [y, d, c] of [[380, 1, C.wood1], [398, -1, C.wood1]] as const) { p.rect(d > 0 ? 500 : 484, y, 50, 13, C.ink).rect(d > 0 ? 501 : 485, y + 1, 48, 11, c).rect(d > 0 ? 501 : 485, y + 1, 48, 2, C.wood0).rect(d > 0 ? 508 : 492, y + 6, 30, 2, C.cream0); }
  return p;
}

/** A hand-drawn campaign map on scorched parchment, ready for nodes on top. */
export function drawMapPaper(): Px {
  const p = new Px(VIEW_W, VIEW_H);
  const r = makeRng(12);
  const paper = [C.cream1, C.cream2, C.cream3, C.fur1, C.fur2];
  const knots = Array.from({ length: 80 }, () => r() * 9);
  const wob = (v: number, o: number) => { const i = v / 13 + o; const k = Math.floor(i); const f = i - k; return knots[k % 80] * (1 - f) + knots[(k + 1) % 80] * f + (((v * 7919) >> 3) % 3) * 0.5; };
  for (let y = 0; y < VIEW_H; y++) for (let x = 0; x < VIEW_W; x++) {
    const edge = Math.min(x - 12 - wob(y, 0), VIEW_W - 12 - wob(y, 31) - x, y - 10 - wob(x, 7), VIEW_H - 10 - wob(x, 52) - y);
    if (edge < 0) { p.data[y * VIEW_W + x] = (x + y) % 32 < 2 || (x - y + 960) % 32 < 2 ? C.night1 : C.night0; continue; }
    const blot = Math.sin(x / 61) * Math.sin(y / 47) + Math.sin((x + y) / 90);
    const v = Math.max(0, 1 - edge / 60) * 2.6 + 0.45 + blot * 0.28 + (bayer(x, y) - 0.5) * 0.7;
    p.data[y * VIEW_W + x] = edge < 2 ? C.ink : paper[Math.max(0, Math.min(4, Math.floor(v)))];
  }
  const ink = C.cream3;
  const mountain = (x: number, y: number, s: number) => { p.line(x - s, y, x, y - s * 1.1, ink).line(x, y - s * 1.1, x + s, y, ink); for (let k = 1; k < 5; k++) p.line(x + k * s * 0.16, y - s * 1.1 + k * s * 0.18, x + k * s * 0.13, y - s * 0.2, ink); };
  const tree = (x: number, y: number) => { p.line(x, y, x, y - 4, ink).line(x - 4, y - 4, x, y - 13, ink).line(x, y - 13, x + 4, y - 4, ink).line(x - 4, y - 4, x + 4, y - 4, ink); };
  for (let k = 0; k < 24; k++) mountain(66 + k * 31 + r() * 14, 78 + (k % 3) * 15 + r() * 8, 11 + r() * 12);
  for (let k = 0; k < 64; k++) tree(56 + (k % 32) * 27 + r() * 16, (k < 32 ? 452 : 482) + r() * 16);
  for (let k = 0; k < 14; k++) { const [x, y] = [70 + r() * 820, 160 + r() * 230]; for (let i = 0; i < 18; i++) p.set(x + i, y + Math.sin(i * 0.9) * 1.6, ink); }
  // Compass rose: eight split points inside a ring.
  const [ox, oy] = [876, 92];
  for (let a = 0; a < 200; a++) { const t = (a / 200) * 6.283; p.set(ox + Math.cos(t) * 24, oy + Math.sin(t) * 24, C.fur1); if (a % 5 < 3) p.set(ox + Math.cos(t) * 27, oy + Math.sin(t) * 27, ink); }
  for (const long of [false, true]) for (let y = -36; y <= 36; y++) for (let x = -36; x <= 36; x++) {
    const [u, v] = long ? [Math.abs(x), Math.abs(y)] : [Math.abs(x + y) * 0.9, Math.abs(x - y) * 0.9];
    const [lo, hi] = [Math.min(u, v), Math.max(u, v)];
    if (hi + lo * 4.5 > (long ? 36 : 25)) continue;
    const dark = long ? (Math.abs(x) > Math.abs(y) ? x * y > 0 : x * y < 0) : Math.abs(x) > Math.abs(y);
    p.set(ox + x, oy + y, dark ? C.fur2 : long && y < -Math.abs(x) ? C.imp1 : C.cream0);
  }
  p.ball(ox, oy, 4, 4, [C.gold0, C.gold1, C.gold2]);
  return p;
}
