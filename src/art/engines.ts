import type { EngineKind } from '../sim/defs';
import { C } from './palette';
import { Px } from './px';

interface Anchor { x: number; y: number; w: number; h: number }
/** Axle position inside each texture. The base's axle is 34px above its bottom row. */
export const ENGINE_ANCHORS: Record<EngineKind, { base: Anchor; arm: Anchor }> = {
  catapult: { base: { x: 50, y: 9, w: 100, h: 43 }, arm: { x: 11, y: 14, w: 80, h: 28 } },
  ballista: { base: { x: 46, y: 13, w: 92, h: 47 }, arm: { x: 20, y: 36, w: 92, h: 72 } },
  cannon: { base: { x: 46, y: 13, w: 92, h: 47 }, arm: { x: 24, y: 24, w: 86, h: 48 } },
};

function beam(p: Px, x0: number, y0: number, x1: number, y1: number, t = 7): void {
  const steep = Math.abs(y1 - y0) > Math.abs(x1 - x0) * 0.6;
  for (let k = 0; k < t; k++) {
    const c = k === 0 ? C.wood0 : k < t * 0.6 ? C.wood1 : k < t - 1 ? C.wood2 : C.wood3;
    if (steep) p.line(x0 + k, y0, x1 + k, y1, c);
    else p.line(x0, y0 + k, x1, y1 + k, c);
  }
}

function wheel(r: number, spokes = 4): Px {
  const n = r * 2 + 3;
  const c = r + 1;
  const w = new Px(n, n).ellipse(c, c, r, r, C.wood2).ellipse(c, c, r - 1, r - 1, C.wood1).ellipse(c, c, r - 3, r - 3, C.night0);
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * Math.PI + 0.4;
    const [dx, dy] = [Math.cos(a) * (r - 2), Math.sin(a) * (r - 2)];
    w.line(c - dx, c - dy, c + dx, c + dy, C.wood1).line(c - dx, c - dy + 1, c + dx, c + dy + 1, C.wood2);
  }
  for (let i = 0; i < 8; i++) w.set(c + Math.cos((i / 8) * 6.283) * (r - 1), c + Math.sin((i / 8) * 6.283) * (r - 1), C.steel1);
  return w.ball(c, c, 3, 3, [C.gold0, C.gold1, C.gold2]).outline(C.ink);
}

function base(kind: EngineKind): Px {
  const { w, h, x: ax, y: ay } = ENGINE_ANCHORS[kind].base;
  const p = new Px(w, h);
  const floor = h - 2;
  if (kind === 'catapult') {
    beam(p, 12, floor - 17, w - 13, floor - 17, 8);
    beam(p, 24, floor - 16, ax - 5, ay, 7);
    beam(p, w - 31, floor - 16, ax - 2, ay, 7);
    p.rect(ax - 12, floor - 26, 25, 4, C.wood2).rect(ax - 12, floor - 26, 25, 1, C.wood0);
    for (const x of [14, w - 19]) p.rect(x, floor - 18, 4, 10, C.steel2).rect(x, floor - 18, 1, 10, C.steel0).set(x + 2, floor - 15, C.ink).set(x + 2, floor - 11, C.ink);
    // Rope windings and a skull for luck.
    for (let i = 0; i < 5; i++) p.rect(ax - 6 + i * 3, floor - 17, 2, 8, i % 2 ? C.cream1 : C.cream2);
    p.ball(ax, ay + 1, 5, 5, [C.steel0, C.steel1, C.steel2, C.steel3]).rect(ax - 1, ay, 2, 2, C.ink);
  } else {
    beam(p, 10, floor - 17, w - 11, floor - 17, 8);
    const [post, lit, dark] = kind === 'cannon' ? [C.steel3, C.steel1, C.night1] : [C.wood1, C.wood0, C.wood2];
    for (let j = 0; j < floor - 17 - ay + 2; j++) {
      const half = 6 + j * 0.7;
      p.rect(ax - half, ay + j, half * 2, 1, post).rect(ax - half, ay + j, 2, 1, lit).rect(ax + half - 2, ay + j, 2, 1, dark);
    }
    if (kind === 'cannon') {
      p.rect(12, floor - 19, 12, 11, C.imp2).rect(12, floor - 19, 12, 1, C.imp0).rect(w - 24, floor - 19, 12, 11, C.imp2).rect(w - 24, floor - 19, 12, 1, C.imp0);
      for (const x of [17, w - 19]) p.rect(x, floor - 16, 2, 5, C.gold1);
    } else {
      p.rect(ax - 14, floor - 12, 28, 3, C.steel2).rect(ax - 14, floor - 12, 28, 1, C.steel0);
      p.rect(8, floor - 27, 4, 12, C.wood1).rect(8, floor - 29, 12, 3, C.wood2).ball(14, floor - 26, 4, 4, [C.steel0, C.steel1, C.steel2, C.steel3]);
    }
    p.ball(ax, ay, 5, 5, [C.steel0, C.steel1, C.steel2, C.steel3]).rect(ax - 1, ay - 1, 2, 2, C.ink);
  }
  p.outline(C.ink);
  const r = 12;
  for (const x of [22, w - 23]) p.blit(wheel(r), x - r - 1, h - r * 2 - 3);
  return p;
}

