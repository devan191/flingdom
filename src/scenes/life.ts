import Phaser from 'phaser';
import type { Scenery } from '../art/world';
import { ARENA_W } from '../config';
import { makeRng } from '../sim/rng';
import { DEPTH, DUSK, reducedMotion } from './fx';
import { ensureScenery } from './textures';

interface FlyerDef { k: Scenery; scale: number; speed: number; bob: number; /** Gold for hitting it, before the usual sharing out. */ worth: number; word: string; flock?: number }
const FLYERS: Record<string, FlyerDef> = {
  bird: { k: 'bird', scale: 2, speed: 62, bob: 5, worth: 0, word: '', flock: 5 },
  gull: { k: 'gull', scale: 1.5, speed: 54, bob: 8, worth: 0, word: '', flock: 4 },
  balloon: { k: 'balloon', scale: 1, speed: 20, bob: 7, worth: 16, word: 'POP!' },
  biplane: { k: 'biplane', scale: 1, speed: 105, bob: 10, worth: 26, word: 'MAYDAY!' },
  airship: { k: 'airship', scale: 1, speed: 28, bob: 4, worth: 22, word: 'OH, THE PAPERWORK!' },
  whale: { k: 'whale', scale: 1.5, speed: 24, bob: 9, worth: 40, word: 'SORRY!' },
};
/** Who uses the sky over each country. */
const SKY: string[][] = [['bird', 'balloon', 'biplane', 'bird', 'balloon'], ['bird', 'airship', 'biplane', 'balloon'], ['gull', 'biplane', 'airship', 'gull', 'whale'], ['bird', 'airship', 'balloon', 'biplane', 'whale']];
/** What stands around the battlefield: tall things for the background, small ones for the near edge. */
const TALL: Scenery[][] = [['windmill', 'waterfall', 'oak', 'maple', 'cottage'], ['frozenfall', 'pine', 'icicle', 'pine'], ['boat', 'lighthouse', 'boat', 'crates'], ['fountain', 'gate', 'statue', 'topiary']];
const SMALL: Scenery[][] = [['hay', 'bush', 'fence', 'scarecrow', 'cart', 'well'], ['snowman', 'penguin', 'cabinet', 'igloo'], ['barrel', 'lamp', 'stall', 'cannon', 'anchor'], ['hedge', 'topiary', 'banner', 'fountain']];

interface Flyer { def: FlyerDef; img: Phaser.GameObjects.Sprite; x: number; y: number; dir: number; t: number; falling: number }

/** The traffic overhead. Shared by the road and the battlefield. */
export class Sky {
  private list: Flyer[] = [];
  private wait = 2;
  private last = '';
  constructor(private scene: Phaser.Scene, private region: number, private o: { width: number; top: number; bottom: number; depth: number; /** Where falling things land. */ ground: number; every: number }) {}

