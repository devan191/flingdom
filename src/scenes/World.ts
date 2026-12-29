import Phaser from 'phaser';
import type { Emote } from '../art/emotes';
import { C, num } from '../art/palette';
import { audio } from '../audio/audio';
import type { SongName } from '../audio/song';
import { GRASS, VIEW_H, VIEW_W } from '../config';
import { fight, preview, route, startRun } from '../run/flow';
import { checkAchievements } from '../run/progress';
import { hasRun, here, run, type RunState } from '../run/state';
import type { NodeKind } from '../run/types';
import { makeSiege } from '../levels/index';
import { panels } from '../levels/interior';
import { proper } from '../run/wrap';
import { FOES, MONSTERS, REGIONS, type MonsterKind } from '../sim/defs';
import type { Blueprint } from '../sim/blueprint';
import { persist, save } from '../store';
import { HALL, talkOf } from '../story/folk';
import { HOME_REST, HOME_TALK } from '../story/homeward';
import { hear, heard } from '../story/deal';
import { flatten, parse, type Step } from '../story/parse';
import { foundBy, CAST, company, PARTY, SCENES, type SceneId, type Speaker, type StoryScene } from '../story/script';
import { BAND, floorY, setRoom, sizeOf, type Room, type Thing } from '../world/rooms';
import { DUSK, flashOn, reducedMotion } from './fx';
import { Coach } from './coach';
import { TalkBox, type Voice } from './talk';
import { backwallTexture, BLEED, blockTexture, ensureFloor, ensureRegion, ensureScenery, ensureWall, INSET, LAYERS, MATERIAL_LIST, stepTexture, glow } from './textures';
import { button, centred, enter, go, label, modal, pic, RARITY_COLOR, tile, toastAchievements, TopBar, unitTip, type Button, type Menu } from './ui';
import { unitIcon } from '../run/rewards';

export interface WorldData { /** A story scene to play first. */ scene?: SceneId; /** Replay from the codex, then go back there. */ codex?: boolean }

export const WALK = 235;
export const RUN = 400;
/** Steps of the leader's trail between one follower and the next. */
export const GAP = 8;
export const TRAIL = 6;
/** One step towards the front of the stage is this many pixels. */
export const DEEP = (BAND.bottom - BAND.top) / 100;
const FEELING: Record<string, string> = { ANGER: C.imp1, FEAR: C.ghost2, JOY: C.gold1, GRIEF: C.blue1, LOVE: C.pink };
/** What a signpost says when nobody has given the place a name. */
export const ROAD: Record<NodeKind, string> = { battle: 'A castle', elite: 'A stronghold', boss: 'The big one', shop: 'A cart', event: 'Somebody', rest: 'A fire', treasure: 'A suitcase' };
const RIGHTWARD = new Set(['lord', 'peddler', ...Object.keys(MONSTERS)]);
/** When they have nothing more to say for now. */
const QUIET: Partial<Record<string, string>> = {
  grudge: '> He is keeping an eye on the road. You find that you do not mind the quiet.',
  murmur: '> He is humming. When he sees you looking, he does it more quietly, and then he remembers, and does it louder.',
  fizz: '> He is much too excited to talk.\n@hop them 2',
  gloop: '> He looks behind you, to see if there is anybody else. Then he looks at you, and nods.',
  flaps: '> He is looking at your crown. He is not going to say anything. You can hear him not saying it.',
};
const FLOATS = new Set(['ghost', 'bat']);
/** Things that people stand on, so nobody is ever behind them. */
const FLAT = new Set(['palacesteps', 'outpost']);
/** Things so big that they stand behind the edge of the ground, whatever they are asked to do. */
const BACK = new Set(['drawerwall', 'giftshelves', 'customfront', 'farpier']);
/** Lying on the ground, so that everybody walks over them and nothing has a shadow. */
const LYING = /^canvas/;
/** Stone takes the colour of wherever it has been kept. */
const STONES = [0xffffff, 0xc8c0b0, 0xa8b0c0, 0xc0a898, 0xb0b8a0, 0xd0c8c8, 0xa8a0a8, 0xc8b8a0];
/** Rubble looks like whatever it used to be. */
const RUBBLE = ['rubble', 'icerubble', 'giltrubble', 'marblerubble'] as const;
/** Scenes from a long time ago, before anybody had grown. */
const PAST = new Set(['legend', 'wet', 'forty', 'tuesday']);

/** Ways of being on the floor. They last until a stage direction ends them. */
const GROUNDED = new Set(['down', 'rest', 'kneel', 'sit', 'doze']);
export interface Actor {
  id: string; key: string; name: string; pitch: number;
  img: Phaser.GameObjects.Image; shadow: Phaser.GameObjects.Ellipse;
  x: number; y: number; left: boolean; pose: string; talking: boolean;
  to: { x: number; y: number; speed: number; ok: () => void } | null;
  stride: number; hop: number; hops: number; emote: { img: Phaser.GameObjects.Image; until: number } | null;
  talk?: string; again?: string; beat: number;
  /** One of a crowd, who all do things together. */ crowd?: string;
}
export interface Target { x: number; y: number; reach: number; rank: number; top: number; act: () => void }

/** The road itself: walk it, look at it, talk to whoever is on it. Story scenes play out here too. */
export class World extends Phaser.Scene {
  protected room!: Room;
  protected stage!: Phaser.GameObjects.Container;
  protected under!: Phaser.GameObjects.Container;
  protected layers: { img: Phaser.GameObjects.Image; rate: number; x: number; y?: number; scale?: number }[] = [];
  protected actors = new Map<string, Actor>();
  protected props = new Map<string, Phaser.GameObjects.Sprite>();
  protected trail: { x: number; y: number }[] = [];
  protected party: Actor[] = [];
  protected cam = 0;
  protected camTo: { x: number; left: number; from: number; time: number } | null = null;
  protected clock = 0;
  protected m!: Menu;
  protected box!: TalkBox;
  protected data_!: WorldData;
  protected r: RunState | null = null;
  /** A scene or a chat is going on; the player is watching. */
  protected busy = false;
  protected hurry = false;
  protected leaving = false;
  protected walkTo: { x: number; y: number; then: (() => void) | null } | null = null;
  protected held = false;
  protected hint!: Phaser.GameObjects.Container;
  protected near: Target | null = null;
  protected keys: Record<string, boolean> = {};
  protected bars: Phaser.GameObjects.Rectangle[] = [];
  protected skip: Button | null = null;
  protected ui: { destroy: () => void }[] = [];
  protected keepsake: Phaser.GameObjects.GameObject[] = [];
  protected weather!: Phaser.GameObjects.Graphics;
  protected rain = false;
  protected setup: { blueprint: Blueprint; further: Blueprint[] } | null = null;

  constructor(key = 'world') {
    super(key);
  }
  /** Where the ground is on the picture, for somebody standing at this depth. */
  protected fy(y: number): number { return floorY(y); }
  /** Where a stage direction means by "this far back". */
  protected mark(y: number): number { return y; }
  /** From a place in the world to a place on the screen. */
  protected onScreen(x: number, y: number): { x: number; y: number } { return { x: x - this.cam, y }; }
  protected pointed(p: Phaser.Input.Pointer): { x: number; y: number } { return { x: p.x + this.cam, y: p.y }; }
  protected makeRoom(): Room { const s = SCENES[this.data_.scene!]; return setRoom(s.set, s.region); }

  create(data: WorldData): void {
    this.data_ = data;
    this.visitNo++;
    this.zoom = { z: 1, x: VIEW_W / 2, y: 345, from: 1, to: 1, left: 0, time: 1 };
    this.noise = null;
    this.base = null;
    this.waiting = [];
    this.motes = [];
    this.moved.clear();
    this.r = hasRun() && !data.codex ? run() : null;
    const scene = data.scene ? SCENES[data.scene] : null;
    const { r } = this;
    this.setup = r && scene?.set === 'boss' && here(r)?.kind === 'boss' ? preview(r) : null;
    this.room = this.makeRoom();
    this.actors.clear();
    this.props.clear();
    this.party = [];
    this.layers = [];
    this.ui = [];
    this.keepsake = [];
    this.bars = [];
    this.staged = !!data.scene;
    this.felt = this.sat = false;
    this.busy = this.hurry = this.leaving = this.held = this.rain = false;
    this.walkTo = this.camTo = this.near = this.skip = null;
    this.keys = {};
    this.clock = 0;
    this.coach = null;
    this.build();
    this.m = enter(this, scene?.song as SongName ?? this.room.song);
    this.m.keys = false;
    this.box = new TalkBox(this.m);
    this.weather = this.add.graphics().setDepth(28);
    this.dark = this.add.rectangle(0, 0, VIEW_W, VIEW_H, num(C.ink)).setOrigin(0).setScrollFactor(0).setDepth(32).setAlpha(0);
    this.hint = this.keycap();
    this.listen();
    this.muster();
    this.look(true);
    this.m.onBack = () => { if (this.busy) { if (this.staged) this.hurryUp(); else this.box.press(); } else if (!this.leaving) this.leave('title'); };
    if (r) toastAchievements(this, checkAchievements(r), false);
    if (scene) void this.play(data.scene!, scene);
    else this.free(true);
  }

