import { describe, expect, it } from 'vitest';
import { FOES } from '../src/sim/defs';
import type { Blueprint } from '../src/sim/blueprint';
import { ARCHITECTURES, buildFortress, makeFortress, MAX_PIECES, type Arch, type FortKind } from '../src/levels';
import { lifted, standTest } from '../src/levels/stability';

interface Case { region: number; depth: number; kind: FortKind; seed: number; difficulty: number }
function cases(a: Arch, seeds: number[]): Case[] {
  const out: Case[] = a.regions.flatMap((region) => [0, 3, 7].flatMap((depth) =>
    seeds.map((s) => ({ region, depth, kind: a.kinds[0], seed: s * 101 + depth, difficulty: 1 }))));
  if (a.kinds.includes('elite')) for (const region of a.regions) out.push({ region, depth: 7, kind: 'elite', seed: 77, difficulty: 1 });
  return out;
}
const label = (a: Arch, c: Case) => `${a.id} region ${c.region} depth ${c.depth} ${c.kind} seed ${c.seed}`;

function layoutProblems(b: Blueprint): string[] {
  const bad: string[] = [];
  b.pieces.forEach((p, i) => {
    if (p.y < 0 || p.x < 0 || Math.min(p.w, p.h) < 8) bad.push(`bad size or place: ${JSON.stringify(p)}`);
    for (const q of b.pieces.slice(i + 1)) {
      const w = Math.min(p.x + p.w, q.x + q.w) - Math.max(p.x, q.x);
      const h = Math.min(p.y + p.h, q.y + q.h) - Math.max(p.y, q.y);
      if (w > 1 && h > 1) bad.push(`overlap ${w}x${h}: ${JSON.stringify(p)} ${JSON.stringify(q)}`);
    }
  });
  b.foes.forEach((f, i) => {
    const d = FOES[f.kind];
    const [x0, x1] = [f.x - d.w / 2, f.x + d.w / 2];
    for (const p of b.pieces) if (Math.min(x1, p.x + p.w) - Math.max(x0, p.x) > 0.5 && Math.min(f.y + d.h, p.y + p.h) - Math.max(f.y, p.y) > 0.5) bad.push(`${f.kind} is stuck in ${JSON.stringify(p)}`);
    if (f.y > 0 && !b.pieces.some((p) => Math.abs(p.y + p.h - f.y) < 0.6 && p.x <= f.x && p.x + p.w >= f.x)) bad.push(`${f.kind} floats at ${f.x},${f.y}`);
    for (const g of b.foes.slice(i + 1)) if (Math.abs(g.x - f.x) < (d.w + FOES[g.kind].w) / 2 && Math.abs(g.y - f.y) < 20) bad.push(`${f.kind} overlaps ${g.kind}`);
  });
  return bad;
}

describe('every fortress', () => {
  it.each(ARCHITECTURES.map((a) => [a.id, a] as const))('%s is well formed', (_, a) => {
    for (const c of cases(a, [1, 2, 3, 4, 5, 6])) {
      const b = buildFortress(a, c);
      expect(layoutProblems(b), label(a, c)).toEqual([]);
      expect(b.pieces.length, label(a, c)).toBeGreaterThanOrEqual(44);
      expect(b.pieces.length, label(a, c)).toBeLessThanOrEqual(MAX_PIECES);
      expect(b.width, label(a, c)).toBeLessThanOrEqual(1050);
      expect(b.foes.length, label(a, c)).toBeGreaterThanOrEqual(3);
      expect(buildFortress(a, c)).toEqual(b);
    }
  });

  it.each(ARCHITECTURES.map((a) => [a.id, a] as const))('%s stands', (_, a) => {
    for (const c of cases(a, [11, 12])) {
      const b = buildFortress(a, c);
      const s = standTest(b);
      const flying = b.special === 'airship';
      const where = `${label(a, c)}: ${s.worst}`;
      expect(s.side, where).toBeLessThan(flying ? 30 : 3);
      // Tall stacks still bed in by a few pixels, straight down.
      expect(s.drift, where).toBeLessThan(flying ? 30 : 5);
      expect(s.sway, where).toBeLessThan(12);
      expect(s.tilt, where).toBeLessThan(flying ? 0.12 : 0.05);
    }
  }, 30000);
});

describe('makeFortress', () => {
  it('offers plenty of variety in every region', () => {
    expect(ARCHITECTURES.length).toBeGreaterThanOrEqual(26);
    for (const region of [0, 1, 2, 3]) {
      const seen = new Set<string>();
      for (let seed = 1; seed < 80; seed++) seen.add(makeFortress({ region, kind: 'battle', depth: 3, difficulty: 1, seed }).id);
      expect(seen.size, `region ${region}`).toBeGreaterThanOrEqual(7);
      expect(makeFortress({ region, kind: 'boss', depth: 7, difficulty: 1, seed: 5 }).special).toBeTruthy();
    }
  });
  it('avoids fortresses the player has just seen', () => {
    for (let seed = 1; seed < 30; seed++) expect(makeFortress({ region: 0, kind: 'battle', depth: 1, difficulty: 1, seed, avoid: ['gatehouse', 'watch'] }).id).not.toMatch(/gatehouse|watch/);
  });
  it('elites are bigger and better guarded', () => {
    const mean = (kind: FortKind, f: (b: Blueprint) => number) => Array.from({ length: 30 }, (_, i) => f(makeFortress({ region: 0, kind, depth: 4, difficulty: 1, seed: i + 1 }))).reduce((a, b) => a + b) / 30;
    expect(mean('elite', (b) => b.pieces.length)).toBeGreaterThan(mean('battle', (b) => b.pieces.length) + 10);
    expect(mean('elite', (b) => b.foes.length)).toBeGreaterThan(mean('battle', (b) => b.foes.length));
  });
  it('bosses have their props', () => {
    const boss = (region: number) => makeFortress({ region, kind: 'boss', depth: 7, difficulty: 1, seed: 9 });
    expect(boss(0).pieces.filter((p) => p.mat === 'chassis')).toHaveLength(1);
    for (const r of [1, 3]) expect(boss(r).pieces.filter((p) => p.mat === 'ward')).toHaveLength(3);
    const ship = boss(2);
    expect(ship.pieces.filter((p) => p.mat === 'balloon')).toHaveLength(6);
    expect(lifted(ship).foes.size).toBe(5);
    ['reginald', 'archmage', 'captain', 'king'].forEach((k, r) => expect(boss(r).foes.filter((f) => f.kind === k)).toHaveLength(1));
  });
});
