import type Phaser from 'phaser';
import type { FoeKind } from '../sim/defs';
import { FOES, REGIONS } from '../sim/defs';
import { C, num } from '../art/palette';
import type { Scenery } from '../art/world';
import { audio } from '../audio/audio';
import { VIEW_H, VIEW_W } from '../config';
import { preview, route, visit } from '../run/flow';
import { openEvent } from '../run/events';
import { autosave, choices, enterNode, hash, here, leaveNode, type RunState } from '../run/state';
import { proper } from '../run/wrap';
import { save } from '../store';
import { deal, hear, metOn } from '../story/deal';
import { CAMPSITE, ELITES, EVICTED, FOLK, GUARDS, PEDDLER, REMATCH, STRANGER, TREASURE, type Folk } from '../story/folk';
import { parse } from '../story/parse';
import { CAST } from '../story/script';
import { feelings, pendingScene, ruinScene } from '../story/when';
import { asideAt, FORT, fortAt, inYard, isFort, layField, offRoad, ROAD as WIDE, START, type Field as Land, type P, type Road, type Spot } from '../world/field';
import { sizeOf, type Room, type Thing } from '../world/rooms';
import { DUSK, reducedMotion } from './fx';
import { ensureScenery, ensureVoid, glow, groundTexture } from './textures';
import { box, button, centred, go, label, pic } from './ui';
import { DEEP, GAP, ROAD, ROAD_NOTE, TRAIL, World, type Actor, type Target } from './World';

/** What the locals pull across a road that is closed. */
const BARRIER: Scenery[] = ['fence', 'icicle', 'crates', 'hedge'];
const CLOSED = [
  '> The road behind you has been closed. A notice says that regret is two gold.',
  '> The snow has already filled in the way that you came.',
  '> Somebody has stacked crates across the way back. "NO RETURNS," they say.',
  '> The hedge has been grown across the path. It must have taken years, or a wizard.',
];

/** The country from above. Every road there is can be seen, and you walk the one you want. */
export class Field extends World {
  private land!: Land;
  private spot!: Spot;
  /** The roads you may take from here. */
  private ways: Road[] = [];
  private back: P[] = [];
  private live: { destroy: () => void }[] = [];
  private cards: { road: Road; at: P; show: (on: boolean) => void }[] = [];
  private eye = { x: 0, y: 0, z: 1 };
  private tour: { pts: P[]; t: number; ms: number; done: () => void } | null = null;
  private deep!: Phaser.GameObjects.TileSprite;
  private lantern!: Phaser.GameObjects.Image;
  private route: P[] = [];
  private goalOpen = false;
  private glintAt: { p: P; id: string } | null = null;

  constructor() {
    super('field');
  }

  protected override makeRoom(): Room {
    const r = this.r!;
    this.land = layField(r.map, r.region, hash(r.seed, 'field', r.loop, r.region));
    this.spot = this.land.spots.get(here(r)?.id ?? START)!;
    this.live = [];
    this.cards = [];
    this.route = [];
    this.ways = [];
    this.tour = this.glintAt = this.shut = null;
    this.goalOpen = false;
    const from = r.path[r.path.length - 2] ?? START;
    this.back = this.spot.id === START ? this.land.entry : this.land.roads.find((q) => q.from === from && q.to === this.spot.id)?.pts ?? this.land.entry;
    this.eye = { x: this.spot.x, y: this.spot.y, z: 1 };
    return { region: r.region, floor: r.region as 0, indoors: false, width: this.land.w, things: [], people: [], anchor: this.spot.x, start: this.spot.x, song: (['region0', 'region1', 'region2', 'region3'] as const)[r.region] };
  }
  protected override fy(y: number): number { return y * DEEP; }
  protected override mark(y: number): number { return this.lord.y + (y - 50) * 0.55; }
  protected override depthOf(py: number): number { return py / DEEP; }
  protected override onScreen(x: number, y: number): P { const { eye } = this; return { x: (x - eye.x) * eye.z + VIEW_W / 2, y: (y - eye.y) * eye.z + VIEW_H / 2 }; }
  protected override pointed(p: Phaser.Input.Pointer): P { const { eye } = this; return { x: (p.x - VIEW_W / 2) / eye.z + eye.x, y: (p.y - VIEW_H / 2) / eye.z + eye.y }; }
  private at(p: P): P { return { x: p.x, y: p.y / DEEP }; }
  private get feet(): P { return { x: this.lord.x, y: this.fy(this.lord.y) }; }

