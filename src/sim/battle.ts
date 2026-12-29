import {
  Box, Circle, MouseJoint, RevoluteJoint, RopeJoint, Vec2, WeldJoint, World,
  type Body, type Contact, type ContactImpulse,
} from 'planck';
import { ARENA_W, FORT_X, GRAVITY, GROUND_Y, MAX_SPEED, MIN_SPEED, PIVOT, PPM, RELEASE, STEP } from '../config';
import type { Blueprint, Piece } from './blueprint';
import {
  CHAIN_WINDOW, ENGINES, FOES, HAND, IMP_BLAST, IMP_FUSE, KEG_BLAST, LEVEL_POWER, MATERIALS, MONSTERS, WRECK,
  type Blast, type EngineKind, type FoeKind, type Level, type Material, type MonsterKind, type Unit,
} from './defs';
import type { Ball, Block, Entity, Foe, Outcome, Shot, SimEvent, Tunnel, Vortex } from './entities';
import { baseMods, type Mods } from './relics';
import { makeRng } from './rng';
import { hulls, type ShapeKind } from './shapes';

export type * from './entities';

export interface BattleOptions {
  blueprint: Blueprint;
  /** More strongholds standing behind the first, attacked one after another. */
  further?: Blueprint[];
  roster: Unit[];
  /** Throws in a wave, shared out however you like between the roster. Without it, everybody goes once. */
  throws?: number;
  /** How much more a boss can take than usual. With throws to spare, he needs it. */
  stout?: number;
  mods?: Mods;
  engine?: EngineKind;
  hearts?: number; maxHearts?: number;
  difficulty?: number;
  seed?: number;
}
interface At { x: number; y: number }

const m = (pixels: number) => pixels / PPM;
const BLOCK_FLOOR = 7;
const FOE_FLOOR = 5;
/** The most that one throw can take off a boss, as a share of all he has. */
const BLEED = 0.2;
/** Seconds that a walking fortress walks for, each time it is its turn. */
const STRIDE = 1.7;
/** Collision groups, for the edges of the picture and the people who mind them. */
/** Bosses and wards, which have to stay in the picture; the edges of it; and everybody else, who may run off to the right. */
const [KEPT, WALL, FOLK] = [2, 4, 8];
/** Nobody gets closer to you than this. Any nearer, and there would be no way to throw anything at them. */
const NEAR = FORT_X - 70;
/** A walking castle comes a good deal closer, so there is less room, but never less than somebody lying down. */
const NEAR_WALKER = PIVOT.x + 85;
const WALKER_STOPS = NEAR_WALKER + 66;

export class Battle {
  readonly world: World;
  readonly blocks = new Map<number, Block>();
  readonly foes = new Map<number, Foe>();
  readonly shots = new Map<number, Shot>();
  readonly balls = new Map<number, Ball>();
  readonly mods: Mods;
  readonly engine: EngineKind;
  blueprint: Blueprint;
  width = 0;
  /** World x of the current stronghold's left edge. */
  left = FORT_X;
  /** Which stronghold we are at, counting from 0. */
  stage = 0;
  readonly stages: number;
  /** Seconds until the next stronghold comes into view, or null. */
  advanceIn: number | null = null;
  /** Monsters still to throw this wave. With shared throws that is everybody, for as long as there are throws left. */
  ammo: Unit[];
  readonly roster: Unit[];
  readonly shared: number;
  private spare = 0;
  private readonly stout: number;
  /** What a boss has left when he gets up again, and what this throw has cost him so far. */
  private left_: number | null = null;
  private bled = 0;
  /** How much more a boss's own walls can take. */
  private sturdy = 1;
  vortexes: Vortex[] = [];
  tunnels: Tunnel[] = [];

  hearts: number;
  readonly maxHearts: number;
  dread: number;
  gold = 0;
  chain = 0;
  bestChain = 0;
  wave = 1;
  throwsUsed = 0;
  broken = 0;
  kills = 0;
  handFlings = 0;
  outcome: Outcome = 'playing';
  time = 0;
  /** Gravity multiplier for the next throw (the Appraiser meddles with it). */
  gravityFactor = 1;
  /** The same, for the throw that is in the air now. */
  private pull = 1;
  /** Seconds until the next wave starts by itself, or null. */
  waveTimer: number | null = null;
  held: Entity | null = null;

  private readonly difficulty: number;
  private readonly rng: () => number;
  private readonly ground: Body;
  /** The line in front of the launcher. */
  private readonly fence: Body;
  private near = NEAR;
  private readonly queue: Blueprint[];
  private spots: At[] = [];
  private chassis: Block | null = null;
  private march = 0;
  private retreat = false;
  private lift = 0;
  private handJoint: MouseJoint | null = null;
  private handAt: Vec2 = new Vec2(0, 0);
  private events: SimEvent[] = [];
  private nextId = 1;
  private lastBreak = -99;
  private wardFell = -99;
  private turns = 0;
  private lastBolt = 0;
  private lastDong = -99;
  private goldForHeal = 0;
  private saves: number;
  private heroTurnDue = false;
  private resolving = 0;
  private armed = false;
  private tick = 0;
  private pendingEchoes: { unit: Unit; angle: number; speed: number; boost: number; delay: number; mini: boolean }[] = [];

  constructor(o: BattleOptions) {
    this.blueprint = o.blueprint;
    this.mods = o.mods ?? baseMods();
    this.engine = o.engine ?? 'catapult';
    this.difficulty = o.difficulty ?? 1;
    this.rng = makeRng(o.seed ?? 1);
    this.roster = o.roster.map((u) => ({ ...u }));
    this.shared = this.spare = o.throws ?? 0;
    this.stout = o.stout ?? 1;
    this.ammo = o.roster.map((u) => ({ ...u }));
    this.hearts = o.hearts ?? 5;
    this.maxHearts = o.maxHearts ?? Math.max(5, this.hearts);
    this.dread = Math.min(this.mods.dreadMax, this.mods.dreadStart);
    this.saves = this.mods.secondWind;
    this.queue = [...(o.further ?? [])];
    this.stages = 1 + this.queue.length;

    this.world = new World({ gravity: new Vec2(0, GRAVITY), allowSleep: true });
    this.ground = this.world.createBody({ type: 'static', position: new Vec2(m(1000), m(GROUND_Y + 100)) });
    this.ground.createFixture({ shape: new Box(m(4000), m(100)), friction: 0.9, restitution: 0.05 });

    // Whoever has to be beaten can never be somewhere you cannot see, or cannot hit.
    const wall = (x: number, stops: number) => {
      const b = this.world.createBody({ type: 'static', position: new Vec2(m(x), 0) });
      b.createFixture({ shape: new Box(m(24), m(3000)), friction: 0, filterCategoryBits: WALL, filterMaskBits: stops });
      return b;
    };
    this.fence = wall(this.near - 24, KEPT | FOLK);
    wall(ARENA_W + 20, KEPT);

    this.world.on('pre-solve', (c) => this.preSolve(c));
    this.world.on('begin-contact', (c) => this.beginContact(c));
    this.world.on('post-solve', (c, i) => this.postSolve(c, i));
    this.raise(o.blueprint);
  }

  /** Builds a stronghold and lets it settle before the player ever sees it. */
  private raise(plan: Blueprint): void {
    this.armed = false;
    this.blueprint = plan;
    this.left = FORT_X + (plan.offset ?? 0);
    this.width = this.left + plan.width;
    this.spots = [];
    this.chassis = null;
    this.lift = this.march = 0;
    this.retreat = false;
    this.near = plan.special === 'walker' ? NEAR_WALKER : NEAR;
    this.fence.setPosition(new Vec2(m(this.near - 24), 0));
    this.gravityFactor = 1;
    this.sturdy = this.stout > 1 && plan.foes.some((f) => FOES[f.kind].boss) ? Math.min(3.2, this.stout * 1.35) : 1;
    const built = plan.pieces.map((p) => this.place(p));
    for (const j of plan.joints) {
      const a = j.a === 'world' ? this.ground : built[j.a].body;
      const b = built[j.b].body;
      const pa = new Vec2(m(this.left + j.ax), m(-j.ay));
      const pb = new Vec2(m(this.left + j.bx), m(-j.by));
      if (j.kind === 'weld') this.world.createJoint(new WeldJoint({}, a, b, pa));
      else if (j.kind === 'hinge') this.world.createJoint(new RevoluteJoint({}, a, b, pa));
      else {
        this.world.createJoint(new RopeJoint({
          maxLength: Vec2.distance(pa, pb) + 0.02, localAnchorA: a.getLocalPoint(pa), localAnchorB: b.getLocalPoint(pb),
          bodyA: a, bodyB: b, collideConnected: true,
        }));
      }
    }
    for (const f of plan.foes) {
      const at = { x: this.left + f.x, y: -f.y - FOES[f.kind].h / 2 };
      this.spots.push(at);
      this.addFoe(f.kind, at.x, at.y);
    }

    // Learn each block's usual load along the way.
    for (let i = 0; i < 75; i++) {
      if (i === 1) this.measureLift();
      this.applyLift();
      this.world.step(STEP, 8, 4);
      for (const e of this.solids()) this.learnLoad(e, 0.3);
    }
    const floats = plan.special === 'airship';
    for (const e of this.entities()) {
      this.remember(e);
      if (e.type === 'block') this.settleIn(e);
      if (!floats) e.body.setAwake(false);
    }
    this.events.length = 0;
    this.armed = true;
  }

