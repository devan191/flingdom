/**
 * The whole soundtrack, written as text. Every tune is original.
 * One bar per line, one token per eighth note: "-" holds, "." rests.
 */
export type SongName = 'title' | 'map' | 'shop' | 'region0' | 'region1' | 'region2' | 'region3' | 'war0' | 'war1' | 'war2' | 'war3' | 'boss' | 'king' | 'tea' | 'edie' | 'box' | 'party' | 'wren' | 'grief' | 'home';
export type Wave = 'thin' | 'reed' | 'square' | 'triangle' | 'sine' | 'bell' | 'noise' | 'piano' | 'strings';
type Bar = [chord: string, melody: string];

interface Patch { wave: Wave; vol: number; /** Note length in steps when not held. */ len: number; attack?: number; echo?: boolean }
interface SongDef {
  /** Seconds per eighth note. */
  step: number;
  barSteps: number;
  /** Steps in a bar where the melody must agree with the chord. */
  strong: number[];
  lead: Patch;
  bass: Patch & { pattern: string }; // R root, 5 fifth, 8 octave
  chords: Patch & { pattern: string }; // x whole chord, 0-3 single chord notes
  /** Bowed strings holding each bar's chord underneath everything. */
  pad?: number;
  /** Tunes are written in eighths; this plays bass, chords and drums twice as fine underneath, for battles. */
  double?: boolean;
  /** b heartbeat, k kick, s snare, h hat, t tom, c clank, C crash, K big kick, S big snare. */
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
export function parseChord(name: string): Chord {
  const [, r, q] = /^([A-G][#b]?)(.*)$/.exec(name)!;
  const root = pitchClass(r);
  const pcs = QUALITY[q].map((i) => (root + i) % 12);
  const bass = root + (root < 4 ? 36 : 24) + (root < 4 ? 0 : 12) - (root >= 9 ? 12 : 0);
  // Close voicing just below the melody, whatever the root.
  const notes = pcs.map((p) => p + (p < 7 ? 60 : 48)).sort((a, b) => a - b);
  return { root, pcs, bass, fifth: bass + QUALITY[q][2], notes };
}

const DEFS: Record<SongName, SongDef> = {
  title: {
    // A piano in an empty house. It is the tea song, turned to the wall.
    step: 60 / 69 / 2, barSteps: 8, strong: [0], pad: 0.05,
    lead: { wave: 'piano', vol: 0.42, len: 2.4, echo: true },
    bass: { wave: 'piano', vol: 0.4, len: 7, pattern: 'R...5...' },
    chords: { wave: 'piano', vol: 0.11, len: 3, echo: true, pattern: '..1.2.1.' },
    drums: 'b.b.....', extraDrums: '........', extraArp: '........',
    order: 'ABC',
    sections: {
      A: [
        ['Dm', 'A4 - F4 A4 D5 - - -'], ['Bb', 'D5 - - F5 E5 - D5 -'], ['F', 'C5 - - - A4 - - -'], ['C', 'G4 - - A4 G4 - E4 -'],
        ['Gm', 'Bb4 - - D5 G5 - F5 -'], ['Dm', 'F5 - E5 - D5 - A4 -'], ['Edim', 'G4 - Bb4 - E5 - D5 -'], ['A', 'C#5 - - - - - . .'],
      ],
      B: [
        ['Bb', 'F4 - Bb4 - D5 - F5 -'], ['C', 'E5 - - D5 C5 - - -'], ['Am', 'C5 - - B4 A4 - E4 -'], ['Dm', 'F4 - A4 - D5 - - -'],
        ['Gm', 'D5 - - C5 Bb4 - G4 -'], ['Dm', 'A4 - - G4 F4 - - -'], ['A', 'E4 - A4 - C#5 - E5 -'], ['A7', 'G5 - F5 E5 C#5 - - -'],
      ],
      C: [
        ['Dm', 'A5 - F5 A5 D6 - - -'], ['Bb', 'D6 - C6 Bb5 F5 - - -'], ['F', 'C6 - - A5 F5 - G5 -'], ['C', 'G5 - E5 - C5 - - -'],
        ['Gm', 'Bb5 - A5 G5 D5 - G5 -'], ['Dm', 'A5 - - F5 D5 - E5 -'], ['A', 'E5 - - C#5 A4 - G4 -'], ['Dm', 'D4 - - - - - - -'],
      ],
    },
  },
  map: {
    // By the fire, when everybody else has gone to sleep.
    step: 60 / 66 / 2, barSteps: 8, strong: [0], pad: 0.05,
    lead: { wave: 'piano', vol: 0.4, len: 2.4, echo: true },
    bass: { wave: 'triangle', vol: 0.34, len: 7, attack: 0.05, pattern: 'R.......' },
    chords: { wave: 'piano', vol: 0.1, len: 3, echo: true, pattern: '0.1.2.1.' },
    drums: '........', extraDrums: '........', extraArp: '........',
    order: 'ABA',
    sections: {
      A: [
        ['Am', 'E5 - - - C5 - B4 -'], ['F', 'A4 - - - C5 - - -'], ['C', 'G4 - C5 - E5 - D5 -'], ['G', 'D5 - - - B4 - - -'],
        ['Am', 'C5 - - B4 A4 - E4 -'], ['F', 'F4 - A4 - C5 - - -'], ['Dm', 'D5 - - C5 A4 - F4 -'], ['E', 'G#4 - - - B4 - - -'],
      ],
      B: [
        ['F', 'A5 - - G5 F5 - C5 -'], ['C', 'G5 - - F5 E5 - - -'], ['G', 'D5 - G5 - B5 - A5 -'], ['Am', 'A5 - - - E5 - - -'],
        ['F', 'F5 - - E5 C5 - A4 -'], ['C', 'E5 - - D5 C5 - G4 -'], ['Dm', 'F4 - A4 - D5 - F5 -'], ['E', 'E5 - - - - - D5 -'],
      ],
    },
  },
  shop: {
    step: 60 / 90 / 2, barSteps: 6, strong: [0], pad: 0.03,
    lead: { wave: 'piano', vol: 0.38, len: 2, echo: true },
    bass: { wave: 'triangle', vol: 0.55, len: 2.2, pattern: 'R.....' },
    chords: { wave: 'thin', vol: 0.05, len: 1, attack: 0.01, pattern: '..x.x.' },
    drums: '......', extraDrums: 'k..h.h', extraArp: '012321',
    order: 'ABAC',
    sections: {
      A: [
        ['Fmaj7', 'A4 - - - C5 -'], ['Dm7', 'D5 - C5 - A4 -'], ['Gm7', 'Bb4 - - - D5 -'], ['C7', 'E5 - D5 - C5 -'],
        ['Fmaj7', 'A4 - C5 - E5 -'], ['Dm7', 'F5 - - - D5 -'], ['Gm7', 'D5 - Bb4 - G4 -'], ['C7', 'C5 - - - - -'],
      ],
      B: [
        ['Bbmaj7', 'D5 - - - F5 -'], ['Bbm6', 'Db5 - - - F5 -'], ['Am7', 'C5 - - - E5 -'], ['D7', 'C5 - A4 - F#4 -'],
        ['Gm7', 'Bb4 - D5 - F5 -'], ['C7', 'E5 - - - G4 -'], ['Am7', 'A4 - G4 - E4 -'], ['D7', 'F#4 - - - - -'],
      ],
      C: [
        ['Gm7', 'G5 - F5 - D5 -'], ['C7', 'E5 - D5 - Bb4 -'], ['Fmaj7', 'C5 - A4 - F4 -'], ['Fmaj7', 'E5 - - - C5 -'],
        ['Gm7', 'F5 - D5 - Bb4 -'], ['C7', 'G4 - Bb4 - E5 -'], ['Fmaj7', 'F5 - - - C5 -'], ['C7', 'C5 - - - - -'],
      ],
    },
  },
  region0: {
    // Fields nobody sings in any more.
    step: 60 / 80 / 2, barSteps: 8, strong: [0], pad: 0.045,
    lead: { wave: 'sine', vol: 0.34, len: 2, attack: 0.05, echo: true },
    bass: { wave: 'triangle', vol: 0.42, len: 3.6, attack: 0.02, pattern: 'R...5...' },
    chords: { wave: 'piano', vol: 0.13, len: 2.6, echo: true, pattern: '0.1.2.1.' },
    drums: '........', extraDrums: '....h...', extraArp: '........',
    order: 'ABA',
    sections: {
      A: [
        ['Em', 'B4 - - G4 E4 - G4 -'], ['C', 'E5 - - D5 C5 - - -'], ['G', 'D5 - B4 - G4 - B4 -'], ['D', 'A4 - - - F#4 - A4 -'],
        ['Em', 'B4 - E5 - G5 - F#5 -'], ['C', 'E5 - - - G4 - - -'], ['Am', 'A4 - C5 - E5 - C5 -'], ['B', 'D#5 - - - B4 - - -'],
      ],
      B: [
        ['G', 'G5 - - F#5 D5 - B4 -'], ['D', 'F#5 - - E5 D5 - - -'], ['Am', 'E5 - C5 - A4 - C5 -'], ['Em', 'B4 - - - - - G4 -'],
        ['C', 'C5 - E5 - G5 - E5 -'], ['G', 'D5 - - B4 G4 - - -'], ['Am', 'C5 - - B4 A4 - E4 -'], ['B', 'F#4 - - - D#5 - - -'],
      ],
    },
  },
  region1: {
    step: 60 / 76 / 2, barSteps: 8, strong: [0, 4], pad: 0.055,
    lead: { wave: 'bell', vol: 0.26, len: 2.5, echo: true },
    bass: { wave: 'triangle', vol: 0.5, len: 5, attack: 0.05, pattern: 'R.......' },
    chords: { wave: 'bell', vol: 0.09, len: 1.6, echo: true, pattern: '01210121' },
    drums: '........', extraDrums: 'k..t..k.', extraArp: '2.1.0.1.',
    order: 'ABC',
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
        ['Bm', '. . . . F#5 - - -'], ['G', '. . . . D5 - - -'], ['D', '. . . . A5 - - -'], ['A', '. . . . E5 - - -'],
        ['Em', 'G5 - - - E5 - - -'], ['G', 'D5 - - - B4 - - -'], ['F#', 'C#5 - - - A#4 - - -'], ['F#', 'F#4 - - - - - - -'],
      ],
    },
  },
  region2: {
    // A shanty for a boat that did not come back.
    step: 0.31, barSteps: 6, strong: [0], pad: 0.05,
    lead: { wave: 'strings', vol: 0.17, len: 1.6, attack: 0.09, echo: true },
    bass: { wave: 'triangle', vol: 0.42, len: 4.5, attack: 0.03, pattern: 'R..5..' },
    chords: { wave: 'piano', vol: 0.13, len: 2.4, echo: true, pattern: '012121' },
    drums: '......', extraDrums: 'b..h..', extraArp: '......',
    order: 'ABAC',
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
  region3: {
    step: 60 / 70 / 2, barSteps: 8, strong: [0, 4], pad: 0.055,
    lead: { wave: 'piano', vol: 0.4, len: 2.2, echo: true },
    bass: { wave: 'triangle', vol: 0.42, len: 3.6, attack: 0.03, pattern: 'R...5...' },
    chords: { wave: 'piano', vol: 0.11, len: 2.6, echo: true, pattern: '..1.2.1.' },
    drums: 'b.b.....', extraDrums: '.hsh.h.s', extraArp: '01230123',
    order: 'ABC',
    sections: {
      // The title again, a tone lower: it is still his castle.
      A: [
        ['Cm', 'G4 - Eb4 G4 C5 - - -'], ['G', 'B4 - D5 - G4 - . .'], ['Fm', 'F4 - Ab4 C5 F5 - Eb5 D5'], ['G', 'D5 - B4 - G4 - - -'],
        ['Cm', 'C5 - G4 C5 Eb5 - D5 C5'], ['Ab', 'Ab4 - C5 Eb5 Ab5 - G5 F5'], ['G', 'G5 F5 Eb5 D5 B4 - D5 -'], ['Cm', 'C5 - - - G4 - C4 -'],
      ],
      B: [
        ['Ab', 'C5 - - - Eb5 - - F5'], ['Eb', 'G5 - - F5 Eb5 - Bb4 -'], ['Fm', 'Ab5 - - G5 F5 - C5 -'], ['G', 'D5 - - - G5 - - -'],
        ['Ab', 'C6 - - Bb5 Ab5 - Eb5 -'], ['Fm', 'Ab5 - G5 F5 C5 - F5 -'], ['Ddim', 'D5 - F5 - Ab5 - F5 -'], ['G', 'G5 - - - B4 - D5 -'],
      ],
      C: [
        ['Cm', 'C4 . . . Eb4 . . .'], ['Cm', 'G4 - - - - - Gb4 -'], ['Fm', 'F4 - - - Ab4 - - -'], ['G', 'G4 - - - B4 - - -'],
        ['Cm', 'C5 . . . Eb5 . D5 C5'], ['Ab', 'C5 - - - Ab4 - - -'], ['Fm', 'F5 - - Eb5 C5 - Ab4 -'], ['G', 'B4 - D5 - G5 - - -'],
      ],
    },
  },
  // --- battles: sixteenths underneath, so the drums can gallop ---
  // The Toll Marches: farm boys with a very fast fiddle.
  war0: {
    step: 60 / 148 / 4, barSteps: 16, strong: [0, 8], double: true, pad: 0.032,
    lead: { wave: 'reed', vol: 0.24, len: 1.7, echo: true },
    bass: { wave: 'square', vol: 0.17, len: 1, pattern: 'R.RRR.RRR.RR5.8.' },
    chords: { wave: 'reed', vol: 0.05, len: 1.2, pattern: 'x...x.x...x.x...' },
    drums: 'K.h.S.hkK.k.S.h.', fill: 'K.k.S.S.ttttSSSS', extraDrums: '..hh.hh...hh.hhh', extraArp: '0.1.2.1.0.1.2.1.',
    order: 'ABAC',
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
    bass: { wave: 'square', vol: 0.17, len: 0.9, pattern: 'R.R.R.RRR.R.5.5R' },
    chords: { wave: 'thin', vol: 0.085, len: 0.8, pattern: '0120120101201201' },
    drums: 'K..kS..kK.kkS...', fill: 'K.K.S.SSt.t.SStt', extraDrums: 'h.hh.hh.h.h..hhh', extraArp: '2.1.0.1.2.1.0.1.',
    order: 'ABAC',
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
    lead: { wave: 'square', vol: 0.19, len: 1.7, echo: true },
    bass: { wave: 'square', vol: 0.18, len: 1, pattern: 'R.RR.R5.55.8' },
    chords: { wave: 'reed', vol: 0.055, len: 0.9, pattern: '..x.x...x.x.' },
    drums: 'K.h.k.S.h.kh', fill: 'K.k.S.ttSSSS', extraDrums: 'h.hhh.c.hhhh', extraArp: '0.1.2.2.1.0.',
    order: 'ABAC',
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
    lead: { wave: 'square', vol: 0.2, len: 1.8, echo: true },
    bass: { wave: 'square', vol: 0.18, len: 1, pattern: 'RRR.RRR.RRR.5.8.' },
    chords: { wave: 'reed', vol: 0.055, len: 1.4, pattern: 'x.....x...x.....' },
    drums: 'K.k.S.k.K.kkS.h.', fill: 'KKS.KKS.ttttSSSS', extraDrums: 'h.h.h.hhh.h.hhhh', extraArp: '0121012101210121',
    order: 'ABAC',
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
  // Whoever is sitting in the chair. Listen for a tea song underneath.
  king: {
    step: 60 / 164 / 4, barSteps: 12, strong: [0], double: true, pad: 0.04,
    lead: { wave: 'reed', vol: 0.25, len: 2, echo: true },
    bass: { wave: 'square', vol: 0.18, len: 1, pattern: 'R.RRR.R.RR5.' },
    chords: { wave: 'bell', vol: 0.1, len: 1.6, echo: true, pattern: '..1.2...1.2.' },
    drums: 'K.h.S.h.S.hk', fill: 'K.S.S.ttSSSS', extraDrums: 'h.hhh.hhh.hh', extraArp: '0.1.2.1.2.1.',
    order: 'ABAC',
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
    lead: { wave: 'piano', vol: 0.46, len: 3, echo: true },
    bass: { wave: 'triangle', vol: 0.42, len: 5, attack: 0.05, pattern: 'R.....' },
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
    lead: { wave: 'piano', vol: 0.44, len: 2.4, echo: true },
    bass: { wave: 'triangle', vol: 0.5, len: 4, attack: 0.03, pattern: 'R.....' },
    chords: { wave: 'bell', vol: 0.1, len: 1.8, echo: true, pattern: '..1.2.' },
    drums: '......', extraDrums: '......', extraArp: '0.1.2.',
    order: 'ABA',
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
    lead: { wave: 'reed', vol: 0.24, len: 1.7, echo: true },
    bass: { wave: 'triangle', vol: 0.5, len: 1.6, pattern: 'R..5..' },
    chords: { wave: 'piano', vol: 0.14, len: 1.2, pattern: '..x..x' },
    drums: 'b..h..', extraDrums: 'b.hb.h', extraArp: '0.1.2.',
    order: 'ABAC',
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
    bass: { wave: 'triangle', vol: 0.4, len: 5, attack: 0.06, pattern: 'R.....' },
    chords: { wave: 'piano', vol: 0.12, len: 3, echo: true, pattern: '012...' },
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
    chords: { wave: 'piano', vol: 0.1, len: 3, echo: true, pattern: '0.1.2.' },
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
    lead: { wave: 'piano', vol: 0.44, len: 2.4, echo: true },
    bass: { wave: 'triangle', vol: 0.46, len: 2.8, attack: 0.03, pattern: 'R..5..' },
    chords: { wave: 'bell', vol: 0.09, len: 1.8, echo: true, pattern: '0.1.2.' },
    drums: '......', extraDrums: '......', extraArp: '0.1.2.',
    order: 'ABCB',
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
    lead: { wave: 'reed', vol: 0.25, len: 1.8, echo: true },
    bass: { wave: 'square', vol: 0.18, len: 1, pattern: 'R.RRR.RRR.R.5.8R' },
    chords: { wave: 'thin', vol: 0.085, len: 1.2, pattern: 'x.....x.....x...' },
    drums: 'K.k.S..kK.kkS.k.', fill: 'K.SSK.SSttttSSSS', extraDrums: 'h.hhh.hhh.hhh.hh', extraArp: '0121012101210121',
    order: 'ABAC',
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
  part: 'lead' | 'bass' | 'chord' | 'harmony' | 'arp' | 'drum';
  wave: Wave;
  midi: number; // 0 for drums
  hz: number; toHz: number;
  len: number; vol: number; attack: number;
  echo: boolean;
  /** Only audible while things are heating up. */
  hot: boolean;
}
export interface Step { chord: Chord; bar: number; beat: number; voices: Voice[] }
export interface Song { name: SongName; stepSeconds: number; barSteps: number; strong: number[]; steps: Step[] }

export const midiHz = (midi: number): number => 440 * 2 ** ((midi - 69) / 12);

const DRUMS: Record<string, [wave: Wave, from: number, to: number, len: number, vol: number]> = {
  b: ['sine', 74, 38, 0.22, 0.42],
  k: ['sine', 130, 42, 0.13, 0.75], s: ['noise', 2300, 1200, 0.1, 0.4], h: ['noise', 7800, 7000, 0.03, 0.13],
  t: ['sine', 190, 85, 0.17, 0.45], c: ['noise', 4200, 3600, 0.06, 0.2],
  K: ['sine', 165, 38, 0.17, 0.95], S: ['noise', 1900, 900, 0.15, 0.62], C: ['noise', 6200, 3800, 0.9, 0.24],
};

/** Adjacent notes grind, unless the chord itself asks for them. */
export function clashes(a: number, b: number, chord: Chord): boolean {
  const gap = Math.abs(a - b);
  if (gap === 1) return true;
  const both = chord.pcs.includes(a % 12) && chord.pcs.includes(b % 12);
  return !both && (gap % 12 === 1 || gap % 12 === 11);
}

function build(name: SongName): Song {
  const d = DEFS[name];
  const steps: Step[] = [];
  const bars = [...d.order].flatMap((s) => d.sections[s].map(([c, m], i, all) => [c, m, i === all.length - 1, i === 0] as const));
  bars.forEach(([chordName, melody, last, first], bar) => {
    const chord = parseChord(chordName);
    const tokens = melody.split(' ').flatMap((t) => (!d.double ? [t] : [t, t === '.' ? '.' : '-']));
    const beat = last && d.fill ? d.fill : d.drums;
    if (tokens.length !== d.barSteps) throw new Error(`${name} bar ${bar + 1} has ${tokens.length} steps`);
    let sounding = 0;
    tokens.forEach((tok, i) => {
      const voices: Voice[] = [];
      const note = (part: Voice['part'], p: Patch, midi: number, steps_: number, hot = false, vol = p.vol) =>
        voices.push({ part, wave: p.wave, midi, hz: midiHz(midi), toHz: midiHz(midi), len: steps_ * d.step, vol, attack: p.attack ?? 0.004, echo: !!p.echo, hot });
      const hits = (drum: string, hot: boolean) => {
        const hit = DRUMS[drum];
        if (hit) voices.push({ part: 'drum', wave: hit[0], midi: 0, hz: hit[1], toHz: hit[2], len: hit[3], vol: hit[4] * (hot ? 0.8 : 1), attack: 0.001, echo: false, hot });
      };
      if (tok === '.') sounding = 0;
      else if (tok !== '-') {
        sounding = toMidi(tok);
        let held = 1;
        while (tokens[i + held] === '-') held++;
        const len = held > 1 ? held : d.lead.len;
        note('lead', d.lead, sounding, len);
        // Harmony: the closest chord note at least a third below.
        let low = sounding - 3;
        while (!chord.pcs.includes(low % 12)) low--;
        note('harmony', { ...d.lead, wave: 'thin', echo: false }, low, len, true, d.lead.vol * 0.42);
      }
      const free = (n: number) => !sounding || !clashes(n, sounding, chord);
      const b = d.bass.pattern[i];
      if (b !== '.') note('bass', d.bass, b === 'R' ? chord.bass : b === '8' ? chord.bass + 12 : chord.fifth, d.bass.len);
      const c = d.chords.pattern[i];
      const picked = c === 'x' ? chord.notes : c === '.' ? [] : [chord.notes[Number(c) % chord.notes.length]];
      for (const n of picked) if (free(n)) note('chord', d.chords, n, d.chords.len);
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
  return { name, stepSeconds: d.step, barSteps: d.barSteps, strong: d.strong, steps };
}

export const SONGS = Object.fromEntries(SONG_NAMES.map((n) => [n, build(n)])) as Record<SongName, Song>;
