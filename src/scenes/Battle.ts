import Phaser from 'phaser';
import { C, num } from '../art/palette';
import { audio } from '../audio/audio';
import { FORT_X, GRAVITY, GROUND_Y, HORIZON, MAX_DRAG, PIVOT, PPM, RELEASE, STEP, VIEW_H, VIEW_W } from '../config';
import type { BattleSetup } from '../run/types';
import { finishBattle } from '../run/flow';
import { Battle as Sim, damageStage, launchSpeed, type Ball, type Block, type Entity, type Foe, type Shot, type SimEvent } from '../sim/battle';
import { ENGINES, FOES, REGIONS, type MonsterKind } from '../sim/defs';
import { save } from '../store';
import { DEPTH, Fx, text } from './fx';
import type { Hud } from './Hud';
import { Stage } from './stage';
import { blockTexture, buildTextures } from './textures';

const KILL_LINES = ['EVICTED!', 'OUT YOU GO!', 'MIND THE GAP!', 'NO REFUNDS!', 'TELL YOUR FRIENDS!', 'LEASE TERMINATED!', 'FORWARDING ADDRESS: DOWN!'];
const MISS_LINES = ['THAT WAS A WARNING SHOT.', 'THE WIND DID THAT.', 'NEARLY. SORT OF.', 'I MEANT TO DO THAT.'];
const pickLine = (lines: string[]) => lines[Math.floor(Math.random() * lines.length)];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = Phaser.Math.Clamp;

export interface Aim { angle: number; power: number }
const TRAIL: Partial<Record<MonsterKind, string[]>> = {
  slime: [C.slime1, C.slime0], ghost: [C.ghost2, C.ghost1], golem: [C.cream3, C.cream2], bat: [C.plum, C.lord1], cinder: [C.imp0, C.gold1, C.imp1],
  frost: [C.glass0, C.glass1], zapp: [C.gold0, C.blue0], gulp: [C.lord1, C.lord3], mole: [C.wood1, C.wood2], bones: [C.cream0], mimic: [C.gold1, C.gold0],
};

export class Battle extends Phaser.Scene {
  setup!: BattleSetup;
  sim!: Sim;
  fx!: Fx;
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
  private voids: Phaser.GameObjects.Sprite[] = [];
  private lines!: Phaser.GameObjects.Graphics;
  private guide!: Phaser.GameObjects.Graphics;
  private bars!: Phaser.GameObjects.Graphics;
  private hand!: Phaser.GameObjects.Image;
  private bubble: Phaser.GameObjects.Container | null = null;

  private acc = 0;
  private freeze = 0;
  private slowFor = 0;
  private drag: { x: number; y: number } | null = null;
  private lastAim: Aim = { angle: -0.55, power: 0.8 };
  private keyAim = false;
  private queued: Aim | null = null;
  private trail: { x: number; y: number }[] = [];
  private camX = 0;
  private camY = 0;
  private lingerUntil = 0;
  private panBy = 0;
  private lookAt: { x: number; y: number } | null = null;
  private intro = 0;
  private clock = 0;
  private killsThisThrow = 0;
  private breaksThisThrow = 0;
  private grabbedOnce = false;
  private panDrag: number | null = null;

  constructor() {
    super('battle');
  }

  init(setup: BattleSetup): void {
    this.setup = setup;
  }

  create(): void {
    buildTextures(this);
    // Phaser reuses the scene object between battles, so start from a clean slate.
    for (const map of [this.sprites, this.extras, this.fires, this.shields, this.flashes]) map.clear();
    this.voids = [];
    this.trail = [];
    this.selected = this.acc = this.freeze = this.slowFor = this.clock = this.lingerUntil = this.panBy = 0;
    this.killsThisThrow = this.breaksThisThrow = 0;
    this.drag = this.queued = this.bubble = this.aim = this.hover = this.lookAt = this.panDrag = null;
    this.keyAim = this.over = this.grabbedOnce = false;
    this.lastAim = { angle: -0.55, power: 0.8 };

    const { setup } = this;
    this.sim = new Sim(setup);
    this.stage = new Stage(this, setup.region, setup.engine, this.sim.width);
    this.fx = new Fx(this);
    this.lines = this.add.graphics().setDepth(DEPTH.world - 2);
    this.guide = this.add.graphics().setDepth(DEPTH.trail);
    this.bars = this.add.graphics().setDepth(DEPTH.fx + 3);
    this.hand = this.add.image(0, 0, 'hand-open').setDepth(DEPTH.fx + 5).setVisible(false);
    this.stage.load(this.sim.ammo[0]);
    this.scene.launch('hud', this);
    this.hud = this.scene.get('hud') as Hud;
    this.bindInput();
    this.syncSprites(1);

    const cam = this.cameras.main;
    cam.setRoundPixels(true);
    // Open on the fortress, then glide back to the engine.
    this.intro = 2.1;
    this.camX = clamp(this.sim.width - VIEW_W + 90, 0, 4000);
    this.camY = 0;
    cam.setScroll(this.camX, -HORIZON);
    cam.fadeIn(250, 26, 16, 38);
    audio.song(setup.kind === 'boss' ? 'boss' : (`region${setup.region}` as 'region0'));
    if (setup.kind === 'boss') audio.boss();
    this.events.once('shutdown', () => this.scene.stop('hud'));
  }

