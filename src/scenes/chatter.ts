import type Phaser from 'phaser';
import type { Emote } from '../art/emotes';
import type { FoePose } from '../art/heroes';
import { C, num } from '../art/palette';
import { audio } from '../audio/audio';
import { FORT_X, GRASS, PPM } from '../config';
import { proper, wrap } from '../run/wrap';
import type { Battle as Sim, Foe, Shot } from '../sim/battle';
import { FOES, MONSTERS, type Unit } from '../sim/defs';
import { save } from '../store';
import { CRIES, EXCHANGES, LORD, linesFor, PITCH, type Mood } from '../story/barks';
import { nameOf, type Name } from '../story/names';
import { feelings } from '../story/when';
import { DEPTH, text } from './fx';
import type { Stage } from './stage';

/** How much a line matters: small talk gives way to news. */
type Weight = 0 | 1 | 2;
type Who = Foe | null | Unit; // null: the evicted lord
interface Caption {
  who: Who; line: string; shown: number; age: number; life: number; weight: Weight; laughing: boolean; pitch: number;
  bits: Phaser.GameObjects.GameObject[]; label: Phaser.GameObjects.BitmapText; face: Phaser.GameObjects.Image;
}
interface Cue { at: number; run: () => void }
const any = <T>(list: T[]): T => list[Math.floor(Math.random() * list.length)];
const isFoe = (w: Who): w is Foe => !!w && 'body' in w;

/** Captions live in the strip of sky no building may reach, and are painted behind everything that moves. */
export const CAPTION = { x: 560, y: 8, bossY: 26, w: 590 };
/** Letters per second, roughly as fast as they can be babbled. */
const PACE = 44;

/** Who says what, who looks worried, and what floats over their heads. Purely for show: it never touches the rules. */
export class Chatter {
  private caption: Caption | null = null;
  private cues: Cue[] = [];
  private said: string[] = [];
  private emotes = new Map<number, { img: Phaser.GameObjects.Image; until: number; born: number }>();
  private sorry = new Map<number, number>();
  private clock = 0;
  private nextIdle = 8;
  private rest: Partial<Record<Mood, number>> = {};
  private names = new Map<number, Name>();
  private warned = true;
  private readonly heart = feelings(save.story);

  constructor(private scene: Phaser.Scene, private sim: Sim, private stage: Stage, private seed: number) {}

  name(f: { id: number; kind: Foe['kind'] }): Name {
    let n = this.names.get(f.id);
    if (!n) this.names.set(f.id, (n = nameOf(this.seed, f.id, f.kind)));
    return n;
  }
  /** 0 silent, 1 now and then, 2 never shuts up. */
  private get level(): number {
    return save.settings.chatter;
  }
  /** Rolls the dice, twice if the player likes a chat. */
  private feelsLike(chance: number): boolean {
    return this.level > 0 && Math.random() < (this.level > 1 ? Math.min(1, chance * 1.8) : chance);
  }

  // --- what the battle tells us -------------------------------------------

