/**
 * Small maps, one loaded at a time, joined by their edges and their doors. Plain data; nothing here draws.
 *
 * Lantern Row (the start of the Toll Marches) is built by hand, room by room. Every other stop still uses one of four
 * plain patterns at the bottom of this file, until its turn comes.
 */
import { SOLID, type Face, type Paper } from '../art/ground';
import type { Scenery } from '../art/world';
import { makeRng } from '../sim/rng';
import { LOOKS } from '../story/folk';
import { ROW, SEE, type Quest, type Seen, type Villager } from '../story/row';
import { sizeOf, THEMES } from './rooms';

/** One square of a map on the screen. */
export const SQ = 48;
export type Side = 'n' | 'e' | 's' | 'w';
export type Way = 'n' | 'e' | 's';
export interface P { x: number; y: number }

/** A gap in the edge of a map. "to" is another map's door as "map#door", or "way:e" for the road on to the next stop, or "back". */
export interface Exit { id: string; side: Side; at: number; to: string }
/** A door in a wall. x and y are where you stand to use it. */
export interface Door { id: string; x: number; y: number; to: string }
export interface Prop { k: Scenery; x: number; y: number; scale: number; flip?: boolean; look?: string; /** Half the width and the whole depth of what you bump into. */ solid?: [number, number]; flat?: boolean; glow?: boolean }
export interface House { x: number; y: number; face: Face }
export interface Look { x: number; y: number; reach: number; top: number; text: string }
export interface Soul { id: string; who: Villager; x: number; y: number; left: boolean; when?: (q: Quest) => boolean }
export interface Place {
  id: string; name: string; region: number; paper?: Paper;
  cells: string[]; exits: Exit[]; doors: Door[]; props: Prop[]; houses: House[]; looks: Look[]; souls: Soul[];
  portal?: { x: number; y: number; broken: boolean };
  /** Where the business of this place is, if it has any. */
  goal?: P;
  /** Where people the game chooses may stand. */
  seats: P[];
  sails?: P;
  /** Played the first time that anybody ever sees it. */
  first?: string;
}

