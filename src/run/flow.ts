/** Moves between scenes according to the state of the run. */
import type Phaser from 'phaser';
import { makeSiege } from '../levels/index';
import { go, toastAchievements } from '../scenes/ui';
import { pendingScene } from '../story/when';
import { markSeen, persist, save } from '../store';
import { applyBattle, checkAchievements, openPending } from './progress';
import { battleSetup } from './setup';
import { autosave, here, newRun, run, setRun, type NewRun, type RunState } from './state';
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
  route(scene);
}

/** Goes wherever the run says we are. Used after every step and by CONTINUE. */
export function route(scene: Phaser.Scene): void {
  const r = run();
  const spot = `${r.loop}/${r.region}/${r.path.length}/${r.phase}`;
  const id = r.told === spot ? null : pendingScene(r, save.story);
  if (id) r.told = spot;
  autosave();
  if (id) return go(scene, 'world', { scene: id });
  if (r.phase === 'won' || r.phase === 'lost') return go(scene, 'summary');
  if (r.phase === 'reward') return go(scene, 'reward');
  go(scene, 'world', {});
}

/** Steps into whatever is waiting at this stop: a cart, a fire, a stranger or a suitcase. */
export function visit(scene: Phaser.Scene): void {
  const r = run();
  const kind = here(r)!.kind;
  if (kind === 'treasure') { openPending(r, null); autosave(); return go(scene, 'reward'); }
  if (kind === 'shop' || kind === 'event' || kind === 'rest') return go(scene, kind);
  fight(scene);
}

/** Starts the battle for this stop. */
export function fight(scene: Phaser.Scene): void {
  const setup = battleSetup(run(), makeSiege);
  for (const b of [setup.blueprint, ...setup.further]) {
    for (const f of b.foes) markSeen('foes', f.kind);
    markSeen('places', b.id);
  }
  persist();
  go(scene, 'battle', setup);
}
/** What you would be up against, without starting anything. */
export const preview = (r: RunState) => battleSetup(r, makeSiege);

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
