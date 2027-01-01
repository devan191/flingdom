import { beforeEach, describe, expect, it } from 'vitest';
import { drawFont } from '../src/art/font';
import { EVENTS, chooseOption, openEvent } from '../src/run/events';
import { ELITE_FROM, REST_ROW, ROWS, TREASURE_ROW, makeMap, type MapNode } from '../src/run/map';
import { ASCENSIONS, UPGRADES, buyUpgrade, homeOf, lockedMonsters, rank, roomsOf } from '../src/run/meta';
import { ACHIEVEMENTS, applyBattle, checkAchievements, endRun, nextStage, openPending } from '../src/run/progress';
import { buyHeal, choiceCount, describe as blurb, openShop, rerollShop, takeReward } from '../src/run/rewards';
import { battleSetup, type FortressRequest } from '../src/run/setup';
import {
  ROSTER_MAX, addUnit, choices, difficulty, enterNode, dropRun, gainRelic, hasRun, hash, here, leaveNode, levelUp, newRun, parkRun, renewLease, resumeRun, run, savedRun, setRun, validRun, type RunState,
  goOn, moreToCome,
} from '../src/run/state';
import type { BattleResult } from '../src/run/types';
import { MONSTERS, MONSTER_KINDS } from '../src/sim/defs';
import { RELICS } from '../src/sim/relics';
import { makeRng } from '../src/sim/rng';
import { joins, LAST_LAND, lost, opened, won } from '../src/run/story';
import { blankSave, parseSave, save, startOver } from '../src/store';

beforeEach(() => void Object.assign(save, blankSave()));

const result = (o: Partial<BattleResult> = {}): BattleResult => ({ won: true, hearts: 5, gold: 400, waves: 1, throws: 5, bestChain: 12, blocks: 60, kills: 7, handFlings: 2, ...o });
const make = (q: FortressRequest) => ({ id: `fake-${q.seed % 20}`, name: 'FAKE', pieces: [], joints: [], foes: [], width: 100, height: 100 });

describe('map', () => {
  const maps = Array.from({ length: 1500 }, (_, i) => makeMap(hash(i, 'm')));
  const each = (f: (n: MapNode, map: MapNode[]) => void) => maps.forEach((m) => m.forEach((n) => f(n, m)));

  it('is always walkable from any start to the boss', () => {
    for (const map of maps) {
      expect(map.filter((n) => n.row === 0).length).toBeGreaterThanOrEqual(3);
      expect(map.filter((n) => n.kind === 'boss')).toHaveLength(1);
      const seen = new Set<number>();
      const walk = (n: MapNode) => { if (seen.has(n.id)) return; seen.add(n.id); n.next.forEach((i) => walk(map[i])); };
      map.filter((n) => n.row === 0).forEach(walk);
      expect(seen.size).toBe(map.length);
    }
    each((n, map) => {
      expect(n.next.length > 0).toBe(n.kind !== 'boss');
      for (const i of n.next) expect(map[i].row).toBe(n.row + 1);
      expect(map[n.id]).toBe(n);
    });
  });
  it('never crosses paths', () => each((a, map) => {
    if (a.row >= REST_ROW) return;
    for (const b of map) if (b.row === a.row && b.col > a.col) for (const i of a.next) for (const j of b.next) expect(map[i].col).toBeLessThanOrEqual(map[j].col);
  }));
  it('puts the right things in the right rows', () => {
    each((n) => {
      if (n.row === 0) expect(n.kind).toBe('battle');
      if (n.row === TREASURE_ROW) expect(n.kind).toBe('treasure');
      if (n.row === REST_ROW) expect(n.kind).toBe('rest');
      if (n.kind === 'elite') expect(n.row).toBeGreaterThanOrEqual(ELITE_FROM);
      expect(n.row).toBeLessThan(ROWS);
    });
    for (const m of maps) for (const k of ['shop', 'elite', 'event'] as const) expect(m.some((n) => n.kind === k), k).toBe(true);
  });
});

