import type Phaser from 'phaser';
import { C, num } from '../art/palette';
import type { FoePose } from '../art/heroes';
import { audio } from '../audio/audio';
import { ARENA_W, GRASS, GROUND_Y, PPM } from '../config';
import { wrap } from '../run/wrap';
import type { Battle as Sim, Foe } from '../sim/battle';
import { FOES } from '../sim/defs';
import { EXCHANGES, LORD, linesFor, PITCH, type Mood } from '../story/barks';
import { nameOf, type Name } from '../story/names';
import { DEPTH, text } from './fx';
import type { Stage } from './stage';

interface Bubble {
  who: Foe | null; // null: the evicted lord
  laughing: boolean;
  line: string;
  shown: number;
  age: number; life: number;
  w: number; h: number; x: number; y: number;
  g: Phaser.GameObjects.Graphics;
  label: Phaser.GameObjects.BitmapText;
}
interface Cue { at: number; run: () => void }
const any = <T>(list: T[]): T => list[Math.floor(Math.random() * list.length)];
const WIDTH = 236;
/** Letters per second, roughly as fast as they can be babbled. */
const PACE = 46;

/** The heroes' side of the conversation. Purely for show: it never touches the rules. */
export class Chatter {
  private bubbles: Bubble[] = [];
  private cues: Cue[] = [];
  private said: string[] = [];
  private clock = 0;
  private nextIdle = 4.5;
  private rest: Partial<Record<Mood, number>> = {};
  private names = new Map<number, Name>();

  constructor(private scene: Phaser.Scene, private sim: Sim, private stage: Stage, private seed: number) {}

  name(f: { id: number; kind: Foe['kind'] }): Name {
    let n = this.names.get(f.id);
    if (!n) this.names.set(f.id, (n = nameOf(this.seed, f.id, f.kind)));
    return n;
  }

  // --- what the battle tells us -------------------------------------------

  /** A stronghold has come into view. */
  arrived(): void {
    this.clear();
    this.nextIdle = this.clock + 9;
    this.later(2.6, () => {
      const f = this.sim.boss ?? this.anyone();
      if (!f) return;
      this.bark(f, 'start');
      const back = LORD.boss[f.kind];
      if (back) this.later(3.4, () => this.lord(back));
    });
  }
  /** A throw has come to rest. */
  threw(kills: number, breaks: number): void {
    this.quietFor(5);
    if (kills > 0 || !this.sim.foes.size) return;
    if (breaks === 0) return this.jeer('miss');
    if (breaks <= 3) return this.jeer('feeble');
    if (breaks >= 14) {
      if (Math.random() < 0.6) this.react('crash');
      else if (Math.random() < 0.5) this.lord(any(LORD.crash));
    }
  }
  evicted(e: { id: number; kind: Foe['kind']; last: boolean }): void {
    if (!FOES[e.kind].boss && !e.last && Math.random() < 0.7) this.lord(any(LORD.kill).replace('{NAME}', this.name(e).first), 1.4);
    this.later(0.7, () => {
      if (this.sim.foes.size === 1) this.react('last');
      else if (Math.random() < 0.5) this.react('loss');
    });
  }
  hurt(id: number): void {
    const f = this.sim.foes.get(id);
    if (f && Math.random() < 0.4) this.react('hurt', f);
  }
  grabbed(): void {
    const f = this.sim.held;
    if (f?.type === 'foe') this.bark(f, 'held');
  }
  rang(ids: number[]): void {
    const f = this.sim.foes.get(any(ids));
    if (f) this.bark(f, 'bell');
  }
  burning(id: number): void {
    const f = this.sim.foes.get(id);
    if (f) this.react('fire', f);
  }
  dodged(id: number): void {
    const f = this.sim.foes.get(id);
    if (f) this.later(0.5, () => this.bark(f, 'miss', true));
  }

  // --- expressions --------------------------------------------------------

  /** The face a hero is making, unless something is frightening them. */
  pose(f: Foe): FoePose {
    const b = this.bubbles.find((q) => q.who === f);
    if (b && b.shown < b.line.length + 14) return b.laughing ? (b.age % 0.5 < 0.36 ? 'laugh' : 'talk') : b.age % 0.24 < 0.13 ? 'talk' : 'idle';
    if (b?.laughing) return 'laugh';
    return (this.clock + f.id * 0.73) % 3.7 > 3.57 ? 'blink' : 'idle';
  }
  speaking(f: Foe): boolean {
    return this.bubbles.some((b) => b.who === f);
  }

  // --- choosing who speaks ------------------------------------------------