  /** A stronghold has come into view. */
  arrived(): void {
    this.clear();
    this.warned = true;
    this.quietFor(14);
    this.later(2.7, () => {
      const f = this.sim.boss ?? this.anyone();
      if (!f || (!this.sim.boss && !this.feelsLike(0.7))) return;
      this.bark(f, 'start', 2);
      const back = LORD.boss[f.kind];
      if (back) this.later(4.2, () => this.lord(any(back), 2));
    });
  }
  /** A monster has left the bucket. */
  launched(unit: Unit): void {
    this.warned = false;
    if (this.feelsLike(0.2)) this.show(unit, any(CRIES[unit.kind]), 1);
  }
  /** A throw has come to rest. */
  threw(kills: number, breaks: number): void {
    this.quietFor(7);
    if (kills > 0 || !this.sim.foes.size) return;
    if (breaks === 0) return this.jeer('miss');
    if (breaks <= 3) { if (this.feelsLike(0.4)) this.jeer('feeble'); return; }
    if (breaks >= 14) {
      for (const f of this.sim.foes.values()) if (Math.random() < 0.6) this.emote(f, any<Emote>(['sweat', 'alarm', 'dots']), 2);
      if (this.feelsLike(0.4)) this.react('crash');
      else if (this.feelsLike(0.3)) this.lord(this.mine(LORD.crash));
    }
  }
  evicted(e: { id: number; kind: Foe['kind']; last: boolean }): void {
    audio.hero('fly', PITCH[e.kind]);
    if (!FOES[e.kind].boss && !e.last && this.feelsLike(0.35)) this.lord(this.mine(LORD.kill).replace('{NAME}', this.name(e).first));
    for (const f of this.sim.foes.values()) if (Math.random() < 0.5) { this.sorry.set(f.id, this.clock + 3.2); this.emote(f, any<Emote>(['tear', 'skull', 'dots']), 2.4); }
    this.later(1.1, () => {
      if (this.sim.foes.size === 1) this.react('last');
      else if (this.feelsLike(0.3)) this.react('loss');
    });
  }
  hurt(id: number): void {
    const f = this.sim.foes.get(id);
    if (!f) return;
    audio.hero('ow', PITCH[f.kind]);
    this.emote(f, any<Emote>(['anger', 'sweat', 'bolt']), 1.3);
    if (this.feelsLike(0.14)) this.react('hurt', f);
  }
  grabbed(): void {
    const f = this.sim.held;
    if (f?.type !== 'foe') return;
    audio.hero('scream', PITCH[f.kind]);
    this.emote(f, 'alarm', 1.5);
    this.bark(f, 'held', 1);
  }
  rang(ids: number[]): void {
    for (const id of ids) { const f = this.sim.foes.get(id); if (f) this.emote(f, 'note', 2.5); }
    const f = this.sim.foes.get(any(ids));
    if (f && this.feelsLike(0.7)) this.bark(f, 'bell', 1);
  }
  burning(id: number): void {
    const f = this.sim.foes.get(id);
    if (!f) return;
    this.emote(f, 'alarm', 1.5);
    if (this.feelsLike(0.5)) this.react('fire', f);
  }
  dodged(id: number): void {
    const f = this.sim.foes.get(id);
    if (f) this.later(0.5, () => { this.emote(f, 'ha', 2); this.bark(f, 'miss', 1, true); });
  }

  // --- expressions --------------------------------------------------------

  /** The face a hero is making. */
  pose(f: Foe): FoePose {
    const v = f.body.getLinearVelocity();
    const q = f.body.getPosition();
    if (Math.hypot(v.x, v.y) > 1.5 || f.burn > 0 || f === this.sim.held) return 'panic';
    let near = Infinity;
    for (const s of this.sim.shots.values()) near = Math.min(near, Math.hypot(s.body.getPosition().x - q.x, s.body.getPosition().y - q.y) * PPM);
    if (near < 170) return 'panic';
    if (f.dazed) return 'dizzy';
    const c = this.caption;
    if (c?.who === f) {
      if (c.shown < c.line.length) return c.laughing && c.age % 0.5 < 0.3 ? 'laugh' : c.age % 0.24 < 0.13 ? 'talk' : 'idle';
      if (c.laughing) return 'laugh';
    }
    // Everyone watches the sky while something is up there.
    if (near < 900) return f.kind === 'paladin' || f.kind === 'goose' ? 'idle' : 'worry';
    if ((this.sorry.get(f.id) ?? 0) > this.clock) return 'sad';
    if (f.hp < f.maxHp * 0.5) return 'worry';
    return (this.clock + f.id * 0.73) % 3.7 > 3.57 ? 'blink' : 'idle';
  }
  /** A little picture over somebody's head. */
  emote(f: { id: number }, kind: Emote, seconds: number): void {
    const old = this.emotes.get(f.id);
    if (old) old.img.setTexture(`emote-${kind}`);
    this.emotes.set(f.id, { img: old?.img ?? this.scene.add.image(0, 0, `emote-${kind}`).setOrigin(0.5, 1).setDepth(DEPTH.world + 4), until: this.clock + seconds, born: this.clock });
  }

  // --- choosing who speaks ------------------------------------------------

