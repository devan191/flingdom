import Phaser from 'phaser';
import { C, num } from '../art/palette';
import { audio } from '../audio/audio';
import { VIEW_W } from '../config';
import { startRun, route } from '../run/flow';
import { wrap } from '../run/wrap';
import { persist, save } from '../store';
import { CAST, SCENES, type Line, type SceneId, type Speaker, type StoryScene } from '../story/script';
import { flashOn, reducedMotion, text } from './fx';
import { backdrop, box, button, centred, enter, go, hotspot, label, pic } from './ui';

export interface StoryData { id: SceneId; /** Where to go afterwards. */ then: 'start' | 'route' | 'codex' }
const FLOOR = 366;
const BOX = { x: 40, y: 380, w: 880, h: 148 };
const LINES_W = 832;
const FEELING: Record<string, string> = { ANGER: C.imp1, FEAR: C.ghost2, JOY: C.gold1, GRIEF: C.blue1, LOVE: C.pink };

interface Actor { who: Speaker; img: Phaser.GameObjects.Image; home: number }

/** Two people and a box of words. Lord Gloam always stands on the left; everybody else takes the right. */
export class Story extends Phaser.Scene {
  private script!: StoryScene;
  private at = -1;
  private line!: Line;
  private full = '';
  private shown = 0;
  private age = 0;
  private words!: Phaser.GameObjects.BitmapText;
  private plate!: Phaser.GameObjects.Graphics;
  private title!: Phaser.GameObjects.BitmapText;
  private more!: Phaser.GameObjects.BitmapText;
  private left: Actor | null = null;
  private right: Actor | null = null;
  private keep: { key: string; bits: Phaser.GameObjects.GameObject[] } | null = null;
  private ended = false;
  private after!: StoryData;

  constructor() {
    super('story');
  }

  create(data: StoryData): void {
    this.after = data;
    this.script = SCENES[data.id];
    this.at = -1;
    this.age = this.shown = 0;
    this.left = this.right = this.keep = null;
    this.ended = false;
    const { fire, region } = this.script;
    backdrop(this, region, fire ? 0.62 : 0.3);
    const m = enter(this, fire || data.id === 'after-3' || data.id.startsWith('win') ? 'tea' : data.id.startsWith('before') ? 'boss' : 'map');
    if (fire) {
      const glow = this.add.circle(VIEW_W / 2, 330, 190, num(C.gold2), 0.13).setDepth(2);
      if (!reducedMotion()) this.tweens.add({ targets: glow, scale: 1.09, alpha: 0.7, duration: 330, yoyo: true, repeat: -1 });
      this.add.sprite(VIEW_W / 2, FLOOR, 'fire-0').setOrigin(0.5, 1).setScale(5).setDepth(5).play('fire');
    }
    // Black bars, so it feels like a scene and not a menu.
    this.add.rectangle(VIEW_W / 2, 28, VIEW_W, 56, num(C.ink)).setDepth(9);
    this.add.rectangle(VIEW_W / 2, 454, VIEW_W, 172, num(C.ink)).setDepth(9);
    box(this.add.graphics().setDepth(10), BOX.x, BOX.y, BOX.w, BOX.h, { edge: C.lord2 });
    this.plate = this.add.graphics().setDepth(11);
    this.title = label(this, 0, 0, '', 2, C.gold1);
    this.words = label(this, BOX.x + 24, BOX.y + 28, '', 3, C.cream0);
    this.more = label(this, BOX.x + BOX.w - 22, BOX.y + BOX.h - 26, 'NEXT >', 2, C.gold1).setOrigin(1, 0).setVisible(false);

    const { item } = hotspot(m, 0, 58, VIEW_W, 482, { press: () => this.press() });
    button(m, 846, 6, 106, 44, { label: 'SKIP', tone: 'quiet', onPress: () => this.finish() });
    m.onBack = () => this.finish();
    m.setFocus(item);
    this.next();
  }

  private press(): void {
    if (this.shown < this.full.length) this.shown = this.full.length;
    else this.next();
  }

  private next(): void {
    this.at++;
    if (this.at >= this.script.lines.length) return this.finish();
    if (this.at) audio.click();
    this.line = this.script.lines[this.at];
    const { who, say, item, feeling } = this.line;
    this.full = wrap(say, LINES_W, 3);
    this.shown = this.age = 0;
    this.words.setText('').setTint(num(who === 'none' ? C.lord0 : C.cream0));
    this.more.setVisible(false);
    this.cast(who);
    const name = CAST[who].name;
    this.plate.clear();
    this.title.setText(name);
    if (name) {
      const w = this.title.width + 24;
      const x = who === 'gloam' ? BOX.x + 20 : BOX.x + BOX.w - 20 - w;
      const tone = who === 'gloam' ? C.lord0 : C.gold1;
      box(this.plate, x, BOX.y - 17, w, 34, { edge: tone, fill: C.night1 });
      this.title.setPosition(x + 12, BOX.y - 8).setTint(num(tone));
    }
    this.show(item ? `keep-${item}` : null);
    if (feeling) this.feel(feeling);
  }