describe('monsters', () => {
  it('merge in pairs, in cascades, and stop at level 3', () => {
    const r = newRun({ seed: 1 });
    r.roster = [{ kind: 'slime', level: 1 }, { kind: 'slime', level: 2 }, { kind: 'imp', level: 1 }];
    expect(addUnit(r, { kind: 'slime', level: 1 })).toMatchObject({ merged: true });
    expect(r.roster.map((u) => [u.kind, u.level])).toEqual(expect.arrayContaining([['slime', 3], ['imp', 1]]));
    expect(r.roster).toHaveLength(2);
    expect(r.stats.evolved).toBe(1);
    addUnit(r, { kind: 'slime', level: 3 });
    expect(r.roster).toHaveLength(3);
    expect(levelUp(r, r.roster.findIndex((u) => u.level === 3))).toBe(false);
  });
  it('need a swap when the roster is full', () => {
    const r = newRun({ seed: 1 });
    r.roster = MONSTER_KINDS.slice(0, ROSTER_MAX).map((kind) => ({ kind, level: 1 }));
    const extra = MONSTER_KINDS[ROSTER_MAX];
    expect(takeReward(r, { type: 'monster', unit: { kind: extra, level: 1 } })).toEqual({ ok: false, full: true });
    expect(takeReward(r, { type: 'monster', unit: { kind: extra, level: 1 } }, 2).ok).toBe(true);
    expect(r.roster).toHaveLength(ROSTER_MAX);
    expect(takeReward(r, { type: 'monster', unit: { kind: extra, level: 1 } }).ok).toBe(true); // merges
  });
});

/** Plays a whole run with random choices and checks the state after every step. */
function campaign(seed: number, o: { winRate?: number; loops?: number; mode?: 'normal' | 'daily'; ascension?: number } = {}): RunState {
  const g = makeRng(seed * 31 + 5);
  const r = newRun({ seed, mode: o.mode, date: '2026-01-02', ascension: o.ascension });
  const ok = () => {
    expect(validRun(JSON.parse(JSON.stringify(r)))).toBe(true);
    expect(r.gold).toBeGreaterThanOrEqual(0);
    expect(Number.isInteger(r.gold)).toBe(true);
    expect(r.roster.length).toBeLessThanOrEqual(ROSTER_MAX);
    expect(r.hearts).toBeLessThanOrEqual(r.maxHearts);
    expect(new Set(r.relics).size).toBe(r.relics.length);
  };
  const fight = () => {
    const s = battleSetup(r, (q) => [make(q)]);
    expect(s.roster).toEqual(r.roster);
    expect(battleSetup(r, (q) => [make(q)])).toEqual(s);
    r.seenPlaces.push(s.blueprint.id);
    return applyBattle(r, result({ won: g() < (o.winRate ?? 1), hearts: Math.max(1, r.hearts - (g() < 0.3 ? 1 : 0)), gold: 200 + Math.floor(g() * 500) }));
  };
  for (let guard = 0; guard < 400; guard++) {
    ok();
    if (r.phase === 'lost') return r;
    if (r.phase === 'won') {
      if (r.loop >= (o.loops ?? 0)) return r;
      renewLease(r);
      continue;
    }
    if (r.phase === 'map') {
      const c = choices(r);
      expect(c.length).toBeGreaterThan(0);
      expect(enterNode(r, c[Math.floor(g() * c.length)])).toBe(true);
      continue;
    }
    if (r.phase === 'reward') {
      const stage = r.pending!.stages[0];
      expect(stage.length).toBeGreaterThanOrEqual(1);
      for (const w of stage) expect(blurb(r, w).title.length).toBeGreaterThan(0);
      const w = stage[Math.floor(g() * stage.length)];
      if (g() < 0.9) { const t = takeReward(r, w); if (!t.ok) takeReward(r, w, Math.floor(g() * r.roster.length)); }
      nextStage(r);
      continue;
    }
    const kind = here(r)!.kind;
    if (kind === 'battle' || kind === 'elite' || kind === 'boss') fight();
    else if (kind === 'treasure') openPending(r, null);
    else if (kind === 'event') {
      const e = openEvent(r);
      expect(openEvent(r)).toBe(e);
      const can = e.options.map((x, i) => (!x.can || x.can(r) ? i : -1)).filter((i) => i >= 0);
      expect(can.length, e.id).toBeGreaterThan(0);
      const out = chooseOption(r, can[Math.floor(g() * can.length)])!;
      expect(out.text.length).toBeGreaterThan(0);
      if (out.fight) fight(); else leaveNode(r);
    } else {
      if (kind === 'shop') {
        const s = openShop(r);
        expect(s.relics.every((x) => x.price > 0 && x.price % 5 === 0)).toBe(true);
        rerollShop(r); buyHeal(r); ok();
      }
      leaveNode(r);
    }
  }
  throw new Error('run never ended');
}