/** Draws a map with a few broad strokes. Everything starts as wood; x and y are in squares. */
class Sketch {
  private g: string[][];
  readonly p: Place;
  constructor(id: string, name: string, region: number, readonly cols: number, readonly rows: number, paper?: Paper) {
    this.g = Array.from({ length: rows }, () => Array.from({ length: cols }, () => (paper ? ' ' : '#')));
    this.p = { id, name, region, paper, cells: [], exits: [], doors: [], props: [], houses: [], looks: [], souls: [], seats: [] };
  }
  /** Fills a box, corners included. With "round", the corners are cut off so that it does not look like a box. */
  fill(c: string, x0: number, y0: number, x1: number, y1: number, round = 0): this {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const [dx, dy] = [Math.min(x - x0, x1 - x), Math.min(y - y0, y1 - y)];
      if (dx + dy >= round && this.g[y]?.[x] !== undefined) this.g[y][x] = c;
    }
    return this;
  }
  grass(x0: number, y0: number, x1: number, y1: number, round = 2): this { return this.fill('.', x0, y0, x1, y1, round); }
  /** A road through these corners, this many squares across, with grass beside it. */
  road(pts: [number, number][], wide = 3, verge = 1): this {
    for (const [c, half] of [['.', verge], ['=', 0]] as const) for (let i = 1; i < pts.length; i++) {
      const [[ax, ay], [bx, by]] = [pts[i - 1], pts[i]];
      for (let y = Math.min(ay, by) - half; y < Math.max(ay, by) + wide + half; y++) for (let x = Math.min(ax, bx) - half; x < Math.max(ax, bx) + wide + half; x++) {
        const q = this.g[y]?.[x];
        if (q !== undefined && (c === '=' ? q !== '+' : q === '#')) this.g[y][x] = c;
      }
    }
    return this;
  }
  exit(id: string, side: Side, at: number, to: string): this { this.p.exits.push({ id, side, at: at * SQ, to }); return this; }
  prop(k: Scenery, x: number, y: number, more: Partial<Prop> = {}): this {
    const s = sizeOf(k);
    this.p.props.push({ k, x: Math.round(x * SQ), y: Math.round(y * SQ), scale: 2, solid: [Math.min(s.w * 0.62, 70), 26], ...more });
    return this;
  }
  /** Something small or flat, which nobody bumps into. */
  bit(k: Scenery, x: number, y: number, more: Partial<Prop> = {}): this { return this.prop(k, x, y, { solid: undefined, ...more }); }
  look(text: string, x: number, y: number, reach = 60, top = 120): this { this.p.looks.push({ x: x * SQ, y: y * SQ, reach, top: y * SQ - top, text }); return this; }
  /** The front of a house: its left edge and the line it stands on. Either the door opens, or there is something to see. */
  house(x: number, y: number, face: Omit<Face, 'panes'> & { panes?: number[] }, door: { id: string; to: string } | { see: string }): this {
    const { w } = face;
    const panes = face.panes ?? (face.door < w / 2 ? [w - 1.8, face.door - 1.9] : [0.9, face.door + 1.9]).filter((t) => t > 0.2 && t < w - 1.2);
    this.fill('#', x, y - 3, x + w - 1, y - 1);
    this.p.houses.push({ x: x * SQ, y: y * SQ, face: { ...face, panes } });
    const at = (x + face.door + 0.5) * SQ;
    if ('id' in door) this.p.doors.push({ id: door.id, x: at, y: y * SQ + 14, to: door.to });
    else this.p.looks.push({ x: at, y: y * SQ + 22, reach: 58, top: y * SQ - 96, text: door.see });
    return this;
  }
  soul(id: string, who: Villager, x: number, y: number, left = true, when?: Soul['when']): this { this.p.souls.push({ id, who, x: x * SQ, y: y * SQ, left, when }); return this; }
  seat(x: number, y: number): this { this.p.seats.push({ x: x * SQ, y: y * SQ }); return this; }
  /** Trees and bushes on open ground, a square clear of anything that matters. */
  plant(rng: () => number, kinds: readonly Scenery[], n: number, looks: Set<string>, max = 4): this {
    const count = new Map<Scenery, number>();
    for (let tries = 0, done = 0; tries < 700 && done < n; tries++) {
      const k = kinds[Math.floor(rng() * kinds.length)];
      if ((count.get(k) ?? 0) >= (COMMON.has(k) ? max : 1)) continue;
      const s = sizeOf(k);
      const half = Math.ceil(s.w / SQ + 0.2);
      const [x, y] = [2 + Math.floor(rng() * (this.cols - 4)), 4 + Math.floor(rng() * (this.rows - 6))];
      let ok = true;
      for (let j = -Math.min(2, Math.ceil((s.h * 2) / SQ) - 1); j <= 1 && ok; j++) for (let i = -half; i <= half && ok; i++) ok = this.g[y + j]?.[x + i] === '.';
      const [px, py] = [(x + 0.5) * SQ, (y + 0.9) * SQ];
      const far = (q: P, d: number) => Math.abs(q.x - px) > d + s.w && Math.abs(q.y - py) > 0 ? true : Math.hypot(q.x - px, (q.y - py) * 1.2) > d + s.w * 0.8;
      if (!ok || !this.p.props.every((q) => far(q, 70)) || ![...this.p.seats, ...(this.p.goal ? [this.p.goal] : []), ...this.p.souls].every((q) => far(q, 120))) continue;
      const look = LOOKS[k]?.find((t) => !looks.has(t));
      if (look) looks.add(look);
      count.set(k, (count.get(k) ?? 0) + 1);
      this.prop(k, x + 0.5, y + 0.9, { look, flip: !['stall', 'banner', 'cabinet', 'booth'].includes(k) && rng() < 0.4 });
      done++;
    }
    return this;
  }
  done(): Place { this.p.cells = this.g.map((l) => l.join('')); return this.p; }
}
/** Things there can be several of without anybody wondering. */
const COMMON = new Set<Scenery>(['oak', 'maple', 'bush', 'pine', 'hedge', 'topiary', 'icicle', 'barrel', 'crates', 'fence']);
const see = (k: Seen): { look: string } => ({ look: SEE[k] });

