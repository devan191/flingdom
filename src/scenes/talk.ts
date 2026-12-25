import type Phaser from 'phaser';
import { C, num } from '../art/palette';
import { audio } from '../audio/audio';
import { VIEW_H, VIEW_W } from '../config';
import { pages, TALK } from '../story/pages';
import { reducedMotion, text } from './fx';
import { box, button, pic, type Button, type Menu } from './ui';

export interface Voice { name: string; pitch: number; color: string; face: string | null; flip: boolean; tint?: number }

/** A breath after a full stop, half a breath after a comma. */
const rest = (ch: string, next: string): number => (next && next !== ' ' && next !== '\n' ? 0 : '.!?'.includes(ch) ? 0.24 : ',;:'.includes(ch) ? 0.1 : 0);
const PACE = 1 / 46;

/** The box people talk in. */
export class TalkBox {
  private g: Phaser.GameObjects.Graphics;
  private words: Phaser.GameObjects.BitmapText;
  private name: Phaser.GameObjects.BitmapText;
  private more: Phaser.GameObjects.BitmapText;
  private face: Phaser.GameObjects.Image;
  private queue: string[] = [];
  private full = '';
  private shown = 0;
  private hold = 0;
  private age = 0;
  private voice: Voice | null = null;
  private done: (() => void) | null = null;
  private choices: Button[] = [];

  constructor(private m: Menu) {
    const s = m.scene;
    this.g = s.add.graphics().setDepth(50);
    this.face = pic(s, TALK.x + 66, TALK.y + TALK.h / 2 + 4, 'lord-idle', 96).setDepth(52);
    this.name = text(s, 0, TALK.y + 13, '', 2, C.gold1).setDepth(52);
    this.words = text(s, 0, 0, '', TALK.scale, C.cream0).setDepth(52);
    this.more = text(s, TALK.x + TALK.w - 20, TALK.y + TALK.h - 26, '>', 3, C.gold1).setOrigin(1, 0).setDepth(52);
    this.hide();
  }
  /** Sits at the foot of the screen instead of the top, whichever keeps clear of the people talking. */
  low = false;
  private get y(): number { return this.low ? VIEW_H - TALK.h - 14 : TALK.y; }
  get open(): boolean { return this.g.visible; }
  /** Letters are still appearing. */
  get busy(): boolean { return this.open && this.shown < this.full.length; }
  get asking(): boolean { return this.choices.length > 0; }

  say(voice: Voice, line: string): Promise<void> {
    this.voice = voice;
    this.queue = pages(line, !!voice.face);
    this.g.setVisible(true).clear();
    box(this.g, TALK.x, this.y, TALK.w, TALK.h, { edge: voice.name ? voice.color : C.lord2 });
    const left = TALK.x + 24 + (voice.face ? TALK.face : 0);
    if (voice.face) {
      this.g.fillStyle(num(C.night1)).fillRect(TALK.x + 14, this.y + 14, 108, TALK.h - 28);
      this.look(voice.face, voice.flip);
    }
    this.face.setVisible(!!voice.face).setTint(voice.tint ?? 0xffffff);
    this.name.setText(voice.name).setTint(num(voice.color)).setPosition(left, this.y + 13).setVisible(!!voice.name);
    this.words.setPosition(left, this.y + (voice.name ? 37 : 26)).setTint(num(voice.name ? C.cream0 : C.lord0)).setVisible(true);
    this.face.y = this.y + TALK.h / 2 + 4;
    this.more.y = this.y + TALK.h - 26;
    this.turn();
    return new Promise((ok) => { this.done = ok; });
  }
  /** Changes the picture beside the words. */
  look(key: string, flip: boolean): void {
    if (this.face.texture.key !== key) {
      this.face.setTexture(key);
      const big = Math.max(this.face.width, this.face.height);
      this.face.setScale(Math.max(1, Math.floor(200 / big) / 2));
    }
    this.face.setFlipX(flip);
  }
  private turn(): void {
    this.full = this.queue.shift()!;
    this.shown = this.hold = 0;
    this.words.setText('');
    this.more.setVisible(false);
  }
  /** One press finishes the sentence, the next moves on. */
  press(): void {
    if (!this.open || this.asking) return;
    if (this.busy) { this.shown = this.full.length; this.words.setText(this.full); return; }
    audio.click();
    if (this.queue.length) return this.turn();
    const ok = this.done;
    this.done = null;
    ok?.();
  }
  private pick: ((i: number) => void) | null = null;
  /** Answers the open question, as a press on that button would. */
  choose(i: number): void {
    if (this.asking) this.pick?.(Math.min(i, this.choices.length - 1));
  }
  ask(options: string[]): Promise<number> {
    return new Promise((ok) => {
      this.m.keys = true;
      const w = Math.min(430, Math.floor((TALK.w - (options.length - 1) * 16) / options.length));
      const left = (VIEW_W - options.length * w - (options.length - 1) * 16) / 2;
      this.choices = options.map((label, i) => button(this.m, left + i * (w + 16), this.low ? this.y - 60 : TALK.y + TALK.h + 10, w, 50, { label, onPress: () => pick(i) }));
      const pick = this.pick = (i: number) => {
        this.choices.forEach((b) => b.destroy());
        this.choices = [];
        this.m.keys = false;
        this.m.items = this.m.items.filter((it) => !mine.includes(it));
        this.m.setFocus(null);
        ok(i);
      };
      const mine = this.choices.map((c) => c.item);
      this.m.setFocus(mine[0]);
    });
  }
  hide(): void {
    for (const o of [this.g, this.words, this.name, this.more, this.face]) o.setVisible(false);
    this.choices.forEach((b) => b.destroy());
    this.choices = [];
    this.full = '';
    this.shown = 0;
  }
  /** Somebody else is in charge now; whoever was waiting is let go. */
  cut(): void {
    const ok = this.done;
    this.done = null;
    this.queue = [];
    this.hide();
    ok?.();
  }

  update(dt: number): void {
    if (!this.open || this.asking) return;
    this.age += dt;
    if (this.busy) {
      this.hold -= dt;
      while (this.hold <= 0 && this.busy) {
        const ch = this.full[this.shown++];
        this.hold += PACE + (this.busy ? rest(ch, this.full[this.shown]) : 0);
        if (this.voice!.pitch && this.shown % 3 === 1 && /\w/.test(ch)) audio.babble(this.voice!.pitch);
      }
      this.words.setText(this.full.slice(0, this.shown));
    } else {
      this.more.setVisible(true);
      this.more.x = TALK.x + TALK.w - 20 + (reducedMotion() ? 0 : Math.round(Math.sin(this.age * 7) * 3));
    }
  }
}
