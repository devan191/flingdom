/** Lists fortresses that lose blocks without being touched. */
import { ARCHITECTURES, buildFortress } from '../src/levels/index';
import { Battle } from '../src/sim/battle';
const [part = 0, parts = 1] = process.argv.slice(2).map(Number);
let n = 0;
ARCHITECTURES.forEach((a, i) => {
  if (i % parts !== part) return;
  for (const region of a.regions) for (const depth of [0, 3, 7]) for (let seed = 1; seed <= 6; seed++) {
    const plan = buildFortress(a, { region, depth, kind: a.kinds[0], seed: seed * 101 + depth, difficulty: 1 });
    const b = new Battle({ blueprint: plan, roster: [{ kind: 'slime', level: 1 }], seed: 1 });
    n++;
    for (const e of b.entities()) e.body.setAwake(true);
    for (let k = 0; k < 150; k++) {
      b.step();
      const e = b.drainEvents().find((x) => x.t === 'break' || x.t === 'kill');
      if (e) { console.log(a.id, `r${region} d${depth} s${seed} t${(k / 60).toFixed(1)}`, JSON.stringify(e).slice(0, 110)); break; }
    }
  }
});
console.log(`part ${part}: ${n} checked`);
