import type { Arch } from './index';
import type { Kit } from './kit';

/** A whole castle, on the backs of nine golems. */
function walker(k: Kit): void {
  const W = 540;
  const base = 26;
  k.add('chassis', 0, 0, W, base);
  const c = W / 2;
  // The strongroom: three walls on every side of Sir Reginald.
  const cols: [number, number, 'stone' | 'iron'][] = [
    [c - 132, 24, 'stone'], [c - 98, 18, 'iron'], [c - 66, 16, 'stone'], [c + 50, 16, 'stone'], [c + 80, 18, 'iron'], [c + 108, 24, 'stone'],
  ];
  let y = k.level(base, 76, cols, c - 132, c + 132, [c - 58, c + 58], { mat: 'stone', slab: 18 });
  k.seat('reginald', c, base);
  y = k.storey(c - 124, y, 248, 48, { bays: 3, wall: 'stone', inner: 'stone', wallW: 20, innerW: 16, floor: 'stone', slab: 14 });
  y = k.storey(c - 112, y, 224, 44, { bays: 3, wall: 'stone', inner: 'wood', wallW: 18, innerW: 14, floor: 'wood', slab: 12 });
  k.teeth(c - 110, y, 58, 'stone');
  k.teeth(c + 52, y, 58, 'stone');
  y = k.storey(c - 46, y, 92, 44, { wall: 'stone', wallW: 16, floor: 'wood', slab: 12 });
  const top = k.storey(c - 38, y, 76, 36, { wall: 'wood', wallW: 12 });
  k.roof(c - 42, top, 84, 58, true);
  for (const x of [4, W - 124]) {
    const t = k.tower(x, base, 120, 4, { h: 46, wall: 'stone', vary: 'brick', wallW: 20, floor: 'wood', step: 3, slab: 12 });
    k.teeth(t.x, t.top, t.w, 'stone', 14, 16, 20);
  }
}

/** What is left of it, stood up again on longer legs. */
function stilts(k: Kit): void {
  const W = 372;
  const base = 22;
  const c = W / 2;
  k.add('chassis', 0, 0, W, base);
  let y = base;
  for (const x of [12, W - 112]) y = k.tower(x, base, 100, 2, { h: 50, wall: 'stone', vary: 'wood', wallW: 18, floor: 'wood', slab: 12 }).top;
  // The one in the middle was put in last, by somebody in a hurry.
  k.col('wood', c - 10, base, 20, y - base);
  k.add('stone', 12, y, c - 12, 16);
  k.add('stone', c, y, c - 12, 16);
  y += 16;
  k.seat('reginald', c, y);
  const top = k.storey(c - 74, y, 148, 76, { wall: 'iron', wallW: 16, floor: 'wood', slab: 14, over: 8 });
  k.seat('bombardier', W - 62, y);
  k.roof(c - 80, top, 160, 62, true);
  k.teeth(16, y, 74, 'stone');
  k.add('stone', W - 24, y, 12, 14);
}

/** Everything he ever kept, stacked up again as high as it will go, with him in the middle of it. */
function stacks(k: Kit): void {
  const tw = 96;
  const gap = 30;
  const W = tw * 4 + gap * 3;
  const c = W / 2;
  const tops = [2, 3, 3, 2].map((n, i) => k.tower(i * (tw + gap), 0, tw, n, { h: 50, wall: i === 1 || i === 2 ? 'stone' : 'ice', vary: 'ice', floor: 'stone', wallW: 19, slab: 12 }).top);
  // The two in the middle hold up his desk between them.
  const deck = k.add('stone', tw + gap, tops[1], c - tw - gap, 18) && k.add('stone', c, tops[1], c - tw - gap, 18) ? tops[1] + 18 : 0;
  k.seat('archmage', c, deck);
  const top = k.storey(c - 78, deck, 156, 76, { wall: 'stone', wallW: 18, floor: 'ice', slab: 14, over: 8 });
  k.add('ward', c - 8, top, 16, 24);
  // A glass case at either end, with nothing left in it but the clerk who dusts it. The one ward is over his head.
  for (const [i, x] of [[0, 0], [3, W - tw]] as const) {
    const roof = k.storey(x + 12, tops[i], tw - 24, 44, { wall: 'glass', wallW: 11, floor: 'ice' });
    k.seat('squire', x + tw / 2, tops[i]);
    k.roof(x + 10, roof, tw - 20, 48, true);
  }
}

/** What came down, propped up on the quay. She has got no gold left on her, and she is still the biggest thing in the town. */
function wreck(k: Kit): void {
  const W = 430;
  const c = W / 2;
  // Two lots of trestles, with whatever was lying about pushed in between them.
  const props = [0, 1].map((i) => k.tower(i ? W - 118 : 18, 0, 100, 2, { h: 46, wall: i ? 'stone' : 'iron', vary: 'wood', wallW: 18, floor: 'wood', slab: 12 }).top);
  k.col('stone', c - 24, 0, 20, props[0]);
  k.col('stone', c + 4, 0, 20, props[0]);
  // The hull, in two halves, and it does not quite meet in the middle.
  let y = props[0];
  k.add('wood', 6, y, c - 6, 18);
  k.add('wood', c, y, c - 6, 18);
  y += 18;
  k.seat('bombardier', 52, y);
  k.seat('knight', W - 52, y);
  // The wheelhouse. He has nailed the door shut from the inside.
  k.seat('captain', c, y);
  const top = k.storey(c - 82, y, 164, 78, { wall: 'iron', wallW: 17, floor: 'wood', slab: 14, over: 8 });
  const nest = k.storey(c - 42, top, 84, 42, { wall: 'wood', wallW: 13, floor: 'wood', slab: 10 });
  k.roof(c - 46, nest, 92, 50, true);
  for (const x of [8, W - 98]) k.teeth(x, y, 20, 'gold', 10, 10, 10);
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
  y = k.storey(22, y, w - 44, 76, { wall: 'ice', wallW: 20, floor: 'ice', slab: 14, over: 16 });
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
  for (const p of k.pieces.slice(ship)) if ((p.mat === 'wood' || p.mat === 'iron') && !p.look) p.look = 'gilt';
}

