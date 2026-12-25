import type Phaser from 'phaser';
import { C, num } from '../art/palette';
import { VIEW_H, VIEW_W } from '../config';
import { text } from './fx';

export type Lesson = 'walk' | 'talk' | 'door';
const LESSONS: Record<Lesson, { keys: string[]; what: string; or: string }> = {
  walk: { keys: ['<', '^', 'v', '>'], what: 'WALK', or: 'or click the ground' },
  talk: { keys: ['Z'], what: 'TALK, LOOK', or: 'or click on it' },
  door: { keys: ['^'], what: 'GO IN', or: 'walk into a door' },
};

/** The controls, on a strip of their own at the foot of the screen. It never speaks, and it leaves as soon as it is not needed. */
export class Coach {
  private root: Phaser.GameObjects.Container;
  private left: Lesson[];
  private lines = new Map<Lesson, { box: Phaser.GameObjects.Container; w: number }>();
  private walked = 0;

  constructor(private scene: Phaser.Scene, lessons: Lesson[]) {
    this.left = [...lessons];
    this.root = scene.add.container(0, VIEW_H - 52).setDepth(45).setAlpha(0);
    for (const l of lessons) this.lines.set(l, this.line(l));
    this.lay();
    scene.tweens.add({ targets: this.root, alpha: 1, duration: 400, delay: 500 });
  }
  private line(l: Lesson): { box: Phaser.GameObjects.Container; w: number } {
    const { keys, what, or } = LESSONS[l];
    const g = this.scene.add.graphics();
    const box = this.scene.add.container(0, 0, [g]);
    let x = 12;
    const caps: number[] = [];
    for (const k of keys) {
      caps.push(x);
      const arrow = '<^v>'.includes(k);
      if (!arrow) box.add(text(this.scene, x + 13, 10, k, 2, C.ink).setOrigin(0.5, 0));
      x += 30;
    }
    const a = text(this.scene, x + 6, 5, what, 2, C.gold0);
    const b = text(this.scene, x + 6, 27, or, 1, C.cream2);
    box.add([a, b]);
    const w = Math.round(x + 6 + Math.max(a.width, b.width) + 14);
    g.fillStyle(num(C.ink), 0.82).fillRect(2, 0, w - 4, 42).fillRect(0, 2, w, 38);
    keys.forEach((k, i) => {
      const cx = caps[i];
      g.fillStyle(num(C.cream3)).fillRect(cx, 7, 26, 27).fillStyle(num(C.cream0)).fillRect(cx, 7, 26, 23).fillStyle(num(C.ink));
      const [mx, my] = [cx + 13, 18];
      if (k === '<') g.fillTriangle(mx - 6, my, mx + 4, my - 7, mx + 4, my + 7);
      if (k === '>') g.fillTriangle(mx + 6, my, mx - 4, my - 7, mx - 4, my + 7);
      if (k === '^') g.fillTriangle(mx, my - 6, mx - 7, my + 4, mx + 7, my + 4);
      if (k === 'v') g.fillTriangle(mx, my + 6, mx - 7, my - 4, mx + 7, my - 4);
    });
    this.root.add(box);
    return { box, w };
  }
  private lay(): void {
    const all = this.left.map((l) => this.lines.get(l)!);
    let x = Math.round((VIEW_W - all.reduce((s, q) => s + q.w + 12, -12)) / 2);
    for (const q of all) { q.box.x = x; x += q.w + 12; }
  }
  /** Tell it how far somebody has walked, and whether anyone is busy talking. */
  update(px: number, busy: boolean): void {
    this.root.setVisible(!busy);
    this.walked += px;
    if (this.walked > 260) this.done('walk');
  }
  done(l: Lesson): void {
    if (!this.left.includes(l)) return;
    this.left = this.left.filter((q) => q !== l);
    const { box } = this.lines.get(l)!;
    this.scene.tweens.add({ targets: box, alpha: 0, y: 14, duration: 350, onComplete: () => { box.destroy(); this.lay(); } });
  }
}