  // --- queries ------------------------------------------------------------

  *entities(): IterableIterator<Entity> {
    yield* this.blocks.values();
    yield* this.foes.values();
    yield* this.shots.values();
    yield* this.balls.values();
  }
  private *solids(): IterableIterator<Block | Foe> {
    yield* this.blocks.values();
    yield* this.foes.values();
  }
  drainEvents(): SimEvent[] {
    const out = this.events;
    this.events = [];
    return out;
  }
  get wards(): number {
    let n = 0;
    for (const b of this.blocks.values()) if (b.mat === 'ward') n++;
    return n;
  }
  get boss(): Foe | undefined {
    for (const f of this.foes.values()) if (FOES[f.kind].boss) return f;
    return undefined;
  }
  /** Shots whose ability a click would trigger right now. */
  get tappable(): Shot | undefined {
    for (const s of this.shots.values()) if (this.canUse(s)) return s;
    return undefined;
  }
  private canUse(s: Shot): boolean {
    return s.uses > 0 && !s.mini && !s.phasing && (s.sinceImpact < 0 || s.kind === 'imp');
  }
  get canThrow(): boolean {
    if (this.outcome !== 'playing' || this.advanceIn !== null || this.ammo.length === 0 || this.pendingEchoes.length > 0) return false;
    for (const s of this.shots.values()) {
      if (s.phasing || (s.kind === 'imp' && s.uses > 0) || (!s.mini && s.sinceImpact < 0.6)) return false;
    }
    return true;
  }

  // --- throwing -----------------------------------------------------------

  get throwsLeft(): number { return this.shared ? this.spare : this.ammo.length; }
  get throwsMax(): number { return this.shared || this.roster.length; }
  /** Still out there somewhere. Nobody can be thrown again before they are back. */
  away(kind: MonsterKind): boolean {
    if (!this.shared) return false;
    if (this.tunnels.length && kind === 'mole') return true;
    for (const s of this.shots.values()) if (s.kind === kind && !s.mini) return true;
    return false;
  }
  private refill(): void {
    this.ammo = this.roster.map((u) => ({ ...u }));
    this.spare = this.shared;
  }

  /** angle in radians with 0 = right and negative = up; power 0..1 */
  throwMonster(slot: number, angle: number, power: number): boolean {
    if (!this.canThrow || slot < 0 || slot >= this.ammo.length || this.away(this.ammo[slot].kind)) return false;
    // What you aimed with is what you get, even if he changes it as you let go.
    this.pull = this.gravityFactor;
    // Throwing in a hurry does not let you skip the heroes' answer to the last one.
    if (this.heroTurnDue) this.heroTurn();
    const first = this.throwsLeft === this.throwsMax;
    const [unit] = this.shared ? [this.ammo[slot]] : this.ammo.splice(slot, 1);
    if (this.shared && --this.spare === 0) this.ammo = [];
    const last = this.throwsLeft === 0;
    const engine = ENGINES[this.engine];
    const boost = engine.power * (first ? this.mods.firstThrow : 1) * (last ? this.mods.lastThrow : 1);
    const speed = launchSpeed(power, this.mods.launch * engine.speed);
    this.throwsUsed++;
    this.bled = 0;
    this.chain = 0;
    this.heroTurnDue = true;
    this.resolving = 0;
    for (const f of this.foes.values()) if (f.kind === 'archer' || f.kind === 'mage' || f.kind === 'jester') f.charge = 1;
    this.fire(unit, angle, speed, boost, false);
    for (let i = 0; i < engine.copies; i++) {
      this.pendingEchoes.push({ unit, angle: angle + (i ? 0.07 : -0.07), speed: speed * 0.97, boost, delay: 0.05 * (i + 1), mini: true });
    }
    if (this.rng() < this.mods.echo) this.pendingEchoes.push({ unit, angle: angle - 0.05, speed: speed * 0.98, boost, delay: 0.22, mini: false });
    return true;
  }
  private fire(unit: Unit, angle: number, speed: number, boost: number, echo: boolean, mini = false): void {
    const def = MONSTERS[unit.kind];
    const radius = mini ? def.radius * 0.65 : def.radius + unit.level - 1;
    const s = this.addShot(unit.kind, unit.level, RELEASE.x, RELEASE.y, Math.cos(angle) * speed, Math.sin(angle) * speed, radius, mini, boost);
    s.body.setGravityScale(this.pull);
    this.emit({ t: 'launch', kind: unit.kind, echo, x: RELEASE.x, y: RELEASE.y });
  }

  /** target: where the pointer is, in world pixels. */
  useAbility(target: At): boolean {
    let used = false;
    for (const s of [...this.shots.values()]) {
      if (this.canUse(s)) {
        this.trigger(s, target);
        used = true;
      }
    }
    return used;
  }

  private trigger(s: Shot, target: At | null): void {
    s.uses--;
    const at = pos(s.body);
    const v = s.body.getLinearVelocity().clone();
    const speed = Math.hypot(v.x, v.y);
    const dir = Math.atan2(v.y, v.x);
    const lv = s.level;
    const strength = LEVEL_POWER[lv] * s.boost;
    const area = (r: number) => r * (1 + (lv - 1) * 0.2);
    const tell = (r: number) => this.emit({ t: 'ability', kind: s.kind, level: lv, r, ...at });

    switch (s.kind) {
      case 'slime':
      case 'bones': {
        const bones = s.kind === 'bones';
        const n = (bones ? [8, 11, 16] : [3, 4, 7])[lv - 1] + this.mods.splits;
        const spread = bones ? 1.5 : 0.5 + n * 0.05;
        tell(30);
        for (let i = 0; i < n; i++) {
          const turn = (i / (n - 1) - 0.5) * spread;
          const child = this.addShot(s.kind, lv, at.x + Math.cos(dir + turn) * 6, at.y + Math.sin(dir + turn * 2) * 8,
            Math.cos(dir + turn) * Math.max(speed, 20) * 1.05, Math.sin(dir + turn) * Math.max(speed, 20) * 1.05, bones ? 5 : 7.5, true, s.boost);
          child.body.setGravityScale(s.body.getGravityScale());
        }
        this.remove(s);
        break;
      }
      case 'imp': {
        this.remove(s);
        this.explode(at.x, at.y, IMP_BLAST, (1 + (lv - 1) * 0.15), strength);
        if (lv === 3) {
          for (let i = 0; i < 4; i++) {
            const c = this.addShot('imp', 2, at.x, at.y - 6, (i - 1.5) * 7, -13 - this.rng() * 5, 6, true, s.boost * 0.5);
            c.fuse = 0.7 + i * 0.12;
          }
        }
        break;
      }
      case 'ghost':
        s.phasing = true;
        s.walls = lv;
        s.phaseTime = 0;
        s.body.setGravityScale(0);
        s.body.setLinearVelocity(new Vec2(Math.cos(dir) * 34, Math.sin(dir) * 34));
        tell(26);
        break;
      case 'golem':
        s.slamming = true;
        s.boost *= 1.4;
        s.body.setLinearVelocity(new Vec2(v.x * 0.12, 54));
        tell(26);
        break;
      case 'bat': {
        const to = target ?? { x: at.x + 200, y: at.y + 60 };
        const a = Math.atan2(to.y - at.y, to.x - at.x);
        const fast = 42 + (lv - s.uses) * 5;
        s.body.setGravityScale(0.15);
        s.boost *= 1.2;
        s.body.setLinearVelocity(new Vec2(Math.cos(a) * fast, Math.sin(a) * fast));
        tell(22);
        break;
      }
      case 'cinder':
        tell(area(72));
        this.ignite(at, area(72), strength);
        if (lv === 3) s.raining = true;
        break;
      case 'frost':
        tell(area(88) * this.mods.freezeArea);
        this.freeze(at, area(88) * this.mods.freezeArea);
        break;
      case 'zapp':
        tell(24);
        this.zap(at, [4, 6, 9][lv - 1] + this.mods.zapJumps, 46 * strength);
        break;
      case 'gulp':
        tell(area(130));
        this.vortexes.push({ x: at.x, y: at.y, r: area(130), time: 1.7, pull: 48 * LEVEL_POWER[lv] ** 0.5, boom: lv === 3 ? 1.3 * s.boost : 0 });
        this.remove(s);
        break;
      case 'mole':
        tell(20);
        s.slamming = true;
        s.body.setLinearVelocity(new Vec2(Math.max(4, v.x * 0.3), 44));
        s.uses = 0;
        s.fuse = 1; // still allowed to dig
        break;
      case 'mimic':
        tell(area(52));
        this.chomp(at, lv === 3 ? 96 : area(52), lv === 3 ? 3 : 2, 60 * strength);
        break;
    }
  }

  // --- the Demon Hand -----------------------------------------------------

