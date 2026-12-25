import { Builder, type Blueprint, type Piece } from '../sim/blueprint';
import { FOES, type FoeKind, type Material } from '../sim/defs';
import { archParts, flat } from '../sim/shapes';
import { LOOKS, PROPS, type Look, type RoomSet } from './props';

export type Rng = () => number;

/** Which masonry a region builds with. */
export interface Palette { wall: Material; inner: Material; floor: Material; window: Material; heavy: Material }

export interface Spot { x: number; y: number; covered: boolean }
export type Column = [x: number, w: number, mat?: Material];

const overlaps = (p: Piece, x0: number, y0: number, x1: number, y1: number): boolean =>
  p.x < x1 - 0.5 && p.x + p.w > x0 + 0.5 && p.y < y1 - 0.5 && p.y + p.h > y0 + 0.5;

/** The parts of a piece that are actually there: you can walk under an arch. */
export function solids(p: Piece): Piece[] {
  if (p.shape !== 'arch') return [p];
  const { leg, top } = archParts(p.w, p.h);
  const lintel = top + Math.min(16, Math.round((p.h - top) * 0.2));
  return [{ ...p, w: leg }, { ...p, x: p.x + p.w - leg, w: leg }, { ...p, y: p.y + p.h - lintel, h: lintel }];
}

/** A Builder that thinks in storeys, towers and arches instead of single blocks. */
export class Kit extends Builder {
  constructor(readonly r: Rng, /** 0 = cottage, 1 = colossus */ readonly s: number, readonly pal: Palette) {
    super();
  }

  // --- randomness ---------------------------------------------------------

  /** Whole number that grows from lo to hi with the size of the fortress, give or take. */
  n(lo: number, hi: number, jitter = 0.5): number {
    return Math.max(lo, Math.min(hi, Math.round(lo + (hi - lo) * this.s + (this.r() * 2 - 1) * jitter)));
  }
  /** Random multiple of `step` in lo..hi. */
  rnd(lo: number, hi: number, step = 1): number {
    return lo + Math.floor(this.r() * (Math.floor((hi - lo) / step) + 1)) * step;
  }
  chance(p: number): boolean {
    return this.r() < p;
  }
  pick<T>(list: readonly T[]): T {
    return list[Math.floor(this.r() * list.length)];
  }

  // --- masonry ------------------------------------------------------------

  /** A pillar, in segments short enough to break one at a time. Returns its top. */
  col(mat: Material, x: number, y: number, w: number, h: number, seg = 60): number {
    const count = Math.max(1, Math.ceil(h / seg));
    let at = y;
    for (let i = 0; i < count; i++) {
      const part = Math.round((h * (i + 1)) / count) - Math.round((h * i) / count);
      this.add(mat, x, at, w, part);
      at += part;
    }
    return y + h;
  }

  /** Columns of equal height with beams on top. Beams meet at `cuts`. Returns the new floor. */
  level(y: number, h: number, cols: Column[], x0: number, x1: number, cuts: number[], o: { mat?: Material; slab?: number; wall?: Material } = {}): number {
    for (const [x, w, mat] of cols) this.col(mat ?? o.wall ?? this.pal.wall, x, y, w, h);
    const edges = [x0, ...cuts, x1];
    for (let i = 0; i + 1 < edges.length; i++) this.add(o.mat ?? this.pal.floor, edges[i], y + h, edges[i + 1] - edges[i], o.slab ?? 10);
    return y + h + (o.slab ?? 10);
  }

  /** One storey: outer walls, inner posts, floor beams that always meet above a post. */
  storey(x: number, y: number, w: number, h: number, o: {
    bays?: number; wall?: Material; inner?: Material; floor?: Material; wallW?: number; innerW?: number; slab?: number; over?: number;
  } = {}): number {
    const bays = o.bays ?? 1;
    const wallW = o.wallW ?? 14;
    const innerW = o.innerW ?? 12;
    const over = o.over ?? 0;
    const cols: Column[] = [[x, wallW, o.wall ?? this.pal.wall], [x + w - wallW, wallW, o.wall ?? this.pal.wall]];
    const cuts: number[] = [];
    for (let i = 1; i < bays; i++) {
      const c = Math.round(x + (w * i) / bays);
      cols.push([c - innerW / 2, innerW, o.inner ?? this.pal.inner]);
      cuts.push(c);
    }
    return this.level(y, h, cols, x - over, x + w + over, cuts, { mat: o.floor, slab: o.slab });
  }

  roof(x: number, y: number, w: number, h: number, flag = false): number {
    this.add('roof', x, y, w, h, { shape: 'roof', flag });
    return y + h;
  }

