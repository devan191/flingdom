import type { Arch } from './index';
import type { Kit } from './kit';
import { belfry } from './marches';

/** Region 1: ice, glass and accountancy. */

function icePalace(k: Kit): void {
  const wings = k.n(2, 3);
  const bw = 78;
  const core = k.n(4, 5);
  const W = (wings * 2 + 1) * (bw + 6);
  for (let i = -wings; i <= wings; i++) {
    const d = Math.abs(i);
    const x = W / 2 + i * (bw + 6) - bw / 2;
    const floors = Math.max(1, core - d - (d === wings ? k.rnd(0, 1) : 0));
    const t = k.tower(x, 0, bw, floors, { h: d ? 46 : 44, wall: 'ice', vary: 'glass', floor: 'ice', wallW: d ? 14 : 20 });
    k.roof(t.x + 2, t.top, t.w - 4, d ? 56 : 84, true);
  }
}

function frozenVault(k: Kit): void {
  const tiers = k.n(3, 5);
  const bay = 74;
  let y = 0;
  const base = tiers + 1;
  for (let i = 0; i < tiers; i++) {
    const bays = base - i;
    const x = i * (bay / 2);
    y = k.storey(x, y, bays * bay, i ? 42 : 48, { bays, wall: i % 2 ? 'stone' : 'ice', inner: i % 2 ? 'ice' : 'stone', innerW: 20, wallW: 28, floor: 'ice', slab: 14 });
    // Heavy corner stones on every terrace.
    if (i < tiers - 1) for (const cx of [x + 2, x + bays * bay - 26]) k.add('ice', cx, y, 24, 24);
  }
  const x = tiers * (bay / 2);
  const w = (base - tiers) * bay;
  const t = k.storey(x + 6, y, w - 12, 40, { wall: 'glass', wallW: 10, floor: 'ice' });
  k.roof(x + 6, t, w - 12, 46, true);
}

function clockTower(k: Kit): void {
  const side = k.n(1, 3);
  const bay = 80;
  const tw = 116;
  // Offices on both sides.
  for (const dir of [-1, 1]) {
    let y = 0;
    const floors = k.n(1, 3) + (dir > 0 ? 1 : 0);
    const w = side * bay;
    const x = dir < 0 ? -w - 6 : tw + 6;
    for (let f = 0; f < floors; f++) y = k.storey(x, y, w, 44, { bays: side, wall: 'stone', inner: f % 2 ? 'glass' : 'ice', floor: 'ice' });
    if (dir < 0) k.teeth(x, y, w, 'ice');
    else for (let i = 0; i < side; i++) k.roof(x + i * bay + 2, y, bay - 4, 40, i === side - 1);
  }
  let y = 0;
  for (let f = 0; f < k.n(3, 4); f++) y = k.storey(0, y, tw, 46, { bays: 2, wall: 'stone', inner: 'ice', wallW: 18, floor: 'stone', slab: 12 });
  // The clock: a golden hub in a glass face.
  const face = y;
  y = k.storey(0, y, tw, 78, { wall: 'stone', wallW: 18, floor: 'stone', slab: 12 });
  k.add('glass', 20, face, 25, 77);
  k.add('glass', 71, face, 25, 77);
  k.add('glass', 46, face, 24, 28);
  k.add('gold', 46, face + 28, 24, 22);
  k.add('glass', 46, face + 50, 24, 27);
  belfry(k, 14, y, tw - 28, 1);
}

