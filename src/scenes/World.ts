import Phaser from 'phaser';
import type { Emote } from '../art/emotes';
import { C, num } from '../art/palette';
import { audio } from '../audio/audio';
import type { SongName } from '../audio/song';
import { GRASS, VIEW_H, VIEW_W } from '../config';
import { fight, preview, route, startRun, visit } from '../run/flow';
import { openEvent } from '../run/events';
import { checkAchievements } from '../run/progress';
import { choices, enterNode, hasRun, hash, here, leaveNode, run, type RunState } from '../run/state';
import type { NodeKind } from '../run/types';
import { panels } from '../levels/interior';
import { proper } from '../run/wrap';
import { FOES, MONSTERS, REGIONS, type MonsterKind } from '../sim/defs';
import type { Blueprint } from '../sim/blueprint';
import { persist, save } from '../store';
import { CAMPSITE, ELITES, GUARDS, HALL, PARTY_TALK, PEDDLER, REMATCH, STRANGER, TREASURE } from '../story/folk';
import { parse, type Step } from '../story/parse';
import { CAST, PARTY, SCENES, type SceneId, type Speaker, type StoryScene } from '../story/script';
import { feelings, ruinScene } from '../story/when';
import { BAND, floorY, roomFor, setRoom, sizeOf, type Room, type Thing } from '../world/rooms';
import { DUSK, flashOn, reducedMotion } from './fx';
import { TalkBox, type Voice } from './talk';
import { backwallTexture, BLEED, blockTexture, ensureFloor, ensureRegion, ensureScenery, ensureWall, INSET, LAYERS, MATERIAL_LIST, stepTexture } from './textures';
import { box, button, centred, enter, go, label, modal, pic, RARITY_COLOR, tile, toastAchievements, TopBar, unitTip, type Button, type Menu } from './ui';
import { unitIcon } from '../run/rewards';

export interface WorldData { /** A story scene to play first. */ scene?: SceneId; /** Replay from the codex, then go back there. */ codex?: boolean }

const WALK = 235;
const RUN = 400;
/** Steps of the leader's trail between one follower and the next. */
const GAP = 8;
const TRAIL = 6;
const FEELING: Record<string, string> = { ANGER: C.imp1, FEAR: C.ghost2, JOY: C.gold1, GRIEF: C.blue1, LOVE: C.pink };
const ROAD: Record<NodeKind, string> = { battle: 'Fortress', elite: 'Elite fortress', boss: 'The landlord', shop: 'Black market', event: 'Something odd', rest: 'Campfire', treasure: 'Lost luggage' };
const ROAD_NOTE: Record<NodeKind, string> = { battle: 'Win a reward', elite: 'Hard. Pays a relic', boss: 'Be ready', shop: 'Spend your gold', event: 'Could be anything', rest: 'Heal or train', treasure: 'A free relic' };
const RIGHTWARD = new Set(['lord', 'peddler', ...Object.keys(MONSTERS)]);
const FLOATS = new Set(['ghost', 'bat']);

interface Actor {
  id: string; key: string; name: string; pitch: number;
  img: Phaser.GameObjects.Image; shadow: Phaser.GameObjects.Ellipse;
  x: number; y: number; left: boolean; pose: string; talking: boolean;
  to: { x: number; y: number; speed: number; ok: () => void } | null;
  stride: number; hop: number; hops: number; emote: { img: Phaser.GameObjects.Image; until: number } | null;
  talk?: string; beat: number;
}
interface Target { x: number; y: number; reach: number; rank: number; top: number; act: () => void }

/** The road itself: walk it, look at it, talk to whoever is on it. Story scenes play out here too. */
export class World extends Phaser.Scene {
  private room!: Room;
  private stage!: Phaser.GameObjects.Container;
  private under!: Phaser.GameObjects.Container;
  private layers: { img: Phaser.GameObjects.Image; rate: number; x: number }[] = [];
  private actors = new Map<string, Actor>();
  private props = new Map<string, Phaser.GameObjects.Sprite>();
  private trail: { x: number; y: number }[] = [];
  private party: Actor[] = [];
  private cam = 0;
  private camTo: { x: number; left: number; from: number; time: number } | null = null;
  private clock = 0;
  private m!: Menu;
  private box!: TalkBox;
  private data_!: WorldData;
  private r: RunState | null = null;
  /** A scene or a chat is going on; the player is watching. */
  private busy = false;
  private hurry = false;
  private leaving = false;
  private walkTo: { x: number; y: number; then: (() => void) | null } | null = null;
  private held = false;
  private hint!: Phaser.GameObjects.Container;
  private near: Target | null = null;
  private keys: Record<string, boolean> = {};
  private bars: Phaser.GameObjects.Rectangle[] = [];
  private skip: Button | null = null;
  private ui: { destroy: () => void }[] = [];
  private keepsake: Phaser.GameObjects.GameObject[] = [];
  private weather!: Phaser.GameObjects.Graphics;
  private rain = false;
  private fallen: SceneId | null = null;
  private setup: { blueprint: Blueprint } | null = null;
  private chatted = new Map<string, number>();
  private pausedAt = 0;

  constructor() {
    super('world');
  }

