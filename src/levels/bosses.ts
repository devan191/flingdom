import type { Arch } from './index';
import type { Kit } from './kit';

function walker(k: Kit): void {
  const W = 420;
  const base = 22;
  k.add('chassis', 0, 0, W, base);
  const c = W / 2;
  // The strongroom: double walls around Sir Reginald.
  const cols: [number, number, 'stone' | 'iron'][] = [
    [c - 90, 20, 'stone'], [c - 60, 16, 'iron'], [c + 44, 16, 'iron'], [c + 70, 20, 'stone'],
  ];
  let y = k.level(base, 60, cols, c - 90, c + 90, [], { mat: 'stone', slab: 16 });
  k.seat('reginald', c, base);
  y = k.storey(c - 80, y, 160, 44, { bays: 2, wall: 'stone', inner: 'wood', wallW: 16, floor: 'wood', slab: 12 });
  y = k.storey(c - 66, y, 132, 40, { bays: 2, wall: 'stone', inner: 'wood', wallW: 14, floor: 'wood', over: 12, slab: 12 });
  k.teeth(c - 78, y, 40, 'stone');
  k.teeth(c + 38, y, 40, 'stone');
  const top = k.storey(c - 32, y, 64, 36, { wall: 'wood', wallW: 10 });
  k.roof(c - 34, top, 68, 56, true);
  for (const x of [6, W - 106]) {
    const t = k.tower(x, base, 100, 3, { h: 44, wall: 'stone', vary: 'wood', wallW: 16, floor: 'wood', step: 3 });
    k.roof(t.x, t.top, t.w, 60, true);
  }
}

function appraisal(k: Kit): void {
  const w = 156;
  const cx = w / 2;
  let y = k.mass(-24, 0, w + 48, 1, 'stone', 68, 28);
  const floors = 5;
  for (let f = 0; f < floors; f++) {
    const inset = f * 4;
    y = k.storey(inset, y, w - inset * 2, 46, { bays: 2, wall: f % 2 ? 'glass' : 'ice', inner: 'ice', wallW: 20, innerW: 16, floor: 'ice', slab: 12 });
  }
  // His office: tall enough for the hat.
  const office = y;
  y = k.storey(22, y, w - 44, 62, { wall: 'ice', wallW: 20, floor: 'ice', slab: 14, over: 16 });
  k.seat('archmage', cx, office);
  k.add('ward', cx - 8, y, 16, 24);
  k.teeth(8, y, 34, 'ice', 12, 14, 8);
  k.teeth(w - 42, y, 34, 'ice', 12, 14, 8);
  // Two outlying towers carry the other wards.
  for (const [dir, n] of [[-1, 3], [1, 4]] as const) {
    const tw = 84;
    for (let i = 0; i < 2; i++) {
      const x = dir < 0 ? -32 - (i + 1) * (tw + 6) : w + 32 + i * (tw + 6);
      const t = k.tower(x, 0, tw, n - i * 2 + (i ? 1 : 0), { h: 44, wall: i ? 'ice' : 'stone', vary: 'glass', floor: 'ice', wallW: 15 });
      if (i === 0) {
        const shrine = k.storey(x + 10, t.top, tw - 20, 44, { wall: 'glass', wallW: 10, floor: 'ice' });
        k.add('ward', x + tw / 2 - 8, t.top, 16, 24);
        k.roof(x + 8, shrine, tw - 16, 52, true);
      } else k.roof(x + 2, t.top, tw - 4, 62, true);
    }
  }
}

