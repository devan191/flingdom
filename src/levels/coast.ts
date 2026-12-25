import type { Arch } from './index';
import type { Kit } from './kit';
import { MATERIALS } from '../sim/defs';

/** Region 2: iron, gunpowder and gold. */

function chimney(k: Kit, x: number, y: number, rings: number, w = 44): void {
  const from = k.pieces.length;
  for (let i = 0; i < rings; i++) {
    const inset = Math.min(10, i * 2);
    k.add(i % 3 === 2 ? 'iron' : 'stone', x + inset, y, w - inset * 2, 34);
    y += 34;
  }
  k.add('iron', x + 4, y, w - 8, 10);
  k.offLimits(from);
}

function ironworks(k: Kit): void {
  const bays = k.n(3, 5);
  const bay = 92;
  const W = bays * bay;
  const stacks = k.n(2, 3);
  for (let i = 0; i < stacks; i++) chimney(k, i * 52, 0, k.n(6, 10) - i * 2 + 1);
  const x = stacks * 52 + 4;
  let y = k.storey(x, 0, W, 56, { bays, wall: 'iron', inner: 'iron', innerW: 14, floor: 'iron', slab: 12 });
  y = k.storey(x, y, W, 42, { bays, wall: 'stone', inner: 'wood', floor: 'wood' });
  if (k.s > 0.45) y = k.storey(x, y, W, 38, { bays, wall: 'wood', inner: 'wood', floor: 'wood' });
  // Saw-tooth skylights.
  for (let i = 0; i < bays; i++) {
    k.add('glass', x + i * bay + 4, y, 10, 26);
    k.add('wood', x + i * bay + bay - 14, y, 10, 26);
    k.add('wood', x + i * bay + 2, y + 26, bay - 4, 8);
    if (i % 2 === 0) k.roof(x + i * bay + 20, y + 34, 52, 24, i === 0);
  }
  // Slag tower with a hanging ladle.
  const tx = x + W + 60;
  const t = k.tower(tx, 0, 72, k.n(3, 5), { h: 46, wall: 'iron', floor: 'iron', wallW: 14 });
  const jib = k.add('iron', tx - 46, t.top, 164, 12);
  k.hang(jib, tx - 38, t.top, 60, 'gold', 24, 24);
  k.hang(jib, tx + 110, t.top, 60, 'gold', 24, 24);
  k.roof(tx, t.top + 12, 72, 34, true);
}

/** A tower crane, balanced on its mast by a counterweight sized to match the load. */
function crane(k: Kit, x: number, floors: number, dir: 1 | -1): void {
  const w = 76;
  const t = k.tower(x, 0, w, floors, { h: 48, wall: 'iron', floor: 'stone', wallW: 18, slab: 10 });
  const c = x + w / 2;
  const reach = 128;
  const tail = 74;
  const a = dir > 0 ? c - tail : c - reach;
  const from = k.pieces.length;
  const slab = k.last();
  const jib = k.add('wood', a, t.top, reach + tail, 12);
  k.join('weld', slab, jib, c - 20, t.top).join('weld', slab, jib, c + 20, t.top);
  const loadMat = k.pick(['wood', 'gold', 'stone'] as const);
  const load = loadMat === 'gold' ? { w: 26, h: 20 } : { w: 32, h: 28 };
  const lx = c + dir * (reach - 12);
  k.hang(jib, lx, t.top, Math.min(70 + k.rnd(0, 40, 10), t.top - load.h - 84), loadMat, load.w, load.h);
  // Balance torque: the long jib arm plus the load against the tail plus an iron block.
  const torque = MATERIALS[loadMat].density * load.w * load.h * (reach - 12) + MATERIALS.wood.density * 12 * ((reach + tail) * (reach - tail)) / 2;
  const cw = 34;
  const arm = tail - cw / 2;
  const ch = Math.max(12, Math.round(torque / (MATERIALS.iron.density * cw * arm)));
  k.add('iron', c - dir * arm - cw / 2, t.top + 12, cw, ch);
  k.offLimits(from);
  const cab = k.storey(x + 12, t.top + 12, w - 24, 34, { wall: 'glass', wallW: 8, slab: 8 });
  k.roof(x + 12, cab, w - 24, 26, true);
}

