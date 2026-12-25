import { makeRng } from '../sim/rng';
import { C } from './palette';
import { Px, bayer } from './px';

const W = '#ffffff';

export function drawPuff(frame: number): Px {
  const p = new Px(20, 20);
  const r = [5, 7, 6, 4][frame];
  const blobs = [[-3, 1], [3, 1], [0, -2], [1, 3]];
  if (frame < 2) for (const [x, y] of blobs) p.ball(9.5 + x, 9.5 + y, r * 0.65, r * 0.65, [C.cream0, C.cream1, C.cream2]);
  else for (const [x, y] of blobs) p.ellipse(9.5 + x * (frame + 0.4) * 0.7, 9.5 + y * (frame + 0.4) * 0.7, r * 0.42, r * 0.42, frame === 2 ? C.cream1 : C.cream2);
  return p;
}

export function drawFireball(frame: number): Px {
  const p = new Px(32, 32);
  const r = [9, 14, 15, 14, 11][frame];
  const ramps = [[W], [W, C.gold0, C.gold1], [C.gold0, C.gold1, C.imp0, C.imp1], [C.imp0, C.imp1, C.imp2, C.plum], [C.plum, C.night1]];
  const rnd = makeRng(frame + 5);
  const lobe = r * (frame > 2 ? 0.3 : 0.45);
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2 + frame;
    const d = (r - lobe) * (0.8 + 0.2 * rnd());
    p.ball(15.5 + Math.cos(a) * d, 15.5 + Math.sin(a) * d, lobe, lobe, ramps[frame], 0.6);
  }
  if (frame < 3) p.ball(15.5, 15.5, r * 0.75, r * 0.75, ramps[frame], 0.6);
  return p;
}

export function drawCoin(frame: number): Px {
  return new Px(9, 9).ball(4, 4, [3, 2, 0.6, 2][frame], 3, [C.gold0, C.gold1, C.gold2]).outline(C.ink);
}

export function drawFlag(frame: number): Px {
  const p = new Px(20, 24).rect(1, 1, 1, 22, C.cream2);
  for (let x = 2; x < 17; x++) {
    const dy = Math.round(Math.sin((x + frame * 4) / 2.6) * (x / 12));
    const notch = x > 13 ? x - 13 : 0; // swallowtail
    p.rect(x, 3 + dy, 1, 8, x % 7 === 0 ? C.blue2 : C.blue1);
    if (notch) p.rect(x, 7 + dy - notch, 1, notch * 2, null);
    if (x > 5 && x < 10) p.rect(x, 5 + dy, 1, 3, C.gold1);
  }
  return p.outline(C.ink);
}

/** Licking flames: a few teardrop tongues, hottest at the root. `t` is the phase, 0..1. */
export function blaze(p: Px, cx: number, base: number, w: number, h: number, t: number): Px {
  const tau = Math.PI * 2;
  const tongues = [[0, 1, 0.62, 0], [-0.3, 0.62, 0.42, 2.1], [0.32, 0.72, 0.42, 4.2]];
  for (let y = 0; y < h; y++) for (let x = Math.floor(-w / 2) - 2; x <= w / 2 + 2; x++) {
    let heat = 0;
    for (const [ox, tall, wide, ph] of tongues) {
      const v = y / (h * tall * (0.88 + 0.12 * Math.sin(t * tau + ph)));
      if (v >= 1) continue;
      const mid = ox * w * (1 - v * 0.35) + Math.sin(v * 3.2 - t * tau + ph) * v * w * 0.13;
      const half = w * wide * Math.pow(1 - v, 0.8) * Math.min(1, 0.72 + v * 1.6);
      heat = Math.max(heat, (1 - Math.abs(x - mid) / half) * (1 - v * 0.55));
    }
    if (heat > 0.02) p.set(cx + x, base - y, heat > 0.8 ? W : heat > 0.56 ? C.gold0 : heat > 0.34 ? C.gold1 : heat > 0.16 ? C.imp0 : C.imp1);
  }
  return p;
}
export const drawFire = (frame: number): Px => blaze(new Px(16, 20), 7.5, 19, 12, 20, frame / 4);

export function drawFrostlay(): Px {
  const p = new Px(16, 16);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const v = (x + y) % 16;
    if (v < 2) p.set(x, y, W);
    else if (v < 5 && bayer(x, y) > 0.3) p.set(x, y, C.frost1);
    else if (bayer(x, y) > 0.72) p.set(x, y, C.glass1);
  }
  return p.set(11, 3, W).set(10, 4, W).set(12, 4, W).set(11, 5, W);
}