  // --- input --------------------------------------------------------------

  /** Pointer position in the world. */
  pointer(p: Phaser.Input.Pointer = this.input.activePointer): { x: number; y: number } {
    const cam = this.cameras.main;
    return { x: p.x + cam.scrollX, y: p.y + cam.scrollY };
  }
  private get handReady(): boolean {
    return !this.over && this.sim.dread >= this.sim.grabCost;
  }

  private bindInput(): void {
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      audio.unlock();
      if (this.over) return;
      this.intro = 0;
      if (p.rightButtonDown() || p.middleButtonDown()) {
        this.panDrag = p.x;
        return;
      }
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
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (this.panDrag === null) return;
      this.pan(this.panDrag - p.x);
      this.panDrag = p.x;
    });
    // Aiming listens to the whole window, so pulling back past the edge of the picture still works.
    const pull = (e: PointerEvent) => {
      if (!this.drag || !e.isPrimary) return;
      const box = this.game.canvas.getBoundingClientRect();
      const dx = this.drag.x - ((e.clientX - box.left) * VIEW_W) / box.width;
      const dy = this.drag.y - ((e.clientY - box.top) * VIEW_H) / box.height;
      const power = Math.min(1, Math.hypot(dx, dy) / MAX_DRAG);
      if (Math.floor(power * 16) !== Math.floor(this.lastAim.power * 16)) audio.creak(power);
      const angle = power > 0.02 ? clamp(Math.atan2(dy, Math.max(dx, 0.01)), -1.5, 0.3) : this.lastAim.angle;
      this.lastAim = { angle, power };
    };
    const release = () => {
      this.panDrag = null;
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
    this.input.on('wheel', (_p: unknown, _o: unknown, dx: number, dy: number) => this.pan((Math.abs(dx) > Math.abs(dy) ? dx : dy) * 0.6));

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
      if (key === 'a') return this.pan(-60);
      if (key === 'd') return this.pan(60);
      if (key === 'm') return this.hud.toggleSound();
      const turn = { arrowup: -0.02, arrowdown: 0.02 }[key];
      const push = { arrowright: 0.02, arrowleft: -0.02 }[key];
      if (turn || push) {
        this.keyAim = true;
        this.intro = 0;
        this.lastAim = { angle: clamp(this.lastAim.angle + (turn ?? 0), -1.5, 0.3), power: clamp(this.lastAim.power + (push ?? 0), 0.1, 1) };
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

  pan(dx: number): void {
    this.intro = 0;
    this.panBy += dx;
    this.lingerUntil = this.clock + 4;
    this.lookAt = { x: clamp((this.lookAt?.x ?? this.camX) + dx, 0, this.maxX), y: 0 };
  }
  get maxX(): number {
    return Math.max(0, this.sim.width + 130 - VIEW_W);
  }

  select(i: number): void {
    if (this.stage.busy || this.queued || i === this.selected || i >= this.sim.ammo.length) return;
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

    if (this.queued && this.sim.canThrow && !this.stage.busy) this.fire(this.queued);
    this.aim = this.over ? null : this.drag ? this.lastAim : this.queued ?? (this.keyAim ? this.lastAim : null);
    this.stage.wind(this.aim ? this.aim.power : null, this.aim?.angle);
    this.stage.update(real);
    this.syncSprites(this.acc / STEP);
    this.drawGuide();
    this.drawHand(real);
    this.moveCamera(real);
    this.fx.update(dt || real * 0.1);
    audio.intensity(clamp(this.sim.chain / 25, 0, 1));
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
    this.lookAt = null;
    const slot = this.selected;
    audio.fling(aim.power);
    this.stage.pose('point', 900);
    this.stage.swing(() => {
      this.trail = [];
      this.killsThisThrow = this.breaksThisThrow = 0;
      this.sim.throwMonster(slot, aim.angle, aim.power);
      this.selected = clamp(this.selected, 0, Math.max(0, this.sim.ammo.length - 1));
      this.hud.refreshCards();
      this.hud.threw();
      this.fx.puff(RELEASE.x - 6, RELEASE.y + 6, 1);
      this.fx.shake(2 + aim.power * 3, 90);
      this.time.delayedCall(450, () => this.reload());
    });
  }
  private reload(): void {
    this.stage.load(this.sim.ammo[this.selected] ?? null);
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

  // --- camera -------------------------------------------------------------

  private moveCamera(dt: number): void {
    const cam = this.cameras.main;
    this.intro = Math.max(0, this.intro - dt);
    const shot = this.leadShot();
    const { held } = this.sim;
    let x: number;
    let y = 0;
    let pace = 4;
    const incoming = [...this.sim.balls.values()].find((b) => !b.returned);
    if (this.intro > 0.9) return void cam.setScroll(Math.round(this.camX), -HORIZON);
    if (held) {
      // Lean towards the edge the hand is reaching for.
      const px = this.input.activePointer.x;
      x = this.camX + (px > VIEW_W - 130 ? 260 : px < 130 ? -260 : 0) * 0.5;
      y = this.camY;
    } else if (this.sim.vortexes.length) {
      x = this.sim.vortexes[0].x - VIEW_W * 0.5;
    } else if (this.sim.tunnels.length) {
      x = this.sim.tunnels[0].x - VIEW_W * 0.5;
      pace = 6;
    } else if (shot && shot.sinceImpact < 1) {
      const q = shot.body.getPosition();
      x = q.x * PPM - VIEW_W * 0.42;
      y = Math.min(0, q.y * PPM + HORIZON - 150);
      pace = 7;
      this.lingerUntil = this.clock + 2.6;
      this.lookAt = { x: clamp(x, 0, this.maxX), y: 0 };
    } else if (incoming && !this.aim) {
      x = incoming.body.getPosition().x * PPM - VIEW_W * 0.5;
    } else if (this.aim) {
      // Never move the view while someone is taking aim.
      return void cam.setScroll(Math.round(this.camX), Math.round(this.camY) - HORIZON);
    } else if (this.lookAt && (this.clock < this.lingerUntil || this.sim.ammo.length === 0 || this.nearFort())) {
      const p = this.input.activePointer;
      // Resting the pointer at the edge of the screen scrolls the view.
      const inside = p.y > 70 && p.y < VIEW_H - 92 && !p.wasTouch && this.game.input.isOver;
      if (inside && p.x > VIEW_W - 26) this.lookAt.x += 420 * dt;
      if (inside && p.x < 26) this.lookAt.x -= 420 * dt;
      this.lookAt.x = clamp(this.lookAt.x, 0, this.maxX);
      x = this.lookAt.x;
    } else {
      const p = this.input.activePointer;
      if (this.game.input.isOver && !p.wasTouch && p.x > VIEW_W - 26 && p.y > 70 && p.y < VIEW_H - 92) this.lookAt = { x: this.camX, y: 0 };
      x = 8;
    }
    if (this.over) pace = 2;
    const k = Math.min(1, dt * pace);
    this.camX = clamp(lerp(this.camX, x, k), 0, this.maxX);
    this.camY = clamp(lerp(this.camY, y, k), -900, 0);
    cam.setScroll(Math.round(this.camX), Math.round(this.camY) - HORIZON);
  }
  /** Keep looking at the fortress while the pointer is busy there. */
  private nearFort(): boolean {
    return !this.input.activePointer.wasTouch && this.camX > 40 && this.pointer().x > FORT_X - 40 && this.game.input.isOver;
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
      s.setPosition(x, y).setRotation(lerp(e.pa, e.body.getAngle(), alpha));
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
      g.lineStyle(3, num(C.ink)).lineBetween(a.x * PPM, a.y * PPM, b.x * PPM, b.y * PPM);
      g.lineStyle(1, num(C.wood0)).lineBetween(a.x * PPM, a.y * PPM, b.x * PPM, b.y * PPM);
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
    s.setTexture(blockTexture(this, e.mat, e.w, e.h, damageStage(e.hp, e.maxHp), e.id % 3, this.setup.region, e.shape));
    const flag = this.extras.get(e.id)?.[0];
    flag?.setPosition(s.x + Math.sin(s.rotation) * (e.h / 2), s.y - Math.cos(s.rotation) * (e.h / 2)).setRotation(s.rotation);
    if (e.mat === 'ward' && Math.random() < 0.2) this.fx.mote(s.x + (Math.random() - 0.5) * 16, s.y, 0, -30, C.glass0, 0.6, 1);
  }

  private dressFoe(f: Foe, s: Phaser.GameObjects.Image): void {
    const v = f.body.getLinearVelocity();
    let scared = Math.hypot(v.x, v.y) > 1.5 || f.hp < f.maxHp * 0.5 || f.burn > 0 || f === this.sim.held;
    for (const shot of this.sim.shots.values()) {
      if (Phaser.Math.Distance.Between(shot.body.getPosition().x * PPM, shot.body.getPosition().y * PPM, s.x, s.y) < 170) scared = true;
    }
    s.setTexture(`${f.kind}-${scared ? 'panic' : 'idle'}`);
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
    if (!shot.mini) s.setTexture(shot.phasing ? 'ghost-phase' : `${shot.kind}${evolved}-${flying ? 'fly' : 'idle'}`);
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
          if (s) this.sprites.get(s.id)?.setScale(0.7, 1.3);
        }
        break;
      }
      case 'crack':
        this.flashes.set(e.id, 2);
        break;
      case 'break':
        this.breaksThisThrow++;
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
        break;
      case 'freeze':
        audio.freeze();
        fx.ring(e.x, e.y, e.r, C.glass0);
        fx.burst(e.x, e.y, 40, [C.glass0, C.glass1, '#ffffff'], e.r * 3, 0, 0.6);
        break;
      case 'hurt':
        this.flashes.set(e.id, 4);
        this.popup(e.x, e.y - 14, String(e.amount), e.crit ? C.gold0 : C.cream0, e.crit ? 2 : 1);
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
        this.lookAt = null;
        this.hud.refreshCards();
        this.reload();
        break;
      case 'gravity':
        audio.gravity(e.factor < 1 ? 'low' : e.factor > 1 ? 'high' : 'normal');
        this.hud.shout(e.factor < 1 ? 'GRAVITY HALVED!' : e.factor > 1 ? 'GRAVITY RAISED!' : 'GRAVITY RESTORED', C.lord0);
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
    const boss = FOES[e.kind].boss;
    this.freeze = Math.max(this.freeze, boss ? 0.25 : e.last ? 0.12 : 0.04);
    this.fx.puff(e.x, e.y, boss ? 3 : 1.6);
    this.fx.ring(e.x, e.y, boss ? 140 : 32, C.cream0);
    // The hero is not harmed, merely launched out of the lease.
    const s = this.add.image(e.x, e.y, `${e.kind}-panic`).setDepth(DEPTH.fx + 2);
    this.tweens.add({ targets: s, x: e.x + 60 + e.vx * 8, angle: 720, duration: 1400 });
    this.tweens.chain({ targets: s, onComplete: () => s.destroy(), tweens: [
      { y: e.y - 110, duration: 520, ease: 'Quad.Out' },
      { y: 160, duration: 880, ease: 'Quad.In' },
    ] });
    if (e.last) this.slowFor = boss ? 1.8 : 1.1;
    else if (!boss) {
      this.stage.pose('cheer', 1100);
      this.say(pickLine(KILL_LINES), 1300);
    }
  }
  private onThrowDone(): void {
    if (this.over || this.sim.shots.size > 0 || this.sim.ammo.length === 0) return;
    if (this.killsThisThrow === 0 && this.breaksThisThrow === 0) {
      this.stage.pose('sulk', 1300);
      this.say(pickLine(MISS_LINES), 1500);
    }
  }

  private popup(x: number, y: number, str: string, color: string, scale: number): void {
    const t = text(this, x, y - 8, str, scale, color).setOrigin(0.5).setDepth(DEPTH.fx + 4);
    this.tweens.add({ targets: t, y: y - 40, duration: 900, ease: 'Cubic.Out', onComplete: () => t.destroy() });
  }
  private say(line: string, ms: number): void {
    if (this.camX > 60) return; // the lord is out of sight
    this.bubble?.destroy();
    const label = text(this, 8, 6, line, 2, C.cream0);
    const w = Math.ceil(label.width) + 16;
    const g = this.add.graphics();
    g.fillStyle(num(C.ink)).fillRect(0, 2, w, 28).fillRect(2, 0, w - 4, 32);
    g.fillStyle(num(C.night1)).fillRect(2, 2, w - 4, 28);
    g.fillStyle(num(C.ink)).fillTriangle(30, 31, 44, 31, 34, 48);
    const b = this.add.container(8, GROUND_Y - 118, [g, label]).setDepth(DEPTH.hud);
    this.bubble = b;
    this.time.delayedCall(ms, () => {
      b.destroy();
      if (this.bubble === b) this.bubble = null;
    });
  }

  private finish(won: boolean): void {
    this.over = true;
    this.drag = this.queued = null;
    this.keyAim = false;
    this.bubble?.destroy();
    this.bubble = null;
    this.stage.load(null);
    this.stage.pose(won ? 'cheer' : 'sulk', 600000);
    if (won) audio.win();
    else audio.lose();
    const { sim } = this;
    this.time.delayedCall(won ? 1600 : 1000, () => {
      this.hud.results(won, () => finishBattle(this, {
        won, hearts: Math.max(0, sim.hearts), gold: sim.gold, waves: sim.wave, throws: sim.throwsUsed,
        bestChain: sim.bestChain, blocks: sim.broken, kills: sim.kills, handFlings: sim.handFlings,
      }));
    });
  }
  get title(): string {
    return this.setup.blueprint.name;
  }
  get place(): string {
    return REGIONS[this.setup.region].name;
  }
}
