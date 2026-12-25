import Phaser from 'phaser';
import { C } from '../art/palette';
import { audio } from '../audio/audio';
import { HORIZON, VIEW_W } from '../config';
import { route, startRun } from '../run/flow';
import { affordable } from '../run/progress';
import { loadRun, setRun, utcDate } from '../run/state';
import { MONSTER_KINDS } from '../sim/defs';
import { save } from '../store';
import { reducedMotion } from './fx';
import { buildTextures } from './textures';
import { backdrop, button, centred, confirm, enter, go, label, openSettings, pic, type Menu } from './ui';

interface Flyer { img: Phaser.GameObjects.Image; vx: number; vy: number; spin: number }

export class Title extends Phaser.Scene {
  private flyers: Flyer[] = [];
  private wait = 1.2;
  private lord!: Phaser.GameObjects.Image;

  constructor() {
    super('title');
  }

  create(): void {
    buildTextures(this);
    this.flyers = [];
    this.wait = 1.2;
    backdrop(this, 0, 0);
    const m = enter(this, 'title');
    const lord = this.add.image(70, HORIZON + 2, 'lord-idle').setOrigin(0.5, 1).setScale(2).setDepth(8);
    this.lord = lord;

    const logo = this.add.image(VIEW_W / 2, -80, 'logo').setDepth(12);
    // Whole-number scale keeps the lettering crisp.
    logo.setScale(Math.max(1, Math.floor(620 / logo.width)));
    this.tweens.add({ targets: logo, y: 108, duration: reducedMotion() ? 1 : 900, ease: 'Bounce.Out' });
    centred(this, VIEW_W / 2, 182, 'THE HEROES REPOSSESSED YOUR CASTLE.\nFLING EVERYTHING UNTIL THEY GIVE IT BACK.', 2, C.cream0);

    const run = loadRun();
    if (!save.introSeen && !run) this.firstTime(m);
    else this.menu(m, !!run);
  }

  private firstTime(m: Menu): void {
    const b = button(m, VIEW_W / 2 - 150, 270, 300, 64, { label: 'PLAY', scale: 4, tone: 'main', onPress: () => go(this, 'intro') });
    m.setFocus(b.item);
    button(m, VIEW_W / 2 - 100, 350, 200, 44, { label: 'SETTINGS', tone: 'quiet', onPress: () => openSettings(this) });
  }

  private menu(m: Menu, hasRun: boolean): void {
    const x = VIEW_W / 2 - 150;
    const fresh = () => (save.runs > 0 ? go(this, 'camp') : startRun(this));
    const start = () => {
      if (hasRun) confirm(m, 'START OVER?', 'YOUR CURRENT RUN WILL BE ABANDONED.', 'START OVER', () => { setRun(null); fresh(); });
      else fresh();
    };
    let y = 244;
    if (hasRun) {
      m.setFocus(button(m, x, y, 300, 52, { label: 'CONTINUE', scale: 3, tone: 'main', onPress: () => route(this) }).item);
      y += 58;
    }
    const b = button(m, x, y, 300, hasRun ? 44 : 56, { label: 'NEW RUN', scale: hasRun ? 2 : 3, tone: hasRun ? 'plain' : 'main', onPress: start });
    if (!hasRun) m.setFocus(b.item);
    y += hasRun ? 50 : 62;
    const best = save.daily[utcDate()];
    button(m, x, y, 300, 44, { label: best ? `DAILY: BEST ${best}` : 'DAILY SUMMONS', icon: 'icon-daily', iconSize: 26, onPress: () => {
      const daily = () => startRun(this, { mode: 'daily' });
      if (hasRun) confirm(m, 'ANSWER THE SUMMONS?', 'YOUR CURRENT RUN WILL BE ABANDONED.', 'ANSWER', daily);
      else daily();
    } });
    y += 50;
    const home = button(m, x, y, 147, 44, { label: 'HOME', icon: 'deed', iconSize: 26, onPress: () => go(this, 'camp') });
    if (affordable()) home.root.add(this.add.rectangle(136, 10, 10, 10, 0xffcf3f).setStrokeStyle(2, 0x1a1026));
    button(m, x + 153, y, 147, 44, { label: 'CODEX', icon: 'icon-codex', iconSize: 26, onPress: () => go(this, 'codex') });
    button(m, 908, 8, 46, 44, { icon: 'icon-gear', iconSize: 28, tone: 'quiet', onPress: () => openSettings(this) });
    if (save.bestScore) label(this, 14, 516, `BEST SCORE ${save.bestScore}   WINS ${save.wins}`, 2, C.cream2);
  }

