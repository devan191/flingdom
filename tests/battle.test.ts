import { describe, expect, it } from 'vitest';
import { Vec2 } from 'planck';
import { ARENA_W, FORT_X, PPM, STEP } from '../src/config';
import { makeSiege } from '../src/levels';
import { Battle, crownsFor, type BattleOptions, type SimEvent } from '../src/sim/battle';
import { Builder, type Blueprint } from '../src/sim/blueprint';
import { MONSTER_KINDS, type FoeKind, type Level, type MonsterKind, type Unit } from '../src/sim/defs';
import { RELICS, modsFrom } from '../src/sim/relics';

const unit = (kind: MonsterKind, level: Level = 1): Unit => ({ kind, level });
const far = 1500; // a hero nobody reaches by accident

function plain(f: (b: Builder) => void, foe: FoeKind = 'squire', at = far): Blueprint {
  const b = new Builder();
  b.add('stone', 2000, 0, 32, 16);
  f(b);
  b.foe(foe, at, 0);
  return b.done('t', 'T');
}
/** A small keep: n storeys, three columns wide. */
function keep(b: Builder, x: number, n: number): void {
  for (let i = 0; i < n; i++) {
    for (const c of [0, 64, 128]) b.add(i % 2 ? 'wood' : 'stone', x + c, i * 60, 16, 48);
    b.add('wood', x - 4, i * 60 + 48, 76, 12);
    b.add('wood', x + 72, i * 60 + 48, 76, 12);
  }
}
const battle = (o: Partial<BattleOptions> & { blueprint: Blueprint }) => new Battle({ roster: [unit('slime')], seed: 3, ...o });
function run(b: Battle, seconds: number, each?: () => void): SimEvent[] {
  const out: SimEvent[] = [];
  for (let i = 0; i < seconds / STEP; i++) {
    each?.();
    b.step();
    out.push(...b.drainEvents());
  }
  return out;
}
const count = (ev: SimEvent[], t: SimEvent['t']) => ev.filter((e) => e.t === t).length;
/** Throw so that the monster is over the keep, then use its ability. */
function strike(kind: MonsterKind, level: Level = 1, o: Partial<BattleOptions> = {}) {
  const b = battle({ blueprint: plain((q) => keep(q, 0, 5)), roster: [unit(kind, level), unit('slime')], ...o });
  b.throwMonster(0, -0.32, 0.85);
  const ev = run(b, 0.9, () => { const s = b.tappable; if (s && s.body.getPosition().x * PPM > FORT_X - 60) b.useAbility({ x: FORT_X + 60, y: -100 }); });
  ev.push(...run(b, 9));
  return { b, ev };
}

describe('fortress', () => {
  it('stands still and unharmed until hit, even when woken up', () => {
    const b = battle({ blueprint: plain((q) => keep(q, 0, 7)) });
    const start = [...b.blocks.values()].map((e) => ({ e, p: e.body.getPosition().clone() }));
    for (const e of b.entities()) e.body.setAwake(true);
    const ev = run(b, 8);
    expect(ev.filter((e) => e.t !== 'impact')).toEqual([]);
    for (const { e, p } of start) {
      expect(Math.hypot(e.body.getPosition().x - p.x, e.body.getPosition().y - p.y) * PPM).toBeLessThan(2);
      expect(e.hp).toBe(e.maxHp);
    }
  });
  it('comes down when its base is destroyed', () => {
    const { ev } = strike('golem', 3);
    expect(count(ev, 'break')).toBeGreaterThan(4);
  });
});

