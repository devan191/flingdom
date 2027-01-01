import Phaser from 'phaser';
import { C, num } from '../art/palette';
import { audio } from '../audio/audio';
import { VIEW_W } from '../config';
import { route, startRun } from '../run/flow';
import { ASCENSIONS, buyUpgrade, engineUnlocked, homeOf, homeProgress, nextCost, rank, ranksOf, roomsOf } from '../run/meta';
import { checkAchievements } from '../run/progress';
import { ENGINES, type EngineKind } from '../sim/defs';
import { persist, save } from '../store';
import { ensureCamp } from './textures';
import { box, button, centred, confirm, enter, go, hotspot, label, pic, purse as purseAt, tile, toastAchievements, type Button, type Menu } from './ui';
import { moreHearts, parkRun, resumeRun, savedRun } from '../run/state';
import { wrap } from '../run/wrap';

const wrapTo = (s: string, w: number) => wrap(s, w, 2);

/** Home: spend coins on rooms, choose how friends are thrown, then go back to the road. Free Play has a home of its own, and sets out from it. */
export class Camp extends Phaser.Scene {
  private chosen = 0;
  private hard = -1;

  constructor() {
    super('camp');
  }

  create(data: { free?: boolean }): void {
    const free = !!data.free;
    const purseOf = homeOf(free ? 'normal' : 'story');
    const rooms = roomsOf(purseOf);
    parkRun();
    /** The journey that is waiting. What is bought or picked here counts for it straight away. */
    const waiting = () => savedRun(free ? 'freeRun' : 'run');
    if (this.chosen >= rooms.length) this.chosen = 0;
    this.add.image(VIEW_W / 2, 270, ensureCamp(this)).setDepth(0);
    this.add.rectangle(VIEW_W / 2, 270, 960, 540, num(C.ink), 0.45).setDepth(1);
    this.add.rectangle(VIEW_W / 2, 455, 960, 170, num(C.ink), 0.6).setDepth(1);
    const m = enter(this, free ? 'map' : 'hall');
    button(m, 10, 8, 100, 44, { label: 'BACK', tone: 'quiet', onPress: () => go(this, 'title') });
    m.onBack = () => go(this, 'title');
    centred(this, VIEW_W / 2, 12, free ? 'FREE PLAY' : 'THE CASTLE, WHILE YOU ARE OUT', 3, C.gold1);
    const purse = purseAt(this, 840, 30, purseOf);

    const W = 226;
    const paints: (() => void)[] = [];
    rooms.forEach((u, i) => {
      const x = 16 + (i % 4) * (W + 8);
      const y = 62 + Math.floor(i / 4) * 70;
      const g = this.add.graphics().setDepth(11);
      const name = label(this, x + 12, y + 11, u.name, 2, C.cream0);
      const cost = label(this, x + W - 12, y + 36, '', 2, C.butter).setOrigin(1, 0);
      const coin = pic(this, 0, y + 44, 'coin-0', 16).setDepth(12);
      let focused = false;
      const paint = () => {
        const n = rank(u.id, purseOf);
        const c = nextCost(u.id, purseOf);
        g.clear();
        box(g, x, y, W, 62, { edge: i === this.chosen ? C.gold1 : focused ? C.gold0 : n ? C.rose : C.plum, fill: focused || i === this.chosen ? C.plum : n ? C.night1 : C.night0 });
        u.costs.forEach((_, k) => {
          g.fillStyle(num(C.ink)).fillRect(x + 12 + k * 18, y + 38, 14, 12).fillStyle(num(k < n ? C.gold1 : C.cream4)).fillRect(x + 13 + k * 18, y + 39, 12, 10);
          if (k < n) g.fillStyle(num(C.gold0)).fillRect(x + 14 + k * 18, y + 40, 4, 3);
        });
        name.setTint(num(n || c! <= purseOf.coins ? C.cream0 : C.cream2));
        cost.setText(c === null ? 'DONE' : `${c}`).setTint(num(c === null ? C.slime1 : c <= purseOf.coins ? C.butter : C.cream3));
        coin.setVisible(c !== null).setX(x + W - 24 - cost.width);
      };
      paints.push(paint);
      hotspot(m, x, y, W, 62, { press: () => { audio.click(); show(i); }, paint: (f) => { focused = f; paint(); } });
    });
    // The twelfth plot shows how far along the house is.
    const home = label(this, 16 + 3 * (W + 8) + 12, 62 + 2 * 70 + 11, '', 2, C.cream2);

    box(this.add.graphics().setDepth(10), 16, 276, 928, 84, { edge: C.gold2 });
    let info: Phaser.GameObjects.GameObject[] = [];
    let build: Button | null = null;
    const show = (i: number) => {
      this.chosen = i;
      const u = rooms[i];
      const ranks = ranksOf(u, purseOf);
      const n = rank(u.id, purseOf);
      const c = nextCost(u.id, purseOf);
      paints.forEach((p) => p());
      purse.refresh();
      home.setText(`${u.room}\nHOME ${Math.round(homeProgress(purseOf) * 100)}% OPENED UP`);
      info.forEach((o) => o.destroy());
      build?.destroy();
      info = [
        label(this, 34, 290, n ? `NOW: ${ranks[n - 1]}` : `${u.name}: Still under a dust sheet`, 2, C.cream2, 660),
        label(this, 34, 324, c === null ? 'Finished. It looks wonderful.' : `NEXT: ${ranks[n]}`, 2, c === null ? C.slime1 : C.cream0, 660),
      ];
      build = button(m, 716, 288, 214, 60, { label: c === null ? 'DONE' : 'OPEN IT', sub: c === null ? '' : `${c} COINS`, tone: 'main', enabled: c !== null && c <= purseOf.coins, onPress: () => {
        if (!buyUpgrade(u.id, purseOf)) return void audio.denied();
        audio.buy();
        const r = waiting();
        if (r && u.id === 'hearth') moreHearts(r, 1);
        this.cameras.main.shake(save.settings.shake ? 140 : 0, 0.004);
        toastAchievements(this, checkAchievements(null, null, purseOf));
        persist();
        show(i);
        drawEngines();
      } });
    };

    label(this, 16, 372, 'HOW THEY FLY', 2, C.cream2);
    const about = label(this, 212, 392, '', 2, C.cream1, 250);
    let engines: { destroy: () => void }[] = [];
    const drawEngines = () => {
      engines.forEach((e) => e.destroy());
      const say = (e: EngineKind) => about.setText(wrapTo(engineUnlocked(e, purseOf) ? `${ENGINES[e].name}\n${ENGINES[e].hint}` : `${ENGINES[e].name}\nOpen up the workshop first.`, 250));
      engines = (['catapult', 'ballista', 'cannon'] as const).map((e, i) => {
        const t = tile(m, 16 + i * 64, 396, 58, { icon: `eng-${e}-base`, selected: purseOf.engine === e, dark: !engineUnlocked(e, purseOf), onFocus: () => say(e), onBlur: () => say(purseOf.engine), onPress: () => {
          if (!engineUnlocked(e, purseOf)) return void audio.denied();
          audio.click();
          purseOf.engine = e;
          const r = waiting();
          if (r) r.engine = e;
          persist();
          drawEngines();
        } });
        return t;
      });
      say(purseOf.engine);
    };

    const b = free ? this.setOut(m) : button(m, 640, 396, 304, 84, { label: 'BACK TO THE ROAD', scale: 3, tone: 'main', onPress: () => { if (resumeRun('run')) route(this); else go(this, 'title'); } });
    show(this.chosen);
    drawEngines();
    m.setFocus(b.item);
  }