// --- Lantern Row ------------------------------------------------------------

const HAND: Record<string, () => Place> = {
  /** Down from the castle. The carts went this way in a hurry. */
  road: () => {
    const s = new Sketch('road', 'The Castle Road', 0, 40, 18);
    s.grass(3, 5, 17, 12, 3).grass(20, 4, 36, 13, 4).road([[0, 8], [14, 8], [14, 9], [40, 9]]);
    s.exit('castle', 'w', 9.5, 'shut').exit('row', 'e', 10.5, 'row#road');
    s.bit('slipper', 9, 7.6, see('slipper')).bit('candles', 16.2, 7.4, { ...see('candle'), solid: [14, 14], glow: true });
    s.prop('handcart', 24.5, 7.2, { ...see('handcart'), solid: [96, 30] }).bit('portrait', 28.6, 13.7, { ...see('portrait'), scale: 1.5, solid: [30, 20] });
    s.prop('oak', 7.5, 6.6).prop('maple', 33, 6.8).bit('bush', 11, 13).bit('bush', 21.6, 14).prop('milestone', 4.6, 12.6, { look: '> A milestone. "TO THE CASTLE, 4. TO ANYWHERE ELSE, ASK."' });
    s.prop('sign', 35.8, 8.2, { ...see('sign'), solid: [16, 14] });
    return s.done();
  },

  /** Seven windows, seven lights, and one man with a ladder. */
  row: () => {
    const s = new Sketch('row', 'Lantern Row', 0, 54, 32);
    s.grass(3, 7, 50, 15, 2).grass(7, 23, 40, 28, 2).grass(14, 15, 19, 24, 0).grass(33, 15, 38, 24, 0);
    s.road([[0, 11], [51, 11], [51, 12], [54, 12]]).road([[15, 13], [15, 24], [36, 24], [36, 32]]).road([[34, 0], [34, 11]]).road([[34, 13], [34, 24]], 2);
    s.exit('road', 'w', 12.5, 'road#row').exit('orchard', 'n', 35.5, 'orchard#row').exit('toll', 'e', 13.5, 'toll#row').exit('mill', 's', 37.5, 'mill#row');
    s.house(4, 8, { w: 5, door: 3, paint: 'green', roof: 'thatch', wall: 'cream', lamp: true }, { see: SEE.knock });
    s.house(12, 8, { w: 7, door: 3, paint: 'red', roof: 'thatch', wall: 'cream', lamp: true, panes: [0.9, 5] }, { id: 'pardoe', to: 'pardoe#out' });
    s.house(23, 8, { w: 6, door: 2, paint: 'blue', roof: 'slate', wall: 'cream', lamp: true }, { id: 'nan', to: 'nan#out' });
    s.house(40, 8, { w: 7, door: 4, paint: 'plain', roof: 'tile', wall: 'stone', lamp: true, boarded: true }, { see: SEE.baker });
    s.house(9, 24, { w: 5, door: 2, paint: 'barn', roof: 'slate', wall: 'board', lamp: true, panes: [0.2] }, { id: 'barn', to: 'barn#out' });
    s.house(20, 24, { w: 5, door: 1, paint: 'plain', roof: 'slate', wall: 'stone' }, { see: SEE.hob });
    s.house(27, 24, { w: 5, door: 3, paint: 'green', roof: 'tile', wall: 'cream', lamp: true }, { see: SEE.small });
    // The seventh window. Whoever lived here could not bear to look out of the others.
    s.house(46, 18, { w: 5, door: 1, paint: 'red', roof: 'thatch', wall: 'cream', lamp: true, boarded: true }, { see: '> The shutters have been painted on the inside, with a view. It is mostly hills, and there are no booths in it at all.' });
    s.grass(44, 18, 51, 20, 1).road([[46, 14], [46, 18]], 2, 1);
    s.prop('well', 22.5, 14.9, see('well')).prop('jars', 24.1, 25.1, { ...see('jars'), solid: [44, 12] }).bit('table', 28.4, 25.3, { scale: 1, solid: [22, 12] });
    s.prop('cart', 9.6, 15.4, { look: '> Turnips. Nobody had the heart to sell them, and nobody had the time to eat them.' }).prop('lamp', 31, 10.5, { solid: [12, 12], glow: true }).prop('lamp', 12, 10.6, { solid: [12, 12], glow: true });
    s.prop('fence', 42, 15.9).prop('fence', 39.4, 15.9).prop('hay', 10, 28.4, { look: LOOKS.hay![0] }).prop('hay', 7.9, 27).prop('oak', 28.5, 15.8).bit('bush', 18.6, 9.5).bit('bush', 48.4, 10).prop('maple', 30.8, 28.4).bit('bush', 21, 28.6).prop('mailbox', 30.2, 9.2, { solid: [10, 10], look: '> Four letters, all to the same house, and all from the same hand. "WE ARE NEARLY THERE." "WE ARE NEARLY THERE." "WE ARE THERE." "IT IS NOT LIKE HOME."' });
    s.soul('hob', ROW.hob, 26.4, 10.6, true);
    s.p.first = 'row';
    return s.done();
  },

  pardoe: () => {
    const s = room('pardoe', 'The Pardoes\' house', 15, 11, 'cosy', 'row#pardoe');
    s.prop('longtable', 6.6, 6.7, { ...see('table'), solid: [108, 26] }).prop('coldstove', 2.6, 3.6, see('stove')).prop('bed', 12, 4.7, { ...see('bed'), solid: [62, 50] });
    s.bit('marks', 9.9, 3.1, { look: SEE.marks, solid: [10, 6] }).bit('pane', 5.2, 2.6).prop('shelf', 7.4, 3.5, { solid: [60, 20] });
    s.bit('rug', 7.4, 8.4, { flat: true });
    return s.done();
  },
  nan: () => {
    const s = room('nan', 'The blue door', 14, 11, 'cosy', 'row#nan');
    s.prop('woolshelf', 3, 3.6, { ...see('wool'), solid: [62, 20] }).bit('pane', 5.8, 2.6, see('window')).prop('stove', 8.6, 3.6, see('nanstove')).prop('bed', 11.4, 4.7, { look: '> One bed. It has been made up for two, on the side that nobody sleeps on.', solid: [62, 50] });
    s.bit('rug', 6.6, 7.4, { flat: true }).prop('lantern', 5.2, 4, { ...see('nanlamp'), solid: [14, 12], glow: true });
    s.soul('nan', ROW.nan, 6, 6.6, false).soul('ivy', ROW.ivyIn, 7.6, 6.6, true, (q) => q.now('told') || q.ever('told'));
    return s.done();
  },
  barn: () => {
    const s = room('barn', 'The barn', 17, 12, 'barn', 'row#barn');
    s.fill(':', 1, 3, 6, 9).fill(':', 11, 3, 15, 7);
    s.prop('cow', 12.6, 5.6, { ...see('cow'), solid: [66, 24] }).prop('hay', 2.8, 4.6, { look: LOOKS.hay![0] }).prop('hay', 4.9, 4.2).prop('crates', 15, 4.4, { solid: [58, 30] }).bit('barrel', 2.2, 9.2, { solid: [22, 18] });
    s.bit('table', 6.6, 9.7, { ...see('crusts'), scale: 1, solid: [22, 12] });
    s.soul('pip', ROW.pip, 10, 6, true);
    return s.done();
  },

  /** Three booths. Only one of them has anybody in it. */
  toll: () => {
    const s = new Sketch('toll', 'Toll Lane', 0, 48, 20);
    s.grass(4, 5, 22, 13, 3).grass(24, 6, 44, 15, 3).road([[0, 9], [23, 9], [23, 11], [48, 11]]);
    s.exit('row', 'w', 10.5, 'row#toll').exit('on', 'e', 12.5, 'way:e');
    s.prop('booth', 11, 8.6, { ...see('booth1'), glow: true, solid: [52, 26] }).prop('booth', 24.6, 9.8, { ...see('booth2'), solid: [52, 26] }).prop('crates', 36.6, 10.4, { ...see('booth3'), solid: [62, 30] });
    s.prop('fence', 6.4, 7.4).prop('fence', 18, 7.4).prop('scarecrow', 31.4, 8.8, { look: LOOKS.scarecrow![0], solid: [20, 14] }).fill('w', 28, 6, 34, 7).bit('bush', 15.6, 13.4).prop('oak', 19.6, 14.4).prop('maple', 41.4, 9).bit('bush', 27, 15.4).prop('milestone', 33, 15.6, { look: '> "HERE LIES THE OLD PRICE. ONE GOLD. IT WAS NOT MUCH, BUT IT WAS ENOUGH."' });
    s.soul('crisp', ROW.crisp, 12.9, 8.9, true);
    return s.done();
  },

  /** The far end of a very long two fields. */
  mill: () => {
    const s = new Sketch('mill', 'The Mill Lane', 0, 36, 34);
    s.grass(6, 3, 17, 11, 2).grass(8, 13, 32, 29, 3).road([[10, 0], [10, 18], [21, 18], [21, 26], [27, 26], [27, 34]]);
    s.exit('row', 'n', 11.5, 'row#mill').exit('on', 's', 28.5, 'way:s');
    // The bar, and all the grass on either side of it.
    s.bit('bar', 9.4, 8.6, { ...see('bar'), solid: [16, 14] }).bit('bar', 13.6, 8.6, { solid: [16, 14] });
    for (const k of [0, 1, 2]) s.bit('fence', 10.4 + k * 1.1, 8.4, { scale: 1, solid: [34, 12] });
    s.house(14, 15, { w: 5, door: 1, paint: 'green', roof: 'thatch', wall: 'cream', lamp: true }, { see: '> Ivy Tibbet\'s door is wide open. She says that it saves time, for when somebody comes.' });
    s.house(23, 18, { w: 7, door: 3, paint: 'barn', roof: 'slate', wall: 'stone', lamp: true, panes: [0.4, 5.6] }, { see: SEE.mill });
    s.fill('~', 11, 24, 17, 28, 2).prop('jars', 17.6, 16, { scale: 1, solid: [24, 10], look: '> A row of jars, with a flower in each. She has labelled them "SUNDAY", "SUNDAY", "SUNDAY".' });
    s.prop('hay', 31, 21).prop('cart', 30.4, 24.6, { look: LOOKS.cart![0] }).prop('maple', 9.6, 23.4).bit('bush', 19.4, 28.6).prop('oak', 7.6, 6.4).bit('bush', 15.6, 5).prop('fence', 24.5, 30);
    s.p.sails = { x: 26.5 * SQ, y: 21.6 * SQ };
    s.soul('ivy', ROW.ivy, 13.6, 17, true, (q) => !q.now('told') && !q.ever('told'));
    return s.done();
  },

  /** The best place there is for looking at eleven lanterns. */
  orchard: () => {
    const s = new Sketch('orchard', 'The Orchard', 0, 40, 30);
    s.grass(4, 4, 35, 24, 3).road([[8, 30], [8, 18], [27, 18], [27, 0]]);
    s.exit('row', 's', 9.5, 'row#orchard').exit('on', 'n', 28.5, 'way:n');
    for (const [x, y] of [[13, 9], [18, 9], [23, 9], [13, 14.6], [23, 14.6], [14, 24], [19.4, 24], [25, 24]]) s.prop('maple', x, y, { solid: [22, 20] });
    s.prop('stump', 18, 14.4, { ...see('stump'), solid: [40, 26] }).prop('swing', 32.5, 14, { ...see('swing'), solid: [26, 16] }).prop('scarecrow', 8, 9.6, { ...see('scarecrow'), solid: [20, 14] });
    s.prop('lantern', 6.7, 22.6, { ...see('orchard'), solid: [14, 12], glow: true }).prop('fence', 5.2, 23).prop('fence', 13, 26.2, { solid: undefined }).bit('bush', 33, 20).bit('bush', 6.2, 13);
    s.soul('goose', ROW.goose, 24.6, 17.6, true);
    return s.done();
  },
};

