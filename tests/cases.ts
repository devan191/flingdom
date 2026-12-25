import { describe, expect, it } from 'vitest';
import { STEP } from '../src/config';
import { ARCHITECTURES, buildFortress, type Arch, type FortKind } from '../src/levels';
import { standTest } from '../src/levels/stability';
import { Battle } from '../src/sim/battle';

export interface Case { region: number; depth: number; kind: FortKind; seed: number; difficulty: number }
export function cases(a: Arch, seeds: number[]): Case[] {
  const out: Case[] = a.regions.flatMap((region) => [0, 3, 7].flatMap((depth) =>
    seeds.map((s) => ({ region, depth, kind: a.kinds[0], seed: s * 101 + depth, difficulty: 1 }))));
  if (a.kinds.includes('elite')) for (const region of a.regions) out.push({ region, depth: 7, kind: 'elite', seed: 77, difficulty: 1 });
  return out;
}
export const label = (a: Arch, c: Case) => `${a.id} region ${c.region} depth ${c.depth} ${c.kind} seed ${c.seed}`;

/** Every building must stand by itself. Slow, so four files share the work and run side by side. */
export function standSuite(part: number, parts: number): void {
  const mine = ARCHITECTURES.filter((_, i) => i % parts === part).map((a) => [a.id, a] as const);
  describe('every fortress', () => {
    it.each(mine)('%s stands', (_, a) => {
      for (const c of cases(a, [11, 12])) {
        const b = buildFortress(a, c);
        const s = standTest(b);
        const flying = b.special === 'airship';
        const where = `${label(a, c)}: ${s.worst}`;
        // Masonry beds in by a few pixels when the last block goes on. Anything more is a lean.
        expect(s.side, where).toBeLessThan(flying ? 30 : 5);
        expect(s.drift, where).toBeLessThan(flying ? 30 : 8);
        expect(s.sway, where).toBeLessThan(12);
        expect(s.tilt, where).toBeLessThan(flying ? 0.12 : 0.05);
      }
    }, 60000);
    it.each(mine)('%s does not hurt itself', (_, a) => {
      for (const c of cases(a, [5]).slice(-3)) {
        const b = new Battle({ blueprint: buildFortress(a, c), roster: [{ kind: 'slime', level: 1 }], seed: 1 });
        for (const e of b.entities()) e.body.setAwake(true);
        for (let i = 0; i < 4 / STEP; i++) b.step();
        expect(b.drainEvents().filter((e) => e.t === 'break' || e.t === 'kill'), label(a, c)).toEqual([]);
      }
    }, 60000);
  });
}
