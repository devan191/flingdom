import Phaser from 'phaser';
import { C, num } from '../art/palette';
import { audio } from '../audio/audio';
import { VIEW_H, VIEW_W } from '../config';
import { FOES, MONSTERS, type FoeKind, type MonsterKind } from '../sim/defs';
import { save } from '../store';
import { reducedMotion } from './fx';
import { box, button, centred, label, Menu, pic, type Button } from './ui';

type Obj = Phaser.GameObjects.GameObject;
/** Everything on the open page is made through this, so it can be cleared away again. */
interface Page { title: string; draw: (p: Painter) => void }
interface Painter {
  say: (x: number, y: number, str: string, o?: { scale?: number; color?: string; max?: number }) => Phaser.GameObjects.BitmapText;
  pic: (x: number, y: number, key: string, max: number) => Phaser.GameObjects.Image;
  g: Phaser.GameObjects.Graphics;
  /** Runs every frame while the page is open. t is seconds since it opened. */
  each: (f: (t: number) => void) => void;
}
const L = 70;
const TOP = 104;

const PAGES: Page[] = [
  { title: 'THE IDEA', draw: (p) => {
    p.say(L, TOP, 'You are Lord Gloam. You hid your heart so well that you forgot you ever had one. Now strangers live in your house.', { max: 800 });
    p.say(L, TOP + 60, 'You have five old friends and a catapult. They would like to help.', { max: 800 });
    p.pic(190, 300, 'lord-point', 110);
    p.pic(330, 270, 'imp-fly', 60).setRotation(-0.4);
    for (const [i, k] of (['knight-worry', 'squire-panic', 'cook-worry'] as const).entries()) p.pic(610 + i * 74, 296, k, 74);
    p.say(L, 364, 'THROW monsters at the building. Everyone inside has to go.', { color: C.gold1 });
    p.say(L, 394, 'WIN when no heroes are left. How much building is left does not matter.', { color: C.gold1 });
    p.say(L, 424, 'NOBODY IS HURT. They all land in a haystack. It is in the contract.', { color: C.gold1 });
  } },
  { title: 'THROWING', draw: (p) => {
    p.say(L, TOP, '1. Press anywhere and drag back, like a slingshot. Further back throws harder. The dots show the path.', { max: 800 });
    p.say(L, TOP + 58, '2. Let go to throw.');
    p.say(L, TOP + 86, '3. Click once more while your monster is flying to use its special power!', { color: C.gold1, max: 800 });
    const [ox, oy] = [210, 372];
    const m = p.pic(ox, oy, 'slime-ready', 40);
    const minis = [0, 1, 2].map(() => p.pic(0, 0, 'slime-mini', 26).setVisible(false));
    const tip = p.say(0, 0, 'CLICK!', { color: C.gold0 }).setVisible(false);
    for (const [x, y, w, h] of [[690, 390, 22, 70], [780, 390, 22, 70], [680, 368, 134, 20], [712, 306, 18, 60], [762, 306, 18, 60], [700, 286, 94, 20]]) {
      p.g.fillStyle(num(C.ink)).fillRect(x, y, w, h).fillStyle(num(C.wood1)).fillRect(x + 2, y + 2, w - 4, h - 4);
    }
    p.pic(747, 420, 'squire-worry', 56);
    const dots = p.g.scene.add.graphics().setDepth(20);
    p.each((t) => {
      const s = t % 4;
      dots.clear();
      const pull = Math.min(1, s / 1.1);
      const at = (u: number) => ({ x: ox + 470 * u, y: oy - 480 * u + 470 * u * u });
      const flying = s > 1.5;
      const u = (s - 1.5) / 1.35;
      if (!flying) {
        m.setTexture('slime-ready').setVisible(true).setPosition(ox - 60 * pull, oy + 34 * pull);
        for (let i = 1; i < 9; i++) { const q = at(i * 0.055 * pull); dots.fillStyle(num(C.cream0)).fillRect(q.x, q.y, 5, 5); }
        dots.lineStyle(2, num(C.gold0), 0.8).lineBetween(ox, oy, m.x, m.y);
        minis.forEach((k) => k.setVisible(false));
        tip.setVisible(false);
      } else {
        const q = at(Math.min(1, u));
        const split = u > 0.55;
        m.setTexture('slime-fly').setVisible(!split).setPosition(q.x, q.y);
        minis.forEach((k, i) => k.setVisible(split && u < 1.02).setPosition(q.x, q.y + (i - 1) * Math.min(1, (u - 0.55) * 3) * 48));
        tip.setVisible(u > 0.42 && u < 0.85).setPosition(at(0.55).x - 40, at(0.55).y - 44);
      }
      dots.setVisible(m.active);
    });
  } },
  { title: 'YOUR MONSTERS', draw: (p) => {
    p.say(L, TOP, 'Each monster can be thrown once per wave. Pick who goes next at the bottom of the screen, or with the number keys. If you run out, you lose a heart and they all come back.', { max: 820 });
    const kinds = (['slime', 'imp', 'ghost', 'golem', 'bat'] as MonsterKind[]);
    const met = (Object.keys(MONSTERS) as MonsterKind[]).filter((k) => !kinds.includes(k) && save.seen.monsters.includes(k)).slice(0, 1);
    [...kinds, ...met].forEach((k, i) => {
      const [x, y] = [L + 24 + (i % 2) * 420, 212 + Math.floor(i / 2) * 70];
      p.pic(x, y + 16, `${k}-ready`, 50);
      p.say(x + 40, y, MONSTERS[k].name, { color: C.slime0 });
      p.say(x + 40, y + 20, MONSTERS[k].hint, { color: C.cream1, max: 350 });
    });
    p.say(L, 426, 'Two of the same kind merge into a stronger one. At level 3 they evolve.', { color: C.gold1 });
  } },
  { title: 'THE DEMON HAND', draw: (p) => {
    p.say(L, TOP, 'Breaking things fills the purple DREAD bar. When it glows, you can reach out and grab things yourself.', { max: 800 });
    p.say(L, TOP + 62, 'Press on any block or hero, drag, and let go to fling it.', { color: C.gold1 });
    const hero = p.pic(300, 330, 'knight-panic', 74);
    const hand = p.pic(300, 290, 'hand-ready', 70).setDepth(24);
    p.g.fillStyle(num(C.ink)).fillRect(560, 402, 250, 22).fillStyle(num(C.night1)).fillRect(563, 405, 244, 16);
    p.say(560, 376, 'DREAD', { color: C.lord0 });
    const bar = p.g.scene.add.graphics().setDepth(20);
    p.each((t) => {
      const s = t % 3.6;
      const held = s > 0.7 && s < 2;
      const k = Math.max(0, Math.min(1, (s - 0.7) / 1.3));
      const x = 210 + k * 230;
      const y = 350 - Math.sin(k * 1.9) * 90;
      hand.setTexture(held ? 'hand-grab' : 'hand-ready').setPosition(x, y - 34).setAlpha(s > 2.2 ? 0 : 1);
      const f = Math.max(0, s - 2);
      hero.setTexture(held || f ? 'knight-panic' : 'knight-worry').setPosition(x + f * 640, y - f * 160 + f * f * 420).setRotation(f * 9);
      bar.clear().fillStyle(num(C.lord1)).fillRect(563, 405, 244 * (held ? 0.9 - k * 0.5 : s > 2 ? 0.4 + (s - 2) * 0.3 : 0.9), 16);
    });
    p.say(L, 436, 'It also catches cannonballs. Throw them back.', { color: C.cream1 });
  } },
  { title: 'WHO LIVES IN THERE', draw: (p) => {
    p.say(L, TOP, 'Heroes act after every throw. Point at anybody in a building to see what they do. Watch their faces, too: they know when you are about to get it right.', { max: 820 });
    const kinds: FoeKind[] = ['knight', 'priest', 'engineer', 'archer', 'bombardier', 'paladin', 'taxman', 'goose'];
    kinds.forEach((k, i) => {
      const [x, y] = [L + 20 + (i % 2) * 420, 186 + Math.floor(i / 2) * 60];
      p.pic(x, y + 16, `${k}-idle`, 48);
      p.say(x + 38, y, FOES[k].name, { color: C.blue0 });
      p.say(x + 38, y + 20, FOES[k].hint, { color: C.cream1, max: 356 });
    });
  } },
  { title: 'KNOCKING THINGS DOWN', draw: (p) => {
    p.say(L, TOP, 'Buildings come down under their own weight. Take out what holds them up, and gravity does the rest.', { max: 800 });
    const rows: [string, string, string][] = [
      ['keg', 'GUNPOWDER', 'Goes off with a bang, and sets off everything next to it.'],
      ['wood', 'WOOD AND THATCH', 'Weak, and it burns. Fire spreads.'],
      ['stone', 'STONE AND IRON', 'Tough. Use heavy monsters, or pull out the floor below.'],
      ['glass', 'GLASS AND ICE', 'Shatters at a touch.'],
      ['gold', 'GOLD', 'Breaking it pays. So does breaking anything else, a little.'],
    ];
    const tint: Record<string, string> = { keg: C.imp1, wood: C.wood1, stone: C.cream3, glass: C.glass1, gold: C.gold1 };
    rows.forEach(([key, name, what], i) => {
      const y = 172 + i * 46;
      p.g.fillStyle(num(C.ink)).fillRect(L, y, 32, 32).fillStyle(num(tint[key])).fillRect(L + 3, y + 3, 26, 26).fillStyle(num(C.cream0), 0.35).fillRect(L + 3, y + 3, 26, 5);
      p.say(L + 48, y - 1, name, { color: C.gold1 });
      p.say(L + 48, y + 18, what, { color: C.cream1 });
    });
    p.say(L, 414, 'CHAINS: keep things breaking without a pause and each piece pays more.', { color: C.gold1, max: 800 });
  } },
  { title: 'THE ROAD HOME', draw: (p) => {
    p.say(L, TOP, 'WALK with the arrow keys or WASD, or press where you want to go. Hold Shift to run. TALK and look at things with Z, or press on them. Where the road splits, a sign on each branch shows what is at the end of it. Pick one, and the others close behind you:', { max: 820 });
    const stops: [string, string, string][] = [
      ['node-battle', 'BATTLE', 'Evict everyone, choose a reward.'], ['node-elite', 'ELITE', 'Harder. Always pays a relic.'],
      ['node-shop', 'SHOP', 'Buy monsters, relics and hearts.'], ['node-event', 'STRANGER', 'Something odd, and a choice.'],
      ['node-treasure', 'TREASURE', 'A free relic.'], ['node-rest', 'CAMPFIRE', 'Heal, or train a monster.'],
    ];
    stops.forEach(([icon, name, what], i) => {
      const [x, y] = [L + 24 + (i % 2) * 420, 190 + Math.floor(i / 2) * 58];
      p.pic(x, y + 16, icon, 44);
      p.say(x + 38, y, name, { color: C.gold1 });
      p.say(x + 38, y + 20, what, { color: C.cream1, max: 356 });
    });
    p.say(L, 372, 'HEARTS are your whole run. Lose them all and the road starts over, but you keep your memories, and DEEDS that buy lasting upgrades at HOME.', { max: 800 });
    p.say(L, 424, 'Four lands. At the end of each, somebody has something of yours.', { color: C.cream2, max: 800 });
  } },
];

