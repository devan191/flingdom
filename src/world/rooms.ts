/** The places you walk through, as plain data. Nothing here draws anything. */
import { drawScenery, type Floor, type Scenery } from '../art/world';
import { makeRng } from '../sim/rng';
import type { SongName } from '../audio/song';
import { LOOKS, type Folk } from '../story/folk';
import { HOUSE } from '../story/homeward';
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
  song: SongName;
}

const sizes = new Map<Scenery, { w: number; h: number }>();
export function sizeOf(k: Scenery): { w: number; h: number } {
  let s = sizes.get(k);
  if (!s) { const p = drawScenery(k); sizes.set(k, (s = { w: p.w, h: p.h })); }
  return s;
}

interface Theme { back: Scenery[]; front: Scenery[]; behind?: Scenery[]; /** Shown once, somewhere good. */ star: Scenery }
export const THEMES: Theme[][] = [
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
    { star: 'stonelady', back: ['yew', 'railing', 'stonelady', 'yew', 'halfmast'], front: ['railing'] },
    { star: 'stonelady', back: ['halfmast', 'yew', 'urn', 'lamp', 'yew'], front: ['urn'] },
    { star: 'wirewillow', back: ['yew', 'urn', 'railing', 'lamp', 'yew'], front: ['railing'] },
  ],
];
const SONGS: SongName[] = ['region0', 'region1', 'region2', 'region3'];
/** What is playing at a stop on the road: the town's own tune, the walk between, somebody's kitchen, or whoever is waiting at the end of it. */
export function songAt(region: number, indoors: boolean, kind: string): SongName {
  if (indoors) return (['inn', 'inn', 'tavern', 'psalm'] as const)[region];
  if (kind === 'start') return SONGS[region];
  if (kind === 'rest') return 'inn';
  return kind === 'boss' ? 'omen' : (['road0', 'road1', 'road2', 'road3'] as const)[region];
}

/** Fills the edges of a road with the scenery of a theme, leaving [from, to] clear. */
function dress(room: Room, theme: Theme, rng: () => number, clear: [number, number] | null): void {
  const pick = <T>(l: readonly T[]) => l[Math.floor(rng() * l.length)];
  const blocked = (x: number, half: number) => !!clear && x + half > clear[0] && x - half < clear[1];
  const look = (k: Scenery) => (LOOKS[k] ? pick(LOOKS[k]) : undefined);
  const spots = room.width - 80;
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
  region, floor: region as Floor, indoors: false, width, things: [], people: [], anchor: 480, start: 140, song: SONGS[region], ...more,
});
const thing = (k: Scenery, x: number, y = -8, more: Partial<Thing> = {}): Thing => ({ k, x, y, scale: 2, look: LOOKS[k]?.[0], ...more });

