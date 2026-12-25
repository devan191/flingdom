import { here, type RunState } from '../run/state';
import { FEELINGS, SCENES, type SceneId } from './script';

/** How many feelings Lord Gloam has got back so far, over all runs. */
export const feelings = (seen: string[]): number => FEELINGS.filter((f) => seen.includes(f.scene)).length;

/** The scene waiting to be told at this point of the run, if any. Each is told once, ever. */
export function pendingScene(r: RunState, seen: string[]): SceneId | null {
  if (r.mode === 'daily') return null;
  const fresh = (id: string): SceneId | null => (id in SCENES && !seen.includes(id) ? id : null);
  const next = (prefix: string, from: number): SceneId | null => {
    for (let i = from; `${prefix}-${i}` in SCENES; i++) if (!seen.includes(`${prefix}-${i}`)) return `${prefix}-${i}`;
    return null;
  };
  const home = seen.includes('after-3');
  if (r.phase === 'won') return fresh('after-3') ?? next('win', 2);
  if (r.phase === 'lost') return home ? next('late', 1) : next('fire', 1);
  const boss = here(r)?.kind === 'boss';
  if (r.phase === 'reward') return boss && r.region < 3 ? fresh(`after-${r.region}`) : null;
  // No introductions once we already know how it went.
  if (seen.includes(`after-${r.region}`)) return null;
  if (r.phase === 'map') return here(r) ? null : fresh(`region-${r.region}`);
  return boss ? fresh(`before-${r.region}`) : null;
}

/** Something lying in the rubble of the place you have just knocked down, if there is anything left to find in this region. */
export function ruinScene(r: RunState, seen: string[]): SceneId | null {
  const kind = here(r)?.kind;
  if (r.mode === 'daily' || r.phase !== 'map' || (kind !== 'battle' && kind !== 'elite') || seen.includes(`after-${r.region}`)) return null;
  return [r.region * 2, r.region * 2 + 1].map((i) => `ruin-${i}`).find((id) => !seen.includes(id)) ?? null;
}