function harbour(k: Kit): void {
  const cranes = k.n(2, 3);
  const pitch = 286;
  for (let i = 0; i < cranes; i++) {
    crane(k, i * pitch, k.n(3, 4) + (i % 2 ? -1 : 0) + (i === 0 && k.s < 0.4 ? 1 : 0), i % 2 ? -1 : 1);
    if (i === cranes - 1 && cranes % 2) continue;
    // Crates and sheds between the masts.
    const x = i * pitch + 84;
    if (i % 2 === 0) {
      let y = 0;
      const rows = k.n(1, 2);
      for (let q = 0; q < rows; q++) {
        const n = 4 - q;
        for (let c = 0; c < n; c++) k.add(k.pick(['wood', 'wood', 'iron', 'stone'] as const), x + 6 + q * 22 + c * 43, y, 42, 32);
        y += 32;
      }
    }
  }
  const x = cranes * pitch - (cranes % 2 ? 100 : 166);
  let y = 0;
  const bays = 2;
  for (let f = 0; f < k.n(2, 3); f++) y = k.storey(x, y, bays * 84, 44, { bays, wall: 'wood', inner: 'iron', floor: 'wood' });
  for (let b = 0; b < bays; b++) k.roof(x + b * 84 + 2, y, 80, 36, b === 0);
}

function powderMill(k: Kit): void {
  const cells = k.n(3, 5);
  const w = 104;
  const wall = 34;
  for (let i = 0; i <= cells; i++) {
    const tall = 3 + (i % 2) + (k.s > 0.5 ? 1 : 0);
    k.mass(i * (w + wall + 8), 0, wall, tall, 'stone', 60, 32);
    k.teeth(i * (w + wall + 8), tall * 32, wall, 'iron', 10, 10, 8);
  }
  for (let i = 0; i < cells; i++) {
    const x = i * (w + wall + 8) + wall + 4;
    const floors = 1 + ((i + k.rnd(0, 1)) % 2) + (k.s > 0.6 ? 1 : 0);
    const t = k.tower(x, 0, w, floors, { h: 46, wall: 'wood', floor: 'wood', wallW: 14 });
    // Powder racks, stacked two high.
    k.add('keg', x + 18, 0, 14, 18);
    k.add('keg', x + 33, 0, 14, 18);
    k.add('keg', x + 25.5, 18, 14, 18);
    if (floors > 1) k.add('keg', x + w - 34, 56, 14, 18);
    k.roof(x, t.top, w, 46 + (i % 2) * 14, true);
  }
}

function lighthouse(k: Kit): void {
  const floors = k.n(5, 7);
  const w = 100 + floors * 8;
  let y = k.mass(-46, 0, w + 92, 1, 'stone', 60, 26);
  y = k.mass(-20, y, w + 40, 1, 'stone', 60, 24);
  for (let f = 0; f < floors; f++) {
    const inset = f * 5;
    y = k.storey(inset, y, w - inset * 2, 40, { bays: f < 2 ? 2 : 1, wall: f % 2 ? 'stone' : 'iron', inner: 'stone', wallW: 18, floor: 'stone' });
  }
  const inset = floors * 5;
  const lw = w - inset * 2;
  // The lamp.
  k.pieces[k.last()].x -= 12;
  k.pieces[k.last()].w += 24;
  const lamp = y;
  y = k.storey(inset + 4, y, lw - 8, 46, { wall: 'glass', wallW: 10, floor: 'iron', slab: 8, over: 6 });
  k.add('gold', w / 2 - 13, lamp, 26, 30);
  k.roof(inset, y, lw, 44, true);
  // Keeper's cottages.
  const bays = k.n(1, 3);
  for (const side of k.s > 0.5 ? [-1, 1] : [1]) {
    const bx = side > 0 ? w + 54 : -54 - bays * 84;
    let top = k.storey(bx, 0, bays * 84, 46, { bays, wall: 'wood' });
    if (k.s > 0.3) top = k.storey(bx, top, bays * 84, 38, { bays, wall: 'wood' });
    for (let b = 0; b < bays; b++) k.roof(bx + b * 84 + 2, top, 80, 38, b === 0);
  }
}