  override update(_t: number, ms: number): void {
    if (reducedMotion()) return;
    const dt = Math.min(ms, 50) / 1000;
    this.wait -= dt;
    if (this.wait <= 0) {
      this.wait = 1.7;
      const kind = MONSTER_KINDS[Math.floor(Math.random() * MONSTER_KINDS.length)];
      this.lord.setTexture('lord-point');
      this.time.delayedCall(500, () => this.lord.setTexture('lord-idle'));
      this.flyers.push({ img: pic(this, 110, HORIZON - 70, `${kind}-fly`, 999).setScale(2).setDepth(7), vx: 330 + Math.random() * 190, vy: -330 - Math.random() * 130, spin: 3 + Math.random() * 6 });
    }
    this.flyers = this.flyers.filter((f) => {
      f.vy += 420 * dt;
      f.img.x += f.vx * dt;
      f.img.y += f.vy * dt;
      f.img.rotation += f.spin * dt;
      if (f.img.x < VIEW_W + 40 && f.img.y < HORIZON - 14) return true;
      if (f.img.x < VIEW_W + 40 && this.textures.exists('puff-0')) {
        const p = this.add.sprite(f.img.x, HORIZON - 12, 'puff-0').setScale(2).setDepth(7);
        p.play('puff').once('animationcomplete', () => p.destroy());
      }
      f.img.destroy();
      return false;
    });
  }
}

/** Two quick pages of story, then straight into the first battle. */
export class Intro extends Phaser.Scene {
  constructor() {
    super('intro');
  }
  create(): void {
    backdrop(this, 3, 0.35);
    const m = enter(this, 'title');
    const pages: [string, string[]][] = [
      ['LAST TUESDAY, WHILE YOU WERE IN THE BATH, THE HEROES TOOK YOUR CASTLE. "UNPAID RENT," THEY SAID.', ['king-idle', 'knight-idle', 'bailiff-idle']],
      ['THEY FORGOT TWO THINGS. YOU STILL HAVE A CATAPULT. AND YOUR MONSTERS REALLY, REALLY ENJOY BEING THROWN.', ['slime-idle', 'imp-idle', 'lord-cheer', 'ghost-idle', 'golem-idle']],
    ];
    let page = -1;
    let shown: Phaser.GameObjects.GameObject[] = [];
    const done = () => {
      save.introSeen = true;
      startRun(this);
    };
    const next = () => {
      page++;
      if (page >= pages.length) return done();
      shown.forEach((o) => o.destroy());
      const [str, cast] = pages[page];
      shown = cast.map((key, i) => {
        const p = pic(this, VIEW_W / 2 + (i - (cast.length - 1) / 2) * 130, 180, key, 110);
        this.tweens.add({ targets: p, y: 170, duration: 420, yoyo: true, repeat: -1, delay: i * 90 });
        return p;
      });
      shown.push(centred(this, VIEW_W / 2, 270, str, 3, C.cream0, 800));
      b.set({ label: page === pages.length - 1 ? 'FLING THEM' : 'NEXT' });
      if (page) audio.click();
    };
    const b = button(m, VIEW_W / 2 - 130, 440, 260, 56, { label: 'NEXT', scale: 3, tone: 'main', onPress: () => next() });
    button(m, 850, 480, 100, 44, { label: 'SKIP', tone: 'quiet', onPress: done });
    m.onBack = done;
    next();
    m.setFocus(b.item);
  }
}