  dome(x: number, y: number, w: number, h: number, mat: Material = 'copper', flag = false): number {
    this.add(mat, x, y, w, h, { shape: 'dome', flag });
    return y + h;
  }
  /** One solid arch, open underneath. Returns the height of its flat top. */
  arch(x: number, y: number, w: number, h: number, mat: Material = this.pal.wall): number {
    this.add(mat, x, y, w, h, { shape: 'arch' });
    return y + h;
  }
  /** A particular piece of furniture, centred on x. */
  put(look: Look, x: number, y: number): number {
    const p = PROPS[look];
    return this.add(p.mat, x - p.w / 2, y, p.w, p.h, { look });
  }
  /** The same, dangling from piece `from`. */
  dangle(look: Look, from: number, x: number, yTop: number, length: number): number {
    const p = PROPS[look];
    const load = this.hang(from, x, yTop, length, p.mat, p.w, p.h);
    this.pieces[load].look = look;
    return load;
  }

  /** Tooth-like blocks along a parapet, always one at each end. */
  teeth(x: number, y: number, w: number, mat: Material = this.pal.wall, tw = 12, th = 14, gap = 22): void {
    const count = Math.max(2, Math.floor((w + gap) / (tw + gap)));
    for (let i = 0; i < count; i++) this.add(mat, Math.round(x + ((w - tw) * i) / (count - 1)), y, tw, th);
  }

  /** A single-room tower. Upper floors may step inwards. Returns its top (before any roof). */
  tower(x: number, y: number, w: number, floors: number, o: {
    h?: number; step?: number; wall?: Material; floor?: Material; over?: number; wallW?: number; vary?: Material; slab?: number;
  } = {}): { top: number; x: number; w: number } {
    for (let i = 0; i < floors; i++) {
      const inset = (o.step ?? 0) * i;
      const wall = o.vary && i % 2 ? o.vary : o.wall ?? this.pal.wall;
      y = this.storey(x + inset, y, w - inset * 2, o.h ?? 42, { wall, floor: o.floor, over: o.over, wallW: o.wallW, slab: o.slab });
    }
    const inset = (o.step ?? 0) * Math.max(0, floors - 1);
    return { top: y, x: x + inset, w: w - inset * 2 };
  }

  /** Finishes a tower with a spire, a parapet or a small belvedere. */
  crown(x: number, y: number, w: number, style: 'spire' | 'teeth' | 'lantern' = this.pick(['spire', 'teeth', 'lantern'])): number {
    if (style === 'teeth') {
      this.teeth(x, y, w);
      return y + 14;
    }
    if (style === 'spire') return this.roof(x + 2, y, w - 4, Math.round(w * (0.55 + this.r() * 0.35)), true);
    const lw = Math.max(34, Math.round(w * 0.55));
    const lx = Math.round(x + (w - lw) / 2);
    const top = this.storey(lx, y, lw, 30, { wall: this.pal.inner, wallW: 8, slab: 8, over: 4 });
    return this.roof(lx - 2, top, lw + 4, Math.round(lw * 0.6), true);
  }

  /** Piers with stepped capitals, so the gaps read as arches. Returns the deck height. */
  arcade(x: number, y: number, spans: number, pitch: number, h: number, o: { pier?: number; mat?: Material; deck?: Material; deckH?: number; steps?: number } = {}): number {
    const pier = o.pier ?? 20;
    const mat = o.mat ?? this.pal.wall;
    const steps = o.steps ?? 2;
    const spread = Math.min(26, Math.floor((pitch - pier - 14) / 4) * 2);
    for (let i = 0; i <= spans; i++) {
      const c = x + pitch * i;
      let top = this.col(mat, c - pier / 2, y, pier, h - steps * 10, 48);
      for (let k = 1; k <= steps; k++) {
        const w = pier + (spread * k * 2) / steps;
        this.add(mat, c - w / 2, top, w, 10);
        top += 10;
      }
    }
    const end = pier / 2 + spread;
    for (let i = 0; i < spans; i++) {
      const a = i === 0 ? x - end : x + pitch * i;
      const b = i === spans - 1 ? x + pitch * spans + end : x + pitch * (i + 1);
      this.add(o.deck ?? this.pal.floor, a, y + h, b - a, o.deckH ?? 12);
    }
    return y + h + (o.deckH ?? 12);
  }

