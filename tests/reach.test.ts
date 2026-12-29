import { Vec2 } from 'planck';
import { describe, expect, it } from 'vitest';
import { ARENA_W, FORT_X, PPM, STEP } from '../src/config';
import { ARCHITECTURES, buildFortress, makeSiege } from '../src/levels';
import { Battle } from '../src/sim/battle';
import { FOES } from '../src/sim/defs';
import { makeRng } from '../src/sim/rng';
import { cases, label } from './cases';
import { aimAt, lostOnes, wanted } from './reach';

const factorsOf = (special?: string) => (special === 'gravity' ? [1, 0.5, 1.6] : [1]);

describe('everybody can be hit', () => {
  it('where they start, in every building there is', () => {
    const bad: string[] = [];
    for (const a of ARCHITECTURES) for (const c of cases(a, [1, 2])) {
      const plan = buildFortress(a, c);
      const left = FORT_X + (plan.offset ?? 0);
      const all = [
        ...plan.foes.map((f) => ({ what: f.kind as string, x: left + f.x, y: -f.y - FOES[f.kind].h / 2, w: FOES[f.kind].w, h: FOES[f.kind].h })),
        ...plan.pieces.filter((p) => p.mat === 'ward').map((p) => ({ what: 'ward', x: left + p.x + p.w / 2, y: -p.y - p.h / 2, w: p.w, h: p.h })),
      ];
      expect(all.length).toBeGreaterThan(0);
      for (const q of all) if (q.x > ARENA_W || factorsOf(plan.special).some((f) => !aimAt(q, f))) bad.push(`${label(a, c)}: ${q.what} at ${Math.round(q.x)},${Math.round(q.y)}`);
    }
    expect(bad).toEqual([]);
  }, 60000);

  // Every boss, in every castle he has, thrown at both edges of the picture as hard as anything ever could.
  it.each([0, 1, 2, 3])('wherever a boss and his people are thrown (land %i)', (region) => {
    for (const seed of [1, 2]) {
      const siege = makeSiege({ region, kind: 'boss', depth: 5, difficulty: 1.3, seed, story: true });
      for (const plan of siege) for (const side of [-1, 1]) {
        const b = new Battle({ blueprint: plan, roster: [{ kind: 'golem', level: 1 }], throws: 5, stout: 3, seed });
        // Nothing left standing in the way.
        for (const e of [...b.blocks.values()]) if (e.mat !== 'ward' && e.mat !== 'chassis') (b as unknown as { remove(x: unknown): void }).remove(e);
        for (let i = 0; i < 4 / STEP; i++) {
          if (i < 1.5 / STEP) for (const e of [...b.foes.values(), ...[...b.blocks.values()].filter((x) => x.mat === 'ward')]) { e.body.setAwake(true); e.body.setLinearVelocity(new Vec2(side * 45, i % 30 ? e.body.getLinearVelocity().y : -8)); }
          b.step();
        }
        expect(lostOnes(b, factorsOf(plan.special)), `${plan.id} ${side}`).toEqual([]);
        if (!plan.foes.some((f) => FOES[f.kind].boss)) continue;
        const boss = b.boss!;
        expect(boss, plan.id).toBeTruthy();
        // Being hit has to hurt, wherever he is lying: a good hard throw, straight at him, for each kind of gravity.
        for (const w of [...b.blocks.values()].filter((x) => x.mat === 'ward')) (b as unknown as { remove(x: unknown): void }).remove(w);
        for (let i = 0; i < 1 / STEP; i++) b.step();
        for (const g of factorsOf(plan.special)) {
          const was = boss.hp;
          let where = 0;
          // Somebody else may be lying in front of him the first time.
          for (let go = 0; go < 3 && boss.hp > was - 8; go++) {
            for (let i = 0; i < 12 / STEP && !(b.canThrow && b.ammo.length && !b.away('golem')); i++) { if (b.waveTimer !== null) b.skipWait(); b.step(); }
            const q = boss.body.getPosition();
            where = Math.round(q.x * PPM);
            const aim = aimAt({ x: q.x * PPM, y: q.y * PPM, w: boss.w, h: 30 }, g, 0, 0.6);
            expect(aim, `${plan.id} ${side} at ${where}`).toBeTruthy();
            b.gravityFactor = g;
            expect(b.throwMonster(0, aim!.angle, aim!.power), plan.id).toBe(true);
            for (let i = 0; i < 2.5 / STEP; i++) b.step();
          }
          expect(was - boss.hp, `${plan.id} ${side} at ${where}, gravity ${g}`).toBeGreaterThan(8);
        }
      }
    }
  }, 60000);

  // However it falls down, there is always something left to do about it.
  it.each([0, 1, 2, 3])('all the way to the end of the last fight (land %i)', (region) => {
    for (const seed of [11, 48, 85]) {
      const [blueprint, ...further] = makeSiege({ region, kind: 'boss', depth: 5, difficulty: 1.3, seed, story: true });
      const b = new Battle({ blueprint, further, roster: [{ kind: 'golem', level: 2 }, { kind: 'imp', level: 2 }, { kind: 'ghost', level: 2 }], throws: 5, stout: 3, difficulty: 1.3, hearts: 999, maxHearts: 999, seed });
      const rng = makeRng(seed);
      let turn = 0;
      let target: { x: number; y: number } | null = null;
      for (let i = 0; i < 60 * 900 && b.outcome === 'playing'; i++) {
        if (b.canThrow && b.advanceIn === null && !b.shots.size) {
          const all = wanted(b);
          expect(lostOnes(b, [b.gravityFactor]), `seed ${seed}, throw ${turn}`).toEqual([]);
          const wards = all.filter((q) => q.what === 'ward');
          const pool = wards.length ? wards : all;
          const q = pool[Math.floor(rng() * pool.length)];
          const aim = q && aimAt(q, b.gravityFactor, 1);
          if (aim) { target = q; b.throwMonster(turn++ % b.ammo.length, aim.angle + (rng() - 0.5) * 0.08, aim.power); }
        }
        const s = b.tappable;
        if (s && target && Math.hypot(s.body.getPosition().x * 16 - target.x, s.body.getPosition().y * 16 - target.y) < 50) b.useAbility(target);
        if (b.waveTimer !== null) b.skipWait();
        b.step();
        b.drainEvents();
      }
      expect(b.outcome, `seed ${seed}: ${turn} throws, left: ${JSON.stringify(wanted(b))}`).toBe('won');
      expect(turn).toBeLessThan(90);
    }
  }, 60000);
});
