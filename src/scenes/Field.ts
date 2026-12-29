import Phaser from 'phaser';
import type { FoeKind } from '../sim/defs';
import { FOES, REGIONS } from '../sim/defs';
import { TILE } from '../art/ground';
import { C, num } from '../art/palette';
import { audio } from '../audio/audio';
import { VIEW_H, VIEW_W } from '../config';
import { preview, route, visit } from '../run/flow';
import { openEvent } from '../run/events';
import { joins, signOf } from '../run/story';
import { autosave, choices, enterNode, hash, here, leaveNode, type RunState } from '../run/state';
import { proper } from '../run/wrap';
import { save } from '../store';
import { deal, hear, metOn } from '../story/deal';
import { COUNTED, FIZZ, ROADS, type Folk, type Road } from '../story/folk';
import { ARRIVE_HUSH, MURMUR } from '../story/hush';
import { ARRIVE_TARRY, GLOOP } from '../story/tarry';
import { ARRIVE_VIGIL, FLAPS } from '../story/vigil';
import { parse, type Step } from '../story/parse';
import { ARRIVE, SEE, type Quest } from '../story/row';
import { CAST, PARTY, type Speaker } from '../story/script';
import { pendingScene, ruinScene } from '../story/when';
import { arrival, beyond, ENDS, Ground, HAND_MADE, makePlace, type Exit, type P, type Place, type Prop, type Side, type Soul, type Stop, type Way } from '../world/places';
import { sizeOf, type Room } from '../world/rooms';
import { Coach } from './coach';
import { DUSK, reducedMotion } from './fx';
import { ensureScenery, faceTexture, glow, groundTexture, portalTexture } from './textures';
import { box, centred, go, label } from './ui';
import { DEEP, GAP, ROAD, TRAIL, World, type Actor, type Target } from './World';

const CLOSED = [
  '> There is nothing back that way that needs you yet.',
  '> The snow has already filled in the way that you came.',
  '> Somebody has stacked crates across the way back. "NO RETURNS," they say.',
  '> There is a stone lady across the way back. She was not there when you came by. They must have delivered her behind you.',
];
/** Whether everybody who speaks in this has been found yet. */
const allHere = (r: RunState, text: string): boolean => PARTY.every((p) => !new RegExp(`^\\s*${p}( \\(\\w+\\))?:`, 'm').test(text) || r.roster.some((u) => u.kind === CAST[p].key));
/** Who is hiding in each land, what they are hiding in, and what is said when you find them, or when you do not. */
interface Hider { who: (typeof PARTY)[number]; look: string; empty: 'outlantern' | 'outfiling' | 'outpost' | 'outumbrellas'; found: string; late: string; after: string }
const HIDERS: Hider[] = [
  { who: 'fizz', look: SEE.orchard, empty: 'outlantern', found: FIZZ.found, late: FIZZ.late, after: FIZZ.after },
  { who: 'murmur', look: MURMUR.after, empty: 'outfiling', found: MURMUR.found, late: MURMUR.late, after: MURMUR.after },
  { who: 'gloop', look: GLOOP.after, empty: 'outpost', found: GLOOP.found, late: GLOOP.late, after: GLOOP.after },
  { who: 'flaps', look: FLAPS.after, empty: 'outumbrellas', found: FLAPS.found, late: FLAPS.late, after: FLAPS.after },
];
const FIRST: Record<string, string> = { row: ARRIVE, hush: ARRIVE_HUSH, tarry: ARRIVE_TARRY, vigil: ARRIVE_VIGIL };
/** Whoever waits at the end of each road. */
const LORDS: Speaker[] = ['reginald', 'appraiser', 'escrow', 'aldous'];
const isFort = (k: string): boolean => k === 'battle' || k === 'elite' || k === 'boss';
const keyOf = (r: RunState): string => `${r.loop}/${r.region}/${r.path.length}`;

/** One small map at a time. You walk about in it, and leave by an edge or a door. */
export class Field extends World {
  private place_!: Place;
  private ground!: Ground;
  /** The stop on the road that this map belongs to, whether or not you have settled on it. */
  private node: number | null = null;
  private ways = new Map<Way, number>();
  private eye = { x: 0, y: 0 };
  private route: P[] = [];
  private cards: { at: P; show: (on: boolean) => void }[] = [];
  private lantern!: Phaser.GameObjects.Image;
  private sails: Phaser.GameObjects.Graphics | null = null;
  private goalOpen = false;
  private glintAt: { p: P; id: string } | null = null;
  private came!: P & { dx: number; dy: number };

  constructor() {
    super('field');
  }

  // --- which map ----------------------------------------------------------------