/** Rooms that belong to the story rather than to a road. */
export function setRoom(set: SetName, region: number): Room {
  if (set === 'hall') {
    const room = empty(3, 2060, { floor: 'hall', indoors: true, song: 'hall', start: 440, anchor: 440 });
    room.things.push(thing('throne', 440, -6), thing('banner', 250, -10, { look: undefined }), thing('candles', 330, -4), thing('candles', 550, -4, { look: undefined }),
      thing('window', 660, -34, { look: LOOKS.window![1] }), thing('portrait', 830, -50), thing('column', 960), thing('shelf', 1090, -8, { look: LOOKS.shelf![1] }), thing('shelf', 1226, -8), thing('candles', 1330, -4, { look: undefined }),
      thing('cupboard', 1430, -6), thing('column', 1540, -8, { look: undefined }), thing('window', 1650, -34), thing('stove', 1780, -6), thing('door', 1950, -10), thing('column', 90, -8, { look: undefined }));
    return room;
  }
  if (set === 'door') return { ...empty(3, 960, { floor: 'hall', indoors: true, song: 'hall' }), things: [thing('column', 90), thing('window', 230, -34), thing('candles', 370, -6), thing('portrait', 520, -50, { look: undefined }), thing('candles', 660, -6), thing('door', 820, -14)] };
  if (set === 'throne') return { ...empty(3, 960, { floor: 'hall', indoors: true, song: 'king' }), things: [thing('column', 90), thing('window', 230, -34), thing('banner', 380, -10), thing('window', 560, -34), thing('column', 860), thing('candles', 470, -4)] };
  if (set === 'gate') {
    const room = empty(3, 1500, { song: 'hall', anchor: 480 });
    room.things.push(thing('darkhouse', 330, -8, { behind: true }), thing('opengate', 230, -10, { look: '> Your own front gate, from the outside. It is a great deal bigger than you thought. A long way back, you can see the door.' }), thing('hedge', 440), thing('grave', 590, -4),
      thing('milestone', 680, -4, { look: `> It is only a rock. It has a B on it, cut very neatly.
        gloam: Where did you find a stone, out here?
        @wait 700
        grudge: I had one that I could spare, my lord.
        > You look at him. There is a piece gone from his side, about that size.` }), thing('hedge', 830), thing('statue', 990), thing('lamp', 1140, -8, { look: LOOKS.lamp![0] }),
      thing('mailbox', 1290, -4, { look: '> It is so full that the lid has come off. The rain has got into the letters, and every one of them has run, except for the word at the top. It says "PLEASE".' }), thing('topiary', 1400));
    return room;
  }
  if (set === 'camp') return { ...empty(region, 960, { song: 'camp' }), things: [thing('tent', 760, -2), thing(region === 1 ? 'pine' : region === 2 ? 'crates' : region === 3 ? 'wirewillow' : 'oak', 150), thing('luggage', 640, 6)] };
  // --- the way home ---
  if (set === 'homegate' || set === 'graveside') {
    const room = empty(3, 1500, { anchor: 760, start: 760 });
    room.things.push(thing('lithouse', 380, -8, { behind: true }), thing('opengate', 500, -10), thing('grave', 700, -4), thing('milestone', 790, -4), thing('hedge', 930), thing('statue', 1080), thing('lamp', 1200, -8), thing('mailbox', 1320, -4), thing('topiary', 1430));
    return room;
  }
  if (set === 'hearth') return { ...empty(3, 960, { floor: 'hall', indoors: true, song: 'tea' }), things: [thing('column', 40), thing('window', 180, -34), thing('shelf', 268, -8), thing('herchair', 370, -6), thing('hearth', 455, -10), thing('throne', 540, -6), thing('candles', 650, -4), thing('portrait', 730, -50), thing('shelf', 840), thing('column', 930)] };
  if (set === 'ballroom') return { ...empty(3, 960, { floor: 'hall', indoors: true, song: 'wren' }), things: [thing('window', 250, -34), thing('window', 560, -34), thing('letterhill', 60, -10), thing('letterheap', 380, -8, { scale: 1.5 }), thing('letterhill', 800, -10, { flip: true }), thing('letterheap', 160, 112), thing('letterheap', 900, 114, { flip: true })] };
  if (set === 'house') {
    const room = empty(3, 2060, { floor: 'hall', indoors: true, song: 'home', start: 440, anchor: 440 });
    const at = (k: Scenery, x: number, y: number, what: keyof typeof HOUSE, more: Partial<Thing> = {}) => thing(k, x, y, { look: HOUSE[what], ...more });
    room.things.push(thing('column', 60, -8, { look: undefined }), thing('hearth', 210, -10, { look: HOUSE.hearth }), at('herchairscarf', 335, -6, 'hers'), at('throne', 440, -6, 'chair'), at('candles', 555, -4, 'candles'), at('window', 660, -34, 'window'), at('portrait', 830, -50, 'portrait'), thing('column', 960, -8, { look: undefined }),
      at('shelf', 1090, -8, 'shelf'), thing('shelf', 1226, -8, { look: undefined }), thing('candles', 1330, -4, { look: undefined }), at('cupboard', 1430, -6, 'cupboard'), thing('column', 1540, -8, { look: undefined }), thing('window', 1650, -34, { look: undefined }), at('stove', 1780, -6, 'stove'), thing('door', 1950, -10, { look: HOUSE.door }));
    const who = (id: string, key: string, name: string, pitch: number, x: number, y: number, left = true): Person => ({ id: `home-${id}`, key, name, pitch, x, y, left, text: HOUSE[id as 'huff'], again: HOUSE[`${id}s` as 'huffs'] });
    room.people.push(who('huff', 'golem', 'Huff', 118, 950, 26), who('pique', 'golem', 'Pique', 104, 1160, 70), who('qualm', 'golem', 'Qualm', 112, 1880, 40), who('ghost', 'ghost', 'Mrs. Penny', 420, 740, 66, false), who('imp', 'imp', 'Two small imps', 560, 1340, 64), who('slime', 'slime', 'A great many slimes', 330, 1620, 60));
    return room;
  }
  if (set === 'arrive') return arrive(region);
  // Vigil, afterwards. There is one stone lady in it, and she has a face.
  if (set === 'square') {
    const room = empty(3, 1500, { anchor: 480 });
    room.things.push(thing('yew', 60), thing('lamp', 190, -8), thing('fountain', 330, -8), thing('herself', 520, -4), thing('stall', 690), thing('lamp', 830, -8), thing('yew', 930), thing('booth', 1090), thing('lamp', 1240, -8));
    return room;
  }
  const room = empty(region, 1500, { anchor: 760, start: 200 });
  dress(room, THEMES[region][0], makeRng(77 + region), set === 'ruin' || set === 'boss' ? [860, 1300] : null);
  // Nothing tall in front of anybody, down by the sea.
  if ((set === 'ruin' || set === 'boss') && region > 1) room.things = room.things.filter((t) => t.y < 100 || t.x < 420 || t.x > 1120);
  if (set === 'ruin') room.things.push(thing('rubble', 960, -4), thing('rubble', 1130, -8, { flip: true }));
  return room;
}

