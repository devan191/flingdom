/** The journey itself: a short road that is the same for everybody, walked with whoever has been found so far. */
import { CAST, company, PARTY } from '../story/script';
import { save } from '../store';
import { RELIC_BY_ID } from '../sim/relics';
import { MONSTERS, type MonsterKind } from '../sim/defs';
import type { MapNode } from './map';
import { homeOf, rank } from './meta';
import { addUnit, gainRelic, heal, here, leaveNode, levelUp, rngFor, rollRelics, type RunState } from './state';
import type { BattleResult, NodeKind } from './types';

/** Throws in every battle of the story, shared between whoever is there. */
export const THROWS = 5;
/** A lord of the road takes about seven good throws, so that nobody ends a chapter by accident. The later ones are tougher to begin with. */
export const STOUT = [3, 3, 2.4, 1.9];

interface Stop { kind: NodeKind; row: number; next: number[]; sign: string }
/** Three ways out of Lantern Row, one road in the end. Each stop knows what its signpost says. */
const MARCHES: Stop[] = [
  { kind: 'battle', row: 0, next: [3, 4], sign: 'Orchard toll house' },
  { kind: 'battle', row: 0, next: [3, 4], sign: 'Bridge toll house' },
  { kind: 'battle', row: 0, next: [3, 4], sign: 'Mill toll house' },
  { kind: 'shop', row: 1, next: [5, 6], sign: 'The low road' },
  { kind: 'treasure', row: 1, next: [5, 6], sign: 'The ferry road' },
  { kind: 'battle', row: 2, next: [7], sign: 'The debt house' },
  { kind: 'battle', row: 2, next: [7], sign: 'The counting house' },
  { kind: 'elite', row: 3, next: [8], sign: 'Stonekeep' },
  { kind: 'rest', row: 4, next: [9], sign: 'The hill' },
  { kind: 'boss', row: 5, next: [], sign: 'Sir Reginald' },
];
/** Two ways out of Hush, round either side of the lake. */
const AUDIT: Stop[] = [
  { kind: 'battle', row: 0, next: [2, 3], sign: 'The ice works' },
  { kind: 'battle', row: 0, next: [2, 3], sign: 'The weigh house' },
  { kind: 'treasure', row: 1, next: [4, 5], sign: 'The sledge road' },
  { kind: 'shop', row: 1, next: [4, 5], sign: 'The long drift' },
  { kind: 'battle', row: 2, next: [6], sign: 'The cold store' },
  { kind: 'battle', row: 2, next: [6], sign: 'Lost Property' },
  { kind: 'elite', row: 3, next: [7], sign: 'The Long Gallery' },
  { kind: 'rest', row: 4, next: [8], sign: 'The far shore' },
  { kind: 'boss', row: 5, next: [], sign: 'The Appraiser' },
];
/** Along the front, or up over the salt road. */
const COAST: Stop[] = [
  { kind: 'battle', row: 0, next: [2, 3], sign: 'The lamp works' },
  { kind: 'battle', row: 0, next: [2, 3], sign: 'The rope house' },
  { kind: 'shop', row: 1, next: [4, 5], sign: 'The sea wall' },
  { kind: 'treasure', row: 1, next: [4, 5], sign: 'The salt road' },
  { kind: 'battle', row: 2, next: [6], sign: 'The dry dock' },
  { kind: 'battle', row: 2, next: [6], sign: 'The gilding sheds' },
  { kind: 'elite', row: 3, next: [7], sign: 'The Custom House' },
  { kind: 'rest', row: 4, next: [8], sign: 'The breakwater' },
  { kind: 'boss', row: 5, next: [], sign: 'The Any Day Now' },
];
/** Up past the empty tomb, or along under the willows. */
const CROWN: Stop[] = [
  { kind: 'battle', row: 0, next: [2, 3], sign: 'The wreath works' },
  { kind: 'battle', row: 0, next: [2, 3], sign: 'The black dye house' },
  { kind: 'treasure', row: 1, next: [4, 5], sign: 'Candle Street' },
  { kind: 'shop', row: 1, next: [4, 5], sign: 'The fish market' },
  { kind: 'battle', row: 2, next: [6], sign: 'The choir school' },
  { kind: 'battle', row: 2, next: [6], sign: 'The clock store' },
  { kind: 'elite', row: 3, next: [7], sign: 'The Hall of Likenesses' },
  { kind: 'rest', row: 4, next: [8], sign: 'The willows' },
  { kind: 'boss', row: 5, next: [], sign: 'The palace' },
];
const LANDS = [MARCHES, AUDIT, COAST, CROWN];
/** As far as the story has been told. */
export const LAST_LAND = LANDS.length - 1;
export const storyMap = (region = 0): MapNode[] => LANDS[region].map(({ kind, row, next }, id) => ({ id, row, col: id % 3, kind, next: [...next], jx: 0, jy: 0 }));
export const signOf = (region: number, id: number): string => LANDS[region][id].sign;
/** Buildings that would be out of place on these roads. */
export const NOT_HERE = [['gourds', 'dairy', 'circus', 'greenhouse', 'archive', 'tavern', 'treehouse'], ['greenhouse', 'gardens', 'museum', 'bathhouse', 'thinktank', 'scaffolding'], ['treehouse', 'thinktank', 'frozenvault', 'palace', 'ziggurat', 'mould', 'scaffolding', 'tavern'], ['circus', 'dungeon', 'curtain', 'icing', 'mould', 'pantry', 'toybox', 'museum', 'greathall', 'gatehouse', 'ziggurat', 'treasury', 'bathhouse', 'highchair']];

