import { makeRng } from '../sim/rng';
import { C } from './palette';
import { Px, bayer } from './px';

const VOID = '#07050d';
const PITCH = '#0d0917';
const DUSK = ['#0a0714', '#0f0a1c', '#160f28', '#1f1433', '#2c193d', '#3d1d42', '#541f40'];
/** Where the only light in the castle is, so the title can make it breathe. */
export const LONE_WINDOW = { x: 797, y: 203, w: 8, h: 14 };
/** And where all of the others are, for when there is somebody in. */
export const DARK_WINDOWS = [[704, 262], [752, 200], [752, 232], [797, 160], [862, 236], [905, 246], [740, 280], [820, 280], [860, 282]] as const;

/** The opening picture: his castle on the cliff, a dead tree, a grave, and nobody at home. */
export function drawGloom(): Px {
  const p = new Px(960, 540);
  const r = makeRng(404);
  for (let y = 0; y < 540; y++) for (let x = 0; x < 960; x++) {
    const v = Math.min(DUSK.length - 1, (Math.max(0, y - 40) / 360) ** 1.5 * (DUSK.length - 1) + (bayer(x >> 1, y >> 1) - 0.5) * 0.9);
    p.data[y * 960 + x] = DUSK[Math.max(0, Math.round(v))];
  }
  for (let k = 0; k < 90; k++) p.rect(r() * 960, r() * 230, r() < 0.15 ? 2 : 1, 1, r() < 0.3 ? C.royal0 : C.royal2);
  // A moon too big to be kind.
  p.ball(842, 150, 104, 104, ['#8d83a8', '#81779d', '#746a90', '#635a7f', '#4b4366'], 0.6);
  for (const [x, y, s] of [[806, 114, 16], [868, 92, 10], [884, 180, 20], [818, 200, 12], [776, 164, 8]]) p.ball(x, y, s, s * 0.8, ['#5d5478', '#685e84', '#746a90'], 0.7);
  // Clouds in long torn strips.
  for (let k = 0; k < 26; k++) {
    const [cx, cy, len] = [r() * 960, 60 + r() * 270, 60 + r() * 190];
    for (let i = -len; i < len; i++) { const h = (1 - Math.abs(i) / len) * (3 + r() * 5); for (let j = -h; j < h; j++) if (bayer((cx + i) >> 1, (cy + j) >> 1) < 0.62) p.set(cx + i, cy + j, k % 3 ? '#1a1230' : '#251738'); }
  }
  const ridge = (base: number, tall: number, seed: number, c: string) => {
    const q = makeRng(seed);
    const ks = [1, 2.3, 4.1, 9, 17].map((f) => [f, q() * 7, 1 / f]);
    for (let x = 0; x < 960; x++) { const v = ks.reduce((s, [f, o, a]) => s + Math.sin((x / 960) * f * 6 + o) * a, 0); p.rect(x, base - v * tall, 1, 540, c); }
  };
  ridge(392, 24, 3, '#1c1230');
  // The cliff, and the castle that used to be his.
  for (let x = 560; x < 960; x++) { const t = (x - 560) / 400; const top = 470 - 170 * Math.min(1, t * 2.3) ** 0.7 + Math.sin(x / 9) * 4 + Math.sin(x / 3.1) * 2; p.rect(x, top, 1, 540, PITCH); if (r() < 0.2) p.rect(x, top + 4 + r() * 90, 1, 6 + r() * 20, '#171026'); }
  const tower = (x: number, top: number, w: number, spire: number, broken = false) => {
    p.rect(x, top, w, 320 - top, PITCH).rect(x, top, 2, 320 - top, '#20163a');
    p.rect(x - 4, top, w + 8, 7, PITCH);
    for (let i = -4; i < w + 4; i += 8) p.rect(x + i, top - 6, 5, 6, PITCH);
    if (broken) { for (let i = 0; i < w; i++) p.rect(x + i, top - 8, 1, 8 + r() * 26, null as unknown as string); for (let i = 0; i < w; i++) for (let j = top - 8; j < top + 34; j++) if (!p.get(x + i, j)) p.set(x + i, j, p.get(x - 8, j)); return; }
    for (let j = 0; j < spire; j++) { const q = ((j / spire) * (w + 10)) / 2; p.rect(x + w / 2 - q, top - 6 - spire + j, q * 2, 1, PITCH); }
    p.rect(x + w / 2, top - 22 - spire, 1, 18, PITCH);
  };
  tower(690, 236, 30, 40); tower(890, 214, 34, 46); tower(736, 168, 34, 62); tower(846, 184, 28, 0, true); tower(778, 130, 46, 88);
  p.rect(700, 256, 220, 70, PITCH);
  for (let i = 700; i < 920; i += 12) p.rect(i, 249, 7, 8, PITCH);
  for (const [x, y] of DARK_WINDOWS) p.rect(x, y, 6, 11, VOID).rect(x + 1, y - 1, 4, 1, VOID);
  p.rect(LONE_WINDOW.x, LONE_WINDOW.y, LONE_WINDOW.w, LONE_WINDOW.h, C.gold2);
  ridge(446, 15, 8, '#110b1e');
  // The near hill, where the grave is.
  for (let x = 0; x < 960; x++) { const top = 432 + ((x - 170) / 74) ** 2 * (x < 170 ? 1.2 : 0.75) + Math.sin(x / 13) * 2; const at = Math.min(500, top); p.rect(x, at, 1, 540, VOID); p.rect(x, at, 1, 2, '#1d1530'); const g = 2 + r() * 7; p.rect(x, at - g, 1, g, VOID); }
  // A dead tree, bent by a hundred years of the same wind.
  const limb = (x: number, y: number, a: number, len: number, w: number): void => {
    let [cx, cy, d] = [x, y, a];
    for (let i = 0; i < len; i++) { cx += Math.cos(d); cy += Math.sin(d); d += (r() - 0.46) * 0.16; const q = w * (1 - (i / len) * 0.6); p.rect(cx - q / 2, cy - q / 2, Math.max(1, q), Math.max(1, q), VOID); if (w > 1.3 && i > len * 0.3 && r() < 0.075) limb(cx, cy, d + (r() < 0.5 ? -0.8 : 0.7), len * 0.55, w * 0.55); }
  };
  limb(44, 452, -1.35, 190, 15);
  limb(47, 380, -0.7, 130, 7);
  limb(46, 350, -2.1, 90, 6);
  return p;
}

