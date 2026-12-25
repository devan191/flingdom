import { AIM_DOWN, AIM_UP, ARENA_W, GRAVITY, PPM, RELEASE } from '../src/config';
import { launchSpeed, type Battle } from '../src/sim/battle';

export interface Box { x: number; y: number; w: number; h: number }
/** How to throw so as to pass through the middle of something, or null if nothing the launcher can do gets there. Walls are ignored: those can be knocked down. */
export function aimAt(q: Box, factor = 1, wobble = 0, hardest = 0): { angle: number; power: number } | null {
  const g = GRAVITY * factor;
  const dx = (q.x - RELEASE.x) / PPM;
  let best: { angle: number; power: number; miss: number } | null = null;
  if (dx <= 0) return null;
  for (let i = 0; i <= 36; i++) {
    const angle = AIM_DOWN + ((AIM_UP - AIM_DOWN) * i) / 36;
    for (let j = Math.ceil(hardest * 20); j <= 20; j++) {
      const power = j / 20;
      const v = launchSpeed(power, 1);
      const t = dx / (Math.cos(angle) * v);
      const y = RELEASE.y + (Math.sin(angle) * v * t + (g * t * t) / 2) * PPM;
      const miss = Math.abs(y - q.y) + Math.abs(i - 18) * wobble;
      if (Math.abs(y - q.y) < q.h / 2 && (!best || miss < best.miss)) best = { angle, power, miss };
    }
  }
  return best;
}
/** Everybody who has to be beaten, and everything that keeps them safe. */
export const wanted = (b: Battle): (Box & { what: string })[] => [
  ...[...b.foes.values()].map((f) => ({ what: f.kind as string, e: f })),
  ...[...b.blocks.values()].filter((e) => e.mat === 'ward').map((e) => ({ what: 'ward', e })),
].map(({ what, e }) => { const q = e.body.getPosition(); return { what, x: q.x * PPM, y: q.y * PPM, w: e.w, h: e.h }; });

/** Whoever has ended up somewhere that you could not see, or could not hit. */
export const lostOnes = (b: Battle, factors: number[]): string[] => wanted(b)
  .filter((q) => q.x > ARENA_W || factors.some((f) => !aimAt(q, f)))
  .map((q) => `${q.what} at ${Math.round(q.x)},${Math.round(q.y)}`);
