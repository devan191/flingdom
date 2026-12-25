import type { Arch } from './index';
import type { Kit } from './kit';
import { MATERIALS } from '../sim/defs';

/** Region 0: farmland, timber and honest stone. */

function gatehouse(k: Kit): void {
  const tw = k.rnd(108, 120, 4);
  const gap = k.rnd(76, 92, 4);
  const W = tw * 2 + gap;
  const h = 44;
  const cols = (wall = k.pal.wall): [number, number, typeof wall][] => [
    [0, 16, wall], [tw / 2 - 6, 12, k.pal.inner], [tw - 16, 16, wall],
    [tw + gap, 16, wall], [W - tw / 2 - 6, 12, k.pal.inner], [W - 16, 16, wall],
  ];
  // Ground floor: two towers with the road between them.
  for (const [x, w, m] of cols('stone')) k.col(m, x, 0, w, h);
  for (const x of [0, tw / 2, tw + gap, W - tw / 2]) k.add(k.pal.floor, x, h, tw / 2, 10);
  let y = k.level(h + 10, h, cols(), 0, W, [tw / 2, W - tw / 2], { slab: 12 });
  const bars = Math.floor((gap - 6) / 16);
  for (let i = 0; i < bars; i++) k.add('iron', tw + (gap - (bars * 16 - 8)) / 2 + i * 16, 0, 8, y - 20);
  // Guard room over the road, then the towers carry on.
  y = k.level(y, 38, [[0, 14], [tw / 2 - 6, 12], [tw - 14, 14], [tw + gap, 14], [W - tw / 2 - 6, 12], [W - 14, 14]], 0, W, [tw / 2, W - tw / 2], { slab: 12 });
  const extra = k.n(1, 3);
  for (const [i, x] of [6, W - tw + 6].entries()) {
    const t = k.tower(x, y, tw - 12, extra + (i ? k.rnd(0, 1) : 0), { h: 40, step: 5 });
    k.crown(t.x, t.top, t.w, i ? 'spire' : k.pick(['spire', 'lantern']));
  }
  k.teeth(tw + 6, y, gap - 12);
  // Outworks.
  const wings = k.n(0, 3, 0);
  for (let i = 0; i < wings; i++) {
    const w = 92;
    const x = i % 2 ? -w - 4 - (i > 1 ? w + 4 : 0) : W + 4 + (i > 1 ? w + 4 : 0);
    let top = k.storey(x, 0, w, 46, { wall: 'stone' });
    if (k.s > 0.4) top = k.storey(x, top, w, 38);
    k.teeth(x, top, w);
  }
}

function twinKeep(k: Kit): void {
  const floors = k.n(3, 4);
  const tw = k.rnd(84, 96, 4);
  const hall = k.n(2, 4);
  const bay = 74;
  const hw = hall * bay;
  const hallFloors = Math.max(1, floors - k.rnd(1, 2));
  let y = 0;
  for (let i = 0; i < hallFloors; i++) y = k.storey(tw + 6, y, hw, 44, { bays: hall, wall: k.pal.wall, inner: i % 2 ? 'wood' : 'stone', innerW: 14 });
  k.teeth(tw + 6, y, hw, 'stone', 14, 16, 26);
  if (k.chance(0.7)) {
    const cw = 64;
    const t = k.storey(tw + 6 + hw / 2 - cw / 2, y, cw, 34, { wallW: 10 });
    k.roof(tw + 6 + hw / 2 - cw / 2, t, cw, 40, true);
  }
  // The belvedere may stand where the parapet was, so drop the teeth it swallowed.
  k.pieces = k.pieces.filter((p, i) => !(p.h === 16 && p.y === y && k.pieces.some((q, j) => j !== i && q.h !== 16 && q.x < p.x + p.w && q.x + q.w > p.x && q.y < p.y + p.h && q.y + q.h > p.y)));
  for (const [i, x] of [0, tw + hw + 12].entries()) {
    const t = k.tower(x, 0, tw, floors + (i ? k.rnd(0, 1) : 0), { h: 46, wallW: 20, vary: 'wood' });
    const deck = k.storey(t.x, t.top, t.w, 34, { over: 10, wallW: 14, wall: 'wood', slab: 12 });
    k.crown(t.x - 8, deck, t.w + 16, i ? 'teeth' : 'spire');
  }
}

