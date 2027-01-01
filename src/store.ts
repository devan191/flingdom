/** The save file. Private browsing can refuse storage, so failures are ignored. */
import type { RunState } from './run/state';
import type { EngineKind } from './sim/defs';

export interface Settings { music: number; fx: number; shake: boolean; flash: boolean; speed: 1 | 1.5 | 2; /** How much everybody talks during a battle: 0 not at all, 1 now and then, 2 constantly. */ chatter: 0 | 1 | 2 }
export interface Save {
  version: 2;
  muted: boolean;
  settings: Settings;
  introSeen: boolean;
  /** Finished the first-battle hints. */
  taught: boolean;
  /** Kept at home between journeys in the story. During one, it is all in his pocket. */
  coins: number;
  upgrades: Record<string, number>;
  /** Highest rent increase available; 0 until the first win. */
  ascension: number;
  engine: EngineKind;
  /** Free Play has a home, a purse and unlocks of its own, so that nothing won there makes the story any easier. */
  free: { coins: number; upgrades: Record<string, number>; engine: EngineKind; taught: boolean };
  runs: number; wins: number;
  bestScore: number; bestLoop: number;
  daily: Record<string, number>;
  achievements: string[];
  /** Which telling of the story the lists below belong to. */
  tale: number;
  /** Story scenes already told on this journey. */
  story: string[];
  /** Scenes from journeys before this one, kept so that they can be watched again. */
  remembered: string[];
  /** Short names of the things people on the road have said to you, so that they can think of something else. */
  heard: string[];
  /** First-time feats that have already paid out. */
  feats: string[];
  seen: { monsters: string[]; evolved: string[]; foes: string[]; relics: string[]; places: string[] };
  totals: { kills: number; blocks: number; handFlings: number; gold: number };
  run: RunState | null;
  /** The journey in progress in Free Play. */
  freeRun: RunState | null;
  /** The Daily Summons in progress, kept apart so it never costs you your run. */
  dailyRun: RunState | null;
}
const KEY = 'flingdom.save.v2';
/** Goes up when the story is rewritten, so that everybody gets to hear it from the beginning. */
const TALE = 3;

export function blankSave(): Save {
  return {
    version: 2, muted: false, settings: { music: 0.7, fx: 0.9, shake: true, flash: true, speed: 1, chatter: 1 },
    introSeen: false, taught: false, coins: 0, upgrades: {}, ascension: 0, engine: 'catapult', runs: 0, wins: 0,
    bestScore: 0, bestLoop: 0, daily: {}, achievements: [], tale: TALE, story: [], remembered: [], heard: [], feats: [],
    seen: { monsters: [], evolved: [], foes: [], relics: [], places: [] },
    totals: { kills: 0, blocks: 0, handFlings: 0, gold: 0 }, run: null, freeRun: null, dailyRun: null,
    free: { coins: 0, upgrades: {}, engine: 'catapult', taught: false },
  };
}

/** Copies only values whose type matches the template, so a damaged save can't break the game. */
function graft<T>(base: T, from: unknown): T {
  if (base === null) return (from ?? null) as T;
  if (Array.isArray(base)) return (Array.isArray(from) ? from.filter((v) => typeof v === 'string') : base) as T;
  if (typeof base === 'object') {
    if (typeof from !== 'object' || from === null || Array.isArray(from)) return base;
    const src = from as Record<string, unknown>;
    const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
    const open = Object.keys(out).length === 0; // free-form number maps
    for (const k of Object.keys(open ? src : out)) {
      if (open) { if (typeof src[k] === 'number' && Number.isFinite(src[k])) out[k] = src[k]; } else out[k] = graft(out[k], src[k]);
    }
    return out as T;
  }
  if (typeof base === 'number') return (typeof from === 'number' && Number.isFinite(from) ? from : base) as T;
  return (typeof from === typeof base ? from : base) as T;
}

/** There used to be a second sort of money, and this is what one of them was worth. */
const DEED = 20;
/** Two rooms at home no longer do anything, so whoever paid for them is paid back. */
function refund(s: Save): void {
  for (const [id, costs] of Object.entries({ kennel: [9, 13, 18], kitchen: [12] })) {
    s.coins += costs.slice(0, s.upgrades[id] ?? 0).reduce((a, b) => a + b, 0) * DEED;
    delete s.upgrades[id];
  }
}
export function parseSave(json: string | null): Save {
  const blank = blankSave();
  try {
    const raw = JSON.parse(json ?? '{}');
    const s = graft(blank, raw);
    s.version = 2;
    for (const [h, old] of [[s, raw], [s.free, raw?.free]] as const) if (typeof old?.deeds === 'number' && Number.isFinite(old.deeds) && old.coins === undefined) h.coins += Math.max(0, Math.round(old.deeds)) * DEED;
    // Older saves kept every kind of journey in the one slot.
    if (s.run && s.run.mode !== 'story') {
      if (s.run.mode === 'daily') s.dailyRun ??= s.run; else s.freeRun ??= s.run;
      s.run = null;
    }
    if (raw?.tale !== TALE) { s.tale = TALE; s.story = []; s.heard = []; s.run = null; refund(s); }
    // Whatever is in the drawer comes along.
    if (s.run?.mode === 'story' && Number.isFinite(s.run.gold)) { s.run.gold += s.coins; s.coins = 0; }
    if (![1, 1.5, 2].includes(s.settings.speed)) s.settings.speed = 1;
    if (![0, 1, 2].includes(s.settings.chatter)) s.settings.chatter = 1;
    for (const h of [s, s.free]) if (!['catapult', 'ballista', 'cannon'].includes(h.engine)) h.engine = 'catapult';
    s.settings.music = Math.min(1, Math.max(0, s.settings.music));
    s.settings.fx = Math.min(1, Math.max(0, s.settings.fx));
    return s;
  } catch {
    return blank;
  }
}

function read(): Save {
  try {
    return parseSave(localStorage.getItem(KEY));
  } catch {
    return blankSave();
  }
}
export const save: Save = read();

export function persist(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch { /* play on without saving */ }
}

/** Back to the first page. What has been seen can still be watched again. */
export function startOver(): void {
  save.remembered = [...new Set([...save.remembered, ...save.story.filter((id) => !id.startsWith('q/'))])];
  save.story = [];
  save.heard = [];
  if (save.run) save.coins += save.run.gold;
  save.run = null;
  persist();
}

/** Forgets everything except the sound and comfort settings. */
export function resetSave(): void {
  const { settings, muted } = save;
  Object.assign(save, blankSave(), { settings, muted });
  persist();
}

export function markSeen(list: keyof Save['seen'], id: string): boolean {
  if (save.seen[list].includes(id)) return false;
  save.seen[list].push(id);
  return true;
}
