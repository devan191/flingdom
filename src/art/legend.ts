/** Pictures for the opening: the story as it is told in villages, cut out of dark paper. */
import { makeRng } from '../sim/rng';
import { C } from './palette';
import { Px, bayer } from './px';

export const LW = 480;
export const LH = 204;
const INK = '#07050d';
const PAPER = '#120c20';
const RIM = '#2b1d45';

/** A sky that darkens upwards, in broken bands. */
function sky(p: Px, ramp: string[], low = LH): void {
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
    const v = Math.min(1, y / low) ** 1.4 * (ramp.length - 1) + (bayer(x, y) - 0.5) * 0.9;
    p.set(x, y, ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(v)))]);
  }
}
function stars(p: Px, n: number, low: number, seed: number): void {
  const r = makeRng(seed);
  for (let i = 0; i < n; i++) p.set(r() * p.w, r() * low, r() < 0.25 ? C.royal0 : C.royal2);
}
const spire = (p: Px, x: number, top: number, w: number, tall: number, foot: number, c = PAPER) => {
  p.rect(x, top, w, foot - top, c).rect(x, top, 1, foot - top, RIM).rect(x - 2, top, w + 4, 3, c);
  for (let j = 0; j < tall; j++) { const q = ((j / tall) * (w + 6)) / 2; p.rect(x + w / 2 - q, top - tall + j, q * 2, 1, c); }
};

