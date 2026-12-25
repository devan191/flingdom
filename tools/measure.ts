/** How big each fortress style comes out, from smallest to largest. */
import { ARCHITECTURES } from '../src/levels/index';
import { Kit } from '../src/levels/kit';
import { makeRng } from '../src/sim/rng';
const pal = { wall: 'stone', inner: 'wood', floor: 'wood', window: 'glass', heavy: 'stone' } as const;
for (const a of ARCHITECTURES) {
  const row = [0, 0.33, 0.66, 1].map((s) => {
    let [w, h, n] = [0, 0, 0];
    for (let i = 1; i < 6; i++) {
      const k = new Kit(makeRng(i * 31), s, pal);
      a.build(k);
      const b = k.finish(a.id, a.name);
      [w, h, n] = [Math.max(w, b.width), Math.max(h, b.height), Math.max(n, b.pieces.length)];
    }
    return `${w}x${h}/${n}`.padEnd(14);
  });
  console.log(a.id.padEnd(14), ...row);
}