describe('monsters', () => {
  it.each(MONSTER_KINDS)('%s does damage at every level and is always cleared away', (kind) => {
    for (const level of [1, 2, 3] as const) {
      const { b, ev } = strike(kind, level);
      expect(count(ev, 'break') + count(ev, 'crack') + count(ev, 'solid'), `${kind} ${level}`).toBeGreaterThan(0);
      expect(b.shots.size + b.tunnels.length + b.vortexes.length, `${kind} ${level}`).toBe(0);
      expect(b.canThrow).toBe(true);
    }
  });
  it('ghosts pass one wall unharmed, evolved ghosts pass three', () => {
    const walls = plain((q) => { for (const x of [0, 80, 160, 240]) q.add('stone', x, 0, 16, 160); });
    for (const [level, passed] of [[1, 1], [3, 3]] as const) {
      const b = battle({ blueprint: walls, roster: [unit('ghost', level)] });
      b.throwMonster(0, -0.16, 1);
      const ev = run(b, 2, () => { if (b.tappable && b.tappable.body.getPosition().x * PPM > FORT_X - 90) b.useAbility({ x: 0, y: 0 }); });
      expect(count(ev, 'solid')).toBe(passed);
    }
  });
  it('fire spreads through timber but not stone', () => {
    const wood = plain((q) => { for (let i = 0; i < 8; i++) q.add('wood', i * 24, 0, 24, 40); });
    const b = battle({ blueprint: wood, roster: [unit('cinder')] });
    b.throwMonster(0, -0.1, 0.6);
    expect(count(run(b, 12), 'break')).toBeGreaterThan(5);
  });
  it('frozen blocks break more easily', () => {
    const make = () => battle({ blueprint: plain((q) => q.add('iron', 0, 0, 48, 48)) });
    const a = make();
    const c = make();
    for (const b of [a, c]) {
      const block = [...b.blocks.values()].find((e) => e.w === 48)!;
      if (b === c) block.frozen = 5;
      b.throwMonster(0, -0.12, 0.2);
      run(b, 2);
    }
    const hp = (b: Battle) => Math.max(0, ...[...b.blocks.values()].filter((e) => e.h === 48).map((e) => e.hp));
    expect(hp(c)).toBeLessThan(hp(a));
  });
});

describe('the Demon Hand', () => {
  const setup = (mat: 'stone' | 'keg' = 'stone') => battle({
    blueprint: plain((q) => { q.add(mat, 0, 0, 20, 20); q.add('wood', 200, 0, 12, 80); }), mods: modsFrom(['candle', 'candle']),
  });
  it('lifts a block, flings it and wrecks what it hits', () => {
    const b = setup();
    const ev: SimEvent[] = [];
    const y = -10;
    expect(b.grab({ x: FORT_X + 10, y })).toBe(true);
    for (let i = 0; i < 30; i++) { b.moveHand({ x: FORT_X + 10, y: y - i * 2 }); ev.push(...run(b, STEP)); }
    expect(b.held?.body.getPosition().y).toBeLessThan(-1.5);
    for (let i = 0; i < 9; i++) { b.moveHand({ x: FORT_X + 10 + i * 26, y: -70 }); ev.push(...run(b, STEP)); }
    b.release();
    ev.push(...run(b, 3));
    expect(b.handFlings).toBe(1);
    expect(count(ev, 'break')).toBeGreaterThan(0);
  });
  it('needs dread, drains it and lets go when it runs out', () => {
    const b = setup();
    b.dread = 5;
    expect(b.grab({ x: FORT_X + 10, y: -10 })).toBe(false);
    b.dread = 30;
    expect(b.grab({ x: FORT_X + 10, y: -10 })).toBe(true);
    run(b, 3);
    expect(b.held).toBeNull();
    expect(b.dread).toBe(0);
  });
  it('never lets a boss out of the picture, or finishes him with one throw', () => {
    for (let seed = 1; seed < 4; seed++) {
      const [gate, blueprint, ...further] = makeSiege({ region: 0, kind: 'boss', depth: 5, difficulty: 1.3, seed });
      expect(gate.special).toBeUndefined();
      expect(further).toHaveLength(1);
      const b = new Battle({ blueprint, further, roster: [{ kind: 'golem', level: 1 }], throws: 5, stout: 3, seed });
      const boss = b.boss!;
      boss.body.setPosition(new Vec2(1100 / 16, -200 / 16));
      for (let i = 0; i < 90; i++) { boss.body.setLinearVelocity(new Vec2(40, 0)); b.step(); expect(boss.body.getPosition().x * 16).toBeLessThan(ARENA_W); }
      expect(b.boss).toBe(boss);
      const hurt = (b as unknown as { damage(e: unknown, n: number, crit: boolean): void }).damage.bind(b);
      const was = boss.hp;
      hurt(boss, 1e6, false);
      expect(was - boss.hp).toBeLessThanOrEqual(boss.maxHp * 0.2 + 0.01);
      expect(b.boss).toBe(boss);
      // Half of him is not the end of him.
      boss.hp = boss.maxHp / 2 + 1;
      (b as unknown as { bled: number }).bled = 0;
      hurt(boss, 50, false);
      expect(b.outcome).toBe('playing');
      for (let i = 0; i < 60 * 5 && b.stage === 0; i++) b.step();
      expect(b.boss!.hp).toBe(b.boss!.maxHp / 2);
    }
  });
  it('can throw heroes about, but not bosses', () => {
    const b = battle({ blueprint: plain(() => {}, 'squire', 100), mods: modsFrom(['candle', 'candle']) });
    expect(b.grab({ x: FORT_X + 100, y: -9 })).toBe(true);
    const c = battle({ blueprint: plain(() => {}, 'reginald', 100), mods: modsFrom(['candle']) });
    expect(c.grab({ x: FORT_X + 100, y: -9 })).toBe(false);
  });
});