function cathedral(k: Kit): void {
  const bays = k.n(3, 6);
  const bay = 62;
  const nave = bays * bay;
  const aisle = 54;
  const tw = 82;
  const x0 = tw + 4 + aisle;
  // Aisles with stepped buttresses.
  for (const side of [0, 1]) {
    const ax = side ? x0 + nave : x0 - aisle;
    const out = side ? ax + aisle - 18 : ax;
    k.col('stone', out, 0, 18, 58, 60);
    k.add('stone', ax, 58, aisle, 10);
    k.col('stone', side ? ax + 2 : ax + aisle - 14, 0, 12, 58, 60);
    k.add('stone', side ? ax + 2 : ax + aisle - 32, 68, 30, 26);
    k.add('stone', side ? ax + 2 : ax + aisle - 18, 94, 16, 24);
  }
  // Nave: tall pillars and stained glass, then a clerestory.
  let y = k.storey(x0, 0, nave, 84, { bays, wall: 'stone', inner: 'stone', wallW: 18, innerW: 14, floor: 'stone', slab: 12 });
  for (let i = 0; i < bays; i++) {
    const c = x0 + bay * (i + 0.5);
    k.add('glass', c - 5, 0, 10, 82);
  }
  y = k.storey(x0 + 8, y, nave - 16, 46, { bays, wall: 'stone', inner: 'glass', innerW: 14, floor: 'wood' });
  for (let i = 0; i < bays; i++) k.roof(x0 + bay * i + 2, y, bay - 4, 34 + (i === Math.floor(bays / 2) ? 22 : 0), i === Math.floor(bays / 2));
  // West front: the bell tower.
  const floors = k.n(3, 5);
  const t = k.tower(0, 0, tw, floors, { h: 48, wall: 'stone', floor: 'stone', wallW: 16 });
  belfry(k, t.x, t.top, t.w);
  if (k.s > 0.45) {
    const u = k.tower(x0 + nave + aisle + 4, 0, tw, floors - 1, { h: 48, wall: 'stone', floor: 'stone', wallW: 16 });
    k.roof(u.x, u.top, u.w, 70, true);
  }
}

/** An open bell chamber with a golden bell on a rope, under a spire. */
export function belfry(k: Kit, x: number, y: number, w: number, spire = 1): number {
  const top = k.storey(x, y, w, 52, { wall: k.pal.wall, wallW: 10, slab: 10, over: 4 });
  k.hang(k.last(), x + w / 2, y + 52, 14, 'gold', 20, 20);
  return k.roof(x, top, w, Math.round(w * spire), true);
}

function aqueduct(k: Kit): void {
  const spans = k.n(3, 6);
  const pitch = k.rnd(100, 116, 4);
  let y = k.arcade(0, 0, spans, pitch, 112, { pier: 26, mat: 'stone', deck: 'stone', deckH: 14 });
  const x1 = spans * pitch;
  if (k.s > 0.12) y = k.arcade(0, y, spans * 2, pitch / 2, 58, { pier: 14, mat: k.pal.wall, deck: 'wood', deckH: 10, steps: 1 });
  // A toll booth in the middle, sheds over the ends.
  const mid = Math.round(spans / 2) * pitch;
  const booth = k.tower(mid - 44, y, 88, k.n(1, 3), { h: 40, step: 6 });
  k.crown(booth.x, booth.top, booth.w, 'spire');
  for (const c of [0, x1]) {
    const top = k.storey(c - 24, y, 48, 38, { wall: 'wood', wallW: 10 });
    k.roof(c - 24, top, 48, 34, true);
  }
  for (let x = pitch / 2; x < x1; x += pitch) if (Math.abs(x - mid) > 60) k.add('stone', x - 14, y, 28, 14);
}