  private launch(): void {
    const names = SKY[this.region].filter((n) => n !== this.last);
    const name = (this.last = names[Math.floor(Math.random() * names.length)]);
    const def = FLYERS[name];
    const dir = Math.random() < 0.5 ? 1 : -1;
    const { key, moves } = ensureScenery(this.scene, def.k);
    const y = this.o.top + Math.random() * (this.o.bottom - this.o.top);
    for (let i = 0; i < (def.flock ?? 1); i++) {
      const img = this.scene.add.sprite(-400, 0, key).setScale(def.scale).setDepth(this.o.depth).setFlipX(dir < 0);
      if (moves && !reducedMotion()) img.play({ key: `w-${def.k}`, startFrame: i % 2 });
      const back = 90 + i * 34;
      this.list.push({ def, img, x: dir > 0 ? -back : this.o.width + back, y: y + (i % 2 ? i : -i) * 9, dir, t: i * 1.3, falling: 0 });
    }
  }
  update(dt: number, puff?: (x: number, y: number, big: boolean) => void): void {
    this.wait -= dt;
    if (this.wait <= 0) { this.launch(); this.wait = this.o.every * (0.7 + Math.random() * 0.7); }
    this.list = this.list.filter((f) => {
      f.t += dt;
      if (f.falling) {
        f.falling += dt * 420;
        f.y += f.falling * dt;
        f.x += f.dir * f.def.speed * dt;
        f.img.rotation += f.dir * dt * 2.2;
        if (Math.random() < 0.5) puff?.(f.x, f.y, false);
        if (f.y > this.o.ground - 12) { puff?.(f.x, this.o.ground - 10, true); f.img.destroy(); return false; }
      } else f.x += f.dir * f.def.speed * dt;
      f.img.setPosition(Math.round(f.x), Math.round(f.y + Math.sin(f.t * 1.7) * f.def.bob));
      if (f.dir > 0 ? f.x < this.o.width + 160 : f.x > -160) return true;
      f.img.destroy();
      return false;
    });
  }
  hit(x: number, y: number): FlyerDef | null {
    const f = this.list.find((q) => q.def.worth && !q.falling && Math.abs(q.img.x - x) < q.img.displayWidth * 0.42 + 10 && Math.abs(q.img.y - y) < q.img.displayHeight * 0.4 + 10);
    if (!f) return null;
    f.falling = 30;
    f.img.setDepth(DEPTH.shot - 1);
    return f.def;
  }
  drift(dx: number): void {
    for (const f of this.list) f.x += dx * 0.3;
  }
}

/** Everything around a battle that is not trying to kill you: mills, ships, fountains and air traffic. */
export class Life {
  private things: { img: Phaser.GameObjects.Sprite; x: number; bob: number }[] = [];
  private sky: Sky;
  private t = 0;
  private stop = 0;
  constructor(private scene: Phaser.Scene, private region: number, private seed: number) {
    this.sky = new Sky(scene, region, { width: ARENA_W, top: -470, bottom: -330, depth: DEPTH.ground - 1, ground: 0, every: 11 });
    this.dress(0);
  }
  private dress(off: number): void {
    const r = makeRng(this.seed * 97 + this.stop++);
    const some = (list: Scenery[]) => list[Math.floor(r() * list.length)];
    const tall = some(TALL[this.region]);
    const spots: [Scenery, number, number][] = [
      // One great thing in the haze behind it all, one landmark by the road, and clutter at the edges.
      [some(TALL[this.region].filter((k) => k !== tall)), 620 + r() * 340, 1.5],
      [tall, 292 + r() * 40, 2],
      [some(SMALL[this.region]), 366 + r() * 20, 1],
      [some(SMALL[this.region]), 1122, 1.5],
    ];
    for (const [i, [k, x, scale]] of spots.entries()) {
      const { key, moves } = ensureScenery(this.scene, k);
      const water = k === 'boat';
      const img = this.scene.add.sprite(x + off, water ? -2 : 2, key).setOrigin(0.5, 1).setScale(scale).setDepth(DEPTH.ground - 1 + i * 0.01).setTint(i === 0 ? 0x6f6394 : DUSK.near);
      if (moves && !reducedMotion()) img.play(`w-${k}`);
      this.things.push({ img, x: x + off, bob: water ? 1 : 0 });
    }
  }
  /** The next stronghold brings its own neighbourhood. */
  next(): void {
    this.dress(ARENA_W);
  }
  roll(dx: number): void {
    for (const t of this.things) t.x += dx;
    this.things = this.things.filter((t) => { if (t.x > -240) return true; t.img.destroy(); return false; });
    this.sky.drift(dx);
  }
  update(dt: number): void {
    this.t += dt;
    for (const t of this.things) t.img.setPosition(Math.round(t.x), (t.bob ? 4 + Math.round(Math.sin(this.t * 1.4) * 3) : 2));
    this.sky.update(dt, (x, y, big) => (this.scene as unknown as { fx: { puff(x: number, y: number, s: number): void } }).fx.puff(x, y, big ? 1.8 : 0.6));
  }
  hit(x: number, y: number): { worth: number; word: string } | null {
    return this.sky.hit(x, y);
  }
}