describe('heroes fight back', () => {
  const miss = (foe: FoeKind, f: (q: Builder) => void = () => {}, throws = 1) => {
    const b = battle({ blueprint: plain(f, foe, 300), roster: Array.from({ length: 6 }, () => unit('slime')), mods: modsFrom(['candle', 'candle']) });
    const ev: SimEvent[] = [];
    for (let i = 0; i < throws; i++) {
      for (let k = 0; k < 600 && !b.canThrow; k++) ev.push(...run(b, STEP));
      b.throwMonster(0, -1.45, 0);
      ev.push(...run(b, 5));
    }
    return { b, ev };
  };
  it('priests shield and a shield absorbs one hit', () => {
    const { b, ev } = miss('priest');
    expect(count(ev, 'shield')).toBe(1);
    expect([...b.foes.values()][0].shield).toBe(true);
  });
  it('engineers repair damage', () => {
    const b = miss('engineer', (q) => q.add('stone', 240, 0, 32, 32));
    const block = [...b.b.blocks.values()].find((e) => e.h === 32)!;
    block.hp = 1;
    b.b.throwMonster(0, -1.45, 0);
    run(b.b, 6);
    expect(block.hp).toBe(block.maxHp);
  });
  it('bombardiers cost a heart unless the ball is caught', () => {
    const hit = miss('bombardier', undefined, 3);
    hit.ev.push(...run(hit.b, 5));
    expect(count(hit.ev, 'cannon')).toBeGreaterThan(0);
    expect(hit.b.hearts).toBe(4);

    const caught = miss('bombardier', undefined, 1);
    for (let i = 0; i < 60 * 20 && !caught.b.balls.size; i++) {
      if (caught.b.canThrow) caught.b.throwMonster(0, -1.45, 0);
      caught.b.step();
    }
    run(caught.b, 1);
    const q = [...caught.b.balls.values()][0].body.getPosition();
    expect(caught.b.grab({ x: q.x * PPM, y: q.y * PPM })).toBe(true);
    for (let i = 0; i < 20; i++) { caught.b.moveHand({ x: q.x * PPM + i * 20, y: q.y * PPM + i * 5 }); caught.b.step(); }
    caught.b.release();
    expect(count(run(caught.b, 6), 'explode')).toBe(1);
    expect(caught.b.hearts).toBe(5);
  });
  it('mages blink away once per throw', () => {
    const bp = plain((q) => { q.add('stone', 300, 0, 60, 20); q.foe('squire', 330, 20); }, 'mage', 60);
    const b = battle({ blueprint: bp });
    [...b.foes.values()].find((f) => f.kind === 'squire')!.body.setTransform({ x: 200, y: -2 }, 0);
    b.throwMonster(0, -0.02, 0.9);
    expect(count(run(b, 2), 'blink')).toBe(1);
  });
});

describe('the end of a throw', () => {
  it.each(MONSTER_KINDS)('is announced once for %s, even when it hits nothing', (kind) => {
    const b = battle({ blueprint: plain((q) => { q.add('stone', 300, 0, 60, 40); q.foe('squire', 330, 40); }), roster: [unit(kind, 3), unit('imp', 3)], engine: 'catapult' });
    b.throwMonster(0, -1.45, 0.3);
    const ev = run(b, 14);
    expect(count(ev, 'settled')).toBe(1);
  });
});