describe('runs', () => {
  it('can be played from the first toll house to the throne', () => {
    for (let s = 0; s < 120; s++) {
      const r = campaign(s);
      expect(r.phase).toBe('won');
      expect(r.stats.bosses).toBe(4);
      expect(r.stats.floors).toBe(ROWS * 4);
      expect(r.relics.length).toBeGreaterThan(5);
    }
  });
  it('survive losing, dailies, rent increases and endless loops', () => {
    for (let s = 0; s < 40; s++) {
      expect(['won', 'lost']).toContain(campaign(s, { winRate: 0.8 }).phase);
      campaign(s, { mode: 'daily' });
      campaign(s, { ascension: 8 });
      expect(campaign(s, { loops: 2 }).stats.bosses).toBe(12);
    }
  });
  it('replay the same from the same seed', () => {
    expect(campaign(77)).toEqual(campaign(77));
    expect(newRun({ mode: 'daily', date: '2026-05-05' })).toEqual(newRun({ mode: 'daily', date: '2026-05-05' }));
  });
  it('get steadily harder', () => {
    const r = newRun({ seed: 3 });
    const first = difficulty(r);
    expect(first).toBe(1);
    // Gentle early on, then steeper, to keep up with evolved monsters and stacked relics.
    r.stats.floors = 10;
    const middle = difficulty(r);
    r.stats.floors = 20;
    expect(middle).toBeCloseTo(2.1);
    expect(difficulty(r) - middle).toBeGreaterThan(middle - first);
  });
  it('offer enough rare rewards after bosses', () => {
    for (let s = 0; s < 60; s++) {
      const r = newRun({ seed: s });
      r.path = [r.map.length - 1];
      r.phase = 'node';
      applyBattle(r, result());
      expect(r.pending!.stages[0]).toHaveLength(choiceCount(r));
      expect(blurb(r, r.pending!.stages[0][0]).rarity).toBe('rare');
    }
  });
});

describe('events', () => {
  it('every option of every event works for rich and poor alike', () => {
    expect(EVENTS.length).toBeGreaterThanOrEqual(14);
    for (const e of EVENTS) for (const gold of [0, 1000]) for (const hearts of [1, 5]) for (let s = 0; s < 6; s++) {
      e.options.forEach((opt, i) => {
        const r = newRun({ seed: s });
        Object.assign(r, { gold, hearts, event: e.id, path: [0] });
        if (s % 2) gainRelic(r, 'boots');
        if (opt.can && !opt.can(r)) { expect(chooseOption(r, i)).toBeNull(); return; }
        expect(chooseOption(r, i)!.text).toBeTruthy();
        expect(r.hearts).toBeGreaterThan(0);
        expect(r.gold).toBeGreaterThanOrEqual(0);
      });
      const poor = Object.assign(newRun({ seed: s }), { gold: 0, hearts: 1 });
      expect(e.options.some((o) => !o.can || o.can(poor)), e.id).toBe(true);
    }
  });
});