  /** The thing the hand would close around at this point. */
  grabbableAt(p: At): Entity | null {
    const point = new Vec2(m(p.x), m(p.y));
    let best: Entity | null = null;
    let near = 30;
    for (const e of this.entities()) {
      if (e.type === 'shot' || (e.type === 'block' && e.mat === 'chassis') || (e.type === 'foe' && FOES[e.kind].boss)) continue;
      const q = pos(e.body);
      if (Math.abs(q.x - p.x) > 90 || Math.abs(q.y - p.y) > 90) continue;
      const inside = !!e.body.getFixtureList()?.testPoint(point);
      const d = inside ? (e.type === 'block' ? 6 : 0) : Math.hypot(q.x - p.x, q.y - p.y) * (e.type === 'ball' ? 0.45 : 1);
      if (d < near) {
        near = d;
        best = e;
      }
    }
    return best;
  }
  get grabCost(): number {
    return HAND.grab * this.mods.handCost;
  }
  grab(p: At): boolean {
    if (this.held || this.outcome !== 'playing' || this.advanceIn !== null || this.dread < this.grabCost) return false;
    const e = this.grabbableAt(p);
    if (!e) return false;
    this.dread -= this.grabCost;
    this.held = e;
    this.handFlings++;
    this.handAt = new Vec2(m(p.x), m(p.y));
    e.flung = 3;
    if (e.type === 'ball') {
      e.returned = true;
      e.body.getFixtureList()?.setFilterData({ groupIndex: 0, categoryBits: 1, maskBits: 0xffff });
    }
    e.body.setAwake(true);
    const mass = e.body.getMass();
    this.handJoint = new MouseJoint({
      maxForce: Math.max(HAND.force, mass * 55) * this.mods.handForce, frequencyHz: 5, dampingRatio: 0.85,
    }, this.ground, e.body, e.body.getPosition().clone());
    this.world.createJoint(this.handJoint);
    if (this.mods.handBurns && e.type !== 'ball') this.setAlight(e);
    this.emit({ t: 'grab', ...pos(e.body) });
    return true;
  }
  moveHand(p: At): void {
    this.handAt = new Vec2(m(p.x), m(Math.min(p.y, GROUND_Y - 6)));
  }
  release(): void {
    const e = this.held;
    if (!e) return;
    this.held = null;
    if (this.handJoint && !e.dead) this.world.destroyJoint(this.handJoint);
    this.handJoint = null;
    if (e.dead) return;
    const v = e.body.getLinearVelocity();
    const speed = Math.hypot(v.x, v.y);
    const k = Math.min(1.25, HAND.maxSpeed / Math.max(1, speed));
    e.body.setLinearVelocity(new Vec2(v.x * k, v.y * k));
    e.flung = 3;
    this.emit({ t: 'fling', speed, ...pos(e.body) });
  }

  /** Start the next wave without waiting for the rubble to settle. */
  skipWait(): void {
    if (this.waveTimer !== null) this.waveTimer = 0;
  }

  // --- one tick -----------------------------------------------------------

  step(): void {
    this.time += STEP;
    this.tick++;
    for (const e of this.entities()) this.remember(e);
    this.updateEchoes();
    for (const s of this.shots.values()) this.steer(s);
    this.updateHand();
    this.updateVortexes();
    this.applyLift();
    this.updateMarch();
    this.world.step(STEP, 8, 3);
    this.settleHits();
    this.updateShots();
    this.updateTunnels();
    this.updateBalls();
    if (this.tick % 10 === 0) this.updateStatus();
    if (this.tick % 6 === 0) this.updateRubble();
    this.sweep();
    this.updateTurn();
  }

  private updateEchoes(): void {
    for (const p of this.pendingEchoes) p.delay -= STEP;
    const due = this.pendingEchoes.filter((p) => p.delay <= 0);
    if (!due.length) return;
    this.pendingEchoes = this.pendingEchoes.filter((p) => p.delay > 0);
    for (const p of due) this.fire(p.unit, p.angle, p.speed, p.boost, true, p.mini);
  }

  private steer(s: Shot): void {
    const v = s.body.getLinearVelocity();
    if (this.mods.magnet && s.sinceImpact < 0 && !s.phasing && s.age > 0.3) {
      const q = pos(s.body);
      const f = this.nearestFoe(q, 260);
      if (f) {
        const t = pos(f.body);
        const d = Math.hypot(t.x - q.x, t.y - q.y) || 1;
        const pull = 55 * this.mods.magnet * STEP;
        s.body.setLinearVelocity(new Vec2(v.x + ((t.x - q.x) / d) * pull, v.y + ((t.y - q.y) / d) * pull));
      }
    }
    s.vx = v.x;
    s.vy = v.y;
  }

  private updateHand(): void {
    const e = this.held;
    if (!e) return;
    if (e.dead) return this.release();
    this.dread -= HAND.hold * this.mods.handCost * STEP;
    if (this.dread <= 0) {
      this.dread = 0;
      return this.release();
    }
    this.handJoint?.setTarget(this.handAt);
    e.flung = 3;
    e.body.setAwake(true);
  }