describe('things that hang', () => {
  const hit = (look: string, mat: 'bronze' | 'glass' | 'iron') => {
    const b = battle({ blueprint: plain((q) => { q.add(mat, 60, 0, 22, 22, { look }); q.add('hay', 90, 0, 30, 20); q.foe('priest', 150, 0); }), roster: [unit('imp', 3)], engine: 'ballista' });
    b.throwMonster(0, -0.12, 0.8);
    return { b, ev: run(b, 4, () => { const s = b.tappable; if (s && s.body.getPosition().x * PPM > FORT_X + 30) b.useAbility({ x: 0, y: 0 }); }) };
  };
  it('a struck bell dazes the heroes around it', () => {
    const { ev } = hit('bell', 'bronze');
    expect(count(ev, 'dong')).toBeGreaterThan(0);
  });
  it('a broken lantern starts a fire', () => {
    const { ev } = hit('lantern', 'glass');
    expect(count(ev, 'spill')).toBe(1);
  });
  it('a broken cage frees the bird, once', () => {
    const { ev } = hit('cage', 'iron');
    expect(count(ev, 'free')).toBe(1);
  });
});

describe('waves and outcomes', () => {
  it('a failed wave costs a heart and refills the roster, until none are left', () => {
    const b = battle({ blueprint: plain(() => {}), hearts: 2 });
    b.throwMonster(0, -1.45, 0);
    const ev = run(b, 14);
    expect(count(ev, 'wave')).toBe(1);
    expect([b.hearts, b.ammo.length, b.wave]).toEqual([1, 1, 2]);
    b.throwMonster(0, -1.45, 0);
    expect(count(run(b, 14), 'lost')).toBe(1);
  });
  it('is won when the last hero falls', () => {
    const b = battle({ blueprint: plain(() => {}, 'squire', 60), roster: [unit('imp')] });
    b.throwMonster(0, -0.1, 0.72);
    const ev = run(b, 5, () => { const s = b.tappable; if (s && s.body.getPosition().x * PPM > FORT_X + 40) b.useAbility({ x: 0, y: 0 }); });
    expect(count(ev, 'won')).toBe(1);
    expect(b.outcome).toBe('won');
  });
  it('moves on to the next stronghold when one is cleared, at no cost', () => {
    const near = () => plain(() => {}, 'squire', 60);
    const b = battle({ blueprint: near(), further: [near(), near()], roster: [unit('imp'), unit('slime')], hearts: 3 });
    expect([b.stage, b.stages]).toEqual([0, 3]);
    const old = new Set([...b.entities()].map((e) => e.id));
    const clear = () => {
      b.throwMonster(0, -0.1, 0.72);
      return run(b, 6, () => { const s = b.tappable; if (s && s.body.getPosition().x * PPM > FORT_X + 40) b.useAbility({ x: 0, y: 0 }); });
    };
    const first = clear();
    expect([count(first, 'cleared'), count(first, 'advance'), count(first, 'won')]).toEqual([1, 1, 0]);
    expect([b.stage, b.outcome, b.foes.size, b.ammo.length, b.hearts, b.wave]).toEqual([1, 'playing', 1, 2, 3, 1]);
    expect([...b.entities()].some((e) => old.has(e.id))).toBe(false);
    clear();
    const last = clear();
    expect([count(last, 'cleared'), count(last, 'won')]).toEqual([0, 1]);
    expect([b.stage, b.outcome, b.kills]).toEqual([2, 'won', 3]);
  });
  it('allows no throwing or grabbing while moving on', () => {
    const near = () => plain(() => {}, 'squire', 60);
    const b = battle({ blueprint: near(), further: [near()], roster: [unit('imp'), unit('slime')], mods: modsFrom(['candle', 'candle']) });
    b.throwMonster(0, -0.1, 0.72);
    for (let i = 0; i < 5 / STEP && b.advanceIn === null; i++) {
      const s = b.tappable;
      if (s && s.body.getPosition().x * PPM > FORT_X + 40) b.useAbility({ x: 0, y: 0 });
      b.step();
    }
    expect(b.advanceIn).not.toBeNull();
    const block = [...b.blocks.values()][0].body.getPosition();
    expect(b.canThrow).toBe(false);
    expect(b.grab({ x: block.x * PPM, y: block.y * PPM })).toBe(false);
  });
  it('a throw flies the way that it was aimed, even in a hurry', () => {
    const b = battle({ blueprint: { ...plain(() => {}, 'archmage', 600), special: 'gravity' }, throws: 5, roster: [unit('slime'), unit('golem')] });
    b.throwMonster(0, -1.45, 0);
    for (let i = 0; i < 600 && !b.canThrow; i++) run(b, STEP);
    (b as unknown as { heroTurnDue: boolean }).heroTurnDue = true;
    const aimed = b.gravityFactor;
    expect(b.throwMonster(1, -0.5, 0.5)).toBe(true);
    expect(b.gravityFactor).not.toBe(aimed);
    expect([...b.shots.values()].find((s) => s.kind === 'golem')!.body.getGravityScale()).toBe(aimed);
  });
  it('wards protect a boss', () => {
    const b = battle({ blueprint: plain((q) => q.add('ward', 0, 0, 16, 24), 'archmage', 60), roster: [unit('imp', 3)] });
    b.throwMonster(0, -0.1, 0.72);
    const boss = b.boss!;
    run(b, 1, () => { const s = b.tappable; if (s && s.body.getPosition().x * PPM > FORT_X + 40) b.useAbility({ x: 0, y: 0 }); });
    expect(b.wards).toBe(0);
    expect(boss.hp).toBe(boss.maxHp);
  });
  it('replays identically from the same inputs', () => {
    const play = () => { const { b } = strike('imp', 3); return [b.gold, b.dread, ...[...b.blocks.values()].map((k) => k.body.getPosition().x)]; };
    expect(play()).toEqual(play());
  });
  it('grades wins', () => {
    expect([crownsFor(1, 3), crownsFor(1, 0), crownsFor(2, 4)]).toEqual([3, 2, 1]);
  });
});