  // --- scenery --------------------------------------------------------------

  protected build(): void {
    const { room } = this;
    if (room.indoors) {
      const wall = ensureWall(this, room.floor === 'kitchen' ? 'kitchen' : 'hall');
      for (let x = 0; x < room.width; x += 512) this.layers.push({ img: this.add.image(x, 16, wall).setOrigin(0).setScale(2).setDepth(1).setTint(DUSK.near), rate: 1, x });
      this.add.rectangle(VIEW_W / 2, 8, VIEW_W, 16, num(C.ink)).setDepth(1);
    } else {
      ensureRegion(this, room.region);
      // The horizon sits higher here than in a battle, so everything behind it moves up too.
      const lift = GRASS - 324;
      for (const [name, rate] of [['sky', 0], ['far', 0.16], ['hills', 0.42]] as const) {
        const x = -BLEED - (name === 'sky' ? INSET.x : 0);
        this.layers.push({ img: this.add.image(x, LAYERS[name].y - lift, `${name}-${room.region}`).setOrigin(0).setDepth(name === 'sky' ? 0 : 1).setTint(DUSK.far), rate, x });
      }
    }
    this.under = this.add.container(0, 0).setDepth(2);
    const floor = ensureFloor(this, room.floor);
    for (let x = 0; x < room.width; x += 512) this.layers.push({ img: this.add.image(x, 320, floor).setOrigin(0).setScale(2).setDepth(3).setTint(DUSK.near), rate: 1, x });
    this.stage = this.add.container(0, 0).setDepth(5);
    const set = this.data_.scene && SCENES[this.data_.scene].set;
    // In these two somebody is going to open the window.
    for (const t of room.things) { const s = this.place(t); if (t.k === 'window' && (set === 'hearth' || set === 'ballroom') && !this.props.has('window')) this.props.set('window', s); }
    this.hill = null;
    if (set === 'boss') {
      // Behind the brow of the hill, until it gets up. The ship is in the sky already, for as long as she lasts.
      const all = this.setup ? [this.setup.blueprint, ...this.setup.further] : makeSiege({ region: room.region, kind: 'boss', depth: 7, difficulty: 1, seed: 1 });
      const plan = all.find((b) => b.special) ?? all[0];
      const x = room.anchor + 230;
      this.hill = this.fortress(plan, x, 296, 0.5);
      // Two in every leg, one on top of the other.
      const wide = plan.width * 0.5;
      if (room.region === 0) for (let i = 0; i < 4; i++) {
        const at = x - wide / 2 + 18 + (i * (wide - 36)) / 3;
        this.hill.add(this.add.rectangle(at, 296, 34, 56, num(C.ink)).setOrigin(0.5, 0));
        for (const y of [322, 347]) this.hill.add(this.add.image(at, y, 'golem-blink').setOrigin(0.5, 1).setScale(26 / this.textures.getFrame('golem-blink').height).setTint(0xc0b8b0));
      }
      this.under.add(this.hill);
      this.hill.y = room.region > 1 && this.data_.scene!.startsWith('before') ? 0 : 420;
    }
    if (set === 'camp') this.fire(480, 46);
  }
  protected put<T extends Phaser.GameObjects.Image | Phaser.GameObjects.Container | Phaser.GameObjects.Ellipse>(o: T, depth: number): T {
    this.stage.add(o.setDepth(depth));
    return o;
  }
  /** Somebody small, going over in a hurry. */
  private flyby(key: string, x: number): void {
    const s = this.add.sprite(x, 236, this.frame(key, 'fly')).setScale(1.5).setDepth(24);
    let up = true;
    const flap = this.time.addEvent({ delay: 110, loop: true, callback: () => s.setTexture(this.frame(key, (up = !up) ? 'fly' : 'idle')) });
    this.tweens.add({ targets: s, y: 34, duration: 3400, ease: 'Sine.In' });
    this.tweens.add({ targets: s, x: x - 720, scale: 0.7, duration: 3400, ease: 'Quad.In', onComplete: () => { flap.remove(); s.destroy(); } });
  }
  /** A great many small people, all jumping on the same head. */
  private shower(key: string, onto: Speaker, ms: number): void {
    const one = () => {
      const a = this.actors.get(onto);
      if (!a || !this.scene.isActive()) return;
      const [tx, ty] = [a.x + Math.random() * 20 - 10, a.img.y - a.img.displayHeight + 8];
      const s = this.put(this.add.image(tx + 240 + Math.random() * 260, 430 + Math.random() * 50, this.frame(key, 'fly')).setOrigin(0.5, 1).setScale(1.5), 520);
      s.setTint(Phaser.Display.Color.GetColor(200 + Math.random() * 55, 255, 200 + Math.random() * 55));
      const over = Math.random() < 0.5 ? 1 : -1;
      this.tweens.add({ targets: s, x: tx, duration: 760, onComplete: () => this.tweens.add({ targets: s, x: tx + over * (260 + Math.random() * 260), duration: 900, onComplete: () => s.destroy() }) });
      this.tweens.chain({ targets: s, tweens: [{ y: ty - 90 - Math.random() * 60, duration: 420, ease: 'Quad.Out' }, { y: ty, duration: 340, ease: 'Quad.In' }, { y: ty - 80, duration: 330, ease: 'Quad.Out' }, { y: 540, duration: 570, ease: 'Quad.In' }] });
    };
    this.time.addEvent({ delay: reducedMotion() ? 700 : 110, repeat: Math.floor(ms / (reducedMotion() ? 700 : 110)), callback: one });
  }
  protected place(t: Thing): Phaser.GameObjects.Sprite {
    const { key, moves } = ensureScenery(this, t.k === 'rubble' ? RUBBLE[this.room.region] : t.k);
    const y = t.behind ? 344 : this.fy(t.y);
    const img = this.add.sprite(t.x, y + 2, key).setOrigin(0.5, 1).setScale(t.scale).setFlipX(!!t.flip).setTint(DUSK.near);
    if (moves && !reducedMotion()) img.play({ key: `w-${t.k}`, startFrame: Math.floor(Math.random() * 2) });
    if (t.behind) this.under.add(img);
    else this.put(img, FLAT.has(t.k) ? -9.6e3 : y - (t.y < 0 ? 40 : 0));
    return img;
  }
  /** The place you have come to knock down, drawn small on the hill behind the gate. */
  protected fortress(b: Blueprint, x: number, base: number, s: number, depth = 300): Phaser.GameObjects.Container {
    const c = this.add.container(0, 0);
    const left = x - (b.width * s) / 2;
    for (const q of panels(b.pieces.map((p, id) => ({ ...p, id })))) c.add(this.add.image(left + (q.x + q.w / 2) * s, base - (q.y + q.h / 2) * s, backwallTexture(this, q.mat, q.w, q.h, q.beam % 5)).setScale(s));
    for (const [i, p] of b.pieces.entries()) {
      if (!MATERIAL_LIST.includes(p.mat)) continue;
      const key = blockTexture(this, p.mat, p.w, p.h, 0, i % 3, this.room.region, p.shape as never, p.look);
      c.add(this.add.image(left + (p.x + p.w / 2) * s, base - (p.y + p.h / 2) * s, key).setScale(s));
    }
    for (const f of b.foes.filter((q) => !FOES[q.kind].boss)) c.add(this.add.image(left + f.x * s, base - f.y * s, `${f.kind}-idle`).setOrigin(0.5, 1).setScale(Math.max(0.75, s * 1.6)));
    return this.put(c, depth);
  }
  protected fire(x: number, y: number): Phaser.GameObjects.GameObject[] {
    const at = this.fy(y);
    const light = glow(this, x, at - 14, 460, 260, num(C.gold1), 0.3);
    const [sx, sy] = [light.scaleX, light.scaleY];
    this.put(light, -1e4);
    const flame = this.put(this.add.sprite(x, at, 'fire-0').setOrigin(0.5, 1).setScale(3).play('fire'), at);
    if (!reducedMotion()) this.tweens.add({ targets: light, scaleX: sx * 1.08, scaleY: sy * 1.1, alpha: 0.22, duration: 340, yoyo: true, repeat: -1 });
    return [light, flame];
  }

  // --- people ---------------------------------------------------------------