  /** Solid stepped pile: domes, pediments and plinths. Returns its top. */
  steps(x: number, y: number, w: number, layers: number, shrink: number, h: number, mat: Material): number {
    for (let i = 0; i < layers; i++) {
      const lw = w - shrink * 2 * i;
      if (lw < 10) break;
      const parts = Math.max(1, Math.round(lw / 110));
      for (let k = 0; k < parts; k++) {
        const a = Math.round((lw * k) / parts);
        this.add(mat, x + shrink * i + a, y, Math.round((lw * (k + 1)) / parts) - a, h);
      }
      y += h;
    }
    return y;
  }

  /** Solid wall of big offset blocks. Returns its top. */
  mass(x: number, y: number, w: number, courses: number, mat: Material, bw = 48, bh = 28): number {
    for (let c = 0; c < courses; c++) {
      const cuts: number[] = [];
      for (let q = c % 2 ? bw / 2 : bw; q < w - 10; q += bw) cuts.push(q);
      const e = [0, ...cuts, w];
      for (let i = 0; i + 1 < e.length; i++) this.add(mat, x + e[i], y, e[i + 1] - e[i], bh);
      y += bh;
    }
    return y;
  }

  /** Something heavy dangling from piece `from`. */
  hang(from: number, x: number, yTop: number, length: number, mat: Material, w: number, h: number): number {
    const load = this.add(mat, x - w / 2, yTop - length - h, w, h);
    this.join('rope', from, load, x, yTop, x, yTop - length);
    return load;
  }
  last(): number {
    return this.pieces.length - 1;
  }

  /** Pieces that heroes and crates must stay off, because they would tip over. */
  readonly keepOff = new Set<Piece>();
  offLimits(from: number, to = this.pieces.length): void {
    for (const p of this.pieces.slice(from, to)) this.keepOff.add(p);
  }

  // --- furnishing ---------------------------------------------------------

  /** Every place where something w by h can stand with its feet fully supported. */
  spots(w: number, h: number): Spot[] {
    const left = Math.min(...this.pieces.map((p) => p.x));
    const right = Math.max(...this.pieces.map((p) => p.x + p.w));
    const tops = new Set<number>([0]);
    for (const p of this.pieces) if (flat(p.shape) && p.mat !== 'roof' && !p.look && p.w >= 20) tops.add(p.y + p.h);
    const hung = new Set(this.joints.filter((j) => j.kind === 'rope').map((j) => j.b));
    const out: Spot[] = [];
    for (const y of tops) {
      const under = this.pieces.filter((p, i) => Math.abs(p.y + p.h - y) < 0.5 && flat(p.shape) && p.mat !== 'roof' && !p.look && !hung.has(i) && !this.keepOff.has(p));
      const near = this.pieces.flatMap(solids).filter((p) => p.y < y + h && p.y + p.h > y + 0.5);
      const above = this.pieces.flatMap(solids).filter((p) => p.y >= y + h - 1 && !this.keepOff.has(p));
      const held = (x: number) => y === 0 || under.some((p) => p.x <= x && p.x + p.w >= x);
      for (let x = Math.ceil(left + w / 2 + 3); x <= right - w / 2 - 3; x += 4) {
        if (!held(x - w / 2) || !held(x) || !held(x + w / 2)) continue;
        if (near.some((p) => overlaps(p, x - w / 2 - 2, y, x + w / 2 + 2, y + h))) continue;
        const covered = above.some((p) => p.x < x && p.x + p.w > x);
        if (y === 0 && !covered) continue;
        out.push({ x, y, covered });
      }
    }
    return out;
  }

  private taken: { x: number; y: number; w: number; h: number }[] = [];
  private free(x: number, y: number, w: number, h: number): boolean {
    return !this.taken.some((t) => Math.abs(t.x - x) < (t.w + w) / 2 + 3 && t.y < y + h && t.y + t.h > y);
  }

  /** Puts one hero at an exact place, for bosses. */
  seat(kind: FoeKind, x: number, y: number): void {
    this.foe(kind, x, y);
    this.taken.push({ x, y, w: FOES[kind].w, h: FOES[kind].h });
  }

  garrison(kinds: FoeKind[]): void {
    const all = [this.spots(20, 34), this.spots(23, 34)];
    for (const kind of kinds) {
      const spots = all[FOES[kind].w > 18 ? 1 : 0];
      const def = FOES[kind];
      const likesHeights = kind === 'archer' || kind === 'bombardier' || kind === 'bard';
      let best: Spot | null = null;
      let score = -1;
      for (const s of spots) {
        if (!this.free(s.x, s.y, def.w, def.h)) continue;
        const gap = Math.min(260, ...this.foes.map((f) => Math.hypot(f.x - s.x, (f.y - s.y) * 1.4)));
        const taste = likesHeights ? (s.covered ? 0.5 : 1.3) * (0.7 + s.y / 500) : s.covered ? 1.2 : 0.55;
        const v = gap * taste * (0.55 + this.r() * 0.45);
        if (v > score) { score = v; best = s; }
      }
      if (best && score > 12) this.seat(kind, best.x, best.y);
    }
  }