describe('relics', () => {
  it('every relic survives a battle on its own', () => {
    for (const r of RELICS) {
      const { b } = strike('imp', 2, { mods: modsFrom([r.id]) });
      expect(Number.isFinite(b.gold + b.dread), r.id).toBe(true);
    }
  });
  it('everything at once is chaos, not a crash', () => {
    const ids = RELICS.map((r) => r.id);
    for (const kind of MONSTER_KINDS) {
      const { b } = strike(kind, 3, { mods: modsFrom([...ids, ...ids]), engine: 'cannon' });
      expect(Number.isFinite(b.gold), kind).toBe(true);
      expect(b.blocks.size).toBeLessThan(400);
    }
  });
});

describe('shared throws', () => {
  const start = (roster: Unit[], throws = 5) => battle({ blueprint: plain((q) => keep(q, 0, 3)), roster, throws });
  it('lets one friend go again, once he has come back', () => {
    const b = start([unit('golem')]);
    expect([b.throwsLeft, b.throwsMax]).toEqual([5, 5]);
    expect(b.throwMonster(0, -0.3, 0.8)).toBe(true);
    expect(b.throwsLeft).toBe(4);
    expect(b.away('golem')).toBe(true);
    expect(b.throwMonster(0, -0.3, 0.8)).toBe(false);
    run(b, 14);
    expect(b.away('golem')).toBe(false);
    expect(b.throwMonster(0, -0.3, 0.8)).toBe(true);
    expect(b.throwsLeft).toBe(3);
  });
  it('costs a heart when they are all gone, and gives five more', () => {
    const b = start([unit('golem'), unit('imp')], 2);
    const hearts = b.hearts;
    // Straight up the hill behind them, so that nobody is hurt and nothing comes down.
    for (let n = 0; n < 2; n++) { expect(b.throwMonster(n, -1.5, 0.2)).toBe(true); run(b, 12); }
    run(b, 6);
    expect(b.hearts).toBe(hearts - 1);
    expect(b.throwsLeft).toBe(2);
  });
});
