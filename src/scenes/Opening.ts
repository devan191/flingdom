import Phaser from 'phaser';
import { drawPicture, hillAt, LH, WINDOWS, type Picture } from '../art/legend';
import { C, num } from '../art/palette';
import { audio } from '../audio/audio';
import { VIEW_H, VIEW_W } from '../config';
import { wrap } from '../run/wrap';
import { persist, save } from '../store';
import { LEGEND, type Page } from '../story/legend';
import { reducedMotion, text } from './fx';
import { addTexture, buildTextures, glow as light } from './textures';
import { button, enter, go } from './ui';

const TOP = 28;
const S = 2;
type Tick = (t: number, dt: number) => void;

/** The story as it is told, in moving pictures, before the game begins to disagree with it. */
export class Opening extends Phaser.Scene {
  private i = 0;
  private t = 0;
  private pageT = 0;
  private shown = 0;
  private full = '';
  private line!: Phaser.GameObjects.BitmapText;
  private page: { name: Page; root: Phaser.GameObjects.Container; tick: Tick } | null = null;
  private codex = false;
  private over = false;
  private second = false;

  constructor() {
    super('opening');
  }

  create(data: { codex?: boolean }): void {
    buildTextures(this);
    this.codex = !!data.codex;
    this.over = false;
    this.page = null;
    this.i = -1;
    const m = enter(this, 'legend');
    m.keys = false;
    this.add.rectangle(VIEW_W / 2, VIEW_H / 2, VIEW_W, VIEW_H, num('#07050d')).setDepth(-5);
    // Everything outside the picture is the dark of the room it is being told in.
    this.add.rectangle(VIEW_W / 2, TOP / 2, VIEW_W, TOP, num('#07050d')).setDepth(20);
    this.add.rectangle(VIEW_W / 2, (TOP + LH * S + VIEW_H) / 2, VIEW_W, VIEW_H - TOP - LH * S, num('#07050d')).setDepth(20);
    this.line = text(this, VIEW_W / 2, 462, '', 2, C.cream0).setOrigin(0.5, 0).setDepth(21).setCenterAlign();
    button(m, 850, 488, 100, 40, { label: 'SKIP', tone: 'quiet', onPress: () => this.finish() });
    m.onBack = () => this.finish();
    this.input.on('pointerup', (_p: Phaser.Input.Pointer, on: unknown[]) => { if (!on.length) this.press(); });
    this.input.keyboard?.on('keydown', (e: KeyboardEvent) => { if (!e.repeat && ['Enter', ' ', 'z', 'Z', 'ArrowRight'].includes(e.key)) this.press(); });
    this.next();
  }

  /** Finishes the sentence, or goes on to the next. */
  press(): void {
    if (this.over || this.t < 0.25) return;
    if (this.shown < this.full.length) this.shown = this.full.length;
    else this.next();
  }
  private next(): void {
    const beat = LEGEND[++this.i];
    if (!beat) return this.logo();
    this.full = wrap(beat.line, 760, 2);
    this.shown = 0;
    this.t = 0;
    if (beat.knock) this.time.delayedCall(500, () => audio.knock());
    this.second = this.page?.name === beat.page;
    if (!this.second) this.turn(beat.page);
  }
  private turn(name: Page): void {
    const old = this.page;
    if (old) this.tweens.add({ targets: old.root, alpha: 0, duration: 700, onComplete: () => old.root.destroy() });
    const root = this.add.container(0, 0).setAlpha(0);
    this.pageT = 0;
    this.page = { name, root, tick: this.draw(name, root) };
    this.tweens.add({ targets: root, alpha: 1, duration: 1100, delay: old ? 350 : 200 });
  }
  private picture(root: Phaser.GameObjects.Container, k: Picture, x = VIEW_W / 2, y = TOP + (LH * S) / 2, scale = S): Phaser.GameObjects.Image {
    if (!this.textures.exists(`legend-${k}`)) addTexture(this, `legend-${k}`, drawPicture(k));
    const o = this.add.image(x, y, `legend-${k}`).setScale(scale);
    root.add(o);
    return o;
  }

  // --- the pictures -------------------------------------------------------------