  /** Where you are, or where you ought to be if nobody has written it down. */
  private spot(r: RunState): NonNullable<RunState['at']> {
    const key = keyOf(r);
    if (r.at?.key === key) return r.at;
    const n = here(r);
    const room = !n ? (HAND_MADE[r.region]?.[0] ?? 'way@-1/e') : isFort(n.kind) ? (r.phase === 'node' ? `gate@${n.id}/e` : `yard@${n.id}`) : `way@${n.id}/e`;
    return (r.at = { key, room, by: 'in', home: room });
  }
  protected override makeRoom(): Room {
    const r = this.r!;
    const at = this.spot(r);
    const m = /^(\w+)@(-?\d+)(?:\/(\w))?$/.exec(at.room);
    this.node = m && Number(m[2]) >= 0 ? Number(m[2]) : null;
    this.ways = this.waysOn(r);
    const kind = this.node === null ? 'start' : r.map[this.node].kind;
    const stop: Stop = { region: r.region, seed: hash(r.seed, 'place', r.loop, r.region, this.node ?? -1), by: (m?.[3] ?? 'e') as Way, ways: [...this.ways.keys()], kind };
    this.place_ = makePlace(at.room, stop);
    this.ground = new Ground(this.place_);
    this.route = [];
    this.cards = [];
    this.goalOpen = false;
    this.glintAt = this.sails = this.tray = null;
    const from = arrival(this.place_, at.by);
    this.came = at.x !== undefined && at.y !== undefined && this.ground.open(at.x, at.y) ? { x: at.x, y: at.y, dx: 0, dy: 1 } : from;
    at.x = at.y = undefined;
    this.eye = { x: this.came.x, y: this.came.y };
    const indoors = !!this.place_.paper;
    return { region: r.region, floor: r.region as 0, indoors, width: this.ground.w, things: [], people: [], anchor: this.came.x, start: this.came.x, song: (['region0', 'region1', 'region2', 'region3'] as const)[r.region] };
  }
  /** The roads on from the stop where you last settled something. */
  private waysOn(r: RunState): Map<Way, number> {
    const n = here(r);
    const ids = (n && r.phase === 'node' ? n.next : choices(r)).slice(0, 3);
    const sides: Way[] = ids.length > 2 ? ['n', 'e', 's'] : ids.length === 2 ? (n && n.id % 2 ? ['e', 's'] : ['n', 'e']) : ['e'];
    return new Map(ids.map((id, i) => [sides[i], id]));
  }
  protected override fy(y: number): number { return y * DEEP; }
  protected override mark(y: number): number { return (this.base?.y ?? this.lord.y) + (y - 50) * 0.55; }
  protected override depthOf(py: number): number { return py / DEEP; }
  protected override onScreen(x: number, y: number): P { return { x: x - this.eye.x + VIEW_W / 2, y: y - this.eye.y + VIEW_H / 2 }; }
  protected override pointed(p: Phaser.Input.Pointer): P { return { x: p.x - VIEW_W / 2 + this.eye.x, y: p.y - VIEW_H / 2 + this.eye.y }; }
  private at(p: P): P { return { x: p.x, y: p.y / DEEP }; }
  private get feet(): P { return { x: this.lord.x, y: this.fy(this.lord.y) }; }
  protected override barTitle(r: RunState): string { return r.mode === 'story' ? this.called : r.path.length || r.region ? super.barTitle(r) : this.place_.name; }
  /** What this place is called, by the people who live near it. */
  private get called(): string { return this.node !== null && this.r!.mode === 'story' ? signOf(this.r!.region, this.node) : this.place_.name; }

  // --- building it ----------------------------------------------------------------

