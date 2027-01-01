import { markSeen, persist, save } from '../store';
import { MONSTERS, MONSTER_KINDS, type EngineKind, type Level, type MonsterKind, type Rarity, type Unit } from '../sim/defs';
import { RELICS, RELIC_BY_ID } from '../sim/relics';
import { makeRng } from '../sim/rng';
import { makeMap, type MapNode } from './map';
import { friends, LAST_LAND, storyMap } from './story';
import { homeOf, lockedMonsters, lockedRelics, rank } from './meta';

export type Reward =
  | { type: 'monster'; unit: Unit }
  | { type: 'relic'; id: string }
  | { type: 'level'; index: number };
export interface Pending {
  title: string;
  gold: number; interest: number; hearts: number;
  /** One pick from each stage, in order. */
  stages: Reward[][];
}
export interface ShopStock { relics: { id: string; price: number; sold: boolean }[]; units: { unit: Unit; price: number; sold: boolean }[]; rerolls: number; healed: boolean; trained: boolean; removed: boolean }
export interface RunStats {
  battles: number; elites: number; bosses: number; floors: number; kills: number; blocks: number; throws: number;
  waves: number; bestChain: number; handFlings: number; goldEarned: number; heartsLost: number; evolved: number; merges: number;
}
export type Phase = 'map' | 'node' | 'reward' | 'won' | 'lost';
export interface RunState {
  v: 1;
  seed: number;
  /** The story; Free Play, which is 'normal' until the king has been beaten and 'endless' after; or today's challenge, which is not on any screen for now. */
  mode: 'story' | 'normal' | 'daily' | 'endless';
  /** UTC date of a daily run. */
  date: string;
  ascension: number;
  /** Times the king has been beaten in this run. */
  loop: number;
  region: number;
  map: MapNode[];
  /** Nodes visited in this region, in order. The last one is where you are. */
  path: number[];
  phase: Phase;
  hearts: number; maxHearts: number; gold: number;
  roster: Unit[]; relics: string[]; engine: EngineKind;
  seenPlaces: string[]; seenEvents: string[];
  /** Who stood where and who said what, so that nobody turns up twice. */
  dealt: Record<string, string>;
  stats: RunStats;
  /** Counts random draws so a reroll differs but a reload doesn't. */
  nonce: number;
  pending: Pending | null;
  shop: ShopStock | null;
  event: string | null;
  /** Castles each friend has helped to bring down. */
  grown?: Record<string, number>;
  /** The last battle was lost, and nobody has said anything about it yet. */
  fell?: boolean;
  /** Where you stood before the last battle. */
  before?: RunState['at'];
  /** The last spot a story scene was told at, so one spot never tells two. */
  told?: string;
  /** The small map you are on. "key" says which stop it belongs to, and "home" is the map you go back to from a gate you have only looked at. */
  at?: { key: string; room: string; by: string; home: string; x?: number; y?: number };
}

export const ROSTER_MAX = 8;
export const ROSTER_MIN = 3;
export const START_ROSTER: MonsterKind[] = ['slime', 'imp', 'ghost', 'golem', 'bat'];

