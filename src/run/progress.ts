/** What happens when battles and runs end: results, deeds, achievements. No drawing here. */
import { save } from '../store';
import { MONSTERS } from '../sim/defs';
import { homeProgress, MAX_ASCENSION, UPGRADES, rank } from './meta';
import { makePending } from './rewards';
import { heal, here, leaveNode, type RunState } from './state';
import type { BattleResult } from './types';

export interface Achievement { id: string; name: string; text: string; test: (r: RunState | null, b: BattleResult | null) => boolean }
const ach = (id: string, name: string, text: string, test: Achievement['test']): Achievement => ({ id, name, text, test });
export const ACHIEVEMENTS: Achievement[] = [
  ach('first', 'NOTICE SERVED', 'WIN YOUR FIRST BATTLE', (_, b) => !!b?.won),
  ach('perfect', 'CLEAN SWEEP', 'WIN A BATTLE IN 3 THROWS OR FEWER', (_, b) => !!b?.won && b.throws <= 3),
  ach('chain25', 'DOMINO EFFECT', 'REACH A CHAIN OF 25', (_, b) => (b?.bestChain ?? 0) >= 25),
  ach('chain60', 'URBAN RENEWAL', 'REACH A CHAIN OF 60', (_, b) => (b?.bestChain ?? 0) >= 60),
  ach('wrecker', 'OPEN PLAN LIVING', 'BREAK 100 BLOCKS IN ONE BATTLE', (_, b) => (b?.blocks ?? 0) >= 100),
  ach('hand', 'HANDS-ON LANDLORD', 'FLING 10 THINGS BY HAND IN ONE BATTLE', (_, b) => (b?.handFlings ?? 0) >= 10),
  ach('close', 'LAST ONE STANDING', 'WIN A BATTLE WITH 1 HEART LEFT', (_, b) => !!b?.won && b.hearts === 1),
  ach('region1', 'TOLL FREE', 'DEFEAT SIR REGINALD', (r) => (r?.stats.bosses ?? 0) >= 1),
  ach('region2', 'AUDIT PASSED', 'DEFEAT THE APPRAISER', (r) => (r?.stats.bosses ?? 0) >= 2),
  ach('region3', 'DEFLATED', 'DEFEAT CAPTAIN ESCROW', (r) => (r?.stats.bosses ?? 0) >= 3),
  ach('home', 'HOME SWEET HOME', 'TAKE BACK YOUR CASTLE', (r) => (r?.stats.bosses ?? 0) >= 4),
  ach('evolve', 'GROWTH SPURT', 'EVOLVE A MONSTER', () => save.seen.evolved.length > 0),
  ach('evolve6', 'FAMILY PORTRAIT', 'EVOLVE 6 DIFFERENT MONSTERS', () => save.seen.evolved.length >= 6),
  ach('collector', 'HOARDER', 'HOLD 10 RELICS IN ONE RUN', (r) => (r?.relics.length ?? 0) >= 10),
  ach('rich', 'NOUVEAU LICHE', 'CARRY 1500 GOLD', (r) => (r?.gold ?? 0) >= 1500),
  ach('evictor', 'SERIAL EVICTOR', 'DEFEAT 300 HEROES IN TOTAL', () => save.totals.kills >= 300),
  ach('rubble', 'DEMOLITION PERMIT', 'BREAK 5000 BLOCKS IN TOTAL', () => save.totals.blocks >= 5000),
  ach('builder', 'FULLY FURNISHED', 'REBUILD YOUR WHOLE HOME', () => homeProgress() >= 1),
  ach('endless', 'LEASE RENEWED', 'BEAT THE KING TWICE IN ONE RUN', (r) => (r?.stats.bosses ?? 0) >= 8),
  ach('rent8', 'RENT CONTROL', 'WIN AT THE HIGHEST RENT INCREASE', (r) => !!r && r.ascension >= MAX_ASCENSION && r.stats.bosses >= 4),
];

/** Newly earned achievements, already recorded. Each is worth 2 deeds. */
export function checkAchievements(r: RunState | null, b: BattleResult | null = null): Achievement[] {
  const fresh = ACHIEVEMENTS.filter((a) => !save.achievements.includes(a.id) && a.test(r, b));
  for (const a of fresh) save.achievements.push(a.id);
  save.deeds += fresh.length * 2;
  return fresh;
}