/** The title, cut in bone and left out in the rain. */
export function drawBoneLogo(glyphs: { w: number; x: number; rows: number[] }[], scale: number): Px {
  const width = glyphs.reduce((s, g) => s + (g.w + 1) * scale, 0);
  const face = new Px(width + 12, 7 * scale + 30);
  const r = makeRng(31);
  const ramp = ['#f4ecdf', '#e6dbd0', '#cfc1c2', '#aa9bb0', '#80719a', '#584a7a', '#3a2f5a'];
  let x = 6;
  for (const g of glyphs) {
    const on = (i: number, j: number) => j >= 0 && j < 7 && i >= 0 && i < g.w && !!((g.rows[j] >> (4 - g.x - i)) & 1);
    for (let j = 0; j < 7 * scale; j++) for (let i = 0; i < g.w * scale; i++) {
      const [gi, gj] = [Math.floor(i / scale), Math.floor(j / scale)];
      if (!on(gi, gj)) continue;
      const v = Math.max(0, Math.min(6, Math.floor((j / (7 * scale)) * 7 + bayer(i >> 1, j >> 1) - 0.5)));
      face.set(x + i, 6 + j, ramp[v]);
      if (!on(gi, gj - 1) && j % scale < 2) face.set(x + i, 6 + j, '#ffffff');
    }
    // Cracks, and the paint running down.
    for (let k = 0; k < 5; k++) { let [cx, cy] = [x + r() * g.w * scale, 6 + r() * 6 * scale]; for (let q = 0; q < scale * 1.3; q++) { if (face.get(Math.round(cx), Math.round(cy))) face.set(cx, cy, '#2a1f45'); cx += r() < 0.5 ? 1 : -0.6; cy += 1; } }
    for (let i = 0; i < g.w * scale; i += 2) if (on(Math.floor(i / scale), 6) && r() < 0.24) face.rect(x + i, 6 + 7 * scale, 2, 3 + r() * 15, ramp[6]);
    x += (g.w + 1) * scale;
  }
  return face.outline(VOID, true).outline(VOID);
}