export function hash(...parts: (string | number)[]): number {
  let h = 2166136261;
  for (const ch of parts.join('|')) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  h ^= h >>> 15;
  h = Math.imul(h, 2246822507);
  return (h ^ (h >>> 13)) >>> 0;
}
export type Rng = () => number;
export const pick = <T>(r: Rng, list: readonly T[]): T => list[Math.floor(r() * list.length)];
export function shuffle<T>(r: Rng, list: readonly T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// --- the active run, and the ones that can wait ---------------------------

/** The story, Free Play and a daily are saved apart, so all of them can be in progress. */
export type Slot = 'run' | 'freeRun' | 'dailyRun';
const slotOf = (r: RunState): Slot => (r.mode === 'story' ? 'run' : r.mode === 'daily' ? 'dailyRun' : 'freeRun');

let current: RunState | null = null;
export const hasRun = (): boolean => current !== null;
export function run(): RunState {
  if (!current) throw new Error('No run in progress');
  return current;
}
/** Starts playing a run, or ends the active one. The other slot is left alone. */
export function setRun(r: RunState | null): void {
  if (!r && current) save[slotOf(current)] = null;
  current = r;
  autosave();
}
/** Remembers the run so it can be continued after closing the page. */
export function autosave(): void {
  if (current) save[slotOf(current)] = current;
  persist();
}
/** The run waiting in a slot. A damaged one is thrown away. */
export function savedRun(slot: Slot): RunState | null {
  const r = save[slot];
  if (validRun(r)) return r;
  if (r) dropRun(slot);
  return null;
}
export function dropRun(slot: Slot): void {
  save[slot] = null;
  persist();
}
/** Puts the active run back in its slot. */
export function parkRun(): void {
  autosave();
  current = null;
}
/** Picks a waiting run up again. */
export function resumeRun(slot: Slot): boolean {
  current = savedRun(slot);
  // Runs from before anybody kept count.
  if (current) current.dealt ??= {};
  return current !== null;
}
export function validRun(r: unknown): r is RunState {
  const x = r as RunState | null;
  try {
    return !!x && x.v === 1 && Number.isFinite(x.seed) && Number.isFinite(x.hearts) && Number.isFinite(x.gold) &&
      x.region >= 0 && x.region <= 3 && Array.isArray(x.map) && x.map.length > 8 && x.map.every((n) => Array.isArray(n.next)) &&
      x.path.every((i) => !!x.map[i]) && ['map', 'node', 'reward', 'won', 'lost'].includes(x.phase) &&
      x.roster.length > 0 && x.roster.every((u) => !!MONSTERS[u.kind] && [1, 2, 3].includes(u.level)) &&
      x.relics.every((id) => !!RELIC_BY_ID[id]) && Number.isFinite(x.stats.floors) &&
      (x.phase !== 'reward' || Array.isArray(x.pending?.stages)) && Array.isArray(x.seenPlaces) && Array.isArray(x.seenEvents);
  } catch {
    return false;
  }
}

// --- starting out ---------------------------------------------------------

export interface NewRun { seed?: number; mode?: RunState['mode']; ascension?: number; engine?: EngineKind; date?: string }
export const utcDate = (now = new Date()): string => now.toISOString().slice(0, 10);

export function newRun(o: NewRun = {}): RunState {
  const daily = o.mode === 'daily';
  const story = o.mode === 'story';
  const home = homeOf(o.mode ?? 'normal');
  const date = daily ? o.date ?? utcDate() : '';
  const seed = daily ? hash('daily', date) : (o.seed ?? Math.floor(Math.random() * 2 ** 32)) >>> 0;
  const ascension = daily ? 0 : o.ascension ?? 0;
  const maxHearts = 5 + (daily ? 0 : rank('hearth', home)) - (ascension >= 2 ? 1 : 0);
  const carried = save.coins;
  if (story) save.coins = 0;
  const r: RunState = {
    v: 1, seed, mode: o.mode ?? 'normal', date, ascension, loop: 0, region: 0, map: story ? storyMap() : makeMap(hash(seed, 'map', 0, 0)), path: [],
    phase: 'map', hearts: maxHearts, maxHearts, gold: daily ? 0 : story ? carried : [0, 120, 240, 400][rank('sofa', home)],
    roster: (story ? friends() : START_ROSTER).map((kind) => ({ kind, level: 1 })), relics: [], engine: daily ? 'catapult' : o.engine ?? 'catapult',
    seenPlaces: [], seenEvents: [], dealt: {},
    stats: { battles: 0, elites: 0, bosses: 0, floors: 0, kills: 0, blocks: 0, throws: 0, waves: 0, bestChain: 0, handFlings: 0, goldEarned: 0, heartsLost: 0, evolved: 0, merges: 0 },
    nonce: 0, pending: null, shop: null, event: null,
  };
  if (daily) {
    // Everyone gets the same odd little team and one odd relic, whatever they have unlocked.
    const g = makeRng(hash(seed, 'loadout'));
    r.roster = shuffle(g, MONSTER_KINDS).slice(0, 5).map((kind) => ({ kind, level: 1 }));
    r.engine = pick(g, ['catapult', 'ballista', 'cannon'] as const);
    gainRelic(r, pick(g, RELICS.filter((x) => x.rarity === 'uncommon' && x.apply)).id);
  } else {
    if (ascension >= 8) r.roster.pop();
    if (!story && rank('nursery', home)) pick(makeRng(hash(seed, 'nursery')), r.roster).level = 2;
  }
  for (const u of r.roster) noteUnit(u);
  return r;
}

/** Fresh randomness for the current spot; the same spot always rolls the same. */
export function rngFor(r: RunState, tag: string): Rng {
  return makeRng(hash(r.seed, r.loop, r.region, r.path[r.path.length - 1] ?? -1, tag, r.nonce));
}

// --- places ---------------------------------------------------------------

export const here = (r: RunState): MapNode | null => (r.path.length ? r.map[r.path[r.path.length - 1]] : null);
export const choices = (r: RunState): number[] => {
  const n = here(r);
  return n ? n.next : r.map.filter((m) => m.row === 0).map((m) => m.id);
};
export function enterNode(r: RunState, id: number): boolean {
  if (r.phase !== 'map' || !choices(r).includes(id)) return false;
  r.path.push(id);
  r.phase = 'node';
  r.nonce = 0;
  r.pending = r.shop = r.event = null;
  return true;
}
/** Leaves the current node. Beating a boss opens the next region, or wins the run. */
export function leaveNode(r: RunState): void {
  const n = here(r);
  r.pending = r.shop = r.event = null;
  r.stats.floors++;
  r.phase = 'map';
  if (n?.kind !== 'boss') return;
  // The story stops for breath here, and goes on from the next page.
  if (r.region === 3 || r.mode === 'story') { r.phase = 'won'; return; }
  openRegion(r, r.region + 1);
}
export function openRegion(r: RunState, region: number): void {
  r.region = region;
  r.path = [];
  r.map = r.mode === 'story' ? storyMap(region) : makeMap(hash(r.seed, 'map', r.loop, region));
  r.phase = 'map';
}
/** Whether there is another land after this one yet. */
export const moreToCome = (r: RunState): boolean => r.mode === 'story' && r.phase === 'won' && r.region < LAST_LAND;
/** On into the next land, with everybody who has come this far. */
export function goOn(r: RunState): void {
  if (moreToCome(r)) openRegion(r, r.region + 1);
}
/** Endless: the king appeals, everything starts over, and nothing gets easier. */
export function renewLease(r: RunState): void {
  r.loop++;
  r.mode = r.mode === 'daily' ? 'daily' : 'endless';
  heal(r, 2);
  openRegion(r, 0);
}

export function difficulty(r: RunState): number {
  const kind = here(r)?.kind;
  // On the road there are not nearly as many treasures to keep up with, so past the snow it only creeps.
  const n = r.mode === 'story' ? Math.min(12, r.stats.floors) : r.stats.floors;
  return 1 + 0.05 * n + 0.006 * n ** 2 + 0.03 * (r.stats.floors - n) * +(r.mode === 'story') + r.loop * 0.6 + (r.ascension >= 1 ? 0.2 : 0) +
    (r.ascension >= 4 && kind === 'elite' ? 0.35 : 0) + (r.ascension >= 6 && kind === 'boss' ? 0.4 : 0);
}

// --- belongings -----------------------------------------------------------

function noteUnit(u: Unit): void {
  markSeen('monsters', u.kind);
  if (u.level === 3) markSeen('evolved', u.kind);
}
export function heal(r: RunState, n: number): number {
  const before = r.hearts;
  r.hearts = Math.max(0, Math.min(r.maxHearts, r.hearts + n));
  if (r.hearts < before) r.stats.heartsLost += before - r.hearts;
  return r.hearts - before;
}
export function moreHearts(r: RunState, n: number): void {
  r.maxHearts += n;
  heal(r, n);
}
export function pay(r: RunState, gold: number): boolean {
  if (r.gold < gold) return false;
  r.gold -= gold;
  return true;
}
export function gainRelic(r: RunState, id: string): void {
  if (r.relics.includes(id)) return;
  r.relics.push(id);
  markSeen('relics', id);
  const g = RELIC_BY_ID[id].onGain;
  r.maxHearts += g?.maxHearts ?? 0;
  if (g?.hearts) heal(r, g.hearts);
  r.gold += g?.gold ?? 0;
}
/** Would this monster merge with one already in the roster? */
export const mergeIndex = (r: RunState, u: Unit): number =>
  u.level === 3 ? -1 : r.roster.findIndex((x) => x.kind === u.kind && x.level === u.level);
export const canAdd = (r: RunState, u: Unit): boolean => r.roster.length < ROSTER_MAX || mergeIndex(r, u) >= 0;

/** Adds a monster, merging matching pairs as often as possible. Returns where it ended up, or null if there is no room. */
export function addUnit(r: RunState, unit: Unit): { index: number; merged: boolean } | null {
  let u: Unit = { ...unit };
  if (!canAdd(r, u)) return null;
  let slot = -1;
  let merged = false;
  for (let i = mergeIndex(r, u); i >= 0; i = mergeIndex(r, u)) {
    slot = i;
    r.roster.splice(i, 1);
    u = { kind: u.kind, level: (u.level + 1) as Level };
    merged = true;
    r.stats.merges++;
    if (u.level === 3) r.stats.evolved++;
  }
  if (slot < 0) slot = r.roster.length;
  r.roster.splice(slot, 0, u);
  noteUnit(u);
  return { index: slot, merged };
}
/** Trains one monster, which can set off a merge. */
export function levelUp(r: RunState, index: number): boolean {
  const u = r.roster[index];
  if (!u || u.level >= 3) return false;
  r.roster.splice(index, 1);
  if (u.level === 2) r.stats.evolved++;
  addUnit(r, { kind: u.kind, level: (u.level + 1) as Level });
  return true;
}
export function dropUnit(r: RunState, index: number): Unit | null {
  if (r.roster.length <= ROSTER_MIN) return null;
  return r.roster.splice(index, 1)[0] ?? null;
}
export function swapUnit(r: RunState, index: number, unit: Unit): void {
  r.roster.splice(index, 1);
  addUnit(r, unit);
}

// --- rolling loot ---------------------------------------------------------

export function rollRarity(rng: Rng, r: RunState, bonus = 0): Rarity {
  const luck = rng() - r.region * 0.05 - bonus - Math.min(0.1, r.loop * 0.05);
  return luck < 0.07 ? 'rare' : luck < 0.38 ? 'uncommon' : 'common';
}
const RARITY_ORDER: Rarity[] = ['common', 'uncommon', 'rare'];

export function rollRelics(rng: Rng, r: RunState, n: number, opts: { rarity?: Rarity; bonus?: number } = {}): string[] {
  const locked = r.mode === 'daily' ? [] : lockedRelics(homeOf(r.mode));
  const pool = RELICS.filter((x) => !r.relics.includes(x.id) && !locked.includes(x.id));
  const out: string[] = [];
  while (out.length < n) {
    const want = opts.rarity ?? rollRarity(rng, r, opts.bonus);
    // When a rarity runs dry, take the nearest one that still has something.
    const order = [...RARITY_ORDER].sort((a, b) => Math.abs(RARITY_ORDER.indexOf(a) - RARITY_ORDER.indexOf(want)) - Math.abs(RARITY_ORDER.indexOf(b) - RARITY_ORDER.indexOf(want)));
    const left = order.map((q) => pool.filter((x) => x.rarity === q && !out.includes(x.id))).find((l) => l.length);
    if (!left) break;
    out.push(pick(rng, left).id);
  }
  return out;
}
export function rollUnits(rng: Rng, r: RunState, n: number, bonus = 0): Unit[] {
  const locked = r.mode === 'daily' ? [] : lockedMonsters(homeOf(r.mode));
  const out: Unit[] = [];
  for (let guard = 0; out.length < n && guard < 200; guard++) {
    const want = rollRarity(rng, r, bonus + 0.05);
    const pool = MONSTER_KINDS.filter((k) => MONSTERS[k].rarity === want && !locked.includes(k) && !out.some((u) => u.kind === k));
    if (!pool.length) continue;
    const level: Level = rng() < 0.05 + r.region * 0.13 + r.loop * 0.2 ? 2 : 1;
    out.push({ kind: pick(rng, pool), level });
  }
  return out;
}
export const has = (r: RunState, key: 'discount' | 'extraChoice' | 'interest' | 'restBonus'): number =>
  r.relics.reduce((s, id) => s + (RELIC_BY_ID[id]?.run?.[key] ?? 0), 0);

export const restHeal = (r: RunState): number =>
  Math.max(1, 2 + has(r, 'restBonus') + (r.mode === 'daily' ? 0 : rank('kitchen', homeOf(r.mode))) - (r.ascension >= 5 ? 1 : 0));
