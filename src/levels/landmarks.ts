import type { Arch } from './index';
import type { Kit } from './kit';
import { belfry } from './marches';
import type { Material } from '../sim/defs';

/** The places people put on postcards. Each is a whole composition, so nothing is built around it. */

/** Curtain walls, corner towers, a great gate, and a keep above it. */
function castle(k: Kit): void {
  const gate = 184;
  const bays = k.n(1, 2, 0.3);
  const curtain = bays * 62;
  const tw = 72;
  const wall = k.pal.wall;
  const rise = k.n(1, 2);
  // The gate: one stone arch between two towers.
  k.arch(48, 0, gate - 96, 66, 'stone');
  for (const x of [0, gate - 44]) { k.col('stone', x, 0, 14, 56); k.col('stone', x + 30, 0, 14, 56); k.add('stone', x, 56, 44, 10); }
  let y = 66;
  const floors = k.n(2, 4);
  for (let f = 0; f < floors; f++) y = k.storey(f * 5, y, gate - f * 10, 44, { bays: 3, wall, inner: f % 2 ? 'wood' : 'stone', floor: k.pal.floor });
  const top = floors * 5 - 5;
  const kw = gate - top * 2;
  const turret = k.storey(gate / 2 - 26, y, 52, 40, { wall, wallW: 10, over: 1 });
  k.roof(gate / 2 - 28, turret, 56, 60, true);
  for (const x of [top + 1, top + kw - 45]) k.roof(x, y, 44, 38, true);
  // Walls to either side, and a tower to end each of them.
  for (const side of [0, 1]) {
    const cx = side ? gate + 6 : -6 - curtain;
    let cy = 0;
    for (let f = 0; f < rise; f++) cy = k.storey(cx, cy, curtain, 46, { bays, wall: 'stone', inner: 'stone', floor: 'stone' });
    k.teeth(cx, cy, curtain, 'stone', 14, 16, 18);
    const tx = side ? cx + curtain + 12 : cx - 12 - tw;
    const t = k.tower(tx, 0, tw, rise + k.rnd(1, 2), { h: 46, wall: 'stone', wallW: 16 });
    const deck = k.storey(tx, t.top, tw, 34, { over: 6, wall, wallW: 12, slab: 12 });
    k.roof(tx - 4, deck, tw + 8, 66, true);
  }
}

/** Small houses around a church. */
function village(k: Kit): void {
  const homes = k.n(3, 5, 0);
  const nave = 132;
  const tw = 70;
  let y = k.storey(tw + 6, 0, nave, 62, { bays: 2, wall: 'stone', inner: 'stone', floor: 'wood', wallW: 16 });
  k.roof(tw + 6, y, nave / 2 - 1, 50);
  k.roof(tw + 7 + nave / 2, y, nave / 2 - 1, 50);
  const t = k.tower(0, 0, tw, k.n(2, 4), { h: 46, wall: 'stone', floor: 'stone', wallW: 15 });
  belfry(k, t.x, t.top, t.w, 0.9);
  const right = tw + 6 + nave;
  let [l, r] = [-14, right + 14];
  for (let i = 0; i < homes; i++) {
    const w = 82 + (i % 2) * 8;
    const x = i % 2 ? l - w : r;
    if (i % 2) l -= w + 18; else r += w + 18;
    const wall: Material = i % 3 === 1 ? 'brick' : i % 3 === 2 ? 'clay' : 'wood';
    y = k.storey(x, 0, w, 42, { bays: 2, wall, inner: 'wood', floor: 'wood' });
    if (i < 2 || k.s > 0.4) y = k.storey(x, y, w, 36, { over: 4, wall: 'wood', wallW: 10, floor: 'wood' });
    k.roof(x - 2, y, w + 4, 46, i === 0);
  }
}

/** Spires climbing to a middle one, like a mountain built by accountants. */
function monastery(k: Kit): void {
  const w = 78;
  const high = k.n(3, 5);
  const plan = [high - 2, high - 1, high, high - 1, high - 2].map((f) => Math.max(1, f));
  const mats: Material[] = ['stone', 'marble', k.pal.wall, 'marble', 'stone'];
  plan.forEach((floors, i) => {
    const x = i * (w + 6);
    const t = k.tower(x, 0, w, floors, { h: i === 2 ? 50 : 46, wall: mats[i], vary: i % 2 ? 'ice' : undefined, floor: 'stone', wallW: 16 });
    if (i === 2) belfry(k, x, t.top, w, 1.1);
    else k.roof(x + 1, t.top, w - 2, 62 + (i % 2) * 14, true);
  });
  // Cloisters at either end.
  const cells = k.n(1, 2, 0);
  for (const side of [0, 1]) {
    const x = side ? 5 * (w + 6) : -6 - cells * 64;
    const top = k.storey(x, 0, cells * 64, 54, { bays: cells, wall: 'stone', inner: 'marble', floor: 'stone' });
    for (let i = 0; i < cells; i++) k.roof(x + i * 64 + 1, top, 62, 34);
  }
}

