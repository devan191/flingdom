/**
 * Bots play generated fortresses in the real engine.
 * Usage: npm run balance -- [region 0-3] [games per row] [aim error in degrees]
 */
import { makeSiege, type FortKind } from '../src/levels/index';
import type { MonsterKind, Unit } from '../src/sim/defs';
import { modsFrom } from '../src/sim/relics';
import { play } from './bot';

const [region = 0, games = 6, error = 2.5] = process.argv.slice(2).map(Number);
const U = (kind: MonsterKind, level: 1 | 2 | 3 = 1): Unit => ({ kind, level });
/** Roughly what a player has collected by the time they reach each region. */
const ROSTERS: Unit[][] = [
  [U('slime'), U('imp'), U('ghost'), U('slime')],
  [U('slime', 2), U('imp', 2), U('ghost'), U('golem'), U('cinder')],
  [U('slime', 2), U('imp', 3), U('ghost', 2), U('golem', 2), U('zapp'), U('bat')],
  [U('slime', 3), U('imp', 3), U('ghost', 2), U('golem', 2), U('zapp', 2), U('gulp'), U('bat', 2)],
];
const rows: [FortKind, number][] = [['battle', 1], ['battle', 5], ['elite', 5], ['boss', 7]];
for (const [kind, depth] of rows) {
  const t0 = performance.now();
  let steps = 0;
  let worst = 0;
  const all = Array.from({ length: games }, (_, i) => {
    const seed = 1000 + i * 37 + depth;
    const floor = region * 8 + depth;
    const difficulty = 1 + 0.05 * floor + 0.006 * floor ** 2;
    const [blueprint, ...further] = makeSiege({ region, kind, depth, difficulty, seed });
    const b = play({ blueprint, further, roster: ROSTERS[region], mods: modsFrom([]), engine: 'catapult', hearts: 5, maxHearts: 5, difficulty, seed, error, onStep: (ms) => { steps++; worst = Math.max(worst, ms); } });
    return { b, forts: [blueprint, ...further] };
  });
  const mean = (f: (x: (typeof all)[number]) => number) => all.reduce((s, x) => s + f(x), 0) / games;
  const ms = performance.now() - t0;
  console.log(
    `region ${region} ${kind.padEnd(6)} floor ${depth}: won ${all.filter((x) => x.b.outcome === 'won').length}/${games}`,
    `| hearts lost ${mean((x) => 5 - x.b.hearts).toFixed(1)} | waves ${mean((x) => x.b.wave).toFixed(1)} | throws ${mean((x) => x.b.throwsUsed).toFixed(1)}`,
    `| gold ${Math.round(mean((x) => x.b.gold))} | broken ${Math.round(mean((x) => x.b.broken))}/${Math.round(mean((x) => x.forts.reduce((n, f) => n + f.pieces.length, 0)))} | heroes ${mean((x) => x.forts.reduce((n, f) => n + f.foes.length, 0)).toFixed(1)}`,
    `| step ${(ms / steps).toFixed(2)}ms worst ${worst.toFixed(0)}ms | stuck ${all.filter((x) => x.b.outcome === 'playing').length}`,
  );
}
