import type { Blueprint } from '../sim/blueprint';
import { FOES, type FoeKind } from '../sim/defs';
import { makeRng } from '../sim/rng';
import { AUDIT } from './audit';
import { BOSSES } from './bosses';
import { CASTLE } from './castle';
import { COAST } from './coast';
import { Kit, type Palette } from './kit';
import { MARCHES } from './marches';

export type FortKind = 'battle' | 'elite' | 'boss';
export interface Arch {
  id: string;
  name: string;
  regions: number[];
  kinds: FortKind[];
  build: (k: Kit) => void;
  special?: Blueprint['special'];
}
export interface FortressOrder { region: number; kind: FortKind; depth: number; difficulty: number; seed: number; avoid?: string[] }

export const ARCHITECTURES: Arch[] = [...MARCHES, ...AUDIT, ...COAST, ...CASTLE, ...BOSSES];
export const MAX_PIECES = 210;

const PALETTES: Palette[][] = [
  [{ wall: 'stone', inner: 'wood', floor: 'wood', window: 'glass', heavy: 'stone' }, { wall: 'wood', inner: 'wood', floor: 'wood', window: 'glass', heavy: 'stone' }],
  [{ wall: 'ice', inner: 'glass', floor: 'ice', window: 'glass', heavy: 'stone' }, { wall: 'stone', inner: 'ice', floor: 'ice', window: 'glass', heavy: 'ice' }],
  [{ wall: 'iron', inner: 'wood', floor: 'wood', window: 'glass', heavy: 'iron' }, { wall: 'wood', inner: 'iron', floor: 'wood', window: 'glass', heavy: 'iron' }],
  [{ wall: 'stone', inner: 'iron', floor: 'stone', window: 'glass', heavy: 'iron' }, { wall: 'stone', inner: 'stone', floor: 'iron', window: 'glass', heavy: 'iron' }],
];

/** Who may be hired, and how eagerly, by region and floor. */
function roll(region: number, depth: number): [FoeKind, number][] {
  const t = region * 8 + depth;
  const list: [FoeKind, number][] = [['squire', Math.max(1, 6 - t * 0.2)], ['knight', 1.5 + t * 0.12]];
  if (t >= 1) list.push(['archer', 2]);
  if (t >= 3) list.push(['engineer', 1.2]);
  if (t >= 5) list.push(['priest', 1.2]);
  if (t >= 9) list.push(['mage', 1.3]);
  if (t >= 17) list.push(['bombardier', 1.6]);
  return list;
}

function hire(k: Kit, o: FortressOrder): FoeKind[] {
  let budget = 4 + o.depth * 1.3 + o.region * 5;
  if (o.kind === 'elite') budget *= 1.5;
  if (o.kind === 'boss') budget = 5 + o.region * 2;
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
    if (right - left > 860) return;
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
    if (o.kind !== 'boss') outworks(k, 46 + size * 100);
    k.garrison(hire(k, o));
    k.stash('keg', Math.round((o.region === 2 ? 4 : 1.5) + size * 3 * r()));
    k.stash('gold', Math.round((o.kind === 'elite' ? 3 : 0.6) + r() * 1.6 + (o.region >= 2 ? 1 : 0)));
    if (k.pieces.length <= MAX_PIECES) return k.finish(arch.id, arch.name, arch.special);
    size *= 0.85;
  }
}

/** The one door into this folder: a complete, stable, garrisoned fortress. */
export function makeFortress(o: FortressOrder): Blueprint {
  const fits = ARCHITECTURES.filter((a) => a.regions.includes(o.region) && a.kinds.includes(o.kind));
  const fresh = fits.filter((a) => !o.avoid?.includes(a.id));
  const pool = fresh.length ? fresh : fits;
  // Styles that belong to this region come up twice as often as visitors.
  const weighted = pool.flatMap((a) => (a.regions[0] === o.region ? [a, a] : [a]));
  return buildFortress(weighted[Math.floor(makeRng(o.seed)() * weighted.length)], o);
}