function arm(kind: EngineKind): Px {
  const { w, h, x: ax, y: ay } = ENGINE_ANCHORS[kind].arm;
  const p = new Px(w, h);
  const tip = ax + 54;
  if (kind === 'catapult') {
    p.rect(ax - 6, ay - 2, 54, 1, C.wood0).rect(ax - 6, ay - 1, 54, 3, C.wood1).rect(ax - 6, ay + 2, 54, 2, C.wood2);
    for (const x of [ax + 10, ax + 22, ax + 34]) p.rect(x, ay - 3, 4, 8, C.cream2).rect(x, ay - 3, 1, 8, C.cream0).rect(x + 3, ay - 3, 1, 8, C.cream3).rect(x, ay + 1, 4, 1, C.cream3);
    // Counterweight with a grin.
    p.rect(ax - 10, ay - 7, 13, 15, C.steel2).rect(ax - 10, ay - 7, 13, 2, C.steel0).rect(ax - 10, ay + 6, 13, 2, C.steel3).rect(ax - 7, ay - 3, 2, 3, C.ink).rect(ax - 2, ay - 3, 2, 3, C.ink).rect(ax - 7, ay + 2, 7, 2, C.ink).set(ax - 5, ay + 2, C.cream0).set(ax - 2, ay + 2, C.cream0);
    // Bucket opens upwards in the art.
    p.rect(tip - 12, ay - 1, 24, 6, C.wood2).rect(tip - 12, ay - 1, 24, 1, C.wood1).rect(tip - 12, ay + 4, 24, 1, C.wood3);
    for (const x of [tip - 13, tip + 10]) p.rect(x, ay - 7, 4, 10, C.wood1).rect(x, ay - 7, 1, 10, C.wood0).rect(x, ay - 7, 4, 2, C.steel1);
  } else if (kind === 'ballista') {
    p.rect(ax - 16, ay - 2, 78, 1, C.wood0).rect(ax - 16, ay - 1, 78, 5, C.wood1).rect(ax - 16, ay + 4, 78, 2, C.wood2).rect(ax - 14, ay, 72, 1, C.wood3);
    for (const x of [ax + 14, ax + 30]) p.rect(x, ay - 3, 3, 10, C.steel2).rect(x, ay - 3, 1, 10, C.steel0);
    // Bow limbs, swept back like bat wings.
    for (const s of [-1, 1]) for (let i = 0; i < 31; i++) {
      const x = ax + 56 - (i * i) / 44;
      p.rect(x, ay + 1 + s * i, 6 - i / 9, 1, i < 5 ? C.steel1 : i % 9 === 0 ? C.gold1 : s < 0 ? C.lord1 : C.lord2).set(x, ay + 1 + s * i, C.lord0);
    }
    p.line(ax + 36, ay - 29, ax + 6, ay + 1, C.cream0).line(ax + 36, ay + 31, ax + 6, ay + 1, C.cream1);
    p.rect(ax + 2, ay - 5, 5, 11, C.steel1).rect(ax + 6, ay - 5, 1, 11, C.steel3);
    p.ball(ax + 60, ay + 1, 5, 5, [C.gold0, C.gold1, C.gold2, C.gold3]).rect(ax + 60, ay, 3, 2, C.ink);
    p.rect(ax - 18, ay - 4, 4, 12, C.steel2).rect(ax - 18, ay - 4, 1, 12, C.steel0);
  } else {
    // A fat barrel with a face; the muzzle is its mouth.
    for (let i = -20; i <= 60; i++) {
      const half = i < -14 ? 6 + (i + 20) : i < 40 ? 15 - (i + 14) * 0.05 : 12 + Math.max(0, (i - 44) * 0.35);
      for (let j = -half; j <= half; j++) {
        const t = j / half;
        p.set(ax + i, ay + j, t < -0.65 ? C.steel1 : t < -0.35 ? C.steel2 : t < 0.45 ? C.steel3 : C.night1);
      }
    }
    for (const x of [ax - 12, ax + 12, ax + 34]) p.rect(x, ay - 15, 4, 31, C.gold2).rect(x, ay - 15, 4, 5, C.gold0).rect(x, ay - 10, 4, 10, C.gold1).rect(x, ay + 11, 4, 5, C.gold3);
    p.rect(ax + 53, ay - 17, 7, 35, C.imp2).rect(ax + 53, ay - 17, 7, 8, C.imp0).rect(ax + 53, ay - 9, 7, 10, C.imp1).rect(ax + 53, ay + 12, 7, 6, C.imp3);
    p.ellipse(ax + 59, ay, 3, 11, C.ink);
    for (const y of [-9, -4, 1, 6]) p.rect(ax + 53, ay + y, 3, 3, C.cream0).set(ax + 56, ay + y + 1, C.cream0);
    p.ellipse(ax + 23, ay - 4, 5, 5, C.gold0).rect(ax + 24, ay - 6, 3, 5, C.ink).line(ax + 17, ay - 11, ax + 28, ay - 7, C.ink).line(ax + 17, ay - 10, ax + 28, ay - 6, C.ink);
    p.line(ax + 18, ay + 5, ax + 24, ay + 9, C.ink).line(ax + 24, ay + 9, ax + 32, ay + 7, C.ink).rect(ax + 22, ay + 8, 2, 3, C.cream0).rect(ax + 27, ay + 8, 2, 3, C.cream0);
    for (let j = 0; j < 9; j++) p.rect(ax + 4 - (j >> 1), ay - 16 - j, 5 - (j >> 1), 1, j > 5 ? C.cream0 : C.cream2);
    p.line(ax - 16, ay - 10, ax - 20, ay - 16, C.cream2).rect(ax - 22, ay - 19, 3, 3, C.gold1).set(ax - 21, ay - 20, C.gold0);
  }
  return p.outline(C.ink);
}

export const drawEngine = (kind: EngineKind, part: 'base' | 'arm'): Px => (part === 'base' ? base(kind) : arm(kind));