  private quietFor(seconds: number): void {
    this.nextIdle = Math.max(this.nextIdle, this.clock + seconds);
  }
  private later(seconds: number, run: () => void): void {
    this.cues.push({ at: this.clock + seconds, run });
  }
  private anyone(not?: Foe): Foe | undefined {
    const list = [...this.sim.foes.values()].filter((f) => f !== not && !f.dazed && f.frozen <= 0 && !this.speaking(f));
    return list.length ? any(list) : undefined;
  }
  /** Somebody comments, but not on every little thing. */
  private react(mood: Mood, who = this.anyone()): void {
    if (!who || who.dead || this.clock < (this.rest[mood] ?? 0)) return;
    this.rest[mood] = this.clock + 3;
    this.bark(who, mood);
  }
  /** The whole point of living in a tower: laughing at whoever is outside it. */
  private jeer(mood: 'miss' | 'feeble'): void {
    const boss = this.sim.boss;
    const f = boss && Math.random() < 0.6 ? boss : this.anyone();
    if (!f) return;
    this.bark(f, mood, true);
    if (mood === 'miss') {
      this.stage.pose('sulk', 2600);
      if (Math.random() < 0.45) this.later(1.5, () => { const g = this.anyone(f); if (g) this.say(g, g.kind === 'goose' ? 'HONK HONK!' : any(['HA HA HA!', 'HA! GOOD ONE!', 'HEE HEE HEE!', 'STOP, MY SIDES!']), true); });
      else if (Math.random() < 0.75) this.later(2.1, () => this.lord(any(LORD.miss)));
    }
  }
  private bark(f: Foe, mood: Mood, laughing = false): void {
    // Prefer lines that have not been heard for a while.
    const all = linesFor(f.kind, mood);
    const fresh = all.filter((l) => !this.said.includes(l));
    this.say(f, any(fresh.length ? fresh : all), laughing);
  }
  private chat(): void {
    if (this.sim.foes.size >= 2 && Math.random() < 0.42) {
      const foes = [...this.sim.foes.values()].filter((f) => !FOES[f.kind].boss && f.frozen <= 0);
      const pairs = EXCHANGES.filter((e) => !this.said.includes(e.lines[0])).flatMap((e) => {
        const a = foes.filter((f) => (e.a ? f.kind === e.a : f.kind !== 'goose'));
        const b = foes.filter((f) => (e.b ? f.kind === e.b : f.kind !== 'goose'));
        if (!a.length || !b.length) return [];
        const first = any(a);
        const rest = b.filter((f) => f !== first);
        // Tailored scenes are rarer, so they go first when the right people are in.
        return rest.length ? Array.from({ length: e.a || e.b ? 3 : 1 }, () => ({ e, cast: [first, any(rest)] })) : [];
      });
      if (pairs.length) {
        const { e, cast } = any(pairs);
        let t = 0;
        e.lines.forEach((l, i) => {
          this.later(t, () => { if (cast.every((f) => !f.dead)) this.say(cast[i % 2], l); });
          t += Math.max(1.5, 0.9 + l.length / 20);
        });
        this.nextIdle = this.clock + t + 5 + Math.random() * 4;
        return;
      }
    }
    const boss = this.sim.boss;
    const f = boss && Math.random() < 0.5 ? boss : this.anyone();
    if (f) this.bark(f, 'idle');
    this.nextIdle = this.clock + 6.5 + Math.random() * 4.5;
  }

  // --- bubbles ------------------------------------------------------------

  lord(line: string, life?: number): void {
    this.add(null, line, false, life);
  }
  private say(f: Foe, line: string, laughing = false): void {
    if (f.dead) return;
    this.add(f, line, laughing);
  }
  private add(who: Foe | null, raw: string, laughing: boolean, life?: number): void {
    this.said.push(raw);
    if (this.said.length > 60) this.said.shift();
    for (const b of this.bubbles.filter((q) => q.who === who)) this.drop(b);
    const heroes = this.bubbles.filter((b) => b.who);
    if (who && heroes.length >= 2) this.drop(heroes[0]);
    const line = wrap(raw.replace(/ \/ /g, '\n'), WIDTH, 2);
    const g = this.scene.add.graphics().setDepth(DEPTH.hud);
    const label = text(this.scene, 0, 0, line, 2, C.cream0).setDepth(DEPTH.hud + 1);
    const b: Bubble = { who, laughing, line, shown: 0, age: 0, life: life ?? 1.5 + line.length / 19, w: Math.ceil(label.width) + 18, h: line.split('\n').length * 22 + 10, x: 0, y: 0, g, label };
    label.setText('');
    this.bubbles.push(b);
    this.place(b);
  }
  private drop(b: Bubble): void {
    b.g.destroy();
    b.label.destroy();
    this.bubbles = this.bubbles.filter((q) => q !== b);
  }
  clear(): void {
    [...this.bubbles].forEach((b) => this.drop(b));
    this.cues = [];
  }

