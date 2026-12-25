/** Turns a region's route into real country: clearings, roads between them, and things growing beside the roads. Plain data; nothing here draws. */
import type { Scenery } from '../art/world';
import type { Dot } from '../art/ground';
import { FLAT } from '../art/ground';
import type { MapNode } from '../run/map';
import type { NodeKind } from '../run/types';
import { makeRng } from '../sim/rng';
import { LOOKS } from '../story/folk';
import { sizeOf, THEMES, type Thing } from './rooms';

export interface Spot { id: number; row: number; x: number; y: number; kind: NodeKind | 'start' }
export interface P { x: number; y: number }
export interface Road { from: number; to: number; pts: P[] }
export interface Rect { x: number; y: number; w: number; h: number }
export interface Field { w: number; h: number; region: number; dir: 'east' | 'north'; spots: Map<number, Spot>; roads: Road[]; entry: P[]; things: Thing[]; dots: Dot[] }

export const START = -1;
/** Half the width of a road and of the clearing around a stop. */
export const ROAD = 46;
export const YARD = { x: 138, y: 96 };
/** Buildings are drawn this much smaller than they are in a fight. */
export const FORT = 0.5;
/** The marches and the coast run east. The ice and the castle are climbed. */
const DIRS = ['east', 'north', 'east', 'north'] as const;
export const isFort = (k: Spot['kind']): boolean => k === 'battle' || k === 'elite' || k === 'boss';

/** Where the building stands: right across the road, so there is only one way past it. */
export function fortAt(f: Field, s: Spot): P { return f.dir === 'east' ? { x: s.x + 280, y: s.y + 34 } : { x: s.x, y: s.y - 92 }; }
/** Where a cart, a tent or a stranger waits: beside the road, never on it. */
export function asideAt(f: Field, s: Spot): P { return f.dir === 'east' ? { x: s.x, y: s.y - 74 } : { x: s.x - 150, y: s.y - 18 }; }

const bend = (t: number): number => { const u = Math.max(0, Math.min(1, (t - 0.12) / 0.72)); return u * u * (3 - 2 * u); };
function lay(a: P, b: P, dir: 'east' | 'north', wob: number): P[] {
  const n = 28;
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const w = Math.sin(t * Math.PI) * Math.sin(t * 7 + wob) * 16;
    return dir === 'east' ? { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * bend(t) + w } : { x: a.x + (b.x - a.x) * bend(t) + w, y: a.y + (b.y - a.y) * t };
  });
}

export function layField(map: MapNode[], region: number, seed: number): Field {
  const r = makeRng(seed);
  const dir = DIRS[region];
  const rows = Math.max(...map.map((n) => n.row));
  const [w, h] = dir === 'east' ? [430 + 560 + rows * 690 + 640, 1520] : [1960, 500 + 520 + rows * 590 + 620];
  const spots = new Map<number, Spot>();
  const across = (col: number) => (dir === 'east' ? 380 + col * 295 : 315 + col * 443);
  const place = (id: number, row: number, col: number, kind: Spot['kind'], jx = 0, jy = 0) =>
    spots.set(id, dir === 'east' ? { id, row, kind, x: Math.round(row < 0 ? 330 : 900 + row * 690 + jx * 22), y: Math.round(across(col) + jy * 20) } : { id, row, kind, x: Math.round(across(col) + jx * 24), y: Math.round(h - (row < 0 ? 330 : 860 + row * 590 + jy * 18)) });
  place(START, -1, 1.5, 'start');
  for (const n of map) place(n.id, n.row, n.col, n.kind, n.jx, n.jy);
  const roads: Road[] = [];
  const link = (from: number, to: number) => roads.push({ from, to, pts: lay(spots.get(from)!, spots.get(to)!, dir, r() * 6) });
  for (const n of map) { if (n.row === 0) link(START, n.id); n.next.forEach((id) => link(n.id, id)); }
  const s = spots.get(START)!;
  const entry = lay(dir === 'east' ? { x: -60, y: s.y + 20 } : { x: s.x, y: h + 60 }, s, dir, 1);

  const f: Field = { w, h, region, dir, spots, roads, entry, things: [], dots: [] };
  // The art is drawn at half size.
  const dot = (p: P, half: number, plain = false) => f.dots.push({ x: p.x / 2, y: p.y / 2, r: half / 2, plain });
  for (const { pts } of [...roads, { pts: entry }]) for (let i = 1; i < pts.length; i++) for (const k of [0, 0.34, 0.67]) dot({ x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * k, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * k }, ROAD + 12);
  for (const q of spots.values()) {
    for (const [dx, dy, half] of [[0, 0, 118], [-52, 6, 92], [52, 6, 92]]) dot({ x: q.x + dx, y: q.y + dy }, half);
    if (isFort(q.kind)) { const b = fortAt(f, q); for (let k = -2; k <= 2; k++) dot({ x: b.x + k * 58, y: b.y - 34 }, 66, true); } else if (q.kind !== 'start') { const b = asideAt(f, q); for (const k of [-60, 0, 60]) dot({ x: b.x + k, y: b.y }, 64, true); }
  }
  plant(f, r);
  return f;
}

