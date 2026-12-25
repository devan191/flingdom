import type { Material } from '../sim/defs';
import type { Arch } from './index';
import type { Kit } from './kit';

/** Landmarks built out of anything but plain stone. */

const cottage = (k: Kit, x: number, y: number, w: number, floors: number, wall: Material, roof: Material, h = 40): number => {
  for (let f = 0; f < floors; f++) y = k.storey(x, y, w, h, { wall, floor: 'wood', wallW: 12 });
  k.add(roof, x - 4, y, w + 8, Math.round(w * 0.55), { shape: 'roof', flag: k.chance(0.4) });
  return y;
};

function treehouse(k: Kit): void {
  const decks = k.n(2, 4);
  const trunk = 72;
  const reach = 128;
  let y = 0;
  for (let d = 0; d < decks; d++) {
    // The trunk, with stilts holding up the ends of each deck.
    k.add('wood', 0, y, trunk, 58);
    for (const x of [-reach + 4, -reach + 74, trunk + reach - 88, trunk + reach - 18]) k.col('bamboo', x, y, 14, 58, 60);
    k.add('wood', -reach, y + 58, reach + trunk / 2, 12);
    k.add('wood', trunk / 2, y + 58, reach + trunk / 2, 12);
    y += 70;
  }
  for (const [x, w] of [[-reach + 4, 84], [trunk + reach - 88, 84]] as const) cottage(k, x, y, w, 1 + (k.s > 0.5 ? 1 : 0), 'bamboo', 'thatch', 38);
  // A crown of leaves, baled for tax purposes.
  k.add('wood', 8, y, trunk - 16, 52);
  y += 52;
  for (let i = 0; i < 3; i++) for (let c = 0; c < 3 - i; c++) k.add('hay', trunk / 2 - (3 - i) * 21 + c * 42, y + i * 26, 42, 26);
}

function gourds(k: Kit): void {
  const yards = k.n(2, 4);
  let x = 0;
  for (let i = 0; i < yards; i++) {
    const n = 4;
    for (let row = 0; row < 3; row++) for (let c = 0; c < n - row; c++) k.add('pumpkin', x + row * 14 + c * 28, row * 24, 28, 24);
    x += n * 28 + 6;
    const w = 98;
    const floors = 1 + ((i + k.rnd(0, 1)) % 2) + (k.s > 0.5 ? 1 : 0);
    let y = 0;
    for (let f = 0; f < floors; f++) y = k.storey(x, y, w, 44, { wall: f ? 'wood' : 'brick', floor: 'wood', wallW: 14 });
    k.add('thatch', x - 4, y, w + 8, 52, { shape: 'roof', flag: i === 0 });
    x += w + 8;
  }
  // The prize-winner, on a plinth nobody asked for.
  const py = k.steps(x, 0, 116, 3, 10, 18, 'stone');
  k.add('pumpkin', x + 26, py, 64, 50, { shape: 'dome', flag: true });
}

function tavern(k: Kit): void {
  const bays = k.n(3, 5);
  const bay = 84;
  const W = bays * bay;
  let y = k.storey(0, 0, W, 50, { bays, wall: 'brick', inner: 'wood', floor: 'wood', wallW: 18, slab: 12 });
  for (let i = 0; i < bays; i += 2) k.put('barrel', i * bay + 28, 0);
  const floors = k.n(1, 3);
  for (let f = 0; f < floors; f++) y = k.storey(0, y, W, 42, { bays, wall: 'wood', inner: 'wood', floor: 'wood', over: f % 2 ? 0 : 8 });
  for (let i = 0; i < bays; i++) k.roof(i * bay + 2, y, bay - 4, 44 + (i % 2) * 18, i % 2 === 1);
  // The cellar has been moved outside for the festival.
  const x = W + 26;
  const rows = k.n(3, 5);
  for (let r = 0; r < rows; r++) for (let c = 0; c < rows - r; c++) k.add('wood', x + r * 13 + c * 26, r * 24, 26, 24, { look: 'barrel' });
  const t = k.tower(-104, 0, 88, k.n(2, 4), { h: 44, wall: 'brick', floor: 'wood', wallW: 14 });
  k.add('thatch', -108, t.top, 96, 58, { shape: 'roof', flag: true });
}

