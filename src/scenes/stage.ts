import Phaser from 'phaser';
import type { LordPose } from '../art/sprites';
import { ARENA_W, ARM_LENGTH, GRASS, GROUND_Y, PIVOT } from '../config';
import type { EngineKind, Unit } from '../sim/defs';
import { DEPTH, DUSK } from './fx';
import { BLEED, ENGINE_ANCHORS, LAYERS, ensureRegion } from './textures';

export type Pose = LordPose | 'cast';
const deg = Phaser.Math.DegToRad;

/** Backdrop, Lord Gloam, and the arm that does the throwing. The camera never moves from scroll (0, -GRASS). */
export class Stage {
  readonly lord: Phaser.GameObjects.Image;
  private arm: Phaser.GameObjects.Image;
  private rider: Phaser.GameObjects.Image;
  private riding: Unit | null = null;
  private hop = 0;
  private angle: number;
  private target: number;
  private aimed: number | null = null;
  private swinging: (() => void) | null = null;
  private kick = 0;
  private poseUntil = 0;
  private speakUntil = 0;
  private gladUntil = 0;
  private t = 0;
  private readonly base: Phaser.GameObjects.Image;
  private readonly land: { o: Phaser.GameObjects.Image; pace: number; x: number }[];
  private readonly soil: Phaser.GameObjects.TileSprite;
  /** How far the whole party has rolled, in pixels, and how hard it is bouncing. */
  private rolled = 0;
  private bounce = 0;
  private readonly rest: number;
  private readonly swings: boolean;

  constructor(scene: Phaser.Scene, region = 0, private engine: EngineKind = 'catapult') {
    ensureRegion(scene, region);
    // Only the catapult swings; the others point where they shoot.
    this.swings = engine === 'catapult';
    this.rest = this.swings ? deg(212) : deg(-24);
    this.angle = this.target = this.rest;

    // Distant things pass by more slowly when the party moves on.
    this.land = ([['sky', 0], ['far', 0.08], ['hills', 0.23]] as const).map(([name, pace]) => ({
      o: scene.add.image(-BLEED, LAYERS[name].y - GRASS, `${name}-${region}`).setOrigin(0).setDepth(DEPTH[name]).setTint(DUSK.far), pace, x: -BLEED,
    }));
    this.soil = scene.add.tileSprite(-BLEED, LAYERS.ground.y - GRASS, ARENA_W + BLEED * 2, LAYERS.ground.h, `ground-${region}`).setOrigin(0).setDepth(DEPTH.ground).setTint(DUSK.near);

    this.lord = scene.add.image(48, GROUND_Y + 1, 'lord-idle').setDepth(DEPTH.props + 4);
    this.lord.setOrigin(0.5, 1 - 2 / this.lord.height);
    const a = ENGINE_ANCHORS[engine];
    this.arm = scene.add.image(PIVOT.x, PIVOT.y, `eng-${engine}-arm`).setOrigin(a.arm.x / a.arm.w, a.arm.y / a.arm.h).setDepth(DEPTH.world + 2);
    if (this.swings) this.arm.setFlipY(true).setOrigin(a.arm.x / a.arm.w, 1 - a.arm.y / a.arm.h);
    this.rider = scene.add.image(0, 0, 'slime-idle').setDepth(DEPTH.world + 1).setVisible(false);
    this.base = scene.add.image(PIVOT.x, PIVOT.y, `eng-${engine}-base`).setOrigin(a.base.x / a.base.w, a.base.y / a.base.h).setDepth(DEPTH.world + 3);
  }