describe('progress', () => {
  it('sends coins home, unlocks rent increases once, and records dailies', () => {
    const r = campaign(5);
    const end = endRun(r);
    expect(end).toMatchObject({ won: true, best: true, unlockedAscension: 1 });
    expect(end.total).toBeGreaterThan(800);
    expect(save.free.coins).toBe(end.total);
    expect(save.coins).toBe(0);
    const again = endRun(campaign(6));
    expect(again.total).toBeLessThan(end.total);
    expect(again.unlockedAscension).toBeNull();
    const d = campaign(1, { mode: 'daily' });
    endRun(d);
    expect(save.daily['2026-01-02']).toBeGreaterThan(0);
  });
  it('a short first run already affords something at home', () => {
    const r = newRun({ seed: 1 });
    Object.assign(r.stats, { floors: 6, elites: 0, bosses: 0 });
    endRun(r);
    expect(UPGRADES.some((u) => u.costs[0] <= save.free.coins)).toBe(false); // 100 coins: nearly there...
    checkAchievements(r, result());
    expect(buyUpgrade('sofa', save.free)).toBe(true); // ...and the first achievement tips it over
    expect(rank('sofa', save.free)).toBe(1);
  });
  it('awards each achievement only once', () => {
    const r = campaign(9);
    const n = checkAchievements(r, result({ throws: 2, bestChain: 70 })).length;
    expect(n).toBeGreaterThan(4);
    expect(checkAchievements(r, result({ throws: 2, bestChain: 70 }))).toHaveLength(0);
    expect(ACHIEVEMENTS).toHaveLength(20);
  });
  it('starts a rewritten story again for old players, and keeps everything else', () => {
    const { tale, ...old } = { ...blankSave(), coins: undefined, deeds: 40, wins: 2, story: ['legend', 'home'], heard: ['x'] };
    const s = parseSave(JSON.stringify(old));
    expect([s.story, s.heard, s.coins, s.wins, s.tale]).toEqual([[], [], 800, 2, tale]);
    expect(parseSave(JSON.stringify({ ...s, story: ['legend'] })).story).toEqual(['legend']);
  });
  it('shrugs off broken save files', () => {
    for (const bad of [null, '', '{', '[]', '7', 'null', '{"deeds":"lots","settings":{"speed":99,"music":-4},"run":{"v":1},"seen":5,"upgrades":{"sofa":"x","hearth":1}}']) {
      const s = parseSave(bad);
      expect(Number.isFinite(s.coins)).toBe(true);
      expect(s.settings.speed).toBe(1);
      expect(s.settings.music).toBeGreaterThanOrEqual(0);
      expect(Array.isArray(s.seen.monsters)).toBe(true);
      expect(validRun(s.run)).toBe(false);
    }
    const real = campaign(4, { winRate: 0.9 });
    expect(validRun(parseSave(JSON.stringify({ ...blankSave(), run: real })).freeRun)).toBe(true);
    expect(parseSave('{"upgrades":{"sofa":"x","hearth":1}}').upgrades).toEqual({ hearth: 1 });
  });
});

describe('two runs at once', () => {
  beforeEach(() => setRun(null));
  /** What a reload would find. */
  const reload = () => { const s = parseSave(JSON.stringify(save)); parkRun(); Object.assign(save, s); };
  const both = () => {
    setRun(newRun({ seed: 11 }));
    run().gold = 77;
    parkRun();
    setRun(newRun({ mode: 'daily', date: '2026-05-05' }));
    run().gold = 5;
  };

  it('starting a daily leaves the ordinary run alone, even after a reload', () => {
    both();
    reload();
    expect(hasRun()).toBe(false);
    expect(resumeRun('freeRun')).toBe(true);
    expect([run().seed, run().gold, run().mode]).toEqual([11, 77, 'normal']);
    parkRun();
    expect(resumeRun('dailyRun')).toBe(true);
    expect([run().gold, run().mode]).toEqual([5, 'daily']);
  });
  it('ending or abandoning one keeps the other', () => {
    both();
    setRun(null);
    expect(savedRun('dailyRun')).toBeNull();
    expect(savedRun('freeRun')?.gold).toBe(77);
    both();
    parkRun();
    dropRun('freeRun');
    expect(savedRun('freeRun')).toBeNull();
    expect(savedRun('dailyRun')?.gold).toBe(5);
  });
  it('keeps each kind in its own slot through a new lease', () => {
    both();
    renewLease(run());
    parkRun();
    expect(savedRun('dailyRun')?.loop).toBe(1);
    resumeRun('freeRun');
    renewLease(run());
    parkRun();
    expect(savedRun('freeRun')?.mode).toBe('endless');
    expect(savedRun('dailyRun')?.mode).toBe('daily');
  });
  it('moves a daily out of the old shared slot', () => {
    const { dailyRun: _, ...old } = { ...blankSave(), run: newRun({ mode: 'daily', date: '2026-05-05' }) };
    const s = parseSave(JSON.stringify(old));
    expect(s.run).toBeNull();
    expect(validRun(s.dailyRun)).toBe(true);
    const { dailyRun: __, ...plain } = { ...blankSave(), run: newRun({ seed: 3 }) };
    expect(parseSave(JSON.stringify(plain)).freeRun?.seed).toBe(3);
  });
  it('throws away a damaged run without touching the other', () => {
    both();
    parkRun();
    (save as unknown as { dailyRun: unknown }).dailyRun = { v: 1, mode: 'daily' };
    expect(resumeRun('dailyRun')).toBe(false);
    expect(save.dailyRun).toBeNull();
    expect(savedRun('freeRun')?.gold).toBe(77);
  });
});