function circus(k: Kit): void {
  const tents = k.n(1, 3);
  const w = 126;
  let x = 0;
  const tent = (x0: number, wide: number, tall: number, h: number) => {
    const bays = Math.round(wide / 62);
    const top = k.storey(x0, 0, wide, h, { bays, wall: 'wood', inner: 'bamboo', floor: 'bamboo', wallW: 12, innerW: 12 });
    let y = top;
    for (let q = 0; q < tall; q++) {
      const inset = 14 + q * 20;
      if (wide - inset * 2 < 60) break;
      y = k.storey(x0 + inset, y, wide - inset * 2, 34, { bays: Math.max(1, Math.round((wide - inset * 2) / 80)), wall: 'cloth', inner: 'wood', floor: 'cloth', wallW: 14 });
    }
    const inset = 14 + tall * 20 - 14;
    k.add('cloth', x0 + inset, y, wide - inset * 2, 70, { shape: 'roof', flag: true });
  };
  for (let i = 0; i < tents; i++) {
    tent(x, w, 1, 42);
    x += w + 10;
    if (i === 0) {
      tent(x, 248, k.n(2, 3), 54);
      x += 258;
    }
  }
  // Performing-seal podiums, currently occupied by auditors.
  for (let i = 0; i < 3; i++) k.steps(x + i * 48, 0, 44, 1 + (i % 2) + 1, 6, 20, i % 2 ? 'jelly' : 'wood');
}

function dairy(k: Kit): void {
  const cols = k.n(3, 5);
  const cw = 64;
  for (let i = 0; i < cols; i++) {
    const n = 3 + ((i * 2) % 3) + (k.s > 0.5 ? 2 : 0);
    const x = i * (cw + 58);
    for (let q = 0; q < n; q++) k.add('cheese', x + (q % 2) * 2, q * 26, cw - 4, 26);
    k.add('wood', x - 4, n * 26, cw + 4, 10);
    k.add('cheese', x + 6, n * 26 + 10, cw - 16, 28, { shape: 'dome', flag: i % 2 === 0 });
    if (i) {
      // Ripening rooms between the stacks.
      const top = k.storey(x - 56, 0, 52, 44, { wall: 'wood', wallW: 10 });
      if (k.s > 0.3) k.storey(x - 56, top, 52, 38, { wall: 'wood', wallW: 10 });
    }
  }
  const x = cols * (cw + 58) - 44;
  let y = 0;
  for (let f = 0; f < k.n(2, 3); f++) y = k.storey(x, y, 150, 44, { bays: 2, wall: 'brick', inner: 'wood', wallW: 14 });
  k.roof(x + 1, y, 73, 44);
  k.roof(x + 76, y, 73, 44, true);
}

function village(k: Kit): void {
  const cols = k.n(4, 6);
  const looks: [Material, Material][] = [['brick', 'roof'], ['wood', 'thatch'], ['bamboo', 'thatch'], ['clay', 'roof'], ['stone', 'roof']];
  const w = 84;
  const rows = k.n(1, 3);
  let y = 0;
  // Planning permission was granted upwards.
  for (let r = 0; r < rows; r++) {
    const n = cols - r;
    const x0 = (r * (w + 12)) / 2;
    const W = n * (w + 12) - 12;
    for (let i = 0; i < n; i++) k.level(y, 40, [[x0 + i * (w + 12), 12, looks[(i + r) % 5][0]], [x0 + i * (w + 12) + w - 12, 12, looks[(i + r) % 5][0]]], x0 + i * (w + 12), x0 + i * (w + 12) + w, [], { mat: 'wood' });
    if (r === rows - 1) for (let i = 0; i < n; i++) k.add(looks[(i + r) % 5][1], x0 + i * (w + 12) - 4, y + 50, w + 8, 40 + (i % 3) * 10, { shape: 'roof', flag: i % 2 === 0 });
    else {
      for (let i = 0; i < n; i++) k.add('stone', x0 + i * (w + 12), y + 50, i === n - 1 ? w : w + 12, 12);
      k.teeth(x0, y + 62, 36, 'brick', 10, 12, 14);
      k.teeth(x0 + W - 36, y + 62, 36, 'brick', 10, 12, 14);
    }
    y += 62;
  }
}