export function drawShield(): Px {
  const p = new Px(44, 44);
  for (let y = 0; y < 44; y++) for (let x = 0; x < 44; x++) {
    const d = Math.hypot(x - 21.5, y - 21.5);
    if (d > 21.5) continue;
    if (d > 20) p.set(x, y, C.gold0);
    else if (d > 18.5) p.set(x, y, C.gold1);
    else if (d > 14 && bayer(x, y) > 1.15 - (d - 14) / 5) p.set(x, y, C.butter);
  }
  for (let a = 3.5; a < 4.4; a += 0.05) p.rect(21.5 + Math.cos(a) * 15.5, 21.5 + Math.sin(a) * 15.5, 2, 2, W);
  return p.rect(31, 32, 2, 2, W);
}

export function drawBone(): Px {
  return new Px(16, 9).rect(4, 3, 8, 3, C.cream0).rect(4, 5, 8, 1, C.cream2)
    .rect(1, 1, 3, 3, C.cream0).rect(1, 5, 3, 3, C.cream1).rect(12, 1, 3, 3, C.cream0).rect(12, 5, 3, 3, C.cream1).outline(C.ink);
}
export const drawCannonball = (): Px => new Px(20, 20).ball(9.5, 9.5, 8, 8, [C.steel1, C.steel3, C.night1, C.night0, C.ink]).rect(5, 5, 3, 2, W)
  .rect(8, 9, 2, 3, C.gold1).rect(12, 9, 2, 3, C.gold1).rect(9, 14, 4, 1, C.gold1).outline(C.ink);
/** Points right. */
export const drawArrow = (): Px => new Px(20, 7).rect(2, 3, 13, 1, C.wood0)
  .art(14, 1, ['s..', 'Ss.', 'Sss', 'Ss.', 's..'], { s: C.steel0, S: C.steel2 })
  .art(1, 1, ['rr..', '.rR.', '....', '.rR.', 'rr..'], { r: C.imp1, R: C.imp2 }).outline(C.ink);
export const drawSpark = (): Px => new Px(9, 9).rect(4, 0, 1, 9, C.gold0).rect(0, 4, 9, 1, C.gold0).rect(3, 3, 3, 3, W);
export const drawEmber = (): Px => new Px(5, 5).ball(2, 2, 2, 2, [C.gold0, C.gold1, C.imp0]);

export function drawVoid(frame: number): Px {
  const p = new Px(64, 64);
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
    const [dx, dy] = [x - 31.5, y - 31.5];
    const d = Math.hypot(dx, dy);
    if (d > 31) continue;
    const arm = Math.sin(Math.atan2(dy, dx) * 3 + d * 0.32 + frame * 1.57);
    const v = arm * 0.5 + 0.5 - Math.max(0, d - 18) / 15 + (bayer(x, y) - 0.5) * 0.35;
    if (d < 11) p.set(x, y, C.ink);
    else if (d < 13) p.set(x, y, C.glow);
    else if (v > 0.8) p.set(x, y, C.lord0);
    else if (v > 0.6) p.set(x, y, C.lord1);
    else if (v > 0.4) p.set(x, y, C.lord2);
    else if (v > 0.22) p.set(x, y, C.lord3);
  }
  return p;
}

