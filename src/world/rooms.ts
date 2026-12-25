/** The places you walk through, as plain data. Nothing here draws anything. */
import { drawScenery, type Floor, type Scenery } from '../art/world';
import { makeRng } from '../sim/rng';
import { hash, here, type RunState } from '../run/state';
import type { NodeKind } from '../run/types';
import type { SongName } from '../audio/song';
import { EVICTED, FOLK, HALL, LOOKS, type Folk } from '../story/folk';
import type { SetName } from '../story/script';

/** The strip of ground you can walk on: y runs from 0 at the back to 100 at the front. */
export const BAND = { top: 352, bottom: 506 };
export const floorY = (y: number): number => BAND.top + (y / 100) * (BAND.bottom - BAND.top);

export interface Thing { k: Scenery; x: number; y: number; scale: number; flip?: boolean; look?: string; /** Stands behind the edge of the ground, like a boat at a quay. */ behind?: boolean }
export interface Person extends Folk { id: string; x: number; y: number; left: boolean }
export interface Room {
  region: number; floor: Floor; indoors: boolean; width: number;
  things: Thing[]; people: Person[];
  /** Where the middle of the stage is when a scene plays here. */
  anchor: number;
  /** Where you walk in, and where you stand once the business here is done. */
  start: number;
  goal: { kind: NodeKind; x: number; done: boolean } | null;
  /** Roads out of here, at the right hand edge. */
  roads: boolean;
  song: SongName;
}

const sizes = new Map<Scenery, { w: number; h: number }>();
export function sizeOf(k: Scenery): { w: number; h: number } {
  let s = sizes.get(k);
  if (!s) { const p = drawScenery(k); sizes.set(k, (s = { w: p.w, h: p.h })); }
  return s;
}

interface Theme { back: Scenery[]; front: Scenery[]; behind?: Scenery[]; /** Shown once, somewhere good. */ star: Scenery }
const THEMES: Theme[][] = [
  [
    { star: 'cottage', back: ['oak', 'cottage', 'well', 'mailbox', 'bush', 'maple'], front: ['fence', 'bush'] },
    { star: 'windmill', back: ['hay', 'scarecrow', 'fence', 'cart', 'oak', 'hay'], front: ['hay', 'fence'] },
    { star: 'waterfall', back: ['maple', 'oak', 'bush', 'maple'], front: ['bush'] },
    { star: 'booth', back: ['fence', 'maple', 'cart', 'booth', 'oak'], front: ['fence', 'bush'] },
  ],
  [
    { star: 'frozenfall', back: ['pine', 'pine', 'icicle', 'snowman'], front: ['icicle'] },
    { star: 'cabinet', back: ['cabinet', 'cabinet', 'pine', 'cabinet', 'lamp'], front: ['cabinet'] },
    { star: 'igloo', back: ['penguin', 'igloo', 'pine', 'penguin', 'icicle'], front: ['penguin', 'icicle'] },
  ],
  [
    { star: 'lighthouse', back: ['crates', 'lamp', 'barrel', 'anchor'], front: ['barrel', 'crates'], behind: ['boat'] },
    { star: 'stall', back: ['stall', 'barrel', 'lamp', 'stall', 'crates'], front: ['barrel'], behind: ['boat'] },
    { star: 'cannon', back: ['cannon', 'crates', 'cannon', 'barrel', 'lamp'], front: ['crates', 'barrel'] },
  ],
  [
    { star: 'fountain', back: ['topiary', 'hedge', 'lamp', 'topiary'], front: ['hedge'] },
    { star: 'statue', back: ['banner', 'hedge', 'topiary', 'banner'], front: ['hedge'] },
    { star: 'fountain', back: ['banner', 'cart', 'lamp', 'crates', 'topiary'], front: ['barrel'] },
  ],
];
const SONGS: SongName[] = ['region0', 'region1', 'region2', 'region3'];