/** The customs house: brick, gables, a clock tower, and a jetty full of other people's things. */
function customs(k: Kit): void {
  const bays = k.n(3, 5, 0);
  const bw = 64;
  const w = bays * bw;
  let y = 0;
  const floors = k.n(2, 4);
  for (let f = 0; f < floors; f++) y = k.storey(0, y, w, 46, { bays, wall: 'brick', inner: f ? 'wood' : 'brick', floor: 'wood', wallW: 16 });
  for (let i = 0; i < bays; i++) k.roof(i * bw + 1, y, bw - 2, 48, i % 2 === 0);
  const tw = 76;
  const t = k.tower(w + 8, 0, tw, floors + 1, { h: 46, wall: 'brick', floor: 'stone', wallW: 18 });
  const face = k.storey(t.x, t.top, tw, 48, { over: 6, wall: 'copper', wallW: 12, slab: 12 });
  k.dome(t.x + 2, face, tw - 4, 44, 'copper', true);
  // The jetty.
  const spans = k.n(1, 2, 0);
  const deck = k.arcade(-20 - spans * 84 - 24, 0, spans, 84, 52, { pier: 18, mat: 'wood', deck: 'wood', steps: 1 });
  const shed = k.storey(-20 - spans * 84 - 6, deck, 60, 38, { wall: 'wood', wallW: 10 });
  k.roof(-20 - spans * 84 - 8, shed, 64, 36, true);
}

/** Wings, a colonnade and a golden dome. */
function palace(k: Kit): void {
  const mid = 168;
  const bays = k.n(1, 3, 0);
  const wing = bays * 60;
  let y = k.storey(0, 0, mid, 72, { bays: 3, wall: 'marble', inner: 'marble', floor: 'stone', wallW: 18, innerW: 16, slab: 14 });
  const floors = k.n(1, 3);
  for (let f = 0; f < floors; f++) y = k.storey(8, y, mid - 16, 46, { bays: 2, wall: 'marble', inner: 'bronze', floor: 'marble', wallW: 16 });
  y = k.storey(28, y, mid - 56, 40, { bays: 2, wall: 'marble', inner: 'glass', floor: 'marble', wallW: 14, slab: 12, over: 6 });
  k.dome(28, y, mid - 56, 62, 'gold', true);
  for (const side of [0, 1]) {
    const x = side ? mid + 6 : -6 - wing;
    let top = 0;
    const high = Math.max(1, floors - 1);
    for (let f = 0; f <= high; f++) top = k.storey(x, top, wing, 44, { bays, wall: 'marble', inner: f % 2 ? 'glass' : 'marble', floor: 'stone' });
    k.teeth(x, top, wing, 'marble', 12, 14, 18);
    const px = side ? x + wing + 6 : x - 6 - 74;
    const t = k.tower(px, 0, 74, high + 2, { h: 44, wall: 'marble', vary: 'bronze', floor: 'marble', wallW: 16 });
    k.dome(px + 2, t.top, 70, 40, 'gold', true);
  }
}

export const LANDMARKS: Arch[] = [
  { id: 'castle', name: 'THE PROPER CASTLE', regions: [0, 3], kinds: ['battle', 'elite'], build: castle, landmark: true },
  { id: 'village', name: 'THE MODEL VILLAGE', regions: [0, 1], kinds: ['battle', 'elite'], build: village, landmark: true, rooms: ['farm', 'kitchen', 'bedroom'] },
  { id: 'monastery', name: 'THE ABBEY OF SMALL PRINT', regions: [1], kinds: ['battle', 'elite'], build: monastery, landmark: true, rooms: ['library', 'office'] },
  { id: 'customs', name: 'NOTHING TO DECLARE', regions: [2], kinds: ['battle', 'elite'], build: customs, landmark: true, rooms: ['coast', 'store', 'office'] },
  { id: 'palace', name: 'THE SUMMER PALACE', regions: [3, 2], kinds: ['battle', 'elite'], build: palace, landmark: true, rooms: ['royal', 'bath', 'bedroom'] },
];