  /** Free Play: how hard to make it, and a way out of the door. */
  private setOut(m: Menu): Button {
    const top = save.ascension;
    if (this.hard < 0 || this.hard > top) this.hard = top;
    if (top > 0) {
      label(this, 486, 372, 'DIFFICULTY', 2, C.cream2);
      const n = label(this, 566, 406, '', 4, C.gold1).setOrigin(0.5, 0);
      const terms = label(this, 486, 456, '', 2, C.cream1);
      const set = (d: number) => {
        this.hard = Phaser.Math.Clamp(this.hard + d, 0, top);
        n.setText(String(this.hard));
        terms.setText(wrapTo(ASCENSIONS[this.hard] + (this.hard > 1 ? ' And all the ones before it.' : ''), 230));
      };
      button(m, 486, 398, 46, 46, { label: '-', scale: 3, onPress: () => set(-1) });
      button(m, 600, 398, 46, 46, { label: '+', scale: 3, onPress: () => set(1) });
      set(0);
    }
    if (save.bestScore) label(this, 16, 508, `BEST SCORE ${save.bestScore}   WINS ${save.wins}`, 2, C.cream2);
    const start = () => startRun(this, { ascension: this.hard });
    if (!savedRun('freeRun')) return button(m, 726, 396, 218, 100, { label: 'SET OUT', scale: 4, tone: 'main', onPress: start });
    const on = button(m, 726, 392, 218, 64, { label: 'CONTINUE', scale: 3, tone: 'main', onPress: () => { if (resumeRun('freeRun')) route(this); } });
    button(m, 726, 464, 218, 44, { label: 'NEW RUN', onPress: () => confirm(m, 'START A NEW RUN?', 'The Free Play run you have going will be lost. The story is not touched.', 'NEW RUN', start) });
    return on;
  }
}