function archive(k: Kit): void {
  const aisles = k.n(3, 5);
  const pitch = 118;
  const floors = k.n(2, 4);
  let y = 0;
  const W = aisles * pitch;
  for (let f = 0; f < floors; f++) {
    const base = y;
    y = k.storey(0, y, W, 56, { bays: aisles, wall: 'brick', inner: 'wood', innerW: 14, wallW: 16, floor: 'wood', slab: 12 });
    for (let a = 0; a < aisles; a++) {
      if ((a + f) % 2) continue;
      const x = a * pitch + 24;
      for (let c = 0; c < 3; c++) for (let q = 0; q < (c === 1 ? 2 : 1); q++) k.add('paper', x + c * 24, base + q * 22, 23, 22, { look: 'papers' });
    }
  }
  // Reports that would not fit indoors.
  const stack = k.n(4, 7);
  for (const x of [20, W - 74]) for (let q = 0; q < stack - (x > 30 ? 2 : 0); q++) k.add('paper', x + (q % 2) * 3, y + q * 14, 50, 14);
  if (aisles > 3) k.dome(W / 2 - 62, y, 124, 58, 'copper', true);
  else k.roof(W / 2 - 50, y, 100, 60, true);
}

function crypt(k: Kit): void {
  const n = k.n(3, 6);
  const w = 88;
  let y = 0;
  for (let i = 0; i < n; i++) k.arch(i * w, 0, w - 2, 74, i % 2 ? 'bone' : 'stone');
  const W = n * w - 2;
  for (let i = 0; i < n; i++) k.add('stone', i * w, 74, i === n - 1 ? w - 2 : w, 12);
  y = 86;
  y = k.storey(8, y, W - 16, 42, { bays: n - 1, wall: 'bone', inner: 'bone', floor: 'bone', innerW: 14, wallW: 16 });
  if (k.s > 0.4) y = k.storey(28, y, W - 56, 40, { bays: Math.max(2, n - 2), wall: 'stone', inner: 'bone', floor: 'stone' });
  const c = W / 2;
  const drum = k.storey(c - 52, y, 104, 34, { bays: 2, wall: 'bone', inner: 'glass', innerW: 10 });
  k.dome(c - 56, drum, 112, 58, 'marble', true);
  for (const x of [-96, W + 10]) {
    k.steps(x, 0, 84, 2, 8, 16, 'stone');
    const t = k.storey(x + 16, 32, 52, 44, { wall: 'bone', wallW: 12, floor: 'stone' });
    k.add('bone', x + 14, t, 56, 40, { shape: 'roof', flag: true });
  }
}

function greenhouse(k: Kit): void {
  const bays = k.n(4, 6);
  const bay = 78;
  const W = bays * bay;
  let y = k.steps(-14, 0, W + 28, 1, 0, 18, 'brick');
  const floors = k.n(1, 3);
  for (let f = 0; f < floors; f++) {
    const base = y;
    y = k.storey(0, y, W, 52, { bays, wall: 'copper', inner: 'glass', innerW: 14, wallW: 14, floor: f === floors - 1 ? 'glass' : 'wood', slab: 12 });
    for (let b = 0; b < bays; b++) if ((b + f) % 2 === 0) k.put('plant', (b + 0.5) * bay, base);
  }
  const mid = Math.floor(bays / 2);
  for (let i = 0; i < bays; i++) k.dome(i * bay + 3, y, bay - 6, i === mid ? 66 : 38, 'glass', i === mid);
  const t = k.tower(W + 24, 0, 84, k.n(2, 4), { h: 46, wall: 'brick', floor: 'copper', wallW: 14 });
  k.dome(W + 22, t.top, 88, 50, 'copper', true);
}

