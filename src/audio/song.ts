/**
 * The whole soundtrack, written as text. Every tune is original.
 * One bar per line, one token per eighth note: "-" holds, "." rests.
 */
export type SongName = 'title' | 'saga' | 'legend' | 'hall' | 'omen' | 'map' | 'shop' | 'camp' | 'dust' | 'inn' | 'tavern' | 'psalm' | 'region0' | 'region1' | 'region2' | 'region3' | 'road0' | 'road1' | 'road2' | 'road3'
  | 'war0' | 'war1' | 'war2' | 'war3' | 'charge' | 'siege' | 'boss' | 'king' | 'tea' | 'edie' | 'box' | 'party' | 'wren' | 'grief' | 'home';
/** The plucked ones ring and die away. The blown, bowed and sung ones hold for as long as they are told to. */
export type Plucked = 'lute' | 'harp';
export type Held = 'strings' | 'fiddle' | 'pipe' | 'shawm' | 'organ' | 'choir' | 'men';
export type Wave = 'thin' | 'reed' | 'square' | 'triangle' | 'sine' | 'bell' | 'noise' | Plucked | Held;
export const PLUCKED: readonly Wave[] = ['lute', 'harp'];
export const HELD: readonly Wave[] = ['strings', 'fiddle', 'pipe', 'shawm', 'organ', 'choir', 'men'];
type Bar = [chord: string, melody: string];

interface Patch { wave: Wave; vol: number; /** Note length in steps when not held. */ len: number; attack?: number; echo?: boolean }
type Part = Patch & { pattern: string };
/** What changes the next time round: who has the tune, who joins in underneath, and what the drummer does. */
interface Turn { lead?: Patch; second?: Patch; /** How loud the men are this time. */ men?: number; chords?: Part; drums?: string; fill?: string }
interface SongDef {
  /** Seconds per eighth note. */
  step: number;
  barSteps: number;
  /** Steps in a bar where the melody must agree with the chord. */
  strong: number[];
  lead: Patch;
  bass: Patch & { pattern: string }; // R root, 5 fifth, 8 octave
  chords: Patch & { pattern: string }; // x whole chord, 0-3 single chord notes
  /** Leaves the thirds out of the chords, as anybody would have in those days. */
  open?: boolean;
  /** Notes that never stop, like the bottom of a bagpipe. */
  drone?: { wave: Wave; vol: number; notes: string };
  /** Three men at the back, singing the bottom of each chord: R is the root, 5 the fifth, 8 the octave, x all of them. */
  men?: { vol: number; len: number; pattern: string };
  /** One for each letter of the order. */
  turns?: Turn[];
  /** Bowed strings holding each bar's chord underneath everything. */
  pad?: number;
  /** Tunes are written in eighths; this plays bass, chords and drums twice as fine underneath, for battles. */
  double?: boolean;
  /** b heartbeat, k kick, s snare, h hat, t tom, c clank, C crash, K big kick, S big snare, d frame drum, p its rim, j jingles. */
  drums: string;
  /** Drums for the last bar of every section. */
  fill?: string;
  /** Fades in with audio.intensity(): busier drums, a harmony voice and an arpeggio. */
  extraDrums: string;
  extraArp: string;
  sections: Record<string, Bar[]>;
  order: string;
}

const NAMES: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const pitchClass = (s: string): number => (NAMES[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? 11 : 0)) % 12;

export function toMidi(name: string): number {
  const octave = Number(name.slice(-1));
  return NAMES[name[0]] + (name[1] === '#' ? 1 : name[1] === 'b' ? -1 : 0) + 12 * (octave + 1);
}