function airship(k: Kit): void {
  const W = 420;
  const c = W / 2;
  // Harbour below: two squat towers and a pier.
  let y = k.arcade(c - 120, 0, 3, 80, 60, { pier: 18, mat: 'stone', deck: 'wood' });
  for (const x of [c - 110, c + 60]) k.add('iron', x, y, 50, 26);
  for (const x of [-96, W + 6]) {
    const t = k.tower(x, 0, 90, 3, { h: 46, wall: 'iron', vary: 'stone', floor: 'wood', wallW: 16 });
    k.teeth(x, t.top, 90, 'stone');
  }
  // Hull: three welded strakes, wider towards the deck.
  y = 176;
  const ship = k.pieces.length;
  const keel = k.add('wood', c - 110, y, 220, 18);
  const mid = k.add('iron', c - 150, y + 18, 300, 14);
  const deck = k.add('wood', c - 186, y + 32, 372, 16);
  for (const dx of [-90, 90]) k.join('weld', keel, mid, c + dx, y + 18).join('weld', mid, deck, c + dx, y + 32);
  const top = y + 48;
  // Matching castles fore and aft keep her level.
  for (const x of [c - 184, c + 114]) {
    const roof = k.storey(x, top, 70, 34, { wall: 'wood', wallW: 10, floor: 'wood', slab: 8 });
    k.teeth(x, roof, 70, 'gold', 10, 10, 20);
  }
  k.seat('captain', c, top);
  k.seat('bombardier', c - 149, top);
  k.seat('bombardier', c + 149, top);
  k.seat('knight', c - 74, top);
  k.seat('knight', c + 74, top);
  const lift = [150, 196, 156, 156, 196, 150];
  lift.forEach((up, i) => {
    const x = c + (i - 2.5) * 62;
    const size = i === 1 || i === 4 ? 54 : 48;
    // Outer ropes are tied to the deck beside the castles, so nothing gets in the way.
    const ball = k.add('balloon', x - size / 2, top + up, size, size, { shape: 'ball' });
    k.join('rope', deck, ball, x, top, x, top + up);
  });
  k.offLimits(ship); // the crew is hand-picked so she flies level
}

function throne(k: Kit): void {
  // Outer walls.
  const W = 880;
  const c = W / 2;
  for (const [i, x] of [0, W - 80].entries()) {
    const t = k.tower(x, 0, 80, 5 - i, { h: 46, wall: 'stone', floor: 'stone', wallW: 18, slab: 12 });
    k.roof(x, t.top, 80, 84, true);
  }
  for (const x of [84, W - 84 - 116]) {
    let y = 0;
    for (let f = 0; f < 2; f++) y = k.storey(x, y, 116, 46, { bays: 2, wall: 'stone', inner: 'iron', floor: 'stone' });
    k.teeth(x, y, 116, 'stone', 14, 16, 20);
  }
  // Inner towers, each guarding a ward.
  for (const x of [204, W - 204 - 88]) {
    const t = k.tower(x, 0, 88, 5, { h: 46, wall: 'stone', vary: 'iron', floor: 'stone', wallW: 18, slab: 12 });
    const shrine = k.storey(x + 6, t.top, 76, 44, { wall: 'glass', wallW: 12, floor: 'iron' });
    k.add('ward', x + 36, t.top, 16, 24);
    k.roof(x + 4, shrine, 80, 78, true);
  }
  // The keep, with your chair in it.
  const kw = 284;
  const kx = c - kw / 2;
  const hall = 78;
  let y = k.mass(kx, 0, kw, 1, 'stone', 71, 28);
  const wall: [number, number, 'stone' | 'iron'][] = [
    [kx, 22, 'stone'], [kx + 26, 18, 'iron'], [c - 62, 18, 'stone'], [c + 44, 18, 'stone'], [kx + kw - 44, 18, 'iron'], [kx + kw - 22, 22, 'stone'],
  ];
  const throneFloor = y;
  y = k.level(y, hall, wall, kx, kx + kw, [c - 53, c + 53], { mat: 'stone', slab: 16 });
  k.add('gold', c - 40, throneFloor, 18, 14);
  k.add('gold', c + 24, throneFloor, 18, 14);
  k.seat('king', c, throneFloor);
  for (let f = 0; f < 3; f++) {
    const inset = f * 8;
    y = k.storey(kx + inset, y, kw - inset * 2, 46, { bays: 3, wall: 'stone', inner: f % 2 ? 'glass' : 'iron', wallW: 20, innerW: 16, floor: f === 1 ? 'iron' : 'stone', slab: 12 });
  }
  y = k.storey(c - 82, y, 164, 44, { bays: 2, wall: 'stone', inner: 'glass', wallW: 18, floor: 'stone', slab: 12, over: 10 });
  k.add('ward', c - 8, y, 16, 24);
  k.roof(c - 90, y, 56, 60, true);
  k.roof(c + 34, y, 56, 60, true);
}

export const BOSSES: Arch[] = [
  { id: 'walker', name: 'THE HOSTILE TAKEOVER', regions: [0], kinds: ['boss'], build: walker, special: 'walker' },
  { id: 'appraisal', name: 'THE FINAL APPRAISAL', regions: [1], kinds: ['boss'], build: appraisal, special: 'gravity' },
  { id: 'airship', name: 'THE GOLDEN PARACHUTE', regions: [2], kinds: ['boss'], build: airship, special: 'airship' },
  { id: 'throne', name: 'YOUR CASTLE, ALLEGEDLY', regions: [3], kinds: ['boss'], build: throne, special: 'throne' },
];