function bathhouse(k: Kit): void {
  const n = k.n(3, 5);
  const w = 104;
  const W = n * w;
  for (let i = 0; i < n; i++) {
    k.arch(i * w + 1, 0, w - 2, 84, 'marble');
    if (i % 2 === 0) k.put('tub', i * w + w / 2, 0);
  }
  for (let i = 0; i < n; i++) k.add('marble', i * w, 84, w, 12);
  let y = 96;
  if (k.s > 0.25) y = k.storey(0, y, W, 44, { bays: n, wall: 'marble', inner: 'marble', floor: 'marble', innerW: 16, wallW: 18 });
  const mid = Math.floor(n / 2);
  for (let i = 0; i < n; i++) {
    const drum = i === mid ? k.storey(i * w + 6, y, w - 12, 38, { wall: 'marble', wallW: 12, floor: 'copper' }) : y;
    k.dome(i * w + 5, drum, w - 10, i === mid ? 62 : 44, i === mid ? 'bronze' : 'copper', i === mid);
  }
  // Boiler house.
  const x = W + 14;
  const from = k.pieces.length;
  for (let q = 0; q < k.n(5, 8); q++) k.add(q % 3 === 2 ? 'copper' : 'brick', x + 74 + Math.min(8, q), q * 30, 40 - Math.min(16, q * 2), 30);
  k.offLimits(from);
  k.roof(x, k.storey(x, 0, 68, 46, { wall: 'brick', wallW: 12 }), 68, 36);
}

function thinkTank(k: Kit): void {
  const pods = k.n(3, 5);
  const w = 96;
  for (let i = 0; i < pods; i++) {
    const x = i * (w + 20);
    const floors = 2 + ((i * 3) % 3) + (k.s > 0.5 ? 1 : 0);
    const t = k.tower(x, 0, w, floors, { h: 44, wall: 'copper', vary: 'brick', floor: 'copper', wallW: 14 });
    if (i % 2) k.dome(x + 2, t.top, w - 4, 50, 'glass', true);
    else {
      // Growing their own crystals, against advice.
      k.add('crystal', x + 10, t.top, 20, 44);
      k.add('crystal', x + 34, t.top, 26, 62);
      k.add('crystal', x + 64, t.top, 20, 36);
    }
    if (i) k.add('copper', x - 18, 98, 16, 10);
  }
}

function igloos(k: Kit): void {
  const base = k.n(3, 5);
  const w = 118;
  const tiers = Math.min(base - 1, k.n(2, 3));
  let y = 0;
  for (let t = 0; t < tiers; t++) {
    const n = base - t;
    const x0 = (t * w) / 2;
    if (t < tiers - 1) {
      y = k.storey(x0, y, n * w, 48, { bays: n * 2, wall: 'ice', inner: 'ice', floor: 'ice', wallW: 20, innerW: 16, slab: 14 });
      for (const x of [x0 + 2, x0 + n * w - 56]) k.dome(x, y, 54, 34, 'ice');
    } else for (let i = 0; i < n; i++) {
      const top = k.storey(x0 + i * w + 6, y, w - 12, 40, { wall: 'ice', floor: 'ice', wallW: 16 });
      k.dome(x0 + i * w + 6, top, w - 12, 56, i % 2 ? 'ice' : 'marble', true);
    }
  }
}

