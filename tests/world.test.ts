import { describe, expect, it } from 'vitest';
import { framesOf, drawFloor, drawScenery, drawWall, FLOOR_W, SCENERY, type Scenery } from '../src/art/world';
import { drawFont } from '../src/art/font';
import { drawPicture, PICTURE_NAMES } from '../src/art/legend';
import { paintGround } from '../src/art/ground';
import { newRun } from '../src/run/state';
import { wrap } from '../src/run/wrap';
import { save } from '../src/store';
import { deal, hear, metOn } from '../src/story/deal';
import { FOLK } from '../src/story/folk';
import { LEGEND } from '../src/story/legend';
import { arrival, beyond, Ground, HAND_MADE, makePlace, ENDS, type Place, type Way } from '../src/world/places';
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
    for (const s of ['hall', 'door', 'gate', 'camp', 'arrive', 'boss', 'ruin', 'throne'] as SetName[]) for (let g = 0; g < 4; g++) sound(`${s} ${g}`, setRoom(s, g));
  });
  it('draws every page of the opening', () => {
    for (const k of PICTURE_NAMES) expect(drawPicture(k).data.some(Boolean), k).toBe(true);
    for (const { line } of LEGEND) { expect([...line].filter((c) => !known.has(c)), line).toEqual([]); expect(wrap(line, 760, 2).split('\n').length, line).toBeLessThanOrEqual(2); }
  });
  /** Every map there can be: the ones made by hand, and the patterns for everywhere else. */
  const WAYS: Way[][] = [[], ['e'], ['n', 'e'], ['e', 's'], ['n', 'e', 's']];
  const MADE = HAND_MADE.flat();
  const places: [string, Place][] = MADE.map((id) => [id, makePlace(id, { region: 0, seed: 1, by: 'e', ways: ['n', 'e', 's'], kind: 'start' })]);
  for (let region = 0; region < 4; region++) for (const seed of [1, 2, 3, 71, 905, 40312]) for (const by of ['n', 'e', 's'] as const) {
    for (const kind of ['battle', 'elite', 'boss'] as const) places.push([`gate ${region} ${seed} ${by} ${kind}`, makePlace('gate@1', { region, seed, by, ways: [], kind })]);
    for (const ways of WAYS) {
      if (by === 'e') places.push([`yard ${region} ${seed} ${ways}`, makePlace('yard@1', { region, seed, by, ways, kind: 'battle' })]);
      for (const kind of ['shop', 'rest', 'event', 'treasure', 'start'] as const) places.push([`way ${region} ${seed} ${by} ${ways} ${kind}`, makePlace('way@1', { region, seed, by, ways, kind })]);
    }
  }
  // In quarters, because there are a great many of them.
  it.each([0, 1, 2, 3])('lets you walk from any way in to everything on every map (%i)', (part) => {
    const wrong: string[] = [];
    places.forEach(([name, p], n) => {
      if (n % 4 !== part) return;
      const g = new Ground(p);
      const ins = [...p.exits, ...p.doors].map((q) => ({ id: q.id, ...arrival(p, q.id) }));
      if (new Set(p.cells.map((l) => l.length)).size !== 1) wrong.push(`${name}: ragged`);
      for (const q of ins) if (!g.open(q.x, q.y)) wrong.push(`${name}: in by ${q.id}`);
      // Everywhere that can be walked to from the first way in, in small steps.
      const STEP = 12;
      const [cols, from] = [Math.ceil(g.w / STEP), ins[0]];
      const at = (k: number) => ({ x: from.x % STEP + (k % cols) * STEP, y: from.y % STEP + Math.floor(k / cols) * STEP });
      const queue = [Math.floor(from.y / STEP) * cols + Math.floor(from.x / STEP)];
      const seen = new Set(queue);
      for (const k of queue) for (const d of [1, -1, cols, -cols]) {
        const q = at(k + d);
        if (k + d < 0 || seen.has(k + d) || q.x > g.w || q.y > g.h || (Math.abs(d) === 1 && Math.floor((k + d) / cols) !== Math.floor(k / cols)) || !g.open(q.x, q.y)) continue;
        seen.add(k + d);
        queue.push(k + d);
      }
      const spots = queue.map(at);
      const want: [string, { x: number; y: number }, number][] = [
        ...ins.map((q) => [q.id, q, 14] as [string, typeof q, number]), ...p.souls.map((s) => [s.id, s, 60] as [string, typeof s, number]), ...p.seats.map((s, i) => [`seat ${i}`, s, 60] as [string, typeof s, number]),
        ...p.looks.map((l) => [l.text.slice(0, 30), l, l.reach] as [string, typeof l, number]),
        ...p.props.filter((q) => q.look).map((q) => [q.k, { x: q.x, y: q.y + 6 }, sizeOf(q.k).w * q.scale * 0.5 + 24] as [string, { x: number; y: number }, number]),
      ];
      if (p.goal) want.push(['goal', p.goal, 60]);
      for (const [what, to, near] of want) if (!spots.some((q) => Math.hypot(q.x - to.x, q.y - to.y) <= near)) wrong.push(`${name}: to ${what}`);
      // And off the edge again, through the gap that is there for it.
      for (const e of p.exits) { const [a, b] = [arrival(p, e.id), beyond(p, e)]; for (let k = 0; k <= 10; k++) if (!g.open(a.x + ((b.x - a.x) * k) / 10, a.y + ((b.y - a.y) * k) / 10)) { wrong.push(`${name}: out by ${e.id}`); break; } }
      // A press of the mouse finds the same way.
      if (n < MADE.length || n % 40 === 0) for (const q of ins) { const way = g.path(from, q); const end = way[way.length - 1] ?? from; if (Math.hypot(end.x - q.x, end.y - q.y) > 6) wrong.push(`${name}: press on ${q.id}`); }
    });
    expect(wrong.slice(0, 20)).toEqual([]);
  });
  it.each(HAND_MADE.map((_, i) => i))('joins the rooms of every village both ways (%i)', (land) => {
    const rooms = new Map(places.filter(([id]) => HAND_MADE[land].includes(id)));
    for (const p of rooms.values()) expect(p.region).toBe(land);
    const links = new Map<string, string>();
    for (const [id, p] of rooms) for (const q of [...p.exits, ...p.doors]) if (q.to.includes('#')) links.set(`${id}#${q.id}`, q.to);
    for (const [a, b] of links) expect(links.get(b), `${a} -> ${b}`).toBe(a);
    for (const [way, end] of Object.entries(ENDS[land])) { const [id, exit] = end.split('#'); expect(rooms.get(id)!.exits.find((e) => e.id === exit)!.to).toBe(`way:${way}`); }
    // Every room can be got to from the first.
    const seen = new Set([HAND_MADE[land][0]]);
    for (const id of seen) for (const [a, b] of links) if (a.startsWith(`${id}#`)) seen.add(b.split('#')[0]);
    expect([...seen].sort()).toEqual([...HAND_MADE[land]].sort());
  });
  it('lights exactly eleven lanterns, as everybody says', () => {
    const lit = places.slice(0, HAND_MADE[0].length).filter(([, p]) => !p.paper).map(([, p]) => p.houses.filter((h) => h.face.lamp).length + p.props.filter((q) => q.glow && (q.k === 'lantern' || q.k === 'booth')).length);
    expect(lit.reduce((a, b) => a + b, 0)).toBe(11);
  });
  it('paints ground wherever you can stand', () => {
    for (const [name, p] of places.filter((_, i) => i < MADE.length || i % 97 === 0)) {
      const plan = { cells: p.cells, region: p.region, seed: 1, paper: p.paper };
      const img = paintGround(plan);
      const g = new Ground(p);
      expect([img.w, img.h]).toEqual([g.w / 2, g.h / 2]);
      let bare = 0;
      for (let y = 20; y < g.h - 4; y += 24) for (let x = 20; x < g.w - 4; x += 24) if (g.open(x, y) && !img.data[(y >> 1) * img.w + (x >> 1)]) bare++;
      expect(bare, name).toBe(0);
    }
  });
  it('never lets the same person turn up twice on one journey', () => {
    save.heard = [];
    for (const seed of [1, 2, 3]) {
      const r = newRun({ mode: 'story', seed });
      const met: string[] = [];
      for (let spot = 0; spot < 12; spot++) {
        const f = deal(r, 'folk', String(spot), FOLK, (t) => t.name + t.text, false);
        if (f) { met.push(f.name); expect(deal(r, 'folk', String(spot), FOLK, (t) => t.name + t.text, false)).toBe(f); }
      }
      expect(new Set(met).size).toBe(met.length);
      expect(met.length).toBe(FOLK.length);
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
