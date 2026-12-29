import { here, type RunState } from '../run/state';
import { ENDING } from './homeward';
import { FEELINGS, SCENES, type SceneId } from './script';

/** How many pieces of his heart Lord Gloam has back so far. */
export const feelings = (seen: string[]): number => FEELINGS.filter((f) => seen.includes(f.scene)).length;

/** The scene waiting to be told at this point of the journey, if any. Each is told once. */
export function pendingScene(r: RunState, seen: string[]): SceneId | null {
  if (r.mode !== 'story') return null;
  const fresh = (id: string): SceneId | null => (id in SCENES && !seen.includes(id) ? id : null);
  // Once the last castle is down there is only the way home, and that is told straight through.
  if (r.phase === 'won') return fresh(`after-${r.region}`) ?? (r.region === 3 ? ENDING.find((id) => fresh(id)) ?? null : null);
  const kind = here(r)?.kind;
  if (r.phase === 'node') return kind === 'boss' ? fresh(`before-${r.region}`) : null;
  // After a bad day, somebody says something by the fire.
  if (r.fell) { for (let i = 1; `fire-${i}` in SCENES; i++) if (!seen.includes(`fire-${i}`)) return `fire-${i}`; return null; }
  if (!kind) return fresh(`region-${r.region}`);
  // What was inside a stronghold comes out by itself. You do not have to go and look for it.
  if (kind === 'elite') return fresh(`keep-${r.region}`);
  return kind === 'rest' ? fresh(`eve-${r.region}`) : null;
}

/** Something lying in the rubble of the place you have just knocked down, if there is anything left to find in this region. */
export function ruinScene(r: RunState, seen: string[]): SceneId | null {
  const kind = here(r)?.kind;
  if (r.mode !== 'story' || r.phase !== 'map' || (kind !== 'battle' && kind !== 'elite')) return null;
  return [r.region * 2, r.region * 2 + 1].map((i) => `ruin-${i}`).find((id) => id in SCENES && !seen.includes(id)) ?? null;
}
