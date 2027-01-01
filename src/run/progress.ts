/** What happens when battles and runs end: results, coins, achievements. No drawing here. */
import { save } from '../store';
import { MONSTERS } from '../sim/defs';
import { homeOf, homeProgress, MAX_ASCENSION, nextCost, roomsOf, type Home } from './meta';
import { makePending } from './rewards';
import { heal, here, leaveNode, type RunState } from './state';
import type { BattleResult } from './types';

export interface Achievement { id: string; name: string; text: string; test: (r: RunState | null, b: BattleResult | null) => boolean }
const ach = (id: string, name: string, text: string, test: Achievement['test']): Achievement => ({ id, name, text, test });
export const ACHIEVEMENTS: Achievement[] = [
  ach('first', 'THE FIRST WALL', 'Win your first battle', (_, b) => !!b?.won),
  ach('perfect', 'CLEAN SWEEP', 'Win a battle in 3 throws or fewer', (_, b) => !!b?.won && b.throws <= 3),
  ach('chain25', 'DOMINO EFFECT', 'Reach a chain of 25', (_, b) => (b?.bestChain ?? 0) >= 25),
  ach('chain60', 'URBAN RENEWAL', 'Reach a chain of 60', (_, b) => (b?.bestChain ?? 0) >= 60),
  ach('wrecker', 'OPEN PLAN LIVING', 'Break 100 blocks in one battle', (_, b) => (b?.blocks ?? 0) >= 100),
  ach('hand', 'HANDS ON', 'Fling 10 things by hand in one battle', (_, b) => (b?.handFlings ?? 0) >= 10),
  ach('close', 'LAST ONE STANDING', 'Win a battle with 1 heart left', (_, b) => !!b?.won && b.hearts === 1),
  ach('region1', 'TOLL FREE', 'Defeat Sir Reginald', (r) => (r?.stats.bosses ?? 0) >= 1),
  ach('region2', 'AUDIT PASSED', 'Defeat the Appraiser', (r) => (r?.stats.bosses ?? 0) >= 2),
  ach('region3', 'DEFLATED', 'Defeat Captain Escrow', (r) => (r?.stats.bosses ?? 0) >= 3),
  ach('home', 'HOME SWEET HOME', 'Beat all four in one go', (r) => (r?.stats.bosses ?? 0) >= 4),
  ach('evolve', 'GROWTH SPURT', 'Evolve a monster', () => save.seen.evolved.length > 0),
  ach('evolve6', 'FAMILY PORTRAIT', 'Evolve 6 different monsters', () => save.seen.evolved.length >= 6),
  ach('collector', 'HOARDER', 'Hold 10 relics in one run', (r) => (r?.relics.length ?? 0) >= 10),
  ach('rich', 'NOUVEAU LICHE', 'Carry 1500 coins', (r) => (r?.gold ?? 0) >= 1500),
  ach('evictor', 'MIND THE STEP', 'Defeat 300 heroes in total', () => save.totals.kills >= 300),
  ach('rubble', 'DUST', 'Break 5000 blocks in total', () => save.totals.blocks >= 5000),
  ach('builder', 'FULLY FURNISHED', 'Open up every room of a home', () => homeProgress(homeOf('story')) >= 1 || homeProgress(save.free) >= 1),
  ach('endless', 'ONCE MORE', 'Beat the king twice in one run', (r) => (r?.stats.bosses ?? 0) >= 8),
  ach('rent8', 'THE HARD WAY', 'Win at the highest difficulty', (r) => !!r && r.ascension >= MAX_ASCENSION && r.stats.bosses >= 4),
];

/** Newly earned achievements, already recorded. Each is worth a few coins. */
export const ACHIEVEMENT_COINS = 40;
export function checkAchievements(r: RunState | null, b: BattleResult | null = null, home: Home = homeOf(r?.mode ?? 'story')): Achievement[] {
  const fresh = ACHIEVEMENTS.filter((a) => !save.achievements.includes(a.id) && a.test(r, b));
  for (const a of fresh) save.achievements.push(a.id);
  home.coins += fresh.length * ACHIEVEMENT_COINS;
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
  // The story has its own way of going on.
  if (r.mode === 'story') return true;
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

export interface Feat { name: string; coins: number }
/** Everything below is counted in handfuls. */
const HANDFUL = 20;
export interface RunEnd { score: number; best: boolean; won: boolean; lines: Feat[]; total: number; unlockedAscension: number | null }

/** Closes the books on a run: coins for the house, records and unlocks. Safe to call once per run. */
export function endRun(r: RunState): RunEnd {
  const won = r.stats.bosses >= 4;
  const s = r.stats;
  const lines: Feat[] = [];
  const add = (name: string, handfuls: number) => { if (handfuls > 0) lines.push({ name, coins: handfuls * HANDFUL }); };
  add(`${s.floors} STOPS CLEARED`, Math.ceil(s.floors * 0.8));
  add(`${s.elites} STRONGHOLDS DOWN`, s.elites * 2);
  add(`${s.bosses} LORDS BEATEN`, s.bosses * 4);
  if (won && r.ascension) add(`DIFFICULTY ${r.ascension}`, r.ascension * 2);
  const feat = (id: string, name: string, ok: boolean, handfuls: number) => {
    if (ok && !save.feats.includes(id)) { save.feats.push(id); add(`FIRST TIME: ${name}`, handfuls); }
  };
  feat('elite', 'STRONGHOLD DOWN', s.elites > 0, 3);
  for (let i = 1; i <= 4; i++) feat(`boss${i}`, ['', 'TOLL MARCHES', 'FROZEN AUDIT', 'GILDED COAST', 'THE LAST CASTLE'][i], s.bosses >= i, 3 + i * 2);
  const evolved = r.roster.find((u) => u.level === 3);
  if (evolved) feat('evolved', MONSTERS[evolved.kind].evolved, true, 3);
  feat('daily', 'DAILY CHALLENGE', r.mode === 'daily', 3);
  const total = lines.reduce((n, l) => n + l.coins, 0);
  homeOf(r.mode).coins += total;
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
  return { score: points, best, won, lines, total, unlockedAscension };
}

export const affordable = (home: Home): boolean => roomsOf(home).some((u) => (nextCost(u.id, home) ?? Infinity) <= home.coins);