function treasury(k: Kit): void {
  const cols = k.n(4, 7);
  const pitch = 72;
  const W = cols * pitch;
  let y = k.steps(-34, 0, W + 68, 2, 17, 12, 'stone');
  const floor = y;
  // Colonnade with capitals.
  y = k.arcade(0, y, cols, pitch, 96, { pier: 18, mat: 'stone', deck: 'stone', deckH: 16, steps: 1 });
  for (let i = 0; i < cols; i++) {
    if (i % 2 === 1 && cols > 3) continue;
    const c = (i + 0.5) * pitch;
    k.add('gold', c - 20, floor, 19, 14);
    k.add('gold', c + 1, floor, 19, 14);
    k.add('gold', c - 9.5, floor + 14, 19, 14);
  }
  if (k.s > 0.35) y = k.storey(0, y, W, 46, { bays: cols, wall: 'iron', inner: 'stone', floor: 'stone', slab: 12 });
  // Pediment.
  const layers = 5;
  y = k.steps(-14, y, W + 28, layers, Math.floor((W - 30) / (layers * 2)), 14, 'stone');
  k.add('gold', W / 2 - 10, y, 20, 26, { flag: true });
}

function galleon(k: Kit): void {
  const len = k.n(5, 8);
  const seg = 66;
  const W = len * seg;
  const layers: [inset: number, h: number][] = [[52, 26], [24, 28], [0, 28]];
  // Dry dock: cradles under the keel and props under the flare.
  const keel = 40;
  for (let i = 0; i < len; i++) k.add('stone', Math.round(63 + ((W - 126) * i) / (len - 1)) - 11, 0, 22, keel);
  let y = keel;
  layers.forEach(([inset, h], i) => {
    const w = W - inset * 2;
    const parts = len - 1 + (i % 2);
    for (let p = 0; p < parts; p++) {
      const a = Math.round((w * p) / parts);
      const b = Math.round((w * (p + 1)) / parts);
      k.add(i === 1 && p % 2 ? 'iron' : 'wood', inset + a, y, b - a, h);
    }
    y += h;
  });
  for (const x of [6, W - 18]) k.col('wood', x, 0, 12, keel + 54, 60);
  // Gun deck, open so the crew can see out, then the main deck.
  const bays = len;
  y = k.storey(0, y, W, 38, { bays, wall: 'wood', inner: 'wood', floor: 'wood' });
  // Stern and bow castles.
  const stern = k.tower(W - 116, y, 112, k.n(1, 3), { h: 38, wall: 'wood', vary: 'glass', step: 4 });
  k.teeth(stern.x, stern.top, stern.w, 'gold', 10, 12, 20);
  const bow = k.storey(6, y, 70, 32, { wall: 'wood', wallW: 10 });
  k.teeth(6, bow, 70, 'wood', 10, 10, 20);
  // Masts: poles through balanced yards.
  const masts = len >= 7 ? 2 : 1;
  const rig = k.pieces.length;
  for (let m = 0; m < masts; m++) {
    // Stepped on a gun-deck post, and nailed together so she can take some weather.
    const c = (m ? len - 3 : 2) * seg;
    let foot = k.pieces.findIndex((p) => p.y + p.h === y && p.x + p.w === c);
    let top = y;
    const yards = Math.min(k.n(3, 4), Math.floor((c - 20) / 40) + 2);
    for (let q = 0; q < yards; q++) {
      const pole = k.add('wood', c - 7, top, 14, 48);
      k.join('weld', foot, pole, c - 3, top);
      top += 48;
      const yw = Math.min(118 - q * 24, 2 * (c - 80), 2 * (W - 122 - c));
      foot = k.add('wood', c - yw / 2, top, yw, 8);
      k.join('weld', pole, foot, c, top);
      top += 8;
    }
    k.add('wood', c - 9, top, 18, 16, { flag: true });
  }
  k.offLimits(rig);
}

export const COAST: Arch[] = [
  { id: 'ironworks', name: 'THE SMELTING DEPARTMENT', regions: [2], kinds: ['battle', 'elite'], build: ironworks },
  { id: 'harbour', name: 'HEAVY LIFTING LTD', regions: [2], kinds: ['battle', 'elite'], build: harbour },
  { id: 'powdermill', name: 'THE NO SMOKING MILL', regions: [2], kinds: ['battle', 'elite'], build: powderMill },
  { id: 'lighthouse', name: 'THE FINAL NOTICE LIGHT', regions: [2], kinds: ['battle', 'elite'], build: lighthouse },
  { id: 'treasury', name: 'THE PETTY CASH TEMPLE', regions: [2, 3], kinds: ['battle', 'elite'], build: treasury },
  { id: 'galleon', name: 'THE SUNK COST', regions: [2], kinds: ['battle', 'elite'], build: galleon },
];