/** The inside of a house: a wall with things against it, a floor, and one way out at the bottom. */
function room(id: string, name: string, cols: number, rows: number, paper: Paper, out: string): Sketch {
  const s = new Sketch(id, name, 0, cols, rows, paper);
  const mid = Math.floor(cols / 2);
  s.fill('H', 1, 1, cols - 2, 2).fill(paper === 'barn' ? '_' : '_', 1, 3, cols - 2, rows - 2).fill('_', mid - 1, rows - 1, mid + 1, rows - 1);
  return s.exit('out', 's', mid + 0.5, out);
}

// --- everywhere else, for now -------------------------------------------------

export interface Stop { region: number; seed: number; /** The road you came by. */ by: Way; /** The roads that go on from here. */ ways: Way[]; kind: 'battle' | 'elite' | 'boss' | 'shop' | 'event' | 'rest' | 'treasure' | 'start' }
const NAMES = [
  { gate: 'A stronghold', yard: 'What is left', way: 'The Toll Marches' }, { gate: 'A stronghold', yard: 'What is left', way: 'The Frozen Audit' },
  { gate: 'A stronghold', yard: 'What is left', way: 'The coast' }, { gate: 'A stronghold', yard: 'What is left', way: 'The castle grounds' },
];
/** Whole buildings do not stand about in fields. */
const small = (region: number): Scenery[] => [...new Set(THEMES[region].flatMap((t) => [...t.back, ...t.front]))].filter((k) => !['cottage', 'windmill', 'lighthouse', 'igloo', 'booth', 'waterfall', 'frozenfall', 'gate', 'mailbox', 'grave', 'statue'].includes(k));