  load(unit: Unit | null): void {
    if (unit?.kind !== this.riding?.kind || unit?.level !== this.riding?.level) this.hop = 1;
    this.riding = unit;
  }
  /** 0..1 winds the engine; null lets it rest. angle is the throwing direction. */
  wind(power: number | null, angle = -0.6): void {
    this.aimed = power === null ? null : angle;
    if (this.swinging) return;
    if (this.swings) this.target = power === null ? this.rest : this.rest + (deg(168) - this.rest) * power;
    else this.target = power === null ? this.rest : angle;
    if (power !== null && !this.swings) this.kick = Math.max(this.kick, power * 0.35);
  }
  swing(onRelease: () => void): void {
    this.swinging = onRelease;
  }
  get busy(): boolean {
    return this.swinging !== null;
  }
  pose(p: Pose, ms: number): void {
    this.lord.setTexture(`lord-${p}`);
    this.poseUntil = this.t + ms / 1000;
  }
  /** The next monster in line enjoyed that. */
  glad(seconds: number): void {
    if (this.t >= this.gladUntil) this.hop = 1;
    this.gladUntil = this.t + seconds;
  }
  /** Moves the lord's mouth for a moment. */
  speak(seconds: number): void {
    this.speakUntil = this.t + seconds;
  }
  /** Moves the country past by some pixels. */
  roll(dx: number): void {
    this.rolled += dx;
    this.bounce = Math.min(1, dx / 8);
    for (const l of this.land) l.o.x = Math.round(l.x - this.rolled * l.pace);
    this.soil.tilePositionX = this.rolled;
  }
  jolt(): void {
    this.kick = 1;
  }

  update(dt: number): void {
    this.t += dt;
    this.kick = Math.max(0, this.kick - dt * 3.5);
    if (this.swinging) {
      if (this.swings) this.angle += dt * 26;
      if (!this.swings || this.angle >= deg(268)) {
        const release = this.swinging;
        this.swinging = null;
        this.riding = null;
        this.angle = this.swings ? deg(288) : this.angle;
        this.target = this.rest;
        this.kick = 1;
        release();
      }
    } else {
      const quick = this.aimed !== null;
      this.angle += (this.target - this.angle) * Math.min(1, dt * (quick ? 22 : 5));
    }
    // Wheels on a bad road.
    const bump = -Math.abs(Math.round(Math.sin(this.t * 22) * 4 * this.bounce));
    this.bounce = Math.max(0, this.bounce - dt * 4);
    this.base.setY(PIVOT.y + bump);
    const back = this.swings ? 0 : -this.kick * 12;
    this.arm.setPosition(PIVOT.x + Math.cos(this.angle) * back, PIVOT.y + bump + Math.sin(this.angle) * back).setRotation(this.angle);

    this.hop = Math.max(0, this.hop - dt * 3.5);
    this.rider.setVisible(this.riding !== null);
    if (this.riding) {
      const evolved = this.riding.level === 3 ? '3' : '';
      const face = this.swinging ? 'fly' : this.t < this.gladUntil ? 'happy' : this.aimed !== null ? 'ready' : this.t % 3.1 > 2.95 ? 'blink' : 'idle';
      this.rider.setTexture(`${this.riding.kind}${evolved}-${face}`);
      const hop = Math.sin(this.hop * Math.PI) * 20;
      if (this.swings) {
        const lift = 15 + hop;
        this.rider.setPosition(
          PIVOT.x + Math.cos(this.angle) * ARM_LENGTH - Math.sin(this.angle) * lift,
          PIVOT.y + bump + Math.sin(this.angle) * ARM_LENGTH + Math.cos(this.angle) * lift,
        );
      } else {
        const out = this.engine === 'cannon' ? 44 : 20 - this.kick * 24;
        this.rider.setPosition(PIVOT.x + Math.cos(this.angle) * out, PIVOT.y + bump + Math.sin(this.angle) * out - 12 - hop);
      }
    }

    if (this.t < this.speakUntil && this.t % 0.24 < 0.13) this.lord.setTexture('lord-talk');
    else if (this.t > this.poseUntil || this.t < this.speakUntil) this.lord.setTexture(this.t % 4 > 3.85 ? 'lord-blink' : 'lord-idle');
    this.lord.y = GROUND_Y + 1 - (this.lord.texture.key === 'lord-cheer' ? Math.abs(Math.round(Math.sin(this.t * 11) * 7)) : 0) + bump;
    this.lord.setScale(1, 1 + (Math.sin(this.t * 3) > 0.4 ? 0.03 : 0));
  }
}