  /** Brings the speaker on stage and lets the other one listen. */
  private cast(who: Speaker): void {
    if (who !== 'none') {
      const side = who === 'gloam' ? 'left' : 'right';
      if (this[side]?.who !== who) {
        this[side]?.img.destroy();
        const c = CAST[who];
        const home = side === 'left' ? 230 : 730;
        const img = this.add.image(home, FLOOR, this.key(who, c.rest)).setOrigin(0.5, 1).setDepth(6);
        img.setScale(Math.min(5, Math.max(2, Math.floor(270 / Math.max(img.width, img.height)))));
        // Monsters are drawn facing right, heroes facing left.
        img.setFlipX(['grudge', 'fizz', 'murmur', 'gloop', 'flaps'].includes(who));
        if (!reducedMotion()) {
          img.x = home + (side === 'left' ? -90 : 90);
          img.setAlpha(0);
          this.tweens.add({ targets: img, x: home, alpha: 1, duration: 220, ease: 'Quad.Out' });
        }
        this[side] = { who, img, home };
      }
    }
    for (const a of [this.left, this.right]) a?.img.setTint(a.who === who ? 0xffffff : 0x8a7f9e);
  }
  private key(who: Speaker, pose: string): string {
    const base = CAST[who].key;
    const key = pose ? `${base}-${pose}` : base;
    return this.textures.exists(key) ? key : base;
  }

  /** Holds something up in the middle for everybody to look at. */
  private show(key: string | null): void {
    if (this.keep?.key === key) return;
    this.keep?.bits.forEach((b) => b.destroy());
    this.keep = null;
    if (!key) return;
    const y = 206;
    const rays = this.add.graphics({ x: VIEW_W / 2, y }).setDepth(4);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      rays.fillStyle(num(C.gold0), 0.13).fillTriangle(0, 0, Math.cos(a - 0.14) * 170, Math.sin(a - 0.14) * 170, Math.cos(a + 0.14) * 170, Math.sin(a + 0.14) * 170);
    }
    const img = pic(this, VIEW_W / 2, y, key, 170).setDepth(7);
    if (!reducedMotion()) {
      this.tweens.add({ targets: rays, rotation: Math.PI * 2, duration: 16000, repeat: -1 });
      this.tweens.add({ targets: img, y: y - 8, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    }
    audio.reveal(1);
    this.keep = { key, bits: [rays, img] };
  }

  /** A feeling finds its way home. */
  private feel(name: string): void {
    const color = FEELING[name] ?? C.cream0;
    audio.evolve();
    const word = centred(this, VIEW_W / 2, 72, name, 6, color).setDepth(13);
    const calm = reducedMotion();
    if (!calm) {
      word.setScale(0.2).setAlpha(0);
      this.tweens.add({ targets: word, scale: 1, alpha: 1, duration: 320, ease: 'Back.Out' });
      if (flashOn()) this.cameras.main.flash(260, ...(Object.values(Phaser.Display.Color.HexStringToColor(color).rgba.match(/\d+/g) ?? []).slice(0, 3).map(Number) as [number, number, number]));
      const heart = this.left?.img;
      for (let i = 0; heart && i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        const dot = this.add.rectangle(230 + Math.cos(a) * 190, 270 + Math.sin(a) * 150, 8, 8, num(color)).setDepth(8);
        this.tweens.add({ targets: dot, x: 230, y: 290, scale: 0.4, duration: 520 + (i % 5) * 70, ease: 'Quad.In', onComplete: () => dot.destroy() });
      }
    }
    this.tweens.add({ targets: word, alpha: 0, delay: 2600, duration: 500, onComplete: () => word.destroy() });
  }

  override update(_t: number, ms: number): void {
    if (this.at < 0 || this.at >= this.script.lines.length) return;
    this.age += Math.min(ms, 100) / 1000;
    const { who, pose } = this.line;
    const c = CAST[who];
    if (this.shown < this.full.length) {
      const to = Math.min(this.full.length, Math.max(this.shown, Math.ceil(this.age * 48)));
      if (c.pitch && Math.floor(to / 4) !== Math.floor(this.shown / 4)) audio.babble(c.pitch);
      this.shown = to;
    }
    if (this.words.text.length !== this.shown) this.words.setText(this.full.slice(0, this.shown));
    const done = this.shown >= this.full.length;
    if (done && !this.more.visible) this.more.setText(this.at === this.script.lines.length - 1 ? 'DONE >' : 'NEXT >').setVisible(true);
    this.more.setAlpha(this.age % 0.9 < 0.6 || reducedMotion() ? 1 : 0.35);
    for (const a of [this.left, this.right]) {
      if (!a) continue;
      const speaking = a.who === who;
      const talks = speaking && !done && this.age % 0.24 < 0.13;
      a.img.setTexture(this.key(a.who, talks ? CAST[a.who].talk : speaking && pose ? pose : CAST[a.who].rest));
      a.img.y = FLOOR - (talks && !reducedMotion() ? 4 : 0);
    }
  }

  private finish(): void {
    if (this.ended) return;
    this.ended = true;
    const { id, then } = this.after;
    if (!save.story.includes(id)) save.story.push(id);
    if (then === 'codex') { persist(); return go(this, 'codex', { tab: 4 }); }
    if (then === 'start') {
      save.introSeen = true;
      persist();
      return startRun(this);
    }
    persist();
    route(this);
  }
}

/** A few words from the road, in the corner of the map. */
export function banter(s: Phaser.Scene, who: Speaker, say: string): void {
  const c = CAST[who];
  const key = c.rest ? `${c.key}-${c.rest}` : c.key;
  const lines = wrap(say, 262, 2);
  const img = pic(s, 644, 507, key, 44).setDepth(12);
  const t = text(s, 674, 507 - lines.split('\n').length * 11 + 1, lines, 2, who === 'gloam' ? C.lord0 : C.cream1).setDepth(12);
  if (reducedMotion()) return;
  for (const o of [img, t]) o.setAlpha(0);
  s.tweens.add({ targets: [img, t], alpha: 1, duration: 300, delay: 350 });
  s.tweens.add({ targets: img, y: 503, duration: 420, yoyo: true, repeat: 5, delay: 350 });
}
