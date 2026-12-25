import Phaser from 'phaser';
import { C } from '../art/palette';
import { audio } from '../audio/audio';
import { VIEW_W } from '../config';
import { route, startRun } from '../run/flow';
import { affordable } from '../run/progress';
import { dropRun, parkRun, resumeRun, savedRun, utcDate, type Slot } from '../run/state';
import { save } from '../store';
import { LONE_WINDOW } from '../art/gloom';
import { flashOn, reducedMotion } from './fx';
import { buildTextures, ensureGloom, ensureScenery } from './textures';
import { button, centred, confirm, enter, go, label, openHelp, openSettings, type Menu } from './ui';

/** The opening screen is only for a freshly loaded page. */
let opened = false;

export class Title extends Phaser.Scene {
  private drops: { x: number; y: number; s: number }[] = [];
  private rain!: Phaser.GameObjects.Graphics;
  private light!: Phaser.GameObjects.Rectangle;
  private storm!: Phaser.GameObjects.Rectangle;
  private tear: { x: number; y: number; from: number } | null = null;
  private lord!: Phaser.GameObjects.Image;
  private t = 0;
  private bolt = 9;

  constructor() {
    super('title');
  }

  create(): void {
    buildTextures(this);
    this.t = 0;
    this.bolt = 9;
    this.tear = null;
    const m = enter(this, 'title');
    this.add.image(0, 0, ensureGloom(this)).setOrigin(0).setDepth(0);
    this.storm = this.add.rectangle(VIEW_W / 2, 270, VIEW_W, 540, 0xb9b4ff, 0).setDepth(1);
    // The one light still burning up there.
    const { x, y, w, h } = LONE_WINDOW;
    this.light = this.add.rectangle(x + w / 2, y + h / 2, w, h, 0xffcf3f).setDepth(2);
    this.add.ellipse(x + w / 2, y + h / 2, 60, 70, 0xffb03f, 0.1).setDepth(2);
    // Whoever has nowhere else to be, sitting with the one who will not leave.
    const { key } = ensureScenery(this, 'grave');
    this.add.image(196, 440, key).setOrigin(0.5, 1).setScale(2).setTint(0x8c82ac).setDepth(4);
    this.lord = this.add.image(122, 441, 'lord-sulk').setOrigin(0.5, 1).setScale(2).setTint(0x7a6d9c).setDepth(5);
    for (const [k, px, py] of [['golem', 40, 462], ['ghost', 262, 448], ['imp', 300, 464], ['slime', 336, 474]] as const) this.add.image(px, py, `${k}-idle`).setOrigin(0.5, 1).setScale(1.5).setFlipX(px > 150).setTint(0x4a4268).setDepth(4);
    for (const [y, a, ms] of [[452, 0.1, 26000], [482, 0.14, 19000], [512, 0.18, 14000]]) {
      const mist = this.add.ellipse(VIEW_W / 2, y, 1500, 46, 0x6b5a94, a).setDepth(6);
      if (!reducedMotion()) this.tweens.add({ targets: mist, x: VIEW_W / 2 + 190, duration: ms, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    }
    this.rain = this.add.graphics().setDepth(7);
    this.drops = Array.from({ length: 150 }, () => ({ x: Math.random() * 1100, y: Math.random() * 540, s: 0.5 + Math.random() }));
    if (opened || !audio.waiting) this.open(m);
    else this.hold(m);
  }

  /** Browsers keep a page silent until it is pressed, so the title waits to arrive with its music. */
  private hold(m: Menu): void {
    const hint = centred(this, VIEW_W / 2, 250, 'Press any key', 3, C.cream1).setAlpha(0);
    this.tweens.add({ targets: hint, alpha: 1, delay: 350, duration: 450, ...(reducedMotion() ? {} : { yoyo: true, repeat: -1, hold: 500 }) });
    const start = () => {
      stop();
      this.input.off('pointerup', start);
      this.input.keyboard?.off('keydown', key);
      this.tweens.killTweensOf(hint);
      hint.destroy();
      this.open(m);
    };
    // Escape does not count as permission for sound.
    const key = (e: KeyboardEvent) => { if (e.key !== 'Escape') start(); };
    const stop = audio.whenAwake(start);
    this.events.once('shutdown', stop);
    this.input.on('pointerup', start);
    this.input.keyboard?.on('keydown', key);
  }

  private open(m: Menu): void {
    opened = true;
    const logo = this.add.image(VIEW_W / 2, 100, 'logo').setDepth(12).setAlpha(0);
    this.tweens.add({ targets: logo, alpha: 1, duration: reducedMotion() ? 1 : 1800 });
    // Now and then, one of the letters gives something away.
    this.tear = { x: VIEW_W / 2 - logo.width / 2 + 208, y: 150, from: 150 };
    centred(this, VIEW_W / 2, 184, 'He hid his heart where grief could not find it.\nA hundred years later, neither can he.', 2, '#d6cbe6');

    parkRun();
    const hasRun = !!savedRun('run');
    // Until somebody has seen the story begin, that is what the big button does, whatever else they have played.
    if (!save.story.includes('legend')) this.firstTime(m, hasRun);
    else this.menu(m, hasRun);
  }

  private firstTime(m: Menu, hasRun: boolean): void {
    const begin = () => go(this, 'opening');
    const b = button(m, VIEW_W / 2 - 150, 264, 300, 60, { label: 'BEGIN', scale: 3, onPress: () => {
      if (hasRun) confirm(m, 'BEGIN THE STORY?', 'It starts from the very beginning. The run that you left half finished will be abandoned.', 'BEGIN', () => { dropRun('run'); begin(); });
      else begin();
    } });
    m.setFocus(b.item);
    let y = 334;
    if (hasRun) { button(m, VIEW_W / 2 - 150, y, 300, 48, { label: 'CONTINUE OLD RUN', onPress: () => { if (resumeRun('run')) route(this); } }); y += 56; }
    button(m, VIEW_W / 2 - 150, y, 300, 48, { label: 'HOW TO PLAY', onPress: () => openHelp(this) });
    button(m, VIEW_W / 2 - 100, y + 58, 200, 44, { label: 'SETTINGS', tone: 'quiet', onPress: () => openSettings(this) });
  }

  private menu(m: Menu, hasRun: boolean): void {
    const x = VIEW_W / 2 - 150;
    const fresh = () => (save.runs > 0 ? go(this, 'camp') : startRun(this));
    const resume = (slot: Slot) => { if (resumeRun(slot)) route(this); };
    const start = () => {
      if (hasRun) confirm(m, 'START OVER?', 'Your current run will be abandoned.', 'START OVER', () => { dropRun('run'); fresh(); });
      else fresh();
    };
    let y = 244;
    if (hasRun) {
      m.setFocus(button(m, x, y, 300, 52, { label: 'CONTINUE', scale: 3, onPress: () => resume('run') }).item);
      y += 58;
    }
    const b = button(m, x, y, 300, hasRun ? 44 : 56, { label: 'NEW RUN', scale: hasRun ? 2 : 3, tone: hasRun ? 'quiet' : 'plain', onPress: start });
    if (!hasRun) m.setFocus(b.item);
    y += hasRun ? 50 : 62;
    const best = save.daily[utcDate()];
    const daily = savedRun('dailyRun');
    button(m, x, y, 300, 44, { label: daily ? 'CONTINUE DAILY' : best ? `DAILY: BEST ${best}` : 'DAILY SUMMONS', icon: 'icon-daily', iconSize: 26, onPress: () => {
      const today = () => startRun(this, { mode: 'daily' });
      if (!daily) today();
      else if (daily.date === utcDate()) resume('dailyRun');
      else confirm(m, 'AN OLDER SUMMONS', "You never finished it. Starting today's will replace it.", "START TODAY'S", today, { label: 'FINISH IT', act: () => resume('dailyRun') });
    } });
    y += 50;
    const home = button(m, x, y, 147, 44, { label: 'HOME', icon: 'deed', iconSize: 26, onPress: () => go(this, 'camp') });
    if (affordable()) home.root.add(this.add.rectangle(136, 10, 10, 10, 0xffcf3f).setStrokeStyle(2, 0x1a1026));
    button(m, x + 153, y, 147, 44, { label: 'CODEX', icon: 'icon-codex', iconSize: 26, onPress: () => go(this, 'codex') });
    button(m, 756, 8, 146, 44, { label: 'HOW TO PLAY', tone: 'quiet', onPress: () => openHelp(this) });
    button(m, 908, 8, 46, 44, { icon: 'icon-gear', iconSize: 28, tone: 'quiet', onPress: () => openSettings(this) });
    if (save.bestScore) label(this, 14, 516, `BEST SCORE ${save.bestScore}   WINS ${save.wins}`, 2, C.cream2);
  }

  override update(_t: number, ms: number): void {
    const dt = Math.min(ms, 50) / 1000;
    this.t += dt;
    // Somebody up there keeps nearly falling asleep.
    this.light.setAlpha(0.72 + Math.sin(this.t * 2.1) * 0.12 + Math.sin(this.t * 7.3) * 0.08);
    this.lord.setScale(2, 2 + Math.sin(this.t * 1.5) * 0.025);
    const g = this.rain.clear();
    if (reducedMotion()) return;
    for (const d of this.drops) {
      d.x -= 110 * d.s * dt;
      d.y += 640 * d.s * dt;
      if (d.y > 540) { d.y = -14; d.x = Math.random() * 1100; }
      g.fillStyle(0x8f86c0, 0.16 + d.s * 0.16).fillRect(Math.round(d.x), Math.round(d.y), d.s > 1 ? 2 : 1, 8 + d.s * 8);
    }
    if (this.tear) {
      const w = this.tear;
      const at = this.t % 7;
      if (at > 4) { const f = at - 4; w.y = w.from + (f < 1 ? f * 5 : 5 + (f - 1) ** 2 * 190); if (w.y < 540) g.fillStyle(0xcfe6ff, 0.95).fillRect(w.x, w.y, 4, 7).fillRect(w.x + 1, w.y - 3, 2, 3); }
    }
    this.bolt -= dt;
    if (this.bolt < 0) this.bolt = 13 + Math.random() * 14;
    // Lightning too far away to hear.
    this.storm.setAlpha(flashOn() && this.bolt < 0.5 ? (Math.sin(this.bolt * 34) > 0 ? 0.16 : 0.03) * (this.bolt * 2) : 0);
  }
}
