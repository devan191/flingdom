/** Moves between scenes according to the state of the run. */
import type Phaser from 'phaser';
import { makeSiege } from '../levels/index';
import { go, tell, toastAchievements } from '../scenes/ui';
import { pendingScene } from '../story/when';
import { markSeen, persist, save } from '../store';
import { applyBattle, checkAchievements, openPending } from './progress';
import { battleSetup } from './setup';
import { lost, opened, won, type News } from './story';
import { homeOf } from './meta';
import { autosave, heal, here, leaveNode, newRun, run, setRun, type NewRun, type RunState } from './state';
import type { BattleResult } from './types';

/** A seed from the address bar, e.g. ?seed=1234 or ?seed=grumpy, to share a run. */
export function seedFromUrl(): number | undefined {
  const raw = new URLSearchParams(window.location.search).get('seed');
  if (!raw) return undefined;
  if (/^\d+$/.test(raw)) return Number(raw) >>> 0;
  return [...raw].reduce((h, ch) => Math.imul(h ^ ch.charCodeAt(0), 16777619), 2166136261) >>> 0;
}

export function startRun(scene: Phaser.Scene, o: NewRun = {}): void {
  setRun(newRun({ seed: seedFromUrl(), engine: homeOf(o.mode ?? 'normal').engine, ...o }));
  route(scene);
}

/** Goes wherever the run says we are. Used after every step and by CONTINUE. */
export function route(scene: Phaser.Scene): void {
  const r = run();
  if (r.mode !== 'story') return march(scene, r);
  const spot = `${r.loop}/${r.region}/${r.path.length}/${r.phase}`;
  const id = r.told === spot && !(r.phase === 'won' && r.region === 3) ? null : pendingScene(r, save.story);
  if (id) r.told = spot;
  if (id?.startsWith('fire')) r.fell = false;
  autosave();
  if (id) return go(scene, 'world', { scene: id });
  if (r.phase === 'won' || r.phase === 'lost') return go(scene, 'summary');
  go(scene, 'field', {});
}

/** Free Play has no road to walk: whatever has been picked on the map happens straight away. */
function march(scene: Phaser.Scene, r: RunState): void {
  const kind = here(r)?.kind;
  if (r.phase === 'node' && kind === 'treasure') openPending(r, null);
  autosave();
  if (r.phase === 'won' || r.phase === 'lost') return go(scene, 'summary');
  if (r.phase === 'reward') return go(scene, 'reward');
  if (r.phase === 'map' || !kind) return go(scene, 'map');
  if (kind === 'shop' || kind === 'event' || kind === 'rest') return go(scene, kind);
  fight(scene);
}

/** Steps into whatever is waiting at this stop of the story: a cart, a fire or a suitcase. */
export function visit(scene: Phaser.Scene): void {
  const r = run();
  const kind = here(r)!.kind;
  if (kind === 'treasure') { news(scene, opened(r)); return route(scene); }
  if (kind === 'rest') { heal(r, r.maxHearts); leaveNode(r); return route(scene); }
  if (kind === 'shop') return go(scene, 'shop');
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

const news = (scene: Phaser.Scene, list: News[]) => list.forEach((n) => tell(scene, n.title, n.body, n.icon));

/** The battle scene calls this once, when its closing moments are over. */
export function finishBattle(scene: Phaser.Scene, result: BattleResult): void {
  const r = run();
  if (r.phase !== 'node') return route(scene);
  if (r.mode === 'story') save.taught = true; else save.free.taught = true;
  if (r.mode === 'story' && !result.won) {
    lost(r);
    return route(scene);
  }
  const { blueprint, further } = battleSetup(r, makeSiege);
  for (const { id } of [blueprint, ...further]) if (!r.seenPlaces.includes(id)) r.seenPlaces.push(id);
  if (r.mode === 'story') { applyBattle(r, result); news(scene, won(r, result)); } else applyBattle(r, result);
  toastAchievements(scene, checkAchievements(r, result), false);
  route(scene);
}
