import { modsFrom } from '../sim/relics';
import type { Blueprint } from '../sim/blueprint';
import { save } from '../store';
import { metaMods } from './meta';
import { difficulty, hash, here, type RunState } from './state';
import type { BattleSetup } from './types';

/** depth counts from the start of the region, and keeps growing in endless runs. */
export interface FortressRequest { region: number; kind: 'battle' | 'elite' | 'boss'; depth: number; difficulty: number; seed: number; avoid: string[] }

/** Everything the battle scene needs, rebuilt identically if the page is reloaded. */
export function battleSetup(r: RunState, make: (q: FortressRequest) => Blueprint[]): BattleSetup {
  const node = here(r)!;
  const kind = node.kind === 'boss' ? 'boss' : node.kind === 'elite' ? 'elite' : 'battle';
  const seed = hash(r.seed, 'fort', r.loop, r.region, node.id, r.nonce);
  const [blueprint, ...further] = make({ region: r.region, kind, depth: node.row + r.loop * 8, difficulty: difficulty(r), seed, avoid: r.seenPlaces.slice(-10) });
  return {
    blueprint, further, region: r.region, difficulty: difficulty(r), kind, seed,
    roster: r.roster.map((u) => ({ ...u })), engine: r.engine, relics: [...r.relics],
    mods: modsFrom(r.relics, r.mode === 'daily' ? undefined : metaMods),
    hearts: r.hearts, maxHearts: r.maxHearts, tutorial: !save.taught && r.stats.battles === 0,
  };
}