  private quietFor(seconds: number): void {
    this.nextIdle = Math.max(this.nextIdle, this.clock + seconds / (this.level > 1 ? 2 : 1));
  }
  private later(seconds: number, run: () => void): void {
    this.cues.push({ at: this.clock + seconds, run });
  }
  private anyone(not?: Foe): Foe | undefined {
    const list = [...this.sim.foes.values()].filter((f) => f !== not && !f.dazed && f.frozen <= 0);
    return list.length ? any(list) : undefined;
  }
  /** Picks from what the lord would say with this much of his heart back. */
  private mine(lines: string[][]): string {
    return this.fresh(lines[Math.min(lines.length - 1, this.heart)]);
  }
  /** Prefers lines that have not been heard for a while. */
  private fresh(all: string[]): string {
    const unheard = all.filter((l) => !this.said.includes(l));
    return any(unheard.length ? unheard : all);
  }
  /** Somebody comments, but not on every little thing. */
  private react(mood: Mood, who = this.anyone()): void {
    if (!who || who.dead || this.clock < (this.rest[mood] ?? 0)) return;
    this.rest[mood] = this.clock + 9;
    this.bark(who, mood, 1);
  }
  /** The whole point of living in a tower: laughing at whoever is outside it. Mostly they just laugh. */
  private jeer(mood: 'miss' | 'feeble'): void {
    const boss = this.sim.boss;
    const f = boss && Math.random() < 0.6 ? boss : this.anyone();
    if (!f) return;
    for (const g of this.sim.foes.values()) if (g === f || Math.random() < 0.5) this.emote(g, 'ha', 1.8 + Math.random());
    audio.hero('laugh', PITCH[f.kind]);
    if (mood === 'miss') this.stage.pose('sulk', 1800);
    if (!this.feelsLike(0.6)) return;
    this.bark(f, mood, 1, true);
    if (mood === 'miss' && this.feelsLike(0.3)) this.later(3.4, () => this.lord(this.mine(LORD.miss)));
  }
  private bark(f: Foe, mood: Mood, weight: Weight, laughing = false): void {
    if (!f.dead) this.show(f, this.fresh(linesFor(f.kind, mood)), weight, laughing);
  }
  private chat(): void {
    const pause = () => (this.level > 1 ? 9 : 17) + Math.random() * 9;
    if (this.sim.foes.size >= 2 && Math.random() < 0.45) {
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
          this.later(t, () => { if (cast.every((f) => !f.dead)) this.show(cast[i % 2], l, 0); });
          t += lifeOf(l) - 0.1;
        });
        this.nextIdle = this.clock + t + pause();
        return;
      }
    }
    const boss = this.sim.boss;
    const f = boss && Math.random() < 0.5 ? boss : this.anyone();
    if (f) this.bark(f, 'idle', 0);
    this.nextIdle = this.clock + pause();
  }

  // --- captions -----------------------------------------------------------

  lord(line: string, weight: Weight = 1): void {
    this.show(null, line, weight);
  }
  private show(who: Who, raw: string, weight: Weight, laughing = false): void {
    if (!this.level && weight < 2) return;
    // Nobody interrupts bigger news, and nobody is cut off in the middle of a sentence by an equal.
    const now = this.caption;
    if (now && (weight < now.weight || (weight === now.weight && now.shown < now.line.length))) return;
    this.said.push(raw);
    if (this.said.length > 90) this.said.shift();
    this.hush();
    const boss = isFoe(who) && FOES[who.kind].boss;
    const name = who === null ? 'Lord Gloam' : isFoe(who) ? this.name(who).first : proper(MONSTERS[who.kind].name);
    const tone = who === null ? C.lord0 : !isFoe(who) ? C.slime0 : boss ? C.gold1 : C.blue0;
    const line = wrap(raw.replace(/ \/ /g, '\n'), CAPTION.w, 2);
    const y = (this.sim.boss ? CAPTION.bossY : CAPTION.y) - GRASS;
    const label = text(this.scene, 0, y + 14, line, 2, C.cream0).setDepth(DEPTH.props - 1);
    const tag = text(this.scene, 0, y + 1, name, 1, tone).setDepth(DEPTH.props - 1);
    const w = Math.max(label.width, tag.width) + 48;
    const h = 16 + line.split('\n').length * 22;
    const x = Math.round(CAPTION.x - w / 2);
    const back = this.scene.add.graphics().setDepth(DEPTH.props - 2);
    back.fillStyle(num(C.ink), 0.5).fillRect(x + 2, y - 4, w - 4, h).fillRect(x, y - 2, w, h - 4).fillStyle(num(tone), 0.9).fillRect(x, y + 2, 2, h - 12);
    const face = this.scene.add.image(x + 20, y + h - 7, 'lord-idle').setOrigin(0.5, 1).setDepth(DEPTH.props - 1);
    label.setPosition(x + 40, y + 13).setText('');
    tag.setPosition(x + 40, y + 1);
    this.caption = { who, line, shown: 0, age: 0, life: lifeOf(line), weight, laughing, pitch: who === null ? 160 : isFoe(who) ? PITCH[who.kind] : 0, bits: [back, tag, label, face], label, face };
    if (isFoe(who)) this.emote(who, laughing ? 'ha' : 'dots', this.caption.life);
    this.paintFace(this.caption);
  }
  private paintFace(c: Caption): void {
    const talks = c.shown < c.line.length && c.age % 0.24 < 0.13;
    const key = c.who === null ? `lord-${talks ? 'talk' : 'idle'}` : isFoe(c.who) ? `${c.who.kind}-${talks ? 'talk' : c.laughing ? 'laugh' : 'idle'}` : `${c.who.kind}${c.who.level === 3 ? '3' : ''}-fly`;
    c.face.setTexture(key);
    c.face.setScale(Math.min(1, 34 / Math.max(c.face.width, c.face.height)));
  }
  private hush(): void {
    this.caption?.bits.forEach((b) => b.destroy());
    this.caption = null;
  }
  clear(): void {
    this.hush();
    this.cues = [];
    this.emotes.forEach((e) => e.img.destroy());
    this.emotes.clear();
  }

  // --- every frame --------------------------------------------------------

  /** Heroes notice a monster on its way down. */
  private watch(s: Shot): void {
    const q = s.body.getPosition();
    if (s.mini || s.sinceImpact >= 0 || q.x * PPM < FORT_X - 120) return;
    this.warned = true;
    const near = [...this.sim.foes.values()].filter((f) => f.kind !== 'goose' && f.frozen <= 0)
      .sort((a, b) => dist(a, q) - dist(b, q)).slice(0, 3);
    near.forEach((f, i) => { if (i === 0 || Math.random() < 0.6) this.emote(f, 'alarm', 1); });
    if (near[0] && !FOES[near[0].kind].boss && Math.random() < 0.6) audio.hero('gasp', PITCH[near[0].kind]);
    if (near[0] && this.feelsLike(0.2)) this.react('incoming', near[0]);
  }

  /** calm: nobody is aiming, flying or falling, so idle talk is welcome. */
  update(dt: number, calm: boolean): void {
    this.clock += dt;
    const due = this.cues.filter((c) => c.at <= this.clock);
    if (due.length) {
      this.cues = this.cues.filter((c) => c.at > this.clock);
      due.forEach((c) => c.run());
    }
    if (!this.warned) for (const s of this.sim.shots.values()) if (!this.warned) this.watch(s);
    if (!calm) this.quietFor(5);
    else if (this.level && this.clock >= this.nextIdle && !this.cues.length && !this.caption) this.chat();

    for (const [id, e] of this.emotes) {
      const f = this.sim.foes.get(id);
      if (!f || this.clock > e.until) { e.img.destroy(); this.emotes.delete(id); continue; }
      const q = f.body.getPosition();
      const pop = Math.min(1, (this.clock - e.born) * 9);
      e.img.setPosition(Math.round(q.x * PPM), Math.round(q.y * PPM - f.h / 2 - 9 - (FOES[f.kind].boss ? 8 : 0) - Math.sin(pop * Math.PI) * 5)).setScale(0.4 + pop * 0.6);
    }

    const c = this.caption;
    if (!c) return;
    c.age += dt;
    if (c.age > c.life || (isFoe(c.who) && c.who.dead)) return this.hush();
    const upto = Math.min(c.line.length, Math.ceil(c.age * PACE));
    if (upto !== c.shown) {
      // A blip every few letters is enough to sound like talking.
      if (c.pitch && Math.floor(upto / 4) !== Math.floor(c.shown / 4) && upto < 70) audio.babble(c.pitch);
      c.shown = upto;
      c.label.setText(c.line.slice(0, upto));
    }
    if (c.who === null) this.stage.speak(c.shown < c.line.length ? 0.1 : 0);
    this.paintFace(c);
  }
}

const lifeOf = (line: string): number => 1.7 + line.length / 17;
const dist = (f: Foe, q: { x: number; y: number }): number => Math.hypot(f.body.getPosition().x - q.x, f.body.getPosition().y - q.y);
