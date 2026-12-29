import { modsFrom } from '../sim/relics';
import type { Blueprint } from '../sim/blueprint';
import { save } from '../store';
import { homeOf, metaMods } from './meta';
import { difficulty, hash, here, type RunState } from './state';
import { NOT_HERE, signOf, STOUT, THROWS } from './story';
import type { BattleSetup } from './types';

/** depth counts from the start of the region, and keeps growing in endless runs. */
export interface FortressRequest { region: number; kind: 'battle' | 'elite' | 'boss'; depth: number; difficulty: number; seed: number; avoid: string[]; /** Told in the story, rather than picked off the map in Free Play. */ story?: boolean }

const ROCK = new Set<string>(['stone', 'brick', 'marble', 'obsidian']);
/** Stonekeep has to be made of stone, whatever else it is. */
function stoniest(plan: (n: number) => Blueprint[]): Blueprint[] {
  const share = (all: Blueprint[]) => {
    const pieces = all.flatMap((b) => b.pieces);
    const area = (list: typeof pieces) => list.reduce((a, p) => a + p.w * p.h, 0);
    return area(pieces.filter((p) => ROCK.has(p.mat))) / Math.max(1, area(pieces));
  };
  return Array.from({ length: 8 }, (_, n) => plan(n)).reduce((a, b) => (share(b) > share(a) ? b : a));
}

/** What stands in front of whoever is waiting at the end of the road. */
const OUTSIDE = ['THE LAST TOLL GATE', 'THE FRONT DESK', 'THE HARBOUR WALL', 'THE PALACE GATES'];

/** Everything the battle scene needs, rebuilt identically if the page is reloaded. */
export function battleSetup(r: RunState, make: (q: FortressRequest) => Blueprint[]): BattleSetup {
  const node = here(r)!;
  const kind = node.kind === 'boss' ? 'boss' : node.kind === 'elite' ? 'elite' : 'battle';
  const seed = hash(r.seed, 'fort', r.loop, r.region, node.id, r.nonce);
  const story = r.mode === 'story';
  const order = { region: r.region, kind, depth: node.row + r.loop * 8, difficulty: difficulty(r), story, avoid: [...(story ? NOT_HERE[r.region] : []), ...r.seenPlaces.slice(-10)] } as const;
  const [first, ...further] = story && kind === 'elite' ? stoniest((n) => make({ ...order, avoid: [...order.avoid], seed: seed + n * 101 })) : make({ ...order, avoid: [...order.avoid], seed });
  const blueprint = story ? { ...first, name: kind === 'boss' ? OUTSIDE[r.region] : signOf(r.region, node.id).toUpperCase() } : first;
  if (story && kind === 'boss' && further[0]) further[0] = { ...further[0], name: signOf(r.region, node.id).toUpperCase() };
  return {
    blueprint, further, region: r.region, difficulty: difficulty(r), kind, seed,
    roster: r.roster.map((u) => ({ ...u })), engine: r.engine, relics: [...r.relics],
    mods: modsFrom(r.relics, r.mode === 'daily' ? undefined : metaMods(homeOf(r.mode))),
    hearts: r.hearts, maxHearts: r.maxHearts, tutorial: !save.taught && (story || !save.free.taught) && r.stats.battles === 0,
    ...(story ? { throws: THROWS, stout: STOUT[r.region], story } : {}),
  };
}