function throne(k: Kit): void {
  const W = 716;
  const c = W / 2;
  // Inner towers, each guarding a ward, with the outer wall leaning on them.
  for (const [i, x] of [0, W - 88].entries()) {
    const t = k.tower(x, 0, 88, 5 - i, { h: 46, wall: 'marble', vary: 'iron', floor: 'marble', wallW: 18, slab: 12 });
    const shrine = k.storey(x + 6, t.top, 76, 44, { wall: 'glass', wallW: 12, floor: 'bronze' });
    k.add('ward', x + 36, t.top, 16, 24);
    k.dome(x + 4, shrine, 80, 44, 'gold', true);
  }
  for (const x of [94, W - 94 - 108]) {
    let y = 0;
    for (let f = 0; f < 2; f++) y = k.storey(x, y, 108, 46, { bays: 2, wall: 'marble', inner: 'bronze', floor: 'marble' });
    k.teeth(x, y, 108, 'marble', 14, 16, 20);
  }
  // The keep, with your chair in it.
  const kw = 284;
  const kx = c - kw / 2;
  let y = k.mass(kx, 0, kw, 1, 'stone', 71, 28);
  const throneFloor = y;
  const wall: [number, number, 'stone' | 'iron'][] = [
    [kx, 22, 'stone'], [kx + 26, 18, 'iron'], [c - 66, 18, 'stone'], [c + 48, 18, 'stone'], [kx + kw - 44, 18, 'iron'], [kx + kw - 22, 22, 'stone'],
  ];
  y = k.level(y, 82, wall, kx, kx + kw, [c - 57, c + 57], { mat: 'stone', slab: 16 });
  k.add('gold', c - 47, throneFloor, 18, 14);
  k.add('gold', c + 29, throneFloor, 18, 14);
  k.seat('king', c, throneFloor);
  for (let f = 0; f < 3; f++) {
    const inset = f * 8;
    y = k.storey(kx + inset, y, kw - inset * 2, 46, { bays: 3, wall: 'stone', inner: f % 2 ? 'glass' : 'iron', wallW: 20, innerW: 16, floor: f === 1 ? 'iron' : 'stone', slab: 12 });
  }
  y = k.storey(c - 82, y, 164, 44, { bays: 2, wall: 'marble', inner: 'glass', wallW: 18, floor: 'marble', slab: 12, over: 10 });
  k.add('ward', c - 8, y, 16, 24);
  k.roof(c - 90, y, 56, 46, true);
  k.roof(c + 34, y, 56, 46, true);
}

/** Forty tons of marble, with nobody in it. He has gone in and shut the door. */
function ladysRest(k: Kit): void {
  const W = 520;
  const c = W / 2;
  const floor = k.steps(0, 0, W, 2, 14, 16, 'marble');
  // The columns down either side, two high, with a slab along the top of them.
  const tops = [0, 1].map((i) => k.tower(i ? W - 134 : 34, floor, 100, 3, { h: 50, wall: 'marble', vary: 'stone', wallW: 18, floor: 'marble', slab: 12 }).top);
  // The little room in the middle, and the box that is all there is in it.
  k.seat('king', c, floor);
  k.add('gold', c - 54, floor, 18, 14);
  let y = k.level(floor, 80, [[c - 100, 22, 'stone'], [c - 72, 18, 'marble'], [c + 54, 18, 'marble'], [c + 78, 22, 'stone']], c - 100, c + 100, [c - 60, c + 60], { mat: 'stone', slab: 18 });
  for (let f = 0; f < 2; f++) y = k.storey(c - 92 + f * 10, y, 184 - f * 20, 44, { bays: 3, wall: 'marble', inner: f ? 'glass' : 'stone', wallW: 18, innerW: 14, floor: 'marble', slab: 12 });
  k.dome(c - 74, y, 148, 62, 'gold', true);
  for (const [i, x] of [30, W - 138].entries()) k.roof(x, tops[i], 108, 46);
}

/** Neither of them knows when to stop. Always the second half of the same battle. */
export const ENCORES: Arch[] = [
  { id: 'stilts', name: 'IT GOT UP AGAIN', regions: [0], kinds: ['boss'], build: stilts, special: 'walker', encore: true },
  { id: 'stacks', name: 'EVERYTHING HE EVER KEPT', regions: [1], kinds: ['boss'], build: stacks, special: 'gravity', encore: true },
  { id: 'wreck', name: 'SHE CAN STILL FLOAT', regions: [2], kinds: ['boss'], build: wreck, encore: true },
  { id: 'rest', name: "THE LADY'S REST", regions: [3], kinds: ['boss'], build: ladysRest, encore: true, storyOnly: true },
];

export const BOSSES: Arch[] = [
  { id: 'walker', name: 'THE HOSTILE TAKEOVER', regions: [0], kinds: ['boss'], build: walker, special: 'walker' },
  { id: 'appraisal', name: 'THE FINAL APPRAISAL', regions: [1], kinds: ['boss'], build: appraisal, special: 'gravity' },
  { id: 'airship', name: 'THE GOLDEN PARACHUTE', regions: [2], kinds: ['boss'], build: airship, special: 'airship' },
  { id: 'throne', name: 'YOUR CASTLE, ALLEGEDLY', regions: [3], kinds: ['boss'], build: throne, special: 'throne' },
];