  /** Scatters kegs or treasure indoors. */
  stash(mat: 'keg' | 'gold', count: number): void {
    const [w, h] = mat === 'keg' ? [14, 18] : [18, 14];
    const spots = this.spots(w + 2, h + 6).filter((s) => s.covered);
    for (let i = 0; i < count; i++) {
      const open = spots.filter((s) => this.free(s.x, s.y, w, h));
      if (!open.length) return;
      const s = this.pick(open);
      this.add(mat, s.x - w / 2, s.y, w, h);
      this.taken.push({ x: s.x, y: s.y, w, h });
    }
  }

  /** Moves the furniture in: rooms on one floor tend to share a purpose. */
  furnish(count: number, sets: RoomSet[]): void {
    const purpose = new Map<number, RoomSet>();
    const cache = new Map<string, Spot[]>();
    let last: Look | null = null;
    for (let i = 0; i < count * 2 && count > 0; i++) {
      const look: Look = this.pick(LOOKS);
      const p = PROPS[look];
      const mine = (p.sets as readonly RoomSet[]).filter((s) => sets.includes(s));
      if (!mine.length || look === last) continue;
      const w = Math.ceil(p.w / 8) * 8 + 2;
      const h = Math.ceil(p.h / 8) * 8 + 2;
      const key = `${w}x${h}`;
      const spots = cache.get(key) ?? this.spots(w, h);
      cache.set(key, spots);
      const room = (y: number) => {
        if (!purpose.has(y)) purpose.set(y, mine[0]);
        return purpose.get(y)!;
      };
      const open = spots.filter((s) => (s.covered || p.outside) && this.free(s.x, s.y, w, h) && (!purpose.has(s.y) || mine.includes(purpose.get(s.y)!) || this.r() < 0.12));
      if (!open.length) continue;
      const s = this.pick(open);
      room(s.y);
      this.put(look, s.x, s.y);
      this.taken.push({ x: s.x, y: s.y, w: p.w, h: p.h });
      last = look;
      count--;
    }
  }

  /** Lanterns, birdcages and bells under the ceilings, wherever nothing is in the way. */
  hangings(count: number): void {
    const hung = new Set(this.joints.flatMap((j) => [j.a, j.b]));
    const beams = this.pieces.flatMap((p, i) => (flat(p.shape) && !p.look && p.w >= 40 && p.h <= 18 && p.y > 40 && p.mat !== 'roof' && !hung.has(i) && !this.keepOff.has(p) ? [{ p, i }] : []));
    for (let tries = 0; tries < count * 6 && count > 0 && beams.length; tries++) {
      const { p, i } = this.pick(beams);
      const look: Look = this.pick(['lantern', 'lantern', 'cage', 'bell'] as const);
      const { w, h } = PROPS[look];
      const x = Math.round(p.x + p.w * (0.3 + this.r() * 0.4));
      const rope = 8;
      const y = p.y - rope - h;
      const blocked = this.pieces.flatMap(solids).some((q) => q !== p && overlaps(q, x - w / 2 - 6, y - 5, x + w / 2 + 6, p.y - 0.5));
      if (blocked || !this.free(x, y - 4, w + 6, h + rope)) continue;
      this.dangle(look, i, x, p.y, rope);
      this.taken.push({ x, y, w, h: h + rope });
      count--;
    }
  }

  /** Swaps masonry for its cousins so no two places are built alike. Jointed and balanced parts keep their weight. */
  reskin(swap: Partial<Record<Material, Material>>, from = 0, to = 1e9): void {
    const fixed = new Set(this.joints.flatMap((j) => [j.a, j.b]));
    this.pieces.forEach((p, i) => {
      if (p.look || p.y < from || p.y >= to || fixed.has(i) || this.keepOff.has(p)) return;
      const next = swap[p.mat];
      if (!next) return;
      p.shape ??= p.mat === 'roof' ? 'roof' : 'box';
      p.mat = next;
    });
  }

  /** Shifts everything so the fortress starts at x = 0. */
  finish(id: string, name: string, special?: Blueprint['special']): Blueprint {
    const dx = -Math.floor(Math.min(...this.pieces.map((p) => p.x)));
    for (const p of this.pieces) p.x += dx;
    for (const f of this.foes) f.x += dx;
    for (const j of this.joints) { j.ax += dx; j.bx += dx; }
    return this.done(id, name, special);
  }
}
