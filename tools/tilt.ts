import { ARCHITECTURES, buildFortress } from '../src/levels';
import { standTest } from '../src/levels/stability';
const [part = 0, parts = 1] = process.argv.slice(2).map(Number);
let n = 0;
for (const [i, a] of ARCHITECTURES.entries()) if (i % parts === part) for (const region of a.regions) for (const depth of [2, 5, 7]) for (const seed of [301, 402]) {
  const b = buildFortress(a, { region, depth, kind: a.kinds[0], seed: seed + depth, difficulty: 1 });
  if (b.special === 'airship') continue;
  const s = standTest(b); n++;
  if (s.tilt > 0.05 || s.side > 5 || s.drift > 8) console.log(a.id, region, depth, seed, s.worst, s.tilt.toFixed(3));
}
console.log('checked', n);
