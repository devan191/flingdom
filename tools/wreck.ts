/**
 * How well buildings come down: what is still standing, and what lies about, after each throw at a fresh fortress.
 * Usage: node wreck.js [region 0-3] [games]
 */
import { PPM } from '../src/config';
import { makeFortress } from '../src/levels/index';
import type { Block } from '../src/sim/battle';
import type { MonsterKind, Unit } from '../src/sim/defs';
import { play } from './bot';

const [region = 0, games = 10] = process.argv.slice(2).map(Number);
const U = (kind: MonsterKind, level: 1 | 2 | 3 = 1): Unit => ({ kind, level });
const ROSTERS: Unit[][] = [
  [U('slime'), U('imp'), U('ghost'), U('slime')],
  [U('slime', 2), U('imp', 2), U('ghost'), U('golem'), U('cinder')],
  [U('slime', 2), U('imp', 3), U('ghost', 2), U('golem', 2), U('zapp'), U('bat')],
  [U('slime', 3), U('imp', 3), U('ghost', 2), U('golem', 2), U('zapp', 2), U('gulp'), U('bat', 2)],
];
const standing: number[][] = [];
const lying: number[][] = [];
const end: number[] = [];
const throws: number[] = [];
let worst = 0;
for (let g = 0; g < games; g++) {
  const depth = 1 + (g % 6);
  const floor = region * 8 + depth;
  const difficulty = 1 + 0.05 * floor + 0.006 * floor ** 2;
  const blueprint = makeFortress({ region, kind: 'battle', depth, difficulty, seed: 400 + g * 31 });
  const home = new Map<number, { x: number; y: number; a: number }>();
  let total = 0;
  let turn = 0;
  const b = play({
    blueprint, roster: ROSTERS[region], hearts: 5, difficulty, seed: 50 + g, error: 3, patient: true, useHand: false, onStep: (ms) => { worst = Math.max(worst, ms); },
    onEvent: (e, s) => {
      if (e.t === 'launch' && !home.size) for (const k of s.blocks.values()) { const q = k.body.getPosition(); home.set(k.id, { x: q.x, y: q.y, a: k.body.getAngle() }); total += k.w * k.h; }
      if (e.t !== 'settled' && e.t !== 'won') return;
      let up = 0;
      let down = 0;
      for (const k of s.blocks.values() as Iterable<Block>) {
        const h = home.get(k.id);
        const q = k.body.getPosition();
        if (h && Math.hypot(q.x - h.x, q.y - h.y) * PPM < 40 && Math.abs(k.body.getAngle() - h.a) < 0.6) up += k.w * k.h; else down += k.w * k.h;
      }
      (standing[turn] ??= []).push(up / total);
      (lying[turn] ??= []).push(down / total);
      turn++;
      if (e.t === 'won') end.push(up / total);
    },
  });
  throws.push(b.throwsUsed);
}
const pc = (v: number[]) => `${Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 100)}%`;
console.log(`region ${region}: throws ${(throws.reduce((a, b) => a + b) / games).toFixed(1)} | standing after each ${standing.slice(0, 6).map(pc).join(' ')} | lying about ${lying.slice(0, 6).map(pc).join(' ')} | standing at the win ${pc(end)} | worst step ${worst.toFixed(0)}ms`);
