import { describe, expect, it } from 'vitest';
import { framesOf, drawFloor, drawScenery, drawWall, FLOOR_W, SCENERY, type Scenery } from '../src/art/world';
import { enterNode, choices, leaveNode, newRun } from '../src/run/state';
import { catalogue } from '../src/scenes/textures';
import type { SetName } from '../src/story/script';
import { roomFor, setRoom, sizeOf, type Room } from '../src/world/rooms';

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
  it('leads through a whole run, always the same way, with room for the business at hand', () => {
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const r = newRun({ seed });
      for (let guard = 0; r.phase !== 'won' && guard < 40; guard++) {
        const before = roomFor(r, 0);
        sound(`seed ${seed}`, before);
        expect(before.roads).toBe(true);
        expect(enterNode(r, choices(r)[guard % choices(r).length])).toBe(true);
        for (const phase of ['node', 'map'] as const) {
          r.phase = phase;
          const room = roomFor(r, r.region, ['squire', 'knight']);
          sound(`seed ${seed} ${phase}`, room);
          expect(roomFor(r, r.region, ['squire', 'knight'])).toEqual(room);
          expect(room.goal!.done).toBe(phase === 'map');
          expect(room.width - room.goal!.x).toBeGreaterThan(400);
        }
        r.phase = 'node';
        leaveNode(r);
      }
      expect(r.phase).toBe('won');
    }
  });
});
