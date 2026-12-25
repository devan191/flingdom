/**
 * The whole soundtrack, written as text. Every tune is original.
 * One bar per line, one token per eighth note: "-" holds, "." rests.
 */
export type SongName = 'title' | 'map' | 'shop' | 'region0' | 'region1' | 'region2' | 'region3' | 'boss' | 'tea';
export type Wave = 'thin' | 'reed' | 'square' | 'triangle' | 'sine' | 'bell' | 'noise';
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
  /** k kick, s snare, h hat, t tom, c clank. */
  drums: string;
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
    step: 60 / 126 / 2, barSteps: 8, strong: [0, 4],
    lead: { wave: 'reed', vol: 0.27, len: 0.95, echo: true },
    bass: { wave: 'triangle', vol: 0.62, len: 1.3, pattern: 'R.8.R.5.' },
    chords: { wave: 'thin', vol: 0.075, len: 0.5, pattern: '..x...x.' },
    drums: 'khshkhsh', extraDrums: '.h.hsh.s', extraArp: '01210121',
    order: 'ABAC',
    sections: {
      A: [
        ['Dm', 'D5 . A4 D5 F5 . E5 D5'], ['A', 'C#5 . E5 . C#5 . . A4'], ['Gm', 'G4 . Bb4 D5 G5 . F5 E5'], ['A', 'C#5 - E5 - A4 . . .'],
        ['Dm', 'D5 . A4 D5 F5 . E5 D5'], ['Bb', 'Bb4 . D5 F5 Bb5 . A5 G5'], ['A', 'A5 G5 F5 E5 C#5 . E5 .'], ['Dm', 'D5 - - . A4 . D4 .'],
      ],
      B: [
        ['Gm', 'Bb5 - G5 - D5 . G5 .'], ['Dm', 'A5 - F5 - D5 . F5 .'], ['A', 'A5 . E5 . C#5 . A4 .'], ['Dm', 'F5 E5 D5 C#5 D5 . . .'],
        ['Gm', 'Bb5 - G5 - D5 . G5 .'], ['Dm', 'A5 - F5 - D5 . F5 .'], ['Bb', 'F5 G5 F5 E5 D5 . Bb4 .'], ['A', 'A4 . C#5 . E5 . G5 .'],
      ],
      C: [
        ['F', 'A5 - - G5 F5 - C5 -'], ['C', 'E5 - - F5 G5 - C5 -'], ['Gm', 'Bb5 - - A5 G5 - D5 -'], ['Dm', 'A5 - F5 - D5 - . .'],
        ['Bb', 'D5 . F5 . Bb5 . A5 G5'], ['F', 'A5 . F5 . C5 . F5 .'], ['Gm', 'G5 . Bb5 . D6 . Bb5 .'], ['A', 'C#6 - A5 - E5 - C#5 -'],
      ],
    },
  },
  map: {
    step: 60 / 104 / 2, barSteps: 8, strong: [0, 4],
    lead: { wave: 'thin', vol: 0.24, len: 0.55, echo: true },
    bass: { wave: 'triangle', vol: 0.55, len: 0.7, pattern: 'R...5...' },
    chords: { wave: 'sine', vol: 0.12, len: 0.6, pattern: '...x...x' },
    drums: '..h...h.', extraDrums: 'k...s...', extraArp: '0.1.2.1.',
    order: 'ABAC',
    sections: {
      A: [
        ['Em', 'E4 . G4 . B4 . Bb4 .'], ['Em', 'E4 . G4 . B4 . . .'], ['Am', 'A4 . C5 . E5 . Eb5 .'], ['B7', 'D#5 . B4 . F#4 . . .'],
        ['Em', 'G4 . B4 . E5 . D5 .'], ['C', 'C5 . E5 . G4 . . .'], ['F#dim', 'A4 . C5 . F#4 . A4 .'], ['B7', 'B4 . A4 . F#4 . D#4 .'],
      ],
      B: [
        ['G', 'D5 - B4 . G4 . B4 .'], ['D', 'A4 - F#4 . D4 . F#4 .'], ['Am', 'C5 - A4 . E4 . A4 .'], ['Em', 'B4 - G4 . E4 . . .'],
        ['C', 'G4 . C5 . E5 - D5 C5'], ['G', 'B4 . D5 . G5 - . .'], ['Am', 'E5 . C5 . A4 . C5 .'], ['B7', 'B4 . D#5 . F#5 . . .'],
      ],
      C: [
        ['Em', '. . E5 . . . B4 .'], ['Am', '. . C5 . . . A4 .'], ['D', '. . F#5 . . . D5 .'], ['G', '. . B4 . . . D5 .'],
        ['C', 'E5 . D5 C5 G4 . . .'], ['Am', 'C5 . B4 A4 E4 . . .'], ['B7', 'D#5 . . . F#5 . . .'], ['Em', 'E5 . . . . . . .'],
      ],
    },
  },
  shop: {
    step: 60 / 108 / 2, barSteps: 6, strong: [0],
    lead: { wave: 'sine', vol: 0.34, len: 1.4, attack: 0.02, echo: true },
    bass: { wave: 'triangle', vol: 0.55, len: 2.2, pattern: 'R.....' },
    chords: { wave: 'thin', vol: 0.05, len: 1, attack: 0.01, pattern: '..x.x.' },
    drums: '..h.h.', extraDrums: 'k..h.h', extraArp: '012321',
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
    step: 60 / 118 / 2, barSteps: 8, strong: [0, 4],
    lead: { wave: 'reed', vol: 0.25, len: 0.8, echo: true },
    bass: { wave: 'triangle', vol: 0.62, len: 0.9, pattern: 'R...5...' },
    chords: { wave: 'thin', vol: 0.07, len: 0.45, pattern: '..x...x.' },
    drums: 'k.s.k.ss', extraDrums: '.h.h.h.h', extraArp: '0.12.21.',
    order: 'ABCA',
    sections: {
      A: [
        ['G', 'G4 . B4 D5 G5 . D5 .'], ['D', 'F#5 . E5 D5 A4 . D5 .'], ['Em', 'G5 . F#5 E5 B4 . E5 .'], ['C', 'E5 . D5 C5 G4 . . .'],
        ['G', 'B4 . D5 . G5 . A5 B5'], ['C', 'C6 . B5 A5 G5 . E5 .'], ['D', 'F#5 . A5 . D5 . F#5 .'], ['G', 'G5 - - . . . D5 .'],
      ],
      B: [
        ['Em', 'E5 . E5 F#5 G5 . E5 .'], ['Bm', 'F#5 . D5 . B4 . . .'], ['C', 'E5 . E5 F#5 G5 . A5 .'], ['G', 'B5 . G5 . D5 . . .'],
        ['Am', 'C5 . E5 . A5 . G5 E5'], ['G', 'D5 . G5 . B5 . A5 G5'], ['A7', 'G5 . E5 . C#5 . E5 .'], ['D', 'D5 . F#5 . A5 . . .'],
      ],
      C: [
        ['C', 'G5 - - E5 C5 - E5 -'], ['G', 'D5 - - B4 G4 - - -'], ['D', 'F#5 - - D5 A4 - D5 -'], ['G', 'B4 - D5 - G5 - - -'],
        ['C', 'E5 - G5 - C6 - B5 A5'], ['G', 'B5 - G5 - D5 - - -'], ['D', 'A5 - F#5 - D5 - C5 -'], ['G', 'B4 - - - . . D5 .'],
      ],
    },
  },
  region1: {
    step: 60 / 84 / 2, barSteps: 8, strong: [0, 4],
    lead: { wave: 'bell', vol: 0.32, len: 2.5, echo: true },
    bass: { wave: 'triangle', vol: 0.5, len: 5, attack: 0.05, pattern: 'R.......' },
    chords: { wave: 'bell', vol: 0.09, len: 1.6, echo: true, pattern: '01210121' },
    drums: '....h...', extraDrums: 'k..t..k.', extraArp: '2.1.0.1.',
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
    step: 0.196, barSteps: 6, strong: [0, 3],
    lead: { wave: 'square', vol: 0.2, len: 0.9, echo: true },
    bass: { wave: 'triangle', vol: 0.65, len: 0.9, pattern: 'R.R5.5' },
    chords: { wave: 'reed', vol: 0.055, len: 0.5, pattern: '..x..x' },
    drums: 'k.cs.c', extraDrums: '.hh.hh', extraArp: '012210',
    order: 'ABAC',
    sections: {
      A: [
        ['Am', 'A4 . A4 C5 . E5'], ['Am', 'A5 - G5 E5 . C5'], ['G', 'B4 . B4 D5 . G5'], ['G', 'B5 - A5 G5 . D5'],
        ['Am', 'A4 . A4 C5 . E5'], ['F', 'A5 - F5 C5 . F5'], ['E', 'E5 . D5 B4 . G#4'], ['Am', 'A4 - - - . E4'],
      ],
      B: [
        ['C', 'G5 . E5 C5 . E5'], ['G', 'D5 . B4 G4 . B4'], ['Am', 'C5 . E5 A5 . E5'], ['F', 'F5 - - C5 . A4'],
        ['C', 'E5 . G5 C6 . G5'], ['G', 'B5 . A5 G5 . D5'], ['F', 'A5 . F5 C5 . F5'], ['E', 'G#5 - - E5 . B4'],
      ],
      C: [
        ['Am', 'A4 . . . . E5'], ['Am', 'C5 B4 A4 . . .'], ['Dm', 'D5 . . . . A5'], ['Dm', 'F5 E5 D5 . . .'],
        ['Am', 'A4 . . . . E5'], ['F', 'C5 B4 A4 . . .'], ['E', 'B4 . D5 E5 . G#5'], ['E', 'B5 - - - . .'],
      ],
    },
  },
  region3: {
    step: 60 / 94 / 2, barSteps: 8, strong: [0, 4],
    lead: { wave: 'square', vol: 0.21, len: 1.1, attack: 0.012, echo: true },
    bass: { wave: 'reed', vol: 0.24, len: 1.8, pattern: 'R..RR.5.' },
    chords: { wave: 'triangle', vol: 0.12, len: 3.6, attack: 0.06, pattern: 'x...x...' },
    drums: 'k..tk.s.', extraDrums: '.hsh.h.s', extraArp: '01230123',
    order: 'ABCB',
    sections: {
      // The title march, in a darker key and a heavier step: it is still his castle.
      A: [
        ['Cm', 'C5 - G4 C5 Eb5 - D5 C5'], ['G', 'B4 - D5 - G4 - . .'], ['Fm', 'F4 - Ab4 C5 F5 - Eb5 D5'], ['G', 'D5 - B4 - G4 - - -'],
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
  // Wren's tea song. The ghost has been humming it all along.
  tea: {
    step: 60 / 96 / 2, barSteps: 6, strong: [0],
    lead: { wave: 'sine', vol: 0.36, len: 1.6, attack: 0.02, echo: true },
    bass: { wave: 'triangle', vol: 0.5, len: 4, attack: 0.03, pattern: 'R.....' },
    chords: { wave: 'bell', vol: 0.1, len: 1.8, echo: true, pattern: '..1.2.' },
    drums: '......', extraDrums: '..h.h.', extraArp: '0.1.2.',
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
  boss: {
    step: 60 / 160 / 2, barSteps: 8, strong: [0, 4],
    lead: { wave: 'reed', vol: 0.25, len: 0.9, echo: true },
    bass: { wave: 'square', vol: 0.2, len: 0.8, pattern: 'RR8RRR5R' },
    chords: { wave: 'thin', vol: 0.075, len: 0.7, pattern: 'x..x..x.' },
    drums: 'k.s.kks.', extraDrums: 'hththsht', extraArp: '01210121',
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
  k: ['sine', 130, 42, 0.13, 0.75], s: ['noise', 2300, 1200, 0.1, 0.4], h: ['noise', 7800, 7000, 0.03, 0.13],
  t: ['sine', 190, 85, 0.17, 0.45], c: ['noise', 4200, 3600, 0.06, 0.2],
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
  const bars = [...d.order].flatMap((s) => d.sections[s]);
  bars.forEach(([chordName, melody], bar) => {
    const chord = parseChord(chordName);
    const tokens = melody.split(' ');
    if (tokens.length !== d.barSteps) throw new Error(`${name} bar ${bar + 1} has ${tokens.length} steps`);
    let sounding = 0;
    tokens.forEach((tok, i) => {
      const voices: Voice[] = [];
      const note = (part: Voice['part'], p: Patch, midi: number, steps_: number, hot = false, vol = p.vol) =>
        voices.push({ part, wave: p.wave, midi, hz: midiHz(midi), toHz: midiHz(midi), len: steps_ * d.step, vol, attack: p.attack ?? 0.004, echo: !!p.echo, hot });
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
      const a = d.extraArp[i];
      if (a !== '.') {
        const n = chord.notes[Number(a) % chord.notes.length] + 12;
        if (free(n)) note('arp', { wave: 'thin', vol: 0.06, len: 0.5 }, n, 0.5, true);
      }
      for (const [pattern, hot] of [[d.drums, false], [d.extraDrums, true]] as const) {
        const hit = DRUMS[pattern[i]];
        if (hit) voices.push({ part: 'drum', wave: hit[0], midi: 0, hz: hit[1], toHz: hit[2], len: hit[3], vol: hit[4] * (hot ? 0.8 : 1), attack: 0.001, echo: false, hot });
      }
      steps.push({ chord, bar, beat: i, voices });
    });
  });
  return { name, stepSeconds: d.step, barSteps: d.barSteps, strong: d.strong, steps };
}

export const SONGS = Object.fromEntries(SONG_NAMES.map((n) => [n, build(n)])) as Record<SongName, Song>;