/** Trees and so on, wherever they hide neither the road nor each other. */
function plant(f: Field, r: () => number): void {
  const { w, h, region, dir } = f;
  const pick = <T>(l: readonly T[]): T => l[Math.floor(r() * l.length)];
  const kept: Rect[] = [];
  for (const s of f.spots.values()) {
    if (isFort(s.kind)) { const b = fortAt(f, s); kept.push({ x: b.x - 190, y: b.y - 250, w: 380, h: 290 }); } else if (s.kind !== 'start') { const b = asideAt(f, s); kept.push({ x: b.x - 170, y: b.y - 200, w: 340, h: 230 }); }
    kept.push({ x: s.x - 190, y: s.y - 150, w: 380, h: 260 });
  }
  const road = [...f.roads.flatMap((q) => q.pts), ...f.entry];
  const near = new Map<string, P[]>();
  for (const p of road) { const k = `${Math.floor(p.x / 200)},${Math.floor(p.y / 200)}`; near.set(k, [...(near.get(k) ?? []), p]); }
  const about = (a: Rect): P[] => { const out: P[] = []; for (let i = Math.floor(a.x / 200); i <= Math.floor((a.x + a.w) / 200); i++) for (let j = Math.floor(a.y / 200); j <= Math.floor((a.y + a.h) / 200); j++) out.push(...(near.get(`${i},${j}`) ?? [])); return out; };
  const hits = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  const told = new Set<string>();
  const sow = (k: Scenery, x: number, y: number, afloat: boolean): boolean => {
    const s = sizeOf(k);
    // Nothing may stand in front of a road, or on it.
    const pic: Rect = { x: x - s.w, y: y - s.h * 2, w: s.w * 2, h: s.h * 2 };
    if (pic.x < 8 || pic.x + pic.w > w - 8 || pic.y < 60 || y > h - 12) return false;
    const m = ROAD + 14;
    const zone: Rect = { x: pic.x - m + 18, y: pic.y - m * FLAT, w: pic.w + 2 * m - 36, h: pic.h + 2 * m * FLAT };
    if (about(zone).some((p) => p.x > zone.x && p.x < zone.x + zone.w && p.y > zone.y && p.y < zone.y + zone.h)) return false;
    if (kept.some((q) => hits(pic, q))) return false;
    kept.push({ x: pic.x + 6, y: pic.y + pic.h * 0.3, w: pic.w - 12, h: pic.h * 0.7 });
    // Every remark is made once. A second oak is just an oak.
    const line = LOOKS[k]?.find((l) => !told.has(l));
    if (line) told.add(line);
    f.things.push({ k, x: Math.round(x), y: Math.round(y), scale: 2, look: line, flip: !NEVER_FLIP.has(k) && r() < 0.4 });
    if (!afloat) for (const o of s.w > 60 ? [-0.45, 0, 0.45] : [0]) f.dots.push({ x: (x + o * s.w) / 2, y: (y - 6) / 2, r: Math.min(34, s.w * 0.3 + 9), plain: true });
    return true;
  };
  const themes = THEMES[region];
  const themeAt = (x: number, y: number) => { const t = dir === 'east' ? x / w : 1 - y / h; return themes[Math.min(themes.length - 1, Math.floor(t * themes.length))]; };
  // The grandest things first, or there would be no room left for them.
  for (const [i, t] of themes.entries()) for (let n = 0, tries = 0; n < 2 && tries < 160; tries++) {
    const u = (i + r()) / themes.length;
    const [x, y] = dir === 'east' ? [u * w, r() * h] : [r() * w, (1 - u) * h];
    if (sow(t.star, x, y, false)) n++;
  }
  if (region === 2) for (let i = 0, n = 0; i < 300 && n < 11; i++) if (sow('boat', r() * w, r() * h, true)) n++;
  // Along the roadside, close enough to look at.
  for (const { pts } of f.roads) for (let i = 3; i < pts.length - 3; i += 3) {
    const p = pts[i];
    for (let t = 0; t < 4; t++) {
      const k = pick(themeAt(p.x, p.y).back);
      const s = sizeOf(k);
      const side = r() < 0.72 ? -1 : 1;
      const ok = dir === 'east' ? sow(k, p.x + (r() - 0.5) * 90, side < 0 ? p.y - 62 - r() * 24 : p.y + 74 + s.h * 2 + r() * 24, false) : sow(k, p.x + side * (s.w + 74 + r() * 26), p.y + r() * 60, false);
      if (ok) break;
    }
  }
  // And farther off, where nobody goes.
  for (let i = 0, n = 0; i < 900 && n < 70; i++) { const [x, y] = [r() * w, r() * h]; const t = themeAt(x, y); if (sow(pick(r() < 0.6 ? t.back.slice(0, 3) : t.back), x, y, false)) n++; }
}
const NEVER_FLIP = new Set<Scenery>(['booth', 'stall', 'banner', 'windmill', 'lighthouse', 'cabinet', 'igloo']);

/** How far a point is from a road, in pixels, counting up and down as a little farther. */
export function offRoad(pts: P[], p: P): { d: number; i: number } {
  let best = { d: Infinity, i: 0 };
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]];
    const [vx, vy] = [b.x - a.x, b.y - a.y];
    const t = Math.max(0, Math.min(1, ((p.x - a.x) * vx + (p.y - a.y) * vy) / (vx * vx + vy * vy || 1)));
    const d = Math.hypot(p.x - a.x - vx * t, (p.y - a.y - vy * t) / FLAT);
    if (d < best.d) best = { d, i: t > 0.5 ? i : i - 1 };
  }
  return best;
}
export const inYard = (s: P, p: P, k = 1): boolean => ((p.x - s.x) / (YARD.x * k)) ** 2 + ((p.y - s.y) / (YARD.y * k)) ** 2 < 1;