  create(data: WorldData): void {
    this.data_ = data;
    this.visitNo++;
    this.waiting = [];
    this.motes = [];
    this.roads = [];
    this.moved.clear();
    this.r = hasRun() && !data.codex ? run() : null;
    const scene = data.scene ? SCENES[data.scene] : null;
    const { r } = this;
    // Scenes on the road happen exactly where you are standing; the rest have a stage of their own.
    const onRoad = !!r && (!scene || ['arrive', 'boss', 'ruin'].includes(scene.set));
    this.setup = onRoad && here(r) && ['battle', 'elite', 'boss'].includes(here(r)!.kind) && r.region < 4 ? preview(r) : null;
    const foes = this.setup?.blueprint.foes.map((f) => f.kind) ?? [];
    this.room = onRoad ? roomFor(r, feelings(save.story), foes) : setRoom(scene!.set, scene!.region);
    this.actors.clear();
    this.props.clear();
    this.party = [];
    this.layers = [];
    this.ui = [];
    this.keepsake = [];
    this.bars = [];
    this.busy = this.hurry = this.leaving = this.held = this.rain = false;
    this.walkTo = this.camTo = this.near = this.skip = null;
    this.keys = {};
    this.clock = 0;
    this.chatted.clear();
    this.fallen = onRoad && !scene ? ruinScene(r, save.story) : null;

    this.build();
    this.m = enter(this, scene?.song as SongName ?? this.room.song);
    this.m.keys = false;
    this.box = new TalkBox(this.m);
    this.weather = this.add.graphics().setDepth(28);
    this.hint = this.keycap();
    this.listen();
    this.muster();
    this.look(true);
    this.m.onBack = () => { if (this.busy) { if (this.data_.scene) this.hurryUp(); else this.box.press(); } else if (!this.leaving) this.leave('title'); };
    if (r) toastAchievements(this, checkAchievements(r), false);
    if (scene) void this.play(data.scene!, scene);
    else this.free(true);
  }

  // --- scenery --------------------------------------------------------------

  private build(): void {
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
    for (const t of room.things) this.place(t);
    const { goal } = room;
    if (!goal) return;
    const fort = goal.kind === 'battle' || goal.kind === 'elite' || goal.kind === 'boss';
    if (fort && !goal.done && this.setup) this.fortress(this.setup.blueprint, goal.x);
    if (fort && goal.done) this.smoke(goal.x);
    if (goal.kind === 'rest') this.fire(goal.x);
    if (goal.kind === 'treasure' && !goal.done) this.put(this.add.sprite(goal.x, floorY(30), 'keep-chest').setOrigin(0.5, 1).setScale(2), floorY(30));
    if (goal.kind === 'event') {
      const e = goal.done ? null : openEvent(this.r!);
      if (e) { const key = e.art.replace(/-idle$/, ''); this.join({ id: 'goal', key: key === 'lord' || e.art === key ? '' : key, name: proper(e.title), pitch: 240, x: goal.x, y: 26, left: true, art: e.art }); }
    }
    if (goal.kind === 'shop') this.join({ id: 'goal', key: 'peddler', name: 'Moss Tuppence', pitch: 200, x: goal.x - 90, y: 24, left: true });
  }
  private put<T extends Phaser.GameObjects.Image | Phaser.GameObjects.Container | Phaser.GameObjects.Ellipse>(o: T, depth: number): T {
    this.stage.add(o.setDepth(depth));
    return o;
  }
  private place(t: Thing): Phaser.GameObjects.Sprite {
    const { key, moves } = ensureScenery(this, t.k);
    const y = t.behind ? 344 : floorY(t.y);
    const img = this.add.sprite(t.x, y + 2, key).setOrigin(0.5, 1).setScale(t.scale).setFlipX(!!t.flip).setTint(DUSK.near);
    if (moves && !reducedMotion()) img.play({ key: `w-${t.k}`, startFrame: Math.floor(Math.random() * 2) });
    if (t.behind) this.under.add(img);
    else this.put(img, y - (t.y < 0 ? 40 : 0));
    return img;
  }
  /** The place you have come to knock down, drawn small on the hill behind the gate. */
  private fortress(b: Blueprint, x: number): void {
    const c = this.add.container(0, 0);
    const s = 0.62;
    const left = x - (b.width * s) / 2;
    const base = 346;
    for (const q of panels(b.pieces.map((p, id) => ({ ...p, id })))) c.add(this.add.image(left + (q.x + q.w / 2) * s, base - (q.y + q.h / 2) * s, backwallTexture(this, q.mat, q.w, q.h, q.beam % 5)).setScale(s));
    for (const [i, p] of b.pieces.entries()) {
      if (!MATERIAL_LIST.includes(p.mat)) continue;
      const key = blockTexture(this, p.mat, p.w, p.h, 0, i % 3, this.room.region, p.shape as never, p.look);
      c.add(this.add.image(left + (p.x + p.w / 2) * s, base - (p.y + p.h / 2) * s, key).setScale(s));
    }
    for (const f of b.foes) c.add(this.add.image(left + f.x * s, base - f.y * s, `${f.kind}-idle`).setOrigin(0.5, 1).setScale(1));
    this.put(c, 300);
  }
  private smoke(x: number): void {
    if (reducedMotion()) return;
    this.time.addEvent({ delay: 420, loop: true, callback: () => {
      const p = this.add.sprite(x - 150 + Math.random() * 320, 330 - Math.random() * 20, 'puff-0').setScale(2).setAlpha(0.6);
      this.put(p, 300);
      p.play('puff');
      this.tweens.add({ targets: p, y: p.y - 70, alpha: 0, duration: 1100, onComplete: () => p.destroy() });
    } });
  }
  private fire(x: number): void {
    const glow = this.put(this.add.ellipse(x, floorY(40), 380, 110, num(C.gold1), 0.1), 351);
    this.put(this.add.sprite(x, floorY(42), 'fire-0').setOrigin(0.5, 1).setScale(3).play('fire'), floorY(42));
    if (!reducedMotion()) this.tweens.add({ targets: glow, scaleX: 1.08, scaleY: 1.12, alpha: 0.7, duration: 340, yoyo: true, repeat: -1 });
  }

