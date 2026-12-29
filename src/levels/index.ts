import type { Blueprint } from '../sim/blueprint';
import { FORT_H, FORT_W } from '../config';
import { FOES, type FoeKind, type Material } from '../sim/defs';
import { makeRng } from '../sim/rng';
import { AUDIT } from './audit';
import { BOSSES, ENCORES } from './bosses';
import { CASTLE } from './castle';
import { COAST } from './coast';
import { Kit, type Palette } from './kit';
import { LANDMARKS } from './landmarks';
import { MARCHES } from './marches';
import type { RoomSet } from './props';
import { WONDERS } from './wonders';

export type FortKind = 'battle' | 'elite' | 'boss';
export interface Arch {
  id: string;
  name: string;
  regions: number[];
  kinds: FortKind[];
  build: (k: Kit) => void;
  special?: Blueprint['special'];
  /** What the rooms are for; otherwise the region decides. */
  rooms?: RoomSet[];
  /** A complete picture: no yards are added, and it turns up more often. */
  landmark?: boolean;
  /** Never a battle of its own, only the second half of one. */
  encore?: boolean;
  /** Only ever stands in the story. */
  storyOnly?: boolean;
}
export interface FortressOrder { region: number; kind: FortKind; depth: number; difficulty: number; seed: number; avoid?: string[]; /** Share of the full garrison, when several strongholds stand in a row. */ share?: number; story?: boolean }

export const ARCHITECTURES: Arch[] = [...LANDMARKS, ...MARCHES, ...AUDIT, ...COAST, ...CASTLE, ...WONDERS, ...BOSSES, ...ENCORES];
export const MAX_PIECES = 220;

const PALETTES: Palette[][] = [
  [{ wall: 'stone', inner: 'wood', floor: 'wood', window: 'glass', heavy: 'stone' }, { wall: 'wood', inner: 'wood', floor: 'wood', window: 'glass', heavy: 'stone' }],
  [{ wall: 'ice', inner: 'glass', floor: 'ice', window: 'glass', heavy: 'stone' }, { wall: 'stone', inner: 'ice', floor: 'ice', window: 'glass', heavy: 'ice' }],
  [{ wall: 'iron', inner: 'wood', floor: 'wood', window: 'glass', heavy: 'iron' }, { wall: 'wood', inner: 'iron', floor: 'wood', window: 'glass', heavy: 'iron' }],
  [{ wall: 'stone', inner: 'iron', floor: 'stone', window: 'glass', heavy: 'iron' }, { wall: 'stone', inner: 'stone', floor: 'iron', window: 'glass', heavy: 'iron' }],
];

type Swap = Partial<Record<Material, Material>>;
/** Local building habits. One is picked for the lower floors and another for the upper ones. */
const HABITS: Swap[][] = [
  [{}, { stone: 'brick' }, { stone: 'brick', roof: 'thatch' }, { wood: 'bamboo', roof: 'thatch' }, { stone: 'clay' }, { glass: 'hay' }],
  [{}, { stone: 'marble' }, { stone: 'bone', glass: 'crystal' }, { ice: 'marble' }, { wood: 'copper', stone: 'brick' }, { ice: 'crystal' }],
  [{}, { iron: 'copper', stone: 'brick' }, { iron: 'obsidian' }, { wood: 'bamboo', roof: 'cloth' }, { stone: 'obsidian', roof: 'cloth' }, { iron: 'bronze' }],
  [{}, { stone: 'marble' }, { stone: 'marble', iron: 'bronze' }, { stone: 'obsidian', iron: 'copper' }, { wood: 'gold', stone: 'marble' }, { glass: 'crystal', iron: 'bronze' }],
];
const ROOMS: RoomSet[][] = [['farm', 'store', 'kitchen', 'bedroom'], ['office', 'library', 'ice'], ['coast', 'store', 'armoury'], ['royal', 'bedroom', 'armoury', 'bath']];

