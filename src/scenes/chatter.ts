import type Phaser from 'phaser';
import type { Emote } from '../art/emotes';
import type { FoePose } from '../art/heroes';
import { C, num } from '../art/palette';
import { audio } from '../audio/audio';
import { ARENA_W, FORT_X, GRASS, GROUND_Y, PPM } from '../config';
import { wrap } from '../run/wrap';
import type { Battle as Sim, Foe, Shot } from '../sim/battle';
import { FOES, type Unit } from '../sim/defs';
import { save } from '../store';
import { CRIES, ENCORE, EXCHANGES, FLEE, LORD, SECOND, linesFor, PITCH, type Mood } from '../story/barks';
import { nameOf, type Name } from '../story/names';
import { feelings } from '../story/when';
import { DEPTH, text } from './fx';
import type { Stage } from './stage';

/** How much a line matters: small talk gives way to news. */
type Weight = 0 | 1 | 2;
/** Somebody who has been thrown out, and has got up again. */
export interface Runner { runner: true; kind: Foe['kind']; x: number; y: number; h: number; gone: boolean }
type Who = Foe | null | Unit | Runner; // null: Lord Gloam
interface Bubble {
  who: Who; line: string; shown: number; age: number; life: number; weight: Weight; laughing: boolean; pitch: number;
  w: number; h: number; x: number; y: number; rim: string;
  g: Phaser.GameObjects.Graphics; label: Phaser.GameObjects.BitmapText;
}
interface Cue { at: number; run: () => void }
const any = <T>(list: T[]): T => list[Math.floor(Math.random() * list.length)];
const isFoe = (w: Who): w is Foe => !!w && 'body' in w;
const isRunner = (w: Who): w is Runner => !!w && 'runner' in w;

/** The widest a bubble's words may run. */
const WIDTH = 226;
/** Letters per second, roughly as fast as they can be babbled. */
const PACE = 44;

/** Who says what, who looks worried, and what floats over their heads. Purely for show: it never touches the rules. */
export class Chatter {
  private bubbles: Bubble[] = [];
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

