import Phaser from 'phaser';
import { DEBRIS_COLORS } from '../art/sprites';
import { C, num } from '../art/palette';
import { ARENA_W, GROUND_Y } from '../config';
import type { Material } from '../sim/defs';
import { save } from '../store';
import { CHIPS } from './textures';

export const DEPTH = { sky: 0, far: 1, hills: 2, ground: 4, props: 6, trail: 8, world: 10, shot: 14, chips: 18, fx: 20, hud: 40, panel: 60 };

/** Nobody in this story ever sees full daylight. Tints for the distance and for the ground. */
export const DUSK = { far: 0x8478a8, near: 0xb3a6cc };
export const reducedMotion = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const shakeOn = () => save.settings.shake && !reducedMotion();
export const flashOn = () => save.settings.flash && !reducedMotion();

interface At { x: number; y: number }
interface Chip { img: Phaser.GameObjects.Image; vx: number; vy: number; vr: number; life: number; live: boolean }
interface Ring { x: number; y: number; r: number; max: number; life: number; color: number }
interface Mote { x: number; y: number; vx: number; vy: number; life: number; color: number; size: number; fall: number }
interface Bolt { points: At[]; life: number; color: number }

/** Rubble, dust, sparks, rings and lightning. Cosmetic only: none of it touches the physics. */
export class Fx {
  private chips: Chip[] = [];
  private rings: Ring[] = [];
  private motes: Mote[] = [];
  private bolts: Bolt[] = [];
  private puffs = 0;
  private g: Phaser.GameObjects.Graphics;

  constructor(private scene: Phaser.Scene) {
    this.g = scene.add.graphics().setDepth(DEPTH.fx + 1);
  }

  shake(amount: number, ms: number): void {
    const cam = this.scene.cameras.main;
    // A small rumble must not cut a big one short.
    if (shakeOn() && (!cam.shakeEffect.isRunning || amount > 5)) cam.shake(ms, amount / ARENA_W, true);
  }
  flash(ms: number, r: number, g: number, b: number): void {
    if (flashOn()) this.scene.cameras.main.flash(ms, r, g, b, true);
  }

  puff(x: number, y: number, scale = 1): void {
    if (this.puffs > 50) return;
    this.puffs++;
    const s = this.scene.add.sprite(x, y, 'puff-0').setDepth(DEPTH.fx).setScale(scale).setFlipX(Math.random() < 0.5);
    s.play('puff').once('animationcomplete', () => { this.puffs--; s.destroy(); });
  }

  explosion(x: number, y: number, r: number): void {
    // Big blasts are a cluster of fireballs, so the pixels never get enormous.
    const lobes = r > 60 ? Math.min(12, Math.round(r / 14)) : 0;
    const ball = (bx: number, by: number, size: number, delay: number) => {
      const s = this.scene.add.sprite(bx, by, 'fireball-0').setDepth(DEPTH.fx).setScale(size).setFlipX(Math.random() < 0.5).setVisible(false);
      this.scene.time.delayedCall(delay, () => s.setVisible(true).play('fireball').once('animationcomplete', () => s.destroy()));
    };
    ball(x, y, Math.min(4, (r * 1.7) / 32), 0);
    for (let i = 0; i < lobes; i++) {
      const a = (i / lobes) * Math.PI * 2 + Math.random() * 0.5;
      const d = r * (0.45 + Math.random() * 0.3);
      ball(x + Math.cos(a) * d, y + Math.sin(a) * d, 2 + (i % 3) * 0.5, 30 + Math.random() * 110);
    }
    this.rings.push({ x, y, r: r * 0.3, max: r * 1.25, life: 1, color: num(C.gold0) });
    for (let i = 0; i < 26; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = 80 + Math.random() * 300;
      this.mote(x, y, Math.cos(a) * v, Math.sin(a) * v - 50, [C.gold0, C.gold1, C.imp0, C.imp1][i % 4], 0.35 + Math.random() * 0.5, i % 3 ? 2 : 3, 300);
    }
    for (let i = 0; i < 6; i++) {
      this.scene.time.delayedCall(90 + i * 45, () => this.puff(x + (Math.random() - 0.5) * r, y + (Math.random() - 0.6) * r * 0.9, 1.6));
    }
  }

