import Phaser from 'phaser';
import { C, num } from '../art/palette';
import { audio } from '../audio/audio';
import { AIM_DOWN, AIM_UP, ARENA_H, ARENA_W, FORT_W, FORT_X, GRASS, GRAVITY, GROUND_Y, MAX_DRAG, PIVOT, PPM, RELEASE, STEP, VIEW_H, VIEW_W } from '../config';
import type { BattleSetup } from '../run/types';
import { finishBattle } from '../run/flow';
import { Battle as Sim, damageStage, launchSpeed, type Ball, type Block, type Entity, type Foe, type Shot, type SimEvent } from '../sim/battle';
import { ENGINES, FOES, REGIONS, type FoeKind, type MonsterKind, type Unit } from '../sim/defs';
import { save } from '../store';
import { Chatter, type Runner } from './chatter';
import { DEPTH, Fx, text } from './fx';
import { Life } from './life';
import { panels, type Panel } from '../levels/interior';
import type { Hud } from './Hud';
import { Stage } from './stage';
import { backwallTexture, blockTexture, buildTextures } from './textures';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = Phaser.Math.Clamp;
/** Seconds it takes to roll up to the next stronghold. */
const TRAVEL = 1.5;
/** And that it takes a fortress to come all the way back on foot. */
const STAGGER = 2.8;
/** Pull on people who have been thrown out, in pixels a second a second. */
const FALL = 900;
interface Fled { s: Phaser.GameObjects.Image; who: Runner; sure: boolean; stays: boolean; state: 'air' | 'down' | 'run' | 'sits'; vx: number; vy: number; turn: number; t: number; pace: number }

interface Back { img: Phaser.GameObjects.Image; panel: Panel; from: { x: number; y: number }[] }
export interface Aim { angle: number; power: number }
const TRAIL: Partial<Record<MonsterKind, string[]>> = {
  slime: [C.slime1, C.slime0], ghost: [C.ghost2, C.ghost1], golem: [C.cream3, C.cream2], bat: [C.plum, C.lord1], cinder: [C.imp0, C.gold1, C.imp1],
  frost: [C.glass0, C.glass1], zapp: [C.gold0, C.blue0], gulp: [C.lord1, C.lord3], mole: [C.wood1, C.wood2], bones: [C.cream0], mimic: [C.gold1, C.gold0],
};

export class Battle extends Phaser.Scene {
  setup!: BattleSetup;
  sim!: Sim;
  fx!: Fx;
  chatter!: Chatter;
  selected = 0;
  /** What the player is aiming, or null. */
  aim: Aim | null = null;
  over = false;
  hover: Entity | null = null;

  private stage!: Stage;
  private hud!: Hud;
  private sprites = new Map<number, Phaser.GameObjects.Image>();
  private extras = new Map<number, Phaser.GameObjects.Sprite[]>(); // flags
  private fires = new Map<number, Phaser.GameObjects.Sprite>();
  private shields = new Map<number, Phaser.GameObjects.Image>();
  private flashes = new Map<number, number>();
  /** Back walls of the rooms, each held up by a beam and two posts. */
  private backs: Back[] = [];
  private life!: Life;
  private voids: Phaser.GameObjects.Sprite[] = [];
  private lines!: Phaser.GameObjects.Graphics;
  private guide!: Phaser.GameObjects.Graphics;
  private bars!: Phaser.GameObjects.Graphics;
  private hand!: Phaser.GameObjects.Image;

  private acc = 0;
  private freeze = 0;
  private slowFor = 0;
  private drag: { x: number; y: number } | null = null;
  private lastAim: Aim = { angle: -0.55, power: 0.8 };
  private keyAim = false;
  private queued: Aim | null = null;
  private trail: { x: number; y: number }[] = [];
  /** Seconds of travelling left. The old stronghold rolls away to the left while the next rolls in. */
  private travel = 0;
  private slide = 0;
  private leaving: { o: Phaser.GameObjects.Image; x: number }[] = [];
  private clock = 0;
  /** Until when the monsters on the field are pleased with themselves. */
  private glee = 0;
  private killsThisThrow = 0;
  private breaksThisThrow = 0;
  private grabbedOnce = false;
  /** Everybody who has been thrown out and has not run off the edge of the picture yet. */
  private fled: Fled[] = [];
  /** He has gone to fetch the other half. */
  private encore = false;
  /** How far above its place the next castle still is, when it comes down out of the sky. */
  private high = 0;

  constructor() {
    super('battle');
  }

  init(setup: BattleSetup): void {
    this.setup = setup;
  }

  create(): void {
    // The battlefield is wider than the menus, so everything fits without ever moving the view.
    this.scale.setGameSize(ARENA_W, ARENA_H);
    buildTextures(this);
    // Phaser reuses the scene object between battles, so start from a clean slate.
    for (const map of [this.sprites, this.extras, this.fires, this.shields, this.flashes]) map.clear();
    this.voids = [];
    this.backs = [];
    this.trail = [];
    this.missing = '';
    this.selected = this.acc = this.freeze = this.slowFor = this.clock = this.travel = this.slide = this.glee = 0;
    this.leaving = [];
    this.fled = [];
    this.encore = false;
    this.high = 0;
    this.killsThisThrow = this.breaksThisThrow = 0;
    this.drag = this.queued = this.aim = this.hover = null;
    this.keyAim = this.over = this.grabbedOnce = false;
    this.lastAim = { angle: -0.55, power: 0.8 };

    const { setup } = this;
    this.sim = new Sim(setup);
    this.stage = new Stage(this, setup.region, setup.engine);
    this.fx = new Fx(this);
    this.life = new Life(this, setup.region, setup.seed);
    this.chatter = new Chatter(this, this.sim, this.stage, setup.seed, setup.region);
    this.chatter.arrived();
    this.lines = this.add.graphics().setDepth(DEPTH.world - 2);
    this.guide = this.add.graphics().setDepth(DEPTH.trail);
    this.bars = this.add.graphics().setDepth(DEPTH.fx + 3);
    this.hand = this.add.image(0, 0, 'hand-open').setDepth(DEPTH.fx + 5).setVisible(false);
    this.stage.load(this.sim.ammo[0]);
    this.scene.launch('hud', this);
    this.hud = this.scene.get('hud') as Hud;
    this.bindInput();
    this.syncSprites(1);
    this.panelling();

    const cam = this.cameras.main;
    cam.setRoundPixels(true);
    cam.setSize(ARENA_W, ARENA_H).setScroll(0, -GRASS);
    cam.fadeIn(250, 26, 16, 38);
    audio.song(setup.kind === 'elite' ? 'siege' : setup.kind !== 'boss' ? (`war${setup.region}` as 'war0') : setup.region === 3 ? 'king' : 'boss');
    if (setup.kind === 'boss') audio.boss();
    this.events.once('shutdown', () => {
      this.scene.stop('hud');
      this.scale.setGameSize(VIEW_W, VIEW_H);
    });
  }