/** Fills the edges of a road with the scenery of a theme, leaving [from, to] clear. */
function dress(room: Room, theme: Theme, rng: () => number, clear: [number, number] | null): void {
  const pick = <T>(l: readonly T[]) => l[Math.floor(rng() * l.length)];
  const blocked = (x: number, half: number) => !!clear && x + half > clear[0] && x - half < clear[1];
  const look = (k: Scenery) => (LOOKS[k] ? pick(LOOKS[k]) : undefined);
  const spots = room.goal || room.roads ? room.width - 260 : room.width - 80;
  const starAt = clear ? Math.max(260, clear[0] * 0.45) : room.width * 0.4;
  let starred = false;
  for (let x = 60, i = Math.floor(rng() * 9); x < spots;) {
    let k = theme.back[i++ % theme.back.length];
    if (!starred && x > starAt - 120) { k = theme.star; starred = true; }
    const half = sizeOf(k).w;
    x += half;
    if (!blocked(x, half) && x + half < spots + 60) room.things.push({ k, x: Math.round(x), y: Math.round(-12 + rng() * 9), scale: 2, flip: !['booth', 'stall', 'banner', 'windmill', 'lighthouse'].includes(k) && rng() < 0.4, look: look(k) });
    x += half + 24 + rng() * 90;
  }
  for (let x = 220 + rng() * 300; x < room.width - 200; x += 420 + rng() * 420) {
    const k = pick(theme.front);
    room.things.push({ k, x: Math.round(x), y: 116, scale: 2 });
  }
  for (const k of theme.behind ?? []) for (let x = 300 + rng() * 300; x < room.width - 200; x += 620 + rng() * 300) if (!blocked(x, 110)) room.things.push({ k, x: Math.round(x), y: -8, scale: 2, behind: true, look: look(k) });
}
const empty = (region: number, width: number, more: Partial<Room> = {}): Room => ({
  region, floor: region as Floor, indoors: false, width, things: [], people: [], anchor: 480, start: 140, goal: null, roads: false, song: SONGS[region], ...more,
});
const thing = (k: Scenery, x: number, y = -8, more: Partial<Thing> = {}): Thing => ({ k, x, y, scale: 2, look: LOOKS[k]?.[0], ...more });

/** Rooms that belong to the story rather than to a road. */
export function setRoom(set: SetName, region: number): Room {
  if (set === 'hall') {
    const room = empty(3, 2060, { floor: 'hall', indoors: true, song: 'tea', start: 440, anchor: 440 });
    room.things.push(thing('throne', 440, -6), thing('banner', 250, -10, { look: undefined }), thing('candles', 330, -4), thing('candles', 550, -4, { look: undefined }),
      thing('window', 660, -34, { look: LOOKS.window![1] }), thing('portrait', 830, -50), thing('column', 960), thing('shelf', 1090, -8, { look: LOOKS.shelf![1] }), thing('shelf', 1226, -8), thing('candles', 1330, -4, { look: undefined }),
      thing('cupboard', 1430, -6), thing('column', 1540, -8, { look: undefined }), thing('window', 1650, -34), thing('stove', 1780, -6), thing('door', 1950, -10), thing('column', 90, -8, { look: undefined }));
    const at = { fizz: [720, 56], murmur: [1030, 34], gloop: [1330, 62], flaps: [1660, 40] } as const;
    for (const [id, [x, y]] of Object.entries(at)) room.people.push({ id, key: '', name: '', pitch: 0, text: HALL[id as keyof typeof at], x, y, left: true });
    return room;
  }
  if (set === 'bath') return { ...empty(3, 960, { floor: 'kitchen', indoors: true, song: 'tea' }), things: [thing('window', 200, -34), thing('candles', 330, -6), thing('shelf', 760, -8), thing('candles', 640, -6)] };
  if (set === 'throne') return { ...empty(3, 960, { floor: 'hall', indoors: true, song: 'king' }), things: [thing('column', 90), thing('window', 230, -34), thing('banner', 380, -10), thing('window', 560, -34), thing('column', 860), thing('candles', 470, -4)] };
  if (set === 'gate') {
    const room = empty(3, 1500, { song: 'tea', anchor: 480 });
    room.things.push(thing('gate', 230, -10, { look: '> Your own front gate, from the outside. It is a great deal bigger than you thought.' }), thing('statue', 560), thing('hedge', 720), thing('grave', 880, -4), thing('hedge', 1020), thing('lamp', 1150, -8, { look: LOOKS.lamp![0] }), thing('mailbox', 1290, -4), thing('topiary', 1400));
    return room;
  }
  if (set === 'camp') return { ...empty(region, 960, { song: 'tea' }), things: [thing('tent', 760, -2), thing(region === 1 ? 'pine' : region === 2 ? 'crates' : region === 3 ? 'topiary' : 'oak', 150), thing('luggage', 640, 6)] };
  if (set === 'arrive') return arrive(region, false);
  const room = empty(region, 1500, { anchor: 760, start: 200 });
  dress(room, THEMES[region][0], makeRng(77 + region), set === 'ruin' || set === 'boss' ? [860, 1300] : null);
  if (set === 'ruin') room.things.push(thing('rubble', 960, -4), thing('rubble', 1130, -8, { flip: true }));
  return room;
}