const PICTURES = {
  /** The last castle there is, on the last rock there is. */
  edge(): Px {
    const p = new Px(LW, LH);
    sky(p, ['#080612', '#0e0a1c', '#181030', '#291843', '#48204d', '#7a3350'], 150);
    stars(p, 110, 100, 1);
    p.ball(330, 62, 40, 40, ['#efe4ce', '#d8c8bd', '#b9a5ad', '#8d7b95'], 0.6);
    for (const [x, y, s] of [[318, 50, 7], [344, 74, 9], [340, 44, 4]]) p.ball(x, y, s, s * 0.8, ['#bda9ad', '#cbbab4'], 0.7);
    for (let y = 150; y < LH; y++) for (let x = 0; x < LW; x++) p.set(x, y, Math.sin(x * 0.14 + y * 2.1) + Math.sin(x * 0.05 - y) > 1.25 - (Math.abs(x - 330) < 60 ? 0.9 : 0) ? (Math.abs(x - 330) < 60 ? '#8d6f86' : '#2c1c48') : '#110b22');
    for (let x = 60; x < 330; x++) { const t = (x - 60) / 270; const top = 128 + Math.sin(x / 7) * 2 + Math.sin(x / 2.3) + (t > 0.72 ? (t - 0.72) ** 2 * 900 : 0) - t * 12; p.rect(x, top, 1, LH, PAPER).rect(x, top, 1, 1, RIM); }
    for (let x = 0; x < 80; x++) p.rect(x, 134 + Math.sin(x / 9) * 3, 1, LH, PAPER);
    spire(p, 150, 84, 14, 22, 130); spire(p, 226, 78, 15, 26, 126); spire(p, 170, 58, 16, 32, 130); spire(p, 194, 40, 22, 44, 130);
    p.rect(146, 96, 98, 34, PAPER);
    for (let x = 146; x < 244; x += 6) p.rect(x, 93, 3, 3, PAPER);
    for (const [x, y] of [[156, 94], [176, 72], [176, 86], [203, 54], [203, 70], [203, 88], [232, 90], [160, 108], [186, 108], [220, 108]]) p.rect(x, y, 3, 6, C.gold2).rect(x, y, 3, 2, C.gold1);
    return p;
  },
  /** Roofs, with somebody awake under every one. */
  village(): Px {
    const p = new Px(LW, LH);
    const r = makeRng(5);
    for (const [base, c, size] of [[150, '#1a1130', 26], [176, PAPER, 36]] as const) for (let x = -10; x < LW; x += size + r() * 16) {
      const [w, h] = [size + r() * 12, 14 + r() * 16];
      const top = base - h;
      p.rect(x, top, w, LH, c);
      for (let j = 0; j < h * 0.8; j++) { const q = (j / (h * 0.8)) * (w / 2 + 4); p.rect(x + w / 2 - q, top - h * 0.8 + j, q * 2, 1, c); }
      if (r() < 0.6) p.rect(x + w * 0.7, top - h * 0.7, 4, 12, c);
      if (c === PAPER) for (let k = 6; k < w - 6; k += 11) if (r() < 0.75) p.rect(x + k, top + 8, 4, 5, C.gold2).rect(x + k + 1, top + 8, 1, 5, PAPER);
    }
    return p;
  },
  dusk(): Px { const p = new Px(LW, LH); sky(p, ['#12081c', '#260d2a', '#4b1431', '#812338', '#b8433f', '#e07b4c'], 170); stars(p, 40, 50, 9); return p; },
  /** As tall as a storm. */
  giant(): Px {
    const p = new Px(300, 190);
    for (let y = 60; y < 190; y++) { const w = 34 + ((y - 60) / 130) ** 0.6 * 112; for (let x = -w; x < w; x++) if (Math.abs(x) < w - 3 || bayer(x + 200, y) > 0.4) p.set(150 + x, y, INK); }
    p.ellipse(150, 52, 33, 36, INK);
    for (const s of [-1, 1]) for (let i = 0; i < 52; i++) { const t = i / 52; const w = 11 * (1 - t) + 1; p.rect(150 + s * (24 + Math.sin(t * 2) * 34) - w / 2, 36 - t * 34 + Math.sin(t * 3) * 7, w, 3, INK); }
    for (const x of [-16, -8, 0, 8, 16]) for (let j = 0; j < 16; j++) p.rect(150 + x - j / 4, 6 + Math.abs(x) / 4 + j, j / 2 + 1, 1, INK);
    for (const s of [-1, 1]) for (let i = 0; i < 13; i++) p.rect(150 + s * (6 + i), 50 - i * 0.55, 1, 3 + i * 0.3, i < 10 ? C.gold1 : C.coral);
    for (let i = -20; i <= 20; i++) p.rect(150 + i, 68 + Math.abs(i % 6) - (i * i) / 60, 1, 2, C.imp1);
    return p;
  },
  morning(): Px { const p = new Px(LW, LH); sky(p, ['#1a1636', '#2f2450', '#574070', '#93608a', '#d79290', '#f6cf9f'], 150); return p; },
  night(): Px { const p = new Px(LW, LH); sky(p, ['#080612', '#0d0a1e', '#151133', '#221a4b', '#352560'], 170); stars(p, 120, 130, 12); return p; },
  /** The hill that every hero walks up, and later on down again. */
  hill(): Px {
    const p = new Px(LW, LH);
    for (let x = 0; x < LW; x++) { const top = hillAt(x); p.rect(x, top, 1, LH, INK).rect(x, top, 1, 1, RIM); if (x % 5 === 0) p.rect(x, top - 2, 1, 2, INK); }
    spire(p, 420, 34, 10, 16, 80, INK); spire(p, 446, 28, 12, 22, 80, INK); p.rect(416, 46, 48, 40, INK);
    p.rect(449, 38, 3, 5, C.gold1).rect(424, 44, 2, 4, C.gold1);
    return p;
  },
  room(): Px {
    const p = new Px(LW, LH);
    sky(p, ['#0a0716', '#0e0a1e', '#140e29', '#1b1335'], LH);
    // A window as tall as the wall, and the weather behind it.
    for (let y = 14; y < 150; y++) for (let x = -52; x <= 52; x++) if (y > 52 || Math.hypot(x, y - 62) < 53) p.set(240 + x, y, bayer(x + 60, y) > 0.5 - y / 400 ? '#3a3a6c' : '#2a2a54');
    for (const x of [-52, -18, 17, 52]) p.rect(239 + x, 12, 3, 140, INK);
    for (const y of [52, 90, 128]) p.rect(188, y, 105, 2, INK);
    for (let y = 152; y < LH; y++) for (let x = 0; x < LW; x++) { const lit = Math.abs(x - 240) < 40 + (y - 152) * 1.5; p.set(x, y, y === 152 ? RIM : lit && bayer(x, y) > 0.55 ? '#2a2650' : '#0b0817'); }
    for (const x of [40, 104, 360, 424]) p.rect(x, 0, 16, 152, '#0b0817').rect(x, 0, 1, 152, RIM).rect(x - 3, 144, 22, 8, '#0b0817');
    return p;
  },
  /** The front of the castle, with a place for every window. */
  front(): Px {
    const p = new Px(LW, LH);
    sky(p, ['#080612', '#0c0919', '#131027', '#1b1536', '#251b44'], LH);
    stars(p, 70, 60, 31);
    p.rect(70, 66, 340, 140, PAPER);
    for (let x = 70; x < 410; x += 12) p.rect(x, 60, 7, 6, PAPER);
    for (const [x, t, w, s] of [[56, 48, 38, 28], [386, 48, 38, 28], [146, 40, 40, 30], [294, 40, 40, 30], [214, 24, 52, 22]]) spire(p, x, t, w, s, LH);
    const r = makeRng(8);
    for (let i = 0; i < 170; i++) { const [x, y] = [58 + r() * 364, 70 + r() * 130]; p.rect(x, y, 5 + r() * 5, 1, '#1b1330'); }
    p.ellipse(240, 184, 22, 26, INK).rect(218, 184, 45, 30, INK);
    for (const { x, y } of WINDOWS) p.rect(x - 1, y - 1, 8, 13, INK);
    return p;
  },
} as const;

export const hillAt = (x: number): number => 176 - (x / LW) ** 1.6 * 96 + Math.sin(x / 19) * 2;
/** Top left corners. The last one is the one that stays lit. */
export const WINDOWS = [[70, 70], [70, 106], [400, 70], [400, 106], [106, 92], [122, 92], [106, 130], [122, 130], [352, 92], [368, 92], [352, 130], [368, 130], [162, 62], [162, 98], [162, 134], [312, 62], [312, 98], [312, 134], [200, 120], [274, 120], [198, 90], [276, 90], [222, 90], [252, 90], [237, 120], [237, 52]].map(([x, y]) => ({ x, y }));

export type Picture = keyof typeof PICTURES;
export const drawPicture = (k: Picture): Px => PICTURES[k]();
export const PICTURE_NAMES = Object.keys(PICTURES) as Picture[];