  // --- the land ---------------------------------------------------------------

  protected override build(): void {
    const { land } = this;
    const r = this.r!;
    this.deep = this.add.tileSprite(VIEW_W / 2, VIEW_H / 2, VIEW_W, VIEW_H, ensureVoid(this, land.region)).setDepth(0).setTileScale(2);
    this.under = this.add.container(0, 0).setDepth(2);
    const key = groundTexture(this, { w: Math.ceil(land.w / 2), h: Math.ceil(land.h / 2), region: land.region, dots: land.dots, seed: r.seed }, `${r.seed}-${r.loop}-${r.region}`);
    this.under.add(this.add.image(0, 0, key).setOrigin(0).setScale(2).setTint(DUSK.near));
    this.stage = this.add.container(0, 0).setDepth(5);
    for (const t of land.things) { const s = this.place({ ...t, y: t.y / DEEP }); s.setDepth(t.y); }
    this.lantern = this.put(glow(this, 0, 0, 560, 420, num(C.gold1), 0.22), -1e4);
    // Everything that stays put whichever way you go.
    for (const s of land.spots.values()) {
      const past = r.path.includes(s.id);
      if (isFort(s.kind)) {
        if (past && !(s.id === this.spot.id && r.phase === 'node')) this.ruins(s);
        else if (s.kind === 'boss' && s.id !== this.spot.id) this.building(s);
        else if (!past && !choices(r).includes(s.id)) this.far(s);
      } else this.furnish(s, past);
    }
  }
  private prop(k: Scenery, x: number, y: number, scale = 2): Phaser.GameObjects.Sprite {
    return this.place({ k, x, y: y / DEEP, scale }).setDepth(y);
  }
  private furnish(s: Spot, past: boolean): void {
    const { x, y } = asideAt(this.land, s);
    if (s.kind === 'shop') this.prop('wagon', x + 40, y);
    if (s.kind === 'rest') { this.prop('tent', x - 40, y - 8); this.fire(x + 86, (y + 22) / DEEP); }
    if (s.kind === 'treasure' && !past) this.put(this.add.sprite(x, y + 10, 'keep-chest').setOrigin(0.5, 1).setScale(2), y + 10);
    if (s.kind === 'event' && s.id !== this.spot.id && !past) this.prop('mailbox', x + 40, y);
  }
  /** What a fortress looks like when it is nobody's business yet. */
  private far(s: Spot): void {
    const b = fortAt(this.land, s);
    this.prop('gate', b.x, b.y, 1.4).setTint(DUSK.far);
  }
  /** The very building you would be fighting, in the very place where it stands. */
  private building(s: Spot): Phaser.GameObjects.Container {
    const r = this.r!;
    const b = fortAt(this.land, s);
    const then: RunState = here(r)?.id === s.id ? r : { ...r, path: [...r.path, s.id], phase: 'node' };
    const c = this.fortress(preview(then).blueprint, b.x, b.y, FORT, b.y);
    return c;
  }
  private ruins(s: Spot): void {
    const b = fortAt(this.land, s);
    const spots = this.land.dir === 'east' ? [[-120, -80], [40, -82], [150, -79], [-90, 40], [120, 42]] : [[-150, -10], [150, -16], [-140, -92], [146, -96]];
    spots.forEach(([dx, dy], i) => this.prop('rubble', b.x + dx, b.y + dy, this.land.dir === 'east' && i > 2 ? 1 : i % 2 ? 1.5 : 2).setFlipX(i % 2 > 0));
    if (reducedMotion() || s.id !== this.spot.id) return;
    this.time.addEvent({ delay: 420, loop: true, callback: () => {
      const p = this.add.sprite(b.x - 140 + Math.random() * 290, b.y - 60 - Math.random() * 30, 'puff-0').setScale(2).setAlpha(0.6);
      this.put(p, b.y + 200);
      p.play('puff');
      this.tweens.add({ targets: p, y: p.y - 80, alpha: 0, duration: 1100, onComplete: () => p.destroy() });
    } });
  }