function windmill(k: Kit): void {
  const mills = k.n(1, 2, 0.3);
  let x = 0;
  for (let i = 0; i < mills; i++) {
    const floors = k.n(4, 6) - (i % 2);
    const w = 132;
    x += 74;
    let y = 0;
    for (let f = 0; f < floors; f++) {
      const inset = f * 7;
      const last = f === floors - 2;
      // The axle is simply the floor beam sticking out of the wall.
      y = k.storey(x + inset, y, w - inset * 2, 44, { wall: f < 2 ? 'stone' : 'wood', wallW: 16 });
      if (last) {
        const beam = k.pieces[k.last()];
        const from = k.pieces.length - 1;
        beam.x -= 44;
        beam.w += 88;
        beam.h = 10;
        const hubX = beam.x - 14;
        const hubY = beam.y - 2;
        const hub = k.add('iron', hubX, hubY, 14, 14);
        k.join('weld', k.pieces.indexOf(beam), hub, beam.x, beam.y + 5);
        const c = hubX + 7;
        const blades = [
          k.add('wood', c - 5, hubY + 14, 10, 74), k.add('wood', c - 5, hubY - 74, 10, 74), k.add('wood', hubX - 40, hubY + 2, 40, 10),
        ];
        k.join('weld', hub, blades[0], c, hubY + 14).join('weld', hub, blades[1], c, hubY).join('weld', hub, blades[2], hubX, hubY + 7);
        // An iron fantail on the far end keeps the axle level.
        const half = beam.w / 2;
        const { iron, wood } = MATERIALS;
        const torque = (196 * iron.density + 1480 * wood.density) * (half + 7) + 400 * wood.density * (half + 34);
        const tail = k.add('iron', beam.x + beam.w - 28, beam.y + 10, 28, Math.round(torque / (half - 14) / 28 / iron.density));
        k.join('weld', k.pieces.indexOf(beam), tail, beam.x + beam.w - 14, beam.y + 10);
        k.offLimits(from);
      }
    }
    const inset = (floors - 1) * 7;
    const cap = k.steps(x + inset - 4, y, w - inset * 2 + 8, 2, 10, 12, 'wood');
    k.roof(x + inset + 12, cap, w - inset * 2 - 24, 30, true);
    x += w + 6;
    // Miller's barn next door.
    const bays = k.n(1, 2);
    const top = k.storey(x, 0, 84 * bays, 48, { bays, wall: 'wood' });
    for (let b = 0; b < bays; b++) k.roof(x + 84 * b, top, 84, 44, b === 0);
    x += 84 * bays + 10;
  }
}

function granary(k: Kit): void {
  const silos = k.n(3, 5);
  const w = 88;
  const gap = 40;
  const tallest = k.n(3, 5);
  for (let i = 0; i < silos; i++) {
    const x = i * (w + gap);
    const rings = Math.max(2, tallest - (i % 2 ? 1 : 0));
    let y = 0;
    for (let q = 0; q < rings; q++) y = k.storey(x, y, w, 46, { wall: q === 0 ? 'stone' : 'wood', floor: 'wood', wallW: 14, slab: 8, over: 4 });
    y = k.steps(x, y, w, 3, 12, 12, 'wood');
    k.roof(x + 34, y, 20, 24, true);
  }
  // Gantries rest on the hoops that stick out of neighbouring silos.
  for (let i = 1; i < silos; i++) {
    const x = i * (w + gap);
    k.add('wood', x - gap, 54 * 2, gap, 10);
  }
  // Grain hoist and sack store at the end.
  const sx = silos * (w + gap) - gap + 10;
  let y = 0;
  for (let f = 0; f < k.n(1, 3); f++) y = k.storey(sx, y, 120, 42, { bays: 2, wall: 'wood', inner: 'wood' });
  k.roof(sx, y, 58, 36);
  k.roof(sx + 62, y, 58, 36, true);
}

function watch(k: Kit): void {
  const towers = k.n(4, 7);
  const w = 62;
  const gap = 34;
  const floors = Array.from({ length: towers }, (_, i) => 2 + ((i * 2 + k.rnd(0, 1)) % 3) + (k.s > 0.5 ? 1 : 0));
  floors[Math.floor(towers / 2)] += 1;
  floors.forEach((f, i) => {
    const x = i * (w + gap);
    const t = k.tower(x, 0, w, f, { h: 44, over: 12, wallW: 11, vary: i % 2 ? 'stone' : 'wood', wall: i % 2 ? 'wood' : 'stone' });
    if (i % 3 === 1) k.teeth(x - 10, t.top, w + 20, 'wood', 10, 12, 20);
    else k.roof(x - 8, t.top, w + 16, 48 + k.rnd(0, 16, 4), true);
    // Rope-bridge planks rest on the jutting floors.
    if (i) {
      const level = Math.min(f, floors[i - 1]) - 1;
      if (level >= 1) k.add('wood', x - gap + 2, level * 54, gap - 4, 8);
    }
  });
}