  /** Where the words come from. */
  private mouth(b: Bubble): { x: number; y: number } {
    if (!b.who) return { x: this.stage.lord.x, y: GROUND_Y - 58 };
    const q = b.who.body.getPosition();
    return { x: q.x * PPM, y: q.y * PPM - b.who.h / 2 - 8 };
  }
  /** Picks a spot near the speaker that is on screen and covers nobody else's words. */
  private place(b: Bubble): void {
    const m = this.mouth(b);
    const [left, right] = b.who ? [292, ARENA_W - 8] : [8, 290];
    const top = 66 - GRASS;
    const fit = (x: number, y: number) => ({ x: Math.round(Math.min(right - b.w, Math.max(left, x))), y: Math.round(Math.min(GROUND_Y - 40 - b.h, Math.max(top, y))) });
    const spots = [[-b.w / 2, -b.h - 14], [-b.w + 24, -b.h - 14], [-24, -b.h - 14], [-b.w / 2, -b.h * 2 - 30], [30, -b.h / 2], [-b.w - 30, -b.h / 2]].map(([dx, dy]) => fit(m.x + dx, m.y + dy));
    const clash = (s: { x: number; y: number }) => this.bubbles.some((o) => o !== b && s.x < o.x + o.w + 6 && s.x + b.w + 6 > o.x && s.y < o.y + o.h + 6 && s.y + b.h + 6 > o.y);
    const covers = (s: { x: number; y: number }) => m.x > s.x - 10 && m.x < s.x + b.w + 10 && m.y + 14 > s.y && m.y < s.y + b.h;
    const s = spots.find((q) => !clash(q) && !covers(q)) ?? spots.find((q) => !clash(q)) ?? spots[0];
    b.x = s.x;
    b.y = s.y;
  }
  private draw(b: Bubble): void {
    const m = this.mouth(b);
    const rim = !b.who ? C.lord1 : FOES[b.who.kind].boss ? C.gold1 : C.blue1;
    const { g, x, y, w, h } = b;
    g.clear().fillStyle(num(C.ink)).fillRect(x + 2, y - 2, w - 4, h + 4).fillRect(x, y, w, h).fillRect(x - 2, y + 2, w + 4, h - 4);
    // The tail points at whoever is talking, wherever they have got to.
    const below = m.y > y + h;
    const tx = Math.min(x + w - 18, Math.max(x + 18, m.x));
    if (below) {
      const len = Math.min(16, m.y - y - h + 4);
      const lean = Math.max(-10, Math.min(10, m.x - tx));
      g.fillTriangle(tx - 9, y + h, tx + 9, y + h, tx + lean, y + h + len + 4);
      g.fillStyle(num(rim)).fillTriangle(tx - 6, y + h - 2, tx + 6, y + h - 2, tx + lean, y + h + len);
    } else {
      const side = m.x < x ? x : x + w;
      const d = m.x < x ? -1 : 1;
      g.fillTriangle(side, y + h / 2 - 8, side, y + h / 2 + 8, side + d * 16, y + h / 2);
      g.fillStyle(num(rim)).fillTriangle(side - d * 2, y + h / 2 - 5, side - d * 2, y + h / 2 + 5, side + d * 11, y + h / 2);
    }
    g.fillStyle(num(rim)).fillRect(x + 2, y, w - 4, h).fillRect(x, y + 2, w, h - 4).fillStyle(num(C.night0)).fillRect(x + 2, y + 2, w - 4, h - 4);
    b.label.setPosition(x + 10, y + 7);
  }

  /** calm: nobody is aiming, flying or falling, so idle talk is welcome. */
  update(dt: number, calm: boolean): void {
    this.clock += dt;
    const due = this.cues.filter((c) => c.at <= this.clock);
    if (due.length) {
      this.cues = this.cues.filter((c) => c.at > this.clock);
      due.forEach((c) => c.run());
    }
    if (!calm) this.quietFor(2.5);
    else if (this.clock >= this.nextIdle && !this.cues.length && !this.bubbles.length) this.chat();

    for (const b of [...this.bubbles]) {
      b.age += dt;
      if (b.age > b.life || b.who?.dead) { this.drop(b); continue; }
      const upto = Math.min(b.line.length, Math.ceil(b.age * PACE));
      if (upto !== b.shown) {
        // A blip every few letters is enough to sound like talking.
        if (Math.floor(upto / 4) !== Math.floor(b.shown / 4) && upto < 60) audio.babble(b.who ? PITCH[b.who.kind] : 160);
        b.shown = upto;
        b.label.setText(b.line.slice(0, upto));
      }
      if (b.who === null) this.stage.speak(b.shown < b.line.length + 8 ? 0.1 : 0);
      this.draw(b);
    }
  }
}