/** The Demon Hand: a spectral gauntlet with claws, trailing smoke at the wrist. */
export function drawHand(pose: 'open' | 'grab' | 'ready'): Px {
  const p = new Px(44, 46);
  const ramp = [C.glow, C.lord0, C.lord0, C.lord1, C.lord2, C.lord3];
  const seg = (x: number, y: number, r: number) => p.ball(x, y, r, r, ramp, 0.5);
  const claw = (x: number, y: number, dx: number, dy: number) => { for (let i = 0; i < 6; i++) p.rect(x + dx * i, y + dy * i, i < 2 ? 3 : i < 4 ? 2 : 1, i < 2 ? 3 : i < 4 ? 2 : 1, i < 3 ? C.cream1 : W); };
  const finger = (pts: [number, number][], r: number, cx: number, cy: number) => {
    const [ex, ey] = pts[pts.length - 1];
    claw(ex - 1, ey - 1, cx, cy);
    for (let s = 0; s < pts.length - 1; s++) for (let t = 0; t <= 1; t += 0.2) seg(pts[s][0] + (pts[s + 1][0] - pts[s][0]) * t, pts[s][1] + (pts[s + 1][1] - pts[s][1]) * t, r - s * 0.4);
  };
  // Smoke instead of a wrist.
  for (let y = 33; y < 46; y++) for (let x = 6; x < 38; x++) {
    const half = 8.5 - (y - 33) * 0.35 + Math.sin(y * 0.9 + (pose === 'ready' ? 2 : 0)) * 1.6;
    if (Math.abs(x - 21.5 - Math.sin(y * 0.6) * 1.5) < half && bayer(x, y) > (y - 34) / 12) p.set(x, y, bayer(x + 1, y) > 0.5 ? C.lord1 : C.lord2);
  }
  if (pose === 'open') {
    finger([[13, 24], [6, 17], [5, 10]], 3.2, -0.1, -0.9);
    finger([[17, 20], [14, 10], [15, 6]], 3.3, 0.1, -0.9);
    finger([[24, 20], [26, 9], [26, 6]], 3.3, 0.1, -0.9);
    finger([[30, 23], [36, 13], [36, 10]], 3.1, 0.2, -0.9);
    finger([[31, 30], [38, 27], [40, 23]], 3.2, 0.2, -0.8);
  } else if (pose === 'ready') {
    finger([[13, 24], [7, 17], [9, 11]], 3.2, 0.5, -0.7);
    finger([[17, 20], [14, 11], [18, 7]], 3.3, 0.6, -0.5);
    finger([[24, 20], [27, 10], [25, 7]], 3.3, -0.1, -0.7);
    finger([[30, 23], [36, 15], [34, 11]], 3.1, -0.5, -0.7);
    finger([[31, 30], [38, 26], [38, 21]], 3.2, -0.5, -0.7);
  }
  p.ball(21.5, 27.5, 10.5, 9.5, ramp, 0.5);
  if (pose === 'grab') {
    finger([[31, 32], [34, 24], [27, 20]], 3.4, -0.9, 0.2);
    for (const x of [12.5, 18.5, 24.5, 30]) { seg(x, 19, 3.6); seg(x, 23, 3.4); claw(x - 1, 25, 0, 0.8); }
  } else {
    // A burning sigil in the palm.
    p.ellipse(21.5, 27.5, 4.6, 4.6, C.lord3).ellipse(21.5, 27.5, 3.4, 3.4, C.imp2).ball(21.5, 27.5, 2.4, 2.4, [W, C.gold0, C.gold1]).rect(21, 25, 2, 5, C.ink);
  }
  p.outline(C.lord3).outline(C.ink);
  for (const [x, y] of [[3, 30], [40, 36], [8, 40], [36, 4], [2, 6]]) p.set(x, y, C.glow).set(x, y + 1, C.lord0);
  return p;
}

export function drawMound(): Px {
  const p = new Px(36, 16);
  for (let x = 2; x < 34; x++) {
    const h = Math.round(Math.sin(((x - 2) / 31) * Math.PI) * 11 + Math.sin(x * 1.3) * 1.2);
    for (let j = 0; j < h; j++) p.set(x, 15 - j, j > h - 3 ? (x % 5 ? C.dirt0 : C.fur1) : bayer(x, j) > 0.5 ? C.dirt1 : C.dirt2);
  }
  for (const [x, y] of [[8, 11], [15, 8], [24, 10], [28, 13]]) p.rect(x, y, 3, 2, C.cream3).rect(x, y, 2, 1, C.cream2);
  return p.rect(10, 5, 1, 3, C.grass1).rect(25, 4, 1, 4, C.grass0).outline(C.ink);
}

export function drawSign(): Px {
  const p = new Px(82, 36);
  p.rect(12, 18, 5, 18, C.wood2).rect(65, 18, 5, 18, C.wood2).rect(12, 18, 1, 18, C.wood1).rect(65, 18, 1, 18, C.wood1);
  p.rect(1, 2, 80, 19, C.wood1).rect(1, 2, 80, 2, C.wood0).rect(1, 10, 80, 1, C.wood3).rect(1, 19, 80, 2, C.wood2);
  p.rect(4, 5, 74, 13, C.cream0).rect(4, 17, 74, 1, C.cream2).set(5, 6, C.gold2).set(76, 6, C.gold2);
  return p.outline(C.ink);
}