  protected override build(): void {
    const { place_: p } = this;
    const r = this.r!;
    const dim = p.paper ? 0xd9cbe6 : DUSK.near;
    this.under = this.add.container(0, 0).setDepth(2);
    const key = groundTexture(this, { cells: p.cells, region: p.region, seed: hash(r.seed, p.id), paper: p.paper }, `${r.seed}-${r.loop}-${r.region}-${this.spot(r).room}-${[...this.ways.keys()].join('')}`);
    this.under.add(this.add.image(0, 0, key).setOrigin(0).setScale(2).setTint(dim));
    if (p.sails && !reducedMotion()) this.under.add((this.sails = this.add.graphics({ x: p.sails.x, y: p.sails.y })));
    this.stage = this.add.container(0, 0).setDepth(5);
    this.lantern = this.put(glow(this, 0, 0, 480, 360, num(C.gold1), p.paper ? 0.14 : 0.2), -1e4);
    for (const h of p.houses) {
      this.put(this.add.image(h.x, h.y, faceTexture(this, h.face)).setOrigin(0, 1).setScale(2).setTint(dim), h.y - 1);
      if (!h.face.lamp) continue;
      // Light from the window, on the wall and on the grass under it.
      const x = h.x + (h.face.panes[0] * TILE + 12) * 2;
      this.shine(x, h.y - 44, 150, 130, 0.5, h.y);
      this.shine(x, h.y + 26, 210, 90, 0.3, -1e4);

    }
    if (p.portal) {
      const { x, y, broken } = p.portal;
      this.put(this.add.image(x, y + 2, portalTexture(this, p.region, broken)).setOrigin(0.5, 1).setScale(2).setTint(dim), y);

    }
    for (const q of p.props) this.prop(q, dim);
  }
  private shine(x: number, y: number, w: number, h: number, a: number, depth: number): Phaser.GameObjects.Image {
    const light = this.put(glow(this, x, y, w, h, num(C.gold1), a), depth);
    if (!reducedMotion()) this.tweens.add({ targets: light, alpha: a * 0.78, duration: 900 + Math.random() * 900, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    return light;
  }
  /** Puts out the last lantern. */
  private douse = (): void => {};
  /** The filing cabinet with somebody in it. */
  private tray: Phaser.GameObjects.Sprite | null = null;
  protected override direct(verb: string, args: string[], find: (id: string) => Actor | undefined): Promise<void> | undefined {
    if (verb === 'clear' && (args[0] === 'lamp' || args[0] === 'drawer' || args[0] === 'post' || args[0] === 'umbrellas')) return void this.douse();
    if (verb === 'prop' && (args[0] === 'shutfiling' || args[0] === 'filing') && this.tray) return void this.tray.setTexture(ensureScenery(this, args[0]).key);
    if (verb === 'pan') {
      const s = this.base;
      const ms = Number(args[1] ?? 900);
      this.gaze = s && args[0] !== 'home' ? { x: s.x + Number(args[0]), y: this.fy(s.y) + 40 } : null;
      this.drag = this.hurry || reducedMotion() ? 1 : ms / 4;
      return this.pause(ms);
    }
    return super.direct(verb, args, find);
  }
  private prop(q: Prop, dim: number = DUSK.near): Phaser.GameObjects.Sprite {
    const { hider } = this;
    const his = !!hider && q.look === hider.look;
    const s = this.place({ k: his && this.found ? hider.empty : q.k, x: q.x, y: q.y / DEEP, scale: q.scale, flip: q.flip }).setDepth(q.flat ? -9.5e3 : q.y).setTint(dim);
    if (q.glow && !(his && this.found)) {
      const top = q.y - sizeOf(q.k).h * q.scale * (q.k === 'booth' ? 0.42 : 0.72);
      const near = this.shine(q.x + (q.k === 'lantern' ? 14 : 0), top, 130, 120, 0.5, q.y + 1);
      const far = this.shine(q.x, q.y, 260, 130, 0.26, -1e4);
      if (his) this.douse = () => { near.setVisible(false); far.setVisible(false); s.setTexture(ensureScenery(this, hider.empty).key); };
    } else if (his) (this.tray = s, this.douse = () => void s.setTexture(ensureScenery(this, hider.empty).key));
    return s;
  }

  // --- who is here --------------------------------------------------------------------

  private quest(): Quest {
    const r = this.r!;
    return { now: (k) => `q/${k}` in r.dealt };
  }
  protected override muster(): void {
    super.muster();
    this.lord.x = this.came.x;
    this.lord.y = this.came.y / DEEP;
    if (this.came.dx) this.lord.left = this.came.dx < 0;
    this.gather(this.lord.x, this.lord.y);
    this.souls();
  }
  private souls(): void {
    if (this.r!.mode !== 'story') return;
    const q = this.quest();
    for (const s of this.place_.souls) {
      const id = `soul-${s.id}`;
      const on = !s.when || s.when(q);
      if (on && !this.actors.has(id)) this.join({ id, key: s.who.key, name: s.who.name, pitch: s.who.pitch, talk: '...', ...this.at(s), left: s.left });
    }
  }
  protected override gather(x: number, y: number): void {
    // They come in behind him, by the way that he came in.
    const n = (this.party.length + 2) * GAP;
    const { dx, dy } = this.came;
    this.trail = Array.from({ length: n + 1 }, (_, i) => ({ x: x - dx * (n - i) * TRAIL, y: y - (dy * (n - i) * TRAIL) / DEEP }));
    const p = this.place_;
    // Out of a door they come one at a time, and in the middle of a map they stand close.
    const mid = !p.exits.some((e) => { const q = beyond(p, e); return Math.hypot(q.x - this.came.x, q.y - this.came.y) < 90; });
    if (mid) {
      const long = n * TRAIL;
      const far = ([ux, uy]: readonly [number, number]) => { let k = 0; while (k < long && this.ground.open(this.came.x + ux * k, this.came.y + uy * k)) k += 12; return k; };
      const sides: (readonly [number, number])[] = [[-1, 0], [1, 0], [0, -1], [0, 1]];
      const [ux, uy] = sides.reduce((a, b) => (far(b) > far(a) ? b : a));
      const k = far([ux, uy]) / long;
      this.trail = this.trail.map((_, i) => ({ x: x + ux * (n - i) * TRAIL * k, y: y + (uy * (n - i) * TRAIL * k) / DEEP }));
    }
    if (p.doors.some((d) => Math.hypot(d.x - this.came.x, d.y + 24 - this.came.y) < 4)) this.trail = this.trail.map(() => ({ x, y: y - 2 }));
    this.party.forEach((a, k) => { const q = this.behind(k); a.x = q.x; a.y = q.y; a.left = this.lord.left; });
  }

  // --- the business of the place ----------------------------------------------------------

  private business(): void {
    const r = this.r!;
    const { place_: p } = this;
    const n = this.node === null ? null : r.map[this.node];
    const settled = !!n && here(r)?.id === n.id;
    if (n && p.goal) {
      if (p.id === 'gate') {
        this.goalOpen = true;
        this.setup = preview(settled ? r : { ...r, path: [...r.path, n.id], phase: 'node' });
        this.guard(n.kind, p.goal);
      } else if (p.id === 'way' && settled && r.phase === 'node') {
        this.goalOpen = true;
        if (n.kind === 'shop') this.join({ id: 'goal', key: 'peddler', name: 'Moss Tuppence', pitch: 200, ...this.at({ x: p.goal.x - 6, y: p.goal.y - 8 }), left: false });
        if (n.kind === 'event') {
          const e = openEvent(r);
          const key = e.art.replace(/-idle$/, '');
          this.join({ id: 'goal', key: key === 'lord' || e.art === key ? '' : key, name: proper(e.title), pitch: 240, ...this.at(p.goal), left: true, art: e.art });
        }
        if (n.kind === 'treasure') this.put(this.add.sprite(p.goal.x, p.goal.y, 'keep-chest').setOrigin(0.5, 1).setScale(2), p.goal.y);
      }
      if (p.id === 'way' && n.kind === 'rest') this.fire(p.goal.x + 70, (p.goal.y + 6) / DEEP);
      if (p.id === 'yard') this.freed();
    }
    this.signs();
    if (p.id === 'way' || p.id === 'gate') this.wayfarer(p.seats[0]);
  }
  /** Whoever was living on the inside of those walls, sitting among what is left of them. */
  private freed(): void {
    const r = this.r!;
    if (r.mode !== 'story') return;
    const foes = [...new Set(preview({ ...r, phase: 'node' }).blueprint.foes.map((f) => f.kind))].filter((k) => !FOES[k].boss).slice(0, 2);
    foes.forEach((key, i) => {
      const seat = this.place_.seats[i];
      const text = i === 0 && r.stats.battles === 1 ? COUNTED : deal(r, 'freed', `${this.node}/${i}`, this.words.freed, (t) => t, false);
      if (!text) return;
      this.join({ id: `out${i}`, key, name: 'Somebody from inside', pitch: 260 + i * 90, talk: text, ...this.at(seat), left: i > 0 });
      this.prop({ k: 'luggage', x: seat.x + (i ? 48 : -48), y: seat.y + 2, scale: 1 });
    });
    const id = ruinScene(r, save.story);
    if (!id || !this.place_.goal) return;
    const p = this.place_.goal;
    this.glintAt = { p, id };
    const s = this.put(this.add.sprite(p.x, p.y, 'star').setOrigin(0.5, 1).setScale(2), p.y);
    this.shine(p.x, p.y - 14, 120, 90, 0.4, p.y - 1);
    if (!reducedMotion()) this.tweens.add({ targets: s, scale: 2.8, alpha: 0.6, duration: 380, yoyo: true, repeat: -1 });
  }
  /** Somebody by the road, if there is anybody left you have not met. */
  private wayfarer(p: P | undefined): void {
    const r = this.r!;
    if (r.mode !== 'story' || !p) return;
    const f = deal<Folk>(r, 'folk', `${this.node ?? 'start'}`, this.words.folk, (t) => t.name + t.text, false);
    if (f) this.join({ id: 'folk', key: f.key, name: f.name, pitch: f.pitch, talk: f.text, ...this.at(p), left: true }).again = f.again;
  }
  private guard(kind: string, p: P): void {
    const r = this.r!;
    const kinds = this.setup!.blueprint.foes.map((f) => f.kind);
    const key: FoeKind = kind === 'boss' ? REGIONS[r.region].boss : kinds.find((k) => !FOES[k].boss && k !== 'goose') ?? kinds[0];
    // The lords do not stand at their own gates.
    if (kind === 'boss') return;
    this.join({ id: 'goal', key, name: `A ${FOES[key].name.toLowerCase()} on guard`.replace(/^A (?=[aeio])/, 'An '), pitch: 200 + (hash(r.seed, this.node ?? 0) % 220), ...this.at(p), left: true });
  }
  /** One signpost beside each road out, saying where it goes. */
  private signs(): void {
    const r = this.r!;
    for (const e of this.place_.exits) {
      const way = /^way:(\w)$/.exec(e.to)?.[1] as Way | undefined;
      const id = way && this.ways.get(way);
      if (id === undefined) continue;
      const { kind } = r.map[id];
      const b = beyond(this.place_, e);
      const at = e.side === 'e' ? { x: b.x - 126, y: b.y - 78 } : e.side === 'n' ? { x: b.x + 100, y: b.y + 140 } : { x: b.x + 100, y: b.y - 92 };
      const { key } = ensureScenery(this, 'sign');
      this.put(this.add.sprite(at.x, at.y, key).setOrigin(0.5, 1).setScale(2).setTint(DUSK.near), at.y);
      const board = this.add.graphics();
      const t = label(this, 0, 0, r.mode === 'story' ? signOf(r.region, id) : ROAD[kind], 2, C.gold0);
      const w = t.width + 24;
      box(board, 0, 0, w, 36, { edge: C.wood1 });
      t.setPosition(12, 9);
      const x = Math.max(8, Math.min(this.ground.w - w - 8, at.x - w / 2));
      const card = this.put(this.add.container(x, at.y - 122, [board, t]).setVisible(false), 2e5);
      this.cards.push({ at, show: (on) => void card.setVisible(on) });
    }
  }

  // --- coming in -----------------------------------------------------------------------------

  protected override free(entering = false): void {
    super.free(entering);
    if (!entering) return;
    const r = this.r!;
    this.furniture(r);
    this.business();
    this.greet();
    if (this.place_.id === 'road' && !save.story.includes('q/walked')) { this.note('walked', true); this.coach = new Coach(this, ['walk', 'talk', 'door']); }
    if (r.fell) return void this.wake();
    autosave();
    if (this.place_.id === 'yard' && r.mode === 'story' && !this.found) return void this.latecomer();
    if (this.place_.first && r.mode === 'story' && !save.story.includes(`q/first-${this.place_.first}`)) void this.first();
  }
  // --- somebody small, in a lantern or a drawer --------------------------------------------------

  private get words(): Road { return ROADS[this.r!.region] ?? ROADS[0]; }
  private get hider(): Hider | undefined { return HIDERS[this.r!.region]; }
  private get found(): boolean { const h = this.hider; return !h || save.story.includes(`q/with-${h.who}`); }
  private async lantern_(): Promise<void> {
    if (this.busy || this.leaving) return;
    await this.act(parse(this.hider!.found), 'gloam');
    this.fetch();
    // The lamp is out now, so the orchard is a different picture.
    this.keepPlace();
    this.change();
  }
  /** You went right past him, so he had to run. */
  private async latecomer(): Promise<void> {
    await this.act(parse(this.hider!.late), 'gloam');
    this.fetch();
    const a = this.actors.get(this.hider!.who);
    if (a && !this.party.includes(a)) this.party.push(a);
    this.free();
  }
  private fetch(): void {
    const { who } = this.hider!;
    this.note(`with-${who}`, true);
    joins(this.r!, who);
    autosave();
  }
  /** It did not come down. Nobody makes a fuss about it. */
  private async wake(): Promise<void> {
    const r = this.r!;
    r.fell = false;
    const text = this.words.wake.find((t) => !metOn(r, t) && allHere(r, t));
    if (text) {
      hear(r, text);
      await this.act(parse(text), 'gloam');
    }
    this.free();
    autosave();
  }
  private async first(): Promise<void> {
    this.note(`first-${this.place_.first}`, true);
    // A few steps in, before anybody says anything.
    this.busy = true;
    const { dx, dy } = this.came;
    const on = this.at({ x: this.came.x + dx * 230, y: this.came.y + dy * 160 });
    for (const [i, a] of this.party.entries()) void this.stroll(a, on.x - dx * (70 + i * 48), on.y + ((i % 2) * 40 - 20) / DEEP, 150);
    await this.stroll(this.lord, on.x, on.y, 150);
    const { stage } = this.place_;
    this.base = stage ? { x: stage.x, y: stage.y / DEEP } : null;
    await this.act(parse(FIRST[this.place_.first!]), 'gloam');
    this.base = this.gaze = null;
    this.drag = 170;
    this.trail = Array.from({ length: (this.party.length + 2) * GAP }, () => ({ x: this.lord.x, y: this.lord.y }));
    this.free();
  }
  /** The name of the place, the first time you come to it on this journey. */
  private greet(): void {
    const r = this.r!;
    const { name, id } = this.place_;
    const seen = `seen/${r.loop}/${r.region}/${id}`;
    if (seen in r.dealt || id === 'gate' || id === 'yard') return;
    r.dealt[seen] = '1';
    const t = centred(this, VIEW_W / 2, 74, name, 4, C.gold1).setAlpha(0);
    this.tweens.add({ targets: t, alpha: 1, duration: 500, yoyo: true, hold: 1900, onComplete: () => t.destroy() });
  }

  protected override look(now = false): void {
    const { eye, ground } = this;
    const f = this.gaze ? { x: this.gaze.x, y: this.gaze.y } : this.feet;
    const ms = this.game.loop.delta;
    // The bar at the top covers a little of every map, so there is a little more above it.
    const fit = (v: number, size: number, view: number, over = 0) => (size + over <= view ? (size - over) / 2 : Math.max(view / 2 - over, Math.min(size - view / 2, v)));
    const to = { x: fit(f.x, ground.w, VIEW_W), y: fit(f.y - 34, ground.h, VIEW_H, 50) };
    const k = now ? 1 : Math.min(1, ms / this.drag);
    eye.x += (to.x - eye.x) * k;
    eye.y += (to.y - eye.y) * k;
    const [x, y] = [Math.round(VIEW_W / 2 - eye.x), Math.round(VIEW_H / 2 - eye.y)];
    this.stage.setPosition(x, y);
    this.under.setPosition(x, y);
    this.lantern.setPosition(this.lord.x, this.feet.y - 10);
    if (this.sails) this.turn(this.sails);
  }
  protected override async act(steps: Step[], them: string): Promise<void> {
    // Nobody wants to talk with a box over their face.
    this.box.low = this.onScreen(0, this.feet.y).y < 335;
    await super.act(steps, them);
  }
  /** Somewhere else in the same place that everybody is looking at, and how slowly they look round at it. */
  private gaze: P | null = null;
  private drag = 170;
  /** You never see the mill itself. Only what its sails do to the ground. */
  private turn(g: Phaser.GameObjects.Graphics): void {
    g.clear().fillStyle(num(C.night0), 0.3);
    const a = this.clock * 0.32;
    for (let i = 0; i < 4; i++) {
      const t = a + (i * Math.PI) / 2;
      const [c, s] = [Math.cos(t), Math.sin(t)];
      const at = (u: number, v: number) => new Phaser.Math.Vector2(c * u - s * v, (s * u + c * v) * 0.62);
      g.fillPoints([at(20, -5), at(230, -5), at(230, 40), at(60, 40), at(60, 5), at(20, 5)], true);
    }
  }

  // --- walking about ----------------------------------------------------------------------------

  protected override confine(l: Actor, from: P): void {
    const { ground } = this;
    const [ax, ay] = [from.x, this.fy(from.y)];
    const [bx, by] = [l.x, this.fy(l.y)];
    if (ground.open(bx, by) || !ground.open(ax, ay)) return;
    const [dx, dy] = [bx - ax, by - ay];
    const step = Math.hypot(dx, dy);
    // Slides along whatever is in the way, and round its corners.
    const tries: P[] = [];
    if (dx && Math.abs(dx) > 0.01) tries.push({ x: bx, y: ay });
    if (dy && Math.abs(dy) > 0.01) tries.push({ x: ax, y: by });
    for (const p of tries) if (Math.hypot(p.x - ax, p.y - ay) > step * 0.3 && ground.open(p.x, p.y)) { l.x = p.x; l.y = p.y / DEEP; return; }
    for (const side of [1, -1]) for (const reach of [8, 16, 24]) {
      const [px, py] = [(-dy / step) * side, (dx / step) * side];
      if (ground.open(bx + px * reach, by + py * reach) && ground.open(ax + px * step, ay + py * step)) { l.x = ax + px * step; l.y = (ay + py * step) / DEEP; return; }
    }
    l.x = from.x;
    l.y = from.y;
    // Stopped short by somebody's fence. Near enough is near enough.
    if (this.walkTo) { const { x, y, then } = this.walkTo; const near = !this.route.length && Math.hypot(x - l.x, this.fy(y - l.y)) < 90; this.walkTo = null; this.route = []; if (near) then?.(); }
  }
  protected override edges(): void {
    const f = this.feet;
    const far = this.cards.map((c) => Math.hypot(c.at.x - f.x, c.at.y - f.y));
    this.cards.forEach((c, i) => c.show(!(this.near && this.near.rank > 2) && far[i] < 190 && far[i] === Math.min(...far)));
    if (this.leaving || this.busy) return;
    const p = this.place_;
    if (this.glintAt && Math.hypot(f.x - this.glintAt.p.x, f.y - this.glintAt.p.y) < 46) {
      this.leaving = true;
      this.keepPlace();
      audio.reveal(1);
      return go(this, 'world', { scene: this.glintAt.id });
    }
    if (p.id === 'gate' && this.goalOpen && p.portal && Math.abs(f.x - p.portal.x) < 50 && f.y < p.portal.y + 22) return void this.arriveAt();
    const up = this.keys.u || (this.walkTo && this.walkTo.y < this.lord.y);
    if (up) for (const d of p.doors) if (Math.abs(d.x - f.x) < 24 && f.y < d.y + 4) return this.through(d.to, true);
    const { w, h } = this.ground;
    const side: Side | null = f.x < 14 ? 'w' : f.x > w - 14 ? 'e' : f.y < 26 ? 'n' : f.y > h - 8 ? 's' : null;
    if (!side) return;
    const e = p.exits.filter((q) => q.side === side).sort((a, b) => Math.abs(a.at - (side === 'w' || side === 'e' ? f.y : f.x)) - Math.abs(b.at - (side === 'w' || side === 'e' ? f.y : f.x)))[0];
    if (e) this.out(e);
  }
  private keepPlace(): void { const { at } = this.r!; const f = this.feet; if (at) { at.x = f.x; at.y = f.y; } }
  /** Off the edge of the map. */
  private out(e: Exit): void {
    const r = this.r!;
    if (e.to.startsWith('way:')) return this.onward(e.to.slice(4) as Way, e);
    if (e.to === 'shut' || (e.to === 'back' && (this.node === null || here(r)?.id === this.node))) return void this.turnBack(e, e.id === 'castle' ? SEE.castle : CLOSED[r.region]);
    if (e.to === 'back') {
      // You have only looked at this gate, so you can still go and look at another.
      const by = this.spot(r).room.slice(-1) as Way;
      const end = ENDS[r.region]?.[by];
      if (!here(r) && end) return this.through(end);
      return this.through(`${this.spot(r).home}#${by}`);
    }
    this.through(e.to);
  }
  private async turnBack(e: Exit, text: string): Promise<void> {
    if (this.busy) return;
    await this.act(parse(text), 'gloam');
    const back = arrival(this.place_, e.id);
    this.free();
    this.lord.x = Math.max(18, Math.min(this.ground.w - 18, this.lord.x));
    this.walkTo = { ...this.at({ x: back.x + back.dx * 40, y: back.y + back.dy * 40 }), then: null };
  }
  private onward(way: Way, e: Exit): void {
    const r = this.r!;
    const id = this.ways.get(way);
    if (id === undefined) return void this.turnBack(e, '> Not this way. Not tonight.');
    if (isFort(r.map[id].kind)) return this.through(`gate@${id}/${way}#in`);
    if (!this.settle(id)) return;
    r.at = undefined;
    if (pendingScene(r, save.story)) { this.leaving = true; return route(this); }
    r.at = { key: keyOf(r), room: `way@${id}/${way}`, by: 'in', home: `way@${id}/${way}` };
    this.change();
  }
  /** Makes up your mind about where you are going. */
  private settle(id: number): boolean {
    const r = this.r!;
    if (here(r)?.id === id) return true;
    // Walking straight past a shop or a stranger is allowed.
    if (r.phase === 'node') leaveNode(r);
    return enterNode(r, id);
  }
  /** Into another map, by its own door. */
  private through(to: string, door = false): void {
    if (this.leaving) return;
    const r = this.r!;
    const [room, by] = to.split('#');
    const at = this.spot(r);
    r.at = { key: keyOf(r), room, by, home: room.startsWith('gate') ? at.home : room };
    if (door) { audio.creak(0.7); this.coach?.done('door'); }
    this.change();
  }
  private change(): void {
    this.leaving = true;
    autosave();
    go(this, 'field', {});
  }

  /** A press on the ground becomes a walk, round whatever is in between. */
  protected override aim(p: Phaser.Input.Pointer, fresh: boolean): void {
    if (this.busy || this.leaving) return;
    this.route = [];
    super.aim(p, fresh);
    if (!this.walkTo) return;
    const { then } = this.walkTo;
    this.travel({ x: this.walkTo.x, y: this.fy(this.walkTo.y) }, then);
  }
  private travel(to: P, then: (() => void) | null): void {
    // The edge of the picture is the edge of the map, so a press there means "that way".
    this.route = this.ground.path(this.feet, to);
    for (const e of this.place_.exits) { const b = beyond(this.place_, e); if (!then && Math.hypot(b.x - to.x, b.y - to.y) < 96) this.route = [...this.ground.path(this.feet, arrival(this.place_, e.id)), { x: b.x + (e.side === 'e' ? 20 : e.side === 'w' ? -20 : 0), y: b.y + (e.side === 's' ? 20 : e.side === 'n' ? -20 : 0) }]; }
    this.step(then);
  }
  private step(then: (() => void) | null): void {
    const p = this.route.shift();
    if (!p) { this.walkTo = null; then?.(); return; }
    this.walkTo = { ...this.at(p), then: this.route.length ? () => this.step(then) : then };
  }

  // --- things to do -------------------------------------------------------------------------------

  protected override targets(): Target[] {
    const out: Target[] = [];
    const { place_: p } = this;
    for (const a of this.actors.values()) {
      if (a.id === 'gloam' || a.id === 'goal') continue;
      const mate = this.party.includes(a);
      if (!mate && !a.talk) continue;
      out.push({ x: a.x, y: a.y, reach: mate ? 40 : 78, rank: mate ? 0 : 3, top: this.fy(a.y) - a.img.displayHeight, act: () => void (mate ? this.chat(a) : this.converse(a)) });
    }
    if (this.goalOpen && p.goal) out.push({ x: p.goal.x, y: (p.goal.y + 10) / DEEP, reach: 100, rank: 4, top: p.goal.y - 100, act: () => void this.arriveAt() });
    for (const d of p.doors) out.push({ x: d.x, y: d.y / DEEP, reach: 46, rank: 2, top: d.y - 104, act: () => this.through(d.to, true) });
    for (const l of p.looks) out.push({ x: l.x, y: l.y / DEEP, reach: l.reach, rank: 1, top: l.top, act: () => void this.read(l.x, l.text) });
    for (const q of p.props) if (q.look) {
      const s = sizeOf(q.k);
      const lamp = q.look === this.hider?.look && this.r!.mode === 'story';
      const act = () => void (lamp && !this.found ? this.lantern_() : this.read(q.x, lamp ? this.hider!.after : q.look!));
      out.push({ x: q.x, y: (q.y + 6) / DEEP, reach: s.w * q.scale * 0.5 + 24, rank: 1, top: q.y - s.h * q.scale, act });
    }
    return out;
  }
  private async read(x: number, text: string): Promise<void> {
    if (this.busy || this.leaving) return;
    this.lord.left = x < this.lord.x;
    await this.act(parse(text), 'gloam');
    this.free();
  }
  protected override async converse(a: Actor): Promise<void> {
    if (this.busy || this.leaving) return;
    const r = this.r!;
    a.left = a.x > this.lord.x;
    const soul: Soul | undefined = this.place_.souls.find((s) => `soul-${s.id}` === a.id);
    if (soul) {
      const text = soul.who.says(this.quest()).find((t) => !metOn(r, t));
      if (text) hear(r, text);
      await this.act(parse(text ?? soul.who.rest), a.id);
      this.free();
      this.souls();
      return autosave();
    }
    const text = a.talk!;
    // Nobody says the same thing twice in one day.
    const old = metOn(r, text);
    hear(r, text);
    await this.act(parse(old ? a.again ?? '> They have said all that they wanted to say.' : text), a.id);
    this.free();
    autosave();
  }
  /** You have reached the thing that this place is about. */
  private async arriveAt(): Promise<void> {
    const r = this.r!;
    if (!this.goalOpen || this.busy || this.leaving || this.node === null) return;
    const { kind } = r.map[this.node];
    // The next thing they have to say, and nothing at all once it has all been said.
    const say = async (list: readonly string[], shuffle = false) => {
      const left = list.filter((t) => !metOn(r, t) && allHere(r, t));
      const t = left[shuffle ? hash(r.seed, 'say', this.node!, r.stats.battles) % left.length : 0];
      if (!t) return;
      hear(r, t);
      await this.act(parse(t), 'goal');
    };
    if (isFort(kind)) {
      r.before = { ...this.spot(r), by: 'in', x: undefined, y: undefined };
      this.keepPlace();
      if (!this.settle(this.node)) return;
      r.at = { key: keyOf(r), room: `gate@${this.node}/${this.spotBy()}`, by: 'in', home: `gate@${this.node}/e` };
      if (pendingScene(r, save.story)) { this.leaving = true; r.at = undefined; return route(this); }
      const g = this.actors.get('goal');
      if (g) { this.showEmote(g, 'alarm'); audio.hero('gasp', g.pitch); }
      if (r.mode === 'story') {
        if (kind === 'boss') { this.lordOfIt(); await say(this.words.rematch); } else if (kind === 'elite') await say(this.words.elites);
        else await say(this.words.guards, true);
      }
      r.at = undefined;
      return this.battle();
    }
    if (r.mode === 'story' && !r.shop) {
      if (kind === 'shop') await say(this.words.peddler);
      if (kind === 'rest') await say(this.words.campsite);
      if (kind === 'treasure') await say(this.words.treasure);
    }
    this.keepPlace();
    this.leaving = true;
    visit(this);
  }
  private spotBy(): string { return /\/(\w)$/.exec(this.r!.at?.room ?? '')?.[1] ?? 'e'; }
  private lordOfIt(): void {
    const r = this.r!;
    const p = this.place_.goal!;
    const { name, pitch } = CAST[LORDS[r.region]];
    this.join({ id: 'goal', key: REGIONS[r.region].boss, name, pitch, ...this.at(p), left: true });
  }

  /** Development only: strides on, stopping now and then to look at something. */
  override march(): void {
    if (this.box.asking) return this.box.choose(Math.floor(Math.random() * 2));
    if (this.busy) { this.box.press(); return; }
    if (this.leaving || this.walkTo) return;
    const { place_: p } = this;
    if (this.goalOpen && p.goal && Math.random() < 0.7) return this.travel({ x: p.goal.x, y: p.goal.y + 40 }, () => void this.arriveAt());
    if (this.glintAt && Math.random() < 0.6) return this.travel(this.glintAt.p, null);
    const all = this.targets().filter((t) => t.rank > 0);
    if (all.length && Math.random() < 0.3) { const t = all[Math.floor(Math.random() * all.length)]; return this.travel({ x: t.x, y: this.fy(t.y) + 20 }, t.act); }
    const ways = p.exits.filter((e) => e.to.startsWith('way:'));
    const from = ways.length && Math.random() < 0.8 ? ways : p.exits;
    this.travel(beyond(p, from[Math.floor(Math.random() * from.length)]), null);
  }
}