/** Who may be hired, and how eagerly, by region and floor. */
function roll(region: number, depth: number): [FoeKind, number][] {
  const t = region * 8 + depth;
  const list: [FoeKind, number][] = [['squire', Math.max(1, 6 - t * 0.2)], ['knight', 1.5 + t * 0.12]];
  if (t >= 1) list.push(['archer', 2], ['goose', 1]);
  if (t >= 2) list.push(['cook', 1.2]);
  if (t >= 3) list.push(['engineer', 1.2]);
  if (t >= 5) list.push(['priest', 1.2]);
  if (t >= 6) list.push(['taxman', 1.2]);
  if (t >= 8) list.push(['jester', 1.2], ['alchemist', 1.2]);
  if (t >= 9) list.push(['mage', 1.3]);
  if (t >= 11) list.push(['bard', 1]);
  if (t >= 14) list.push(['paladin', 1.2]);
  if (t >= 17) list.push(['bombardier', 1.6]);
  return list;
}

function hire(k: Kit, o: FortressOrder): FoeKind[] {
  let budget = 4 + o.depth * 1.3 + [0, 7, 12, 15][o.region];
  if (o.kind === 'elite') budget *= 1.5;
  if (o.kind === 'boss') budget = 5 + o.region * 2;
  budget *= o.share ?? 1;
  const staff: FoeKind[] = [];
  if (o.kind === 'elite') { staff.push('bailiff'); budget -= FOES.bailiff.cost; }
  const pool = roll(o.region, o.depth);
  while (budget >= 1 && staff.length < 20) {
    const open = pool.filter(([kind]) => FOES[kind].cost <= budget && (kind === 'squire' || kind === 'knight' || staff.filter((s) => s === kind).length < 2 + o.region));
    if (!open.length) break;
    let pick = k.r() * open.reduce((s, [, w]) => s + w, 0);
    const kind = (open.find(([, w]) => (pick -= w) <= 0) ?? open[0])[0];
    staff.push(kind);
    budget -= FOES[kind].cost;
  }
  while (staff.length < 3) staff.push('squire');
  return staff;
}

/** Surrounds the landmark with yards, walls and lookouts until the place feels big enough. */
function outworks(k: Kit, target: number): void {
  for (let i = 0; k.pieces.length < target && i < 8; i++) {
    const left = Math.min(...k.pieces.map((p) => p.x));
    const right = Math.max(...k.pieces.map((p) => p.x + p.w));
    if (right - left > FORT_W - 170) return;
    const style = k.pick(['yard', 'lookout', 'bastion'] as const);
    const w = style === 'yard' ? 156 : style === 'lookout' ? 66 : 90;
    const x = Math.round(i % 2 ? right + 10 : left - w - 10);
    const more = k.s > 0.45 ? 1 : 0;
    if (style === 'yard') {
      let y = 0;
      for (let f = 0; f < 1 + k.rnd(0, 1) + more; f++) y = k.storey(x, y, w, 42, { bays: 2, floor: 'wood' });
      if (k.chance(0.5)) k.teeth(x, y, w);
      else for (const b of [0, 1]) k.roof(x + 78 * b + 2, y, 74, 36, b === 0);
    } else if (style === 'lookout') {
      const t = k.tower(x + 8, 0, w - 16, k.rnd(2, 3) + more, { h: 40, wallW: 11, over: 8 });
      k.roof(x + 2, t.top, w - 4, 46, true);
    } else {
      const t = k.tower(x, 0, w, k.rnd(1, 2) + more, { h: 44, wall: k.pal.heavy, wallW: 22, slab: 12 });
      k.teeth(x, t.top, w, k.pal.heavy, 14, 16, 20);
    }
  }
}