  private draw(name: Page, root: Phaser.GameObjects.Container): Tick {
    const still = reducedMotion();
    const foot = TOP + LH * S;
    const g = () => { const o = this.add.graphics(); root.add(o); return o; };
    if (name === 'edge') {
      const p = this.picture(root, 'edge');
      const w = g();
      return (t) => {
        if (still) return;
        const k = 1.22 - Math.min(1, t / 11) * 0.2;
        p.setScale(S * k).setPosition(VIEW_W / 2 + (1 - Math.min(1, t / 11)) * 50, TOP + LH - 16 * (k - 1));
        // Gulls, or bats. Nobody has ever gone near enough to be sure.
        w.clear().fillStyle(num('#07050d'));
        for (let i = 0; i < 5; i++) { const [x, y, f] = [640 - t * 26 - i * 46, 118 + (i % 3) * 26 + Math.sin(t + i) * 8, Math.sin(t * 7 + i) * 6]; w.fillTriangle(x, y, x - 13, y - f, x - 5, y + 3).fillTriangle(x, y, x + 13, y - f, x + 5, y + 3); }
      };
    }
    if (name === 'giant') {
      this.picture(root, 'dusk');
      const o = this.picture(root, 'giant', VIEW_W / 2, foot + 60).setOrigin(0.5, 1);
      this.picture(root, 'village');
      audio.rumble();
      return (t) => { const u = still ? 1 : 1 - (1 - Math.min(1, t / 4.5)) ** 3; o.setPosition(VIEW_W / 2 + (still ? 0 : Math.sin(t * 0.7) * 5), foot + 230 - u * 210).setScale(1.7 + u * 0.4); };
    }
    if (name === 'march') {
      const dawn = this.picture(root, 'morning').setAlpha(0);
      const dark = this.picture(root, 'night');
      this.picture(root, 'hill');
      const men = (['knight', 'archer', 'mage', 'paladin', 'cook', 'squire', 'priest', 'bombardier', 'bard'] as const).map((k, i) => {
        const o = this.add.image(0, 0, `${k}-idle`).setOrigin(0.5, 1).setTint(num('#07050d')).setTintMode(Phaser.TintModes.FILL).setScale(1.5);
        root.add(o);
        return { o, at: -30 - i * 62 };
      });
      const pots = g();
      let home = false;
      return (t, dt) => {
        if (this.second && !home) { home = true; men.forEach((q, i) => { q.at = 640 - i * 78; }); this.tweens.add({ targets: dawn, alpha: 1, duration: 900 }); this.tweens.add({ targets: dark, alpha: 0, duration: 900 }); }
        pots.clear();
        for (const [i, q] of men.entries()) {
          q.at += dt * (home ? -46 : 82) * (still ? 0.25 : 1);
          const y = TOP + hillAt(q.at / S) * S + 2 - Math.abs(Math.sin(t * 6 + i * 1.7)) * 4;
          q.o.setPosition(q.at, y).setFlipX(!home).setVisible(q.at > -40 && q.at < 850);
          // On the way home every one of them is holding something small and warm, very carefully.
          if (!home || !q.o.visible) continue;
          pots.fillStyle(num(C.cream0)).fillRect(Math.round(q.at) - 25, Math.round(y) - 27, 9, 7).fillRect(Math.round(q.at) - 27, Math.round(y) - 25, 2, 3);
          for (let k = 0; k < 3; k++) { const u = (t * 0.7 + k / 3 + i * 0.2) % 1; pots.fillStyle(num(C.cream1), 0.7 * (1 - u)).fillRect(Math.round(q.at - 21 + Math.sin(u * 6 + i) * 3), Math.round(y - 30 - u * 24), 2, 3); }
        }
      };
    }
    if (name === 'heart') {
      this.picture(root, 'room');
      const rain = g();
      const glow = light(this, 520, TOP + 280, 380, 320, num(C.imp1), 0.4);
      const lord = this.add.image(462, TOP + 330, 'lord-sulk').setOrigin(0.5, 1).setScale(3).setTint(0x3a3158);
      const heart = this.add.image(500, TOP + 262, 'heart-on').setScale(3);
      root.add([glow, lord, heart]);
      const drops = Array.from({ length: 60 }, () => ({ x: Math.random() * 200, y: Math.random() * 270, s: 0.6 + Math.random() * 0.8 }));
      let out = 0;
      let beat = 0;
      return (t, dt) => {
        rain.clear();
        for (const d of drops) { if (!still) d.y = (d.y + dt * 330 * d.s) % 270; rain.fillStyle(0x9a9ad8, 0.35).fillRect(Math.round(380 + d.x), Math.round(TOP + 32 + d.y), 1, 9); }
        const went = out;
        if (this.second) out = Math.min(1, out + dt / 2.4);
        if (went === 0 && out > 0) audio.heart(false);
        const u = out * out * (3 - 2 * out);
        beat += dt * (6.5 - u * 3);
        const pulse = still ? 0 : Math.max(0, Math.sin(beat)) ** 6;
        heart.setPosition(466 + u * 74, TOP + 270 - u * 22).setAlpha(this.second ? 1 : 0.35 + pulse * 0.3).setScale(3 + pulse * 0.6);
        glow.setPosition(heart.x, heart.y).setAlpha((this.second ? 0.5 : 0.22) * (0.7 + pulse)).setDisplaySize(380 + pulse * 70, 320 + pulse * 60);
        lord.setTexture(out > 0.1 ? 'lord-idle' : 'lord-sulk').setScale(3, 3 + (still ? 0 : Math.sin(t * 1.4) * 0.03));
      };
    }
    if (name === 'away') {
      this.picture(root, 'night').setTint(0x77709a);
      this.picture(root, 'hill').setTint(0x8f88ad);
      const rain = g();
      const drops = Array.from({ length: 90 }, () => ({ x: Math.random() * VIEW_W, y: Math.random() * LH * S, s: 0.7 + Math.random() * 0.7 }));
      const who = this.add.image(0, 0, 'golem-idle').setOrigin(0.5, 1).setScale(2).setTint(num('#07050d')).setTintMode(Phaser.TintModes.FILL).setFlipX(true);
      root.add(who);
      const red = num(C.imp1);
      // Four pieces, and four places a long way from each other.
      const bits = [[96, 92], [300, 58], [560, 104], [842, 70]].map(([x, y]) => {
        const halo = light(this, 0, 0, 150, 130, red, 0.4);
        const o = this.add.image(0, 0, 'heart-on').setScale(1.5);
        root.add([halo, o]);
        return { o, halo, x, y: TOP + y };
      });
      const heart = this.add.image(0, 0, 'heart-on').setScale(2.5);
      root.add(heart);
      let far = 0;
      let broke = false;
      return (t, dt) => {
        rain.clear().fillStyle(0x9a9ad8, 0.3);
        for (const d of drops) { if (!still) { d.y = (d.y + dt * 420 * d.s) % (LH * S); } rain.fillRect(Math.round(d.x), Math.round(TOP + d.y), 1, 9); }
        const at = 800 - Math.min(t, 5.2) * 72;
        const y = TOP + hillAt(at / S) * S + 2;
        who.setPosition(at, y - (t < 5.2 && !still ? Math.abs(Math.sin(t * 3)) * 3 : 0));
        const beat = still ? 0 : Math.max(0, Math.sin(t * 3.4)) ** 6;
        if (!broke && (t > 3.6 || this.second)) { broke = true; audio.heart(false); if (!still) this.cameras.main.shake(120, 0.003); }
        heart.setVisible(!broke).setPosition(at, y - 62).setScale(2.5 + beat * 0.4);
        if (broke) far = Math.min(1, far + dt / (this.second ? 2.6 : 9));
        const u = far * far * (3 - 2 * far);
        bits.forEach((q, i) => {
          const [bx, by] = [at + (i - 1.5) * 13, y - 60 + (i % 2) * 9];
          q.o.setVisible(broke).setPosition(bx + (q.x - bx) * u, by + (q.y - by) * u).setScale(1.5 - u * 0.7).setAngle((i - 1.5) * 22);
          q.halo.setPosition(q.o.x, q.o.y).setAlpha(broke ? 0.4 * (0.6 + beat * 0.4) : i ? 0 : 0.7);
        });
      };
    }
    if (name === 'windows') {
      const p = this.picture(root, 'front');
      p.setTint(0xffffff);
      const lights = g();
      const glows = WINDOWS.map((w) => { const o = light(this, w.x * S + 6, TOP + w.y * S + 11, 90, 100, num(C.gold1), 0.22); root.add(o); return o; });
      let gone = 0;
      return (t) => {
        const last = WINDOWS.length - 1;
        const n = Math.min(last, Math.max(0, Math.floor((t - 1.2) * 4.2)));
        if (n > gone) { gone = n; if (n % 2) audio.tink(); }
        lights.clear();
        WINDOWS.forEach((w, i) => {
          glows[i].setVisible(i >= gone);
          if (i < gone) return;
          const [x, y] = [w.x * S, TOP + w.y * S];
          const a = still ? 1 : 0.85 + Math.sin(t * 5 + i * 2) * 0.12;
          lights.fillStyle(num(C.gold2), a).fillRect(x, y, 12, 22).fillStyle(num(C.gold0), a).fillRect(x, y, 12, 8);
          lights.fillStyle(num('#07050d')).fillRect(x + 5, y, 2, 22).fillRect(x, y + 10, 12, 2);
        });
      };
    }
    return () => {};
  }