const QUALITY: Record<string, number[]> = {
  '': [0, 4, 7], m: [0, 3, 7], dim: [0, 3, 6], 7: [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], m6: [0, 3, 7, 9],
};
export interface Chord { root: number; pcs: number[]; bass: number; fifth: number; notes: number[] }
export function parseChord(name: string, open = false): Chord {
  const [, r, q] = /^([A-G][#b]?)(.*)$/.exec(name)!;
  const root = pitchClass(r);
  const pcs = QUALITY[q].map((i) => (root + i) % 12);
  const bass = root + (root < 4 ? 36 : 24) + (root < 4 ? 0 : 12) - (root >= 9 ? 12 : 0);
  // Close voicing just below the melody, whatever the root.
  const notes = (open ? pcs.filter((_, i) => i !== 1) : pcs).map((p) => p + (p < 7 ? 60 : 48)).sort((a, b) => a - b);
  return { root, pcs, bass, fifth: bass + QUALITY[q][2], notes };
}

// The band.
const LUTE: Patch = { wave: 'lute', vol: 0.62, len: 2.4, echo: true };
const HARP: Patch = { wave: 'harp', vol: 0.5, len: 3, echo: true };
const PIPE: Patch = { wave: 'pipe', vol: 0.125, len: 0.95, attack: 0.035, echo: true };
const FIDDLE: Patch = { wave: 'fiddle', vol: 0.12, len: 1, attack: 0.05, echo: true };
const SHAWM: Patch = { wave: 'shawm', vol: 0.13, len: 0.95, attack: 0.02, echo: true };
const CHOIR: Patch = { wave: 'choir', vol: 0.1, len: 1.1, attack: 0.16, echo: true };
const ORGAN: Patch = { wave: 'organ', vol: 0.1, len: 1, attack: 0.03, echo: true };
const LOW: Patch = { wave: 'lute', vol: 0.5, len: 5 };
const VIOL: Patch = { wave: 'strings', vol: 0.1, len: 7.6, attack: 0.14 };
const STRUM: Patch = { wave: 'lute', vol: 0.19, len: 2.4, echo: true };
const HARPS: Patch = { wave: 'harp', vol: 0.2, len: 3, echo: true };
// The same band, with helmets on.
const WARSHAWM: Patch = { wave: 'shawm', vol: 0.19, len: 1.5, attack: 0.012, echo: true };
const WARFIDDLE: Patch = { wave: 'fiddle', vol: 0.19, len: 1.6, attack: 0.02, echo: true };
const WARPIPE: Patch = { wave: 'pipe', vol: 0.19, len: 1.5, attack: 0.015, echo: true };
const CHUG: Patch = { wave: 'reed', vol: 0.17, len: 1 };
const WARSTRUM: Patch = { wave: 'lute', vol: 0.28, len: 3 };

const DEFS: Record<SongName, SongDef> = {
  // The march that he was known by, a hundred years ago. One lute starts it, and then everybody remembers how it goes.
  title: {
    step: 60 / 64 / 4, barSteps: 8, strong: [0, 4], open: true,
    men: { vol: 0, len: 7.4, pattern: 'x.......' },
    lead: LUTE, bass: { ...LOW, pattern: 'R...5.R.' }, chords: { ...STRUM, pattern: 'x..xx.x.' },
    drums: 'd.......', extraDrums: '........', extraArp: '........',
    order: 'AABCA',
    turns: [{}, { lead: FIDDLE, men: 0.06, drums: 'd..d..p.' }, { lead: PIPE, second: FIDDLE, men: 0.07, drums: 'd..d..p.', fill: 'd..d.ppp' }, { lead: HARP, chords: { ...HARPS, pattern: '0.1.2.1.' }, drums: 'd.......' }, { lead: FIDDLE, second: CHOIR, men: 0.09, drums: 'd..dp.pj', fill: 'd.ddpdpp' }],
    sections: {
      A: [
        ['Dm', 'D5 - A4 D5 F5 - E5 D5'], ['C', 'C5 - E5 - C5 - - G4'], ['Dm', 'A4 - D5 E5 F5 - G5 F5'], ['Am', 'E5 - - D5 C5 - A4 -'],
        ['Bb', 'D5 - F5 D5 Bb4 - D5 -'], ['F', 'C5 - A4 C5 F5 - - E5'], ['C', 'E5 - C5 E5 G5 - F5 E5'], ['Dm', 'D5 - A4 - D5 - - -'],
      ],
      B: [
        ['F', 'A5 - - G5 F5 - C5 -'], ['C', 'G5 - - F5 E5 - C5 -'], ['Dm', 'F5 - E5 F5 A5 - G5 F5'], ['Am', 'E5 - - - C5 - A4 -'],
        ['Bb', 'D5 - F5 - Bb5 - A5 G5'], ['F', 'A5 - F5 - C5 - F5 -'], ['Gm', 'G5 - A5 Bb5 G5 - F5 D5'], ['A', 'E5 - - - C#5 - E5 -'],
      ],
      C: [
        ['Dm', 'A4 - - D5 F5 - D5 -'], ['C', 'E5 - - C5 G4 - - -'], ['Bb', 'F4 - Bb4 - D5 - F5 -'], ['Am', 'E5 - - D5 C5 - - -'],
        ['Dm', 'A5 - - F5 D5 - F5 -'], ['C', 'G5 - - E5 C5 - E5 -'], ['Bb', 'F5 - D5 - Bb4 - D5 -'], ['C', 'C5 - D5 - E5 - G5 -'],
      ],
    },
  },
  // The one that the old songs are about. Slow, and low, and a good many people know it.
  saga: {
    step: 60 / 62 / 3, barSteps: 6, strong: [0], open: true,
    lead: { ...CHOIR, vol: 0.14 }, bass: { ...LOW, pattern: 'R..5..' }, chords: { ...STRUM, pattern: 'x.xx.x' },
    men: { vol: 0.07, len: 5.6, pattern: 'x.....' },
    drums: 'd.....', extraDrums: '......', extraArp: '......',
    order: 'ABCB',
    turns: [{ men: 0.04 }, { second: FIDDLE, drums: 'd..p..' }, { lead: FIDDLE, drums: 'd..d.p' }, { lead: PIPE, second: CHOIR, men: 0.09, drums: 'd..d.p', fill: 'd.dd.d' }],
    sections: {
      A: [
        ['Dm', 'D4 - E4 F4 - E4'], ['Dm', 'D4 - - A4 - -'], ['C', 'G4 - F4 E4 - G4'], ['Dm', 'F4 - E4 D4 - -'],
        ['Bb', 'D4 - F4 Bb4 - A4'], ['F', 'A4 - G4 F4 - A4'], ['C', 'G4 - F4 E4 - C4'], ['Dm', 'D4 - - - - -'],
      ],
      B: [
        ['F', 'A4 - C5 F5 - E5'], ['C', 'E5 - D5 C5 - G4'], ['Bb', 'D5 - C5 Bb4 - F4'], ['Dm', 'A4 - - D5 - -'],
        ['Gm', 'D5 - Bb4 G4 - Bb4'], ['Dm', 'A4 - F4 D4 - F4'], ['C', 'E4 - G4 C5 - Bb4'], ['Dm', 'A4 - - D4 - -'],
      ],
      C: [
        ['Dm', 'D5 - E5 F5 - A5'], ['C', 'G5 - E5 C5 - -'], ['Dm', 'F5 - E5 D5 - A4'], ['Am', 'C5 - - E5 - -'],
        ['Bb', 'D5 - F5 Bb5 - A5'], ['F', 'A5 - F5 C5 - F5'], ['C', 'E5 - D5 C5 - E5'], ['Dm', 'D5 - - - - -'],
      ],
    },
  },
  // Sung in a cold church, about somebody that none of them have met.
  legend: {
    step: 60 / 76 / 2, barSteps: 8, strong: [0], open: true,
    lead: CHOIR, bass: { ...VIOL, pattern: 'R.......' }, chords: { ...HARPS, pattern: '........' }, drone: { wave: 'strings', vol: 0.05, notes: 'D3 A3' }, men: { vol: 0.07, len: 7.6, pattern: 'x.......' },
    drums: 'b.......', extraDrums: '........', extraArp: '........',
    order: 'ABC',
    turns: [{}, { second: FIDDLE, lead: { ...CHOIR, vol: 0.13 }, drums: 'd..dd.p.', fill: 'd.ddd.dd' }, { lead: HARP, chords: { ...HARPS, pattern: '0.1.2.1.' }, drums: '........' }],
    sections: {
      A: [
        ['Dm', 'D5 - - - C5 - D5 -'], ['Dm', 'F5 - E5 - D5 - - -'], ['C', 'E5 - - D5 C5 - G4 -'], ['Dm', 'A4 - - - - - - -'],
        ['F', 'C5 - - A4 C5 - D5 -'], ['C', 'E5 - - F5 G5 - E5 -'], ['Am', 'C5 - - B4 A4 - C5 -'], ['Dm', 'D5 - - - - - - -'],
      ],
      B: [
        ['Dm', 'F5 - F5 E5 D5 - A4 -'], ['C', 'G5 - G5 F5 E5 - C5 -'], ['F', 'A5 - G5 F5 C5 - F5 -'], ['C', 'E5 - - - G5 - - -'],
        ['Bb', 'F5 - D5 - Bb4 - D5 -'], ['Am', 'E5 - C5 - A4 - C5 -'], ['G', 'B4 - D5 - G5 - F5 -'], ['Am', 'E5 - - - - - - -'],
      ],
      C: [
        ['Dm', 'A4 - D5 - F5 - A5 -'], ['Am', 'E5 - - - C5 - - -'], ['Bb', 'D5 - F5 - Bb5 - A5 -'], ['F', 'A5 - - - F5 - C5 -'],
        ['G', 'D5 - - B4 G4 - - -'], ['Dm', 'F4 - A4 - D5 - - -'], ['C', 'E5 - D5 - C5 - G4 -'], ['Dm', 'A4 - - - - - . .'],
      ],
    },
  },
  // A slow dance for a big house with one lamp on. It starts off the way that the tea song does, and thinks better of it.
  hall: {
    step: 60 / 96 / 2, barSteps: 6, strong: [0], pad: 0.025,
    lead: LUTE, bass: { ...LOW, pattern: 'R.....' }, chords: { ...STRUM, pattern: '..1.2.' },
    drums: '......', extraDrums: '......', extraArp: '......',
    order: 'ABAC',
    turns: [{}, { lead: PIPE, chords: { ...HARPS, pattern: '0.1.2.' } }, { second: HARP }, { lead: FIDDLE }],
    sections: {
      A: [
        ['G', 'D5 - B4 D5 G5 -'], ['F', 'F5 - E5 D5 C5 -'], ['C', 'E5 - C5 E5 G5 -'], ['G', 'D5 - - B4 - -'],
        ['Am', 'C5 - A4 C5 E5 -'], ['Em', 'B4 - E5 - D5 B4'], ['F', 'A4 - C5 - F5 -'], ['G', 'D5 - - G4 - -'],
      ],
      B: [
        ['C', 'G5 - E5 - C5 E5'], ['G', 'D5 - B4 - G4 -'], ['Am', 'A4 - C5 E5 - D5'], ['Em', 'E5 - - B4 - -'],
        ['F', 'F5 - A5 - G5 F5'], ['C', 'E5 - G5 - E5 C5'], ['Am', 'C5 - B4 A4 - C5'], ['D', 'D5 - - A4 - -'],
      ],
      C: [
        ['Em', 'G5 - D5 E5 - B4'], ['C', 'C5 - E5 G5 - E5'], ['G', 'D5 - G5 B5 - A5'], ['F', 'A5 - F5 C5 - F5'],
        ['Em', 'E5 - B4 G4 - B4'], ['Am', 'C5 - E5 A5 - G5'], ['F', 'F5 - C5 A4 - C5'], ['G', 'B4 - - G4 - -'],
      ],
    },
  },
  // Something is coming, and it is taking its time.
  omen: {
    step: 60 / 72 / 2, barSteps: 8, strong: [0], open: true, pad: 0.05,
    lead: { ...FIDDLE, wave: 'strings', vol: 0.15, attack: 0.1 }, bass: { ...VIOL, pattern: 'R.......' }, chords: { ...HARPS, pattern: '....1.0.' }, drone: { wave: 'strings', vol: 0.045, notes: 'D3 A3' },
    drums: 'b.....b.', extraDrums: '........', extraArp: '........',
    order: 'ABA',
    turns: [{}, { second: CHOIR, drums: 'b..b..b.' }, { second: { ...CHOIR, vol: 0.06 }, drums: 'd.....d.' }],
    sections: {
      A: [
        ['Dm', 'D4 - - - F4 - E4 -'], ['Dm', 'D4 - - - - - A4 -'], ['Bb', 'Bb4 - - - A4 - F4 -'], ['C', 'G4 - - - E4 - - -'],
        ['Dm', 'F4 - - - A4 - D5 -'], ['Bb', 'D5 - - - Bb4 - - -'], ['Gm', 'Bb4 - A4 - G4 - D4 -'], ['Am', 'E4 - - - - - - -'],
      ],
      B: [
        ['Gm', 'D5 - - - Bb4 - G4 -'], ['Dm', 'A4 - - - F4 - - -'], ['Eb', 'Bb4 - - - G4 - Bb4 -'], ['Dm', 'A4 - - - - - D5 -'],
        ['F', 'F5 - - - C5 - A4 -'], ['C', 'G4 - - - C5 - E5 -'], ['Bb', 'D5 - - - F5 - D5 -'], ['A', 'C#5 - - - A4 - - -'],
      ],
    },
  },
  // Free Play, and everybody leaning over the same map.
  map: {
    step: 60 / 102 / 2, barSteps: 8, strong: [0], open: true,
    lead: LUTE, bass: { ...LOW, pattern: 'R...5...' }, chords: { ...STRUM, pattern: '..x.1.x.' },
    drums: 'd...p...', extraDrums: '........', extraArp: '........',
    order: 'ABAB',
    turns: [{}, { lead: PIPE, drums: 'd.p.d.p.' }, { lead: FIDDLE, second: HARP }, { lead: PIPE, second: LUTE, drums: 'd.pjd.p.' }],
    sections: {
      A: [
        ['Dm', 'D5 - F5 - A5 - G5 F5'], ['C', 'E5 - G5 - C5 - E5 -'], ['G', 'D5 - B4 - G4 - B4 D5'], ['Dm', 'A4 - - - D5 - - -'],
        ['F', 'A5 - G5 F5 C5 - F5 -'], ['C', 'G5 - E5 - C5 - D5 E5'], ['Am', 'E5 - C5 - A4 - C5 -'], ['Dm', 'D5 - - - A4 - - -'],
      ],
      B: [
        ['F', 'C5 - F5 - A5 - - G5'], ['G', 'G5 - D5 - B4 - D5 -'], ['C', 'E5 - C5 E5 G5 - E5 -'], ['Dm', 'F5 - - E5 D5 - A4 -'],
        ['Bb', 'D5 - F5 - Bb5 - A5 G5'], ['F', 'A5 - F5 - C5 - - -'], ['C', 'G5 - E5 - G5 - E5 C5'], ['A', 'C#5 - - - E5 - - -'],
      ],
    },
  },
  // Moss Tuppence has been further than anybody, and will sell you some of it.
  shop: {
    step: 60 / 126 / 2, barSteps: 8, strong: [0],
    lead: LUTE, bass: { ...LOW, pattern: 'R..5R.5.' }, chords: { ...STRUM, pattern: '..x...x.' },
    drums: 'd..pd.p.', extraDrums: '........', extraArp: '........',
    order: 'ABAB',
    turns: [{}, { lead: { ...SHAWM, vol: 0.1 }, drums: 'd.jpd.pj' }, { lead: PIPE }, { lead: LUTE, second: HARP, drums: 'd.jpd.pj' }],
    sections: {
      A: [
        ['Am', 'A4 - C5 B4 A4 - E4 -'], ['E', 'E4 - G#4 - B4 - D5 -'], ['Am', 'C5 - E5 D5 C5 - A4 -'], ['E', 'B4 - G#4 - E4 - - -'],
        ['Dm', 'F5 - E5 D5 A4 - D5 -'], ['Am', 'C5 - B4 C5 E5 - - -'], ['E', 'G#4 - B4 - D5 C5 B4 -'], ['Am', 'A4 - - - . . E5 -'],
      ],
      B: [
        ['F', 'A5 - G5 F5 C5 - F5 -'], ['C', 'G5 - F5 E5 C5 - E5 -'], ['G', 'D5 - E5 F5 G5 - D5 -'], ['C', 'E5 - - - C5 - - -'],
        ['F', 'A5 - G5 F5 A5 - F5 -'], ['Dm', 'F5 - E5 D5 F5 - D5 -'], ['E', 'E5 - D5 B4 G#4 - B4 -'], ['E', 'E5 - . . E4 - . .'],
      ],
    },
  },
  // The fire is lit, and nobody has to be anywhere until the morning.
  camp: {
    step: 60 / 80 / 2, barSteps: 8, strong: [0],
    lead: LUTE, bass: { ...LOW, pattern: 'R.......' }, chords: { ...HARPS, pattern: '0.1.2.1.' },
    drums: '........', extraDrums: '........', extraArp: '........',
    order: 'ABA',
    turns: [{}, { lead: PIPE }, { second: PIPE }],
    sections: {
      A: [
        ['Am', 'E5 - - D5 C5 - A4 -'], ['G', 'B4 - D5 - G5 - - -'], ['F', 'A5 - - G5 F5 - C5 -'], ['C', 'E5 - - - G4 - - -'],
        ['Am', 'C5 - E5 - A5 - G5 -'], ['F', 'F5 - C5 - A4 - C5 -'], ['G', 'D5 - - C5 B4 - G4 -'], ['Am', 'A4 - - - - - - -'],
      ],
      B: [
        ['C', 'G5 - - E5 C5 - E5 -'], ['G', 'D5 - B4 - G4 - B4 -'], ['Am', 'C5 - - E5 A5 - - -'], ['Em', 'G5 - E5 - B4 - - -'],
        ['F', 'A4 - C5 - F5 - A5 -'], ['C', 'G5 - E5 - C5 - - -'], ['Dm', 'F5 - - E5 D5 - A4 -'], ['G', 'B4 - - - D5 - - -'],
      ],
    },
  },
  // When the dust has come down, and there is a lot more sky than there was.
  dust: {
    step: 60 / 68 / 2, barSteps: 6, strong: [0], open: true, pad: 0.035,
    lead: FIDDLE, bass: { ...LOW, pattern: 'R.....' }, chords: { ...HARPS, pattern: '0.1.2.' },
    drums: '......', extraDrums: '......', extraArp: '......',
    order: 'ABA',
    turns: [{ lead: HARP }, {}, { second: PIPE }],
    sections: {
      A: [
        ['Dm', 'A4 - D5 F5 - E5'], ['C', 'E5 - C5 G4 - -'], ['Dm', 'F4 - A4 D5 - -'], ['F', 'C5 - A4 F4 - -'],
        ['Bb', 'D5 - F5 Bb5 - A5'], ['F', 'A5 - F5 C5 - F5'], ['C', 'E5 - G5 - F5 E5'], ['Dm', 'D5 - - - - -'],
      ],
      B: [
        ['F', 'A5 - G5 F5 - C5'], ['C', 'G5 - E5 C5 - E5'], ['G', 'D5 - B4 G4 - B4'], ['Dm', 'A4 - D5 F5 - -'],
        ['Bb', 'F5 - D5 Bb4 - D5'], ['Am', 'C5 - E5 A5 - G5'], ['Bb', 'F5 - D5 - Bb4 -'], ['C', 'G4 - - E5 - -'],
      ],
    },
  },
  // Indoors, somebody with the evening off.
  inn: {
    step: 60 / 92 / 2, barSteps: 8, strong: [0],
    lead: LUTE, bass: { ...LOW, pattern: 'R...5...' }, chords: { ...STRUM, pattern: '..1.2.1.' },
    drums: '........', extraDrums: '........', extraArp: '........',
    order: 'ABA',
    turns: [{}, { second: HARP }, { lead: PIPE }],
    sections: {
      A: [
        ['C', 'E5 - G5 - E5 - D5 C5'], ['G', 'D5 - B4 - G4 - - -'], ['Am', 'C5 - E5 - A5 - G5 E5'], ['F', 'F5 - - - C5 - A4 -'],
        ['C', 'G4 - C5 - E5 - D5 C5'], ['Bb', 'D5 - F5 - D5 - Bb4 -'], ['G', 'B4 - D5 - G5 - F5 D5'], ['C', 'E5 - - - C5 - - -'],
      ],
      B: [
        ['F', 'A5 - F5 - C5 - F5 -'], ['C', 'G5 - E5 - C5 - E5 -'], ['Dm', 'F5 - D5 - A4 - D5 -'], ['Am', 'E5 - - - C5 - - -'],
        ['F', 'A4 - C5 - F5 - E5 D5'], ['C', 'E5 - C5 - G4 - C5 -'], ['Bb', 'D5 - - - Bb4 - D5 -'], ['G', 'D5 - B4 - G4 - - -'],
      ],
    },
  },
  // Sawdust on the floor, and more elbows than there is table.
  tavern: {
    step: 0.19, barSteps: 6, strong: [0], drone: { wave: 'organ', vol: 0.03, notes: 'G3 D4' }, open: true,
    lead: FIDDLE, bass: { ...LOW, pattern: 'R..5..' }, chords: { ...STRUM, pattern: '..x..x' },
    drums: 'd..p..', extraDrums: '......', extraArp: '......',
    order: 'AABBAC',
    turns: [{ drums: 'd.....' }, { lead: PIPE }, { second: LUTE, drums: 'd..p.j' }, { lead: PIPE, second: FIDDLE, drums: 'd..p.j' }, { second: PIPE }, { lead: LUTE, drums: 'd.....' }],
    sections: {
      A: [
        ['G', 'G4 B4 D5 G5 - D5'], ['G', 'B4 D5 B4 G4 - -'], ['F', 'A4 C5 F5 A5 - F5'], ['F', 'C5 F5 C5 A4 - -'],
        ['G', 'B4 D5 G5 B5 - A5'], ['C', 'G5 E5 G5 C5 - E5'], ['F', 'F5 E5 F5 A5 F5 C5'], ['G', 'D5 - B4 G4 - -'],
      ],
      B: [
        ['C', 'E5 - G5 C6 - G5'], ['G', 'B5 - G5 D5 - G5'], ['F', 'A5 G5 F5 C5 - F5'], ['G', 'G5 - - D5 - -'],
        ['C', 'E5 - G5 C6 - B5'], ['G', 'B5 A5 G5 D5 - B4'], ['F', 'A4 C5 F5 A5 G5 F5'], ['G', 'G5 - - G4 - -'],
      ],
      C: [
        ['Em', 'B5 - G5 E5 - G5'], ['D', 'A5 - F#5 D5 - F#5'], ['C', 'G5 - E5 C5 - E5'], ['G', 'D5 - - B4 - -'],
        ['Em', 'E5 G5 B5 E5 G5 B5'], ['C', 'C6 - B5 A5 - G5'], ['D', 'F#5 G5 A5 D5 - F#5'], ['D', 'A5 - - D5 - -'],
      ],
    },
  },
  // A chapel with the door shut. Nobody in Vigil sings any louder than this.
  psalm: {
    step: 60 / 74 / 2, barSteps: 8, strong: [0],
    lead: ORGAN, bass: { ...VIOL, pattern: 'R.......' }, chords: { ...HARPS, pattern: '........' },
    drums: '........', extraDrums: '........', extraArp: '........',
    order: 'ABA',
    turns: [{ second: { ...ORGAN, vol: 0.05 } }, { lead: CHOIR, second: ORGAN }, { second: CHOIR }],
    sections: {
      A: [
        ['F', 'C5 - - - F5 - E5 D5'], ['C', 'E5 - - - C5 - - -'], ['Dm', 'F5 - - E5 D5 - A4 -'], ['Am', 'C5 - - - - - - -'],
        ['Bb', 'D5 - - - F5 - - -'], ['F', 'C5 - - Bb4 A4 - F4 -'], ['Gm', 'Bb4 - - - D5 - Bb4 -'], ['C', 'C5 - - - G4 - - -'],
      ],
      B: [
        ['Dm', 'A4 - D5 - F5 - - -'], ['Bb', 'F5 - - E5 D5 - Bb4 -'], ['C', 'E5 - - - G5 - - -'], ['F', 'A5 - - G5 F5 - C5 -'],
        ['Gm', 'D5 - - - G5 - F5 D5'], ['Dm', 'F5 - - - A4 - - -'], ['C', 'G4 - C5 - E5 - D5 -'], ['F', 'C5 - - - - - . .'],
      ],
    },
  },
  // Lantern Row. They used to dance to this one, before there was a charge for it.
  region0: {
    step: 60 / 104 / 2, barSteps: 6, strong: [0], open: true, pad: 0.02,
    lead: PIPE, bass: { ...LOW, pattern: 'R..5..' }, chords: { ...STRUM, pattern: '..x.1.' },
    drums: 'd.....', extraDrums: '......', extraArp: '......',
    order: 'ABAC',
    turns: [{}, { lead: FIDDLE, drums: 'd...p.' }, { second: LUTE, drums: 'd...p.' }, { lead: LUTE, second: HARP }],
    sections: {
      A: [
        ['Em', 'E5 - B4 E5 G5 -'], ['D', 'F#5 - D5 - A4 -'], ['Em', 'G4 - B4 - E5 D5'], ['Bm', 'D5 - - B4 - -'],
        ['C', 'E5 - C5 E5 G5 -'], ['G', 'D5 - B4 D5 G5 -'], ['Am', 'C5 - E5 - D5 C5'], ['Em', 'B4 - - E4 - -'],
      ],
      B: [
        ['G', 'G5 - A5 B5 - G5'], ['D', 'A5 - F#5 D5 - F#5'], ['C', 'E5 - G5 - E5 C5'], ['G', 'D5 - - B4 - D5'],
        ['Am', 'E5 - C5 A4 - C5'], ['Em', 'B4 - E5 G5 - F#5'], ['D', 'F#5 - E5 D5 - A4'], ['Em', 'E5 - - - - -'],
      ],
      C: [
        ['C', 'G5 - - E5 - C5'], ['D', 'F#5 - - A5 - -'], ['Bm', 'D5 - B4 D5 F#5 -'], ['Em', 'G5 - E5 B4 - -'],
        ['C', 'C5 - E5 G5 - E5'], ['G', 'B4 - D5 G5 - D5'], ['Am', 'A4 - C5 E5 - G5'], ['Bm', 'F#5 - D5 B4 - -'],
      ],
    },
  },
  // Boots on, and a dry road.
  road0: {
    step: 60 / 108 / 2, barSteps: 8, strong: [0], open: true,
    lead: PIPE, bass: { ...LOW, pattern: 'R...5...' }, chords: { ...STRUM, pattern: '..x...x.' },
    drums: 'd...p...', extraDrums: '........', extraArp: '........',
    order: 'ABAC',
    turns: [{}, { lead: FIDDLE, drums: 'd..pd.p.' }, { second: FIDDLE, drums: 'd..pd.p.' }, { lead: LUTE, second: HARP }],
    sections: {
      A: [
        ['D', 'D5 - E5 F#5 A5 - F#5 -'], ['C', 'G5 - E5 - C5 - E5 -'], ['G', 'D5 - B4 D5 G5 - F#5 E5'], ['D', 'F#5 - D5 - A4 - - -'],
        ['D', 'D5 - E5 F#5 A5 - B5 A5'], ['C', 'G5 - E5 C5 E5 - G5 -'], ['Am', 'E5 - D5 C5 A4 - C5 -'], ['D', 'D5 - - - - - A4 -'],
      ],
      B: [
        ['G', 'B5 - A5 G5 D5 - G5 -'], ['D', 'A5 - F#5 - D5 - F#5 -'], ['C', 'E5 - G5 - C6 - B5 A5'], ['G', 'G5 - D5 - B4 - - -'],
        ['G', 'B5 - A5 G5 D5 - B4 -'], ['D', 'A4 - D5 - F#5 - A5 -'], ['C', 'G5 - E5 D5 C5 - E5 -'], ['A', 'E5 - - - C#5 - A4 -'],
      ],
      C: [
        ['Bm', 'D5 - F#5 - B5 - A5 F#5'], ['G', 'G5 - - D5 B4 - D5 -'], ['D', 'F#5 - D5 - A5 - F#5 -'], ['C', 'E5 - - - G5 - E5 -'],
        ['Bm', 'F#5 - D5 - B4 - D5 -'], ['G', 'B4 - D5 - G5 - B5 -'], ['C', 'C6 - B5 A5 G5 - E5 -'], ['D', 'D5 - F#5 - A5 - - -'],
      ],
    },
  },
  // Hush, where the snow has got into the strings.
  region1: {
    step: 60 / 88 / 2, barSteps: 8, strong: [0, 4], pad: 0.035,
    lead: HARP, bass: { ...VIOL, pattern: 'R.......' }, chords: { wave: 'bell', vol: 0.05, len: 1.6, echo: true, pattern: '0.2.1.2.' },
    drums: '........', extraDrums: '........', extraArp: '........',
    order: 'ABC',
    turns: [{}, { lead: PIPE, second: HARP }, { lead: FIDDLE }],
    sections: {
      A: [
        ['Bm', 'F#5 - - - D5 - - -'], ['G', 'B5 - - - - - G5 -'], ['A', 'E5 - - - C#5 - - -'], ['F#m', 'C#5 - - - A4 - - -'],
        ['Bm', 'D5 - - - F#5 - - -'], ['G', 'D5 - - - B4 - - -'], ['Em', 'G4 - - - B4 - - -'], ['F#', 'A#4 - - - C#5 - - -'],
      ],
      B: [
        ['D', 'A5 - - F#5 D5 - - -'], ['A', 'C#5 - - E5 A5 - - -'], ['G', 'B5 - - A5 G5 - D5 -'], ['Bm', 'F#5 - - - - - - -'],
        ['Em', 'E5 - G5 - B5 - - -'], ['Bm', 'D5 - F#5 - B4 - - -'], ['C', 'E5 - - - G5 - - -'], ['F#', 'F#5 - - - C#5 - - -'],
      ],
      C: [
        ['Bm', 'D5 - - - F#5 - - -'], ['G', 'B4 - - - D5 - - -'], ['D', 'F#5 - - - A5 - - -'], ['A', 'E5 - - - C#5 - - -'],
        ['Em', 'G5 - - - E5 - - -'], ['G', 'D5 - - - B4 - - -'], ['F#', 'C#5 - - - A#4 - - -'], ['F#', 'F#4 - - - - - - -'],
      ],
    },
  },
  // The same snow, if you are walking quickly enough.
  road1: {
    step: 60 / 96 / 3, barSteps: 6, strong: [0], open: true,
    lead: PIPE, bass: { ...LOW, pattern: 'R..5..' }, chords: { ...HARPS, pattern: '0.12.1' },
    drums: 'd....j', extraDrums: '......', extraArp: '......',
    order: 'ABACAB',
    turns: [{ lead: HARP }, {}, { lead: FIDDLE, drums: 'd..p.j' }, { lead: HARP, drums: '.....j' }, { second: FIDDLE, drums: 'd..p.j' }, { second: HARP, drums: 'd..p.j' }],
    sections: {
      A: [
        ['Em', 'E5 - F#5 G5 - E5'], ['A', 'C#5 - E5 A5 - -'], ['Em', 'G5 F#5 E5 B4 - E5'], ['D', 'D5 - - F#5 - -'],
        ['Em', 'E5 - F#5 G5 - B5'], ['A', 'A5 - E5 C#5 - E5'], ['Bm', 'D5 - F#5 B5 - A5'], ['Em', 'G5 - F#5 E5 - -'],
      ],
      B: [
        ['G', 'B5 - G5 D5 - G5'], ['D', 'A5 - F#5 D5 - F#5'], ['C', 'G5 - E5 C5 - E5'], ['Bm', 'F#5 - D5 B4 - -'],
        ['G', 'D5 - G5 B5 - A5'], ['D', 'A5 - F#5 A5 - D6'], ['A', 'C#6 - A5 E5 - A5'], ['Bm', 'B5 - - F#5 - -'],
      ],
      C: [
        ['Em', 'B4 - - E5 - -'], ['D', 'F#5 - - D5 - -'], ['C', 'E5 - - G5 - -'], ['G', 'D5 - - B4 - -'],
        ['Am', 'C5 - E5 A5 - G5'], ['Em', 'G5 - E5 B4 - E5'], ['D', 'F#5 - E5 D5 - A4'], ['Bm', 'B4 - D5 F#5 - -'],
      ],
    },
  },
  // Tarry: a shanty for a boat that did not come back.
  region2: {
    step: 0.262, barSteps: 6, strong: [0],
    lead: FIDDLE, bass: { ...LOW, pattern: 'R..5..' }, chords: { ...STRUM, pattern: '..x.1.' }, pad: 0.02,
    drums: 'd.....', extraDrums: '......', extraArp: '......',
    order: 'ABAC',
    turns: [{}, { lead: PIPE, drums: 'd..p..' }, { second: PIPE, drums: 'd..p..' }, { lead: HARP, drums: '......' }],
    sections: {
      A: [
        ['Dm', 'D5 - A4 F4 - A4'], ['Dm', 'D5 - E5 F5 - -'], ['Bb', 'F5 - D5 Bb4 - D5'], ['F', 'C5 - - A4 - -'],
        ['Gm', 'Bb4 - D5 G5 - F5'], ['Dm', 'F5 - E5 D5 - A4'], ['A', 'C#5 - E5 A5 - G5'], ['Dm', 'F5 - E5 D5 - -'],
      ],
      B: [
        ['F', 'A5 - F5 C5 - F5'], ['C', 'G5 - E5 C5 - -'], ['Bb', 'F5 - D5 Bb4 - F4'], ['F', 'A4 - - C5 - -'],
        ['Gm', 'D5 - Bb4 G4 - Bb4'], ['Dm', 'A4 - D5 F5 - -'], ['A', 'E5 - C#5 A4 - C#5'], ['A', 'E5 - - - - -'],
      ],
      C: [
        ['Dm', 'A4 - - - - -'], ['C', 'G4 - - - - -'], ['Bb', 'F4 - - Bb4 - -'], ['F', 'A4 - - - - C5'],
        ['Gm', 'D5 - - Bb4 - -'], ['Dm', 'A4 - - F4 - -'], ['A', 'E4 - - A4 - -'], ['A', 'C#5 - - - - -'],
      ],
    },
  },
  // Bagpipes, along the top of a sea wall.
  road2: {
    step: 60 / 116 / 2, barSteps: 8, strong: [0], open: true, drone: { wave: 'organ', vol: 0.035, notes: 'A2 E3' },
    lead: SHAWM, bass: { ...LOW, pattern: 'R..5R.5.' }, chords: { ...STRUM, pattern: '..x...x.' },
    drums: 'd..pd...', extraDrums: '........', extraArp: '........',
    order: 'ABAB',
    turns: [{ lead: LUTE, drums: 'd...d...' }, {}, { lead: FIDDLE, second: LUTE }, { second: PIPE, drums: 'd..pd.pj' }],
    sections: {
      A: [
        ['Am', 'A4 - C5 D5 E5 - E5 D5'], ['G', 'D5 - B4 - G4 - B4 -'], ['Am', 'C5 - E5 - A5 - G5 E5'], ['D', 'F#5 - D5 - A4 - - -'],
        ['Am', 'A5 - G5 E5 C5 - E5 -'], ['G', 'G5 - D5 - B4 - D5 -'], ['Em', 'E5 - D5 B4 G4 - B4 -'], ['Am', 'A4 - - - A4 - - -'],
      ],
      B: [
        ['C', 'G5 - E5 G5 C6 - G5 -'], ['G', 'B5 - G5 - D5 - G5 -'], ['D', 'A5 - F#5 A5 D6 - A5 -'], ['Am', 'C6 - B5 A5 E5 - - -'],
        ['F', 'A5 - F5 A5 C6 - A5 -'], ['C', 'G5 - E5 - C5 - E5 -'], ['G', 'D5 - G5 - B5 - A5 G5'], ['Am', 'A5 - - - E5 - - -'],
      ],
    },
  },
  // Vigil. It is the title march, a tone lower, with its hat in its hands.
  region3: {
    step: 60 / 70 / 2, barSteps: 8, strong: [0, 4], pad: 0.03, men: { vol: 0.05, len: 7.6, pattern: 'R.......' },
    lead: FIDDLE, bass: { ...VIOL, pattern: 'R...5...' }, chords: { ...HARPS, pattern: '..1.2.1.' },
    drums: 'd.......', extraDrums: '........', extraArp: '........',
    order: 'ABC',
    turns: [{}, { lead: CHOIR, second: HARP }, { lead: HARP, drums: '........' }],
    sections: {
      A: [
        ['Cm', 'C5 - G4 C5 Eb5 - D5 C5'], ['Bb', 'Bb4 - D5 - F5 - D5 -'], ['Fm', 'Ab4 - C5 - F5 - Eb5 D5'], ['G', 'D5 - B4 - G4 - - -'],
        ['Cm', 'C5 - G4 C5 Eb5 - D5 C5'], ['Ab', 'Ab4 - C5 Eb5 Ab5 - G5 F5'], ['G', 'G5 F5 Eb5 D5 B4 - D5 -'], ['Cm', 'C5 - - - G4 - C4 -'],
      ],
      B: [
        ['Ab', 'C5 - - - Eb5 - - F5'], ['Eb', 'G5 - - F5 Eb5 - Bb4 -'], ['Fm', 'Ab5 - - G5 F5 - C5 -'], ['G', 'D5 - - - G5 - - -'],
        ['Ab', 'C6 - - Bb5 Ab5 - Eb5 -'], ['Fm', 'Ab5 - G5 F5 C5 - F5 -'], ['Ddim', 'D5 - F5 - Ab5 - F5 -'], ['G', 'G5 - - - B4 - D5 -'],
      ],
      C: [
        ['Cm', 'C5 - - - Eb5 - - -'], ['Cm', 'G4 - - - - - - -'], ['Fm', 'F4 - - - Ab4 - - -'], ['G', 'G4 - - - B4 - - -'],
        ['Cm', 'C5 - - - Eb5 - D5 C5'], ['Ab', 'C5 - - - Ab4 - - -'], ['Fm', 'F5 - - Eb5 C5 - Ab4 -'], ['G', 'B4 - D5 - G5 - - -'],
      ],
    },
  },
  // Everybody in the capital walks as if there were somebody asleep.
  road3: {
    step: 60 / 90 / 2, barSteps: 8, strong: [0], open: true, pad: 0.03,
    lead: LUTE, bass: { ...LOW, pattern: 'R.......' }, chords: { ...HARPS, pattern: '..1.0.1.' },
    drums: 'd...d...', extraDrums: '........', extraArp: '........',
    order: 'ABAB',
    turns: [{}, { lead: PIPE }, { lead: FIDDLE, second: LUTE, drums: 'd..pd...' }, { lead: PIPE, second: CHOIR, drums: 'd..pd...' }],
    sections: {
      A: [
        ['Gm', 'D5 - G4 - Bb4 - D5 -'], ['F', 'C5 - A4 - F4 - A4 -'], ['Gm', 'Bb4 - D5 - G5 - F5 D5'], ['Dm', 'F5 - - - D5 - A4 -'],
        ['Eb', 'G5 - Eb5 - Bb4 - Eb5 -'], ['Bb', 'F5 - D5 - Bb4 - D5 -'], ['Cm', 'C5 - Eb5 - D5 C5 Bb4 A4'], ['Gm', 'G4 - - - Bb4 - D5 -'],
      ],
      B: [
        ['Bb', 'D5 - F5 - Bb5 - A5 F5'], ['F', 'C5 - F5 - A5 - - -'], ['Gm', 'Bb5 - A5 G5 D5 - G5 -'], ['Dm', 'F5 - D5 - A4 - - -'],
        ['Eb', 'G5 - - F5 Eb5 - Bb4 -'], ['Cm', 'Eb5 - D5 C5 G4 - C5 -'], ['F', 'A4 - C5 - F5 - Eb5 C5'], ['D', 'D5 - - - F#5 - A5 -'],
      ],
    },
  },
  // --- battles: sixteenths underneath, so the drums can gallop ---
  // The Toll Marches: farm boys with a very fast fiddle.
  war0: {
    step: 60 / 148 / 4, barSteps: 16, strong: [0, 8], double: true, pad: 0.032,
    lead: WARFIDDLE,
    bass: { ...CHUG, pattern: 'R.RRR.RRR.RR5.8.' },
    chords: { ...WARSTRUM, pattern: 'x...x.x...x.x...' },
    drums: 'K.h.S.hkK.k.S.h.', fill: 'K.k.S.S.ttttSSSS', extraDrums: '..hh.hh...hh.hhh', extraArp: '0.1.2.1.0.1.2.1.',
    order: 'ABAC',
    turns: [{}, { lead: WARSHAWM }, { second: WARPIPE }, { lead: WARPIPE, second: WARFIDDLE }],
    sections: {
      A: [
        ['Em', 'E5 . E5 F#5 G5 . F#5 E5'], ['D', 'F#5 . D5 . A4 . D5 .'], ['Em', 'E5 . G5 . B5 . A5 G5'], ['B7', 'F#5 - . D#5 B4 - . .'],
        ['Em', 'E5 . E5 F#5 G5 . A5 B5'], ['C', 'C6 . B5 A5 G5 . E5 .'], ['D', 'A5 . F#5 . D5 E5 F#5 A5'], ['Em', 'G5 - F#5 - E5 - . .'],
      ],
      B: [
        ['G', 'D5 G5 B5 . D5 G5 B5 .'], ['D', 'D5 F#5 A5 . D5 F#5 A5 .'], ['Am', 'C5 E5 A5 . C5 E5 A5 .'], ['Em', 'B4 E5 G5 . B5 - - .'],
        ['C', 'C6 - B5 A5 G5 - E5 -'], ['D', 'A5 - G5 F#5 D5 - A4 -'], ['B7', 'B4 . D#5 . F#5 . A5 .'], ['B7', 'B5 - - - B4 - - -'],
      ],
      C: [
        ['C', 'E5 - - G5 C6 - B5 -'], ['G', 'B5 - - G5 D5 - - -'], ['Am', 'C5 - - E5 A5 - G5 -'], ['Em', 'G5 - - E5 B4 - - -'],
        ['C', 'G5 A5 G5 E5 C5 . E5 .'], ['D', 'F#5 G5 F#5 D5 A4 . D5 .'], ['B7', 'D#5 E5 F#5 . A5 G5 F#5 .'], ['B7', 'B5 . B5 . B5 . . .'],
      ],
    },
  },
  // The Frozen Audit: cold, exact, and coming for you.
  war1: {
    step: 60 / 140 / 4, barSteps: 16, strong: [0, 8], double: true, pad: 0.034,
    lead: { wave: 'bell', vol: 0.34, len: 3, echo: true },
    bass: { ...CHUG, pattern: 'R.R.R.RRR.R.5.5R' },
    chords: { wave: 'thin', vol: 0.085, len: 0.8, pattern: '0120120101201201' },
    drums: 'K..kS..kK.kkS...', fill: 'K.K.S.SSt.t.SStt', extraDrums: 'h.hh.hh.h.h..hhh', extraArp: '2.1.0.1.2.1.0.1.',
    order: 'ABAC',
    turns: [{}, { lead: WARSHAWM }, { second: WARFIDDLE }, { lead: WARFIDDLE, second: { ...CHOIR, vol: 0.1 } }],
    sections: {
      A: [
        ['Bm', 'B4 . D5 . F#5 . . D5'], ['Bm', 'B5 - A5 F#5 D5 - . .'], ['G', 'B4 . D5 . G5 . . D5'], ['F#', 'F#5 - E5 C#5 A#4 - . .'],
        ['Bm', 'B4 . D5 . F#5 . . B5'], ['Em', 'G5 - F#5 E5 B4 - . .'], ['F#7', 'C#5 . E5 . F#5 . A#5 .'], ['Bm', 'B5 - - - F#5 - D5 -'],
      ],
      B: [
        ['D', 'A5 - - F#5 A5 - D6 -'], ['A', 'C#6 - - A5 E5 - - -'], ['Em', 'B5 - - G5 B5 - E5 -'], ['Bm', 'D6 - C#6 - B5 - - -'],
        ['G', 'B5 A5 G5 . D5 . G5 .'], ['A', 'C#6 B5 A5 . E5 . A5 .'], ['F#', 'A#5 . F#5 . C#5 . F#5 .'], ['F#7', 'E5 - C#5 - A#4 - F#4 -'],
      ],
      C: [
        ['Bm', 'F#5 . F#5 . F#5 . D5 .'], ['C', 'G5 . G5 . G5 . E5 .'], ['Bm', 'F#5 . F#5 . B5 . F#5 .'], ['F#', 'C#5 . . A#4 F#4 - - -'],
        ['G', 'D5 . G5 . B5 . D6 .'], ['A', 'C#6 . A5 . E5 . A5 .'], ['F#', 'F#5 G5 F#5 E5 C#5 . A#4 .'], ['F#', 'F#5 . F#5 . F#5 . . .'],
      ],
    },
  },
  // The Gilded Coast: a shanty that has had too much coffee.
  war2: {
    step: 60 / 124 / 6, barSteps: 12, strong: [0, 6], double: true, pad: 0.032,
    lead: WARSHAWM,
    bass: { ...CHUG, pattern: 'R.RR.R5.55.8' },
    chords: { ...WARSTRUM, pattern: '..x.x...x.x.' },
    drums: 'K.h.k.S.h.kh', fill: 'K.k.S.ttSSSS', extraDrums: 'h.hhh.c.hhhh', extraArp: '0.1.2.2.1.0.',
    order: 'ABAC',
    turns: [{}, { lead: WARFIDDLE }, { second: WARFIDDLE }, { lead: WARPIPE, second: WARSHAWM }],
    sections: {
      A: [
        ['Am', 'A4 C5 E5 A5 . E5'], ['Am', 'E5 G5 E5 C5 - .'], ['G', 'G4 B4 D5 G5 . D5'], ['Em', 'B5 G5 E5 B4 - .'],
        ['F', 'A5 . A5 C6 . A5'], ['C', 'G5 . E5 C5 . E5'], ['E', 'B4 D5 E5 G#5 . B5'], ['Am', 'A5 - - A4 - .'],
      ],
      B: [
        ['F', 'C6 - A5 F5 - A5'], ['G', 'B5 - G5 D5 - G5'], ['Am', 'C6 - B5 A5 - E5'], ['Am', 'E5 - C5 A4 - -'],
        ['Dm', 'F5 - D5 A5 - F5'], ['Am', 'E5 - C5 A5 - E5'], ['E', 'G#5 - B5 E5 - G#5'], ['E', 'B5 - - E5 - -'],
      ],
      C: [
        ['Am', 'A5 A5 . A5 G5 E5'], ['G', 'G5 G5 . G5 E5 D5'], ['F', 'F5 F5 . F5 A5 C6'], ['E', 'B5 . G#5 E5 - .'],
        ['Am', 'E5 . A5 C6 . A5'], ['Dm', 'D6 . A5 F5 . A5'], ['E', 'G#5 . B5 E5 . D5'], ['E', 'B4 . . E5 . .'],
      ],
    },
  },
  // Your own castle: the title march again, but this time he means it.
  war3: {
    step: 60 / 156 / 4, barSteps: 16, strong: [0, 8], double: true, pad: 0.036,
    lead: WARSHAWM,
    bass: { ...CHUG, pattern: 'RRR.RRR.RRR.5.8.' },
    chords: { ...WARSTRUM, pattern: 'x.....x...x.....' },
    men: { vol: 0.1, len: 6.5, pattern: 'x.......x.......' },
    drums: 'K.k.S.k.K.kkS.h.', fill: 'KKS.KKS.ttttSSSS', extraDrums: 'h.h.h.hhh.h.hhhh', extraArp: '0121012101210121',
    order: 'ABAC',
    turns: [{}, { lead: WARFIDDLE, second: { ...CHOIR, vol: 0.1 } }, { second: WARFIDDLE }, { lead: WARFIDDLE, second: WARSHAWM }],
    sections: {
      A: [
        ['Cm', 'C5 . G4 C5 Eb5 . D5 C5'], ['G', 'B4 . D5 . B4 . . G4'], ['Fm', 'F4 . Ab4 C5 F5 . Eb5 D5'], ['G', 'B4 - D5 - G4 . . .'],
        ['Cm', 'C5 . G4 C5 Eb5 . D5 C5'], ['Ab', 'Ab4 . C5 Eb5 Ab5 . G5 F5'], ['G', 'G5 F5 Eb5 D5 B4 . D5 .'], ['Cm', 'C5 . Eb5 . G5 . C6 .'],
      ],
      B: [
        ['Ab', 'C6 - - Ab5 Eb5 - Ab5 -'], ['Bb', 'D6 - - Bb5 F5 - Bb5 -'], ['Cm', 'Eb5 - G5 - C6 - Bb5 Ab5'], ['Gm', 'G5 - - - D5 - - -'],
        ['Fm', 'Ab5 - G5 F5 C5 - F5 -'], ['Cm', 'G5 - F5 Eb5 C5 - Eb5 -'], ['Ddim', 'F5 - D5 - Ab5 - F5 -'], ['G', 'G5 . G5 . G5 . B5 .'],
      ],
      C: [
        ['Cm', 'C6 . C6 . G5 . Eb5 .'], ['Bb', 'Bb5 . Bb5 . F5 . D5 .'], ['Ab', 'Ab5 . Ab5 . Eb5 . C5 .'], ['G', 'G5 . B5 . D6 - - -'],
        ['Fm', 'C6 - Ab5 - F5 - Ab5 -'], ['Cm', 'G5 - Eb5 - C5 - Eb5 -'], ['G', 'D5 Eb5 F5 . G5 Ab5 B5 .'], ['G', 'D6 . B5 . G5 . . .'],
      ],
    },
  },
  // The second tune in any fight. Whoever wrote it had a horse.
  charge: {
    step: 60 / 138 / 6, barSteps: 12, strong: [0, 6], double: true, open: true,
    lead: WARFIDDLE, bass: { ...CHUG, pattern: 'R.RR.RR.RR.5' }, chords: { ...WARSTRUM, pattern: 'x...x.x...x.' },
    drums: 'K.k.S.K.kkS.', fill: 'K.S.S.ttSSSS', extraDrums: 'h.hhh.hhh.hh', extraArp: '0.1.2.1.2.1.',
    order: 'ABACAB',
    turns: [{}, { lead: WARSHAWM }, { lead: WARPIPE, second: WARFIDDLE }, { lead: WARSHAWM }, { second: WARSHAWM }, { lead: WARSHAWM, second: WARFIDDLE }],
    sections: {
      A: [
        ['Am', 'A5 G5 E5 C5 . E5'], ['G', 'D5 E5 D5 B4 . D5'], ['Am', 'C5 E5 A5 C6 . A5'], ['G', 'B5 A5 G5 D5 . G5'],
        ['Am', 'A5 G5 E5 C5 . E5'], ['D', 'F#5 A5 F#5 D5 . A5'], ['Em', 'G5 F#5 E5 B4 . E5'], ['Am', 'A4 . C5 E5 . .'],
      ],
      B: [
        ['F', 'C6 - A5 F5 - A5'], ['C', 'G5 - E5 C5 - E5'], ['Dm', 'F5 - A5 D6 - A5'], ['Am', 'C6 - B5 A5 - -'],
        ['F', 'A5 C6 A5 F5 A5 F5'], ['G', 'B5 G5 D5 G5 B5 G5'], ['Em', 'E5 G5 B5 E5 G5 B5'], ['E', 'G#5 - B5 E5 - .'],
      ],
      C: [
        ['Am', 'E5 . E5 E5 . D5'], ['Am', 'C5 . A4 A4 . .'], ['G', 'D5 . D5 D5 . C5'], ['G', 'B4 . G4 G4 . .'],
        ['F', 'A4 C5 F5 A5 . F5'], ['C', 'G4 C5 E5 G5 . E5'], ['E', 'B4 E5 G#5 B5 . G#5'], ['E', 'B5 . E5 B4 . .'],
      ],
    },
  },
  // Strongholds. The sort of wall that has a second wall behind it.
  siege: {
    step: 60 / 150 / 4, barSteps: 16, strong: [0, 8], double: true, open: true, pad: 0.03,
    lead: WARSHAWM, bass: { ...CHUG, pattern: 'R..RR..RR..RR.5.' }, chords: { ...WARSTRUM, pattern: 'x.....x.x.....x.' },
    men: { vol: 0.1, len: 6.5, pattern: 'x.......x.......' },
    drums: 'K..kS..kK.kkS.k.', fill: 'K.SSK.SSttttSSSS', extraDrums: 'h.hhh.hhh.hhh.hh', extraArp: '0.1.2.1.0.1.2.1.',
    order: 'ABAC',
    turns: [{}, { lead: WARFIDDLE, second: WARSHAWM }, { second: WARPIPE }, { second: { ...CHOIR, vol: 0.1 } }],
    sections: {
      A: [
        ['Dm', 'D5 . D5 E5 F5 . E5 D5'], ['C', 'E5 . C5 . G4 . C5 .'], ['Dm', 'D5 . F5 . A5 . G5 F5'], ['Am', 'E5 - . C5 A4 - . .'],
        ['Dm', 'D5 . D5 E5 F5 . G5 A5'], ['Bb', 'Bb5 . A5 G5 F5 . D5 .'], ['C', 'G5 . E5 . C5 D5 E5 G5'], ['Dm', 'F5 - E5 - D5 - . .'],
      ],
      B: [
        ['Bb', 'D5 F5 Bb5 . D5 F5 Bb5 .'], ['F', 'C5 F5 A5 . C5 F5 A5 .'], ['Gm', 'Bb4 D5 G5 . Bb4 D5 G5 .'], ['Dm', 'A5 - - F5 D5 - - .'],
        ['Bb', 'Bb5 - A5 G5 F5 - D5 -'], ['C', 'C6 - Bb5 A5 G5 - E5 -'], ['A', 'A5 . E5 . C#5 . E5 .'], ['A', 'A5 - - - A4 - - -'],
      ],
      C: [
        ['Dm', 'A5 . A5 . A5 . F5 .'], ['C', 'G5 . G5 . G5 . E5 .'], ['Bb', 'F5 . F5 . F5 . D5 .'], ['Am', 'E5 . . C5 A4 - - .'],
        ['Gm', 'D5 . G5 . Bb5 . A5 G5'], ['Dm', 'A5 . F5 . D5 . F5 .'], ['Eb', 'G5 . Bb5 . Eb5 . G5 .'], ['A', 'A5 . A5 . A5 . . .'],
      ],
    },
  },
  // Whoever is sitting in the chair. Listen for a tea song underneath.
  king: {
    step: 60 / 164 / 4, barSteps: 12, strong: [0], double: true, pad: 0.04,
    lead: WARFIDDLE,
    bass: { ...CHUG, pattern: 'R.RRR.R.RR5.' },
    chords: { wave: 'bell', vol: 0.1, len: 1.6, echo: true, pattern: '..1.2...1.2.' },
    men: { vol: 0.1, len: 10, pattern: 'x...........' },
    drums: 'K.h.S.h.S.hk', fill: 'K.S.S.ttSSSS', extraDrums: 'h.hhh.hhh.hh', extraArp: '0.1.2.1.2.1.',
    order: 'ABAC',
    turns: [{}, { lead: WARSHAWM }, { second: { ...CHOIR, vol: 0.12 } }, { lead: WARSHAWM, second: WARFIDDLE }],
    sections: {
      A: [
        ['Dm', 'A4 - F4 A4 D5 -'], ['Am', 'C5 - - E4 - -'], ['Bb', 'Bb4 - F4 Bb4 D5 -'], ['Gm', 'Bb4 - - - A4 G4'],
        ['Gm', 'G4 - Bb4 D5 - C5'], ['Dm', 'A4 - D5 F5 - -'], ['Bb', 'F5 - D5 Bb4 - D5'], ['A', 'C#5 - - E5 - -'],
      ],
      B: [
        ['Dm', 'D5 . A4 D5 F5 .'], ['A', 'E5 . C#5 A4 . .'], ['Gm', 'G5 . D5 G5 Bb5 .'], ['A', 'A5 . E5 C#5 . .'],
        ['Bb', 'D6 - Bb5 F5 - Bb5'], ['F', 'C6 - A5 F5 - A5'], ['Gm', 'Bb5 A5 G5 D5 - G5'], ['A', 'A5 . A5 A5 . .'],
      ],
      C: [
        ['F', 'C6 - A5 C6 F5 -'], ['C', 'G5 - - E5 - -'], ['Dm', 'D6 - A5 F5 A5 -'], ['Bb', 'D6 - - Bb5 - -'],
        ['Gm', 'Bb5 - G5 D5 - G5'], ['Dm', 'A5 - F5 D5 - F5'], ['A', 'E5 - G5 A5 - C#6'], ['A', 'C#6 . . A5 . .'],
      ],
    },
  },
  // Wren's tea song. The ghost has been humming it all along.
  edie: {
    // Somebody small going down a flight of stairs, trying not to wake anybody.
    step: 60 / 63 / 2, barSteps: 6, strong: [0], pad: 0.04,
    lead: HARP,
    bass: { wave: 'lute', vol: 0.36, len: 5, attack: 0.05, pattern: 'R.....' },
    chords: { wave: 'bell', vol: 0.07, len: 2.4, echo: true, pattern: '...1..' },
    drums: '......', extraDrums: '......', extraArp: '0.1.2.',
    order: 'ABA',
    sections: {
      A: [
        ['Dm', 'A5 - - F5 - -'], ['Gm', 'G5 - - D5 - -'], ['Dm', 'F5 - - D5 - -'], ['A', 'E5 - - C#5 - -'],
        ['Bb', 'D5 - - Bb4 - -'], ['F', 'C5 - - A4 - -'], ['Gm', 'Bb4 - A4 G4 - -'], ['A', 'A4 - - - . .'],
      ],
      B: [
        ['Bb', 'D5 - E5 F5 - -'], ['C', 'E5 - - G5 - -'], ['F', 'A5 - - - G5 F5'], ['Dm', 'F5 - - D5 - -'],
        ['Gm', 'Bb5 - - A5 - G5'], ['Dm', 'A5 - - F5 - -'], ['A', 'E5 - - C#5 - -'], ['Dm', 'D5 - - - . .'],
      ],
    },
  },
  tea: {
    step: 60 / 78 / 2, barSteps: 6, strong: [0], pad: 0.045,
    lead: LUTE,
    bass: { wave: 'lute', vol: 0.4, len: 4, attack: 0.03, pattern: 'R.....' },
    chords: { wave: 'bell', vol: 0.1, len: 1.8, echo: true, pattern: '..1.2.' },
    drums: '......', extraDrums: '......', extraArp: '0.1.2.',
    order: 'ABA',
    turns: [{}, { lead: PIPE }, { second: HARP }],
    sections: {
      A: [
        ['F', 'C5 - A4 C5 F5 -'], ['C', 'E5 - - G4 - -'], ['Dm', 'D5 - A4 D5 F5 -'], ['Bb', 'D5 - - - - -'],
        ['Gm', 'Bb4 - D5 G5 - F5'], ['C', 'E5 - - C5 - -'], ['Bb', 'D5 - Bb4 F4 - G4'], ['F', 'A4 - - - . .'],
      ],
      B: [
        ['Bb', 'F5 - - D5 - -'], ['F', 'C5 - - A4 - -'], ['Gm', 'Bb4 - D5 G5 - -'], ['C', 'E5 - - - . .'],
        ['Am', 'C5 - - E5 - -'], ['Dm', 'D5 - F5 A5 - -'], ['Bb', 'F5 - D5 Bb4 - -'], ['C', 'C5 - - G4 - -'],
      ],
    },
  },
  // The same tune, out of a box. It has never got past the middle.
  box: {
    step: 0.32, barSteps: 6, strong: [0], pad: 0,
    lead: { wave: 'bell', vol: 0.34, len: 2.2, echo: true },
    bass: { wave: 'bell', vol: 0.12, len: 2, pattern: 'R.....' },
    chords: { wave: 'bell', vol: 0.05, len: 1.4, echo: true, pattern: '..1.2.' },
    drums: '......', extraDrums: '......', extraArp: '......',
    order: 'AA',
    sections: {
      A: [
        ['F', 'C5 - A4 C5 F5 -'], ['C', 'E5 - - G4 - -'], ['Dm', 'D5 - A4 D5 F5 -'], ['Bb', 'D5 - - - - -'],
        ['Gm', 'Bb4 - D5 G5 - F5'], ['C', 'E5 - . . . .'], ['C', '. . . . . .'], ['C', '. . . . . .'],
      ],
    },
  },
  // What Tarry thinks comes next. Everybody at once, and somebody banging a table.
  party: {
    step: 60 / 132 / 2, barSteps: 6, strong: [0], pad: 0.03,
    lead: FIDDLE,
    bass: { wave: 'lute', vol: 0.4, len: 1.6, pattern: 'R..5..' },
    chords: { ...STRUM, pattern: '..x..x' },
    drums: 'd..p..', extraDrums: '......', extraArp: '0.1.2.',
    order: 'ABAC',
    turns: [{}, { lead: PIPE, second: FIDDLE }, { lead: SHAWM, second: PIPE }, { second: LUTE }],
    sections: {
      A: [
        ['F', 'C5 - A4 C5 F5 -'], ['C', 'E5 - C5 G4 - -'], ['Dm', 'D5 - A4 D5 F5 -'], ['Bb', 'D5 - C5 Bb4 - -'],
        ['Gm', 'Bb4 - D5 G5 - F5'], ['C', 'E5 - D5 C5 - -'], ['Bb', 'D5 - Bb4 F4 - G4'], ['F', 'A4 - C5 F5 - -'],
      ],
      B: [
        ['F', 'A5 - F5 C5 F5 A5'], ['C', 'G5 - E5 C5 - E5'], ['Bb', 'F5 - D5 Bb4 D5 F5'], ['F', 'C5 - A4 F4 - -'],
        ['Gm', 'G5 - F5 D5 - Bb4'], ['Dm', 'A4 D5 F5 A5 - -'], ['C', 'G5 F5 E5 D5 - C5'], ['F', 'F5 - - C5 F5 -'],
      ],
      C: [
        ['Bb', 'F5 - D5 F5 Bb5 -'], ['F', 'A5 - F5 C5 - -'], ['Gm', 'Bb4 - D5 G5 - Bb5'], ['C', 'G5 - E5 C5 - -'],
        ['Am', 'C5 - E5 A5 - G5'], ['Dm', 'F5 - A5 D5 - -'], ['Bb', 'D5 - F5 Bb5 - A5'], ['C', 'G5 - - C5 - -'],
      ],
    },
  },
  // The tea song again, very slowly, by somebody who has just been told.
  wren: {
    step: 60 / 60 / 2, barSteps: 6, strong: [0], pad: 0.075,
    lead: { wave: 'strings', vol: 0.2, len: 1.8, attack: 0.14, echo: true },
    bass: { wave: 'lute', vol: 0.4, len: 5, attack: 0.06, pattern: 'R.....' },
    chords: { wave: 'harp', vol: 0.12, len: 3, echo: true, pattern: '012...' },
    drums: '......', extraDrums: '......', extraArp: '0.1.2.',
    order: 'ABAC',
    sections: {
      A: [
        ['Dm', 'A4 - - D5 - -'], ['Bb', 'F5 - - D5 - -'], ['F', 'C5 - A4 C5 F5 -'], ['C', 'E5 - - G4 - -'],
        ['Dm', 'D5 - A4 D5 F5 -'], ['Bb', 'D5 - - - - -'], ['Gm', 'Bb4 - - G4 - -'], ['A', 'A4 - - C#5 - -'],
      ],
      B: [
        ['Bb', 'F5 - - D5 - -'], ['F', 'C5 - - A4 - -'], ['Gm', 'Bb4 - D5 G5 - -'], ['Dm', 'F5 - - A5 - -'],
        ['Bb', 'Bb5 - A5 F5 - D5'], ['Gm', 'G5 - - D5 - -'], ['A', 'E5 - - C#5 - -'], ['A', 'A4 - - - . .'],
      ],
      C: [
        ['F', 'A4 - - C5 - -'], ['Am', 'E5 - - C5 - -'], ['Bb', 'D5 - - F5 - -'], ['C', 'E5 - - - - -'],
        ['Dm', 'D5 - - A4 - -'], ['Gm', 'Bb4 - - D5 - -'], ['Bb', 'D5 - Bb4 F4 - G4'], ['F', 'A4 - - - . .'],
      ],
    },
  },
  // Bowed, and slower than anybody ought to be able to play it. The tea song is in the middle, whole, for the first time.
  grief: {
    step: 60 / 52 / 2, barSteps: 6, strong: [0], pad: 0.085,
    lead: { wave: 'strings', vol: 0.23, len: 2, attack: 0.18, echo: true },
    bass: { wave: 'strings', vol: 0.16, len: 6, attack: 0.12, pattern: 'R.....' },
    chords: { wave: 'harp', vol: 0.1, len: 3, echo: true, pattern: '0.1.2.' },
    drums: '......', extraDrums: '......', extraArp: '......',
    order: 'ACB',
    sections: {
      A: [
        ['Dm', 'A4 - - - - -'], ['Gm', 'D5 - - Bb4 - -'], ['Dm', 'A4 - - F4 - -'], ['A', 'E4 - - - . .'],
        ['Bb', 'F4 - - Bb4 - D5'], ['Gm', 'D5 - - Bb4 - -'], ['A', 'C#5 - - A4 - -'], ['Dm', 'D5 - - - - -'],
      ],
      C: [
        ['F', 'C5 - A4 C5 F5 -'], ['C', 'E5 - - G4 - -'], ['Dm', 'D5 - A4 D5 F5 -'], ['Bb', 'D5 - - - - -'],
        ['Gm', 'Bb4 - D5 G5 - F5'], ['C', 'E5 - - C5 - -'], ['Bb', 'D5 - Bb4 F4 - G4'], ['Dm', 'A4 - - - . .'],
      ],
      B: [
        ['Dm', 'F5 - - A5 - -'], ['Bb', 'Bb5 - A5 F5 - D5'], ['F', 'C6 - - A5 - -'], ['C', 'G5 - - E5 - -'],
        ['Gm', 'Bb5 - - G5 - D5'], ['Dm', 'F5 - E5 D5 - A4'], ['A', 'C#5 - E5 A5 - G5'], ['Dm', 'F5 - E5 D5 - -'],
      ],
    },
  },
  // The whole of it, with the lights on.
  home: {
    step: 60 / 86 / 2, barSteps: 6, strong: [0], pad: 0.06,
    lead: HARP,
    bass: { wave: 'lute', vol: 0.4, len: 2.8, attack: 0.03, pattern: 'R..5..' },
    chords: { wave: 'bell', vol: 0.09, len: 1.8, echo: true, pattern: '0.1.2.' },
    drums: '......', extraDrums: '......', extraArp: '0.1.2.',
    order: 'ABCB',
    turns: [{ lead: LUTE }, { lead: PIPE, second: HARP }, { lead: FIDDLE }, { lead: FIDDLE, second: PIPE }],
    sections: {
      A: [
        ['F', 'C5 - A4 C5 F5 -'], ['C', 'E5 - - G4 - -'], ['Dm', 'D5 - A4 D5 F5 -'], ['Bb', 'D5 - - - - -'],
        ['Gm', 'Bb4 - D5 G5 - F5'], ['C', 'E5 - - C5 - -'], ['Bb', 'D5 - Bb4 F4 - G4'], ['F', 'A4 - - - . .'],
      ],
      B: [
        ['F', 'A5 - F5 A5 C6 -'], ['C', 'G5 - E5 C5 - -'], ['Bb', 'F5 - D5 F5 Bb5 -'], ['F', 'A5 - - F5 - -'],
        ['Gm', 'G5 - Bb5 D5 - G5'], ['Dm', 'F5 - A5 D5 - F5'], ['C', 'E5 - G5 C6 - Bb5'], ['F', 'A5 - - - . .'],
      ],
      C: [
        ['Bb', 'D5 - - F5 - -'], ['F', 'C5 - - A4 - -'], ['Gm', 'D5 - - Bb4 - -'], ['C', 'G4 - - E5 - -'],
        ['Dm', 'F5 - - D5 - -'], ['Bb', 'D5 - Bb4 F4 - Bb4'], ['C', 'C5 - - E5 - G5'], ['F', 'F5 - - - - -'],
      ],
    },
  },
  boss: {
    step: 60 / 168 / 4, barSteps: 16, strong: [0, 8], double: true, pad: 0.034,
    lead: WARSHAWM,
    bass: { ...CHUG, pattern: 'R.RRR.RRR.R.5.8R' },
    chords: { ...WARSTRUM, pattern: 'x.....x.....x...' },
    men: { vol: 0.1, len: 6.5, pattern: 'x.......x.......' },
    drums: 'K.k.S..kK.kkS.k.', fill: 'K.SSK.SSttttSSSS', extraDrums: 'h.hhh.hhh.hhh.hh', extraArp: '0121012101210121',
    order: 'ABAC',
    turns: [{}, { lead: WARFIDDLE, second: { ...CHOIR, vol: 0.1 } }, { second: WARFIDDLE }, { second: { ...CHOIR, vol: 0.12 } }],
    sections: {
      A: [
        ['Em', 'E5 . E5 . G5 . E5 .'], ['F', 'F5 . F5 . A5 . F5 .'], ['Em', 'E5 . B4 . G4 . B4 .'], ['D#dim', 'D#5 . F#5 . A5 . F#5 .'],
        ['Em', 'E5 . E5 G5 B5 . G5 .'], ['C', 'C6 . B5 . G5 . E5 .'], ['F', 'A5 . F5 . C5 . F5 .'], ['B7', 'B4 . D#5 . F#5 . A5 .'],
      ],
      B: [
        ['Am', 'A5 - - E5 C5 - - E5'], ['Em', 'G5 - - E5 B4 - - -'], ['Am', 'C6 - - A5 E5 - - A5'], ['B7', 'B5 - - - F#5 - D#5 -'],
        ['C', 'E5 - G5 - C6 - - B5'], ['G', 'B5 - G5 - D5 - G5 -'], ['F', 'A5 - F5 - C5 - A4 -'], ['B7', 'D#5 - F#5 - B5 - - -'],
      ],
      C: [
        ['Em', 'E4 . . E4 . . E4 .'], ['Em', 'G4 . . F#4 E4 . . .'], ['F', 'F4 . . F4 . . F4 .'], ['D#dim', 'A4 . . G4 F#4 . . .'],
        ['Em', 'E5 . . E5 . . E5 .'], ['C', 'G5 . . F#5 E5 . . .'], ['B7', 'D#5 . F#5 . A5 . B5 .'], ['B7', 'B5 - - - - - - -'],
      ],
    },
  },
};
export const SONG_NAMES = Object.keys(DEFS) as SongName[];

/** One sound the player should start. Times are in seconds. */
export interface Voice {
  part: 'lead' | 'second' | 'men' | 'bass' | 'chord' | 'drone' | 'harmony' | 'arp' | 'drum';
  wave: Wave;
  midi: number; // 0 for drums
  hz: number; toHz: number;
  len: number; vol: number; attack: number;
  echo: boolean;
  /** Only audible while things are heating up. */
  hot: boolean;
  /** How far behind the beat, as fingers go across the strings. */
  late: number;
}
export interface Step { chord: Chord; bar: number; beat: number; voices: Voice[] }
export interface Song { name: SongName; /** So that no song is louder than the one before it. */ level: number; stepSeconds: number; barSteps: number; strong: number[]; steps: Step[] }

export const midiHz = (midi: number): number => 440 * 2 ** ((midi - 69) / 12);

const DRUMS: Record<string, [wave: Wave, from: number, to: number, len: number, vol: number]> = {
  b: ['sine', 74, 38, 0.22, 0.42],
  k: ['sine', 130, 42, 0.13, 0.75], s: ['noise', 2300, 1200, 0.1, 0.4], h: ['noise', 7800, 7000, 0.03, 0.13],
  t: ['sine', 190, 85, 0.17, 0.45], c: ['noise', 4200, 3600, 0.06, 0.2],
  d: ['sine', 118, 62, 0.26, 0.5], p: ['noise', 1150, 700, 0.045, 0.3], j: ['noise', 8800, 8200, 0.1, 0.1],
  K: ['sine', 165, 38, 0.17, 0.95], S: ['noise', 1900, 900, 0.15, 0.62], C: ['noise', 6200, 3800, 0.9, 0.24],
};

/** Adjacent notes grind, unless the chord itself asks for them. */
export function clashes(a: number, b: number, chord: Chord): boolean {
  const gap = Math.abs(a - b);
  if (gap === 1) return true;
  const both = chord.pcs.includes(a % 12) && chord.pcs.includes(b % 12);
  return !both && (gap % 12 === 1 || gap % 12 === 11);
}

/** Measured by playing each one through and listening to it with a meter. */
const LEVELS: Record<SongName, number> = {
  hall: 1.3, omen: 0.78, camp: 1.33, map: 1.22, shop: 1.08, inn: 1.29, dust: 1.32, psalm: 1.19, region0: 1.16, road0: 1.23, region1: 1.32, tavern: 1.06, region2: 1.19, road1: 1.07, road2: 1.04, road3: 1.27, war2: 1.14, war1: 1.48, war0: 1.14, tea: 1.32, edie: 1.4, box: 1.2, charge: 1.07, party: 1.26, wren: 0.82, grief: 0.71, home: 1.22, region3: 1.15, legend: 0.92, saga: 0.95, title: 1.05, siege: 0.95, king: 0.99, boss: 0.94, war3: 0.93,
};
/** Once a song has been all the way round, its partner has a turn, and then it comes back. */
export const PARTNER: Partial<Record<SongName, SongName>> = {
  title: 'saga', saga: 'title',
  region0: 'road0', road0: 'region0', region1: 'road1', road1: 'region1', region2: 'road2', road2: 'region2', region3: 'road3', road3: 'region3',
  map: 'inn', war0: 'charge', war1: 'charge', war2: 'charge', war3: 'charge', siege: 'charge', hall: 'camp', camp: 'inn', inn: 'hall', dust: 'camp',
};
export const isBattle = (n: SongName): boolean => /^(war|charge|siege|boss|king)/.test(n);

function build(name: SongName): Song {
  const d = DEFS[name];
  const steps: Step[] = [];
  const bars = [...d.order].flatMap((s, n) => d.sections[s].map(([c, m], i, all) => [c, m, i === all.length - 1, i === 0, d.turns?.[n] ?? {}] as const));
  bars.forEach(([chordName, melody, last, first, turn], bar) => {
    const chord = parseChord(chordName, d.open);
    const lead = turn.lead ?? d.lead;
    const chords = turn.chords ?? d.chords;
    const drums = turn.drums ?? d.drums;
    const tokens = melody.split(' ').flatMap((t) => (!d.double ? [t] : [t, t === '.' ? '.' : '-']));
    const beat = (last && (turn.fill ?? d.fill)) || drums;
    if (tokens.length !== d.barSteps) throw new Error(`${name} bar ${bar + 1} has ${tokens.length} steps`);
    let sounding = 0;
    tokens.forEach((tok, i) => {
      const voices: Voice[] = [];
      const note = (part: Voice['part'], p: Patch, midi: number, steps_: number, hot = false, vol = p.vol, late = 0) =>
        voices.push({ part, wave: p.wave, midi, hz: midiHz(midi), toHz: midiHz(midi), len: steps_ * d.step, vol, attack: p.attack ?? 0.004, echo: !!p.echo, hot, late });
      const hits = (drum: string, hot: boolean) => {
        const hit = DRUMS[drum];
        if (hit) voices.push({ part: 'drum', wave: hit[0], midi: 0, hz: hit[1], toHz: hit[2], len: hit[3], vol: hit[4] * (hot ? 0.8 : 1), attack: 0.001, echo: false, hot, late: 0 });
      };
      if (tok === '.') sounding = 0;
      else if (tok !== '-') {
        sounding = toMidi(tok);
        let held = 1;
        while (tokens[i + held] === '-') held++;
        const len = held > 1 ? held : lead.len;
        // Nobody leans on every note the same.
        const lean = i === 0 ? 1.08 : i % (d.double ? 4 : 2) ? 0.86 : 1;
        note('lead', lead, sounding, len, false, lead.vol * lean);
        // Harmony: the closest chord note at least a third below.
        let low = sounding - 3;
        while (!chord.pcs.includes(low % 12) || clashes(low, sounding, chord)) low--;
        if (turn.second) note('second', turn.second, low, held > 1 ? held : turn.second.len, false, turn.second.vol * 0.62 * lean);
        else note('harmony', { ...lead, wave: 'thin', echo: false }, low, len, true, 0.09);
      }
      const free = (n: number) => !sounding || !clashes(n, sounding, chord);
      const low = d.men?.pattern[i] ?? '.';
      const loud = turn.men ?? d.men?.vol;
      if (low !== '.' && loud) {
        const root = chord.root + (chord.root < 8 ? 48 : 36);
        for (const [n, who] of [[root, 'R'], [root + chord.fifth - chord.bass, '5'], [root + 12, '8']] as const) if ((low === 'x' || low === who) && free(n)) note('men', { wave: 'men', vol: loud, len: d.men!.len, attack: d.double ? 0.03 : 0.12, echo: true }, n, d.men!.len);
      }
      const b = d.bass.pattern[i];
      if (b !== '.') note('bass', d.bass, b === 'R' ? chord.bass : b === '8' ? chord.bass + 12 : chord.fifth, d.bass.len);
      const c = chords.pattern[i];
      const picked = c === 'x' ? chord.notes : c === '.' ? [] : [chord.notes[Number(c) % chord.notes.length]];
      picked.forEach((n, k) => { if (free(n)) note('chord', chords, n, chords.len, false, chords.vol, PLUCKED.includes(chords.wave) ? k * 0.016 : 0); });
      if (!i && d.drone) for (const n of d.drone.notes.split(' ').map(toMidi)) if (chord.pcs.includes(n % 12) || !chord.pcs.some((p) => [1, 11].includes((p - n % 12 + 12) % 12))) note('drone', { ...d.drone, len: d.barSteps, attack: d.step }, n, d.barSteps * 1.08);
      if (!i && d.pad) for (const n of chord.notes) if (free(n)) note('chord', { wave: 'strings', vol: d.pad, len: d.barSteps, attack: d.step * 1.6, echo: true }, n, d.barSteps * 1.05);
      const a = d.extraArp[i];
      if (a !== '.') {
        const n = chord.notes[Number(a) % chord.notes.length] + 12;
        if (free(n)) note('arp', { wave: 'thin', vol: 0.06, len: 0.5 }, n, 0.5, true);
      }
      if (first && !i && d.double) hits('C', false);
      for (const [pattern, hot] of [[beat, false], [d.extraDrums, true]] as const) {
        hits(pattern[i], hot);
      }
      steps.push({ chord, bar, beat: i, voices });
    });
  });
  return { name, level: LEVELS[name], stepSeconds: d.step, barSteps: d.barSteps, strong: d.strong, steps };
}

export const SONGS = Object.fromEntries(SONG_NAMES.map((n) => [n, build(n)])) as Record<SongName, Song>;