  // --- people ---------------------------------------------------------------

  private join(o: { id: string; key: string; name: string; pitch: number; x: number; y: number; left: boolean; art?: string; talk?: string }): Actor {
    this.actors.get(o.id)?.img.destroy();
    this.actors.get(o.id)?.shadow.destroy();
    const tex = o.art && this.textures.exists(o.art) ? o.art : this.frame(o.key, 'idle');
    const shadow = this.put(this.add.ellipse(o.x, floorY(o.y), 46, 12, num(C.ink), 0.35), 350);
    const img = this.put(this.add.image(o.x, floorY(o.y), tex).setOrigin(0.5, 1), floorY(o.y));
    img.setScale(2);
    const a: Actor = { id: o.id, key: o.key, name: o.name, pitch: o.pitch, img, shadow, x: o.x, y: o.y, left: o.left, pose: '', talking: false, to: null, stride: Math.random() * 3, hop: 0, hops: 0, emote: null, talk: o.talk, beat: Math.random() * 4 };
    this.actors.set(o.id, a);
    return a;
  }
  /** The texture for somebody in some pose, or the nearest thing there is. */
  private frame(key: string, pose: string): string {
    for (const k of [`${key}-${pose}`, `${key}-idle`, key]) if (this.textures.exists(k)) return k;
    return 'coin-0';
  }
  private cast(who: Speaker, x: number, y: number, left: boolean): Actor {
    const c = CAST[who];
    return this.join({ id: who, key: this.form(c.key), name: c.name, pitch: c.pitch, x, y, left });
  }
  /** Monsters who have grown up look it. */
  private form(key: string): string {
    return this.r?.roster.some((u) => u.kind === key && u.level === 3) ? `${key}3` : key;
  }
  /** Lines the friends up behind Lord Gloam. */
  private muster(): void {
    const { room, r } = this;
    const at = this.data_.scene ? room.anchor : room.start;
    const own = room.people.filter((p) => (PARTY as readonly string[]).includes(p.id));
    const lord = this.cast('gloam', at, 50, false);
    for (const p of room.people) {
      if (own.includes(p)) { this.cast(p.id as Speaker, p.x, p.y, true).talk = p.text; continue; }
      this.join({ ...p, talk: p.text });
    }
    // He bathes alone.
    if (!own.length && this.data_.scene !== 'prologue') {
      for (const who of PARTY) this.party.push(this.cast(who, at, 50, false));
      const extra = [...new Set(r?.roster.map((u) => u.kind) ?? [])].filter((k) => !PARTY.some((p) => CAST[p].key === k)).slice(0, 3);
      for (const k of extra) this.party.push(this.join({ id: `more-${k}`, key: this.form(k), name: proper(MONSTERS[k].name), pitch: 380, x: at, y: 50, left: false }));
    }
    this.gather(lord.x, lord.y);
  }
  /** Restarts the trail, so everybody stands in line behind the leader. */
  private gather(x: number, y: number): void {
    const n = (this.party.length + 2) * GAP;
    this.trail = Array.from({ length: n }, (_, i) => ({ x: x - (n - i) * TRAIL, y: y + Math.sin((n - i) / 5) * 16 }));
    this.trail.push({ x, y });
    this.party.forEach((a, i) => { const p = this.behind(i); a.x = p.x; a.y = p.y; a.left = false; });
  }
  private behind(i: number): { x: number; y: number } {
    return this.trail[Math.max(0, this.trail.length - 1 - (i + 1) * GAP)];
  }
  private get lord(): Actor { return this.actors.get('gloam')!; }

  // --- controls ---------------------------------------------------------------