function boardwalk(k: Kit): void {
  const n = k.n(4, 6);
  const pitch = 104;
  const lift = 58;
  for (let i = 0; i <= n; i++) for (const dx of i === 0 ? [0] : i === n ? [-14] : [-15, 1]) k.col('bamboo', i * pitch + dx, 0, 14, lift, 60);
  for (let i = 0; i < n; i++) k.add('wood', i * pitch, lift, pitch, 12);
  const y = lift + 12;
  const stock: Material[] = ['cloth', 'bamboo', 'cloth', 'wood'];
  for (let i = 0; i < n; i++) {
    const x = i * pitch + 6;
    const floors = 1 + ((i + k.rnd(0, 1)) % 2) + (k.s > 0.6 ? 1 : 0);
    let top = y;
    for (let f = 0; f < floors; f++) top = k.storey(x, top, pitch - 12, 40, { wall: f % 2 ? 'wood' : 'bamboo', floor: 'bamboo', wallW: 12 });
    k.add(stock[i % 4], x - 3, top, pitch - 6, 34 + (i % 2) * 12, { shape: i % 3 === 2 ? 'dome' : 'roof', flag: i % 2 === 0 });
  }
}

function refinery(k: Kit): void {
  const tanks = k.n(2, 4);
  const w = 104;
  let x = 0;
  for (let i = 0; i < tanks; i++) {
    const rings = 2 + ((i + 1) % 2) + (k.s > 0.5 ? 1 : 0);
    let y = 0;
    for (let q = 0; q < rings; q++) y = k.storey(x, y, w, 48, { wall: q % 2 ? 'iron' : 'copper', floor: 'iron', wallW: 16 });
    k.dome(x + 2, y, w - 4, 42, 'copper', i % 2 === 0);
    for (let b = 0; b < 3; b++) k.put('oil', x + 32 + b * 20, 0);
    x += w + 12;
    if (i < tanks - 1) {
      // Coal tips between the tanks.
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3 - r; c++) k.add('coal', x + r * 10 + c * 20, r * 16, 20, 16);
      x += 72;
    }
  }
  const from = k.pieces.length;
  for (let q = 0; q < k.n(6, 9); q++) k.add(q % 2 ? 'brick' : 'iron', x + Math.min(8, q), q * 34, 46 - Math.min(16, q * 2), 34);
  k.offLimits(from);
}

function ziggurat(k: Kit): void {
  const tiers = k.n(3, 5);
  const bay = 66;
  const wide = tiers + 2;
  let y = 0;
  for (let t = 0; t < tiers; t++) {
    const bays = wide - t;
    const x = (t * bay) / 2;
    y = k.storey(x, y, bays * bay, 46, { bays, wall: 'brick', inner: t % 2 ? 'obsidian' : 'stone', wallW: 30, innerW: 20, floor: t % 2 ? 'stone' : 'brick', slab: 14 });
  }
  // New members enter at the bottom. The money lives at the top.
  const x = (tiers * bay) / 2;
  const w = (wide - tiers) * bay;
  const top = k.storey(x + 8, y, w - 16, 40, { wall: 'obsidian', wallW: 16, floor: 'bronze' });
  k.add('gold', x + w / 2 - 14, y, 28, 20);
  k.add('gold', x + 8, top, w - 16, 58, { shape: 'roof', flag: true });
  for (const [sx, shape] of [[-52, 'wedgeL'], [wide * bay + 4, 'wedgeR']] as const) k.add('brick', sx, 0, 48, 46, { shape });
}

function scaffolding(k: Kit): void {
  const bays = k.n(4, 6);
  const bay = 76;
  const floors = k.n(3, 5);
  let y = 0;
  for (let f = 0; f < floors; f++) {
    const cut = Math.floor(f / 2);
    y = k.storey(0, y, (bays - cut) * bay, 44, { bays: bays - cut, wall: 'bamboo', inner: 'bamboo', floor: f % 2 ? 'bamboo' : 'wood', wallW: 12, innerW: 12 });
    if (cut > Math.floor((f - 1) / 2) && f > 0) k.add('cloth', (bays - cut) * bay + 8, y - 54, 56, 26, { shape: 'roof' });
  }
  // The building itself, still wrapped.
  const w = (bays - Math.floor((floors - 1) / 2)) * bay;
  k.add('cloth', 6, y, w / 2 - 10, 58, { shape: 'dome' });
  k.add('cloth', w / 2 + 4, y, w / 2 - 10, 44, { shape: 'dome', flag: true });
  const x = bays * bay + 14;
  for (let q = 0; q < 4; q++) for (let c = 0; c < 4 - q; c++) k.add('brick', x + q * 14 + c * 28, q * 18, 28, 18);
}