/** A wall right across the map, and one way through it. */
function gate(t: Stop): Place {
  const s = new Sketch('gate', NAMES[t.region].gate, t.region, 38, 20);
  const rng = makeRng(t.seed);
  s.grass(4, 7, 33, 16, 3).fill('M', 3, 2, 34, 6).fill('+', 14, 7, 23, 11, 2);
  if (t.by === 'n') s.road([[17, 20], [17, 12]]).exit('in', 's', 18.5, 'back');
  else s.road([[0, 13], [17, 13], [17, 12]]).exit('in', 'w', 14.5, 'back');
  s.fill('+', 17, 7, 19, 12);
  s.p.portal = { x: 18.5 * SQ, y: 7 * SQ, broken: false };
  s.p.goal = { x: 18.5 * SQ, y: 8.3 * SQ };
  for (const x of [13.4, 23.6]) s.prop('lamp', x, 7.7, { solid: [12, 12], glow: true });
  if (t.kind !== 'battle') for (const x of [10.6, 26.4]) s.prop('banner', x, 7.8, { solid: [14, 12] });
  s.seat(8, 10.4);
  return s.plant(rng, small(t.region), 10, new Set()).done();
}
/** Inside, afterwards. */
function yard(t: Stop): Place {
  const s = new Sketch('yard', NAMES[t.region].yard, t.region, 46, 24);
  const rng = makeRng(t.seed + 1);
  s.grass(4, 5, 41, 19, 2).fill('M', 3, 2, 42, 4).fill('+', 9, 6, 36, 17, 4).fill('.', 12, 13, 17, 15, 1).fill('.', 28, 7, 32, 9, 1).fill('M', 3, 5, 3, 11).fill('M', 42, 5, 42, 9);
  s.fill('+', 21, 18, 24, 23).exit('in', 's', 23, 'back');
  if (t.ways.includes('n')) s.fill('.', 11, 0, 13, 5).road([[11, 0], [11, 6]]).exit('n', 'n', 12.5, 'way:n');
  if (t.ways.includes('e')) s.fill('.', 40, 11, 42, 14).road([[36, 12], [46, 12]]).exit('e', 'e', 13.5, 'way:e');
  if (t.ways.includes('s')) s.road([[35, 15], [35, 24]]).exit('s', 's', 36.5, 'way:s');
  for (const [x, y, k] of [[17.5, 6.4, 2], [25.4, 5.9, 2], [31.6, 13.2, 1.5], [8.4, 12.2, 1.5], [38.6, 7.2, 2], [15.4, 17.8, 1.5]]) s.prop('rubble', x, y, { scale: k, flip: rng() < 0.5, solid: [44 * k, 26] });
  s.p.goal = { x: 22.5 * SQ, y: 9.6 * SQ };
  return s.seat(18.4, 11.4).seat(28, 11).done();
}
/** A wide place in the road, with something going on in it. */
function wayside(t: Stop): Place {
  const s = new Sketch('way', NAMES[t.region].way, t.region, 42, 26);
  const rng = makeRng(t.seed + 2);
  const v = t.seed % 3;
  s.grass(4, 6, 24, 19, 4).grass(18, 5 + v, 37, 20 - v, 4);
  const [mx, my] = [18 + v, 12];
  if (t.by === 'n') s.road([[8 + v, 26], [8 + v, my], [mx, my]]).exit('in', 's', 9.5 + v, 'back');
  else s.road([[0, 14], [7, 14], [7, my], [mx, my]]).exit('in', 'w', 15.5, t.kind === 'start' ? 'shut' : 'back');
  if (t.ways.includes('n')) s.road([[mx, my], [31, my], [31, 0]]).exit('n', 'n', 32.5, 'way:n');
  if (t.ways.includes('e')) s.road([[mx, my], [36, my], [36, 9 + v], [42, 9 + v]]).exit('e', 'e', 10.5 + v, 'way:e');
  // Forks are kept well apart, so that each one is a walk of its own.
  const fork = t.by === 'n' ? 24 : 12;
  if (t.ways.includes('s')) s.road([[mx, my], [fork, my], [fork, 26]]).exit('s', 's', fork + 1.5, 'way:s');
  if (v === 1 && t.region === 0) s.fill('~', 28, 15, 34, 18, 2);
  s.p.goal = { x: 17 * SQ, y: 10.4 * SQ };
  if (t.kind !== 'start') s.fill('.', 13, 8, 21, 10);
  s.seat(25.6, 16.4).seat(20, 16.6);
  if (t.kind === 'shop') s.prop('wagon', 18.6, 9.7, { solid: [96, 30] });
  if (t.kind === 'rest') s.prop('tent', 15.2, 9.6, { solid: [84, 30] });
  if (t.kind === 'event') s.prop('mailbox', 19.4, 10, { solid: [10, 10] });
  return s.plant(rng, small(t.region), 14, new Set(), 3).done();
}

