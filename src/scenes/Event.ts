import Phaser from 'phaser';
import { C, num } from '../art/palette';
import { VIEW_W } from '../config';
import { audio } from '../audio/audio';
import { chooseOption, openEvent } from '../run/events';
import { route } from '../run/flow';
import { checkAchievements } from '../run/progress';
import { restHeal, autosave, heal, leaveNode, levelUp, run } from '../run/state';
import { backdrop, box, button, centred, enter, label, pic, pickUnit, RosterBar, toastAchievements, TopBar, type Button } from './ui';

export class Event extends Phaser.Scene {
  constructor() {
    super('event');
  }

  create(): void {
    const r = run();
    const e = openEvent(r);
    autosave();
    backdrop(this, r.region, 0.5);
    const m = enter(this, 'map');
    const top = new TopBar(m);
    const roster = new RosterBar(m, 478);
    const g = this.add.graphics().setDepth(10);
    box(g, 30, 58, 900, 176, { edge: C.gold1 });
    box(g, 48, 76, 140, 140, { edge: C.plum, fill: C.night1 });
    const art = pic(this, 118, 146, e.art, 104);
    this.tweens.add({ targets: art, y: 141, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    label(this, 208, 78, e.title, 3, C.gold1);
    let story = label(this, 208, 116, e.text, 2, C.cream0, 700);

    const buttons: Button[] = [];
    e.options.forEach((o, i) => {
      buttons.push(button(m, 110, 246 + i * 74, 740, 68, {
        label: o.label, sub: o.hint, enabled: !o.can || o.can(r),
        onPress: () => {
          const out = chooseOption(r, i);
          if (!out) return void audio.denied();
          buttons.forEach((b) => b.destroy());
          story.destroy();
          story = label(this, 208, 116, out.text, 2, C.cream0, 700);
          top.refresh();
          roster.refresh();
          toastAchievements(this, checkAchievements(r), !out.fight);
          const b = button(m, VIEW_W / 2 - 150, 300, 300, 60, { label: out.fight ? 'TO BATTLE!' : 'MOVE ALONG', scale: 3, tone: 'main', onPress: () => route(this) });
          // Already moved on as far as the save is concerned, so reloading can't offer the choice again.
          if (!out.fight) leaveNode(r);
          autosave();
          m.setFocus(b.item);
        },
      }));
    });
    m.setFocus(buttons.find((b) => b.item.enabled)?.item ?? null);
  }
}

export class Rest extends Phaser.Scene {
  constructor() {
    super('rest');
  }

  create(): void {
    const r = run();
    backdrop(this, r.region, 0.5);
    const m = enter(this, 'map');
    new TopBar(m);
    new RosterBar(m, 478);
    centred(this, VIEW_W / 2, 62, 'CAMPFIRE', 4, C.gold1);
    centred(this, VIEW_W / 2, 108, 'It is not far now. One good thing before morning.', 2, C.cream1);
    r.roster.slice(0, 6).forEach((u, i) => {
      const p = pic(this, VIEW_W / 2 + (i % 2 ? 1 : -1) * (78 + Math.floor(i / 2) * 62), 186, u.level === 3 ? `${u.kind}3-idle` : `${u.kind}-idle`, 48);
      this.tweens.add({ targets: p, y: 182, duration: 520, yoyo: true, repeat: -1, delay: i * 110 });
    });
    // The fire sits in the middle, with the monsters drawn up on both sides.
    this.add.sprite(VIEW_W / 2, 222, 'fire-0').setOrigin(0.5, 1).setScale(3).setDepth(5).play('fire');
    const glow = this.add.circle(VIEW_W / 2, 196, 120, num(C.gold0), 0.1).setDepth(1);
    this.tweens.add({ targets: glow, scale: 1.12, alpha: 0.7, duration: 300, yoyo: true, repeat: -1 });
    const done = () => {
      leaveNode(r);
      toastAchievements(this, checkAchievements(r), false);
      route(this);
    };
    const n = Math.min(restHeal(r), r.maxHearts - r.hearts);
    const nap = button(m, 130, 240, 340, 120, { label: 'SLEEP', scale: 3, icon: 'heart-on', iconSize: 48, sub: n ? `Heal ${n} heart${n > 1 ? 's' : ''}` : 'You are already well rested', enabled: n > 0, onPress: () => { heal(r, n); audio.heart(true); done(); } });
    const train = button(m, 490, 240, 340, 120, { label: 'TRAIN', scale: 3, icon: 'star', iconSize: 48, sub: 'One monster gains a level', enabled: r.roster.some((u) => u.level < 3), onPress: () =>
      pickUnit(m, 'TRAIN WHO?', 'GAINS ONE LEVEL.', (u) => u.level < 3, (i) => { const before = r.stats.evolved; levelUp(r, i); if (r.stats.evolved > before) audio.evolve(); else audio.crown(1); done(); }) });
    m.setFocus(n && r.hearts < r.maxHearts / 2 ? nap.item : train.item.enabled ? train.item : nap.item);
    button(m, VIEW_W / 2 - 130, 384, 260, 48, { label: 'KEEP MARCHING', tone: 'quiet', onPress: done });
  }
}