  private updateVortexes(): void {
    for (const v of this.vortexes) {
      v.time -= STEP;
      for (const e of this.entities()) {
        if (e.type === 'block' && e.mat === 'chassis') continue;
        const q = pos(e.body);
        const dx = v.x - q.x;
        const dy = v.y - q.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d > v.r) continue;
        const a = v.pull * (1.25 - d / v.r) * STEP * (e.type === 'foe' && FOES[e.kind].boss ? 0.2 : 1);
        const u = e.body.getLinearVelocity();
        const damp = d < 26 ? 0.9 : 1;
        e.body.setAwake(true);
        e.body.setLinearVelocity(new Vec2((u.x + ((dx - dy * 0.35) / d) * a) * damp, (u.y + ((dy + dx * 0.35) / d) * a) * damp - GRAVITY * STEP * 0.8));
        if (d < 40 && this.tick % 6 === 0 && (e.type === 'block' || e.type === 'foe')) this.damage(e, 5, false);
      }
      if (v.time <= 0 && v.boom) this.explode(v.x, v.y, IMP_BLAST, 1.25, v.boom);
    }
    this.vortexes = this.vortexes.filter((v) => v.time > 0);
  }

  /** Turn this step's knocks into damage. A block only suffers beyond the weight it normally carries. */
  private settleHits(): void {
    for (const e of [...this.solids()]) {
      if (e.flung > 0) e.flung -= STEP;
      if (e.peak === 0 || e.dead) continue;
      const { peak, by } = e;
      const floor = e.type === 'foe' ? FOE_FLOOR : BLOCK_FLOOR;
      const excess = peak - e.load * 1.35 - floor;
      this.learnLoad(e, 0.05);
      // Standing under something heavy is not a knock: somebody has to be moving.
      if (excess <= 0 || Math.max(e.pace, by?.pace ?? 0) < 0.9) continue;
      let k = e.type === 'block' ? WRECK.tumble * (e.loose ? WRECK.looseHarm : 1) : 0.8;
      const shot = by?.type === 'shot' ? by : null;
      if (shot) k = 0.85 * this.shotPower(shot, e);
      else if (by?.type === 'ball') k = 3 * this.mods.handDamage;
      else if (e.flung > 0 || (by && by.flung > 0)) k = 1.5 * this.mods.handDamage;
      const crit = !!shot && this.mods.crit > 0 && this.rng() < this.mods.crit;
      this.damage(e, excess * k * (crit ? 3 : 1), crit, !!shot);
      if (shot && e.dead && !shot.dead) this.plough(shot);
    }
  }
  /** From here on, this is where the block belongs. */
  private settleIn(b: Block): void {
    const q = b.body.getPosition();
    b.home = { x: q.x - (this.chassis?.body.getPosition().x ?? 0), y: q.y, a: b.body.getAngle() };
  }
  /** Pieces knocked out of place lose their strength, and once they lie still most of them fall to dust. */
  private updateRubble(): void {
    const base = this.chassis?.body.getPosition().x ?? 0;
    const floats = this.blueprint.special === 'airship';
    let crumbs = 3; // a few at a time, so it reads as crumbling and not as a glitch
    for (const b of [...this.blocks.values()]) {
      if (b.dead || b.mat === 'chassis' || b.mat === 'ward' || b === this.held) continue;
      if (!b.loose) {
        if (!b.body.isAwake()) continue;
        const q = b.body.getPosition();
        const off = Math.hypot(q.x - base - b.home.x, q.y - b.home.y) * PPM;
        const hangs = !!b.body.getJointList();
        const lean = hangs || b.shape === 'ball' ? 0 : Math.abs(b.body.getAngle() - b.home.a);
        if (off < WRECK.shift * (floats ? 4 : hangs ? 2 : 1) && lean < WRECK.lean) continue;
        b.loose = true;
        b.hp *= WRECK.looseHp;
        b.lasts = this.rng() < WRECK.ruins ? Infinity : WRECK.wait + this.rng() * 1.1;
        continue;
      }
      b.rest = b.pace < 0.6 ? b.rest + 6 * STEP : 0;
      if (b.rest < b.lasts || crumbs <= 0) continue;
      crumbs--;
      this.breakBlock(b, true, 0, true);
    }
  }
  /** Carry on through whatever just broke instead of stopping dead. */
  private plough(s: Shot): void {
    const keep = s.kind === 'golem' ? 0.8 : s.kind === 'bones' ? 0.85 : this.engine === 'ballista' ? 0.68 : 0.5;
    const v = s.body.getLinearVelocity();
    s.body.setLinearVelocity(new Vec2(v.x * (1 - keep) + s.vx * keep, v.y * (1 - keep) + s.vy * keep));
  }
  private shotPower(s: Shot, e: Block | Foe): number {
    const p = MONSTERS[s.kind].power;
    const { mods } = this;
    const base = LEVEL_POWER[s.level] * mods.power * s.boost * (s.mini ? 1.25 : 1);
    if (e.type === 'foe') return base * p.foe * mods.foe;
    const g = group(e.mat);
    return base * p[g] * mods[g] * (g === 'hard' ? ENGINES[this.engine].hard : 1);
  }
  private learnLoad(e: Entity, rate: number): void {
    e.load += (Math.min(e.peak, e.load * 2 + 6) - e.load) * rate;
    e.peak = 0;
    e.by = null;
  }

  private updateShots(): void {
    for (const s of [...this.shots.values()]) {
      s.age += STEP;
      if (s.phasing) this.updatePhase(s);
      if (s.raining && this.tick % 5 === 0) {
        const q = pos(s.body);
        this.ignite({ x: q.x, y: q.y + 14 }, 30, 0.6, true);
      }
      this.archers(s);
      this.mages(s);
      this.jesters(s);
      if (s.kind === 'imp' && s.fuse > 0) {
        s.fuse -= STEP;
        if (s.fuse <= 0) {
          if (s.mini) {
            const q = pos(s.body);
            this.remove(s);
            this.explode(q.x, q.y, IMP_BLAST, 0.6, 0.6 * s.boost);
          } else this.trigger(s, null);
          continue;
        }
      }
      if (s.sinceImpact < 0) {
        if (s.age > 9 || pos(s.body).x > Math.max(this.width, ARENA_W) + 120) this.poof(s);
        continue;
      }
      if (s.sinceImpact === 0) this.firstImpact(s);
      if (s.dead) continue;
      s.sinceImpact += STEP;
      if (s.kind === 'mole' && s.fuse >= 0 && pos(s.body).y > GROUND_Y - s.radius - 4) {
        this.dig(s);
        continue;
      }
      if (s.kind === 'imp' && s.fuse > 0) continue;
      const v = s.body.getLinearVelocity();
      s.still = Math.hypot(v.x, v.y) < 1.5 ? s.still + STEP : 0;
      if (s.still > 0.35 || s.sinceImpact > (s.mini ? 2 : 3)) this.poof(s);
    }
  }
  private firstImpact(s: Shot): void {
    const at = pos(s.body);
    if (this.mods.quake && !s.mini) this.quake(at, 90, 34 * this.mods.quake * s.boost);
    if (s.slamming && s.kind === 'golem') this.quake(at, s.level === 3 ? 190 : 95, (s.level === 3 ? 90 : 45) * s.boost);
    if (s.mini) return;
    if (s.kind === 'imp' && s.uses > 0) s.fuse = IMP_FUSE;
    // Area powers never go to waste: they go off on landing if you did not call them earlier.
    else if (s.uses > 0 && (s.kind === 'cinder' || s.kind === 'frost' || s.kind === 'zapp' || s.kind === 'gulp' || s.kind === 'mimic')) this.trigger(s, null);
  }

  private updatePhase(s: Shot): void {
    s.phaseTime += STEP;
    let inside = false;
    for (let ce = s.body.getContactList(); ce; ce = ce.next ?? null) {
      const other = ce.other?.getUserData() as Entity | null;
      if (other?.type === 'block' && ce.contact.isTouching()) inside = true;
    }
    const left = s.inWall && !inside;
    s.inWall = inside;
    if (left) {
      s.walls--;
      const at = pos(s.body);
      const r = 62 + s.level * 14;
      for (const f of [...this.foes.values()]) {
        const q = pos(f.body);
        if (Math.hypot(q.x - at.x, q.y - at.y) < r) this.damage(f, 34 * LEVEL_POWER[s.level] * this.mods.foe * this.mods.power * s.boost, false);
      }
      this.emit({ t: 'solid', ...at });
    }
    if (s.walls <= 0 || s.phaseTime > 1.8 || s.sinceImpact >= 0) {
      s.phasing = false;
      s.body.setGravityScale(1);
    }
  }

  private dig(s: Shot): void {
    const q = pos(s.body);
    const n = s.level === 3 ? 3 : 1;
    // Head for the nearest hero's basement.
    const f = this.nearestFoe(q, 900);
    const dx = f ? pos(f.body).x - q.x : 200;
    const dist = Math.max(60, Math.min(n === 3 ? 420 : 300, Math.abs(dx)));
    this.tunnels.push({ x: q.x, dir: Math.sign(dx) || 1, left: dist, total: dist, bursts: n, power: LEVEL_POWER[s.level] * s.boost });
    this.emit({ t: 'poof', kind: 'mole', mini: false, ...q });
    this.remove(s);
  }
  private updateTunnels(): void {
    for (const t of this.tunnels) {
      const step = 320 * STEP;
      t.left -= step;
      t.x += step * t.dir;
      if (t.left <= ((t.bursts - 1) / Math.max(1, t.bursts)) * t.total * 0.99 || t.left <= 0) {
        t.bursts--;
        const r = 92;
        this.emit({ t: 'erupt', x: t.x, y: GROUND_Y, r });
        this.blast({ x: t.x, y: GROUND_Y + 12 }, r, 130 * t.power * this.mods.power, 17, true);
      }
    }
    this.tunnels = this.tunnels.filter((t) => t.bursts > 0 && t.left > 0);
  }

  private updateBalls(): void {
    for (const b of [...this.balls.values()]) {
      b.age += STEP;
      const q = pos(b.body);
      if (!b.returned && q.x < PIVOT.x + 26) {
        this.remove(b);
        this.emit({ t: 'engineHit', ...q });
        this.loseHeart();
      } else if (b.returned && this.held !== b && b.peak > 12) {
        this.remove(b);
        this.explode(q.x, q.y, KEG_BLAST, 0.95, 1.2 * this.mods.handDamage);
      } else if (b.age > 12) this.remove(b);
      b.peak = 0;
    }
  }

  // --- status effects -----------------------------------------------------

  private updateStatus(): void {
    const dt = 10 * STEP;
    for (const e of [...this.solids()]) {
      if (e.dead) continue;
      if (e.frozen > 0) e.frozen -= dt;
      if (e.burn <= 0) continue;
      e.burn -= dt;
      for (let ce = e.body.getContactList(); ce; ce = ce.next ?? null) {
        const o = ce.other?.getUserData() as Entity | null;
        if (!o || o.dead || o.type === 'shot' || o.type === 'ball' || o.burn > 0 || !ce.contact.isTouching()) continue;
        const tinder = o.type === 'foe' ? 0.7 : MATERIALS[o.mat].burns;
        if (this.rng() < 0.13 * tinder * this.mods.fireSpread) this.setAlight(o);
      }
      const rate = e.type === 'foe' ? 9 : e.maxHp * 0.26 * MATERIALS[e.mat].burns;
      this.damage(e, rate * dt * this.mods.fireDamage, false);
    }
  }
  private setAlight(e: Entity): void {
    if (e.type === 'shot' || e.type === 'ball' || e.dead) return;
    if (e.type === 'block' && MATERIALS[e.mat].burns === 0) return;
    if (e.frozen > 0) {
      e.frozen = 0;
      return;
    }
    if (e.burn <= 0) this.emit({ t: 'ignite', id: e.id, ...pos(e.body) });
    e.burn = e.type === 'foe' ? 3 : 6;
  }
  private ignite(at: At, r: number, strength: number, quiet = false): void {
    for (const e of [...this.solids()]) {
      if (this.reach(e, at) > r) continue;
      this.setAlight(e);
      if (!quiet) this.damage(e, 12 * strength * this.mods.fireDamage, false);
    }
  }
  private freeze(at: At, r: number): void {
    this.emit({ t: 'freeze', r, ...at });
    for (const e of [...this.solids()]) {
      if (this.reach(e, at) > r || (e.type === 'block' && e.mat === 'chassis')) continue;
      e.burn = 0;
      e.frozen = e.type === 'foe' && FOES[e.kind].boss ? 4 : 12;
      if (e.type === 'foe') this.damage(e, 8 * this.mods.power, false);
    }
  }
  private zap(from: At, jumps: number, damage: number): void {
    const points: At[] = [from];
    const seen = new Set<number>();
    let at = from;
    for (let i = 0; i < jumps; i++) {
      let best: Block | Foe | null = null;
      let near = i === 0 ? 170 : 125;
      for (const e of this.solids()) {
        if (seen.has(e.id) || (e.type === 'block' && e.mat === 'chassis')) continue;
        const pull = e.type === 'foe' ? 0.55 : MATERIALS[e.mat].conducts ? 0.5 : 1;
        const d = this.reach(e, at) * pull;
        if (d < near) {
          near = d;
          best = e;
        }
      }
      if (!best) break;
      seen.add(best.id);
      at = pos(best.body);
      points.push(at);
      this.damage(best, damage * this.mods.zapDamage * this.mods.power * (best.type === 'block' && best.mat !== 'ward' && MATERIALS[best.mat].conducts ? 2.2 : 1), false);
    }
    this.emit({ t: 'zap', points });
  }
  private chomp(at: At, r: number, pay: number, bite: number): void {
    for (const b of [...this.blocks.values()]) {
      if (b.dead || this.reach(b, at) > r || b.mat === 'chassis') continue;
      if (b.mat === 'ward') this.damage(b, bite, false);
      else this.breakBlock(b, true, pay);
    }
    for (const f of [...this.foes.values()]) if (this.reach(f, at) < r) this.damage(f, bite, false);
  }
  private quake(at: At, r: number, damage: number): void {
    this.emit({ t: 'quake', r, ...at });
    this.blast(at, r, damage * this.mods.power, 7, true);
  }

  private explode(x: number, y: number, b: Blast, size: number, strength: number): void {
    const r = b.radius * size * this.mods.blastRadius;
    this.emit({ t: 'explode', x, y, r });
    this.blast({ x, y }, r, b.damage * strength * this.mods.blastDamage, b.push, false);
  }
  private blast(at: At, r: number, damage: number, push: number, up: boolean): void {
    for (const e of [...this.entities()]) {
      if (e.dead || e === this.held) continue;
      const q = pos(e.body);
      const fall = 1 - this.reach(e, at) / r;
      if (fall <= 0) continue;
      const dx = q.x - at.x;
      const dy = q.y - at.y;
      const n = Math.hypot(dx, dy) || 1;
      if (e.type === 'ball' && !e.returned) continue;
      if (!(e.type === 'block' && e.mat === 'chassis')) {
        // Heavy things take more shoving.
        const p = push * fall * (e.type === 'shot' ? 0.35 : Math.min(1.1, 2.2 / Math.sqrt(e.body.getMass())));
        const v = e.body.getLinearVelocity();
        e.body.setAwake(true);
        e.body.setLinearVelocity(new Vec2(v.x + (up ? 0.25 : 1) * (dx / n) * p, v.y + (up ? -p : (dy / n) * p - p * 0.3)));
        e.body.setAngularVelocity(e.body.getAngularVelocity() + (this.rng() - 0.5) * 7 * fall);
      }
      if (e.type === 'block' || e.type === 'foe') this.damage(e, damage * fall, false);
    }
  }

  // --- damage -------------------------------------------------------------

  private damage(e: Block | Foe, raw: number, crit: boolean, direct = false): void {
    // The hand protects what it grips, so a stolen beam survives long enough to be thrown.
    if (e === this.held && e.type === 'block') raw *= 0.15;
    if (e.dead || raw <= 0 || this.outcome === 'lost') return;
    const at = pos(e.body);
    let amount = raw * (e.frozen > 0 ? this.mods.frozenDamage : 1);
    if (e.type === 'foe') {
      if (e.kind === 'paladin' && direct) {
        if (amount > 6) this.emit({ t: 'clang', id: e.id, ...at });
        amount *= 0.25;
      }
      if (e.kind !== 'bard' && this.singing) amount *= 0.75;
      if (FOES[e.kind].boss && (this.wards > 0 || this.time - this.wardFell < 0.4)) {
        if (raw > 6) this.emit({ t: 'immune', id: e.id, ...at });
        return;
      }
      if (e.shield && amount > 4) {
        if (!(direct && this.mods.shieldBreak)) {
          e.shield = false;
          this.emit({ t: 'unshield', ...at });
          return;
        }
      }
      const { boss } = FOES[e.kind];
      if (boss && this.stout > 1) {
        // One lucky throw is not the end of a chapter.
        amount = Math.min(amount, e.maxHp * BLEED - this.bled);
        if (amount <= 0) return;
        this.bled += amount;
      }
      e.hp -= amount;
      if (boss && this.encore(e.kind) && e.hp <= e.maxHp / 2) return this.getUp(e);
      if (this.mods.frostKill && e.frozen > 0 && !FOES[e.kind].boss && e.hp < e.maxHp * this.mods.frostKill) e.hp = 0;
      if (e.hp <= 0) this.killFoe(e);
      else {
        if (amount > 3) this.emit({ t: 'hurt', id: e.id, amount: Math.round(amount), crit, ...at });
        if (e.kind === 'king' && e.phase === 0 && !this.left_ && e.hp < e.maxHp / 2) this.kingRages(e);
      }
      return;
    }
    if (e.mat === 'chassis') return;
    if (e.look === 'bell' && amount > 2) this.dong(at);
    const before = e.hp;
    e.hp -= amount;
    if (e.hp <= 0) this.breakBlock(e, amount > e.maxHp * 2.4);
    else if (damageStage(before, e.maxHp) !== damageStage(e.hp, e.maxHp)) this.emit({ t: 'crack', id: e.id, mat: e.mat });
  }

  /** Whether he has another one of these. */
  private encore(kind: FoeKind): boolean { return !!this.queue[0]?.foes.some((f) => f.kind === kind); }
  /** Half beaten, he climbs out and goes to fetch the rest of it. */
  private getUp(f: Foe): void {
    this.left_ = f.maxHp / 2;
    this.release();
    this.remove(f);
    this.emit({ t: 'getup', id: f.id, kind: f.kind, ...pos(f.body) });
    this.gainDread(9);
    for (const other of [...this.foes.values()]) this.killFoe(other);
  }

  private killFoe(f: Foe): void {
    const at = pos(f.body);
    const v = f.body.getLinearVelocity();
    this.kills++;
    this.remove(f);
    this.emit({ t: 'kill', id: f.id, kind: f.kind, ...at, vx: v.x, vy: v.y, last: this.foes.size === 0 });
    this.award(FOES[f.kind].value, at);
    if (f.kind === 'taxman' && f.phase > 0) {
      this.gold += f.phase * 2;
      this.emit({ t: 'gold', amount: f.phase * 2, chain: this.chain, ...at });
    }
    if (f.kind === 'alchemist') this.uncork((['blast', 'fire', 'frost', 'zap'] as const)[Math.floor(this.rng() * 4)], at);
    this.gainDread(9);
    if (this.mods.killBlast) this.explode(at.x, at.y, KEG_BLAST, 0.85, this.mods.killBlast);
    if (this.shared && this.mods.killRefund && this.spare < this.shared && this.rng() < this.mods.killRefund) {
      const { spare } = this;
      if (!this.ammo.length) this.refill();
      this.spare = spare + 1;
      this.emit({ t: 'refund', kind: this.ammo[0].kind, ...at });
    } else if (!this.shared && this.mods.killRefund && this.ammo.length < this.roster.length && this.rng() < this.mods.killRefund) {
      const spent = [...this.roster];
      for (const u of this.ammo) spent.splice(spent.findIndex((x) => x.kind === u.kind && x.level === u.level), 1);
      const back = spent[Math.floor(this.rng() * spent.length)];
      if (back) {
        this.ammo.push({ ...back });
        this.emit({ t: 'refund', kind: back.kind, ...at });
      }
    }
    // A fallen boss takes the will to fight with him.
    if (FOES[f.kind].boss) for (const other of [...this.foes.values()]) this.killFoe(other);
  }

  private breakBlock(b: Block, shatter: boolean, eaten = 0, crumbled = false): void {
    if (b.dead) return;
    const at = pos(b.body);
    const v = b.body.getLinearVelocity().clone();
    const spin = b.body.getAngularVelocity();
    const angle = b.body.getAngle();
    const size = Math.sqrt(m(b.w) * m(b.h));
    const long = Math.max(b.w, b.h);
    const split = MATERIALS[b.mat].splits && b.shape === 'box' && (!b.look || b.look === 'gilt') && !shatter && long >= 30 && long / Math.min(b.w, b.h) >= 1.4 && this.blocks.size < 320;
    const burning = b.burn > 0;
    this.remove(b);
    this.broken++;
    if (b.mat === 'ward') this.wardFell = this.time;
    this.emit({ t: 'break', mat: b.mat, ...at, w: b.w, h: b.h, angle, vx: v.x, vy: v.y, split, eaten: eaten > 0, crumbled });
    if (crumbled) return; // dust pays nobody
    this.award(MATERIALS[b.mat].value * size * (eaten || 1) * 0.5, at);
    this.gainDread(0.9 * size);

    if (split) {
      const wide = b.w >= b.h;
      const w = wide ? b.w / 2 - 0.5 : b.w;
      const h = wide ? b.h : b.h / 2 - 0.5;
      for (const side of [-1, 1]) {
        const ox = wide ? (side * b.w) / 4 : 0;
        const oy = wide ? 0 : (side * b.h) / 4;
        const half = this.addBlock(b.mat, at.x + ox * Math.cos(angle) - oy * Math.sin(angle),
          at.y + ox * Math.sin(angle) + oy * Math.cos(angle), w, h, angle, 'box', false);
        half.hp *= 0.55;
        half.loose = true;
        half.lasts = this.rng() < WRECK.ruins ? Infinity : WRECK.wait + this.rng();
        half.frozen = b.frozen;
        half.load = b.load;
        half.flung = b.flung;
        if (burning) half.burn = 6;
        half.body.setLinearVelocity(new Vec2(v.x + (this.rng() - 0.5) * 1.5, v.y + (this.rng() - 0.5) * 1.5));
        half.body.setAngularVelocity(spin + side * (wide ? 1 : 0.6) * (0.4 + this.rng()));
      }
    }
    if (eaten) return;
    const { mods } = this;
    const { boom } = MATERIALS[b.mat];
    if (b.look === 'lantern') {
      this.emit({ t: 'spill', r: 46, ...at });
      this.ignite(at, 46, 0.8);
    } else if (b.look === 'cage') {
      this.emit({ t: 'free', ...at });
      this.award(45, at);
      this.gainDread(12);
    }
    if (boom) this.uncork(boom, at);
    else if (burning && mods.burnBoom && this.rng() < mods.burnBoom) this.explode(at.x, at.y, KEG_BLAST, 0.8, 0.7);
    else if (mods.scavenge && !split && b.mat !== 'balloon' && this.rng() < mods.scavenge) this.addBlock('keg', at.x, at.y, 14, 16, angle, 'box', false);
    if (mods.woodIgnites && MATERIALS[b.mat].burns > 0.4 && this.rng() < mods.woodIgnites) this.ignite(at, 46, 0.6, true);
    if (mods.glassShards && (MATERIALS[b.mat].feel === 'glass' || b.mat === 'ice')) {
      this.emit({ t: 'splinters', ...at });
      const near = [...this.solids()].filter((e) => this.reach(e, at) < 80);
      for (let i = 0; i < mods.glassShards && near.length; i++) {
        const [e] = near.splice(Math.floor(this.rng() * near.length), 1);
        this.damage(e, 16 * mods.power, false);
      }
    }
    if (mods.stoneSlime && MATERIALS[b.mat].feel === 'hard' && b.mat !== 'iron' && this.shots.size < 14 && this.rng() < mods.stoneSlime) {
      this.addShot('slime', 1, at.x, at.y, (this.rng() - 0.3) * 22, -14, 7.5, true, 1).sinceImpact = 0.01;
    }
  }

  /** A struck bell leaves everyone near it seeing stars for a turn. */
  private dong(at: At): void {
    if (this.time - this.lastDong < 1.2) return;
    this.lastDong = this.time;
    const ids: number[] = [];
    for (const f of this.foes.values()) {
      if (FOES[f.kind].boss || this.reach(f, at) > 200) continue;
      f.dazed = true;
      if (f.kind === 'archer' || f.kind === 'mage' || f.kind === 'jester') f.charge = 0;
      ids.push(f.id);
    }
    this.emit({ t: 'dong', r: 200, ids, ...at });
  }
  /** Whatever was bottled up inside gets out. */
  private uncork(boom: NonNullable<(typeof MATERIALS)[Material]['boom']>, at: At): void {
    if (boom === 'blast') this.explode(at.x, at.y, KEG_BLAST, 1, 1);
    else if (boom === 'fire') {
      this.emit({ t: 'spill', r: 74, ...at });
      this.ignite(at, 74, 1.2);
    } else if (boom === 'frost') this.freeze(at, 84);
    else if (boom === 'zap') this.zap(at, 3 + this.mods.zapJumps, 34);
    else {
      this.emit({ t: 'splinters', ...at });
      const near = [...this.solids()].filter((e) => this.reach(e, at) < 70);
      for (let i = 0; i < 4 && near.length; i++) {
        const [e] = near.splice(Math.floor(this.rng() * near.length), 1);
        this.damage(e, 18 * this.mods.power, false);
      }
    }
  }

  /** Something valuable that was never part of the building, such as a passing balloon. */
  windfall(at: At, amount: number): void {
    this.award(amount, at);
  }
  private award(amount: number, at: At): void {
    this.chain = this.time - this.lastBreak < CHAIN_WINDOW * this.mods.chainWindow ? this.chain + 1 : 1;
    this.lastBreak = this.time;
    this.bestChain = Math.max(this.bestChain, this.chain);
    // Every fifth link makes the whole chain pay better.
    const bonus = 1 + Math.min(12, Math.floor(this.chain / 5)) * 0.12 * this.mods.chainBonus;
    // The richer this battle has already made you, the thinner the pickings.
    const gold = Math.max(1, Math.round((amount * bonus * this.mods.gold * 0.55) / (1 + this.gold / 30)));
    this.gold += gold;
    this.emit({ t: 'gold', amount: gold, chain: this.chain, ...at });
    if (this.mods.goldHeal) {
      this.goldForHeal += gold;
      if (this.goldForHeal >= this.mods.goldHeal) {
        this.goldForHeal -= this.mods.goldHeal;
        if (this.hearts < this.maxHearts) {
          this.hearts++;
          this.emit({ t: 'heart', delta: 1 });
        }
      }
    }
    if (this.mods.chainBolt && this.chain % this.mods.chainBolt === 0 && this.time - this.lastBolt > 0.12) {
      this.lastBolt = this.time;
      const f = this.nearestFoe(at, 600);
      const t = f ? pos(f.body) : at;
      this.zap({ x: t.x, y: t.y - 140 }, 3 + this.mods.zapJumps, 40);
    }
  }
  private gainDread(n: number): void {
    this.dread = Math.min(this.mods.dreadMax, this.dread + n * this.mods.dreadGain);
  }
  private loseHeart(): void {
    if (this.outcome !== 'playing') return;
    this.hearts--;
    this.emit({ t: 'heart', delta: -1 });
    if (this.hearts <= 0) this.lose();
  }

  // --- the heroes' side ---------------------------------------------------

  private archers(s: Shot): void {
    if (s.mini || s.sinceImpact >= 0 || s.phasing || s.age < 0.35) return;
    const q = pos(s.body);
    for (const f of this.foes.values()) {
      if (f.kind !== 'archer' || f.charge <= 0 || f.frozen > 0 || f === this.held) continue;
      const a = pos(f.body);
      if (Math.hypot(a.x - q.x, a.y - q.y) > 210) continue;
      f.charge = 0;
      const hit = this.rng() < 0.75;
      this.emit({ t: 'arrow', from: a, to: q, hit });
      if (hit) {
        const v = s.body.getLinearVelocity();
        s.body.setLinearVelocity(new Vec2(v.x * 0.55, v.y * 0.55));
        s.vx *= 0.55;
        s.vy *= 0.55;
        s.boost *= 0.8;
      }
      return;
    }
  }
  private mages(s: Shot): void {
    if (s.age < 0.2) return;
    const q = pos(s.body);
    for (const f of this.foes.values()) {
      if (f.kind !== 'mage' || f.charge <= 0 || f.frozen > 0 || f === this.held || this.reach(f, q) > 80) continue;
      f.charge = 0;
      const free = this.spots.filter((p) => Math.hypot(p.x - q.x, p.y - q.y) > 130 &&
        ![...this.foes.values()].some((o) => Math.hypot(pos(o.body).x - p.x, pos(o.body).y - p.y) < 26));
      const to = free[Math.floor(this.rng() * free.length)];
      if (!to) continue;
      this.emit({ t: 'blink', from: pos(f.body), to });
      f.body.setTransform(new Vec2(m(to.x), m(to.y - 4)), 0);
      f.body.setLinearVelocity(new Vec2(0, 0));
      f.body.setAwake(true);
    }
  }

  /** Jesters spring aside, usually off a balcony. */
  private jesters(s: Shot): void {
    if (s.age < 0.2 || s.mini) return;
    const q = pos(s.body);
    for (const f of this.foes.values()) {
      if (f.kind !== 'jester' || f.charge <= 0 || f.frozen > 0 || f === this.held || this.reach(f, q) > 74) continue;
      f.charge = 0;
      const away = Math.sign(pos(f.body).x - q.x) || 1;
      f.body.setAwake(true);
      f.body.setLinearVelocity(new Vec2(away * 5 + (this.rng() - 0.5) * 3, -10));
      this.emit({ t: 'dodge', id: f.id, ...pos(f.body) });
    }
  }
  private get singing(): boolean {
    for (const f of this.foes.values()) if (f.kind === 'bard' && f.frozen <= 0 && f !== this.held) return true;
    return false;
  }

  /** After each throw the heroes shield, repair and shoot back. */
  private heroTurn(): void {
    const foes = [...this.foes.values()].filter((f) => f.frozen <= 0 && !f.dazed && f !== this.held);
    for (const f of this.foes.values()) f.dazed = false;
    // One cannon speaks at a time, and never two turns running, so every shot can be caught.
    this.turns++;
    // On the road there is one gun at a time, and long enough between them to see it coming.
    const story = this.stout > 1;
    let gunsLeft = story ? +(this.turns % 4 === 0) : this.turns % 2;
    for (const f of foes) {
      const at = pos(f.body);
      if (f.kind === 'priest') {
        const flock = foes.filter((o) => !o.shield && !FOES[o.kind].boss && this.reach(o, at) < 170)
          .sort((a, b) => FOES[b.kind].cost - FOES[a.kind].cost).slice(0, 2);
        for (const o of flock) {
          o.shield = true;
          this.emit({ t: 'shield', ...pos(o.body) });
        }
      } else if (f.kind === 'engineer') {
        const work = [...this.blocks.values()].filter((b) => b.hp < b.maxHp * 0.95 && b.burn <= 0 && this.reach(b, at) < 150)
          .sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp).slice(0, 4);
        for (const b of work) {
          b.hp = b.maxHp;
          this.emit({ t: 'repair', ...pos(b.body) });
        }
      } else if (f.kind === 'cook') {
        const hungry = foes.filter((o) => o !== f && o.hp < o.maxHp && !FOES[o.kind].boss && this.reach(o, at) < 190).slice(0, 2);
        for (const o of hungry) {
          o.hp = Math.min(o.maxHp, o.hp + o.maxHp * 0.4);
          this.emit({ t: 'snack', ...pos(o.body) });
        }
      } else if (f.kind === 'bard') {
        if (foes.length > 1) this.emit({ t: 'song', id: f.id, ...at });
      } else if (f.kind === 'goose') {
        f.body.setAwake(true);
        f.body.setLinearVelocity(new Vec2((this.rng() - 0.6) * 5, -5 - this.rng() * 3));
        this.emit({ t: 'honk', id: f.id, ...at });
      } else if (f.kind === 'taxman') {
        const amount = Math.min(this.gold, 6 + Math.round(this.difficulty * 3));
        if (amount > 0) {
          this.gold -= amount;
          f.phase += amount;
          this.emit({ t: 'tax', id: f.id, amount, ...at });
        }
      } else if (f.kind === 'bombardier' || f.kind === 'captain' || f.kind === 'king') {
        f.charge--;
        if (f.charge <= 0 && gunsLeft > 0) {
          gunsLeft--;
          // The king sits deep inside his walls, so he gets fewer shots.
          f.charge = f.kind === 'king' ? 5 : 3;
          this.shootBack(at, story ? 0.8 : 0);
          if (f.kind === 'captain' && f.hp < f.maxHp / 2 && !story) this.shootBack(at, 0.9);
        }
      }
    }
    if (this.chassis && this.boss) {
      this.march = STRIDE;
      this.emit({ t: 'march' });
    }
    if (this.blueprint.special === 'gravity' && this.boss) {
      const cycle = [1, 0.5, 1.6];
      this.gravityFactor = cycle[(cycle.indexOf(this.gravityFactor) + 1) % 3];
      this.emit({ t: 'gravity', factor: this.gravityFactor });
    }
  }
  private shootBack(from: At, delay: number): void {
    const T = 3.1 + delay;
    const dx = m(PIVOT.x - from.x);
    const dy = m(PIVOT.y - from.y + 20);
    const body = this.world.createBody({ type: 'dynamic', position: new Vec2(m(from.x), m(from.y - 20)), bullet: true });
    body.createFixture({ shape: new Circle(m(8)), density: 6, friction: 0.5, restitution: 0.1, filterMaskBits: 0 });
    body.setLinearVelocity(new Vec2(dx / T, dy / T - (GRAVITY * T) / 2));
    const ball: Ball = { type: 'ball', ...this.blank(body), returned: false, age: 0 };
    this.register(ball);
    this.balls.set(ball.id, ball);
    this.emit({ t: 'cannon', ...from });
  }
  private kingRages(king: Foe): void {
    king.phase = 1;
    king.charge = 1;
    this.emit({ t: 'phase', kind: 'king' });
    const at = pos(king.body);
    for (const dx of [-46, 46]) {
      this.addFoe('knight', at.x + dx, at.y - 30);
      this.emit({ t: 'blink', from: { x: at.x + dx, y: at.y - 200 }, to: { x: at.x + dx, y: at.y - 30 } });
    }
  }
  private updateMarch(): void {
    const c = this.chassis;
    if (!c) return;
    const left = pos(c.body).x - c.w / 2;
    let v = 0;
    if (this.retreat) {
      // It has reached you, done its damage, and shuffles back for another go.
      v = 5;
      if (left >= this.left) this.retreat = false;
    } else if (this.march > 0) {
      this.march -= STEP;
      // Ease in and out so the towers sway but mostly stay up.
      v = -3.1 * Math.sin(Math.min(1, Math.max(0, this.march / STRIDE)) * Math.PI);
      if (left < WALKER_STOPS) {
        this.march = 0;
        this.retreat = true;
        this.emit({ t: 'engineHit', x: PIVOT.x, y: PIVOT.y });
        this.loseHeart();
        this.loseHeart();
      }
    }
    // Ease towards the wanted speed: sudden jerks would topple everything.
    const now = c.body.getLinearVelocity().x;
    c.body.setLinearVelocity(new Vec2(now + (v - now) * 0.08, 0));
  }

  private measureLift(): void {
    const balloons = [...this.blocks.values()].filter((b) => b.mat === 'balloon');
    if (!balloons.length || this.blueprint.special !== 'airship') return;
    const seen = new Set<Body>(balloons.map((b) => b.body));
    const queue = [...seen];
    while (queue.length) {
      const body = queue.pop()!;
      const visit = (o: Body | null | undefined) => {
        if (o && o.isDynamic() && !seen.has(o)) {
          seen.add(o);
          queue.push(o);
        }
      };
      for (let je = body.getJointList(); je; je = je.next ?? null) visit(je.other);
      for (let ce = body.getContactList(); ce; ce = ce.next ?? null) if (ce.contact.isTouching()) visit(ce.other);
    }
    this.lift = [...seen].reduce((s, b) => s + b.getMass(), 0) * GRAVITY / balloons.length;
  }
  private applyLift(): void {
    if (!this.lift && this.blueprint.special === 'airship') return;
    for (const b of this.blocks.values()) {
      if (b.mat !== 'balloon' || !b.body.isAwake()) continue;
      const f = this.lift || b.body.getMass() * GRAVITY * 1.4;
      b.body.applyForceToCenter(new Vec2(0, -f), true);
    }
  }

  // --- turn and outcome ---------------------------------------------------

  private updateTurn(): void {
    if (this.outcome !== 'playing') return;
    if (this.foes.size === 0 && this.queue.length) {
      // Enjoy the collapse for a moment, then move up to the next stronghold.
      if (this.advanceIn === null) {
        this.advanceIn = 2.4;
        this.waveTimer = null;
        this.heroTurnDue = false;
        this.release();
        this.emit({ t: 'cleared', left: this.queue.length });
      }
      this.advanceIn -= STEP;
      if (this.advanceIn <= 0) this.advance();
      return;
    }
    if (this.foes.size === 0) {
      this.outcome = 'won';
      this.release();
      this.emit({ t: 'won' });
      return;
    }
    const busy = this.shots.size > 0 || this.tunnels.length > 0 || this.vortexes.length > 0 || this.pendingEchoes.length > 0;
    if (this.heroTurnDue && !busy) {
      this.resolving += STEP;
      if (this.resolving > 0.5) {
        this.heroTurnDue = false;
        this.emit({ t: 'settled' });
        this.heroTurn();
      }
    }
    if (this.ammo.length > 0 || busy || this.heroTurnDue) {
      this.waveTimer = null;
      return;
    }
    // Out of monsters. The hand gets a last chance while the dust settles.
    if (this.waveTimer === null) this.waveTimer = this.dread >= this.grabCost ? 6 : 2.5;
    if (this.held || this.balls.size > 0) return;
    this.waveTimer -= STEP;
    if (this.waveTimer > 0) return;
    this.waveTimer = null;
    if (this.saves > 0) {
      this.saves--;
      this.emit({ t: 'saved' });
    } else this.loseHeart();
    if ((this.outcome as Outcome) !== 'playing') return;
    this.wave++;
    this.refill();
    this.emit({ t: 'wave', n: this.wave });
  }
  private advance(): void {
    this.advanceIn = null;
    for (const e of [...this.entities()]) this.remove(e);
    this.vortexes = [];
    this.tunnels = [];
    this.pendingEchoes = [];
    this.stage++;
    this.turns = 0;
    this.refill();
    this.raise(this.queue.shift()!);
    this.emit({ t: 'advance', stage: this.stage });
  }
  private lose(): void {
    this.outcome = 'lost';
    this.release();
    this.emit({ t: 'lost' });
  }

  private sweep(): void {
    const right = Math.max(this.width, ARENA_W) + 260;
    // Nobody has to be hunted for past the edge of the picture. Out is out.
    const out = Math.max(this.width + 14, ARENA_W - 6);
    for (const e of this.solids()) {
      const ward = e.type === 'block' && e.mat === 'ward';
      if (e === this.held || !(ward || e.type === 'foe')) continue;
      // The fence holds them. This is for anything that is ever squeezed through it.
      const q = pos(e.body);
      const x = q.x < this.near ? this.near + e.w / 2 + 2 : q.x > ARENA_W && (ward || FOES[(e as Foe).kind].boss) ? ARENA_W - e.w / 2 - 8 : null;
      if (x === null) continue;
      e.body.setTransform(new Vec2(m(x), m(Math.min(q.y, GROUND_Y - Math.max(e.w, e.h) / 2))), 0);
      e.body.setLinearVelocity(new Vec2(0, 0));
      e.body.setAwake(true);
    }
    for (const e of [...this.entities()]) {
      const q = pos(e.body);
      if (e.type === 'foe' && e !== this.held ? q.x > -14 && q.x < out && q.y < 300 : q.x > -120 && q.x < right && q.y < 300) continue;
      if (e.type === 'foe') this.killFoe(e);
      else this.remove(e);
    }
  }

  // --- creation -----------------------------------------------------------

  private blank(body: Body) {
    return { id: this.nextId++, body, px: 0, py: 0, pa: 0, pace: 0, dead: false, peak: 0, by: null, load: 0, burn: 0, frozen: 0, flung: 0 };
  }
  private place(p: Piece): Block {
    const shape = p.shape ?? (p.mat === 'roof' ? 'roof' : p.mat === 'balloon' ? 'ball' : 'box');
    const b = this.addBlock(p.mat, this.left + p.x + p.w / 2, GROUND_Y - p.y - p.h / 2, p.w, p.h, 0, shape, !!p.flag, p.look);
    if (p.mat === 'chassis') this.chassis = b;
    return b;
  }
  private addBlock(mat: Material, x: number, y: number, w: number, h: number, angle: number, shape: ShapeKind, flag: boolean, look?: string): Block {
    const def = MATERIALS[mat];
    const body = this.world.createBody({
      type: mat === 'chassis' ? 'kinematic' : 'dynamic', position: new Vec2(m(x), m(y)), angle, angularDamping: 0.4,
      linearDamping: mat === 'balloon' ? 0.8 : 0,
    });
    for (const hull of hulls(shape, w, h)) body.createFixture({ shape: hull, density: def.density, friction: def.friction, restitution: def.restitution, ...(mat === 'ward' ? { filterCategoryBits: KEPT } : {}) });
    const hp = def.toughness * WRECK.frail * Math.sqrt(m(w) * m(h)) * (1 + (this.difficulty - 1) * 0.25) * this.sturdy;
    const block: Block = { type: 'block', ...this.blank(body), mat, w, h, shape, hp, maxHp: hp, flag, look, home: { x: 0, y: 0, a: 0 }, loose: false, rest: 0, lasts: Infinity };
    this.settleIn(block);
    this.register(block);
    this.blocks.set(block.id, block);
    return block;
  }
  private addFoe(kind: FoeKind, x: number, y: number): void {
    const def = FOES[kind];
    const body = this.world.createBody({ type: 'dynamic', position: new Vec2(m(x), m(y)), angularDamping: 2 });
    body.createFixture({ shape: new Box(m(def.w / 2), m(def.h / 2)), density: def.boss ? 0.42 : 0.55, friction: 0.8, restitution: 0.05, filterCategoryBits: def.boss ? KEPT : FOLK });
    // The walls give way more easily than they used to, so the people behind them have to be made of more.
    const hp = def.hp * (1 + (this.difficulty - 1) * WRECK.grit) * (def.boss ? this.stout : 1);
    const foe: Foe = {
      type: 'foe', ...this.blank(body), kind, w: def.w, h: def.h, hp: def.boss ? this.left_ ?? hp : hp, maxHp: hp, shield: false,
      charge: kind === 'bombardier' ? 2 + (this.nextId % 2) : kind === 'captain' ? 2 : 3, phase: 0, dazed: false,
    };
    this.register(foe);
    this.foes.set(foe.id, foe);
  }
  private addShot(kind: MonsterKind, level: Level, x: number, y: number, vx: number, vy: number, radius: number, mini: boolean, boost: number): Shot {
    const def = MONSTERS[kind];
    const body = this.world.createBody({ type: 'dynamic', bullet: true, position: new Vec2(m(x), m(y)), angularDamping: 1.5 });
    body.createFixture({ shape: new Circle(m(radius)), density: def.density, friction: def.friction, restitution: def.restitution, filterGroupIndex: -1 });
    body.setLinearVelocity(new Vec2(vx, vy));
    const shot: Shot = {
      type: 'shot', ...this.blank(body), kind, level, radius, mini, boost, uses: mini ? 0 : kind === 'bat' ? level : 1, age: 0,
      sinceImpact: -1, fuse: kind === 'mole' ? 0 : -1, walls: 0, phasing: false, inWall: false, phaseTime: 0,
      raining: false, slamming: false, still: 0, vx, vy,
    };
    this.register(shot);
    this.shots.set(shot.id, shot);
    return shot;
  }
  private register(e: Entity): void {
    e.body.setUserData(e);
    this.remember(e);
  }
  private remember(e: Entity): void {
    const q = e.body.getPosition();
    e.px = q.x;
    e.py = q.y;
    e.pa = e.body.getAngle();
    const v = e.body.getLinearVelocity();
    e.pace = Math.hypot(v.x, v.y);
  }
  private poof(s: Shot): void {
    this.emit({ t: 'poof', kind: s.kind, mini: s.mini, ...pos(s.body) });
    this.remove(s);
  }
  private remove(e: Entity): void {
    if (e.dead) return;
    e.dead = true;
    if (this.held === e) {
      this.held = null;
      this.handJoint = null; // destroyed together with the body
    }
    this.world.destroyBody(e.body);
    if (e.type === 'block') this.blocks.delete(e.id);
    else if (e.type === 'foe') this.foes.delete(e.id);
    else if (e.type === 'shot') this.shots.delete(e.id);
    else this.balls.delete(e.id);
  }

  // --- contacts -----------------------------------------------------------

  private preSolve(c: Contact): void {
    const a = c.getFixtureA().getBody().getUserData() as Entity | null;
    const b = c.getFixtureB().getBody().getUserData() as Entity | null;
    if ((isPhasing(a) && b?.type === 'block') || (isPhasing(b) && a?.type === 'block')) c.setEnabled(false);
  }
  private beginContact(c: Contact): void {
    if (!this.armed) return;
    const a = c.getFixtureA().getBody().getUserData() as Entity | null;
    const b = c.getFixtureB().getBody().getUserData() as Entity | null;
    if (isPhasing(a) || isPhasing(b)) return;
    const pt = c.getWorldManifold(null)?.points[0];
    if (!pt) return;
    const va = c.getFixtureA().getBody().getLinearVelocityFromWorldPoint(pt);
    const vb = c.getFixtureB().getBody().getLinearVelocityFromWorldPoint(pt);
    const force = Math.hypot(va.x - vb.x, va.y - vb.y);
    if (force < 5) return;
    const mat = a?.type === 'block' ? a.mat : b?.type === 'block' ? b.mat : a?.type === 'foe' || b?.type === 'foe' ? 'foe' : 'ground';
    this.emit({ t: 'impact', x: pt.x * PPM, y: pt.y * PPM, force, mat });
  }
  private postSolve(c: Contact, impulse: ContactImpulse): void {
    let total = 0;
    for (let i = 0; i < c.getManifold().pointCount; i++) total += impulse.normalImpulses[i] ?? 0;
    const a = c.getFixtureA().getBody().getUserData() as Entity | null;
    const b = c.getFixtureB().getBody().getUserData() as Entity | null;
    this.knock(a, b, total);
    this.knock(b, a, total);
  }
  private knock(e: Entity | null, by: Entity | null, impulse: number): void {
    if (!e) return;
    if (e.type === 'shot') {
      if (e.sinceImpact < 0 && impulse > 0) e.sinceImpact = 0;
      return;
    }
    if (impulse > e.peak) {
      e.peak = impulse;
      e.by = by;
    }
  }

  // --- helpers ------------------------------------------------------------

  /** Distance from a point to the edge of something, roughly. */
  private reach(e: Entity, p: At): number {
    const q = pos(e.body);
    if (e.type !== 'block') return Math.max(0, Math.hypot(q.x - p.x, q.y - p.y) - 8);
    const l = e.body.getLocalPoint(new Vec2(m(p.x), m(p.y)));
    return Math.hypot(Math.max(0, Math.abs(l.x) * PPM - e.w / 2), Math.max(0, Math.abs(l.y) * PPM - e.h / 2));
  }
  private nearestFoe(p: At, within: number): Foe | null {
    let best: Foe | null = null;
    let near = within;
    for (const f of this.foes.values()) {
      const q = pos(f.body);
      const d = Math.hypot(q.x - p.x, q.y - p.y);
      if (d < near) {
        near = d;
        best = f;
      }
    }
    return best;
  }
  private emit(e: SimEvent): void {
    this.events.push(e);
  }
}

const isPhasing = (e: Entity | null): boolean => e?.type === 'shot' && e.phasing;

function pos(body: Body): At {
  const q = body.getPosition();
  return { x: q.x * PPM, y: q.y * PPM };
}
function group(mat: Material): 'hard' | 'soft' | 'glass' {
  return MATERIALS[mat].feel;
}
export function launchSpeed(power: number, scale = 1): number {
  return (MIN_SPEED + (MAX_SPEED - MIN_SPEED) * Math.min(1, Math.max(0, power))) * scale;
}
/** 0 = pristine, 1 = cracked, 2 = barely holding on. */
export function damageStage(hp: number, maxHp: number): 0 | 1 | 2 {
  const r = hp / maxHp;
  return r > 0.7 ? 0 : r > 0.35 ? 1 : 2;
}
/** Crowns for a win: fewer waves and throws, more crowns. */
export function crownsFor(waves: number, throwsLeft: number): number {
  return waves > 1 ? 1 : throwsLeft >= 2 ? 3 : 2;
}