/** Builds one map. Hand-made ones go by name; the others by pattern. */
export function makePlace(id: string, stop: Stop): Place {
  if (HAND[id]) return HAND[id]();
  if (id.startsWith('gate')) return gate(stop);
  if (id.startsWith('yard')) return yard(stop);
  return wayside(stop);
}
export const HAND_MADE = Object.keys(HAND);
/** The map at the end of Lantern Row from which each road goes on. */
export const ROW_ENDS: Record<Way, string> = { n: 'orchard#on', e: 'toll#on', s: 'mill#on' };

// --- getting about ------------------------------------------------------------

/** Where you stand when you come in by a door or an edge, and which way you were walking. */
export function arrival(p: Place, id: string): P & { dx: number; dy: number } {
  const [w, h] = [p.cells[0].length * SQ, p.cells.length * SQ];
  const d = p.doors.find((q) => q.id === id);
  if (d) return { x: d.x, y: d.y + 24, dx: 0, dy: 1 };
  const e = p.exits.find((q) => q.id === id) ?? p.exits[0];
  if (e.side === 'w') return { x: 66, y: e.at, dx: 1, dy: 0 };
  if (e.side === 'e') return { x: w - 66, y: e.at, dx: -1, dy: 0 };
  if (e.side === 'n') return { x: e.at, y: 74, dx: 0, dy: 1 };
  return { x: e.at, y: h - 40, dx: 0, dy: -1 };
}
/** The middle of a gap, just past the edge of the map. */
export function beyond(p: Place, e: Exit): P {
  const [w, h] = [p.cells[0].length * SQ, p.cells.length * SQ];
  return e.side === 'w' ? { x: -6, y: e.at } : e.side === 'e' ? { x: w + 6, y: e.at } : e.side === 'n' ? { x: e.at, y: 8 } : { x: e.at, y: h + 8 };
}

