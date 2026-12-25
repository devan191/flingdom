/** Moves between scenes according to the state of the run. */
import type Phaser from 'phaser';
import { makeSiege } from '../levels/index';
import { go, toastAchievements } from '../scenes/ui';
import { pendingScene } from '../story/when';
import { markSeen, persist, save } from '../store';
import { applyBattle, checkAchievements, openPending } from './progress';
import { battleSetup } from './setup';
import { autosave, choices, enterNode, here, newRun, run, setRun, type NewRun } from './state';
import type { BattleResult } from './types';

/** A seed from the address bar, e.g. ?seed=1234 or ?seed=grumpy, to share a run. */
export function seedFromUrl(): number | undefined {
  const raw = new URLSearchParams(window.location.search).get('seed');
  if (!raw) return undefined;
  if (/^\d+$/.test(raw)) return Number(raw) >>> 0;
  return [...raw].reduce((h, ch) => Math.imul(h ^ ch.charCodeAt(0), 16777619), 2166136261) >>> 0;
}

export function startRun(scene: Phaser.Scene, o: NewRun = {}): void {
  setRun(newRun({ seed: seedFromUrl(), engine: save.engine, ...o }));
  // The very first run skips the map and gets straight to flinging.
  if (!save.taught && o.mode !== 'daily') enterNode(run(), choices(run())[0]);
  route(scene);
}

/** Goes wherever the run says we are. Used after every step and by CONTINUE. */
export function route(scene: Phaser.Scene): void {
  const r = run();
  const kind = here(r)?.kind;
  if (r.phase === 'node' && kind === 'treasure') openPending(r, null);
  const spot = `${r.loop}/${r.region}/${r.path.length}/${r.phase}`;
  const id = r.told === spot ? null : pendingScene(r, save.story);
  if (id) r.told = spot;
  autosave();
  if (id) return go(scene, 'story', { id, then: 'route' });
  if (r.phase === 'won' || r.phase === 'lost') return go(scene, 'summary');
  if (r.phase === 'reward') return go(scene, 'reward');
  if (r.phase === 'map' || !kind) return go(scene, 'map');
  if (kind === 'shop' || kind === 'event' || kind === 'rest') return go(scene, kind);
  const setup = battleSetup(r, makeSiege);
  for (const b of [setup.blueprint, ...setup.further]) {
    for (const f of b.foes) markSeen('foes', f.kind);
    markSeen('places', b.id);
  }
  persist();
  go(scene, 'battle', setup);
}

/** The battle scene calls this once, when its closing moments are over. */
export function finishBattle(scene: Phaser.Scene, result: BattleResult): void {
  const r = run();
  if (r.phase !== 'node') return route(scene);
  save.taught = true;
  const { blueprint, further } = battleSetup(r, makeSiege);
  for (const { id } of [blueprint, ...further]) if (!r.seenPlaces.includes(id)) r.seenPlaces.push(id);
  applyBattle(r, result);
  toastAchievements(scene, checkAchievements(r, result), false);
  route(scene);
}
