/** The journey itself: a short road that is the same for everybody, walked with whoever has been found so far. */
import { CAST, company, PARTY } from '../story/script';
import { save } from '../store';
import { RELIC_BY_ID } from '../sim/relics';
import { MONSTERS, type MonsterKind } from '../sim/defs';
import type { MapNode } from './map';
import { addUnit, gainRelic, heal, here, leaveNode, levelUp, rngFor, rollRelics, type RunState } from './state';
import type { BattleResult, NodeKind } from './types';

/** Throws in every battle of the story, shared between whoever is there. */
export const THROWS = 5;
/** A lord of the road takes about seven good throws, so that nobody ends a chapter by accident. */
export const STOUT = 3;

/** Three ways out of Lantern Row, one road in the end. Each stop knows what its signpost says. */
const STOPS: { kind: NodeKind; row: number; next: number[]; sign: string }[] = [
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
export const storyMap = (): MapNode[] => STOPS.map(({ kind, row, next }, id) => ({ id, row, col: id % 3, kind, next: [...next], jx: 0, jy: 0 }));
export const signOf = (id: number): string => STOPS[id].sign;
/** Buildings that would be out of place on this road. */
export const NOT_HERE = ['gourds', 'dairy', 'circus', 'greenhouse', 'archive', 'tavern', 'treehouse'];

const nameOf = (kind: MonsterKind): string => { const p = PARTY.find((q) => CAST[q].key === kind); return p ? CAST[p].name : MONSTERS[kind].name; };
/** Somebody comes along. */
export function joins(r: RunState, who: (typeof PARTY)[number]): void {
  const kind = CAST[who].key as MonsterKind;
  if (!r.roster.some((u) => u.kind === kind)) addUnit(r, { kind, level: 1 });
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
  r.gold += b.gold;
  r.stats.goldEarned += b.gold;
  save.totals.gold += b.gold;
  r.grown ??= {};
  for (const u of [...r.roster]) {
    const n = r.grown[u.kind] = (r.grown[u.kind] ?? 0) + 1;
    if (n !== GROWS[u.level - 1]) continue;
    levelUp(r, r.roster.indexOf(u));
    news.push({ title: `${nameOf(u.kind)} has grown stronger`, body: u.level === 2 ? MONSTERS[u.kind].evolvedHint : 'Hits harder than before.', icon: `${u.kind}-idle` });
  }
  save.deeds += kind === 'boss' ? 8 : kind === 'elite' ? 3 : 1;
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