  // --- input --------------------------------------------------------------

  /** Pointer position in the world. */
  pointer(p: Phaser.Input.Pointer = this.input.activePointer): { x: number; y: number } {
    const cam = this.cameras.main;
    return { x: p.x + cam.scrollX, y: p.y + cam.scrollY };
  }
  /** Between strongholds: nothing to aim at yet. */
  get moving(): boolean {
    return this.travel > 0 || this.sim.advanceIn !== null;
  }
  private get handReady(): boolean {
    return !this.over && !this.moving && this.sim.dread >= this.sim.grabCost;
  }

  private bindInput(): void {
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      audio.unlock();
      if (this.over || this.moving || p.rightButtonDown() || p.middleButtonDown()) return;
      const at = this.pointer(p);
      if (this.sim.tappable && !this.handTarget(at, true)) {
        this.sim.useAbility(at);
        return;
      }
      if (this.handReady && this.handTarget(at) && this.sim.grab(at)) return;
      if (this.sim.ammo.length === 0 || this.stage.busy || this.queued) {
        if (this.sim.ammo.length === 0 && this.sim.waveTimer !== null && !this.handReady) this.sim.skipWait();
        return;
      }
      this.drag = { x: p.x, y: p.y };
      this.keyAim = false;
      this.lastAim = { ...this.lastAim, power: 0 };
    });
    // Aiming listens to the whole window, so pulling back past the edge of the picture still works.
    const pull = (e: PointerEvent) => {
      if (!this.drag || !e.isPrimary) return;
      const box = this.game.canvas.getBoundingClientRect();
      const dx = this.drag.x - ((e.clientX - box.left) * ARENA_W) / box.width;
      const dy = this.drag.y - ((e.clientY - box.top) * ARENA_H) / box.height;
      const power = Math.min(1, Math.hypot(dx, dy) / MAX_DRAG);
      if (Math.floor(power * 16) !== Math.floor(this.lastAim.power * 16)) audio.creak(power);
      const angle = power > 0.02 ? clamp(Math.atan2(dy, Math.max(dx, 0.01)), AIM_UP, AIM_DOWN) : this.lastAim.angle;
      this.lastAim = { angle, power };
    };
    const release = () => {
      if (this.sim.held) this.sim.release();
      if (!this.drag) return;
      this.drag = null;
      if (this.lastAim.power > 0.08) this.queued = { ...this.lastAim };
    };
    const cancel = () => {
      this.drag = null;
      release();
    };
    window.addEventListener('pointermove', pull);
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', cancel);
    window.addEventListener('blur', cancel);
    this.events.once('shutdown', () => {
      window.removeEventListener('pointermove', pull);
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', cancel);
      window.removeEventListener('blur', cancel);
    });

    const kb = this.input.keyboard;
    if (!kb) return;
    kb.addCapture('UP,DOWN,LEFT,RIGHT,SPACE');
    kb.on('keydown', (e: KeyboardEvent) => {
      audio.unlock();
      if (this.over) return;
      const key = e.key.toLowerCase();
      const n = Number(key);
      if (n >= 1 && n <= this.sim.ammo.length) return this.select(n - 1);
      if (key === 'escape') {
        if (this.drag || this.keyAim) { this.drag = null; this.keyAim = false; } else this.hud.pause();
        return;
      }
      if (key === 'm') return this.hud.toggleSound();
      if (this.moving) return;
      const turn = { arrowup: -0.02, arrowdown: 0.02 }[key];
      const push = { arrowright: 0.02, arrowleft: -0.02 }[key];
      if (turn || push) {
        this.keyAim = true;
        this.lastAim = { angle: clamp(this.lastAim.angle + (turn ?? 0), AIM_UP, AIM_DOWN), power: clamp(this.lastAim.power + (push ?? 0), 0.1, 1) };
        audio.creak(this.lastAim.power);
      } else if (key === ' ' && !e.repeat) {
        if (this.sim.tappable) this.sim.useAbility(this.pointer());
        else if (this.sim.ammo.length === 0) this.sim.skipWait();
        else if (!this.stage.busy && !this.queued) {
          if (this.keyAim) this.queued = { ...this.lastAim };
          this.keyAim = true;
        }
      }
    });
  }

  /** What the hand would grab here. While a monster is in flight only cannonballs count. */
  private handTarget(at: { x: number; y: number }, ballsOnly = false): Entity | null {
    if (at.x < PIVOT.x + 60 && !this.sim.balls.size) return null;
    const e = this.sim.grabbableAt(at);
    return ballsOnly && e?.type !== 'ball' ? null : e;
  }

  select(i: number): void {
    if (this.moving || this.stage.busy || this.queued || i === this.selected || i >= this.sim.ammo.length || this.out(i)) return;
    this.selected = i;
    audio.click();
    this.hud.refreshCards();
    this.stage.load(this.sim.ammo[i]);
  }

  // --- main loop ----------------------------------------------------------

  override update(_t: number, ms: number): void {
    const real = Math.min(ms, 50) / 1000;
    this.clock += real;
    this.slowFor = Math.max(0, this.slowFor - real);
    let dt = real * (save.settings.speed || 1) * (this.slowFor > 0 ? 0.3 : this.ballClose() ? 0.45 : 1);
    if (this.freeze > 0) {
      this.freeze -= real;
      dt = 0;
    }
    if (this.travel > 0) {
      this.roll(real);
      dt = 0;
    }
    if (this.sim.held) this.sim.moveHand(this.pointer());
    this.acc += dt;
    let steps = 0;
    while (this.acc >= STEP) {
      this.acc -= STEP;
      if (++steps > 6) { this.acc = 0; break; } // a slow device drops time rather than spiralling
      this.sim.step();
      this.recordTrail();
    }
    // Abilities also emit events between steps, so always drain.
    for (const e of this.sim.drainEvents()) this.react(e);

    this.returning();
    this.flee(real);
    if (this.queued && this.sim.canThrow && !this.stage.busy && !this.out(this.selected)) this.fire(this.queued);
    this.aim = this.over ? null : this.drag ? this.lastAim : this.queued ?? (this.keyAim ? this.lastAim : null);
    this.stage.wind(this.aim ? this.aim.power : null, this.aim?.angle);
    this.stage.update(real);
    this.syncSprites(this.acc / STEP);
    this.holdBacks();
    this.life.update(real);
    if (!this.over) this.shootDown();
    this.drawGuide();
    this.drawHand(real);
    const calm = !this.over && !this.moving && !this.aim && !this.sim.held && this.sim.shots.size === 0 && !(this.setup.tutorial && this.sim.throwsUsed < 2);
    this.chatter.update(real, calm, !!this.drag || !!this.keyAim);
    this.fx.update(dt || real * 0.1);
    // The band leans in while something is in the air, and goes wild when everything is coming down.
    audio.intensity(this.over ? 0 : clamp(Math.max(this.sim.chain / 25, this.sim.shots.size ? 0.55 : this.aim ? 0.3 : 0.12), 0, 1));
  }

  /** Time bends a little when a cannonball is about to land and could still be caught. */
  private ballClose(): boolean {
    if (!this.handReady) return false;
    for (const b of this.sim.balls.values()) if (!b.returned && b.body.getPosition().x * PPM < PIVOT.x + 240) return true;
    return false;
  }

  private fire(aim: Aim): void {
    this.queued = null;
    this.keyAim = false;
    const slot = this.selected;
    const unit = this.sim.ammo[slot];
    audio.fling(aim.power);
    audio.monster(unit.kind, 'go');
    this.stage.pose('point', 900);
    this.stage.swing(() => {
      this.trail = [];
      this.killsThisThrow = this.breaksThisThrow = 0;
      this.sim.throwMonster(slot, aim.angle, aim.power);
      this.selected = clamp(this.selected, 0, Math.max(0, this.sim.ammo.length - 1));
      this.hud.refreshCards();
      this.hud.threw();
      this.chatter.launched(unit);
      this.fx.puff(RELEASE.x - 6, RELEASE.y + 6, 1);
      this.fx.shake(2 + aim.power * 3, 90);
      this.time.delayedCall(450, () => this.reload());
    });
  }
  private reload(): void {
    if (this.sim.shared && this.out(this.selected)) this.selected = Math.max(0, this.sim.ammo.findIndex((_, i) => !this.out(i)));
    this.stage.load(this.out(this.selected) ? null : this.sim.ammo[this.selected] ?? null);
    this.hud.refreshCards();
  }
  /** Whether somebody is still lying about in the rubble. */
  out(i: number): boolean {
    const u = this.sim.ammo[i] as Unit | undefined;
    return !!u && this.sim.away(u.kind);
  }
  private missing = '';
  /** When there are only a few friends, everybody comes back for another go. */
  private returning(): void {
    if (!this.sim.shared || this.over) return;
    const now = this.sim.ammo.map((_, i) => (this.out(i) ? 1 : 0)).join('');
    if (now === this.missing) return;
    this.missing = now;
    if (!this.stage.busy) this.reload();
  }

  private leadShot(): Shot | undefined {
    let lead: Shot | undefined;
    for (const s of this.sim.shots.values()) if (!lead || (!s.mini && lead.mini)) lead = s;
    return lead;
  }
  private recordTrail(): void {
    const s = this.leadShot();
    if (s && s.sinceImpact < 0 && this.trail.length < 260 && Math.floor(s.age * 60) % 3 === 0) {
      const q = s.body.getPosition();
      this.trail.push({ x: q.x * PPM, y: q.y * PPM });
    }
  }

  // --- moving up ----------------------------------------------------------

  /** The next stronghold has been built out of sight. Hand the old sprites over and roll towards it. */
  private setOff(): void {
    for (const s of [...this.sprites.values(), ...[...this.extras.values()].flat(), ...this.fires.values(), ...this.shields.values()]) this.leaving.push({ o: s, x: s.x });
    for (const map of [this.sprites, this.extras, this.fires, this.shields, this.flashes]) map.clear();
    this.trail = [];
    for (const b of this.backs) this.leaving.push({ o: b.img, x: b.img.x });
    this.backs = [];
    this.chatter.clear();
    this.travel = this.encore ? STAGGER : TRAVEL;
    // One walks back on. One turns the weight of everything over, and lets it down from above, and one was up there already.
    const sky = this.encore && this.falls;
    this.high = sky ? ARENA_H : 0;
    this.slide = sky ? 0 : this.encore ? ARENA_W * 0.7 : ARENA_W;
    if (sky) { if (this.setup.region === 1) audio.gravity('low'); else audio.boss(); }
    this.syncSprites(1);
    this.panelling();
    if (!this.encore) this.life.next();
    this.selected = 0;
    this.hud.refreshCards();
    this.reload();
    audio.stomp();
  }
  /** Whether the second half of this lord comes down out of the sky. */
  private get falls(): boolean { return this.setup.region === 1 || this.setup.region === 2; }
  private roll(dt: number): void {
    this.travel = Math.max(0, this.travel - dt);
    const span = this.encore ? STAGGER : TRAVEL;
    const t = 1 - this.travel / span;
    const before = this.slide;
    if (this.encore) {
      // It comes back by itself, one heavy step at a time, over what is left of the first one.
      const steps = 7;
      const k = t * steps;
      const sky = this.falls;
      if (sky) this.high = Math.round(ARENA_H * (1 - Math.min(1, t * 1.02) ** 1.6));
      else this.slide = Math.round(ARENA_W * 0.7 * (1 - Math.min(1, (Math.floor(k) + Math.min(1, (k % 1) * 1.7)) / steps)));
      if (!sky && Math.floor(k) !== Math.floor((1 - (this.travel + dt) / span) * steps)) { audio.stomp(); this.fx.shake(6, 220); }
      for (const { o } of this.leaving) (o as unknown as { alpha: number }).alpha = Math.max(0, 1 - t * 2);
      if (this.travel > 0) return;
      this.encore = false;
      if (sky) { this.high = 0; audio.slam(); this.fx.shake(9, 420); for (let x = FORT_X + 90; x < FORT_X + FORT_W - 60; x += 70) this.fx.puff(x, GROUND_Y - 3, 1.4); }
      return this.come();
    }
    this.slide = Math.round(ARENA_W * (1 - (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2)));
    for (const { o, x } of this.leaving) o.setX(x + this.slide - ARENA_W);
    this.stage.roll(before - this.slide);
    this.life.roll(this.slide - before);
    this.fx.drift(this.slide - before);
    for (const f of this.fled) f.s.x += this.slide - before;
    if (Math.random() < 0.4) this.fx.puff(PIVOT.x - 40 + Math.random() * 80, GROUND_Y - 3, 0.7);
    if (this.travel <= 0) this.come();
  }
  private come(): void {
    this.leaving.forEach(({ o }) => o.destroy());
    this.leaving = [];
    this.hud.arrive();
    this.chatter.arrived();
  }

  // --- drawing ------------------------------------------------------------

  private syncSprites(alpha: number): void {
    const seen = new Set<number>();
    this.bars.clear();
    for (const e of this.sim.entities()) {
      seen.add(e.id);
      let s = this.sprites.get(e.id);
      if (!s) this.sprites.set(e.id, (s = this.makeSprite(e)));
      const q = e.body.getPosition();
      const x = lerp(e.px, q.x, alpha) * PPM;
      const y = lerp(e.py, q.y, alpha) * PPM;
      s.setPosition(x + this.slide, y - this.high).setRotation(lerp(e.pa, e.body.getAngle(), alpha));
      if (e.type === 'block') this.dressBlock(e, s);
      else if (e.type === 'foe') this.dressFoe(e, s);
      else if (e.type === 'shot') this.dressShot(e, s);
      else this.dressBall(e, s);
      this.dressStatus(e, s);
    }
    for (const [id, s] of this.sprites) {
      if (seen.has(id)) continue;
      s.destroy();
      this.sprites.delete(id);
      for (const map of [this.fires, this.shields]) {
        map.get(id)?.destroy();
        map.delete(id);
      }
      this.extras.get(id)?.forEach((f) => f.destroy());
      this.extras.delete(id);
      this.flashes.delete(id);
    }

    const g = this.lines.clear();
    for (let j = this.sim.world.getJointList(); j; j = j.getNext()) {
      if (j.getType() !== 'rope-joint') continue;
      const [a, b] = [j.getAnchorA(), j.getAnchorB()];
      const [ax, bx] = [a.x * PPM + this.slide, b.x * PPM + this.slide];
      g.lineStyle(3, num(C.ink)).lineBetween(ax, a.y * PPM - this.high, bx, b.y * PPM - this.high);
      g.lineStyle(1, num(C.wood0)).lineBetween(ax, a.y * PPM - this.high, bx, b.y * PPM - this.high);
    }
    const { vortexes, tunnels } = this.sim;
    while (this.voids.length < vortexes.length) this.voids.push(this.add.sprite(0, 0, 'void-0').setDepth(DEPTH.world - 1).play('void'));
    this.voids.forEach((v, i) => {
      const o = vortexes[i];
      v.setVisible(!!o);
      if (!o) return;
      v.setPosition(o.x, o.y).setScale(Math.min(1, (1.7 - o.time) * 5, o.time * 5) * (o.r / 60)).setRotation(this.clock * -3);
      const a = Math.random() * Math.PI * 2;
      this.fx.mote(o.x + Math.cos(a) * o.r, o.y + Math.sin(a) * o.r, -Math.cos(a) * 260, -Math.sin(a) * 260, C.lord0, 0.4, 2);
    });
    for (const t of tunnels) this.fx.puff(t.x, GROUND_Y - 3, 0.7);
  }

  /** Puts a back wall into every room of the stronghold that has just been built. */
  private panelling(): void {
    const parts = [...this.sim.blocks.values()].map((b) => { const q = b.body.getPosition(); return { id: b.id, mat: b.mat, w: b.w, h: b.h, x: q.x * PPM - b.w / 2, y: -q.y * PPM - b.h / 2, shape: b.shape, look: b.look }; });
    this.backs = panels(parts).map((panel) => ({
      panel,
      img: this.add.image(0, 0, backwallTexture(this, panel.mat, panel.w, panel.h, panel.beam % 5)).setDepth(DEPTH.world - 3),
      from: [panel.beam, panel.left, panel.right].map((id) => { const q = this.sim.blocks.get(id)!.body.getPosition(); return { x: q.x * PPM, y: q.y * PPM }; }),
    }));
    this.holdBacks();
  }
  /** A back wall follows its ceiling, and comes down as soon as anything holding it does. */
  private holdBacks(): void {
    this.backs = this.backs.filter((b) => {
      const held = [b.panel.beam, b.panel.left, b.panel.right].map((id) => this.sprites.get(id));
      const [beam] = held;
      const x = beam ? beam.x - this.slide - b.from[0].x : 0;
      const y = beam ? beam.y + this.high - b.from[0].y : 0;
      const up = beam && Math.abs(beam.rotation) < 0.14 && held.every((s, i) => s && Math.abs(s.x - this.slide - b.from[i].x - x) < 9 && Math.abs(s.y + this.high - b.from[i].y - y) < 9);
      if (up) { b.img.setPosition(b.panel.x + b.panel.w / 2 + x + this.slide, -b.panel.y - b.panel.h / 2 + y - this.high).setRotation(beam.rotation); return true; }
      const { x: bx, y: by } = b.img;
      this.fx.puff(bx, by, clamp(Math.sqrt(b.panel.w * b.panel.h) / 34, 0.7, 1.6));
      this.fx.rubble(b.panel.mat, bx, by, b.panel.w, b.panel.h, 0, 0, 0, true);
      b.img.destroy();
      return false;
    });
  }
  /** Monsters can hit whatever happens to be flying past. */
  private shootDown(): void {
    for (const s of this.sim.shots.values()) {
      const q = s.body.getPosition();
      const at = { x: q.x * PPM, y: q.y * PPM };
      const hit = this.life.hit(at.x, at.y);
      if (!hit) continue;
      this.sim.windfall(at, hit.worth);
      this.fx.explosion(at.x, at.y, 26);
      this.fx.shake(4, 160);
      audio.boom();
      this.popup(at.x, at.y - 24, hit.word, C.gold0, 2);
      this.stage.pose('cheer', 1200);
    }
  }

  private makeSprite(e: Entity): Phaser.GameObjects.Image {
    if (e.type === 'block') {
      if (e.flag) {
        const f = this.add.sprite(0, 0, 'flag-0').setOrigin(1.5 / 20, 1).setDepth(DEPTH.world - 1);
        this.extras.set(e.id, [f.play({ key: 'flag', startFrame: e.id % 4 })]);
      }
      return this.add.image(0, 0, 'puff-0').setDepth(DEPTH.world);
    }
    if (e.type === 'foe') {
      const img = this.add.image(0, 0, `${e.kind}-idle`).setDepth(DEPTH.world + 1);
      return img.setOrigin(0.5, (img.height - FOES[e.kind].h / 2) / img.height);
    }
    if (e.type === 'ball') return this.add.image(0, 0, 'cannonball').setDepth(DEPTH.shot + 2);
    const evolved = e.level === 3 ? '3' : '';
    return this.add.image(0, 0, e.kind === 'bones' && e.mini ? 'bone' : e.mini ? `${e.kind}-mini` : `${e.kind}${evolved}-fly`).setDepth(DEPTH.shot);
  }

  private dressBlock(e: Block, s: Phaser.GameObjects.Image): void {
    s.setTexture(blockTexture(this, e.mat, e.w, e.h, damageStage(e.hp, e.maxHp), e.id % 3, this.setup.region, e.shape, e.look));
    const flag = this.extras.get(e.id)?.[0];
    flag?.setPosition(s.x + Math.sin(s.rotation) * (e.h / 2), s.y - Math.cos(s.rotation) * (e.h / 2)).setRotation(s.rotation);
    if (e.mat === 'ward' && Math.random() < 0.2) this.fx.mote(s.x + (Math.random() - 0.5) * 16, s.y, 0, -30, C.glass0, 0.6, 1);
  }

  private dressFoe(f: Foe, s: Phaser.GameObjects.Image): void {
    const pose = this.chatter.pose(f);
    s.setTexture(`${f.kind}-${pose}`);
    // Laughing shakes the whole hero.
    if (pose === 'laugh') s.y -= Math.abs(Math.sin(this.clock * 16 + f.id)) * 3;
    else if (pose === 'worry' || pose === 'panic') s.x += Math.sin(this.clock * 55 + f.id) * (pose === 'panic' ? 1 : 0.6);
    let bubble = this.shields.get(f.id);
    if (f.shield && !bubble) this.shields.set(f.id, (bubble = this.add.image(0, 0, 'shield').setDepth(DEPTH.world + 2)));
    bubble?.setVisible(f.shield).setPosition(s.x, s.y).setScale(1 + Math.sin(this.clock * 5) * 0.04);
    const boss = FOES[f.kind].boss;
    if (!boss && f.hp < f.maxHp) {
      this.bars.fillStyle(num(C.ink)).fillRect(s.x - 11, s.y - f.h / 2 - 10, 22, 5);
      this.bars.fillStyle(num(C.imp1)).fillRect(s.x - 10, s.y - f.h / 2 - 9, Math.max(1, (20 * f.hp) / f.maxHp), 3);
    }
  }

  private dressShot(shot: Shot, s: Phaser.GameObjects.Image): void {
    const v = shot.body.getLinearVelocity();
    const flying = shot.sinceImpact < 0;
    const evolved = shot.level === 3 ? '3' : '';
    if (!shot.mini) s.setTexture(shot.phasing ? 'ghost-phase' : `${shot.kind}${evolved}-${flying ? 'fly' : this.glee > this.clock ? 'happy' : shot.sinceImpact < 0.7 ? 'hurt' : 'idle'}`);
    s.setAlpha(shot.phasing ? 0.75 : 1);
    const bone = shot.mini && shot.kind === 'bones';
    if (shot.kind === 'ghost') s.setRotation(clamp(v.x * 0.012, -0.4, 0.4));
    else if (flying && !bone) s.setRotation(shot.kind === 'bat' ? Math.atan2(v.y, v.x) * 0.5 : Math.atan2(v.y, v.x) * 0.7);
    if (flying && !bone) {
      const stretch = Math.min(0.25, Math.hypot(v.x, v.y) / 180);
      s.setScale(1 + stretch, 1 - stretch * 0.7);
    } else s.setScale(lerp(s.scaleX, 1, 0.25), lerp(s.scaleY, 1, 0.25));
    const { x, y } = s;
    if (shot.kind === 'imp') {
      this.fx.mote(x, y - 10, (Math.random() - 0.5) * 50, -40 * Math.random(), Math.random() < 0.5 ? C.gold0 : C.imp0, 0.3, 2, 60);
      // Blink faster and faster as the fuse runs down.
      if (shot.fuse > 0 && Math.floor(shot.fuse * (shot.fuse < 0.4 ? 24 : 10)) % 2) this.flashes.set(shot.id, 1);
    } else if (shot.phasing) this.fx.mote(x, y + (Math.random() - 0.5) * 18, -20, 0, C.glass1, 0.45, 2);
    else if (flying && Math.random() < (shot.mini ? 0.3 : 0.8)) {
      const colors = TRAIL[shot.kind] ?? [C.cream0];
      this.fx.mote(x + (Math.random() - 0.5) * 8, y + (Math.random() - 0.5) * 8, 0, 14, colors[Math.floor(Math.random() * colors.length)], 0.4, shot.mini ? 1 : 2, 40);
    }
    if (shot.raining) this.fx.mote(x, y, (Math.random() - 0.5) * 60, 60, C.imp0, 0.6, 2, 400);
  }

  private dressBall(b: Ball, s: Phaser.GameObjects.Image): void {
    this.fx.mote(s.x, s.y, 0, 0, b.returned ? C.lord0 : C.cream3, 0.4, 2);
    s.setScale(1.15 + Math.sin(this.clock * 18) * 0.12);
  }

  private dressStatus(e: Entity, s: Phaser.GameObjects.Image): void {
    if (e.type === 'block' || e.type === 'foe') {
      let fire = this.fires.get(e.id);
      if (e.burn > 0) {
        if (!fire) this.fires.set(e.id, (fire = this.add.sprite(0, 0, 'fire-0').setOrigin(0.5, 0.9).setDepth(DEPTH.world + 3).play({ key: 'fire', startFrame: e.id % 4 })));
        const wide = Math.abs(Math.cos(s.rotation)) * e.w + Math.abs(Math.sin(s.rotation)) * e.h;
        const tall = Math.abs(Math.sin(s.rotation)) * e.w + Math.abs(Math.cos(s.rotation)) * e.h;
        fire.setVisible(true).setPosition(s.x, s.y + tall / 2).setScale(clamp(wide / 16, 0.8, 4), clamp(tall / 20, 0.9, 2.6));
        if (Math.random() < 0.12) this.fx.mote(s.x + (Math.random() - 0.5) * wide, s.y - tall / 2, (Math.random() - 0.5) * 20, -50, C.imp0, 0.7, 1);
      } else fire?.setVisible(false);
    }
    if (e.type === 'foe' && e.dazed && Math.random() < 0.25) {
      const a = this.clock * 7 + Math.random() * 0.6;
      this.fx.mote(s.x + Math.cos(a) * 13, s.y - e.h / 2 - 8 + Math.sin(a) * 4, 0, 0, C.gold0, 0.25, 2);
    }
    const f = this.flashes.get(e.id) ?? 0;
    if (f > 0) {
      this.flashes.set(e.id, f - 1);
      s.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    } else if (e.frozen > 0) s.setTint(0x8fe6ff).setTintMode(Phaser.TintModes.MULTIPLY);
    else if (e === this.sim.held || (e === this.hover && this.handReady)) s.setTint(0xe0b0ff).setTintMode(Phaser.TintModes.MULTIPLY);
    else s.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
  }

  private drawGuide(): void {
    const g = this.guide.clear();
    g.fillStyle(num(C.cream0), 0.4);
    for (const d of this.trail) g.fillRect(Math.round(d.x), Math.round(d.y), 2, 2);
    // Whoever sails over the top of the screen gets a marker there.
    for (const s of this.sim.shots.values()) {
      const q = s.body.getPosition();
      const y = 8 - GRASS;
      if (s.mini || q.y * PPM > y - 24) continue;
      const x = clamp(q.x * PPM, 14, ARENA_W - 14);
      g.fillStyle(num(C.ink)).fillTriangle(x, y - 4, x - 13, y + 17, x + 13, y + 17).fillStyle(num(C.gold1)).fillTriangle(x, y + 1, x - 8, y + 14, x + 8, y + 14);
    }
    const { aim } = this;
    if (!aim || aim.power < 0.08) return;
    const v = launchSpeed(aim.power, this.setup.mods.launch * ENGINES[this.setup.engine].speed);
    const fall = GRAVITY * this.sim.gravityFactor;
    for (let i = 1; i <= 20; i++) {
      const t = i * 0.055;
      const x = RELEASE.x + Math.cos(aim.angle) * v * t * PPM;
      const y = RELEASE.y + (Math.sin(aim.angle) * v * t + (fall * t * t) / 2) * PPM;
      if (y > GROUND_Y) break;
      const size = i < 7 ? 5 : i < 14 ? 4 : 3;
      g.fillStyle(num(C.ink), 1).fillRect(Math.round(x) - 1, Math.round(y) - 1, size + 2, size + 2);
      g.fillStyle(num(aim.power > 0.97 ? C.imp0 : C.cream0), 1).fillRect(Math.round(x), Math.round(y), size, size);
    }
    if (this.drag) {
      const a = this.pointer({ x: this.drag.x, y: this.drag.y } as Phaser.Input.Pointer);
      const b = this.pointer();
      g.lineStyle(2, num(C.gold0), 0.6).lineBetween(a.x, a.y, b.x, b.y).strokeCircle(a.x, a.y, 6);
    }
  }

  private drawHand(dt: number): void {
    const { held } = this.sim;
    const at = this.pointer();
    this.hover = null;
    if (held) {
      const s = this.sprites.get(held.id);
      this.hand.setVisible(true).setTexture('hand-grab').setPosition(s?.x ?? at.x, (s?.y ?? at.y) - 6).setRotation(0).setAlpha(1);
      const v = held.body.getLinearVelocity();
      audio.hold(clamp(Math.hypot(v.x, v.y) / 30, 0, 1));
      this.stage.pose('cast', 200);
      const { lord } = this.stage;
      for (let i = 0; i < 3; i++) {
        const k = Math.random();
        this.fx.mote(lerp(lord.x + 10, this.hand.x, k), lerp(lord.y - 40, this.hand.y, k) - Math.sin(k * Math.PI) * 40, 0, -10, i ? C.lord1 : C.lord0, 0.35, 2);
      }
      return;
    }
    if (this.handReady && !this.drag && !this.input.activePointer.wasTouch) this.hover = this.handTarget(at, !!this.sim.tappable);
    const target = this.hover && this.sprites.get(this.hover.id);
    this.hand.setVisible(!!target);
    if (target) {
      const y = target.y - 26 + Math.sin(this.clock * 6) * 3;
      const k = Math.min(1, dt * 25);
      const near = Phaser.Math.Distance.Between(this.hand.x, this.hand.y, target.x, y) < 160;
      this.hand.setTexture('hand-ready').setAlpha(0.9).setPosition(near ? lerp(this.hand.x, target.x, k) : target.x, near ? lerp(this.hand.y, y, k) : y);
    }
  }

  // --- reactions ----------------------------------------------------------

  private react(e: SimEvent): void {
    const { fx } = this;
    switch (e.t) {
      case 'launch':
        if (e.echo) { audio.fling(0.5); fx.ring(e.x, e.y, 22, C.lord0); }
        break;
      case 'impact': {
        audio.hit(e.mat, e.force);
        if (e.force > 11) fx.puff(e.x, e.y, Math.min(1.5, 0.4 + e.force / 40));
        if (e.force > 24) {
          fx.shake(Math.min(6, e.force / 7), 100);
          const s = this.leadShot();
          if (s) { this.sprites.get(s.id)?.setScale(0.7, 1.3); if (!s.mini) audio.monster(s.kind, 'bonk'); }
        }
        break;
      }
      case 'crack':
        this.flashes.set(e.id, 2);
        break;
      case 'break':
        this.breaksThisThrow++;
        if (e.crumbled) {
          // Ruins settling: dust and pebbles, not a second round of fireworks.
          fx.puff(e.x, e.y, clamp(Math.sqrt(e.w * e.h) / 26, 0.6, 1.6));
          fx.rubble(e.mat, e.x, e.y, e.w, e.h, e.angle, e.vx, e.vy, false);
          audio.rumble();
          break;
        }
        audio.shatter(e.mat);
        if (e.eaten) fx.burst(e.x, e.y, 6, [C.gold0, C.gold1], 90);
        else fx.rubble(e.mat, e.x, e.y, e.w, e.h, e.angle, e.vx, e.vy, e.split);
        if (e.mat !== 'glass') fx.puff(e.x, e.y, clamp(Math.sqrt(e.w * e.h) / 22, 0.8, 2));
        if (e.mat === 'ward') { fx.ring(e.x, e.y, 90, C.glass0); fx.shake(9, 300); this.freeze = 0.1; this.hud.shout('WARD BROKEN!', C.glass1); }
        fx.shake(clamp((e.w * e.h) / 500, 1.5, 4), 70);
        break;
      case 'explode':
        audio.boom();
        fx.explosion(e.x, e.y, e.r);
        fx.shake(13, 340);
        if (this.freeze <= 0) this.freeze = 0.05;
        fx.flash(80, 255, 240, 160);
        break;
      case 'ability':
        this.onAbility(e);
        break;
      case 'solid':
        audio.scream();
        fx.ring(e.x, e.y, 80, C.ghost0);
        fx.burst(e.x, e.y, 14, [C.ghost0, C.ghost2, C.glass1], 160, 0);
        break;
      case 'zap':
        audio.zap(e.points.length);
        fx.lightning(e.points);
        fx.flash(50, 200, 230, 255);
        break;
      case 'quake':
        audio.slam();
        fx.quake(e.x, e.y, e.r);
        fx.shake(9, 260);
        break;
      case 'erupt':
        audio.erupt();
        fx.quake(e.x, e.y, e.r);
        fx.shake(12, 320);
        for (let i = 0; i < 24; i++) fx.mote(e.x + (Math.random() - 0.5) * e.r, e.y, (Math.random() - 0.5) * 120, -160 - Math.random() * 260, [C.dirt0, C.dirt1, C.wood2][i % 3], 1, 3, 520);
        break;
      case 'splinters':
        fx.burst(e.x, e.y, 12, [C.glass0, C.glass1], 260, 0, 0.35);
        break;
      case 'ignite':
        audio.burn();
        this.chatter.burning(e.id);
        break;
      case 'freeze':
        audio.freeze();
        fx.ring(e.x, e.y, e.r, C.glass0);
        fx.burst(e.x, e.y, 40, [C.glass0, C.glass1, '#ffffff'], e.r * 3, 0, 0.6);
        break;
      case 'hurt':
        this.flashes.set(e.id, 4);
        this.popup(e.x, e.y - 14, String(e.amount), e.crit ? C.gold0 : C.cream0, e.crit ? 2 : 1);
        this.chatter.hurt(e.id);
        break;
      case 'immune':
        audio.denied();
        this.popup(e.x, e.y - 24, 'WARDED', C.glass1, 1);
        break;
      case 'kill':
        this.onKill(e);
        break;
      case 'poof':
        audio.poof();
        fx.puff(e.x, e.y, e.mini ? 0.9 : 1.4);
        if (e.kind === 'mole' && !e.mini) audio.dig();
        break;
      case 'settled':
        this.onThrowDone();
        break;
      case 'gold':
        audio.coin(e.chain);
        if (e.amount >= 25) this.popup(e.x, e.y, `+${e.amount}`, C.gold1, e.amount >= 60 ? 2 : 1);
        this.hud.earned(e.chain);
        break;
      case 'refund':
        audio.reveal(1);
        this.popup(e.x, e.y - 20, 'BACK FOR MORE!', C.slime0, 2);
        this.hud.refreshCards();
        if (!this.stage.busy) this.reload();
        break;
      case 'shield':
        audio.shieldUp();
        fx.ring(e.x, e.y, 26, C.blue0);
        break;
      case 'unshield':
        audio.shieldBreak();
        fx.burst(e.x, e.y, 16, [C.blue0, C.ghost0], 180, 0);
        break;
      case 'repair':
        audio.repair();
        fx.burst(e.x, e.y, 8, [C.gold0, C.steel0], 70, -60);
        break;
      case 'blink':
        audio.blink();
        for (const p of [e.from, e.to]) { fx.ring(p.x, p.y, 24, C.lord0); fx.burst(p.x, p.y, 12, [C.lord0, C.blue0], 110, 0); }
        break;
      case 'arrow':
        audio.arrow();
        fx.streak(e.from, e.to, C.cream0);
        if (e.hit) this.popup(e.to.x, e.to.y - 14, 'OUCH!', C.coral, 1);
        break;
      case 'cannon':
        audio.cannon();
        audio.warn();
        fx.puff(e.x - 14, e.y - 14, 1.6);
        this.hud.shout(this.handReady ? 'INCOMING! GRAB THE CANNONBALL!' : 'INCOMING!', C.imp0);
        break;
      case 'engineHit':
        audio.boom();
        fx.explosion(e.x, e.y, 60);
        fx.shake(14, 400);
        fx.flash(140, 255, 60, 60);
        this.stage.pose('sulk', 1200);
        this.stage.jolt();
        break;
      case 'grab':
        audio.grab();
        fx.ring(e.x, e.y, 34, C.lord0);
        this.chatter.grabbed();
        if (!this.grabbedOnce) { this.grabbedOnce = true; this.hud.grabbed(); }
        break;
      case 'fling':
        if (e.speed > 6) { audio.hurl(clamp(e.speed / 40, 0, 1)); fx.ring(e.x, e.y, 26, C.lord0); }
        break;
      case 'heart':
        audio.heart(e.delta > 0);
        this.hud.heart(e.delta);
        if (e.delta < 0) fx.shake(8, 250);
        break;
      case 'saved':
        this.hud.shout('THE PHOENIX TAKES THE BLAME!', C.imp0);
        break;
      case 'wave':
        audio.wave();
        this.hud.shout(`WAVE ${e.n}`, C.cream0);
        this.selected = 0;
        this.hud.refreshCards();
        this.reload();
        break;
      case 'cleared':
        this.drag = this.queued = null;
        this.keyAim = false;
        audio.crown(2);
        this.stage.pose('cheer', 2400);
        if (!this.encore) this.hud.shout(e.left > 1 ? `IT IS DOWN! ${e.left} MORE BEHIND IT` : 'It is down! One more behind it', C.gold1);
        break;
      case 'advance':
        this.setOff();
        break;
      case 'dodge':
        audio.swoop();
        fx.puff(e.x, e.y + 10, 1);
        this.popup(e.x, e.y - 24, 'DODGED!', C.lord0, 2);
        this.chatter.dodged(e.id);
        break;
      case 'clang':
        audio.hit('iron', 30);
        fx.burst(e.x, e.y, 10, [C.gold0, '#ffffff'], 200, 0, 0.3);
        this.popup(e.x, e.y - 24, 'CLANG!', C.steel0, 1);
        break;
      case 'snack':
        audio.repair();
        fx.burst(e.x, e.y, 8, [C.slime0, C.slime1], 60, -60);
        this.popup(e.x, e.y - 20, 'YUM!', C.slime0, 1);
        break;
      case 'dong':
        audio.dong();
        fx.ring(e.x, e.y, e.r, C.gold0);
        fx.shake(4, 200);
        this.popup(e.x, e.y + 20, 'DONG!', C.gold1, 2);
        this.chatter.rang(e.ids);
        break;
      case 'free':
        audio.reveal(1);
        this.popup(e.x, e.y - 20, 'FREEDOM!', C.slime0, 2);
        this.release(e.x, e.y);
        break;
      case 'song':
        audio.lute();
        this.popup(e.x, e.y - 22, 'LA LA LA!', C.lord0, 1);
        break;
      case 'honk':
        audio.honk();
        this.popup(e.x, e.y - 16, 'HONK!', C.cream0, 2);
        break;
      case 'tax':
        audio.buy();
        this.popup(e.x, e.y - 24, `TAXED ${e.amount} GOLD`, C.coral, 2);
        break;
      case 'spill':
        audio.ignite();
        fx.ring(e.x, e.y, e.r, C.imp0);
        fx.burst(e.x, e.y, 30, [C.gold0, C.imp0, C.imp1], e.r * 3, 60, 0.6);
        break;
      case 'gravity':
        audio.gravity(e.factor < 1 ? 'low' : e.factor > 1 ? 'high' : 'normal');
        this.hud.shout(e.factor < 1 ? 'GRAVITY HALVED!' : e.factor > 1 ? 'GRAVITY RAISED!' : 'GRAVITY RESTORED', C.lord0);
        break;
      case 'getup':
        this.encore = true;
        audio.boss();
        fx.puff(e.x, e.y, 2.4);
        fx.shake(7, 500);
        this.throwOut(e.kind, e.x, e.y, 14);
        break;
      case 'march':
        audio.stomp();
        fx.shake(6, 900);
        break;
      case 'phase':
        audio.boss();
        this.hud.shout('"GUARDS! MY OTHER GUARDS!"', C.gold1);
        break;
      case 'won':
        this.finish(true);
        break;
      case 'lost':
        this.finish(false);
        break;
    }
  }

  private onAbility(e: Extract<SimEvent, { t: 'ability' }>): void {
    const { fx } = this;
    const show = (color: string, sound: () => void) => { sound(); fx.ring(e.x, e.y, e.r, color); };
    switch (e.kind) {
      case 'slime': return show(C.slime0, () => audio.split());
      case 'bones': return show(C.cream0, () => audio.bones());
      case 'ghost': return show(C.glass1, () => audio.phase(false));
      case 'golem': return show(C.cream2, () => audio.slam());
      case 'bat': return show(C.lord0, () => audio.swoop());
      case 'cinder':
        fx.burst(e.x, e.y, 34, [C.gold0, C.imp0, C.imp1], e.r * 3, 60, 0.6);
        return show(C.imp0, () => audio.ignite());
      case 'gulp': return show(C.lord0, () => audio.vortex());
      case 'mole': return show(C.wood0, () => audio.dig());
      case 'mimic': return show(C.gold1, () => audio.chomp());
      default:
    }
  }

  private onKill(e: Extract<SimEvent, { t: 'kill' }>): void {
    audio.kill();
    this.killsThisThrow++;
    this.glee = this.clock + 1.2;
    this.stage.glad(1.2);
    const cheering = this.leadShot()?.kind ?? this.sim.ammo[this.selected]?.kind;
    if (cheering) audio.monster(cheering, 'yay');
    const boss = FOES[e.kind].boss;
    this.freeze = Math.max(this.freeze, boss ? 0.25 : e.last ? 0.12 : 0.04);
    this.fx.puff(e.x, e.y, boss ? 3 : 1.6);
    this.fx.ring(e.x, e.y, boss ? 140 : 32, C.cream0);
    this.throwOut(e.kind, e.x, e.y, e.vx, e.last || this.sim.kills === 1, boss);
    if (e.last) this.slowFor = boss ? 1.8 : 1.1;
    else if (!boss) this.stage.pose('cheer', 1100);
    this.chatter.out(e);
  }
  /** Nobody is harmed. They come out of the building, land in the grass, get up, and go home. */
  private throwOut(kind: FoeKind, x: number, y: number, vx: number, sure = false, stays = false): void {
    const { h } = FOES[kind];
    const s = this.add.image(x, y, `${kind}-panic`).setDepth(DEPTH.fx + 2);
    const at = clamp(x + 50 + vx * 7, PIVOT.x + 150, ARENA_W - 90);
    const up = 340 + Math.random() * 90;
    const drop = Math.max(0, GROUND_Y - h / 2 - y);
    const time = (up + Math.sqrt(up * up + 2 * FALL * drop)) / FALL;
    this.fled.push({ s, sure, stays, vx: (at - x) / time, vy: -up, turn: (Math.random() < 0.5 ? -1 : 1) * (2 * Math.PI * (drop > 160 ? 2 : 1) + Math.PI / 2) / time, state: 'air', t: 0, pace: 250 + Math.random() * 110, who: { runner: true, kind, x, y, h, gone: false } });
  }
  private flee(dt: number): void {
    for (const f of this.fled) {
      const { s, who } = f;
      const floor = GROUND_Y - who.h / 2 - 2;
      f.t += dt;
      if (f.state === 'air') {
        f.vy += FALL * dt;
        s.x += f.vx * dt;
        s.y += f.vy * dt;
        s.rotation += f.turn * dt;
        if (s.y >= floor && f.vy > 0) {
          f.state = 'down';
          f.t = 0;
          s.setTexture(`${who.kind}-dizzy`).setRotation(Math.sign(f.turn) * Math.PI / 2).setY(GROUND_Y - FOES[who.kind].w / 2);
          this.fx.puff(s.x, GROUND_Y - 4, 1.1);
          audio.stomp();
        }
      } else if (f.state === 'down') {
        if (f.t > (f.stays ? 1.1 : 0.55)) { f.state = f.stays ? 'sits' : 'run'; f.t = 0; s.setRotation(0).setY(floor); if (!f.stays) { s.setTexture(`${who.kind}-panic`).setFlipX(true); this.chatter.running(who, f.sure); } }
      } else if (f.state === 'run') {
        // A hop to get going, and then as fast as their legs will go.
        s.x += f.pace * Math.min(1, f.t * 2.5) * dt;
        s.y = floor - Math.abs(Math.sin(f.t * 15)) * 6 - (f.t < 0.3 ? Math.sin((f.t / 0.3) * Math.PI) * 16 : 0);
        s.rotation = 0.12 + Math.sin(f.t * 15) * 0.06;
        if (Math.random() < 0.12) this.fx.puff(s.x - 10, GROUND_Y - 3, 0.4);
      }
      who.x = s.x;
      who.y = s.y;
      who.gone = s.x > ARENA_W + 40;
      if (who.gone) s.destroy();
    }
    this.fled = this.fled.filter((f) => !f.who.gone);
  }
  private onThrowDone(): void {
    if (this.over || this.moving) return;
    this.chatter.threw(this.killsThisThrow, this.breaksThisThrow);
  }

  /** One small bird, off to tell everybody. */
  private release(x: number, y: number): void {
    const bird = this.add.graphics({ x, y }).setDepth(DEPTH.fx + 3);
    let t = 0;
    this.tweens.add({ targets: bird, x: x + 260, y: y - 420, duration: 2200, ease: 'Sine.In', onComplete: () => bird.destroy(), onUpdate: () => {
      const up = Math.floor(t++ / 5) % 2;
      bird.clear().fillStyle(num(C.ink)).fillRect(-6, -5, 14, 10).fillStyle(num(C.gold1)).fillRect(-5, -4, 10, 8).fillStyle(num(C.imp0)).fillRect(5, -2, 3, 2)
        .fillStyle(num(C.ink)).fillRect(2, -2, 2, 2).fillStyle(num(C.gold0)).fillRect(-4, up ? -10 : 0, 6, 6);
    } });
  }
  private popup(x: number, y: number, str: string, color: string, scale: number): void {
    const t = text(this, x, Math.max(48 - GRASS, y - 8), str, scale, color).setOrigin(0.5).setDepth(DEPTH.fx + 4);
    this.tweens.add({ targets: t, y: t.y - 32, duration: 900, ease: 'Cubic.Out', onComplete: () => t.destroy() });
  }
  private finish(won: boolean): void {
    this.over = true;
    this.drag = this.queued = null;
    this.keyAim = false;
    this.chatter.clear();
    this.stage.load(null);
    audio.intensity(0);
    this.stage.pose(won ? 'cheer' : 'sulk', 600000);
    if (won) audio.win();
    else audio.lose();
    const { sim } = this;
    const done = () => finishBattle(this, {
      won, hearts: Math.max(0, sim.hearts), gold: sim.gold, waves: sim.wave, throws: sim.throwsUsed,
      bestChain: sim.bestChain, blocks: sim.broken, kills: sim.kills, handFlings: sim.handFlings,
    });
    // The story simply goes on, once the dust has had a moment to settle.
    if (this.setup.story) this.time.delayedCall(won ? 4000 : 1500, () => { this.hud.leave(won ? 900 : 1500); this.cameras.main.fadeOut(won ? 900 : 1500, 26, 16, 38).once('camerafadeoutcomplete', done); });
    else this.time.delayedCall(won ? 1600 : 1000, () => this.hud.results(won, done));
  }
  get title(): string {
    return this.sim.blueprint.name;
  }
  get place(): string {
    return REGIONS[this.setup.region].name;
  }
}