/** How to play. Opens over the title, the settings or a paused battle, and hands back where it came from. */
export class Help extends Phaser.Scene {
  private bits: Obj[] = [];
  private ticks: ((t: number) => void)[] = [];
  private page = 0;
  private age = 0;

  constructor() {
    super('help');
  }

  create(data: { from: string }): void {
    this.cameras.main.setScroll((VIEW_W - this.scale.width) / 2, (VIEW_H - this.scale.height) / 2);
    this.add.rectangle(VIEW_W / 2, VIEW_H / 2, VIEW_W * 1.3, VIEW_H * 1.3, num(C.ink), 0.9).setInteractive();
    const m = new Menu(this);
    box(this.add.graphics(), 30, 14, 900, 512, { edge: C.gold1 });
    this.bits = [];
    this.page = 0;
    const close = () => { this.scene.resume(data.from); this.scene.stop(); };
    m.onBack = close;
    const back = button(m, 52, 466, 150, 46, { label: 'BACK', tone: 'quiet', onPress: () => (this.page ? show(this.page - 1) : close()) });
    const next: Button = button(m, 738, 466, 170, 46, { label: 'NEXT', tone: 'main', onPress: () => (this.page < PAGES.length - 1 ? show(this.page + 1) : close()) });
    const dots = this.add.graphics().setDepth(20);
    const show = (n: number) => {
      if (n !== this.page) audio.click();
      this.page = n;
      this.age = 0;
      this.bits.forEach((b) => b.destroy());
      this.bits = [];
      this.ticks = [];
      const keep = <T extends Obj>(o: T): T => { this.bits.push(o); return o; };
      keep(centred(this, VIEW_W / 2, 36, PAGES[n].title, 4, C.gold1));
      const g = keep(this.add.graphics().setDepth(11));
      PAGES[n].draw({
        g,
        say: (x, y, str, o = {}) => keep(label(this, x, y, str, o.scale ?? 2, o.color ?? C.cream0, o.max ?? 0)),
        pic: (x, y, key, max) => keep(pic(this, x, y, key, max)).setDepth(14),
        each: (f) => this.ticks.push(f),
      });
      // Loose graphics a page made for its little animation go with it.
      for (const o of this.children.list) if (o instanceof Phaser.GameObjects.Graphics && o.depth === 20 && o !== dots && !this.bits.includes(o)) this.bits.push(o);
      back.set({ label: n ? 'BACK' : 'CLOSE' });
      next.set({ label: n === PAGES.length - 1 ? 'GOT IT' : 'NEXT' });
      dots.clear();
      PAGES.forEach((_, i) => dots.fillStyle(num(i === n ? C.gold1 : C.plum)).fillRect(VIEW_W / 2 - PAGES.length * 11 + i * 22, 484, 12, 12));
      this.ticks.forEach((f) => f(0));
    };
    show(0);
    m.setFocus(next.item);
  }

  override update(_t: number, ms: number): void {
    // One still picture is enough for anyone who prefers less movement.
    this.age = reducedMotion() ? 1.05 : this.age + Math.min(ms, 60) / 1000;
    this.ticks.forEach((f) => f(this.age));
  }
}