  constructor(private scene: Phaser.Scene, private sim: Sim, private stage: Stage, private seed: number, private land = 0) {}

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
      if (this.sim.boss && f.hp < f.maxHp) return this.show(f, SECOND[f.kind] ?? any(linesFor(f.kind, 'idle')), 2);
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
  out(e: { id: number; kind: Foe['kind']; last: boolean }): void {
    audio.hero('fly', PITCH[e.kind]);
    if (!FOES[e.kind].boss && !e.last && this.feelsLike(0.35)) this.lord(this.mine(LORD.kill).replace('{NAME}', this.name(e).first));
    for (const f of this.sim.foes.values()) if (Math.random() < 0.5) { this.sorry.set(f.id, this.clock + 3.2); this.emote(f, any<Emote>(['tear', 'skull', 'dots']), 2.4); }
    this.later(1.1, () => {
      if (this.sim.foes.size === 1) this.react('last');
      else if (this.feelsLike(0.3)) this.react('loss');
    });
  }
  /** On their feet again, and off. */
  running(r: Runner, sure: boolean): void {
    if (r.kind === 'goose') return this.show(r, 'HONK! HONK! HONK!', 1);
    if (FOES[r.kind].boss) { audio.hero('scream', PITCH[r.kind]); return this.show(r, this.fresh(ENCORE[r.kind] ?? FLEE), 2); }
    if (sure || this.feelsLike(0.4)) this.show(r, this.fresh(FLEE), sure ? 2 : 1);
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
    const c = this.bubbles.find((b) => b.who === f);
    if (c) {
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
    const list = [...this.sim.foes.values()].filter((f) => f !== not && !f.dazed && f.frozen <= 0 && !this.bubbles.some((b) => b.who === f));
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
    if (!this.feelsLike(mood === 'miss' ? 1 : 0.75)) return;
    this.bark(f, mood, 1, true);
    if (mood !== 'miss') return;
    // Either a friend joins in, or he answers back.
    if (this.feelsLike(0.4)) this.later(1.5, () => { const g = this.anyone(f); if (g) this.show(g, g.kind === 'goose' ? 'HONK HONK!' : this.fresh(['HA HA HA!', 'Ha! Good one!', 'Hee hee hee!', 'Stop it, my sides!', 'Oh, do that again!', 'I needed that.']), 1, true); });
    else if (this.feelsLike(0.55)) this.later(2.6, () => this.lord(this.mine(LORD.miss)));
  }
  private bark(f: Foe, mood: Mood, weight: Weight, laughing = false): void {
    if (!f.dead) this.show(f, this.fresh(linesFor(f.kind, mood)), weight, laughing);
  }
  private chat(): void {
    const pause = () => (this.level > 1 ? 5 : 9) + Math.random() * 6;
    if (this.sim.foes.size >= 2 && Math.random() < 0.45) {
      const foes = [...this.sim.foes.values()].filter((f) => !FOES[f.kind].boss && f.frozen <= 0);
      const pairs = EXCHANGES.filter((e) => (e.land ?? this.land) === this.land && !this.said.includes(e.lines[0])).flatMap((e) => {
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

  // --- bubbles ------------------------------------------------------------

  lord(line: string, weight: Weight = 1): void {
    this.show(null, line, weight);
  }
  private show(who: Who, raw: string, weight: Weight, laughing = false): void {
    if (!this.level && weight < 2) return;
    this.said.push(raw);
    if (this.said.length > 90) this.said.shift();
    for (const b of this.bubbles.filter((q) => q.who === who)) this.drop(b);
    // Two heroes at a time is a conversation. Three is a crowd.
    const heroes = this.bubbles.filter((b) => isFoe(b.who));
    if (isFoe(who) && heroes.length >= 2) this.drop(heroes[0]);
    const line = wrap(raw.replace(/ \/ /g, '\n'), WIDTH, 2);
    const g = this.scene.add.graphics().setDepth(DEPTH.hud);
    const label = text(this.scene, 0, 0, line, 2, C.cream0).setDepth(DEPTH.hud + 1);
    const rim = who === null ? C.lord1 : isRunner(who) ? (FOES[who.kind].boss ? C.gold1 : C.blue1) : !isFoe(who) ? C.slime2 : FOES[who.kind].boss ? C.gold1 : C.blue1;
    const b: Bubble = {
      who, line, shown: 0, age: 0, life: lifeOf(line), weight, laughing, pitch: who === null ? 160 : isFoe(who) || isRunner(who) ? PITCH[who.kind] : 0,
      w: Math.ceil(label.width) + 18, h: line.split('\n').length * 22 + 10, x: 0, y: 0, rim, g, label,
    };
    label.setText('');
    this.place(b);
    this.bubbles.push(b);
    if (isFoe(who) && laughing) this.emote(who, 'ha', b.life);
  }
  private drop(b: Bubble): void {
    b.g.destroy();
    b.label.destroy();
    this.bubbles = this.bubbles.filter((q) => q !== b);
  }
  /** Where the words come from. */
  private mouth(b: Bubble): { x: number; y: number } {
    if (b.who === null) return { x: this.stage.lord.x, y: GROUND_Y - 58 };
    if (isRunner(b.who)) return { x: b.who.x, y: b.who.y - b.who.h / 2 - 8 };
    if (!isFoe(b.who)) return { x: this.stage.lord.x + 78, y: GROUND_Y - 74 };
    const q = b.who.body.getPosition();
    return { x: q.x * PPM, y: q.y * PPM - b.who.h / 2 - 8 };
  }
  /** Picks a spot near the speaker that hides nobody else's words, no faces, and as little of the building as it can. */
  private place(b: Bubble): void {
    const m = this.mouth(b);
    const [left, right] = isFoe(b.who) || isRunner(b.who) ? [292, ARENA_W - 8] : [8, 320];
    const top = (this.sim.boss ? 84 : 58) - GRASS;
    const over = (s: { x: number; y: number }, x: number, y: number, w: number, h: number) =>
      Math.max(0, Math.min(s.x + b.w, x + w) - Math.max(s.x, x)) * Math.max(0, Math.min(s.y + b.h, y + h) - Math.max(s.y, y));
    let best = Infinity;
    for (const up of [14, 34, 58, 86, 120]) for (const lean of [-0.5, -0.85, -0.15, -1.1, 0.1]) {
      const s = { x: Math.round(Math.min(right - b.w, Math.max(left, m.x + b.w * lean))), y: Math.round(Math.min(GROUND_Y - 40 - b.h, Math.max(top, m.y - b.h - up))) };
      let cost = up * 26 + Math.abs(s.x + b.w / 2 - m.x) * 7;
      for (const o of this.bubbles) if (o !== b) cost += over(s, o.x - 6, o.y - 6, o.w + 12, o.h + 12) * 50;
      for (const f of this.sim.foes.values()) { const q = f.body.getPosition(); cost += over(s, q.x * PPM - f.w / 2, q.y * PPM - f.h / 2 - 6, f.w, f.h + 6) * 12; }
      for (const e of this.sim.blocks.values()) { const q = e.body.getPosition(); cost += over(s, q.x * PPM - e.w / 2, q.y * PPM - e.h / 2, e.w, e.h) * 0.6; }
      if (cost < best) { best = cost; b.x = s.x; b.y = s.y; }
    }
  }
  private draw(b: Bubble, alpha: number): void {
    const m = this.mouth(b);
    const { g, x, y, w, h } = b;
    g.clear().setAlpha(alpha).fillStyle(num(C.ink)).fillRect(x + 2, y - 2, w - 4, h + 4).fillRect(x, y, w, h).fillRect(x - 2, y + 2, w + 4, h - 4);
    // The tail points at whoever is talking, wherever they have got to.
    const tx = Math.min(x + w - 18, Math.max(x + 18, m.x));
    if (m.y > y + h) {
      const len = Math.min(20, m.y - y - h + 4);
      const lean = Math.max(-12, Math.min(12, m.x - tx));
      g.fillTriangle(tx - 9, y + h, tx + 9, y + h, tx + lean, y + h + len + 4);
      g.fillStyle(num(b.rim)).fillTriangle(tx - 6, y + h - 2, tx + 6, y + h - 2, tx + lean, y + h + len);
    } else {
      const d = m.x < x ? -1 : 1;
      const side = m.x < x ? x : x + w;
      g.fillTriangle(side, y + h / 2 - 8, side, y + h / 2 + 8, side + d * 16, y + h / 2);
      g.fillStyle(num(b.rim)).fillTriangle(side - d * 2, y + h / 2 - 5, side - d * 2, y + h / 2 + 5, side + d * 11, y + h / 2);
    }
    g.fillStyle(num(b.rim)).fillRect(x + 2, y, w - 4, h).fillRect(x, y + 2, w, h - 4).fillStyle(num(C.night0)).fillRect(x + 2, y + 2, w - 4, h - 4);
    b.label.setPosition(x + 10, y + 7).setAlpha(alpha);
  }
  clear(): void {
    [...this.bubbles].forEach((b) => this.drop(b));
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
  update(dt: number, calm: boolean, aiming: boolean): void {
    this.clock += dt;
    const due = this.cues.filter((c) => c.at <= this.clock);
    if (due.length) {
      this.cues = this.cues.filter((c) => c.at > this.clock);
      due.forEach((c) => c.run());
    }
    if (!this.warned) for (const s of this.sim.shots.values()) if (!this.warned) this.watch(s);
    if (!calm) this.quietFor(3);
    else if (this.level && this.clock >= this.nextIdle && !this.cues.length && !this.bubbles.length) this.chat();

    for (const [id, e] of this.emotes) {
      const f = this.sim.foes.get(id);
      if (!f || this.clock > e.until) { e.img.destroy(); this.emotes.delete(id); continue; }
      const q = f.body.getPosition();
      const pop = Math.min(1, (this.clock - e.born) * 9);
      e.img.setPosition(Math.round(q.x * PPM), Math.round(q.y * PPM - f.h / 2 - 9 - (FOES[f.kind].boss ? 8 : 0) - Math.sin(pop * Math.PI) * 5)).setScale(0.4 + pop * 0.6);
    }

    for (const b of [...this.bubbles]) {
      b.age += dt;
      if (b.age > b.life || (isFoe(b.who) && b.who.dead) || (isRunner(b.who) && b.who.gone)) { this.drop(b); continue; }
      const upto = Math.min(b.line.length, Math.ceil(b.age * PACE));
      if (upto !== b.shown) {
        // A blip every few letters is enough to sound like talking.
        if (b.pitch && Math.floor(upto / 4) !== Math.floor(b.shown / 4) && upto < 70) audio.babble(b.pitch);
        b.shown = upto;
        b.label.setText(b.line.slice(0, upto));
      }
      if (b.who === null) this.stage.speak(b.shown < b.line.length ? 0.1 : 0);
      if (isRunner(b.who)) b.x = Math.round(Math.max(292, Math.min(ARENA_W - 8 - b.w, b.who.x - b.w / 2)));
      // Words step aside while somebody is taking aim.
      this.draw(b, aiming ? 0.3 : 1);
    }
  }
}

const lifeOf = (line: string): number => 1.7 + line.length / 17;
const dist = (f: Foe, q: { x: number; y: number }): number => Math.hypot(f.body.getPosition().x - q.x, f.body.getPosition().y - q.y);