export function buildFortress(arch: Arch, o: FortressOrder): Blueprint {
  const lift = o.kind === 'elite' ? 0.28 : 0;
  let size = Math.min(1, o.depth * 0.075 + o.region * 0.14 + lift);
  for (let attempt = 0; ; attempt++) {
    const r = makeRng(o.seed * 31 + attempt);
    const k = new Kit(r, size, PALETTES[o.region][r() < 0.5 ? 0 : 1]);
    arch.build(k);
    if (o.kind !== 'boss') {
      if (!arch.landmark) outworks(k, 46 + size * 80);
      const top = Math.max(...k.pieces.map((p) => p.y + p.h));
      const cut = Math.round(top * (0.3 + r() * 0.4));
      k.reskin(k.pick(HABITS[o.region]), 0, cut);
      k.reskin(k.pick(HABITS[o.region]), cut);
    }
    k.garrison(hire(k, o));
    k.stash('keg', Math.round((o.region === 2 ? 3 : 1.2) + size * 2 * r()));
    k.stash('gold', Math.round((o.kind === 'elite' ? 3 : 0.6) + r() * 1.6 + (o.region >= 2 ? 1 : 0)));
    if (arch.special !== 'airship') k.furnish(o.kind === 'boss' ? 8 : Math.round(9 + size * 14), arch.rooms ?? ROOMS[o.region]);
    if (o.kind !== 'boss' && !arch.special) k.hangings(1 + Math.round(size * 3));
    const plan = k.finish(arch.id, arch.name, arch.special);
    // Small places stand mid-field; the walking one starts as far away as it can.
    plan.offset = Math.max(0, Math.round((FORT_W - plan.width) * (arch.special === 'walker' ? 1 : 0.5)));
    if ((k.pieces.length <= MAX_PIECES && plan.width <= FORT_W && plan.height <= FORT_H) || attempt > 14) return plan;
    size *= 0.82;
  }
}

/** The one door into this folder: a complete, stable, garrisoned fortress. */
export function makeFortress(o: FortressOrder): Blueprint {
  const fits = ARCHITECTURES.filter((a) => !a.encore && a.regions.includes(o.region) && a.kinds.includes(o.kind));
  const fresh = fits.filter((a) => !o.avoid?.includes(a.id));
  const pool = fresh.length ? fresh : fits;
  // Styles that belong to this region come up twice as often as visitors, and landmarks more often still.
  const weighted = pool.flatMap((a) => Array<Arch>(a.landmark ? 6 : a.regions[0] === o.region ? 2 : 1).fill(a));
  return buildFortress(weighted[Math.floor(makeRng(o.seed)() * weighted.length)], o);
}

/** How many strongholds stand one behind the other. */
export function siegeLength(region: number, kind: FortKind, depth: number, seed: number): number {
  const t = region * 8 + depth;
  if (kind === 'boss') return 2;
  if (kind === 'elite') return t >= 16 ? 3 : 2;
  return t < 2 ? 1 : t < 9 ? 1 + (makeRng(seed ^ 0x51e6e)() < 0.55 ? 1 : 0) : t < 20 ? 2 : 2 + (makeRng(seed ^ 0x51e6e)() < 0.4 ? 1 : 0);
}

/** A whole battle: every stronghold in the order you meet them. Bosses are always at the back. */
export function makeSiege(o: FortressOrder): Blueprint[] {
  const n = siegeLength(o.region, o.kind, o.depth, o.seed);
  const share = [1, 0.62, 0.48][n - 1];
  const avoid = [...(o.avoid ?? [])];
  const all = Array.from({ length: n }, (_, i) => {
    const last = i === n - 1;
    const kind = o.kind === 'boss' && !last ? 'battle' : o.kind;
    const plan = makeFortress({ ...o, kind, seed: o.seed + i * 7717, avoid, share: o.kind === 'boss' ? (last ? 1 : 0.45) : share, depth: last ? o.depth : Math.max(0, o.depth - 1) });
    avoid.push(plan.id);
    return plan;
  });
  const again = o.kind === 'boss' && ENCORES[o.region];
  if (again && (o.story || !again.storyOnly)) all.push(buildFortress(again, { ...o, seed: o.seed + 7717, share: 0.7 }));
  return all;
}
