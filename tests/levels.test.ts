import { describe, expect, it } from 'vitest';
import { FORT_H, FORT_W } from '../src/config';
import { FOES } from '../src/sim/defs';
import type { Blueprint } from '../src/sim/blueprint';
import { ARCHITECTURES, buildFortress, makeFortress, makeSiege, MAX_PIECES, siegeLength, type FortKind } from '../src/levels';
import { solids } from '../src/levels/kit';
import { lifted } from '../src/levels/stability';
import { cases, label } from './cases';

function layoutProblems(b: Blueprint): string[] {
  const bad: string[] = [];
  const all = b.pieces.map(solids);
  b.pieces.forEach((whole, i) => {
    if (whole.y < 0 || whole.x < 0 || Math.min(whole.w, whole.h) < 8) bad.push(`bad size or place: ${JSON.stringify(whole)}`);
    for (const p of all[i]) for (const q of all.slice(i + 1).flat()) {
      const w = Math.min(p.x + p.w, q.x + q.w) - Math.max(p.x, q.x);
      const h = Math.min(p.y + p.h, q.y + q.h) - Math.max(p.y, q.y);
      if (w > 1 && h > 1) bad.push(`overlap ${w}x${h}: ${JSON.stringify(p)} ${JSON.stringify(q)}`);
    }
  });
  b.foes.forEach((f, i) => {
    const d = FOES[f.kind];
    const [x0, x1] = [f.x - d.w / 2, f.x + d.w / 2];
    for (const p of all.flat()) if (Math.min(x1, p.x + p.w) - Math.max(x0, p.x) > 0.5 && Math.min(f.y + d.h, p.y + p.h) - Math.max(f.y, p.y) > 0.5) bad.push(`${f.kind} is stuck in ${JSON.stringify(p)}`);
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
      expect(b.pieces.length, label(a, c)).toBeGreaterThanOrEqual(28);
      expect(b.pieces.length, label(a, c)).toBeLessThanOrEqual(MAX_PIECES);
      expect(b.width, label(a, c)).toBeLessThanOrEqual(FORT_W);
      expect(b.height, label(a, c)).toBeLessThanOrEqual(FORT_H);
      expect(b.foes.length, label(a, c)).toBeGreaterThanOrEqual(3);
      expect(buildFortress(a, c)).toEqual(b);
    }
  });
});

describe('makeFortress', () => {
  it('offers plenty of variety in every region', () => {
    expect(ARCHITECTURES.length).toBeGreaterThanOrEqual(50);
    for (const region of [0, 1, 2, 3]) {
      const seen = new Set<string>();
      for (let seed = 1; seed < 80; seed++) seen.add(makeFortress({ region, kind: 'battle', depth: 3, difficulty: 1, seed }).id);
      expect(seen.size, `region ${region}`).toBeGreaterThanOrEqual(10);
      expect(makeFortress({ region, kind: 'boss', depth: 7, difficulty: 1, seed: 5 }).special).toBeTruthy();
    }
  });
  it('avoids fortresses the player has just seen', () => {
    for (let seed = 1; seed < 30; seed++) expect(makeFortress({ region: 0, kind: 'battle', depth: 1, difficulty: 1, seed, avoid: ['gatehouse', 'watch'] }).id).not.toMatch(/gatehouse|watch/);
  });
  it('elites are bigger and better guarded', () => {
    const mean = (kind: FortKind, f: (b: Blueprint) => number) => Array.from({ length: 30 }, (_, i) => f(makeFortress({ region: 0, kind, depth: 4, difficulty: 1, seed: i + 1 }))).reduce((a, b) => a + b) / 30;
    expect(mean('elite', (b) => b.pieces.length)).toBeGreaterThan(mean('battle', (b) => b.pieces.length) + 5);
    expect(mean('elite', (b) => b.foes.length)).toBeGreaterThan(mean('battle', (b) => b.foes.length));
  });
  it('sieges grow longer and never repeat a building', () => {
    expect(siegeLength(0, 'battle', 0, 1)).toBe(1);
    expect(siegeLength(3, 'elite', 5, 1)).toBe(3);
    for (let seed = 1; seed < 12; seed++) {
      const plans = makeSiege({ region: 2, kind: 'elite', depth: 5, difficulty: 1, seed });
      expect(plans.length).toBe(3);
      expect(new Set(plans.map((p) => p.id)).size).toBe(3);
    }
    expect(makeSiege({ region: 2, kind: 'boss', depth: 7, difficulty: 1, seed: 4 }).map((p) => p.special ?? '')).toEqual(['', 'airship', '']);
    // The last castle in the story is one that nobody in Free Play has ever seen.
    const king = (story?: boolean) => makeSiege({ region: 3, kind: 'boss', depth: 7, difficulty: 1, seed: 4, story }).map((p) => p.id);
    expect(king(true)).toHaveLength(king().length + 1);
    expect(king(true).filter((id) => !king().includes(id))).toHaveLength(1);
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
