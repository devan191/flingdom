import { describe, expect, it } from 'vitest';
import { framesOf, drawFloor, drawScenery, drawWall, FLOOR_W, SCENERY, type Scenery } from '../src/art/world';
import { drawFont } from '../src/art/font';
import { drawPicture, PICTURE_NAMES } from '../src/art/legend';
import { paintGround } from '../src/art/ground';
import { makeMap } from '../src/run/map';
import { newRun } from '../src/run/state';
import { wrap } from '../src/run/wrap';
import { save } from '../src/store';
import { deal, hear, metOn } from '../src/story/deal';
import { FOLK } from '../src/story/folk';
import { LEGEND } from '../src/story/legend';
import { inYard, layField, START } from '../src/world/field';
import { catalogue } from '../src/scenes/textures';
import type { SetName } from '../src/story/script';
import { setRoom, sizeOf, type Room } from '../src/world/rooms';

const known = new Set(drawFont().chars.map((c) => String.fromCharCode(c.code)));
const art = new Set(Object.keys(catalogue()));
function sound(name: string, room: Room): void {
  expect(room.width, name).toBeGreaterThanOrEqual(960);
  for (const t of room.things) { expect(t.k in SCENERY, t.k).toBe(true); expect(t.x, `${name} ${t.k}`).toBeGreaterThanOrEqual(0); expect(t.x, `${name} ${t.k}`).toBeLessThanOrEqual(room.width); }
  for (const p of room.people) { if (p.key) expect(art.has(`${p.key}-idle`), p.key).toBe(true); expect(p.y).toBeGreaterThanOrEqual(0); expect(p.y).toBeLessThanOrEqual(100); expect(p.x).toBeLessThan(room.width - 60); }
  expect(room.start).toBeGreaterThan(40);
}

describe('the road', () => {
  it('draws every piece of scenery, in every frame at the same size', () => {
    for (const k of Object.keys(SCENERY) as Scenery[]) {
      const { w, h } = sizeOf(k);
      expect(h * 2, k).toBeLessThan(330);
      for (let i = 0; i < framesOf(k); i++) { const p = drawScenery(k, i); expect([p.w, p.h]).toEqual([w, h]); expect(p.data.some(Boolean)).toBe(true); }
    }
    for (const f of [0, 1, 2, 3, 'hall', 'kitchen'] as const) { const p = drawFloor(f); expect(p.w).toBe(FLOOR_W); expect(p.data.every(Boolean), String(f)).toBe(true); }
    for (const f of ['hall', 'kitchen'] as const) expect(drawWall(f).data.every(Boolean)).toBe(true);
  });
  it('has a stage for every kind of scene', () => {
    for (const s of ['hall', 'bath', 'gate', 'camp', 'arrive', 'boss', 'ruin', 'throne'] as SetName[]) for (let g = 0; g < 4; g++) sound(`${s} ${g}`, setRoom(s, g));
  });
  it('draws every page of the opening', () => {
    for (const k of PICTURE_NAMES) expect(drawPicture(k).data.some(Boolean), k).toBe(true);
    for (const { line } of LEGEND) { expect([...line].filter((c) => !known.has(c)), line).toEqual([]); expect(wrap(line, 760, 2).split('\n').length, line).toBeLessThanOrEqual(2); }
  });
  it.each([0, 1, 2, 3])('lays out country %i so that every road can be walked and seen', (region) => {
    const size = new Map<Scenery, { w: number; h: number }>();
    for (const seed of [1, 2, 3, 4]) {
      const map = makeMap(seed * 31 + region);
      const f = layField(map, region, seed);
      expect(layField(map, region, seed)).toEqual(f);
      expect(f.spots.size).toBe(map.length + 1);
      // One road for every choice there is, from clearing to clearing.
      for (const n of map) for (const id of n.next) expect(f.roads.some((q) => q.from === n.id && q.to === id)).toBe(true);
      for (const n of map) if (n.row === 0) expect(f.roads.some((q) => q.from === START && q.to === n.id)).toBe(true);
      for (const q of f.roads) {
        const [a, b] = [f.spots.get(q.from)!, f.spots.get(q.to)!];
        expect(inYard(a, q.pts[0])).toBe(true);
        expect(inYard(b, q.pts[q.pts.length - 1])).toBe(true);
        expect(q.pts.every((p) => p.x > 0 && p.y > 0 && p.x < f.w && p.y < f.h)).toBe(true);
        expect(q.pts.every((p, i) => !i || Math.hypot(p.x - q.pts[i - 1].x, p.y - q.pts[i - 1].y) < 75)).toBe(true);
        // Nothing growing stands in front of it.
        const inWay = f.things.filter((t) => { const s = size.get(t.k) ?? size.set(t.k, sizeOf(t.k)).get(t.k)!; return q.pts.some((p) => Math.abs(p.x - t.x) < s.w - 20 && p.y > t.y - s.h * 2 && p.y < t.y); });
        expect(inWay).toEqual([]);
      }
      // Clearings keep out of each other's way, and every remark is made once.
      const all = [...f.spots.values()];
      expect(all.some((a) => all.some((b) => a.id < b.id && inYard(a, b, 1.6)))).toBe(false);
      const looks = f.things.flatMap((t) => t.look ?? []);
      expect(new Set(looks).size).toBe(looks.length);
      expect(f.things.length).toBeGreaterThan(50);
    }
  });
  it('paints ground under every step of every road', () => {
    const map = makeMap(5);
    const f = layField(map, 1, 5);
    const [w, h] = [Math.ceil(f.w / 2), Math.ceil(f.h / 2)];
    const g = paintGround({ w, h, region: 1, dots: f.dots, seed: 1 });
    for (const q of f.roads) for (const p of q.pts) expect(g[Math.round(p.y / 2) * w + Math.round(p.x / 2)]).not.toBe(0);
    expect(g[0]).toBe(0);
  });
  it('never lets the same person turn up twice in one run', () => {
    save.heard = [];
    for (const seed of [1, 2, 3]) {
      const r = newRun({ seed });
      const met: string[] = [];
      for (let region = 0; region < 4; region++) {
        r.region = region;
        for (let spot = 0; spot < 12; spot++) {
          const f = deal(r, 'folk', String(spot), FOLK[region], (t) => t.name + t.text, false);
          if (f) { met.push(f.name); expect(deal(r, 'folk', String(spot), FOLK[region], (t) => t.name + t.text, false)).toBe(f); }
        }
      }
      expect(new Set(met).size).toBe(met.length);
      expect(met.length).toBeGreaterThan(40);
    }
  });
  it('says something new for as long as there is anything new to say', () => {
    save.heard = [];
    const list = ['a', 'b', 'c', 'd', 'e', 'f'];
    const first = newRun({ seed: 1 });
    const one = [0, 1, 2].map((i) => deal(first, 'x', String(i), list, (t) => t)!);
    one.forEach((t) => hear(first, t));
    expect(metOn(first, one[0])).toBe(true);
    const second = newRun({ seed: 2 });
    const two = [0, 1, 2].map((i) => deal(second, 'x', String(i), list, (t) => t)!);
    expect([...one, ...two].sort()).toEqual(list);
    expect(metOn(second, one[0])).toBe(false);
    // And when everything has been said, it starts again without falling over.
    for (let i = 3; i < 9; i++) expect(list).toContain(deal(second, 'x', String(i), list, (t) => t));
    save.heard = [];
  });
});