function monastery(k: Kit): void {
  const spans = k.n(3, 6);
  const pitch = 84;
  let y = k.arcade(20, 0, spans, pitch, 74, { pier: 18, mat: 'stone', deck: 'stone' });
  const x0 = 14;
  const w = spans * pitch + 12;
  y = k.storey(x0, y, w, 42, { bays: spans, wall: 'stone', inner: 'wood', floor: 'wood' });
  if (k.s > 0.5) y = k.storey(x0 + 10, y, w - 20, 38, { bays: spans, wall: 'wood', inner: 'wood', floor: 'wood' });
  for (let i = 0; i < spans; i++) k.roof(x0 + 12 + i * ((w - 24) / spans), y, (w - 24) / spans - 2, 32);
  const bx = x0 + w + 46;
  const t = k.tower(bx, 0, 88, k.n(3, 5), { h: 46, wall: 'stone', wallW: 16, floor: 'stone', step: 3 });
  belfry(k, t.x, t.top, t.w, 0.9);
}

function library(k: Kit): void {
  const bays = k.n(2, 4);
  const bay = 104;
  const floors = k.n(2, 4);
  const W = bays * bay;
  let y = k.steps(-24, 0, W + 48, 1, 0, 14, 'stone');
  for (let f = 0; f < floors; f++) {
    const base = y;
    y = k.storey(0, y, W, 58, { bays, wall: 'stone', inner: 'stone', innerW: 16, wallW: 18, floor: 'wood', slab: 12 });
    for (let b = 0; b < bays; b++) {
      if ((b + f) % 2 && bays > 1) continue; // leave reading rooms for the staff
      const x = b * bay + 22;
      let cursor = x;
      while (cursor < x + 52) {
        const bw = k.rnd(9, 13);
        k.add(k.pick(['wood', 'wood', 'glass', 'gold'] as const), cursor, base, bw, 26);
        cursor += bw + 1;
      }
      k.add('wood', x - 1, base + 26, cursor - x + 1, 8);
    }
  }
  const top = k.steps(-8, y, W + 16, 3, 34, 14, 'stone');
  const c = W / 2;
  const lantern = k.storey(c - 34, top, 68, 36, { wall: 'glass', wallW: 10 });
  k.roof(c - 36, lantern, 72, 44, true);
}

export const MARCHES: Arch[] = [
  { id: 'gatehouse', name: 'THE TOLL GATE', regions: [0, 3], kinds: ['battle', 'elite'], build: gatehouse },
  { id: 'twinkeep', name: 'THE JOINT CUSTODY KEEP', regions: [0, 1], kinds: ['battle', 'elite'], build: twinKeep },
  { id: 'cathedral', name: 'THE COUNTING CATHEDRAL', regions: [0, 1, 3], kinds: ['battle', 'elite'], build: cathedral },
  { id: 'aqueduct', name: 'THE BRIDGE OF FEES', regions: [0, 2], kinds: ['battle', 'elite'], build: aqueduct },
  { id: 'windmill', name: 'THE TAX GRINDER', regions: [0], kinds: ['battle', 'elite'], build: windmill },
  { id: 'granary', name: 'GRAIN WITHHOLDING', regions: [0, 2], kinds: ['battle'], build: granary },
  { id: 'watch', name: 'NEIGHBOURHOOD WATCH', regions: [0], kinds: ['battle', 'elite'], build: watch },
  { id: 'monastery', name: 'ABBEY OF PERPETUAL INVOICES', regions: [0, 1], kinds: ['battle', 'elite'], build: monastery },
  { id: 'library', name: 'THE OVERDUE LIBRARY', regions: [0, 1, 3], kinds: ['battle'], build: library },
];