function royalIcing(k: Kit): void {
  const tiers = k.n(3, 4);
  const bay = 74;
  const wide = tiers + 2;
  let y = k.steps(-30, 0, wide * bay + 60, 1, 0, 14, 'marble');
  for (let t = 0; t < tiers; t++) {
    const bays = wide - t * 1;
    const x = (t * bay) / 2;
    // Guests jump out of it. That is the plan, anyway.
    y = k.storey(x, y, bays * bay, 44, { bays, wall: 'cake', inner: t % 2 ? 'cake' : 'jelly', wallW: 26, innerW: 20, floor: 'cake', slab: 18 });
    if (t < tiers - 1) for (const cx of [x + 6, x + bays * bay - 16]) k.add('cloth', cx, y, 10, 24);
  }
  const x = (tiers * bay) / 2;
  const w = (wide - tiers) * bay;
  const top = k.storey(x + 16, y, w - 32, 42, { wall: 'marble', wallW: 12, floor: 'marble' });
  k.dome(x + 14, top, w - 28, 50, 'jelly', true);
}

function opera(k: Kit): void {
  const bays = k.n(4, 6);
  const bay = 80;
  const W = bays * bay;
  let y = k.steps(-26, 0, W + 52, 2, 12, 11, 'marble');
  const floor = y;
  y = k.storey(0, y, W, 100, { bays, wall: 'marble', inner: 'marble', innerW: 16, wallW: 20, floor: 'marble', slab: 14 });
  const beams = k.pieces.map((p, i) => ({ p, i })).filter(({ p }) => p.y === floor + 100 && p.h === 14);
  beams.forEach(({ p, i }, n) => { if (n % 2 === 0) k.dangle('chandelier', i, p.x + p.w / 2, floor + 100, 28); });
  k.put('piano', bay * 1.5, floor);
  // Boxes, for people who came to be looked at.
  y = k.storey(0, y, W, 42, { bays, wall: 'marble', inner: 'gold', innerW: 10, floor: 'wood' });
  const wide = Math.min(W - 60, 240);
  if (k.s > 0.3) y = k.storey(W / 2 - wide / 2, y, wide, 40, { bays: 3, wall: 'marble', inner: 'marble', floor: 'marble' });
  k.dome(W / 2 - wide / 2 + 6, y, wide - 12, 76, 'copper', true);
}

function toybox(k: Kit): void {
  const cols = k.n(4, 6);
  const s = 46;
  const mats: Material[] = ['jelly', 'clay', 'wood', 'glass', 'brick', 'cheese'];
  for (let c = 0; c < cols; c++) {
    const x = c * (s + 54);
    const n = 3 + ((c * 2 + 1) % 3) + (k.s > 0.5 ? 1 : 0);
    for (let q = 0; q < n; q++) k.add(mats[(c + q * 2) % 6], x, q * s, s, s);
    const top = n * s;
    if (c % 3 === 0) k.add('roof', x, top, s, 40, { shape: 'roof', flag: true });
    else if (c % 3 === 1) k.dome(x, top, s, 28, 'jelly');
    else k.arch(x - 2, top, s + 4, 34, 'wood');
    if (c) {
      const h = k.storey(x - 52, 0, 50, 46, { wall: 'wood', wallW: 10 });
      if ((c + 1) % 2 && k.s > 0.2) k.storey(x - 52, h, 50, 40, { wall: 'bamboo', wallW: 10 });
    }
  }
  const x = cols * (s + 54) - 40;
  let y = 0;
  for (let f = 0; f < k.n(2, 4); f++) y = k.storey(x, y, 128, 44, { bays: 2, wall: 'clay', inner: 'wood', floor: 'wood', wallW: 16 });
  k.roof(x + 1, y, 126, 60, true);
}