/** Half the width of a pair of feet, and how deep they are. */
const FOOT = { w: 13, h: 12 };
export class Ground {
  readonly w: number; readonly h: number;
  private solids: { x0: number; x1: number; y0: number; y1: number }[];
  private memo = new Map<number, boolean>();
  constructor(readonly place: Place) {
    this.w = place.cells[0].length * SQ;
    this.h = place.cells.length * SQ;
    this.solids = place.props.filter((q) => q.solid).map((q) => ({ x0: q.x - q.solid![0], x1: q.x + q.solid![0], y0: q.y - q.solid![1], y1: q.y + 2 }));
    if (place.portal) this.solids.push({ x0: place.portal.x - 120, x1: place.portal.x + 120, y0: place.portal.y - 60, y1: place.portal.y });
  }
  private hard(x: number, y: number): boolean {
    const [cx, cy] = [Math.floor(x / SQ), Math.floor(y / SQ)];
    const { cells } = this.place;
    // A gap in the edge goes on past the edge.
    const c = cells[Math.max(0, Math.min(cells.length - 1, cy))][Math.max(0, Math.min(cells[0].length - 1, cx))];
    return SOLID.has(c);
  }
  /** Whether somebody could stand with their feet here. */
  open(x: number, y: number): boolean {
    for (const [dx, dy] of [[-FOOT.w, -FOOT.h], [FOOT.w, -FOOT.h], [-FOOT.w, 0], [FOOT.w, 0]]) if (this.hard(x + dx, y + dy)) return false;
    return !this.solids.some((s) => x + FOOT.w > s.x0 && x - FOOT.w < s.x1 && y > s.y0 && y - FOOT.h < s.y1);
  }
  private spot(i: number, j: number): boolean {
    const key = j * 1000 + i;
    let v = this.memo.get(key);
    if (v === undefined) this.memo.set(key, (v = i >= 0 && j >= 0 && i * 24 < this.w && j * 24 < this.h && this.open(i * 24 + 12, j * 24 + 12)));
    return v;
  }
  /** Whether you can walk there in a straight line. */
  clear(a: P, b: P): boolean {
    const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 10);
    for (let i = 1; i <= n; i++) if (!this.open(a.x + ((b.x - a.x) * i) / n, a.y + ((b.y - a.y) * i) / n)) return false;
    return true;
  }
  /** The way from here to there, corners and all; as near as can be, if there is no way. */
  path(from: P, to: P): P[] {
    if (this.clear(from, to)) return [to];
    const start = [Math.floor(from.x / 24), Math.floor(from.y / 24)];
    let queue: [number, number][] = [];
    for (let r = 0; r < 4 && !queue.length; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (this.spot(start[0] + i, start[1] + j)) queue.push([start[0] + i, start[1] + j]);
    const came = new Map<number, number>();
    for (const [i, j] of queue) came.set(j * 1000 + i, -1);
    let best = { d: Infinity, k: -1 };
    while (queue.length) {
      const next: [number, number][] = [];
      for (const [i, j] of queue) {
        const k = j * 1000 + i;
        const d = Math.hypot(i * 24 + 12 - to.x, j * 24 + 12 - to.y);
        if (d < best.d) best = { d, k };
        for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
          const q = (j + dj) * 1000 + i + di;
          if (came.has(q) || !this.spot(i + di, j + dj) || (di && dj && (!this.spot(i + di, j) || !this.spot(i, j + dj)))) continue;
          came.set(q, k);
          next.push([i + di, j + dj]);
        }
      }
      queue = next;
    }
    const pts: P[] = [];
    for (let k = best.k; k >= 0; k = came.get(k) ?? -1) pts.unshift({ x: (k % 1000) * 24 + 12, y: Math.floor(k / 1000) * 24 + 12 });
    if (!pts.length) return [];
    if (this.open(to.x, to.y) && this.clear(pts[pts.length - 1], to)) pts.push(to);
    // Cuts the corners that can be cut.
    const out: P[] = [];
    let at = from;
    for (let i = 0; i < pts.length;) {
      let far = i;
      for (let k = pts.length - 1; k > i; k--) if (this.clear(at, pts[k])) { far = k; break; }
      out.push(pts[far]);
      at = pts[far];
      i = far + 1;
    }
    return out;
  }
}