function observatory(k: Kit): void {
  const bays = k.n(3, 4);
  const W = bays * 78;
  let y = k.steps(-20, 0, W + 40, 1, 0, 16, 'stone');
  for (let f = 0; f < k.n(1, 3); f++) y = k.storey(0, y, W, 46, { bays, wall: 'stone', inner: 'ice', wallW: 18, floor: 'ice', slab: 12 });
  // Hollow dome of stepped glass, each ring a little narrower.
  let w = W - 24;
  let x = 12;
  const shrink = [10, 18, 30, 34];
  const rings = k.n(3, 4);
  for (let i = 0; i < rings; i++) {
    const inner = w > 150 ? 3 : w > 100 ? 2 : 1;
    y = k.storey(x, y, w, 36, { bays: inner, wall: 'glass', inner: 'glass', wallW: 14, floor: 'ice', slab: 10 });
    if (i === rings - 2) {
      // The telescope pokes out through the dome.
      const slabs = k.pieces.filter((p) => p.y === y - 10 && p.h === 10 && p.x >= x - 1 && p.x < x + w).sort((a, b) => a.x - b.x);
      const beam = slabs[0];
      if (slabs[1]) {
        beam.w += slabs[1].w;
        k.pieces.splice(k.pieces.indexOf(slabs[1]), 1);
      }
      beam.mat = 'iron';
      beam.x -= 50;
      beam.w += 50;
      k.keepOff.add(beam);
      k.keepOff.add(k.pieces[k.add('iron', beam.x, y, 14, 10)]);
    }
    x += shrink[i];
    w -= shrink[i] * 2;
    if (w < 40) break;
  }
  k.roof(x, y, Math.max(24, w), 26, true);
  // Small instruments beside it.
  for (const px of [-86, W + 26]) {
    const t = k.tower(px, 0, 60, k.n(1, 3), { h: 44, wall: 'ice', wallW: 12, floor: 'ice' });
    k.roof(px, t.top, 60, 44, true);
  }
}

function pagoda(k: Kit): void {
  const towers = k.n(1, 3, 0.4);
  const heights = [k.n(5, 7), k.n(3, 5), k.n(3, 4)];
  let x = 34;
  for (let t = 0; t < towers; t++) {
    const tiers = heights[t];
    const w0 = 96 + tiers * 10;
    let y = k.steps(x - 20, 0, w0 + 40, 1, 0, 12, 'stone');
    for (let i = 0; i < tiers; i++) {
      const inset = i * 8;
      const w = w0 - inset * 2;
      const over = 26;
      y = k.storey(x + inset, y, w, 34, { bays: w > 110 ? 2 : 1, wall: i % 2 ? 'ice' : 'wood', inner: 'ice', wallW: 12, floor: 'wood', slab: 9, over });
      // Upturned eaves.
      k.add('roof', x + inset - over, y, 18, 9, { shape: 'roof' });
      k.add('roof', x + inset + w + over - 18, y, 18, 9, { shape: 'roof' });
    }
    const inset = tiers * 8;
    k.roof(x + inset - 8, y, w0 - inset * 2 + 16, 54, true);
    x += w0 + 78;
  }
}

function slope(k: Kit): void {
  const segs = k.n(4, 6);
  const w = 86;
  const up = k.chance(0.5);
  for (let i = 0; i < segs; i++) {
    const floors = 1 + Math.round((i * k.n(3, 5, 0)) / (segs - 1));
    const x = (up ? i : segs - 1 - i) * (w + 4);
    const t = k.tower(x, 0, w, floors, { h: 44, wall: i % 2 ? 'stone' : 'ice', floor: 'ice', wallW: 15, vary: k.chance(0.4) ? 'glass' : undefined });
    if (i === segs - 1) {
      const top = k.storey(x + 8, t.top, w - 16, 40, { wall: 'glass', wallW: 10, floor: 'ice', over: 6 });
      k.roof(x + 6, top, w - 12, 60, true);
    } else {
      // Stair blocks lead to the next terrace.
      const sx = up ? x + w - 40 : x + 4;
      k.add('stone', sx, t.top, 36, 14);
      k.add('stone', up ? sx + 16 : sx, t.top + 14, 20, 14);
      if (i % 2) k.add('ice', up ? x + 2 : x + w - 14, t.top, 12, 14);
    }
  }
}

export const AUDIT: Arch[] = [
  { id: 'icepalace', name: 'THE COLD SHOULDER', regions: [1], kinds: ['battle', 'elite'], build: icePalace },
  { id: 'frozenvault', name: 'FROZEN ASSETS', regions: [1, 2], kinds: ['battle', 'elite'], build: frozenVault },
  { id: 'clocktower', name: 'BILLABLE HOURS', regions: [1], kinds: ['battle', 'elite'], build: clockTower },
  { id: 'observatory', name: "THE AUDITOR'S EYE", regions: [1], kinds: ['battle', 'elite'], build: observatory },
  { id: 'pagoda', name: 'THE TIERED RATE', regions: [1, 3], kinds: ['battle', 'elite'], build: pagoda },
  { id: 'slope', name: 'THE SLIPPERY SLOPE', regions: [1], kinds: ['battle'], build: slope },
];