  // --- what is here now -------------------------------------------------------

  /** Sets out everything that depends on where you are and what you have done. */
  private refresh(): void {
    const r = this.r!;
    const { land, spot } = this;
    this.live.forEach((o) => o.destroy());
    this.live = [];
    this.cards = [];
    this.glintAt = null;
    for (const [id, a] of this.actors) if (id.startsWith('folk') || id.startsWith('out') || id === 'goal') { a.img.destroy(); a.shadow.destroy(); a.emote?.img.destroy(); this.actors.delete(id); }
    const node = here(r);
    this.goalOpen = !!node && r.phase === 'node';
    const locked = this.goalOpen && isFort(spot.kind);
    const next = r.phase === 'node' ? node!.next : choices(r);
    this.ways = locked ? [] : land.roads.filter((q) => q.from === spot.id && next.includes(q.to));

    if (node && this.goalOpen) this.goal();
    if (node && !this.goalOpen && isFort(spot.kind)) this.evicted();
    // Every road that is not for you has something across it.
    for (const q of land.roads) if (q.to === spot.id && q.pts !== this.back) {
      // Where it joins the road you came by it is not a separate road any more.
      const apart = q.pts.filter((p, i) => i < q.pts.length * 0.74 && offRoad(this.back, p).d > 130);
      if (apart.length > 4) this.close(apart[apart.length - 1]);
    }
    if (node) this.close(this.back[Math.round(this.back.length * 0.45)], CLOSED[r.region]);
    this.signs();
    for (const q of this.ways) {
      const to = land.spots.get(q.to)!;
      if (isFort(to.kind) && to.kind !== 'boss') this.live.push(this.building(to));
      this.wayfarer(q);
    }
    // Whoever you passed on the way here is still standing there.
    if (node) { const came = land.roads.find((q) => q.pts === this.back); if (came) this.wayfarer(came, true); }
  }
  private close(p: P | undefined, look?: string): void {
    if (!p) return;
    const k = BARRIER[this.land.region];
    const s = this.prop(k, p.x, p.y + 20, 1.5);
    this.live.push(s);
    if (look) this.shut = { k, x: p.x, y: p.y, scale: 1.5, look };
  }
  private shut: Thing | null = null;
  private goal(): void {
    const { spot, land } = this;
    const r = this.r!;
    const b = asideAt(land, spot);
    if (isFort(spot.kind)) { this.setup = preview(r); this.live.push(this.building(spot)); return; }
    if (spot.kind === 'shop') this.join({ id: 'goal', key: 'peddler', name: 'Moss Tuppence', pitch: 200, ...this.at({ x: b.x - 74, y: b.y + 26 }), left: false });
    if (spot.kind === 'event') {
      const e = openEvent(r);
      const key = e.art.replace(/-idle$/, '');
      this.join({ id: 'goal', key: key === 'lord' || e.art === key ? '' : key, name: proper(e.title), pitch: 240, ...this.at({ x: b.x, y: b.y + 18 }), left: true, art: e.art });
    }
  }
  /** Those who used to live here, with their bags. */
  private evicted(): void {
    const r = this.r!;
    const b = fortAt(this.land, this.spot);
    const lines = [...EVICTED.any, ...EVICTED[r.region as 0 | 1 | 2 | 3]];
    const foes = [...new Set((preview({ ...r, phase: 'node' }).blueprint.foes).map((f) => f.kind))].filter((k) => !FOES[k].boss).slice(0, 2);
    const seats: P[] = this.land.dir === 'east' ? [{ x: this.spot.x + 60, y: this.spot.y - 62 }, { x: b.x + 10, y: b.y + 36 }] : [{ x: this.spot.x + 96, y: this.spot.y - 24 }, { x: this.spot.x - 104, y: this.spot.y - 44 }];
    foes.forEach((key, i) => {
      const text = deal(r, 'evicted', `${this.spot.id}/${i}`, lines, (t) => t)!;
      this.join({ id: `out${i}`, key, name: 'Somebody with no roof', pitch: 260 + i * 90, talk: text, ...this.at(seats[i]), left: true });
      this.live.push(this.prop('luggage', seats[i].x + 46, seats[i].y + 2, 1));
    });
    const ruin = ruinScene(r, save.story);
    if (!ruin) return;
    const p = this.land.dir === 'east' ? { x: this.spot.x + 210, y: this.spot.y + 6 } : { x: this.spot.x, y: this.spot.y - 130 };
    this.glintAt = { p, id: ruin };
    const s = this.put(this.add.sprite(p.x, p.y, 'star').setOrigin(0.5, 1).setScale(2), p.y);
    if (!reducedMotion()) this.tweens.add({ targets: s, scale: 2.8, alpha: 0.6, duration: 380, yoyo: true, repeat: -1 });
    this.live.push(s);
  }
  /** Somebody on the road, if there is anybody left you have not met. */
  private wayfarer(q: Road, only = false): void {
    const r = this.r!;
    if (r.mode === 'daily') return;
    const n = feelings(save.story);
    const list = FOLK[r.region].filter((f) => (f.needs ?? 0) <= n && n <= (f.until ?? 9));
    const spot = `${q.from}-${q.to}`;
    if (only && !(`folk@${r.loop}/${r.region}/${spot}` in r.dealt)) return;
    const f = deal<Folk>(r, 'folk', spot, list, (t) => t.name + t.text, false);
    if (!f) return;
    const p = q.pts[Math.round(q.pts.length * (isFort(this.land.spots.get(q.from)!.kind) ? 0.8 : 0.62))];
    const at = this.land.dir === 'east' ? { x: p.x, y: p.y - 34 } : { x: p.x + 40, y: p.y };
    this.join({ id: `folk${spot}`, key: f.key, name: f.name, pitch: f.pitch, talk: f.text, ...this.at(at), left: true }).again = f.again;
  }
  /** One signpost where each road sets off, saying where it goes. */
  private signs(): void {
    const { land } = this;
    const r = this.r!;
    for (const q of this.ways) {
      const { kind } = r.map[q.to];
      const split = this.ways.length > 1;
      const p = q.pts[Math.round(q.pts.length * (split ? 0.46 : 0.34))];
      const at = land.dir === 'east' ? { x: p.x, y: p.y - 42 } : { x: p.x + 66, y: p.y + 14 };
      const { key } = ensureScenery(this, 'sign');
      const sign = this.put(this.add.sprite(at.x, at.y, key).setOrigin(0.5, 1).setScale(2), at.y);
      const icon = this.put(pic(this, at.x - 4, at.y - 68, `node-${kind}`, 42), at.y + 1);
      const board = this.add.graphics();
      const t = label(this, 0, 0, `${ROAD[kind]}\n${ROAD_NOTE[kind]}`, 2, C.gold0);
      const w = t.width + 24;
      box(board, 0, 0, w, 58, { edge: C.gold1 });
      t.setPosition(12, 9);
      const card = this.put(this.add.container(at.x - w / 2, at.y - 156, [board, t]).setVisible(false), 2e5);
      const rest = icon.scale;
      if (!reducedMotion()) this.tweens.add({ targets: icon, y: icon.y - 6, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
      this.live.push(sign, icon, card);
      this.cards.push({ road: q, at: p, show: (on) => { card.setVisible(on); icon.setScale(on ? rest * 1.25 : rest); } });
    }
  }

  // --- arriving, and looking round ----------------------------------------------

  protected override free(entering = false): void {
    super.free(entering);
    if (!entering) return;
    this.refresh();
    const r = this.r!;
    this.furniture(r);
    this.greet();
    if (!r.path.length) void this.arrival();
  }
  private greet(): void {
    const { spot } = this;
    const r = this.r!;
    if (spot.kind !== 'start' && !this.goalOpen) return;
    const t = centred(this, VIEW_W / 2, 74, spot.kind === 'start' ? proper(REGIONS[r.region].name) : ROAD[spot.kind], spot.kind === 'start' ? 5 : 3, C.gold1).setAlpha(0);
    this.tweens.add({ targets: t, alpha: 1, duration: 350, yoyo: true, hold: spot.kind === 'start' ? 3000 : 1300, onComplete: () => t.destroy() });
  }
  /** The first look at a new country runs from its far end, along the roads, back to you. */
  private async arrival(): Promise<void> {
    if (reducedMotion()) return;
    const { land } = this;
    const pts: P[] = [];
    let at = [...land.spots.values()].find((s) => s.kind === 'boss')!;
    pts.push(fortAt(land, at));
    while (at.id !== START) {
      const roads = land.roads.filter((q) => q.to === at.id);
      const q = roads[Math.floor(roads.length / 2)];
      pts.push(...[...q.pts].reverse().filter((_, i) => i % 7 === 0));
      at = land.spots.get(q.from)!;
    }
    this.busy = true;
    this.letterbox(true);
    this.lordHidden(true);
    const skip = button(this.m, 846, 4, 106, 40, { label: 'SKIP', tone: 'quiet', onPress: () => this.endTour() });
    await new Promise<void>((done) => { this.tour = { pts, t: 0, ms: 6200, done }; });
    skip.destroy();
    this.letterbox(false);
    this.lordHidden(false);
    // And then everybody walks in.
    const s = this.spot;
    const from = land.entry[Math.round(land.entry.length * 0.45)];
    this.lord.x = from.x;
    this.lord.y = from.y / DEEP;
    this.gather(this.lord.x, this.lord.y);
    this.busy = false;
    this.walkTo = { ...this.at(s), then: null };
  }
  private lordHidden(on: boolean): void { for (const a of [this.lord, ...this.party]) { a.img.setVisible(!on); a.shadow.setVisible(!on); } }
  private endTour(): void { const t = this.tour; this.tour = null; t?.done(); }
  protected override action(): void {
    if (this.tour) return this.endTour();
    super.action();
  }
  protected override gather(x: number, y: number): void {
    // They come up the road behind him, the way he came.
    const n = (this.party.length + 2) * GAP;
    const pts = [...this.back.slice(0, -1), { x, y: y * DEEP }];
    if (inYard(this.spot, { x, y: y * DEEP }) === false) { const near = offRoad(this.back, { x, y: y * DEEP }).i; pts.length = 0; pts.push(...this.back.slice(0, near + 1), { x, y: y * DEEP }); }
    const out: P[] = [{ x, y }];
    let i = pts.length - 1;
    let p = pts[i];
    while (out.length < n) {
      const to = pts[i - 1];
      if (!to) { out.unshift({ x: out[0].x - (this.land.dir === 'east' ? TRAIL : 0), y: out[0].y + (this.land.dir === 'east' ? 0 : TRAIL / DEEP) }); continue; }
      const d = Math.hypot(to.x - p.x, to.y - p.y);
      if (d <= TRAIL) { i--; p = to; continue; }
      p = { x: p.x + ((to.x - p.x) / d) * TRAIL, y: p.y + ((to.y - p.y) / d) * TRAIL };
      out.unshift({ x: p.x, y: p.y / DEEP });
    }
    this.trail = out;
    this.party.forEach((a, k) => { const q = this.behind(k); a.x = q.x; a.y = q.y; a.left = false; });
  }
  protected override muster(): void {
    super.muster();
    this.lord.y = this.spot.y / DEEP;
    this.gather(this.lord.x, this.lord.y);
  }

  protected override look(now = false): void {
    const { eye, land } = this;
    const ms = this.game.loop.delta;
    let want: { x: number; y: number; z: number };
    if (this.tour) {
      const t = this.tour;
      t.t = Math.min(1, t.t + Math.min(ms, 50) / t.ms);
      const u = t.t * t.t * (3 - 2 * t.t) * (t.pts.length - 1);
      const i = Math.min(t.pts.length - 2, Math.floor(u));
      const [a, b] = [t.pts[i], t.pts[i + 1]];
      want = { x: a.x + (b.x - a.x) * (u - i), y: a.y + (b.y - a.y) * (u - i) - 40, z: 0.75 };
      now = t.t < 0.02;
      if (t.t >= 1) this.endTour();
    } else {
      const f = this.feet;
      // Standing at a fork, he takes a step back to see all of it.
      const fork = this.ways.length > 1 && !this.busy && this.cards.some((c) => land.dir === 'east' ? c.at.x + 60 > f.x : c.at.y - 60 < f.y);
      const wide = this.ways.length > 3 ? 0.64 : 0.75;
      const lead = fork ? 200 : 90;
      want = land.dir === 'east' ? { x: f.x + lead, y: f.y - 30, z: fork ? wide : 1 } : { x: f.x, y: f.y - lead * 0.75, z: fork ? wide : 1 };
      if (this.busy) want.y -= 90;
    }
    const k = now ? 1 : Math.min(1, ms / (this.tour ? 120 : 260));
    eye.z += (want.z - eye.z) * (now ? 1 : Math.min(1, ms / 420));
    if (Math.abs(eye.z - want.z) < 0.004) eye.z = want.z;
    const [hw, hh] = [VIEW_W / 2 / eye.z, VIEW_H / 2 / eye.z];
    eye.x += (Math.max(hw, Math.min(land.w - hw, want.x)) - eye.x) * k;
    eye.y += (Math.max(hh - 46 / eye.z, Math.min(land.h - hh, want.y)) - eye.y) * k;
    const [x, y] = [Math.round(VIEW_W / 2 - eye.x * eye.z), Math.round(VIEW_H / 2 - eye.y * eye.z)];
    this.stage.setPosition(x, y).setScale(eye.z);
    this.under.setPosition(x, y).setScale(eye.z);
    this.deep.setTilePosition(Math.round(eye.x * 0.3) + (land.region === 2 ? Math.round(this.clock * 7) : 0), Math.round(eye.y * 0.3) + (land.region === 2 ? Math.round(Math.sin(this.clock) * 3) : 0));
    this.lantern.setPosition(this.lord.x, this.fy(this.lord.y) - 10).setVisible(!this.tour);
  }

  // --- walking ----------------------------------------------------------------

  private open(p: P): boolean {
    if (inYard(this.spot, p, 0.94)) return true;
    if (this.ways.some((q) => offRoad(q.pts, p).d < WIDE - 6)) return true;
    // A little of the road you came by, as far as the barrier.
    const b = offRoad(this.back, p);
    return b.d < WIDE - 6 && b.i > this.back.length * (this.spot.id === START ? 0.3 : 0.5);
  }
  protected override confine(l: Actor, from: P): void {
    const was = { x: from.x, y: this.fy(from.y) };
    const to = { x: l.x, y: this.fy(l.y) };
    if (this.open(to) || !this.open(was)) return;
    // Slides along the edge instead of stopping dead.
    const step = Math.hypot(to.x - was.x, to.y - was.y);
    const a = Math.atan2(to.y - was.y, to.x - was.x);
    for (const turn of [0.35, -0.35, 0.7, -0.7, 1.05, -1.05, 1.35, -1.35]) {
      const p = { x: was.x + Math.cos(a + turn) * step, y: was.y + Math.sin(a + turn) * step };
      if (this.open(p)) { l.x = p.x; l.y = p.y / DEEP; return; }
    }
    l.x = from.x;
    l.y = from.y;
    if (this.walkTo && !this.walkTo.then) this.walkTo = null;
  }
  protected override edges(): void {
    const f = this.feet;
    // Only the nearest sign speaks up.
    const far = this.cards.map((c) => Math.hypot(c.at.x - f.x, c.at.y - f.y));
    this.cards.forEach((c, i) => c.show(!(this.near && this.near.rank > 2) && far[i] < 150 && far[i] === Math.min(...far)));
    if (this.glintAt && Math.hypot(f.x - this.glintAt.p.x, f.y - this.glintAt.p.y) < 52) {
      const { id } = this.glintAt;
      this.leaving = true;
      audio.reveal(1);
      return go(this, 'world', { scene: id });
    }
    if (this.goalOpen && isFort(this.spot.kind)) {
      const past = this.land.dir === 'east' ? f.x > this.spot.x + 20 : f.y < this.spot.y - 8;
      if (past) return void this.arriveAt();
    }
    for (const q of this.ways) { const s = this.land.spots.get(q.to)!; if (inYard(s, f, 0.8)) return this.enter(q); }
  }
  /** One foot in the next clearing, and there is no going back. */
  private enter(q: Road): void {
    const r = this.r!;
    // Walking straight past a shop or a stranger is allowed.
    if (r.phase === 'node') leaveNode(r);
    if (!enterNode(r, q.to)) return;
    this.spot = this.land.spots.get(q.to)!;
    this.back = q.pts;
    if (pendingScene(r, save.story)) { this.leaving = true; return route(this); }
    autosave();
    audio.knock();
    this.refresh();
    this.top?.retitle(this.barTitle(r));
    this.greet();
    this.route = [];
    // He finishes his step into the clearing.
    if (!Object.values(this.keys).some(Boolean) && !this.held) this.walkTo = { ...this.at(this.land.dir === 'east' ? { x: this.spot.x - 34, y: this.spot.y } : { x: this.spot.x, y: this.spot.y + 30 }), then: null };
  }
  /** A press on the ground becomes a walk along the roads, bends and all. */
  protected override aim(p: Phaser.Input.Pointer, fresh: boolean): void {
    this.route = [];
    super.aim(p, fresh);
    if (!this.walkTo || !fresh) return;
    const goal = { x: this.walkTo.x, y: this.fy(this.walkTo.y) };
    const { then } = this.walkTo;
    const me = this.feet;
    const near = (q: P) => this.ways.map((w) => ({ w, ...offRoad(w.pts, q) })).sort((a, b) => a.d - b.d)[0];
    const to = inYard(this.spot, goal) ? null : near(goal);
    const from = inYard(this.spot, me) ? null : near(me);
    const path: P[] = [];
    if (from && from.w !== to?.w) for (let i = from.i; i > 3; i -= 2) path.push(from.w.pts[i]);
    if (to) {
      const start = from?.w === to.w ? from.i : 3;
      const dir = Math.sign(to.i - start);
      for (let i = start + dir * 2; dir && (to.i - i) * dir > 0; i += dir * 2) path.push(to.w.pts[i]);
    }
    if (!path.length) return;
    this.route = [...path, goal];
    this.step(then);
  }
  private step(then: (() => void) | null): void {
    const p = this.route.shift();
    if (!p) { then?.(); return; }
    this.walkTo = { ...this.at(p), then: this.route.length ? () => this.step(then) : then };
  }

  // --- things to do -----------------------------------------------------------

  protected override targets(): Target[] {
    const out: Target[] = [];
    const f = this.feet;
    for (const a of this.actors.values()) {
      if (a.id === 'gloam' || a.id === 'goal') continue;
      const mate = this.party.includes(a);
      if (!mate && !a.talk) continue;
      out.push({ x: a.x, y: a.y, reach: mate ? 40 : 78, rank: mate ? 0 : 3, top: this.fy(a.y) - a.img.displayHeight, act: () => void (mate ? this.chat(a) : this.converse(a)) });
    }
    if (this.goalOpen && !isFort(this.spot.kind)) { const b = asideAt(this.land, this.spot); out.push({ x: b.x, y: (b.y + 30) / DEEP, reach: 130, rank: 4, top: b.y - 150, act: () => void this.arriveAt() }); }
    for (const t of [...this.land.things, ...(this.shut ? [this.shut] : [])]) {
      if (!t.look || Math.abs(t.x - f.x) > 520 || Math.abs(t.y - f.y) > 460) continue;
      const s = sizeOf(t.k);
      // You look at things from the road, wherever that is nearest.
      const y = Math.abs(t.y - f.y) < 118 || (t.y > f.y && t.y - s.h * t.scale < f.y + 70) ? f.y : t.y;
      out.push({ x: t.x, y: y / DEEP, reach: s.w * t.scale * 0.5 + (this.land.dir === 'north' ? 74 : 26), rank: 1, top: Math.max(t.y - s.h * t.scale, this.eye.y - 170), act: () => void this.inspect(t) });
    }
    return out;
  }
  protected override async converse(a: Actor): Promise<void> {
    if (this.busy || this.leaving) return;
    const r = this.r!;
    const text = a.talk!;
    // Nobody says the same thing twice in one day.
    if (metOn(r, text)) { a.left = a.x > this.lord.x; await this.act(parse(a.again ?? '> They have said all that they wanted to say.'), a.id); return this.free(); }
    hear(r, text);
    await super.converse(a);
    autosave();
  }
  /** You have reached the thing this place is about. */
  private async arriveAt(): Promise<void> {
    const r = this.r!;
    const { kind } = this.spot;
    if (!this.goalOpen || this.busy || this.leaving) return;
    const say = async (pack: string, list: readonly string[]) => { const t = deal(r, pack, String(this.spot.id), list, (x) => x)!; hear(r, t); await this.act(parse(t), 'goal'); };
    if (isFort(kind)) {
      if (!this.actors.get('goal')) this.guard();
      if (kind === 'boss') await this.act(parse(REMATCH[r.region]), 'goal');
      else if (kind === 'elite') await say('elite', ELITES);
      else await say('guard', GUARDS[r.region]);
      return this.battle();
    }
    if (r.mode !== 'daily' && !r.shop && !(kind === 'event' && r.phase !== 'node')) {
      if (kind === 'shop') await say('moss', PEDDLER);
      if (kind === 'rest') await say('camp', CAMPSITE);
      if (kind === 'treasure') await say('case', TREASURE);
      if (kind === 'event') await say('odd', STRANGER);
    }
    this.leaving = true;
    visit(this);
  }
  /** Somebody comes out to see what you want. */
  private guard(): void {
    const r = this.r!;
    const { kind } = this.spot;
    const kinds = this.setup!.blueprint.foes.map((f) => f.kind);
    const key: FoeKind = kind === 'boss' ? REGIONS[r.region].boss : kinds.find((k) => !FOES[k].boss && k !== 'goose') ?? kinds[0];
    const at = this.land.dir === 'east' ? { x: this.spot.x + 104, y: this.spot.y + 4 } : { x: this.spot.x + 92, y: this.spot.y - 34 };
    const a = this.join({ id: 'goal', key, name: kind === 'boss' ? CAST[(['reginald', 'appraiser', 'escrow', 'aldous'] as const)[r.region]].name : `A ${FOES[key].name.toLowerCase()} on guard`.replace('A a', 'An a').replace('A e', 'An e'), pitch: 200 + (hash(r.seed, r.path.length) % 220), ...this.at(at), left: true });
    this.showEmote(a, 'alarm');
    audio.hero('gasp', a.pitch);
  }
  /** Development only: strides on without stopping to look at anything. */
  override march(): void {
    if (this.tour) return this.endTour();
    if (this.box.asking) return this.box.choose(Math.floor(Math.random() * 2));
    if (this.busy) { this.box.press(); return; }
    if (this.leaving || this.walkTo) return;
    if (this.goalOpen) { if (isFort(this.spot.kind) || Math.random() < 0.7) return void this.arriveAt(); }
    if (this.glintAt && Math.random() < 0.6) { this.walkTo = { ...this.at(this.glintAt.p), then: null }; return; }
    const q = this.ways[Math.floor(Math.random() * this.ways.length)];
    if (!q) return;
    const me = this.feet;
    const i = inYard(this.spot, me) ? 2 : offRoad(q.pts, me).i;
    this.route = [...q.pts.slice(i).filter((_, k) => k % 2 === 1), this.land.spots.get(q.to)!];
    this.step(null);
  }
}