const nameOf = (kind: MonsterKind): string => { const p = PARTY.find((q) => CAST[q].key === kind); return p ? CAST[p].name : MONSTERS[kind].name; };
/** Everybody keeps their own place in the line, whoever has grown and whoever is new. */
const fallIn = (r: RunState): void => { const at = (u: { kind: string }) => PARTY.findIndex((p) => CAST[p].key === u.kind); r.roster.sort((a, b) => at(a) - at(b)); };
/** Somebody comes along. Whoever turns up late has not been sitting still, and can keep up with the rest. */
export function joins(r: RunState, who: (typeof PARTY)[number]): void {
  const kind = CAST[who].key as MonsterKind;
  if (r.roster.some((u) => u.kind === kind)) return;
  const level = r.region ? 2 : 1;
  addUnit(r, { kind, level });
  if (level > 1) (r.grown ??= {})[kind] = GROWS[0];
  fallIn(r);
}
export const friends = (): MonsterKind[] => company(save.story).map((p) => CAST[p].key as MonsterKind);

export interface News { title: string; body: string; icon: string }
function find(r: RunState, tag: string, rarity?: 'uncommon'): News[] {
  const [id] = rollRelics(rngFor(r, tag), r, 1, { rarity });
  if (!id) return [];
  gainRelic(r, id);
  return [{ title: RELIC_BY_ID[id].name, body: RELIC_BY_ID[id].text, icon: `relic-${id}` }];
}
/** Wins it takes before a friend has grown, and then grown again. */
const GROWS = [2, 7];
/** A castle has come down. Whoever was there is a little better at it, and the road goes on. */
export function won(r: RunState, b: BattleResult): News[] {
  const { kind } = here(r)!;
  const news: News[] = [];
  const home = homeOf('story');
  const coins = b.gold + [0, 15, 30, 50][rank('sofa', home)];
  r.gold += coins;
  r.stats.goldEarned += coins;
  save.totals.gold += coins;
  r.grown ??= {};
  for (const u of [...r.roster]) {
    const n = r.grown[u.kind] = (r.grown[u.kind] ?? 0) + 1;
    if (u.level >= 3 || n < GROWS[u.level - 1] - rank('nursery', home)) continue;
    levelUp(r, r.roster.indexOf(u));
    news.push({ title: `${nameOf(u.kind)} has grown stronger`, body: u.level === 2 ? MONSTERS[u.kind].evolvedHint : 'Hits harder than before.', icon: `${u.kind}-idle` });
  }
  fallIn(r);
  if (kind === 'elite') news.push(...find(r, 'spoils', 'uncommon'));
  if (kind === 'boss') heal(r, r.maxHearts);
  leaveNode(r);
  return news;
}
/** Not this time. Everybody gets up again, a little way back down the road, with the same walls in front of them. */
export function lost(r: RunState): void {
  r.path.pop();
  r.phase = 'map';
  r.hearts = r.maxHearts;
  r.fell = true;
  r.told = undefined;
  if (r.before) r.at = r.before;
}
/** Something left lying in the road. */
export function opened(r: RunState): News[] {
  const news = find(r, 'luggage');
  r.gold += 60;
  leaveNode(r);
  return news;
}