describe('Free Play', () => {
  beforeEach(() => setRun(null));
  /** Everything about the story that a player would notice changing. */
  const tale = () => JSON.stringify([save.run, save.story, save.heard, save.coins, save.upgrades, save.engine, save.taught]);

  it('never touches the story, whatever happens in it', () => {
    save.story = ['legend', 'q/walked'];
    setRun(newRun({ mode: 'story', seed: 11 }));
    parkRun();
    save.achievements = ACHIEVEMENTS.map((a) => a.id);
    const before = tale();
    for (let s = 0; s < 12; s++) {
      const r = campaign(s, { winRate: s % 2 ? 0.8 : 1 });
      setRun(r);
      checkAchievements(r, result({ throws: 2, bestChain: 70 }));
      endRun(r);
      setRun(null);
    }
    save.free.coins = 99999;
    for (const u of UPGRADES) while (buyUpgrade(u.id, save.free));
    save.free.engine = 'cannon';
    expect(tale()).toBe(before);
    expect(resumeRun('run')).toBe(true);
    expect(run().mode).toBe('story');
    parkRun();
    // Nor does a story that is begun afterwards get any help from it.
    const fresh = () => { save.story = ['q/walked']; const r = newRun({ mode: 'story', seed: 5 }); r.path = [0]; r.phase = 'node'; return battleSetup(r, (q) => [make(q)]); };
    const helped = fresh();
    save.free = blankSave().free;
    expect(helped).toEqual(fresh());
  });
  it('is not lost when the story is started again, nor the other way round', () => {
    setRun(newRun({ seed: 3 }));
    parkRun();
    startOver();
    expect(savedRun('freeRun')?.seed).toBe(3);
    setRun(newRun({ mode: 'story', seed: 11 }));
    parkRun();
    setRun(newRun({ seed: 4 }));
    setRun(null);
    expect(savedRun('run')?.seed).toBe(11);
  });
  it('can find all twelve monsters in the end, and shows how', () => {
    expect(lockedMonsters(save.free)).toHaveLength(3);
    save.free.upgrades = { kennel: 3 };
    expect(lockedMonsters(save.free)).toHaveLength(0);
    const met = new Set<string>();
    for (let s = 0; s < 80; s++) {
      const r = newRun({ seed: s });
      r.path = [0]; r.phase = 'node';
      openShop(r).units.forEach((u) => met.add(u.unit.kind));
    }
    expect(met.size).toBe(MONSTER_KINDS.length);
  });
  it('has its own rooms, and the story only has the ones that do something there', () => {
    expect(roomsOf(homeOf('normal')).map((u) => u.id)).toEqual(expect.arrayContaining(['kennel', 'kitchen']));
    expect(roomsOf(homeOf('story')).some((u) => u.free)).toBe(false);
  });
  it('teaches throwing once, and leaves the story to teach it again', () => {
    const first = (mode: 'normal' | 'story') => { save.story = ['q/walked']; const r = newRun({ mode, seed: 5 }); r.path = [0]; r.phase = 'node'; return battleSetup(r, (q) => [make(q)]).tutorial; };
    expect([first('normal'), first('story')]).toEqual([true, true]);
    save.free.taught = true;
    expect([first('normal'), first('story')]).toEqual([false, true]);
    save.free.taught = false;
    save.taught = true;
    expect([first('normal'), first('story')]).toEqual([false, false]);
  });
  it('picks up a journey from before there was a story', () => {
    const { freeRun: _, free: __, ...old } = { ...blankSave(), tale: 0, run: newRun({ seed: 21 }), coins: undefined, deeds: 12 };
    const s = parseSave(JSON.stringify(old));
    expect([s.run, s.freeRun?.seed, s.coins, s.free.coins]).toEqual([null, 21, 240, 0]);
  });
});

