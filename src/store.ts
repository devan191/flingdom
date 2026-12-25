/** The save file. Private browsing can refuse storage, so failures are ignored. */
import type { RunState } from './run/state';

export interface Settings { music: number; fx: number; shake: boolean; flash: boolean; speed: 1 | 1.5 | 2; /** How much everybody talks during a battle: 0 not at all, 1 now and then, 2 constantly. */ chatter: 0 | 1 | 2 }
export interface Save {
  version: 2;
  muted: boolean;
  settings: Settings;
  introSeen: boolean;
  /** Finished the first-battle hints. */
  taught: boolean;
  deeds: number;
  upgrades: Record<string, number>;
  /** Highest rent increase available; 0 until the first win. */
  ascension: number;
  engine: 'catapult' | 'ballista' | 'cannon';
  runs: number; wins: number;
  bestScore: number; bestLoop: number;
  daily: Record<string, number>;
  achievements: string[];
  /** Story scenes already told. */
  story: string[];
  /** Short names of the things people on the road have said to you, so that they can think of something else. */
  heard: string[];
  /** First-time feats that have already paid out deeds. */
  feats: string[];
  seen: { monsters: string[]; evolved: string[]; foes: string[]; relics: string[]; places: string[] };
  totals: { kills: number; blocks: number; handFlings: number; gold: number };
  run: RunState | null;
  /** The Daily Summons in progress, kept apart so it never costs you your run. */
  dailyRun: RunState | null;
}
const KEY = 'flingdom.save.v2';

export function blankSave(): Save {
  return {
    version: 2, muted: false, settings: { music: 0.7, fx: 0.9, shake: true, flash: true, speed: 1, chatter: 1 },
    introSeen: false, taught: false, deeds: 0, upgrades: {}, ascension: 0, engine: 'catapult', runs: 0, wins: 0,
    bestScore: 0, bestLoop: 0, daily: {}, achievements: [], story: [], heard: [], feats: [],
    seen: { monsters: [], evolved: [], foes: [], relics: [], places: [] },
    totals: { kills: 0, blocks: 0, handFlings: 0, gold: 0 }, run: null, dailyRun: null,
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

export function parseSave(json: string | null): Save {
  const blank = blankSave();
  try {
    const s = graft(blank, JSON.parse(json ?? '{}'));
    s.version = 2;
    // Older saves kept a daily in the one shared slot.
    if (s.run?.mode === 'daily') {
      s.dailyRun ??= s.run;
      s.run = null;
    }
    if (![1, 1.5, 2].includes(s.settings.speed)) s.settings.speed = 1;
    if (![0, 1, 2].includes(s.settings.chatter)) s.settings.chatter = 1;
    if (!['catapult', 'ballista', 'cannon'].includes(s.engine)) s.engine = 'catapult';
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