  private listen(): void {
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
  private action(): void {
    if (this.busy) this.box.press();
    else if (this.near && !this.leaving && this.m.ready) this.near.act();
  }
  /** Walks to wherever was pressed, and says hello if somebody was there. */
  private aim(p: Phaser.Input.Pointer, fresh: boolean): void {
    if (this.busy || this.leaving) return;
    const x = p.x + this.cam;
    const y = Phaser.Math.Clamp(((p.y - BAND.top) / (BAND.bottom - BAND.top)) * 100, 0, 100);
    const hit = fresh ? this.targets().filter((t) => Math.abs(t.x - x) < Math.max(34, t.reach - 26) && p.y > t.top - 10 && p.y < floorY(t.y) + 14).sort((a, b) => b.rank - a.rank)[0] : undefined;
    this.walkTo = hit ? { x: hit.x + (hit.x > this.lord.x ? -1 : 1) * Math.min(62, hit.reach - 10), y: Math.max(8, hit.y), then: hit.act } : { x, y, then: null };
    if (hit && Math.hypot(this.lord.x - hit.x, (this.lord.y - hit.y) * 1.5) < hit.reach) { this.walkTo = null; hit.act(); }
  }

  /** Everything within talking distance of somebody standing here. */
  private targets(): Target[] {
    const out: Target[] = [];
    const { goal } = this.room;
    for (const a of this.actors.values()) {
      if (a.id === 'gloam' || a.id === 'goal') continue;
      const mate = this.party.includes(a);
      if (!mate && !a.talk) continue;
      out.push({ x: a.x, y: a.y, reach: mate ? 40 : 84, rank: mate ? 0 : 3, top: floorY(a.y) - a.img.displayHeight, act: () => void (mate ? this.chat(a) : this.converse(a)) });
    }
    if (goal && !goal.done) out.push({ x: goal.kind === 'shop' ? goal.x - 90 : goal.x, y: 26, reach: 96, rank: 4, top: 250, act: () => void this.arriveAt() });
    for (const t of this.room.things) if (t.look) {
      const s = sizeOf(t.k);
      out.push({ x: t.x, y: 2, reach: s.w * t.scale * 0.5 + 22, rank: 1, top: floorY(t.y) - s.h * t.scale, act: () => void this.inspect(t) });
    }
    return out;
  }
  private look(now = false): void {
    const l = this.lord;
    const max = Math.max(0, this.room.width - VIEW_W);
    if (this.camTo) {
      const c = this.camTo;
      c.left -= this.game.loop.delta;
      const t = 1 - Math.max(0, c.left) / c.time;
      this.cam = c.from + (c.x - c.from) * (t * t * (3 - 2 * t));
    } else {
      const want = Phaser.Math.Clamp((this.busy && this.data_.scene ? this.room.anchor : l.x + (l.left ? -40 : 60)) - VIEW_W / 2, 0, max);
      this.cam = now ? want : this.cam + (want - this.cam) * Math.min(1, this.game.loop.delta / 190);
    }
    this.cam = Phaser.Math.Clamp(this.cam, 0, max);
    const c = Math.round(this.cam);
    this.stage.x = this.under.x = -c;
    for (const { img, rate, x } of this.layers) img.x = Math.round(x - c * rate);
  }

  // --- the player in charge ---------------------------------------------------

  /** Hands the controls over. */
  private free(entering = false): void {
    this.busy = false;
    this.hurry = false;
    this.cameras.main.setAlpha(1);
    this.box.hide();
    this.letterbox(false);
    this.pausedAt = this.clock;
    const { r, room } = this;
    if (r) this.furniture(r);
    if (room.roads && r) this.signs(r);
    if (entering && r) {
      const where = here(r);
      if (!room.goal || !room.goal.done) {
        const t = centred(this, VIEW_W / 2, 74, where ? ROAD[where.kind] : proper(REGIONS[r.region].name), where ? 3 : 4, C.gold1).setAlpha(0);
        this.tweens.add({ targets: t, alpha: 1, duration: 350, yoyo: true, hold: 1500, onComplete: () => t.destroy() });
        // Everybody walks in from the left.
        const x = this.lord.x;
        this.gather(-30, 50);
        this.lord.x = -30;
        this.walkTo = { x, y: 50, then: null };
      }
    }
    if (this.fallen) this.glint();
  }
  private furniture(r: RunState): void {
    if (this.ui.length) return;
    const top = new TopBar(this.m, `${proper(REGIONS[r.region].name)}${r.loop ? ` (lease ${r.loop + 1})` : ''}  ${r.path.length}/8`);
    void top;
    this.ui.push(button(this.m, 10, 496, 120, 38, { label: 'TEAM', icon: unitIcon(r.roster[0]), iconSize: 24, tone: 'quiet', onPress: () => this.team() }));
  }
  /** The monsters you can throw, and what each of them does. */
  private team(): void {
    const { r, m } = this;
    if (!r || this.busy || m.layer) return;
    audio.click();
    modal(m, 640, 210, 'YOUR MONSTERS', (_x, y, close, keep) => {
      const left = VIEW_W / 2 - (r.roster.length * 70 - 6) / 2;
      r.roster.forEach((u, i) => { const tip = () => unitTip(this, left + i * 70 + 32, y + 78, u); keep(tile(m, left + i * 70, y + 64, 64, { icon: unitIcon(u), level: u.level, edge: RARITY_COLOR[MONSTERS[u.kind].rarity], onPress: tip, onFocus: tip })); });
      const b = keep(button(m, VIEW_W / 2 - 100, y + 150, 200, 42, { label: 'WALK ON', onPress: close }));
      m.setFocus(b.item);
    });
  }
  /** One signpost for each way on, at the right hand edge. */
  private signs(r: RunState): void {
    if (this.props.has('road0')) return;
    const open = choices(r);
    const locked = r.phase === 'node' && ['battle', 'elite', 'boss'].includes(this.room.goal?.kind ?? '');
    if (locked) return;
    const next = r.phase === 'node' ? here(r)!.next : open;
    this.roads = next.map((id, i) => ({ id, y: next.length === 1 ? 46 : next.length === 2 ? [16, 82][i] : [8, 48, 92][i] ?? 50 }));
    for (const [i, road] of this.roads.entries()) {
      const kind = r.map[road.id].kind;
      const x = this.room.width - 118;
      const { key } = ensureScenery(this, 'sign');
      const sign = this.put(this.add.sprite(x, floorY(road.y) + 2, key).setOrigin(0.5, 1).setScale(2), floorY(road.y));
      this.props.set(`road${i}`, sign);
      const icon = pic(this, x - 4, floorY(road.y) - 66, `node-${kind}`, 40);
      this.put(icon, floorY(road.y) + 1);
      const board = this.add.graphics();
      const t = label(this, 0, 0, `${ROAD[kind]}\n${ROAD_NOTE[kind]}`, 2, C.gold0);
      const w = t.width + 24;
      box(board, 0, 0, w, 58, { edge: C.gold1 });
      t.setPosition(12, 9);
      const card = this.put(this.add.container(Math.min(x - w / 2, this.room.width - w - 8), floorY(road.y) - 156, [board, t]).setVisible(false), 950);
      road.show = (on) => { card.setVisible(on); icon.setScale(on ? (40 / Math.max(icon.width, icon.height)) * 1.25 : 40 / Math.max(icon.width, icon.height)); };
    }
  }
  private roads: { id: number; y: number; show?: (on: boolean) => void }[] = [];

  private glint(): void {
    const g = this.room.goal!;
    const s = this.put(this.add.sprite(g.x + 210, floorY(56), 'star').setOrigin(0.5, 1).setScale(2), floorY(56));
    this.props.set('glint', s);
    if (!reducedMotion()) this.tweens.add({ targets: s, scale: 2.6, alpha: 0.6, duration: 380, yoyo: true, repeat: -1 });
  }

  /** You have reached the thing this place is about. */
  private async arriveAt(): Promise<void> {
    const { goal } = this.room;
    const { r } = this;
    if (!goal || goal.done || !r || this.busy || this.leaving) return;
    const seed = hash(r.seed, 'talk', r.loop, r.region, r.path.length);
    const say = (list: readonly string[]) => this.act(parse(list[seed % list.length]), 'goal');
    if (goal.kind === 'battle' || goal.kind === 'elite' || goal.kind === 'boss') {
      if (!this.actors.get('goal')) this.guard();
      await say(goal.kind === 'boss' ? [REMATCH[r.region]] : goal.kind === 'elite' ? ELITES : GUARDS[r.region]);
      return this.battle();
    }
    if (r.mode !== 'daily' && !(goal.kind === 'shop' && r.shop) && !(goal.kind === 'event' && Math.random() < 0.5)) {
      await say(goal.kind === 'shop' ? PEDDLER : goal.kind === 'rest' ? CAMPSITE : goal.kind === 'treasure' ? TREASURE : STRANGER);
    }
    this.leaving = true;
    visit(this);
  }
  /** Somebody comes out to see what you want. */
  private guard(): Actor {
    const { goal } = this.room;
    const r = this.r!;
    const kinds = this.setup!.blueprint.foes.map((f) => f.kind);
    const key = goal!.kind === 'boss' ? REGIONS[r.region].boss : kinds.find((k) => !FOES[k].boss && k !== 'goose') ?? kinds[0];
    const a = this.join({ id: 'goal', key, name: goal!.kind === 'boss' ? CAST[(['reginald', 'appraiser', 'escrow', 'aldous'] as const)[r.region]].name : `A ${FOES[key].name.toLowerCase()} on guard`.replace('A a', 'An a').replace('A e', 'An e'), pitch: 200 + (hash(r.seed, r.path.length) % 220), x: goal!.x - 80, y: 44, left: true });
    this.showEmote(a, 'alarm');
    audio.hero('gasp', a.pitch);
    return a;
  }
  private battle(): void {
    if (this.leaving) return;
    this.leaving = true;
    audio.fling(0.9);
    audio.boss();
    this.quake(9, 420);
    if (flashOn()) this.cameras.main.flash(260, 255, 240, 200);
    // The best part: everybody runs for the catapult.
    for (const a of this.party) a.hops = 3;
    if (!reducedMotion()) this.cameras.main.zoomTo(1.35, 480, 'Quad.easeIn');
    this.time.delayedCall(reducedMotion() ? 200 : 480, () => fight(this));
  }
  private async converse(a: Actor): Promise<void> {
    if (this.busy || this.leaving) return;
    a.left = a.x > this.lord.x;
    await this.act(parse(a.talk!), a.id);
    this.free();
  }
  /** A word with one of your own. */
  private async chat(a: Actor): Promise<void> {
    if (this.busy || this.leaving) return;
    const key = a.id as keyof typeof PARTY_TALK;
    const n = feelings(save.story);
    const list = PARTY_TALK[key]?.filter((t) => t.needs <= n && n <= t.until) ?? [];
    // Whatever has most recently become possible to say goes first.
    list.sort((p, q) => q.needs - p.needs);
    const i = this.chatted.get(a.id) ?? (this.r ? hash(this.r.seed, a.id, this.r.path.length) % Math.max(1, list.length) : 0);
    this.chatted.set(a.id, i + 1);
    if (list.length) await this.act(parse(list[i % list.length].text), a.id);
    else await this.act(parse('> It looks up at you, and seems quite happy about everything.\n@hop them 1'), a.id);
    this.free();
  }
  private async inspect(t: Thing): Promise<void> {
    if (this.busy || this.leaving) return;
    if (t.k === 'door' && this.data_.scene === 'home') return this.leave('prologue');
    this.lord.left = t.x < this.lord.x;
    await this.act(parse(t.look!), 'gloam');
    this.free();
  }

  /** Off to the next place. */
  private leave(where: 'title' | 'prologue' | 'gate' | 'run' | number): void {
    if (this.leaving) return;
    this.leaving = true;
    if (where === 'title') return go(this, 'title');
    if (where === 'prologue' || where === 'gate') return go(this, 'world', { scene: where } satisfies WorldData);
    if (where === 'run') { save.introSeen = true; persist(); return startRun(this); }
    const r = this.r!;
    // Walking straight past a shop or a stranger is allowed.
    if (r.phase === 'node') leaveNode(r);
    if (!enterNode(r, where)) { this.leaving = false; return; }
    audio.click();
    route(this);
  }

  // --- scenes -----------------------------------------------------------------

  private async play(id: SceneId, scene: StoryScene): Promise<void> {
    this.busy = true;
    this.letterbox(true);
    this.skip = button(this.m, 846, 4, 106, 40, { label: 'SKIP', tone: 'quiet', onPress: () => this.hurryUp() });
    if (id === 'gate') this.rain = true;
    if (scene.steps[0]?.do === 'act' && scene.steps.some((s) => s.do === 'act' && s.verb === 'fade' && s.args[0] === 'in')) this.cameras.main.setAlpha(0);
    const { visitNo } = this;
    await this.perform(scene.steps, 'gloam');
    if (visitNo !== this.visitNo) return;
    this.skip?.destroy();
    this.skip = null;
    if (!save.story.includes(id)) save.story.push(id);
    persist();
    this.leaving = false;
    if (this.data_.codex) { this.leaving = true; return go(this, 'codex', { tab: 4 }); }
    if (id === 'home') this.actors.get('grudge')!.talk = HALL.grudge;
    if (id === 'home' || id === 'gate') { this.regroup(); return this.free(); }
    if (id === 'prologue') return this.leave('gate');
    if (id.startsWith('before') && this.r) return this.battle();
    // An arrival simply turns into being there.
    if (id.startsWith('region') && this.r) { this.regroup(); return this.free(); }
    this.leaving = true;
    route(this);
  }
  /** After a scene everybody falls in behind Lord Gloam, wherever it left them. */
  private regroup(): void {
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
  private async act(steps: Step[], them: string): Promise<void> {
    this.busy = true;
    this.walkTo = null;
    await this.perform(steps, them);
    this.box.hide();
    for (const a of this.actors.values()) a.pose = '';
    this.show('none');
  }
  /** Everything that is left happens at once. */
  private hurryUp(): void {
    if (this.hurry || this.leaving) return;
    this.hurry = true;
    this.box.cut();
    for (const a of this.actors.values()) if (a.to) { a.x = a.to.x; a.y = a.to.y; const { ok } = a.to; a.to = null; ok(); }
    this.waiting.splice(0).forEach((ok) => ok());
  }
  /** Counts visits, so a scene left behind can never act on the next one. */
  private visitNo = 0;
  private waiting: (() => void)[] = [];
  private pause(ms: number): Promise<void> {
    if (this.hurry) return Promise.resolve();
    return new Promise((ok) => {
      const go = () => { this.waiting = this.waiting.filter((w) => w !== go); ok(); };
      this.waiting.push(go);
      this.time.delayedCall(ms, go);
    });
  }

  private async perform(steps: Step[], them: string): Promise<void> {
    const find = (id: string) => this.actors.get(id === 'them' ? them : id);
    const visitNo = this.visitNo;
    for (const s of steps) {
      if (visitNo !== this.visitNo) return;
      if (s.do === 'ask') {
        const i = this.hurry ? 0 : await this.box.ask(s.options.map((o) => o.label));
        if (this.hurry) this.box.cut();
        await this.perform(s.options[i].steps, them);
      } else if (s.do === 'say') {
        if (this.hurry) continue;
        const a = find(s.who);
        const c = CAST[s.who as Speaker];
        for (const o of this.actors.values()) o.talking = false;
        let voice: Voice = { name: c?.name ?? '', pitch: c?.pitch ?? 0, color: s.who === 'gloam' ? C.lord0 : C.gold1, face: null, flip: false };
        if (s.who !== 'none') {
          const key = a?.key ?? c?.key ?? 'lord';
          voice = { ...voice, name: a?.name ?? voice.name, pitch: a?.pitch ?? voice.pitch, face: key ? this.frame(key, s.mood || 'idle') : a?.img.texture.key ?? null, flip: !RIGHTWARD.has(key.replace(/3$/, '')) };
        }
        if (a) {
          a.pose = s.mood;
          a.talking = true;
          // Shouting takes the whole body.
          if (/\b[A-Z]{3,}\b/.test(s.text)) a.hops = Math.max(a.hops, 1);
          if (s.who !== 'gloam' && this.party.includes(a) === false && a.id === them) a.left = a.x > this.lord.x;
        }
        await this.box.say(voice, s.text);
        if (a) { a.talking = false; if (s.mood && a.pose === s.mood) a.pose = ''; }
      } else {
        const p = this.direct(s.verb, s.args, find);
        if (s.wait) await p;
      }
    }
  }
  private direct(verb: string, args: string[], find: (id: string) => Actor | undefined): Promise<void> | undefined {
    const mid = this.data_.scene ? this.room.anchor : this.lord.x;
    const a = find(args[0]);
    const n = (i: number, or = 0) => (Number.isFinite(Number(args[i])) && args[i] !== undefined ? Number(args[i]) : or);
    // Nothing of a stage direction covers what people are saying.
    if (['fade', 'walk', 'wait', 'item', 'feel'].includes(verb)) this.box.hide();
    switch (verb) {
      case 'at': this.cast(args[0] as Speaker, mid + n(1), n(2), args[3] === 'l'); break;
      case 'party': {
        const x = mid + n(0);
        const spots = [[0, 50], [-64, 34], [-108, 66], [-160, 24], [-196, 58], [-240, 36], [-280, 64], [-330, 44], [-370, 60]];
        [this.lord, ...this.party].forEach((o, i) => { const [dx, y] = spots[i] ?? [-380, 50]; o.x = x + dx; o.y = y; o.left = false; o.pose = ''; });
        break;
      }
      case 'walk': case 'fly': return a && this.stroll(a, mid + n(1), n(2), n(3, 150));
      case 'face': if (a) a.left = args[1] === 'l'; break;
      case 'pose': if (a) a.pose = args[1] === '-' ? '' : args[1]; break;
      case 'hop': if (a) a.hops = n(1, 1); break;
      case 'emote': if (a) { this.showEmote(a, args[1] as Emote); return this.pause(420); } break;
      case 'gone': a?.img.destroy(); a?.shadow.destroy(); a?.emote?.img.destroy(); if (a) this.actors.delete(a.id); break;
      case 'prop': {
        this.props.get(args[0])?.destroy();
        const [x, y, k] = [mid + n(1), n(2), n(3, 2)];
        if (args[0] === 'eng') {
          const base = this.put(this.add.sprite(x, floorY(y), 'eng-catapult-base').setOrigin(0.5, 1).setScale(k), floorY(y));
          this.props.set('eng', base);
        } else this.props.set(args[0], this.place({ k: args[0] as Thing['k'], x, y, scale: k }));
        break;
      }
      case 'clear': this.props.get(args[0])?.destroy(); this.props.delete(args[0]); break;
      case 'quake': if (!this.hurry) this.quake(n(0, 6), n(1, 400)); break;
      case 'flash': if (!this.hurry && flashOn()) this.cameras.main.flash(260, 255, 250, 230, true); break;
      case 'wait': return this.pause(n(0));
      case 'sfx': if (!this.hurry) this.sound_(args[0]); break;
      case 'song': audio.song(args[0] as SongName); break;
      case 'fade': return this.fade(args[0] === 'in', n(1, 500));
      case 'item': this.show(args[0]); break;
      case 'feel': if (!this.hurry) { this.feel(args[0]); return this.pause(1300); } break;
      case 'pan': this.camTo = { x: mid + n(0) - VIEW_W / 2, from: this.cam, left: n(1, 900), time: n(1, 900) }; return this.pause(n(1, 900));
      case 'rain': this.rain = args[0] === 'on'; break;
      case 'title': break;
    }
    return undefined;
  }
  private sound_(name: string): void {
    const s: Record<string, () => void> = {
      knock: () => audio.knock(), slam: () => audio.slam(), stomp: () => audio.stomp(), creak: () => audio.creak(0.8), fling: () => audio.fling(0.7),
      cannon: () => audio.cannon(), gravity: () => audio.gravity('low'), quack: () => audio.quack(), tink: () => audio.tink(),
    };
    s[name]?.();
  }
  private stroll(a: Actor, x: number, y: number, speed: number): Promise<void> {
    if (this.hurry) { a.x = x; a.y = y; return Promise.resolve(); }
    return new Promise((ok) => { a.to?.ok(); a.to = { x, y, speed, ok }; });
  }
  private fade(light: boolean, ms: number): Promise<void> {
    const cam = this.cameras.main;
    if (this.hurry) { cam.setAlpha(1); return Promise.resolve(); }
    this.tweens.add({ targets: cam, alpha: light ? 1 : 0, duration: ms });
    return this.pause(ms);
  }
  private quake(px: number, ms: number): void {
    if (save.settings.shake && !reducedMotion()) this.cameras.main.shake(ms, px / VIEW_W);
  }
  private letterbox(on: boolean): void {
    if (on === this.bars.length > 0) return;
    if (on) this.bars = [[0, 48], [VIEW_H - 20, 20]].map(([y, h]) => this.add.rectangle(0, y, VIEW_W, h, num(C.ink)).setOrigin(0).setDepth(27));
    else { this.bars.forEach((b) => b.destroy()); this.bars = []; }
  }
  private showEmote(a: Actor, e: Emote): void {
    if (this.hurry) return;
    a.emote?.img.destroy();
    const img = this.put(this.add.image(a.x, 0, `emote-${e}`).setOrigin(0.4, 1).setScale(2), 900);
    a.emote = { img, until: this.clock + 1.5 };
    if (e === 'note') audio.lute();
  }
  /** Holds something up in the middle for everybody to look at. */
  private show(item: string): void {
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
  /** A feeling finds its way home. */
  private feel(name: string): void {
    const color = FEELING[name] ?? C.cream0;
    audio.evolve();
    const word = centred(this, VIEW_W / 2, 110, name, 7, color).setDepth(55);
    this.tweens.add({ targets: word, alpha: 0, delay: 1300, duration: 500, onComplete: () => word.destroy() });
    if (reducedMotion()) return;
    word.setScale(0.2);
    this.tweens.add({ targets: word, scale: 1, duration: 320, ease: 'Back.Out' });
    const { red, green, blue } = Phaser.Display.Color.HexStringToColor(color);
    if (flashOn()) this.cameras.main.flash(320, red, green, blue);
    const [x, y] = [this.lord.x - this.cam, floorY(this.lord.y) - 40];
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2;
      const dot = this.add.rectangle(x + Math.cos(a) * 190, y + Math.sin(a) * 140, 8, 8, num(color)).setDepth(31);
      this.tweens.add({ targets: dot, x, y, scale: 0.4, duration: 520 + (i % 5) * 70, ease: 'Quad.In', onComplete: () => dot.destroy() });
    }
    this.lord.hops = 1;
  }

  // --- every frame --------------------------------------------------------------

  private keycap(): Phaser.GameObjects.Container {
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
    if (!this.busy && !this.leaving && !this.m.layer) this.steer(dt);
    for (const a of this.actors.values()) this.animate(a, dt);
    this.stage.sort('depth');
    this.look();
    this.sky(dt);
    this.prompt();
  }

  private steer(dt: number): void {
    const l = this.lord;
    const k = this.keys;
    let dx = (k.r ? 1 : 0) - (k.l ? 1 : 0);
    let dy = (k.d ? 1 : 0) - (k.u ? 1 : 0);
    let speed = k.run ? RUN : WALK;
    const w = this.walkTo;
    if (w && !dx && !dy) {
      const [ex, ey] = [w.x - l.x, (w.y - l.y) * 1.54];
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
      l.y = Phaser.Math.Clamp(l.y + ((dy / n) * speed * dt) / 1.54, 0, 100);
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
  private moved = new Set<string>();
  /** What happens at the ends of the room, and in front of the gate. */
  private edges(l: Actor): void {
    const { room, r } = this;
    const { goal } = room;
    if (l.x < 40 && !(this.walkTo && l.x < 0)) l.x = Math.max(l.x, Math.min(40, this.clock - this.pausedAt < 1.2 ? l.x : 40));
    if (goal && !goal.done && ['battle', 'elite', 'boss'].includes(goal.kind) && l.x > goal.x - 170) { l.x = goal.x - 170; return void this.arriveAt(); }
    const glint = this.props.get('glint');
    if (glint && this.fallen && Math.abs(l.x - glint.x) < 46) { glint.destroy(); this.props.delete('glint'); const id = this.fallen; this.fallen = null; return void this.discover(id); }
    const end = room.width - 40;
    if (room.roads && r) {
      const road = [...this.roads].sort((a, b) => Math.abs(a.y - l.y) - Math.abs(b.y - l.y))[0];
      for (const o of this.roads) o.show?.(o === road && l.x > room.width - 420);
      if (l.x > end && road) return this.leave(road.id);
    } else if (this.data_.scene === 'gate' && l.x > end) return this.leave('run');
    else if (this.data_.scene === 'home' && l.x > end - 80) return this.leave('prologue');
    l.x = Math.min(l.x, end);
  }
  /** Development only: strides on without stopping to look at anything. */
  march(): void {
    if (this.data_.scene && this.busy && !this.hurry) return this.hurryUp();
    if (this.box.asking) return this.box.choose(Math.floor(Math.random() * 2));
    if (this.busy) { this.box.press(); return; }
    if (!this.leaving && !this.walkTo) this.walkTo = { x: this.room.goal && !this.room.goal.done ? this.room.goal.x - 80 : this.room.width + 60, y: Math.random() * 100, then: this.room.goal && !this.room.goal.done ? () => void this.arriveAt() : null };
  }
  private async discover(id: SceneId): Promise<void> {
    await this.act(SCENES[id].steps, 'gloam');
    save.story.push(id);
    persist();
    this.free();
  }

  private animate(a: Actor, dt: number): void {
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
      const chat = a.talking && this.box.busy && a.beat % 0.24 < 0.13;
      const blink = !a.pose && !a.talking && a.beat % 4.2 < 0.12;
      const cast = CAST[a.id as Speaker];
      const base = this.frame(a.key, chat ? (a.pose && a.pose !== 'sulk' && !monster ? a.pose : cast?.talk ?? 'talk') : a.pose || (blink ? 'blink' : 'idle'));
      a.img.setTexture(going && !monster && a.key !== 'goose' ? stepTexture(this, base, Math.floor(a.stride) % 2 ? 1 : 0) : base);
      if (chat && !calm) lift += 2;
      a.img.setFlipX(RIGHTWARD.has(kind) ? a.left : !a.left);
    }
    const y = floorY(a.y);
    a.img.setPosition(Math.round(a.x), Math.round(y - lift)).setDepth(y);
    a.shadow.setPosition(Math.round(a.x), y - 1).setScale(Math.max(0.5, 1 - lift / 70) * (a.img.width / 30), 1);
    if (a.emote) {
      a.emote.img.setPosition(a.x + 10, y - lift - a.img.displayHeight - 2);
      if (this.clock > a.emote.until) { a.emote.img.destroy(); a.emote = null; }
    }
  }
  private prompt(): void {
    this.near = null;
    if (!this.busy && !this.leaving) {
      const l = this.lord;
      const inside = this.targets().filter((t) => Math.abs(t.x - l.x) < t.reach && Math.abs(t.y - l.y) < (t.rank === 1 ? 46 : 60) && t.rank > 0);
      inside.sort((a, b) => b.rank - a.rank || Math.abs(a.x - l.x) - Math.abs(b.x - l.x));
      this.near = inside[0] ?? this.targets().filter((t) => !t.rank && Math.abs(t.x - l.x) < t.reach).sort((a, b) => Math.abs(a.x - l.x) - Math.abs(b.x - l.x))[0] ?? null;
    }
    const t = this.near;
    this.hint.setVisible(!!t);
    if (t) this.hint.setPosition(Math.round(t.x - this.cam), Math.max(78, Math.round(Math.min(t.top, Math.abs(t.x - this.lord.x) < 44 ? floorY(this.lord.y) - this.lord.img.displayHeight : 999) - 6 + (reducedMotion() ? 0 : Math.sin(this.clock * 5) * 3))));
  }
  private motes: { x: number; y: number; s: number }[] = [];
  /** Rain, snow, leaves and sea air. */
  private sky(dt: number): void {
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
