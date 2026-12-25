import Phaser from 'phaser';
import { C, num } from '../art/palette';
import { audio } from '../audio/audio';
import { VIEW_W } from '../config';
import { startRun } from '../run/flow';
import { ASCENSIONS, buyUpgrade, engineUnlocked, homeProgress, nextCost, rank, UPGRADES } from '../run/meta';
import { checkAchievements } from '../run/progress';
import { ENGINES, type EngineKind } from '../sim/defs';
import { persist, save } from '../store';
import { ensureTexture } from './textures';
import { box, button, centred, confirm, deeds, enter, go, hotspot, label, tile, toastAchievements, type Button } from './ui';
import { hasRun, setRun } from '../run/state';
import { wrap } from '../run/wrap';

const wrapTo = (s: string, w: number) => wrap(s, w, 2);

/** Home: spend deeds on rooms, choose an engine and how much rent to pay, then set out. */
export class Camp extends Phaser.Scene {
  private chosen = 0;
  private rent = -1;

  constructor() {
    super('camp');
  }

  create(): void {
    this.add.image(VIEW_W / 2, 270, ensureTexture(this, 'camp-bg')).setDepth(0);
    this.add.rectangle(VIEW_W / 2, 270, 960, 540, num(C.ink), 0.45).setDepth(1);
    this.add.rectangle(VIEW_W / 2, 455, 960, 170, num(C.ink), 0.6).setDepth(1);
    if (this.rent < 0 || this.rent > save.ascension) this.rent = save.ascension;
    const m = enter(this, 'map');
    button(m, 10, 8, 100, 44, { label: 'BACK', tone: 'quiet', onPress: () => go(this, 'title') });
    m.onBack = () => go(this, 'title');
    centred(this, VIEW_W / 2, 12, 'REBUILD YOUR HOME', 3, C.gold1);
    const purse = deeds(this, 850, 30);

    const W = 226;
    const paints: (() => void)[] = [];
    UPGRADES.forEach((u, i) => {
      const x = 16 + (i % 4) * (W + 8);
      const y = 62 + Math.floor(i / 4) * 70;
      const g = this.add.graphics().setDepth(11);
      const name = label(this, x + 12, y + 11, u.name, 2, C.cream0);
      const cost = label(this, x + W - 12, y + 36, '', 2, C.butter).setOrigin(1, 0);
      let focused = false;
      const paint = () => {
        const n = rank(u.id);
        const c = nextCost(u.id);
        g.clear();
        box(g, x, y, W, 62, { edge: i === this.chosen ? C.gold1 : focused ? C.gold0 : n ? C.rose : C.plum, fill: focused || i === this.chosen ? C.plum : n ? C.night1 : C.night0 });
        u.costs.forEach((_, k) => {
          g.fillStyle(num(C.ink)).fillRect(x + 12 + k * 18, y + 38, 14, 12).fillStyle(num(k < n ? C.gold1 : C.cream4)).fillRect(x + 13 + k * 18, y + 39, 12, 10);
          if (k < n) g.fillStyle(num(C.gold0)).fillRect(x + 14 + k * 18, y + 40, 4, 3);
        });
        name.setTint(num(n || c! <= save.deeds ? C.cream0 : C.cream2));
        cost.setText(c === null ? 'DONE' : `${c}`).setTint(num(c === null ? C.slime1 : c <= save.deeds ? C.butter : C.cream3));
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
      const u = UPGRADES[i];
      const n = rank(u.id);
      const c = nextCost(u.id);
      paints.forEach((p) => p());
      purse.refresh();
      home.setText(`${u.room}\nHOME ${Math.round(homeProgress() * 100)}% REBUILT`);
      info.forEach((o) => o.destroy());
      build?.destroy();
      info = [
        label(this, 34, 290, n ? `NOW: ${u.ranks[n - 1]}` : `${u.name}: STILL A PILE OF BRICKS`, 2, C.cream2, 660),
        label(this, 34, 324, c === null ? 'FINISHED. IT LOOKS WONDERFUL.' : `NEXT: ${u.ranks[n]}`, 2, c === null ? C.slime1 : C.cream0, 660),
      ];
      build = button(m, 716, 288, 214, 60, { label: c === null ? 'BUILT' : `BUILD FOR ${c}`, tone: 'main', enabled: c !== null && c <= save.deeds, onPress: () => {
        if (!buyUpgrade(u.id)) return void audio.denied();
        audio.buy();
        this.cameras.main.shake(save.settings.shake ? 140 : 0, 0.004);
        toastAchievements(this, checkAchievements(null));
        persist();
        show(i);
        drawEngines();
      } });
    };

    label(this, 16, 372, 'ENGINE', 2, C.cream2);
    const about = label(this, 212, 392, '', 2, C.cream1, 250);
    let engines: { destroy: () => void }[] = [];
    const drawEngines = () => {
      engines.forEach((e) => e.destroy());
      const say = (e: EngineKind) => about.setText(wrapTo(engineUnlocked(e) ? `${ENGINES[e].name}\n${ENGINES[e].hint}` : `${ENGINES[e].name}\nREBUILD THE SIEGE WORKSHOP TO UNLOCK.`, 250));
      engines = (['catapult', 'ballista', 'cannon'] as const).map((e, i) => {
        const t = tile(m, 16 + i * 64, 396, 58, { icon: `eng-${e}-base`, selected: save.engine === e, dark: !engineUnlocked(e), onFocus: () => say(e), onBlur: () => say(save.engine), onPress: () => {
          if (!engineUnlocked(e)) return void audio.denied();
          audio.click();
          save.engine = e;
          persist();
          drawEngines();
        } });
        return t;
      });
      say(save.engine);
    };

    if (save.ascension > 0) {
      label(this, 486, 372, 'RENT INCREASE', 2, C.cream2);
      const n = label(this, 566, 410, '', 4, C.gold1).setOrigin(0.5, 0);
      const terms = label(this, 486, 450, '', 2, C.cream1);
      const set = (d: number) => {
        this.rent = Phaser.Math.Clamp(this.rent + d, 0, save.ascension);
        n.setText(String(this.rent));
        terms.setText(wrapTo(ASCENSIONS[this.rent] + (this.rent > 1 ? ' PLUS THE REST.' : ''), 230));
      };
      button(m, 486, 400, 46, 46, { label: '-', scale: 3, onPress: () => set(-1) });
      button(m, 600, 400, 46, 46, { label: '+', scale: 3, onPress: () => set(1) });
      set(0);
    } else this.rent = 0;

    const start = () => startRun(this, { ascension: this.rent });
    const b = button(m, 726, 396, 218, 100, { label: 'SET OUT', scale: 4, tone: 'main', onPress: () => {
      if (hasRun()) confirm(m, 'START OVER?', 'YOUR CURRENT RUN WILL BE ABANDONED.', 'START OVER', () => { setRun(null); start(); });
      else start();
    } });
    show(this.chosen);
    drawEngines();
    m.setFocus(b.item);
  }
}
