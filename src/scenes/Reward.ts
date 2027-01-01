import Phaser from 'phaser';
import { C } from '../art/palette';
import { audio } from '../audio/audio';
import { VIEW_W } from '../config';
import { route } from '../run/flow';
import { checkAchievements, nextStage } from '../run/progress';
import { describe, SKIP_GOLD, skipReward, takeReward } from '../run/rewards';
import { autosave, mergeIndex, run, type Reward as Prize } from '../run/state';
import { again, backdrop, button, card, centred, enter, pickUnit, RosterBar, toast, toastAchievements, TopBar, type Menu } from './ui';

/** Battle spoils and treasure chests: pick one, sometimes twice. */
export class Reward extends Phaser.Scene {
  constructor() {
    super('reward');
  }

  create(data: { again?: boolean }): void {
    const r = run();
    const p = r.pending!;
    backdrop(this, r.region, 0.6);
    const m = enter(this, 'map');
    new TopBar(m);
    new RosterBar(m, 478);
    centred(this, VIEW_W / 2, 58, p.title, 4, C.gold1);
    const extras = [p.gold ? `+${p.gold} COINS` : '', p.interest ? `+${p.interest} INTEREST` : '', p.hearts ? `+${p.hearts} HEARTS` : ''].filter(Boolean).join('   ');
    const relics = p.stages[0][0]?.type === 'relic' && p.stages[0].every((w) => w.type === 'relic');
    centred(this, VIEW_W / 2, 104, data.again || !extras ? '' : extras, 2, C.butter);
    centred(this, VIEW_W / 2, 126, relics ? 'CHOOSE A RELIC' : 'CHOOSE A REWARD', 2, C.cream1);

    const list = p.stages[0];
    const w = Math.min(230, Math.floor((VIEW_W - 40 - (list.length - 1) * 14) / list.length));
    const left = (VIEW_W - (list.length * w + (list.length - 1) * 14)) / 2;
    const best = Math.max(...list.map((q) => ['common', 'uncommon', 'rare'].indexOf(describe(r, q).rarity)));
    this.time.delayedCall(220, () => audio.reveal(best));
    const first = m.items.length;
    list.forEach((q, i) => {
      const merges = q.type === 'monster' && mergeIndex(r, q.unit) >= 0;
      card(m, Math.round(left + i * (w + 14)), 158, w, 262, {
        ...describe(r, q), level: q.type === 'monster' ? q.unit.level : q.type === 'level' ? r.roster[q.index].level + 1 : undefined,
        badge: merges ? 'MERGES!' : undefined, onPress: () => this.take(m, q),
      });
    });
    button(m, VIEW_W / 2 - 150, 430, 300, 42, { label: `TAKE ${SKIP_GOLD} GOLD INSTEAD`, tone: 'quiet', onPress: () => { skipReward(r); audio.buy(); this.next(); } });
    m.setFocus(m.items[first]);
  }

  private take(m: Menu, q: Prize): void {
    const r = run();
    const evolved = r.stats.evolved;
    const got = takeReward(r, q);
    if (!got.ok) {
      pickUnit(m, 'NO ROOM! WHO LEAVES?', 'Your cart only fits 8 monsters.', () => true, (i) => { takeReward(r, q, i); this.next(); });
      return;
    }
    if (r.stats.evolved > evolved) {
      audio.evolve();
      const u = r.roster[got.index] ?? r.roster[r.roster.length - 1];
      const b = describe(r, { type: 'monster', unit: u });
      toast(this, `EVOLVED: ${b.title}`, b.body, b.icon);
    } else audio.buy();
    this.next();
  }

  private next(): void {
    const r = run();
    toastAchievements(this, checkAchievements(r), false);
    if (nextStage(r)) return route(this);
    autosave();
    again(this, { again: true });
  }
}