describe('coins', () => {
  beforeEach(() => setRun(null));
  const sofa = () => UPGRADES.find((u) => u.id === 'sofa')!.costs[0];
  it('are the same coins on the road and at home', () => {
    setRun(newRun({ mode: 'story', seed: 11 }));
    run().gold = sofa() + 30;
    parkRun();
    const home = homeOf('story');
    expect(home.coins).toBe(sofa() + 30);
    expect(buyUpgrade('sofa', home)).toBe(true);
    expect(buyUpgrade('sofa', home)).toBe(false);
    expect([savedRun('run')!.gold, save.coins, save.free.coins, save.upgrades.sofa]).toEqual([30, 0, 0, 1]);
  });
  it('are not lost when the story is begun again, and do not grow either', () => {
    setRun(newRun({ mode: 'story', seed: 11 }));
    run().gold = 500;
    parkRun();
    startOver();
    expect(homeOf('story').coins).toBe(500);
    setRun(newRun({ mode: 'story', seed: 12 }));
    expect([run().gold, save.coins, homeOf('story').coins]).toEqual([500, 0, 500]);
  });
  it('are what the old deeds turn into, once', () => {
    const story = newRun({ mode: 'story', seed: 11 });
    story.gold = 70;
    const { coins: _, free: { coins: __, ...free }, ...rest } = { ...blankSave(), run: story };
    const s = parseSave(JSON.stringify({ ...rest, deeds: 5, free: { ...free, deeds: 3 } }));
    expect([s.run!.gold, s.coins, s.free.coins]).toEqual([170, 0, 60]);
    const again = parseSave(JSON.stringify(s));
    expect([again.run!.gold, again.coins, again.free.coins]).toEqual([170, 0, 60]);
  });
  it('turn up down the back of the sofa, and the nursery hurries everybody along', () => {
    const play = (up: Record<string, number>) => {
      save.upgrades = up;
      save.story = ['q/walked'];
      const r = newRun({ mode: 'story', seed: 11 });
      enterNode(r, 0);
      const b = result({ gold: 100 });
      applyBattle(r, b);
      won(r, b);
      return [r.gold, r.roster[0].level];
    };
    expect(play({})).toEqual([100, 1]);
    expect(play({ sofa: 2, nursery: 1 })).toEqual([130, 2]);
  });
});

it('only uses letters the pixel font can draw', () => {
  const known = new Set(drawFont().chars.map((c) => String.fromCharCode(c.code)));
  const all = [
    ...EVENTS.flatMap((e) => [e.title, e.text, ...e.options.flatMap((o) => [o.label, o.hint])]),
    ...UPGRADES.flatMap((u) => [u.name, u.room, ...u.ranks, ...(u.freeRanks ?? [])]), ...ASCENSIONS, ...ACHIEVEMENTS.flatMap((a) => [a.name, a.text]),
    ...RELICS.flatMap((x) => [x.name, x.text]), ...Object.values(MONSTERS).flatMap((m) => [m.name, m.evolved, m.hint, m.evolvedHint, m.ability]),
  ];
  for (const s of all) for (const ch of s) expect(known.has(ch), `"${ch}" in ${s}`).toBe(true);
});