  protected join(o: { id: string; key: string; name: string; pitch: number; x: number; y: number; left: boolean; art?: string; talk?: string }): Actor {
    this.actors.get(o.id)?.img.destroy();
    this.actors.get(o.id)?.shadow.destroy();
    const tex = o.art && this.textures.exists(o.art) ? o.art : this.frame(o.key, 'idle');
    const shadow = this.put(this.add.ellipse(o.x, this.fy(o.y), 46, 12, num(C.ink), 0.35), -9e3);
    const img = this.put(this.add.image(o.x, this.fy(o.y), tex).setOrigin(0.5, 1), this.fy(o.y));
    img.setScale(2);
    const a: Actor = { id: o.id, key: o.key, name: o.name, pitch: o.pitch, img, shadow, x: o.x, y: o.y, left: o.left, pose: '', talking: false, to: null, stride: Math.random() * 3, hop: 0, hops: 0, emote: null, talk: o.talk, beat: Math.random() * 4 };
    this.actors.set(o.id, a);
    return a;
  }
  /** The texture for somebody in some pose, or the nearest thing there is. */
  protected frame(key: string, pose: string): string {
    // Until he gets the first of it back, there is nothing much in his face.
    if (key === 'lord' && this.hollow) pose = { idle: 'calm', talk: 'speak' }[pose] ?? pose;
    for (const k of [`${key}-${pose}`, `${key}-idle`, key]) if (this.textures.exists(k)) return k;
    return 'coin-0';
  }
  protected cast(who: Speaker, x: number, y: number, left: boolean): Actor {
    const c = CAST[who];
    const a = this.join({ id: who, key: (PARTY as readonly string[]).includes(who) ? this.form(c.key) : c.key, name: c.name, pitch: c.pitch, x, y, left });
    if (c.tint) a.img.setTint(c.tint);
    if (c.size) a.img.setScale(2 * c.size[0], 2 * c.size[1]);
    // Somebody who went off for a while, and has come back to their place in the line.
    const at = this.party.findIndex((p) => p.id === who);
    if (at >= 0) this.party[at] = a;
    return a;
  }
  /** The first piece has come back to him, a moment ago. */
  private felt = false;
  /** The thing on the horizon in a boss scene. */
  private hill: Phaser.GameObjects.Container | null = null;
  protected get hollow(): boolean {
    return !this.felt && (this.data_.codex && this.data_.scene ? SCENES[this.data_.scene].region === 0 && !this.data_.scene.startsWith('post') : !save.story.includes('after-0'));
  }
  /** Monsters who have grown up look it. */
  protected form(key: string): string {
    return !this.data_.codex && !PAST.has(this.data_.scene ?? '') && this.r?.roster.some((u) => u.kind === key && u.level === 3) ? `${key}3` : key;
  }
  /** Lines the friends up behind Lord Gloam. */
  protected muster(): void {
    const { room, r } = this;
    const at = this.data_.scene ? room.anchor : room.start;
    const lord = this.cast('gloam', at, 50, false);
    for (const p of room.people) {
      this.join({ ...p, talk: p.text }).again = p.again;
    }
    // Grudge has his own way into the first scene.
    if (this.data_.scene !== 'home') {
      // Whoever has been found so far, and anybody else who has something to say in this scene.
      const lines = new Set(this.data_.scene ? flatten(SCENES[this.data_.scene].steps).map((s) => (s.do === 'say' ? s.who : '')) : []);
      const found = this.data_.codex && this.data_.scene ? foundBy(this.data_.scene) : company(save.story);
      for (const who of PARTY.filter((p) => (r?.mode === 'daily' ? false : found.includes(p) || lines.has(p)))) this.party.push(this.cast(who, at, 50, false));
      const extra = [...new Set(r?.roster.map((u) => u.kind) ?? [])].filter((k) => r?.mode === 'daily' || !PARTY.some((p) => CAST[p].key === k)).slice(0, 5);
      for (const k of extra) this.party.push(this.join({ id: `more-${k}`, key: this.form(k), name: proper(MONSTERS[k].name), pitch: 380, x: at, y: 50, left: false }));
    }
    this.gather(lord.x, lord.y);
  }
  /** Restarts the trail, so everybody stands in line behind the leader. */
  protected gather(x: number, y: number): void {
    const n = (this.party.length + 2) * GAP;
    this.trail = Array.from({ length: n }, (_, i) => ({ x: x - (n - i) * TRAIL, y: y + Math.sin((n - i) / 5) * 16 }));
    this.trail.push({ x, y });
    this.party.forEach((a, i) => { const p = this.behind(i); a.x = p.x; a.y = p.y; a.left = false; });
  }
  protected behind(i: number): { x: number; y: number } {
    return this.trail[Math.max(0, this.trail.length - 1 - (i + 1) * GAP)];
  }
  protected get lord(): Actor { return this.actors.get('gloam')!; }

  // --- controls ---------------------------------------------------------------