/** The first sight of a new country. */
function arrive(region: number, roads: boolean): Room {
  const room = empty(region, 1500, { roads, anchor: 480 });
  const own: Thing[][] = [
    [thing('oak', 110), thing('windmill', 330), thing('fence', 520, -4), thing('scarecrow', 650, -4), thing('waterfall', 860, -10), thing('booth', 1090), thing('maple', 1260), thing('bush', 420, 113, { look: undefined })],
    [thing('pine', 100), thing('snowman', 250, -2), thing('frozenfall', 460, -10), thing('pine', 640), thing('cabinet', 780), thing('cabinet', 880, -8, { look: LOOKS.cabinet![1] }), thing('igloo', 1060), thing('penguin', 1190, 2), thing('pine', 1290), thing('icicle', 300, 113, { look: undefined })],
    [thing('crates', 110), thing('boat', 330, -8, { behind: true }), thing('lamp', 480), thing('stall', 640), thing('barrel', 760, -4), thing('lighthouse', 920), thing('boat', 1130, -8, { behind: true, look: LOOKS.boat![1] }), thing('anchor', 1270, -4), thing('barrel', 240, 113, { look: undefined })],
    [thing('topiary', 90), thing('hedge', 230), thing('statue', 380), thing('fountain', 620, -4), thing('banner', 790), thing('gate', 980, -10, { look: '> Your own front gate. They have oiled the hinges. It used to squeak, and you used to know who was coming in.' }), thing('banner', 1170, -10, { look: undefined }), thing('grave', 1270, -2), thing('hedge', 420, 113, { look: undefined })],
  ];
  room.things.push(...own[region]);
  return room;
}

/** Where people may stand and chat without being in the way. */
function settle(room: Room, list: Folk[], rng: () => number, n: number, xs: number[]): void {
  const pool = [...list];
  for (let i = 0; i < n && pool.length; i++) {
    const [f] = pool.splice(Math.floor(rng() * pool.length), 1);
    room.people.push({ ...f, id: `folk${room.people.length}`, x: Math.round(xs[i % xs.length] + rng() * 60), y: Math.round(4 + rng() * 26), left: rng() < 0.7 });
  }
}

/** The room for wherever a run is right now. The same stop always looks the same. */
export function roomFor(r: RunState, feelings: number, foes: string[] = []): Room {
  const node = here(r);
  const fits = (f: Folk) => (f.needs ?? 0) <= feelings && feelings <= (f.until ?? 9);
  if (!node) {
    const room = arrive(r.region, true);
    if (r.mode !== 'daily') settle(room, FOLK[r.region].filter(fits), makeRng(hash(r.seed, 'arrive', r.loop, r.region)), 1, [980]);
    return room;
  }
  const rng = makeRng(hash(r.seed, 'room', r.loop, r.region, node.id));
  const done = r.phase !== 'node';
  const fort = node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss';
  const x = fort ? 1080 : 820;
  const room = empty(r.region, fort ? 1760 : 1440, { roads: true, goal: { kind: node.kind, x, done }, anchor: fort ? x - 300 : 480 });
  room.start = done ? x - 170 : 140;
  const reach = fort ? 250 : 130;
  const theme = THEMES[r.region][Math.floor(rng() * THEMES[r.region].length)];
  dress(room, theme, rng, [x - reach, x + reach]);
  // Somebody to talk to on the way, now and then two.
  const talkers = FOLK[r.region].filter(fits);
  const first = hash(r.seed, 'folk', r.loop, r.region) % talkers.length;
  const next = Array.from({ length: talkers.length }, (_, i) => talkers[(first + node.row + i) % talkers.length]);
  room.people.push(...next.slice(0, rng() < 0.3 ? 2 : 1).map((f, i): Person => ({ ...f, id: `folk${i}`, x: Math.round(330 + i * 190 + rng() * 80), y: Math.round(4 + rng() * 24), left: true })));
  if (fort && done) {
    for (const [dx, y] of [[-130, -6], [10, -10], [150, -4]]) room.things.push(thing('rubble', x + dx, y, { flip: dx > 0 }));
    const lines = [...EVICTED.any, ...EVICTED[r.region as 0 | 1 | 2 | 3]];
    const from = hash(r.seed, 'evicted', r.region, node.id) % lines.length;
    [...new Set(foes)].slice(0, 2).forEach((key, i) => {
      room.people.push({ id: `out${i}`, key, name: 'Somebody with no roof', pitch: 260 + i * 90, text: lines[(from + i) % lines.length], x: x + 60 + i * 170, y: 18 + i * 14, left: true });
      room.things.push(thing('luggage', x + 112 + i * 170, 12 + i * 14, { look: undefined, scale: 1 }));
    });
  }
  if (node.kind === 'shop') room.things.push(thing('wagon', x + 60, -4));
  if (node.kind === 'rest') room.things.push(thing('tent', x + 130, -6), thing('luggage', x - 100, 2, { look: undefined }));
  return room;
}
