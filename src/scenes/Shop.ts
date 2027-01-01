import Phaser from 'phaser';
import { C } from '../art/palette';
import { audio } from '../audio/audio';
import { VIEW_W } from '../config';
import { route } from '../run/flow';
import { checkAchievements } from '../run/progress';
import { buyHeal, describe, openShop, PRICES, priceOf, rerollPrice, rerollShop, takeReward } from '../run/rewards';
import { autosave, canAdd, dropUnit, leaveNode, levelUp, mergeIndex, pay, ROSTER_MIN, run, type Reward } from '../run/state';
import { again, backdrop, box, button, centred, enter, label, pic, pickUnit, RARITY_COLOR, RosterBar, tile, toast, toastAchievements, TopBar, type Button, type Menu } from './ui';

interface Slot { price: number; sold: boolean }

export class Shop extends Phaser.Scene {
  private chosen = 0;
  constructor() {
    super('shop');
  }

  create(data: { chosen?: number }): void {
    const r = run();
    const s = openShop(r);
    const story = r.mode === 'story';
    autosave();
    this.chosen = data.chosen ?? 0;
    backdrop(this, r.region, 0.6);
    const m = enter(this, 'shop');
    new TopBar(m);
    new RosterBar(m, 478);
    centred(this, VIEW_W / 2, 54, story ? "MOSS TUPPENCE'S CART" : 'BLACK MARKET', 3, C.gold1);

    const goods: { reward: Reward; slot: Slot }[] = [
      ...s.units.map((q) => ({ reward: { type: 'monster' as const, unit: q.unit }, slot: q })),
      ...s.relics.map((q) => ({ reward: { type: 'relic' as const, id: q.id }, slot: q })),
    ];
    if (goods[this.chosen]?.slot.sold) this.chosen = Math.max(0, goods.findIndex((x) => !x.slot.sold));

    // One stall of goods; the chosen one is explained below with its buy button.
    const g = this.add.graphics().setDepth(10);
    box(g, 20, 92, 920, 112, { edge: C.wood1, fill: C.night0 });
    const tiles = goods.map((q, i) => {
      const x = story ? VIEW_W / 2 - goods.length * 75 + 15 + i * 150 : 44 + i * 150 + (i > 2 ? 12 : 0);
      const b = describe(r, q.reward);
      const t = tile(m, x + 26, 102, 68, { icon: b.icon, level: q.reward.type === 'monster' ? q.reward.unit.level : undefined, edge: RARITY_COLOR[b.rarity], enabled: !q.slot.sold, onPress: () => { audio.click(); show(i); } });
      if (q.slot.sold) t.root.setAlpha(0.25);
      const rich = r.gold >= q.slot.price;
      const cost = label(this, x + 60, 176, q.slot.sold ? 'SOLD' : String(q.slot.price), 2, q.slot.sold ? C.cream4 : rich ? C.gold1 : C.coral).setOrigin(0.5, 0);
      if (!q.slot.sold) pic(this, x + 60 - cost.width / 2 - 12, 184, 'coin-0', 18).setDepth(12);
      return t;
    });

    box(this.add.graphics().setDepth(10), 20, 212, 920, 118, { edge: C.plum });
    let detail: Phaser.GameObjects.GameObject[] = [];
    let buy: Button | null = null;
    const show = (i: number) => {
      this.chosen = i;
      tiles.forEach((t, k) => t.select(k === i));
      detail.forEach((d) => d.destroy());
      detail = [];
      buy?.destroy();
      buy = null;
      const q = goods[i];
      if (!q) return;
      const b = describe(r, q.reward);
      const merges = q.reward.type === 'monster' && mergeIndex(r, q.reward.unit) >= 0;
      detail = [
        label(this, 40, 228, b.title + (q.reward.type === 'monster' ? `  LEVEL ${q.reward.unit.level}` : ''), 3, RARITY_COLOR[b.rarity]),
        label(this, 40, 264, (merges ? 'MERGES WITH YOURS! ' : '') + b.body, 2, C.cream1, 620),
      ];
      buy = button(m, 700, 236, 220, 68, { label: q.slot.sold ? 'SOLD' : `BUY ${q.slot.price}`, scale: 3, tone: 'main', enabled: !q.slot.sold && r.gold >= q.slot.price, onPress: () => this.buy(m, q.reward, q.slot) });
    };
    show(this.chosen);

    const service = (x: number, name: string, price: number, on: boolean, act: () => void) =>
      button(m, x, 340, 222, 62, { label: name, sub: on || price ? `${price} COINS` : '', enabled: on && r.gold >= price, onPress: act });
    service(story ? 252 : 20, 'HEAL 1 HEART', priceOf(r, PRICES.heal), !s.healed && r.hearts < r.maxHearts, () => { if (buyHeal(r)) { audio.heart(true); this.again(); } });
    const train = priceOf(r, PRICES.train);
    if (!story) service(252, 'TRAIN A MONSTER', train, !s.trained && r.roster.some((u) => u.level < 3), () =>
      pickUnit(m, 'TRAIN WHO?', 'GAINS ONE LEVEL.', (u) => u.level < 3, (i) => { if (pay(r, train)) { this.train(i); s.trained = true; this.again(); } }));
    const bye = priceOf(r, PRICES.remove);
    if (!story) service(484, 'SAY GOODBYE', bye, !s.removed && r.roster.length > ROSTER_MIN, () =>
      pickUnit(m, 'WHO GOES HOME?', 'A smaller team means fewer throws per wave.', () => true, (i) => { if (pay(r, bye)) { dropUnit(r, i); s.removed = true; this.again(); } }));
    service(story ? 484 : 716, 'NEW STOCK', rerollPrice(r), true, () => { if (rerollShop(r)) { this.chosen = 0; audio.reveal(0); this.again(); } });

    button(m, VIEW_W / 2 - 130, 414, 260, 50, { label: 'LEAVE', scale: 3, onPress: () => this.leave() });
    m.onBack = () => this.leave();
    m.setFocus(tiles[this.chosen]?.item ?? null);
  }

  private train(i: number): void {
    const r = run();
    const before = r.stats.evolved;
    levelUp(r, i);
    if (r.stats.evolved > before) audio.evolve();
  }
  private buy(m: Menu, reward: Reward, slot: Slot): void {
    const r = run();
    const take = (replace?: number) => {
      if (slot.sold || !pay(r, slot.price)) return void audio.denied();
      slot.sold = true;
      const before = r.stats.evolved;
      takeReward(r, reward, replace);
      if (r.stats.evolved > before) { audio.evolve(); toast(this, 'IT EVOLVED!', 'Your monsters merged into something much bigger.'); } else audio.buy();
      this.again();
    };
    if (reward.type === 'monster' && !canAdd(r, reward.unit)) pickUnit(m, 'NO ROOM! WHO LEAVES?', 'There is only room for 8 monsters.', () => true, take);
    else take();
  }
  private again(): void {
    toastAchievements(this, checkAchievements(run()), false);
    autosave();
    again(this, { chosen: this.chosen });
  }
  private leave(): void {
    audio.click();
    leaveNode(run());
    route(this);
  }
}