function museum(k: Kit): void {
  const n = k.n(3, 5);
  const w = 112;
  const W = n * w;
  let y = k.steps(-20, 0, W + 40, 1, 0, 16, 'marble');
  const floors = k.n(1, 2);
  for (let f = 0; f <= floors; f++) {
    const base = y;
    if (f === 0) {
      for (let i = 0; i < n; i++) k.arch(i * w + 1, y, w - 2, 80, 'marble');
      for (let i = 0; i < n; i++) k.add('marble', i * w, y + 80, w, 12);
      y += 92;
    } else y = k.storey(0, y, W, 50, { bays: n, wall: 'brick', inner: 'marble', innerW: 18, wallW: 18, floor: 'marble', slab: 12 });
    for (let i = f % 2; i < n; i += 2) k.put(k.pick(['statue', 'bust', 'vase', 'armour', 'globe'] as const), (i + 0.5) * w, base);
  }
  const mid = W / 2;
  k.dome(mid - 70, y, 140, 72, 'glass', true);
  k.teeth(0, y, mid - 80, 'marble', 12, 16, 20);
  k.teeth(mid + 80, y, mid - 80, 'marble', 12, 16, 20);
}

function pantry(k: Kit): void {
  const ovens = k.n(3, 5);
  const w = 110;
  const W = ovens * w;
  for (let i = 0; i < ovens; i++) {
    k.arch(i * w + 1, 0, w - 2, 78, 'brick');
    k.put(i % 2 ? 'stove' : 'cauldron', i * w + w / 2, 0);
  }
  for (let i = 0; i < ovens; i++) k.add('stone', i * w, 78, w, 12);
  let y = 90;
  const floors = k.n(1, 3);
  for (let f = 0; f < floors; f++) {
    const base = y;
    y = k.storey(0, y, W, 46, { bays: ovens, wall: 'brick', inner: f % 2 ? 'cheese' : 'wood', innerW: 16, wallW: 16, floor: 'wood', slab: 12 });
    for (let i = f % 2; i < ovens; i += 2) k.put(f % 2 ? 'gateau' : 'wheel', (i + 0.5) * w, base);
  }
  // Chimneys, one of which is actually a very tall cake.
  for (let i = 0; i < ovens; i++) {
    const c = (i + 0.5) * w;
    if (i % 2) for (let q = 0; q < 3; q++) k.add('cake', c - 28 + q * 8, y + q * 24, 56 - q * 16, 24);
    else k.roof(c - 46, y, 92, 48, i === 0);
  }
}

function jellyMould(k: Kit): void {
  const n = k.n(3, 5);
  const w = 96;
  let x = 0;
  for (let i = 0; i < n; i++) {
    const floors = 2 + (i % 2) + (k.s > 0.5 ? 1 : 0);
    let y = 0;
    for (let f = 0; f < floors; f++) y = k.storey(x, y, w, 44, { wall: f % 2 ? 'marble' : 'jelly', floor: 'marble', wallW: 18, slab: 12 });
    k.dome(x + 4, y, w - 8, 54, 'jelly', i % 2 === 0);
    x += w + 8;
    if (i < n - 1) {
      k.add('jelly', x, 0, 30, 40);
      k.add('jelly', x, 40, 30, 28, { shape: 'dome' });
      x += 38;
    }
  }
}