/** The first sight of a new country. */
function arrive(region: number): Room {
  const room = empty(region, 1500, { anchor: 480 });
  const own: Thing[][] = [
    [thing('oak', 110), thing('windmill', 330), thing('fence', 520, -4), thing('scarecrow', 650, -4), thing('waterfall', 860, -10), thing('booth', 1090), thing('maple', 1260), thing('bush', 420, 113, { look: undefined })],
    [thing('pine', 100), thing('snowman', 250, -2), thing('frozenfall', 460, -10), thing('pine', 640), thing('cabinet', 780), thing('cabinet', 880, -8, { look: LOOKS.cabinet![1] }), thing('igloo', 1060), thing('penguin', 1190, 2), thing('pine', 1290), thing('icicle', 60, 113, { look: undefined })],
    [thing('crates', 110), thing('boat', 330, -8, { behind: true }), thing('lamp', 480), thing('stall', 640), thing('barrel', 760, -4), thing('lighthouse', 920), thing('boat', 1130, -8, { behind: true, look: LOOKS.boat![1] }), thing('anchor', 1270, -4), thing('barrel', 240, 113, { look: undefined })],
    [thing('yew', 70), thing('halfmast', 180), thing('railing', 330), thing('stonelady', 545, -4), thing('yew', 690), thing('stonelady', 860, -4, { look: LOOKS.stonelady![1] }), thing('halfmast', 1000, -8, { look: LOOKS.halfmast![1] }), thing('railing', 1140, -8, { look: LOOKS.railing![1] }), thing('stonelady', 1290, -4, { look: LOOKS.stonelady![2] }), thing('yew', 1410), thing('railing', 230, 114, { look: undefined })],
  ];
  room.things.push(...own[region]);
  return room;
}