describe('the story', () => {
  const start = () => { save.story = ['q/walked']; return newRun({ mode: 'story', seed: 11 }); };
  const go = (r: RunState, id: number) => { if (r.phase === 'node') leaveNode(r); expect(enterNode(r, id)).toBe(true); };
  const win = (r: RunState) => { const b = result({ gold: 100 }); applyBattle(r, b); return won(r, b); };
  it('begins with only Grudge, and nobody is ever for sale', () => {
    const r = start();
    expect(r.roster).toEqual([{ kind: 'golem', level: 1 }]);
    expect(validRun(JSON.parse(JSON.stringify(r)))).toBe(true);
    const s = battleSetup({ ...r, path: [0], phase: 'node' }, (q) => [make(q)]);
    expect([s.throws, s.story, s.roster.length]).toEqual([5, true, 1]);
    go(r, 0); win(r); go(r, 3);
    expect(openShop(r).units).toEqual([]);
    expect(openShop(r).relics.length).toBeGreaterThanOrEqual(3);
  });
  it('can be walked from the village to the end of the first part, by every road', () => {
    for (const path of [[0, 3, 5, 7, 8, 9], [1, 4, 6, 7, 8, 9], [2, 4, 5, 7, 8, 9]]) {
      const r = start();
      const relics: number[] = [];
      for (const id of path) {
        go(r, id);
        const { kind } = here(r)!;
        if (kind === 'treasure') expect(opened(r)).toHaveLength(1);
        else if (kind === 'shop' || kind === 'rest') leaveNode(r);
        else win(r);
        relics.push(r.relics.length);
        if (id === path[0]) joins(r, 'fizz');
        expect(validRun(JSON.parse(JSON.stringify(r)))).toBe(true);
        expect(r.pending).toBeNull();
      }
      expect(r.phase).toBe('won');
      expect(r.roster.map((u) => [u.kind, u.level])).toEqual([['golem', 2], ['imp', 2]]);
      expect(relics[relics.length - 1]).toBeGreaterThan(0);
    }
  });
  it('goes on through the snow, and down to the sea, and up to the town, with everybody who has come this far', () => {
    for (const path of [[0, 2, 4, 6, 7, 8], [1, 3, 5, 6, 7, 8]]) {
      const r = start();
      const walk = (ids: number[], who: 'fizz' | 'murmur' | 'gloop' | 'flaps') => {
        for (const id of ids) {
          go(r, id);
          const { kind } = here(r)!;
          if (kind === 'treasure') opened(r); else if (kind === 'shop' || kind === 'rest') leaveNode(r); else win(r);
          if (id === ids[0]) joins(r, who);
          expect(validRun(JSON.parse(JSON.stringify(r)))).toBe(true);
        }
      };
      walk([0, 3, 5, 7, 8, 9], 'fizz');
      expect(moreToCome(r)).toBe(true);
      goOn(r);
      expect([r.region, r.phase, r.path, r.map.length]).toEqual([1, 'map', [], 9]);
      expect(choices(r)).toEqual([0, 1]);
      walk(path, 'murmur');
      // Murmur turns up as strong as the others were, and everybody has grown again by the end.
      expect(r.roster.map((u) => [u.kind, u.level])).toEqual([['golem', 3], ['imp', 3], ['ghost', 2]]);
      goOn(r);
      expect([r.region, r.phase, r.path, r.map.length]).toEqual([2, 'map', [], 9]);
      walk(path, 'gloop');
      expect([r.phase, moreToCome(r)]).toEqual(['won', LAST_LAND > 2]);
      expect(r.roster.map((u) => [u.kind, u.level]).sort()).toEqual([['ghost', 3], ['golem', 3], ['imp', 3], ['slime', 2]]);
      goOn(r);
      expect([r.region, r.phase, r.path, r.map.length]).toEqual([3, 'map', [], 9]);
      walk(path, 'flaps');
      expect([r.phase, moreToCome(r)]).toEqual(['won', false]);
      expect(r.roster.map((u) => u.kind).sort()).toEqual(['bat', 'ghost', 'golem', 'imp', 'slime']);
      // And that is all of it: there is nowhere further to be sent.
      goOn(r);
      expect([r.region, r.phase]).toEqual([3, 'won']);
    }
  });
  it('puts you back in front of the same walls when you lose', () => {
    const r = start();
    r.at = { key: '0/0/0', room: 'gate@0/n', by: 'in', home: 'orchard' };
    r.before = { ...r.at };
    go(r, 0);
    const before = battleSetup(r, (q) => [make(q)]);
    r.at = undefined;
    r.hearts = 0;
    lost(r);
    expect([r.phase, r.hearts, r.path.length, r.fell]).toEqual(['map', r.maxHearts, 0, true]);
    expect(r.at).toEqual(r.before);
    go(r, 0);
    expect(battleSetup(r, (q) => [make(q)])).toEqual(before);
  });
  it('keeps old scenes to watch again after starting over', () => {
    save.story = ['legend', 'home', 'q/with-fizz'];
    startOver();
    expect(save.story).toEqual([]);
    expect(save.remembered).toEqual(expect.arrayContaining(['legend', 'home']));
    expect(save.remembered).not.toContain('q/with-fizz');
  });
});