/** Applies a finished battle to the run. Returns false when that was the end of it. */
export function applyBattle(r: RunState, b: BattleResult): boolean {
  const kind = here(r)!.kind;
  const s = r.stats;
  s.battles++;
  if (kind === 'elite' && b.won) s.elites++;
  s.heartsLost += Math.max(0, r.hearts - b.hearts);
  r.hearts = Math.max(0, Math.min(r.maxHearts, b.hearts));
  s.kills += b.kills;
  s.blocks += b.blocks;
  s.throws += b.throws;
  s.waves += b.waves;
  s.handFlings += b.handFlings;
  s.bestChain = Math.max(s.bestChain, b.bestChain);
  save.totals.kills += b.kills;
  save.totals.blocks += b.blocks;
  save.totals.handFlings += b.handFlings;
  if (!b.won || r.hearts <= 0) {
    r.hearts = 0;
    r.phase = 'lost';
    return false;
  }
  if (kind === 'boss') s.bosses++;
  openPending(r, b);
  return true;
}
export function openPending(r: RunState, b: BattleResult | null): void {
  const p = makePending(r, here(r)!.kind, b);
  r.gold += p.gold + p.interest;
  r.stats.goldEarned += p.gold + p.interest;
  save.totals.gold += p.gold + p.interest;
  if (p.hearts) heal(r, p.hearts);
  r.pending = p;
  r.phase = 'reward';
}
/** Call after a stage was taken or skipped. Returns true when the node is finished. */
export function nextStage(r: RunState): boolean {
  r.pending?.stages.shift();
  if (r.pending?.stages.length) return false;
  leaveNode(r);
  return true;
}

export function score(r: RunState): number {
  const s = r.stats;
  const base = s.floors * 100 + s.kills * 15 + s.blocks * 2 + s.bestChain * 10 + s.elites * 250 + s.bosses * 600 + r.hearts * 100 + Math.floor(r.gold / 4);
  return Math.round(base * (1 + r.ascension * 0.15));
}

export interface Feat { name: string; deeds: number }
export interface RunEnd { score: number; best: boolean; won: boolean; lines: Feat[]; total: number; unlockedAscension: number | null }

/** Closes the books on a run: deeds, records and unlocks. Safe to call once per run. */
export function endRun(r: RunState): RunEnd {
  const won = r.stats.bosses >= 4;
  const s = r.stats;
  const lines: Feat[] = [];
  const add = (name: string, deeds: number) => { if (deeds > 0) lines.push({ name, deeds }); };
  add(`${s.floors} STOPS CLEARED`, Math.ceil(s.floors * 0.8));
  add(`${s.elites} ELITES EVICTED`, s.elites * 2);
  add(`${s.bosses} BOSSES EVICTED`, s.bosses * 4);
  if (won && r.ascension) add(`RENT INCREASE ${r.ascension}`, r.ascension * 2);
  const feat = (id: string, name: string, ok: boolean, deeds: number) => {
    if (ok && !save.feats.includes(id)) { save.feats.push(id); add(`FIRST TIME: ${name}`, deeds); }
  };
  feat('elite', 'ELITE EVICTED', s.elites > 0, 3);
  for (let i = 1; i <= 4; i++) feat(`boss${i}`, ['', 'TOLL MARCHES', 'FROZEN AUDIT', 'GILDED COAST', 'YOUR CASTLE'][i], s.bosses >= i, 3 + i * 2);
  const evolved = r.roster.find((u) => u.level === 3);
  if (evolved) feat('evolved', MONSTERS[evolved.kind].evolved, true, 3);
  feat('daily', 'DAILY SUMMONS', r.mode === 'daily', 3);
  const total = lines.reduce((n, l) => n + l.deeds, 0);
  save.deeds += total;
  save.runs++;
  const points = score(r);
  let best = false;
  if (r.mode === 'daily') {
    best = points > (save.daily[r.date] ?? 0);
    save.daily[r.date] = Math.max(points, save.daily[r.date] ?? 0);
  } else {
    best = points > save.bestScore;
    save.bestScore = Math.max(save.bestScore, points);
  }
  save.bestLoop = Math.max(save.bestLoop, r.loop);
  let unlockedAscension: number | null = null;
  if (won) {
    save.wins++;
    if (r.mode !== 'daily' && r.ascension >= save.ascension && save.ascension < MAX_ASCENSION) {
      save.ascension = r.ascension + 1;
      unlockedAscension = save.ascension;
    }
  }
  r.deedsEarned = total;
  return { score: points, best, won, lines, total, unlockedAscension };
}

export const affordable = (): boolean => UPGRADES.some((u) => (u.costs[rank(u.id)] ?? Infinity) <= save.deeds);