  /** The name of the thing. */
  private logo(): void {
    this.over = true;
    this.line.setText('');
    const logo = this.add.image(VIEW_W / 2, 250, 'logo').setAlpha(0).setDepth(22);
    this.tweens.add({ targets: logo, alpha: 1, duration: 1700, hold: 1500, yoyo: true, onComplete: () => this.finish() });
    this.input.once('pointerup', () => this.finish());
    this.input.keyboard?.once('keydown', () => this.finish());
  }
  private finish(): void {
    this.over = true;
    if (!save.story.includes('legend')) { save.story.push('legend'); persist(); }
    if (this.codex) go(this, 'codex', { tab: 4 });
    else go(this, 'world', { scene: 'home' });
  }

  override update(_t: number, ms: number): void {
    const dt = Math.min(ms, 50) / 1000;
    this.pageT += dt;
    this.t += dt;
    this.page?.tick(this.pageT, dt);
    if (this.over) return;
    if (this.t > 0.7 && this.shown < this.full.length) this.shown = Math.min(this.full.length, this.shown + dt * 30);
    this.line.setText(this.full.slice(0, Math.floor(this.shown)));
    // It turns its own pages, for anybody who would rather just watch.
    if (this.shown >= this.full.length && this.t > 0.7 + this.full.length / 30 + 2.3 + (this.full.length < 45 ? 0.6 : 0)) this.next();
  }
}