export const WONDERS: Arch[] = [
  { id: 'treehouse', name: 'THE BRANCH OFFICE', regions: [0, 2], kinds: ['battle', 'elite'], build: treehouse, rooms: ['farm', 'bedroom', 'store'] },
  { id: 'gourds', name: 'THE GOURD ESTATE', regions: [0], kinds: ['battle', 'elite'], build: gourds, rooms: ['farm', 'kitchen'] },
  { id: 'tavern', name: 'THE LAST ORDERS', regions: [0, 2], kinds: ['battle', 'elite'], build: tavern, rooms: ['kitchen', 'bedroom', 'store'] },
  { id: 'circus', name: 'THE BIG TOP RATE', regions: [0, 3], kinds: ['battle', 'elite'], build: circus, rooms: ['store', 'bedroom'] },
  { id: 'dairy', name: 'THE BIG CHEESES', regions: [0], kinds: ['battle', 'elite'], build: dairy, rooms: ['farm', 'kitchen', 'office'] },
  { id: 'village', name: 'THE HOUSING ASSOCIATION', regions: [0, 1], kinds: ['battle', 'elite'], build: village, rooms: ['bedroom', 'kitchen', 'garden', 'bath'] },
  { id: 'archive', name: 'THE PAPER TRAIL', regions: [1, 0], kinds: ['battle', 'elite'], build: archive, rooms: ['office', 'library'] },
  { id: 'crypt', name: 'THE GRAVEYARD SHIFT', regions: [1, 3], kinds: ['battle', 'elite'], build: crypt, rooms: ['crypt', 'office'] },
  { id: 'greenhouse', name: 'THE GREENHOUSE TAX', regions: [1, 0], kinds: ['battle', 'elite'], build: greenhouse, rooms: ['garden'] },
  { id: 'bathhouse', name: 'LIQUID ASSETS', regions: [1, 3], kinds: ['battle', 'elite'], build: bathhouse, rooms: ['bath'] },
  { id: 'thinktank', name: 'THE THINK TANK', regions: [1, 2], kinds: ['battle', 'elite'], build: thinkTank, rooms: ['lab', 'library'] },
  { id: 'igloos', name: 'THE COLD CALL CENTRE', regions: [1], kinds: ['battle', 'elite'], build: igloos, rooms: ['office', 'ice'] },
  { id: 'boardwalk', name: 'THE PIER REVIEW', regions: [2], kinds: ['battle', 'elite'], build: boardwalk, rooms: ['coast', 'kitchen'] },
  { id: 'refinery', name: 'THE SLIPPERY BUSINESS', regions: [2], kinds: ['battle', 'elite'], build: refinery, rooms: ['coast', 'armoury'] },
  { id: 'ziggurat', name: 'THE PYRAMID SCHEME', regions: [2, 3], kinds: ['battle', 'elite'], build: ziggurat, rooms: ['crypt', 'royal'] },
  { id: 'scaffolding', name: 'UNDER DEVELOPMENT', regions: [2, 1], kinds: ['battle', 'elite'], build: scaffolding, rooms: ['store', 'office', 'coast'] },
  { id: 'icing', name: 'THE ROYAL ICING', regions: [3], kinds: ['battle', 'elite'], build: royalIcing, rooms: ['royal', 'kitchen'] },
  { id: 'opera', name: 'THE DRAMA DEPARTMENT', regions: [3], kinds: ['battle', 'elite'], build: opera, rooms: ['royal'] },
  { id: 'toybox', name: "THE PRINCE'S BUILDING BLOCKS", regions: [3, 0], kinds: ['battle', 'elite'], build: toybox, rooms: ['bedroom', 'royal'] },
  { id: 'museum', name: 'THE EXHIBITION OF YOUR STUFF', regions: [3, 1], kinds: ['battle', 'elite'], build: museum, rooms: ['royal', 'library'] },
  { id: 'pantry', name: 'THE PANTRY OF STATE', regions: [3], kinds: ['battle', 'elite'], build: pantry, rooms: ['kitchen'] },
  { id: 'mould', name: 'THE WOBBLY ECONOMY', regions: [3, 2], kinds: ['battle', 'elite'], build: jellyMould, rooms: ['royal', 'kitchen'] },
];