  ring(x: number, y: number, max: number, color: string): void {
    this.rings.push({ x, y, r: 3, max, life: 1, color: num(color) });
  }
  burst(x: number, y: number, n: number, colors: string[], speed: number, fall = 200, life = 0.5): void {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = speed * (0.3 + Math.random() * 0.7);
      this.mote(x, y, Math.cos(a) * v, Math.sin(a) * v, colors[i % colors.length], life * (0.6 + Math.random() * 0.6), i % 3 ? 1 : 2, fall);
    }
  }
  /** Dust racing along the ground. */
  quake(x: number, y: number, r: number): void {
    this.ring(x, y, r, C.cream1);
    for (let i = -3; i <= 3; i++) if (i) this.scene.time.delayedCall(Math.abs(i) * 45, () => this.puff(x + (i * r) / 3.2, Math.min(y + 6, GROUND_Y - 6), 1.2));
  }
  lightning(points: At[]): void {
    for (let i = 1; i < points.length; i++) {
      const [a, b] = [points[i - 1], points[i]];
      const n = Math.max(3, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / 14));
      const jag = Array.from({ length: n + 1 }, (_, k) => ({
        x: a.x + ((b.x - a.x) * k) / n + (k % n ? (Math.random() - 0.5) * 16 : 0),
        y: a.y + ((b.y - a.y) * k) / n + (k % n ? (Math.random() - 0.5) * 16 : 0),
      }));
      this.bolts.push({ points: jag, life: 0.16 + i * 0.03, color: num(i % 2 ? C.glass0 : C.gold0) });
      this.burst(b.x, b.y, 5, [C.glass0, C.gold0, C.blue0], 130, 0, 0.3);
    }
  }
  streak(a: At, b: At, color: string): void {
    this.bolts.push({ points: [a, b], life: 0.12, color: num(color) });
  }

  mote(x: number, y: number, vx: number, vy: number, color: string, life = 0.4, size = 1, fall = 0): void {
    if (this.motes.length < 600) this.motes.push({ x, y, vx, vy, life, color: num(color), size, fall });
  }

  rubble(mat: Material, x: number, y: number, w: number, h: number, angle: number, vx: number, vy: number, thin: boolean): void {
    const n = Math.min(12, Math.max(3, Math.round((w * h) / (thin ? 160 : 60))));
    for (let i = 0; i < n; i++) {
      const lx = (Math.random() - 0.5) * w;
      const ly = (Math.random() - 0.5) * h;
      const c = this.chip();
      c.img.setTexture(`chip-${mat}-${i % CHIPS}`).setVisible(true).setAlpha(1);
      c.img.setPosition(x + lx * Math.cos(angle) - ly * Math.sin(angle), y + lx * Math.sin(angle) + ly * Math.cos(angle));
      c.vx = vx * 9 + (Math.random() - 0.5) * 160;
      c.vy = vy * 9 - 30 - Math.random() * 130;
      c.vr = (Math.random() - 0.5) * 18;
      c.life = 1.4 + Math.random() * 1.4;
      c.live = true;
    }
    const colors = DEBRIS_COLORS[mat];
    for (let i = 0; i < 5; i++) {
      this.mote(x + (Math.random() - 0.5) * w, y + (Math.random() - 0.5) * h, (Math.random() - 0.5) * 200, -Math.random() * 160, colors[i % colors.length], 0.5, 2, 340);
    }
  }

  private chip(): Chip {
    const free = this.chips.find((c) => !c.live);
    if (free) return free;
    if (this.chips.length >= 320) return this.chips.reduce((a, b) => (a.life < b.life ? a : b));
    const c: Chip = { img: this.scene.add.image(0, 0, 'chip-wood-0').setDepth(DEPTH.chips), vx: 0, vy: 0, vr: 0, life: 0, live: false };
    this.chips.push(c);
    return c;
  }

  /** Rubble on the ground moves with the ground. */
  drift(dx: number): void {
    for (const c of this.chips) if (c.live) c.img.x += dx;
    for (const o of [...this.motes, ...this.rings]) o.x += dx;
  }

  update(dt: number): void {
    for (const c of this.chips) {
      if (!c.live) continue;
      c.life -= dt;
      c.vy += 480 * dt;
      c.img.x += c.vx * dt;
      c.img.y += c.vy * dt;
      c.img.rotation += c.vr * dt;
      if (c.img.y > GROUND_Y - 2) {
        c.img.y = GROUND_Y - 2;
        c.vy = Math.abs(c.vy) > 50 ? -c.vy * 0.35 : 0;
        c.vx *= 0.6;
        c.vr *= 0.4;
      }
      if (c.life < 0.4) c.img.setAlpha(Math.floor(c.life * 20) % 2 ? 0.9 : 0.2);
      if (c.life <= 0) {
        c.live = false;
        c.img.setVisible(false);
      }
    }
    this.g.clear();
    this.rings = this.rings.filter((r) => r.life > 0);
    for (const r of this.rings) {
      r.life -= dt * 3.2;
      r.r += (r.max - r.r) * Math.min(1, dt * 11);
      this.g.lineStyle(r.life > 0.5 ? 4 : 2, r.color, Math.max(0, r.life)).strokeCircle(r.x, r.y, r.r);
    }
    this.bolts = this.bolts.filter((b) => b.life > 0);
    for (const b of this.bolts) {
      b.life -= dt;
      for (const [w, col] of [[5, num(C.blue1)], [2, b.color]] as const) {
        this.g.lineStyle(w, col, 1).beginPath().moveTo(b.points[0].x, b.points[0].y);
        for (const p of b.points.slice(1)) this.g.lineTo(p.x, p.y);
        this.g.strokePath();
      }
    }
    this.motes = this.motes.filter((m) => m.life > 0);
    for (const m of this.motes) {
      m.life -= dt;
      m.vy += m.fall * dt;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      this.g.fillStyle(m.color).fillRect(Math.round(m.x), Math.round(m.y), m.size, m.size);
    }
  }
}

export function text(scene: Phaser.Scene, x: number, y: number, str: string, scale = 1, color: string = C.cream0): Phaser.GameObjects.BitmapText {
  return scene.add.bitmapText(x, y, 'font', str, 9 * scale).setTint(num(color));
}
