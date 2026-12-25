import type { Arch } from './index';
import type { Kit } from './kit';

/** Region 3: your own castle, redecorated, at full scale. */

function greatHall(k: Kit): void {
  const bays = k.n(4, 6);
  const bay = 100;
  const W = bays * bay;
  const tw = 92;
  let y = k.storey(tw + 6, 0, W, 108, { bays, wall: 'stone', inner: 'stone', innerW: 20, wallW: 22, floor: 'stone', slab: 14 });
  // Chandeliers over the dance floor.
  const beams = k.pieces.map((p, i) => ({ p, i })).filter(({ p }) => p.y === 108 && p.h === 14);
  for (const { p, i } of beams) k.hang(i, p.x + p.w / 2, 108, 26, 'gold', 34, 14);
  y = k.storey(tw + 16, y, W - 20, 44, { bays, wall: 'stone', inner: 'glass', innerW: 14, floor: 'wood', slab: 12 });
  for (let i = 0; i < bays; i++) k.roof(tw + 18 + i * ((W - 20) / bays), y, (W - 20) / bays - 4, 62, i % 2 === 0);
  for (const x of [0, tw + W + 12]) {
    const t = k.tower(x, 0, tw, k.n(4, 6), { h: 48, wall: 'stone', floor: 'iron', wallW: 20, slab: 12 });
    k.crown(t.x, t.top, t.w, x ? 'lantern' : 'spire');
  }
}

function highChair(k: Kit): void {
  const w = 170;
  const floors = k.n(3, 5);
  let y = k.mass(-30, 0, w + 60, 1, 'stone', 58, 30);
  for (let f = 0; f < floors; f++) y = k.storey(0, y, w, 48, { bays: 2, wall: f % 2 ? 'iron' : 'stone', inner: 'stone', wallW: 22, innerW: 16, floor: 'stone', slab: 12 });
  // The top is wider than the tower: a crown of stone.
  y = k.storey(4, y, w - 8, 44, { bays: 2, wall: 'stone', inner: 'iron', wallW: 20, innerW: 16, over: 34, floor: 'stone', slab: 14 });
  k.teeth(-30, y, 46, 'stone', 12, 16, 20);
  k.teeth(w - 16, y, 46, 'stone', 12, 16, 20);
  const top = k.storey(24, y, w - 48, 44, { bays: 1, wall: 'glass', wallW: 14, floor: 'iron' });
  k.roof(24, top, w - 48, 84, true);
  // Flying buttress towers, stepping down on both sides.
  const legs = k.n(1, 3);
  for (const dir of [-1, 1]) for (let i = 0; i < legs; i++) {
    const tw = 78;
    const x = dir < 0 ? -36 - (i + 1) * (tw + 8) : w + 36 + i * (tw + 8) + 2;
    const t = k.tower(x, 0, tw, Math.max(1, floors - 1 - i - (dir > 0 ? 1 : 0)), { h: 46, wall: 'stone', floor: 'stone', wallW: 16 });
    if (i % 2) k.crown(x, t.top, tw, 'teeth');
    else k.roof(x + 2, t.top, tw - 4, 60, true);
  }
}

function gardens(k: Kit): void {
  const side = k.n(2, 3);
  const w = 96;
  const pitch = 128;
  for (let i = -side; i <= side; i++) {
    const floors = side + 1 - Math.abs(i) + (k.s > 0.7 ? 1 : 0);
    const x = i * pitch;
    let y = 0;
    for (let f = 0; f < floors; f++) {
      const top = f === floors - 1;
      y = k.storey(x, y, w, 50, { wall: 'stone', wallW: 16, floor: 'stone', slab: 12, over: top ? 14 : 0 });
      if (top && floors > 1) {
        // Planters dangle in the gaps between terraces.
        const slab = k.last();
        k.hang(slab, x - 8, y - 12, 22, 'wood', 12, 16);
        k.hang(slab, x + w + 8, y - 12, 22, 'wood', 12, 16);
      }
    }
    if (i === 0) {
      const t = k.storey(x + 8, y, w - 16, 44, { wall: 'glass', wallW: 12, floor: 'iron' });
      k.roof(x + 6, t, w - 12, 70, true);
    } else {
      // Hedges.
      k.add('wood', x - 10, y, 30, 16);
      k.add('wood', x + w - 20, y, 30, 16);
      k.add('wood', x - 5, y + 16, 20, 12);
      k.add('wood', x + w - 15, y + 16, 20, 12);
    }
  }
}

function curtain(k: Kit): void {
  const towers = k.n(3, 5);
  const tw = 84;
  const wall = 120;
  for (let i = 0; i < towers; i++) {
    const x = i * (tw + wall + 8);
    const big = i === Math.floor(towers / 2);
    const t = k.tower(x, 0, tw, k.n(3, 4) + (big ? 1 : i % 2 ? 0 : -1), { h: 46, wall: 'stone', floor: big ? 'iron' : 'stone', wallW: 18, slab: 12 });
    const deck = k.storey(x, t.top, tw, 32, { wall: 'stone', wallW: 12, over: 12, floor: 'stone', slab: 12 });
    if (big || i % 2) k.roof(x - 8, deck, tw + 16, 58, true);
    else k.teeth(x - 12, deck, tw + 24, 'stone', 12, 14, 18);
    if (i === towers - 1) break;
    const wx = x + tw + 4;
    if (i % 2 === 0) {
      const top = k.mass(wx, 0, wall, k.n(3, 4), 'stone', 60, 30);
      k.teeth(wx, top, wall, 'stone', 14, 14, 20);
    } else {
      let y = 0;
      for (let f = 0; f < 2; f++) y = k.storey(wx, y, wall, 42, { bays: 2, wall: 'stone', inner: 'iron', floor: 'stone' });
      k.teeth(wx, y, wall, 'stone', 14, 14, 20);
    }
  }
}

function dungeon(k: Kit): void {
  const bays = k.n(4, 6);
  const cell = 74;
  const W = bays * cell;
  const floors = k.n(3, 5);
  let y = 0;
  for (let f = 0; f < floors; f++) {
    const base = y;
    y = k.storey(0, y, W, 44, { bays, wall: 'stone', inner: f % 2 ? 'stone' : 'iron', innerW: 16, wallW: 24, floor: f % 2 ? 'iron' : 'stone', slab: 12 });
    // Cell bars.
    for (let b = f % 2; b < bays; b += 3) {
      const x = b * cell + cell / 2;
      k.add('iron', x - 13, base, 8, 40);
      k.add('iron', x + 5, base, 8, 40);
    }
  }
  k.teeth(70, y, W - 140, 'stone', 14, 16, 24);
  for (const x of [0, W - 64]) {
    const t = k.tower(x, y, 64, k.n(1, 2), { h: 42, wall: 'stone', wallW: 14, floor: 'stone' });
    k.roof(x - 2, t.top, 68, 74, true);
  }
}

export const CASTLE: Arch[] = [
  { id: 'greathall', name: 'THE HALL OF MANDATORY FUN', regions: [3], kinds: ['battle', 'elite'], build: greatHall },
  { id: 'highchair', name: 'THE HIGH CHAIR', regions: [3], kinds: ['battle', 'elite'], build: highChair },
  { id: 'gardens', name: 'THE HANGING OFFENCES', regions: [3, 1], kinds: ['battle', 'elite'], build: gardens },
  { id: 'curtain', name: 'THE PROPERTY LINE', regions: [3], kinds: ['battle', 'elite'], build: curtain },
  { id: 'dungeon', name: 'YOUR OLD DUNGEON', regions: [3], kinds: ['battle', 'elite'], build: dungeon },
];