  protected listen(): void {
    const kb = this.input.keyboard!;
    const names: Record<string, string> = { ArrowLeft: 'l', a: 'l', A: 'l', ArrowRight: 'r', d: 'r', D: 'r', ArrowUp: 'u', w: 'u', W: 'u', ArrowDown: 'd', s: 'd', S: 'd', Shift: 'run' };
    kb.on('keydown', (e: KeyboardEvent) => {
      if (names[e.key]) { this.keys[names[e.key]] = true; if (names[e.key] !== 'run') { this.walkTo = null; if (e.key.startsWith('Arrow')) e.preventDefault(); } return; }
      if (e.repeat || this.m.layer) return;
      if (['Enter', ' ', 'z', 'Z', 'e', 'E'].includes(e.key)) this.action();
      if (['Tab', 't', 'T'].includes(e.key) && !this.busy) { e.preventDefault(); this.team(); }
    });
    kb.on('keyup', (e: KeyboardEvent) => { if (names[e.key]) this.keys[names[e.key]] = false; });
    this.input.on('pointerdown', (p: Phaser.Input.Pointer, over: unknown[]) => {
      if (over.length || this.m.layer || !this.m.ready) return;
      if (this.busy) return this.action();
      this.held = true;
      this.aim(p, true);
    });
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => { if (this.held && p.isDown) this.aim(p, false); });
    this.input.on('pointerup', () => { this.held = false; });
    const lost = () => { this.keys = {}; this.held = false; };
    this.game.events.on(Phaser.Core.Events.BLUR, lost);
    this.events.on('resume', lost);
    this.events.once('shutdown', () => { this.game.events.off(Phaser.Core.Events.BLUR, lost); this.events.off('resume', lost); });
  }
  protected action(): void {
    if (this.busy) this.box.press();
    else if (this.near && !this.leaving && this.m.ready) this.near.act();
  }
  protected depthOf(py: number): number { return Phaser.Math.Clamp((py - BAND.top) / DEEP, 0, 100); }
  /** Walks to wherever was pressed, and says hello if somebody was there. */
  protected aim(p: Phaser.Input.Pointer, fresh: boolean): void {
    if (this.busy || this.leaving) return;
    const at = this.pointed(p);
    const x = at.x;
    const y = this.depthOf(at.y);
    const hit = fresh ? this.targets().filter((t) => Math.abs(t.x - x) < Math.max(34, t.reach - 26) && at.y > t.top - 10 && at.y < this.fy(t.y) + 14).sort((a, b) => b.rank - a.rank)[0] : undefined;
    this.walkTo = hit ? { x: hit.x + (hit.x > this.lord.x ? -1 : 1) * Math.min(62, hit.reach - 10), y: Math.max(8, hit.y), then: hit.act } : { x, y, then: null };
    if (hit && Math.hypot(this.lord.x - hit.x, (this.lord.y - hit.y) * 1.5) < hit.reach) { this.walkTo = null; hit.act(); }
  }

  /** Everything within talking distance of somebody standing here. */
  protected targets(): Target[] {
    const out: Target[] = [];
    for (const a of this.actors.values()) {
      if (a.id === 'gloam' || a.id === 'goal') continue;
      const mate = this.party.includes(a);
      if (!mate && !a.talk) continue;
      out.push({ x: a.x, y: a.y, reach: mate ? 40 : 84, rank: mate ? 0 : 3, top: this.fy(a.y) - a.img.displayHeight, act: () => void (mate ? this.chat(a) : this.converse(a)) });
    }
    for (const t of this.room.things) if (t.look) {
      const s = sizeOf(t.k);
      out.push({ x: t.x, y: this.lookFrom(t), reach: s.w * t.scale * 0.5 + 22, rank: 1, top: this.fy(t.y) - s.h * t.scale, act: () => void this.inspect(t) });
    }
    return out;
  }
  /** How far back you stand to look at something. */
  protected lookFrom(_t: Thing): number { return 2; }
  /** A scene is being acted out, so the camera belongs to the stage. While you only chat, it stays with you. */
  protected staged = false;
  protected look(now = false): void {
    const l = this.lord;
    const max = Math.max(0, this.room.width - VIEW_W);
    if (this.camTo) {
      const c = this.camTo;
      c.left -= this.game.loop.delta;
      const t = 1 - Math.max(0, c.left) / c.time;
      this.cam = c.from + (c.x - c.from) * (t * t * (3 - 2 * t));
    } else {
      const want = Phaser.Math.Clamp((this.staged ? this.room.anchor : l.x + (l.left ? -40 : 60)) - VIEW_W / 2, 0, max);
      this.cam = now ? want : this.cam + (want - this.cam) * Math.min(1, this.game.loop.delta / 190);
    }
    this.cam = Phaser.Math.Clamp(this.cam, 0, max);
    const c = Math.round(this.cam);
    const { z, x: px, y: py } = this.focus();
    // Whatever is being looked at ends up under the words, and nothing past the edge of the picture ever shows.
    const left = Phaser.Math.Clamp(px - VIEW_W / 2 / z, 0, VIEW_W - VIEW_W / z);
    const top = Phaser.Math.Clamp(py - 340 / z, 0, VIEW_H - VIEW_H / z);
    for (const o of [this.stage, this.under]) o.setScale(z).setPosition(Math.round((-c - left) * z), Math.round(-top * z));
    for (const l of this.layers) {
      l.y ??= l.img.y;
      l.scale ??= l.img.scaleX;
      l.img.setScale(l.scale * z).setPosition(Math.round((l.x - c * l.rate - left) * z), Math.round((l.y - top) * z));
    }
  }
  /** How close the camera is, and to what. */
  protected zoom = { z: 1, x: VIEW_W / 2, y: 345, from: 1, to: 1, left: 0, time: 1 };
  private focus(): { z: number; x: number; y: number } {
    const f = this.zoom;
    if (f.z !== f.to) {
      f.left -= this.game.loop.delta;
      const t = 1 - Math.max(0, f.left) / f.time;
      f.z = t >= 1 ? f.to : f.from + (f.to - f.from) * (t * t * (3 - 2 * t));
    }
    return f;
  }
  protected near_(z: number, x: number, y: number, ms: number): Promise<void> {
    const f = this.zoom;
    if (z > 1) { f.x = x - this.cam; f.y = this.fy(y) - 40; }
    f.from = f.z;
    f.to = z;
    f.left = f.time = this.hurry || reducedMotion() ? 1 : ms;
    return this.pause(f.time);
  }

  // --- the player in charge ---------------------------------------------------

  /** Hands the controls over. */
  protected free(entering = false): void {
    this.busy = false;
    this.staged = false;
    this.hurry = false;
    this.noise = null;
    this.zoom.z = this.zoom.to = 1;
    this.dark.setAlpha(0);
    this.box.hide();
    this.letterbox(false);
    void entering;
  }
  /** How to play, in its own place and its own voice: never in the box people talk in. */
  protected coach: Coach | null = null;
  protected barTitle(r: RunState): string { return `${proper(REGIONS[r.region].name)}${r.mode === 'story' ? '' : `  ${r.path.length}/8`}`; }
  protected top: TopBar | null = null;
  protected furniture(r: RunState): void {
    if (this.ui.length) return;
    this.top = new TopBar(this.m, this.barTitle(r));
    this.ui.push(button(this.m, 10, 496, 120, 38, { label: 'TEAM', icon: unitIcon(r.roster[0]), iconSize: 24, tone: 'quiet', onPress: () => this.team() }));
  }
  /** The monsters you can throw, and what each of them does. */
  protected team(): void {
    const { r, m } = this;
    if (!r || this.busy || m.layer) return;
    audio.click();
    modal(m, 640, 210, r.mode === 'story' ? 'YOUR FRIENDS' : 'YOUR MONSTERS', (_x, y, close, keep) => {
      const left = VIEW_W / 2 - (r.roster.length * 70 - 6) / 2;
      r.roster.forEach((u, i) => { const tip = () => unitTip(this, left + i * 70 + 32, y + 78, u); keep(tile(m, left + i * 70, y + 64, 64, { icon: unitIcon(u), level: u.level, edge: RARITY_COLOR[MONSTERS[u.kind].rarity], onPress: tip, onFocus: tip })); });
      const b = keep(button(m, VIEW_W / 2 - 100, y + 150, 200, 42, { label: 'WALK ON', onPress: close }));
      m.setFocus(b.item);
    });
  }
  protected battle(): void {
    if (this.leaving) return;
    this.leaving = true;
    audio.fling(0.9);
    audio.boss();
    this.quake(9, 420);
    if (flashOn()) this.cameras.main.flash(260, 255, 240, 200);
    // The best part: everybody runs for it.
    for (const a of this.party) a.hops = 3;
    if (!reducedMotion()) this.cameras.main.zoomTo(1.35, 480, 'Quad.easeIn');
    this.time.delayedCall(reducedMotion() ? 200 : 480, () => fight(this));
  }
  protected async converse(a: Actor): Promise<void> {
    if (this.busy || this.leaving) return;
    a.left = a.x > this.lord.x;
    await this.act(parse(a.talk!), a.id);
    if (a.again) [a.talk, a.again] = [a.again, undefined];
    this.free();
  }
  /** A word with one of your own. */
  protected async chat(a: Actor): Promise<void> {
    if (this.busy || this.leaving) return;
    // One new thing at a time, and never the same thing twice.
    const home = this.data_.scene === 'evening' ? HOME_TALK[a.id] : undefined;
    const text = home ? [home].find((t) => !heard(t)) : this.r?.mode === 'daily' ? undefined : talkOf(a.id, this.r?.region ?? 0).find((t) => !heard(t));
    if (text) { hear(this.r, text); await this.act(parse(text), a.id); }
    else await this.act(parse((home && HOME_REST[a.id]) ?? QUIET[a.id] ?? '> It looks up at you, and seems quite happy about everything.\n@hop them 1'), a.id);
    this.free();
  }
  protected async inspect(t: Thing): Promise<void> {
    if (this.busy || this.leaving) return;
    if (t.k === 'door' && this.data_.scene === 'home') return this.leave('prologue');
    this.lord.left = t.x < this.lord.x;
    await this.act(parse(t.look!), 'gloam');
    if (this.sat) { this.leaving = true; save.story.push('evening'); persist(); return route(this); }
    this.free();
  }
  /** On the last evening, everything waits until he sits down. */
  private sat = false;

  /** Off to the next place. */
  protected leave(where: 'title' | 'prologue' | 'gate' | 'run'): void {
    if (this.leaving) return;
    this.leaving = true;
    if (where === 'title') return go(this, 'title');
    if (where === 'prologue' || where === 'gate') return go(this, 'world', { scene: where } satisfies WorldData);
    if (where === 'run') { save.introSeen = true; persist(); startRun(this, { mode: 'story' }); }
  }

  // --- scenes -----------------------------------------------------------------

  protected async play(id: SceneId, scene: StoryScene): Promise<void> {
    this.busy = true;
    this.letterbox(true);
    this.skip = button(this.m, 846, 4, 106, 40, { label: 'SKIP', tone: 'quiet', onPress: () => this.hurryUp() });
    if (id === 'gate') this.rain = true;
    if (scene.steps[0]?.do === 'act' && scene.steps.some((s) => s.do === 'act' && s.verb === 'fade' && s.args[0] === 'in')) this.dark.setAlpha(1);
    const { visitNo } = this;
    await this.perform(scene.steps, 'gloam');
    if (visitNo !== this.visitNo) return;
    this.skip?.destroy();
    this.skip = null;
    if (id === 'evening' && !this.data_.codex) { this.regroup(); return this.free(); }
    this.leaving = false;
    // Looking back at something is not the same as being told it.
    if (this.data_.codex) { this.leaving = true; return go(this, 'codex', { tab: 4 }); }
    if (!save.story.includes(id)) save.story.push(id);
    persist();
    if (id === 'home') { this.actors.get('grudge')!.talk = HALL.grudge; this.knocking(); }
    if (id === 'home' || id === 'gate') { this.regroup(); this.free(); this.coach = new Coach(this, id === 'home' ? ['walk', 'talk'] : ['walk']); return; }
    if (id === 'prologue') return this.leave('gate');
    if (id.startsWith('before') && this.r) return this.battle();
    this.leaving = true;
    route(this);
  }
  /** It goes on for as long as you take to get there. */
  protected knocking(): void {
    this.time.addEvent({ delay: 7000, loop: true, callback: () => { if (!this.busy && !this.leaving && !this.m.layer) audio.knock(); } });
  }
  /** After a scene everybody falls in behind Lord Gloam, wherever it left them. */
  protected regroup(): void {
    const l = this.lord;
    l.pose = '';
    l.left = false;
    if (this.party.length) {
      const n = (this.party.length + 2) * GAP;
      this.trail = Array.from({ length: n }, (_, i) => ({ x: l.x - (n - i) * TRAIL, y: Phaser.Math.Clamp(l.y + Math.sin((n - i) / 5) * 16, 0, 100) }));
      this.trail.push({ x: l.x, y: l.y });
      for (const a of this.party) a.pose = '';
    }
  }
  /** A short exchange out on the road. */
  protected async act(steps: Step[], them: string): Promise<void> {
    this.busy = true;
    this.coach?.done('talk');
    this.walkTo = null;
    await this.perform(steps, them);
    this.box.hide();
    for (const a of this.actors.values()) a.pose = '';
    this.show('none');
  }
  /** Everything that is left happens at once. */
  protected hurryUp(): void {
    if (this.hurry || this.leaving) return;
    this.hurry = true;
    this.box.cut();
    for (const a of this.actors.values()) if (a.to) { a.x = a.to.x; a.y = a.to.y; const { ok } = a.to; a.to = null; ok(); }
    this.waiting.splice(0).forEach((ok) => ok());
  }
  /** Counts visits, so a scene left behind can never act on the next one. */
  protected visitNo = 0;
  protected waiting: (() => void)[] = [];
  protected pause(ms: number): Promise<void> {
    if (this.hurry) return Promise.resolve();
    return new Promise((ok) => {
      const go = () => { this.waiting = this.waiting.filter((w) => w !== go); ok(); };
      this.waiting.push(go);
      this.time.delayedCall(ms, go);
    });
  }

  protected async perform(steps: Step[], them: string): Promise<void> {
    const find = (id: string) => this.actors.get(id === 'them' ? them : id) ?? this.actors.get(`soul-${id}`);
    const visitNo = this.visitNo;
    for (const s of steps) {
      if (visitNo !== this.visitNo) return;
      if (s.do === 'ask') {
        const i = this.hurry ? 0 : await this.box.ask(s.options.map((o) => o.label));
        if (this.hurry) this.box.cut();
        await this.perform(s.options[i].steps, them);
      } else if (s.do === 'if') {
        if (this.happened(s.flag) !== s.not) await this.perform(s.steps, them);
      } else if (s.do === 'say') {
        if (this.hurry) continue;
        const a = find(s.who);
        // A face is only pulled for as long as the line lasts.
        const kept = a?.pose ?? '';
        const c = CAST[s.who as Speaker];
        for (const o of this.actors.values()) o.talking = false;
        let voice: Voice = { name: c?.name ?? '', pitch: c?.pitch ?? 0, color: s.who === 'gloam' ? C.lord0 : C.gold1, face: null, flip: false, tint: c?.tint };
        if (s.who !== 'none') {
          const key = a?.key ?? c?.key ?? 'lord';
          voice = { ...voice, name: a?.name ?? voice.name, pitch: a?.pitch ?? voice.pitch, face: key ? this.frame(key, a?.pose === 'down' ? 'lying' : s.mood || (a && !GROUNDED.has(a.pose) && a.pose) || 'idle').replace(/^lord-/, 'lord-face-') : a?.img.texture.key ?? null, flip: !RIGHTWARD.has(key.replace(/3$/, '')) };
        }
        if (a) {
          // Whoever is on the floor stays there, whatever they say and whoever else is talking.
          const down = GROUNDED.has(a.pose);
          if (!down) a.pose = s.mood || a.pose;
          a.talking = true;
          // Shouting takes the whole body.
          if (!down && /\b[A-Z]{3,}\b/.test(s.text)) a.hops = Math.max(a.hops, 1);
          if (s.who !== 'gloam' && this.party.includes(a) === false && a.id === them) a.left = a.x > this.lord.x;
        }
        await this.box.say(voice, s.text);
        if (a) { a.talking = false; a.pose = kept; }
      } else {
        const p = this.direct(s.verb, s.args, find);
        if (s.wait) await p;
      }
    }
  }
  protected direct(verb: string, args: string[], find: (id: string) => Actor | undefined): Promise<void> | undefined {
    const mid = this.base?.x ?? (this.data_.scene ? this.room.anchor : this.lord.x);
    const a = find(args[0]);
    const all = this.crowd(args[0]);
    if (all.length && ['face', 'pose', 'hop', 'emote', 'gone'].includes(verb)) {
      // One in three is plenty of people to have the same thought over their heads.
      const jobs = all.filter((_, i) => verb !== 'emote' || i % 3 === 0).map((o) => this.direct(verb, [o.id, ...args.slice(1)], (id) => this.actors.get(id)));
      return Promise.all(jobs).then(() => undefined);
    }
    const n = (i: number, or = 0) => (Number.isFinite(Number(args[i])) && args[i] !== undefined ? Number(args[i]) : or);
    // Nothing of a stage direction covers what people are saying.
    if (['fade', 'walk', 'fly', 'wait', 'item', 'feel', 'near', 'pan', 'drift', 'huddle', 'topple', 'throw', 'drawers'].includes(verb)) this.box.hide();
    switch (verb) {
      case 'at': this.cast(args[0] as Speaker, mid + n(1), this.mark(n(2)), args[3] === 'l'); break;
      case 'party': {
        const x = mid + n(0);
        const spots = [[0, 50], [-64, 34], [-108, 66], [-160, 24], [-196, 58], [-240, 36], [-280, 64], [-330, 44], [-370, 60]];
        [this.lord, ...this.party].forEach((o, i) => { const [dx, y] = spots[i] ?? [-380, 50]; o.x = x + (args[1] === 'l' ? -dx : dx); o.y = this.mark(y); o.left = args[1] === 'l'; o.pose = ''; });
        break;
      }
      case 'walk': case 'fly': return a && this.stroll(a, mid + n(1), this.mark(n(2)), n(3, 150));
      case 'face': if (a) a.left = args[1] === 'l'; break;
      case 'pose': if (a) a.pose = args[1] === '-' ? '' : args[1]; break;
      case 'hop': if (a) a.hops = n(1, 1); break;
      case 'flyby': if (!this.hurry) this.flyby(args[0], mid + n(1)); break;
      case 'shower': if (!this.hurry) this.shower(args[0], args[1] as Speaker, n(2, 4000)); break;
      case 'emote': if (a) { this.showEmote(a, args[1] as Emote); return this.pause(420); } break;
      case 'gone': a?.img.destroy(); a?.shadow.destroy(); a?.emote?.img.destroy(); if (a) this.actors.delete(a.id); break;
      case 'prop': {
        this.props.get(args[0])?.destroy();
        const [x, y, k] = [mid + n(1), this.mark(n(2)), n(3, 2)];
        if (args[0] === 'eng') {
          const base = this.put(this.add.sprite(x, this.fy(y), 'eng-catapult-base').setOrigin(0.5, 1).setScale(k), this.fy(y));
          this.props.set('eng', base);
        } else this.props.set(args[0], this.place({ k: args[0] as Thing['k'], x, y, scale: k, behind: BACK.has(args[0]) }));
        break;
      }
      case 'clear': this.props.get(args[0])?.destroy(); this.props.delete(args[0]); break;
      case 'quake': if (!this.hurry) this.quake(n(0, 6), n(1, 400)); break;
      case 'flash': if (!this.hurry && flashOn()) this.cameras.main.flash(260, 255, 250, 230, true); break;
      case 'wait': return this.pause(n(0));
      case 'sfx': if (!this.hurry) this.sound_(args[0]); break;
      case 'song': if (args[0] === '-') audio.quiet(); else audio.song(args[0] as SongName); break;
      case 'fade': return this.fade(args[0] === 'in', n(1, 500));
      case 'item': this.show(args[0]); break;
      case 'rise': if (this.hill) this.tweens.add({ targets: this.hill, y: 0, duration: this.hurry || reducedMotion() ? 0 : n(0, 1200), ease: 'Sine.InOut' }); break;
      case 'feel': this.felt = true; if (!this.hurry) { this.feel(args[0]); return this.pause(1300); } break;
      case 'pan': this.camTo = { x: mid + n(0) - VIEW_W / 2, from: this.cam, left: n(1, 900), time: n(1, 900) }; return this.pause(n(1, 900));
      case 'rain': this.rain = args[0] === 'on'; break;
      case 'release': if (!this.hurry) { this.release(n(0, 12)); return this.pause(n(0, 12) * 260 + 1500); } break;
      case 'set': case 'keep': if (args[0] === 'sat') this.sat = true; this.note(args[0], verb === 'keep'); break;
      case 'title': break;
      case 'crowd': this.gatherCrowd(args[0], args[1].split(','), n(2), [mid + n(3), this.mark(n(4))], [mid + n(5), this.mark(n(6))], args[7] === 'l', n(8, 1)); break;
      case 'drift': return Promise.all(all.map((o, i) => this.later(i * 45, () => this.stroll(o, o.x + n(1), o.y + n(2), n(3, 90) * (0.88 + ((i * 7) % 5) * 0.06))))).then(() => undefined);
      case 'huddle': return this.huddle(all, mid + n(1), this.mark(n(2)), n(3), n(4), n(5, 60));
      case 'scatter': all.forEach((o, i) => void this.later(i * 160, () => this.stroll(o, ...this.wayOut(o, i), n(1, 100) * (0.85 + ((i * 7) % 5) * 0.08))).then(() => { if (this.actors.get(o.id) === o) { o.img.destroy(); o.shadow.destroy(); this.actors.delete(o.id); } })); break;
      case 'near': { const z = n(0, 1); return this.near_(z, mid + n(1), this.mark(n(2, 40)), z === 1 ? n(1, 900) : n(3, 900)); }
      case 'drawers': return this.drawers(n(0), n(1));
      case 'throw': return this.toss(args[0], [mid + n(1), this.mark(n(2))], [mid + n(3), this.mark(n(4))], n(5, 900));
      case 'topple': return this.topple(args[0], n(1, 700));
      case 'words': this.box.low = args[0] === 'low'; break;
      case 'noise': this.noise = args[0] === 'off' ? null : { kind: args[0], next: 0 }; break;
      case 'hide': case 'unhide': for (const o of this.stage.list) if (o instanceof Phaser.GameObjects.Sprite && o.texture.key.startsWith(`w-${args[0]}`)) o.setVisible(verb === 'unhide'); break;
      case 'glow': {
        const light = this.put(glow(this, mid + n(0), this.fy(this.mark(n(1))), n(2), n(3), num(C.gold1), 0), -9.4e3);
        this.props.get('glow')?.destroy();
        this.props.set('glow', light as unknown as Phaser.GameObjects.Sprite);
        this.tweens.add({ targets: light, alpha: 0.42, duration: this.hurry ? 0 : n(4, 1500) });
        break;
      }
    }
    return undefined;
  }
  /** Whether something was done, or found, on the way here. */
  protected happened(flag: string): boolean {
    return save.story.includes(flag) || save.story.includes(`q/${flag}`) || (!!this.r && `q/${flag}` in this.r.dealt);
  }
  /** Remembers something you did: until the end of this run, or for good. */
  protected note(flag: string, always: boolean): void {
    if (this.data_.codex) return;
    if (this.r) this.r.dealt[`q/${flag}`] = '1';
    if (always && !save.story.includes(`q/${flag}`)) { save.story.push(`q/${flag}`); if (this.r) this.r.dealt[`new/${flag}`] = '1'; persist(); }
  }
  /** Where stage directions are measured from, if not from the middle of the stage. */
  protected base: { x: number; y: number } | null = null;
  protected crowd(name: string): Actor[] { return [...this.actors.values()].filter((o) => o.crowd === name); }
  /** Puts a good many people down in rows, no two quite alike. */
  private gatherCrowd(name: string, keys: string[], count: number, [x0, y0]: [number, number], [x1, y1]: [number, number], left: boolean, rows: number): void {
    const had = this.crowd(name).length;
    const wide = Math.ceil(count / rows);
    for (let i = 0; i < count; i++) {
      const [row, col] = [Math.floor(i / wide), i % wide];
      const [u, v] = [(col + (row % 2 ? 0.5 : 0)) / Math.max(1, wide - (rows > 1 ? 0.5 : 1)), rows > 1 ? row / (rows - 1) : wide > 1 ? ((col * 5) % 3) / 2 : 0];
      const key = keys[(i + had) % keys.length];
      const a = this.join({ id: `${name}~${had + i}`, key, name: '', pitch: 0, x: x0 + (x1 - x0) * u, y: y0 + (y1 - y0) * v, left });
      a.crowd = name;
      if (key === 'golem') a.img.setTint(STONES[(i * 5 + row) % STONES.length]);
    }
  }
  /** One, and then another, and then a great many. */
  private async drawers(count: number, ms: number): Promise<void> {
    const wall = this.props.get('drawerwall');
    if (!wall) return;
    const [left, top] = [wall.x - wall.displayWidth / 2, wall.y - wall.displayHeight];
    const visit = this.visitNo;
    const had = this.crowd('out').length;
    for (let i = had; i < had + count; i++) {
      // They come quicker as they go on.
      await this.pause((ms / count) * (1.9 - (1.8 * (i - had)) / count));
      if (visit !== this.visitNo) return;
      const cell = (i * 67 + 41) % 150;
      const [x, y] = [left + (8 + (cell % 30) * 11) * 2, top + (12 + Math.floor(cell / 30) * 13) * 2];
      this.under.add(this.add.image(x, y, 'drawerout').setScale(2).setTint(DUSK.near));
      if (!this.hurry) audio.creak(0.3 + (i % 5) * 0.14);
      const a = this.join({ id: `out~${i}`, key: 'ghost', name: '', pitch: 0, x, y: (y + 16 - BAND.top) / DEEP, left: i % 2 === 0 });
      a.crowd = 'out';
      a.img.setTint([0xffffff, 0xffe8d0, 0xd8f0ff, 0xf0d8ff, 0xe0ffe0][i % 5]);
      if (!this.hurry && !reducedMotion()) { a.img.setAlpha(0); this.tweens.add({ targets: a.img, alpha: 1, duration: 500 }); }
      void this.stroll(a, x + (((i * 5) % 7) - 3) * 16, 3 + ((i * 13) % 22), 70);
    }
  }
  /** Over and over, and down again. */
  private toss(k: string, [x0, y0]: [number, number], [x1, y1]: [number, number], ms: number): Promise<void> {
    void this.direct('prop', [k, '0', '0', '2'], () => undefined);
    const s = this.props.get(k)!;
    const [from, to] = [this.fy(y0) - 46, this.fy(y1)];
    s.setOrigin(0.5).setPosition(x1, to).setDepth(to);
    if (this.hurry) return Promise.resolve();
    audio.whoosh();
    const at = { t: 0 };
    const put = () => { if (s.active) s.setPosition(x0 + (x1 - x0) * at.t, from + (to - from) * at.t - Math.sin(at.t * Math.PI) * 96).setRotation(reducedMotion() ? 0 : at.t * 15); };
    put();
    this.tweens.add({ targets: at, t: 1, duration: ms, onUpdate: put, onComplete: () => { if (s.active) s.setPosition(x1, to).setRotation(0); } });
    return this.pause(ms);
  }
  /** Flat on its face, all in one piece. */
  private async topple(k: string, ms: number): Promise<void> {
    const s = this.props.get(k);
    if (!s) return;
    this.props.delete(k);
    if (this.hurry) { s.destroy(); return; }
    audio.creak(1);
    this.tweens.add({ targets: s, scaleY: 0.05, y: s.y + 60, duration: ms, ease: 'Cubic.In' });
    await this.pause(ms);
    if (!s.active) return;
    const [x, w, y] = [s.x, s.displayWidth, s.y];
    s.destroy();
    audio.slam();
    this.quake(9, 420);
    for (let i = 0; i < 12; i++) {
      const q = this.put(this.add.sprite(x - w / 2 + (w * (i + 0.5)) / 12, y + ((i * 7) % 5) * 6, 'puff-0').setScale(4).play('puff'), 9e4);
      q.once('animationcomplete', () => q.destroy());
    }
  }
  private later(ms: number, then: () => Promise<void>): Promise<void> { return this.pause(ms).then(then); }
  /** Everybody comes in close round one spot, a ring at a time. */
  private huddle(all: Actor[], x: number, y: number, rx: number, ry: number, speed: number): Promise<void> {
    const near = [...all].sort((p, q) => Math.hypot(p.x - x, p.y - y) - Math.hypot(q.x - x, q.y - y));
    const inner = Math.ceil(near.length * 0.36);
    return Promise.all(near.map((o, i) => {
      const ring = i < inner ? 0 : 1;
      const [k, of] = ring ? [i - inner, near.length - inner] : [i, inner];
      const t = (k / of) * Math.PI * 2 + ring * 0.2;
      const far = ring ? 1 : 0.62;
      return this.later(i * 60, () => this.stroll(o, x + Math.cos(t) * rx * far, y + Math.sin(t) * ry * far, speed)).then(() => { o.left = o.x > x; });
    })).then(() => undefined);
  }
  /** The way off for somebody who is going home. */
  protected wayOut(o: Actor, _i: number): [number, number] { return [o.x < this.cam + VIEW_W / 2 ? this.cam - 90 : this.cam + VIEW_W + 90, o.y]; }
  /** A great many people making the same noise. */
  private noise: { kind: string; next: number } | null = null;
  private hubbub(): void {
    const q = this.noise;
    if (!q || this.clock < q.next) return;
    q.next = this.clock + (q.kind === 'weep' ? 0.17 : 0.09);
    if (q.kind === 'weep') audio.sob(); else audio.babble(210 + Math.random() * 380);
  }
  protected sound_(name: string): void {
    const s: Record<string, () => void> = {
      knock: () => audio.knock(), slam: () => audio.slam(), stomp: () => audio.stomp(), creak: () => audio.creak(0.8), fling: () => audio.fling(0.7),
      bark: () => audio.bark(), cannon: () => audio.cannon(), gravity: () => audio.gravity('low'), bell: () => audio.dong(), tink: () => audio.tink(),
    };
    s[name]?.();
  }
  protected stroll(a: Actor, x: number, y: number, speed: number): Promise<void> {
    if (this.hurry) { a.x = x; a.y = y; return Promise.resolve(); }
    return new Promise((ok) => { a.to?.ok(); a.to = { x, y, speed, ok }; });
  }
  /** Everything goes dark except for the words, and whatever is being held up. */
  private dark!: Phaser.GameObjects.Rectangle;
  protected fade(light: boolean, ms: number): Promise<void> {
    const d = this.dark;
    if (this.hurry) { d.setAlpha(0); return Promise.resolve(); }
    this.tweens.add({ targets: d, alpha: light ? 0 : 1, duration: ms });
    return this.pause(ms);
  }
  protected quake(px: number, ms: number): void {
    if (save.settings.shake && !reducedMotion()) this.cameras.main.shake(ms, px / VIEW_W);
  }
  protected letterbox(on: boolean): void {
    if (on === this.bars.length > 0) return;
    if (on) this.bars = [[0, 48], [VIEW_H - 20, 20]].map(([y, h]) => this.add.rectangle(0, y, VIEW_W, h, num(C.ink)).setOrigin(0).setDepth(27));
    else { this.bars.forEach((b) => b.destroy()); this.bars = []; }
  }
  protected showEmote(a: Actor, e: Emote): void {
    if (this.hurry) return;
    a.emote?.img.destroy();
    const img = this.put(this.add.image(a.x, 0, `emote-${e}`).setOrigin(0.4, 1).setScale(2), 1e5);
    a.emote = { img, until: this.clock + 1.5 };
    if (e === 'note') audio.lute();
  }
  /** Holds something up in the middle for everybody to look at. */
  protected show(item: string): void {
    this.keepsake.forEach((o) => o.destroy());
    this.keepsake = [];
    if (item === 'none' || this.hurry) return;
    const [x, y] = [VIEW_W / 2, 262];
    const rays = this.add.graphics({ x, y }).setDepth(29);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      rays.fillStyle(num(C.gold0), 0.16).fillTriangle(0, 0, Math.cos(a - 0.14) * 100, Math.sin(a - 0.14) * 100, Math.cos(a + 0.14) * 100, Math.sin(a + 0.14) * 100);
    }
    const img = pic(this, x, y, `keep-${item}`, 100).setDepth(30);
    if (!reducedMotion()) {
      this.tweens.add({ targets: rays, rotation: Math.PI * 2, duration: 16000, repeat: -1 });
      this.tweens.add({ targets: img, y: y - 6, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    }
    audio.reveal(1);
    this.keepsake = [rays, img];
  }
  /** They go up one at a time, and each of them finds a window. */
  private release(n: number): void {
    const house = this.room.things.find((t) => t.k === 'lithouse');
    if (!house) return;
    const { w, h } = sizeOf('lithouse');
    const from = { x: this.lord.x, y: this.fy(this.lord.y) - 60 };
    for (let i = 0; i < n; i++) {
      const spark = this.put(glow(this, from.x, from.y, 44, 44, num(C.ghost1), 0.95), 1e5).setAlpha(0);
      const core = this.put(this.add.rectangle(from.x, from.y, 6, 6, num(C.ghost0)) as unknown as Phaser.GameObjects.Image, 1e5 + 1).setAlpha(0);
      const last = i === n - 1;
      // The last of them stops in the doorway.
      const to = last ? { x: house.x, y: 344 - 78 } : { x: house.x + ((((i * 7) % 11) / 10 - 0.5) * 0.74) * w * house.scale, y: 344 - (0.18 + ((i * 5) % 7) * 0.07) * h * house.scale };
      const delay = i * 260;
      for (const o of [spark, core]) {
        this.tweens.add({ targets: o, alpha: 1, duration: 200, delay });
        this.tweens.add({ targets: o, x: to.x, duration: 1500, delay, ease: 'Sine.InOut' });
        this.tweens.add({ targets: o, y: to.y, duration: 1500, delay, ease: 'Back.Out', onComplete: () => { o.setDepth(-8e3 + (o === core ? 1 : 0)); if (o === core) audio.tink(); } });
      }
    }
  }
  /** A feeling finds its way home. */
  protected feel(name: string): void {
    const color = FEELING[name] ?? C.cream0;
    if (name === 'GRIEF') {
      // This one does not arrive with a flash. It comes up slowly, and then it stays.
      const word = centred(this, VIEW_W / 2, 214, name, 7, color).setDepth(55).setAlpha(0);
      this.tweens.chain({ targets: word, tweens: [{ alpha: 1, duration: 1600 }, { alpha: 1, duration: 1400 }, { alpha: 0, duration: 1800 }], onComplete: () => word.destroy() });
      return;
    }
    audio.evolve();
    const word = centred(this, VIEW_W / 2, 214, name, 7, color).setDepth(55);
    this.tweens.add({ targets: word, alpha: 0, delay: 1300, duration: 500, onComplete: () => word.destroy() });
    if (reducedMotion()) return;
    word.setScale(0.2);
    this.tweens.add({ targets: word, scale: 1, duration: 320, ease: 'Back.Out' });
    const { red, green, blue } = Phaser.Display.Color.HexStringToColor(color);
    if (flashOn()) this.cameras.main.flash(320, red, green, blue);
    const { x, y } = this.onScreen(this.lord.x, this.fy(this.lord.y) - 40);
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2;
      const dot = this.add.rectangle(x + Math.cos(a) * 190, y + Math.sin(a) * 140, 8, 8, num(color)).setDepth(31);
      this.tweens.add({ targets: dot, x, y, scale: 0.4, duration: 520 + (i % 5) * 70, ease: 'Quad.In', onComplete: () => dot.destroy() });
    }
    this.lord.hops = 1;
  }

  // --- every frame --------------------------------------------------------------

  protected keycap(): Phaser.GameObjects.Container {
    const g = this.add.graphics();
    g.fillStyle(num(C.ink)).fillRect(-13, -27, 26, 27).fillStyle(num(C.cream2)).fillRect(-11, -25, 22, 23).fillStyle(num(C.cream0)).fillRect(-11, -25, 22, 19);
    const z = label(this, 0, -24, 'Z', 2, C.ink).setOrigin(0.5, 0);
    return this.add.container(0, 0, [g, z]).setDepth(26).setVisible(false);
  }

  override update(_t: number, ms: number): void {
    if (!this.room) return;
    const dt = Math.min(ms, 60) / 1000;
    this.clock += dt;
    this.box.update(dt);
    const was = { x: this.lord.x, y: this.lord.y };
    if (!this.busy && !this.leaving && !this.m.layer) this.steer(dt);
    this.coach?.update(this.busy ? 0 : Math.hypot(this.lord.x - was.x, (this.lord.y - was.y) * DEEP), this.busy || this.leaving);
    for (const a of this.actors.values()) this.animate(a, dt);
    this.stage.sort('depth');
    this.look();
    this.sky(dt);
    this.hubbub();
    this.prompt();
  }

  protected steer(dt: number): void {
    const l = this.lord;
    const k = this.keys;
    let dx = (k.r ? 1 : 0) - (k.l ? 1 : 0);
    let dy = (k.d ? 1 : 0) - (k.u ? 1 : 0);
    let speed = k.run ? RUN : WALK;
    const w = this.walkTo;
    if (w && !dx && !dy) {
      const [ex, ey] = [w.x - l.x, (w.y - l.y) * DEEP];
      const d = Math.hypot(ex, ey);
      if (d < 5) { this.walkTo = null; w.then?.(); return; }
      if (d > 330) speed = RUN;
      speed = Math.min(speed, d / dt);
      [dx, dy] = [ex / d, ey / d];
    }
    if (dx || dy) {
      const n = Math.hypot(dx, dy);
      const from = { x: l.x, y: l.y };
      l.x += (dx / n) * speed * dt;
      l.y += ((dy / n) * speed * dt) / DEEP;
      this.confine(l, from);
      if (Math.abs(dx) > 0.1) l.left = dx < 0;
      this.edges(l);
      if (l.x !== from.x || l.y !== from.y) this.moved.add(l.id);
      const last = this.trail[this.trail.length - 1];
      if (!last || Math.hypot(l.x - last.x, (l.y - last.y) * 1.5) >= TRAIL) this.trail.push({ x: l.x, y: l.y });
      if (this.trail.length > 400) this.trail.splice(0, 200);
    }
    this.party.forEach((a, i) => {
      const p = this.behind(i);
      const [ex, ey] = [p.x - a.x, p.y - a.y];
      const d = Math.hypot(ex, ey * 1.5);
      if (d < 2) return;
      const step = Math.min(d, Math.max(speed * 1.05, d * 4) * dt);
      a.x += (ex / d) * step;
      a.y += (ey / d) * step;
      if (Math.abs(ex) > 1) a.left = ex < 0;
      this.moved.add(a.id);
    });
  }
  protected moved = new Set<string>();
  /** Keeps somebody on ground they may walk on. */
  protected confine(l: Actor, _from: { x: number; y: number }): void { l.y = Phaser.Math.Clamp(l.y, 0, 100); }
  /** What happens at the ends of the room. */
  protected edges(l: Actor): void {
    const { room } = this;
    if (l.x < 40) l.x = 40;
    const end = room.width - 40;
    if (this.data_.scene === 'gate' && l.x > end) return this.leave('run');
    if (this.data_.scene === 'home' && l.x > end - 80) return this.leave('prologue');
    l.x = Math.min(l.x, end);
  }
  /** Development only: strides on without stopping to look at anything. */
  march(): void {
    if (this.staged && this.busy && !this.hurry) return this.hurryUp();
    if (this.box.asking) return this.box.choose(Math.floor(Math.random() * 2));
    if (this.busy) { this.box.press(); return; }
    if (!this.leaving && !this.walkTo) this.walkTo = { x: this.room.width + 60, y: Math.random() * 100, then: null };
  }

  protected animate(a: Actor, dt: number): void {
    let going = this.moved.delete(a.id);
    if (a.to) {
      const [ex, ey] = [a.to.x - a.x, (a.to.y - a.y) * 1.54];
      const d = Math.hypot(ex, ey);
      const step = a.to.speed * dt;
      if (d <= step) { a.x = a.to.x; a.y = a.to.y; const { ok } = a.to; a.to = null; ok(); } else {
        a.x += (ex / d) * step;
        a.y += ((ey / d) * step) / 1.54;
        if (Math.abs(ex) > 2) a.left = ex < 0;
        going = true;
      }
    }
    const kind = a.key.replace(/3$/, '');
    const monster = kind in MONSTERS;
    const calm = reducedMotion();
    a.beat += dt;
    if (going) a.stride += dt * (monster ? 8 : 9); else a.stride = 0;
    let lift = 0;
    if (FLOATS.has(kind as MonsterKind)) lift = 10 + (calm ? 0 : Math.sin(a.beat * 3.2) * 4);
    else if (monster && going && !calm) lift = Math.abs(Math.sin(a.stride)) * 8;
    if (a.hops > 0) {
      a.hop += dt * 3.4;
      if (a.hop >= 1) { a.hop = 0; a.hops--; }
      if (!calm) lift += Math.sin(a.hop * Math.PI) * 20;
    }
    if (a.key) {
      const chat = !GROUNDED.has(a.pose) && a.talking && this.box.busy && a.beat % 0.24 < 0.13;
      const blink = !a.pose && !a.talking && a.beat % 4.2 < 0.12;
      const cast = CAST[a.id as Speaker];
      const seated = a.pose === 'sit' && a.talking && this.box.busy && a.beat % 0.24 < 0.13 && this.textures.exists(`${a.key}-said`);
      const pair = going && this.textures.exists(`${a.key}-run`) ? 'run' : !chat && a.pose && this.textures.exists(`${a.key}-${a.pose}2`) ? a.pose : '';
      const base = pair ? `${a.key}-${pair}${(going ? a.stride * 0.8 : a.beat * 4.4) % 1 < 0.5 ? '' : '2'}` : a.pose === 'chatter' ? this.frame(a.key, (a.beat * 0.31) % 1 < 0.42 && a.beat % 0.26 < 0.14 ? 'talk' : 'idle')
        : seated ? `${a.key}-said` : this.frame(a.key, chat ? (a.pose && a.pose !== 'sulk' && !monster ? a.pose : cast?.talk ?? 'talk') : a.pose || (blink ? 'blink' : 'idle'));
      a.img.setTexture(going && !monster && !pair && a.key !== 'goose' ? stepTexture(this, base, Math.floor(a.stride) % 2 ? 1 : 0) : base);
      if (chat && !calm) lift += 2;
      a.img.setFlipX(RIGHTWARD.has(kind) ? a.left : !a.left);
    }
    const y = this.fy(a.y);
    const flat = LYING.test(a.key);
    a.img.setPosition(Math.round(a.x), Math.round(y - lift)).setDepth(flat ? y - 9.2e3 : y);
    // Nobody halfway up a rope has a shadow under them.
    a.shadow.setVisible(!flat && (a.y > -20 || !this.staged)).setPosition(Math.round(a.x), y - 1).setScale(Math.max(0.5, 1 - lift / 70) * (a.img.width / 30), 1);
    if (a.emote) {
      a.emote.img.setPosition(a.x + 10, y - lift - a.img.displayHeight - 2);
      if (this.clock > a.emote.until) { a.emote.img.destroy(); a.emote = null; }
    }
  }
  protected prompt(): void {
    this.near = null;
    if (!this.busy && !this.leaving) {
      const l = this.lord;
      const inside = this.targets().filter((t) => Math.abs(t.x - l.x) < t.reach && Math.abs(t.y - l.y) < (t.rank === 1 ? 46 : 60) && t.rank > 0);
      inside.sort((a, b) => b.rank - a.rank || Math.abs(a.x - l.x) - Math.abs(b.x - l.x));
      this.near = inside[0] ?? this.targets().filter((t) => !t.rank && Math.abs(t.x - l.x) < t.reach).sort((a, b) => Math.abs(a.x - l.x) - Math.abs(b.x - l.x))[0] ?? null;
    }
    const t = this.near;
    this.hint.setVisible(!!t);
    if (t) {
      const over = Math.abs(t.x - this.lord.x) < 44 ? this.fy(this.lord.y) - this.lord.img.displayHeight : Infinity;
      const q = this.onScreen(t.x, Math.min(t.top, over));
      this.hint.setPosition(Math.round(q.x), Math.max(78, Math.round(q.y - 6 + (reducedMotion() ? 0 : Math.sin(this.clock * 5) * 3))));
    }
  }
  protected motes: { x: number; y: number; s: number }[] = [];
  /** Rain, snow, leaves and sea air. */
  protected sky(dt: number): void {
    const g = this.weather.clear();
    const { indoors, region } = this.room;
    if (indoors || reducedMotion()) return;
    const n = this.rain ? 170 : region === 1 ? 90 : region === 0 ? 14 : region === 3 ? 18 : 0;
    while (this.motes.length < n) this.motes.push({ x: Math.random() * VIEW_W, y: Math.random() * VIEW_H, s: 0.5 + Math.random() });
    this.motes.length = Math.min(this.motes.length, n);
    for (const m of this.motes) {
      if (this.rain) { m.x -= 120 * dt * m.s; m.y += 760 * dt * m.s; } else { m.x += (region === 1 ? -26 : -44) * dt * m.s + Math.sin(this.clock * 1.6 + m.s * 40) * 0.5; m.y += (region === 1 ? 52 : region === 3 ? -14 : 30) * dt * m.s; }
      if (m.y > VIEW_H) { m.y = -10; m.x = Math.random() * (VIEW_W + 200); }
      if (m.y < -20) m.y = VIEW_H;
      if (m.x < -10) m.x = VIEW_W + 10;
      if (this.rain) g.fillStyle(num(C.frost2), 0.55).fillRect(m.x, m.y, 2, 12);
      else if (region === 1) g.fillStyle(0xffffff, 0.8).fillRect(Math.round(m.x), Math.round(m.y), m.s > 1 ? 3 : 2, m.s > 1 ? 3 : 2);
      else if (region === 0) g.fillStyle(num(m.s > 1 ? C.imp0 : C.coral), 0.9).fillRect(Math.round(m.x), Math.round(m.y), 5, 3);
      else g.fillStyle(num(C.butter), 0.4 + Math.sin(this.clock * 3 + m.s * 30) * 0.35).fillRect(Math.round(m.x), Math.round(m.y), 3, 3);
    }
  }
}
