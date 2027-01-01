import { describe, expect, it } from 'vitest';
import { pluck } from '../src/audio/pluck';
import { HELD, PARTNER, SONGS, SONG_NAMES, clashes, isBattle, toMidi, type Song, type Voice } from '../src/audio/song';

const each = (s: Song, f: (v: Voice, i: number) => void) => s.steps.forEach((st, i) => st.voices.forEach((v) => f(v, i)));
const bars = (s: Song) => s.steps.length / s.barSteps;

/** A rough software synth: enough to see how loud the busiest moments get. */
function peak(song: Song, rate = 8000): { peak: number; rms: number } {
  const n = Math.min(song.steps.length, song.barSteps * 16);
  const out = new Float32Array(Math.ceil((n * song.stepSeconds + 3) * rate));
  each(song, (v, i) => {
    if (i >= n) return;
    const start = Math.floor(i * song.stepSeconds * rate);
    const len = Math.floor(v.len * rate);
    let phase = 0;
    for (let k = 0; k < len; k++) {
      const t = k / rate;
      const env = t < v.attack ? t / v.attack : HELD.includes(v.wave) ? 1 : (0.0008 / v.vol) ** ((t - v.attack) / Math.max(0.001, v.len - v.attack));
      phase = (phase + (v.hz * (v.toHz / v.hz) ** (k / len)) / rate) % 1;
      const x = v.wave === 'noise' ? Math.sin(k * k * 12.9898) : v.wave === 'triangle' ? 4 * Math.abs(phase - 0.5) - 1
        : v.wave === 'sine' || v.wave === 'bell' ? Math.sin(phase * 2 * Math.PI) : phase < (v.wave === 'thin' ? 0.125 : v.wave === 'reed' ? 0.25 : 0.5) ? 0.8 : -0.8;
      out[start + k] += x * env * v.vol;
    }
  });
  let top = 0;
  let sum = 0;
  for (const x of out) { top = Math.max(top, Math.abs(x)); sum += x * x; }
  return { peak: top * song.level, rms: Math.sqrt(sum / out.length) * song.level };
}

it('reads note names', () => {
  expect(['A4', 'C#5', 'Db5', 'C4'].map(toMidi)).toEqual([69, 73, 73, 60]);
});

describe.each(SONG_NAMES)('%s', (name) => {
  const song = SONGS[name];

  it('is a full loop of sensible length', () => {
    expect(Number.isInteger(bars(song))).toBe(true);
    expect(bars(song)).toBeGreaterThanOrEqual(16);
    expect(bars(song)).toBeLessThanOrEqual(48);
    const seconds = song.steps.length * song.stepSeconds;
    expect(seconds).toBeGreaterThan(30);
    expect(seconds).toBeLessThan(100);
  });

  it('keeps every part in its own comfortable range', () => {
    const range = { lead: [60, 86], harmony: [48, 83], second: [48, 83], men: [43, 67], bass: [33, 60], chord: [54, 67], drone: [45, 62], arp: [66, 79] } as const;
    each(song, (v, i) => {
      if (v.part === 'drum') return;
      expect(v.midi, `${v.part} at step ${i}`).toBeGreaterThanOrEqual(range[v.part][0]);
      expect(v.midi, `${v.part} at step ${i}`).toBeLessThanOrEqual(range[v.part][1]);
    });
  });

  it('agrees with its chords on strong beats', () => {
    const wrong: string[] = [];
    song.steps.forEach((s) => {
      const lead = s.voices.find((v) => v.part === 'lead');
      if (lead && song.strong.includes(s.beat) && !s.chord.pcs.includes(lead.midi % 12)) wrong.push(`bar ${s.bar + 1} beat ${s.beat}`);
    });
    expect(wrong).toEqual([]);
  });

  it('never grinds two parts a semitone apart', () => {
    const wrong: string[] = [];
    // Include notes still ringing from a held melody note.
    let lead = { midi: 0, until: 0 };
    song.steps.forEach((s, i) => {
      const l = s.voices.find((v) => v.part === 'lead');
      if (l) lead = { midi: l.midi, until: i + Math.max(1, Math.round(l.len / song.stepSeconds)) };
      if (i >= lead.until) return;
      for (const v of s.voices) {
        if ((v.part === 'chord' || v.part === 'harmony' || v.part === 'second' || v.part === 'men' || v.part === 'drone' || v.part === 'arp') && clashes(v.midi, lead.midi, s.chord)) wrong.push(`bar ${s.bar + 1} beat ${s.beat} ${v.part}`);
        if (v.part === 'bass' && s.beat === 0 && Math.abs(v.midi - lead.midi) % 12 === 1) wrong.push(`bar ${s.bar + 1} bass`);
      }
    });
    expect(wrong).toEqual([]);
  });

  it('is balanced: audible, and never clips at full intensity', () => {
    const { peak: top, rms } = peak(song);
    // Music passes through volume 0.7 * 0.5 and master 0.8 before the limiter.
    expect(top * 0.7 * 0.5 * 0.8, 'peak').toBeLessThan(0.75);
    expect(rms, 'rms').toBeGreaterThan(0.04);
    expect(rms, 'rms').toBeLessThan(0.3);
  });
});

it('all songs are different tunes', () => {
  const tunes = SONG_NAMES.map((n) => SONGS[n].steps.map((s) => s.voices.find((v) => v.part === 'lead')?.midi ?? '.').join(' '));
  expect(new Set(tunes).size).toBe(SONG_NAMES.length);
  expect(new Set(SONG_NAMES.map((n) => SONGS[n].stepSeconds)).size).toBe(SONG_NAMES.length);
});

it('battles are fast, and nothing else is', () => {
  const beat = (n: (typeof SONG_NAMES)[number]) => SONGS[n].steps.flatMap((s) => s.voices).filter((v) => v.part === 'drum' && !v.hot).length / (SONGS[n].steps.length * SONGS[n].stepSeconds);
  const wars = SONG_NAMES.filter(isBattle);
  expect(wars.length).toBe(8);
  for (const w of wars) for (const n of SONG_NAMES) if (!wars.includes(n)) expect(beat(w), `${w} against ${n}`).toBeGreaterThan(beat(n) * 1.15);
});

it('a fight only ever hands over to another fight', () => {
  for (const [a, b] of Object.entries(PARTNER)) expect([a, b, isBattle(a as 'boss')]).toEqual([a, b, isBattle(b)]);
});

it('the sad songs are kept for the sad scenes', () => {
  for (const n of ['tea', 'edie', 'wren', 'grief'] as const) { expect(PARTNER[n]).toBeUndefined(); expect(Object.values(PARTNER)).not.toContain(n); }
});

it('strings are in tune, and die away', () => {
  for (const kind of ['lute', 'harp'] as const) for (const midi of [36, 50, 62, 74, 86]) {
    const rate = 44100;
    const hz = 440 * 2 ** ((midi - 69) / 12);
    const s = pluck(rate, hz, kind);
    // How well the string lines up with itself, ten or so turns later, a little either side of where it should.
    const turns = Math.ceil(hz / 45);
    const match = (cents: number) => {
      const lag = (rate / (hz * 2 ** (cents / 1200))) * turns;
      const i = Math.floor(lag);
      let sum = 0;
      for (let k = 4000; k < 9000; k++) sum += s[k] * (s[k + i] * (1 - (lag - i)) + s[k + i + 1] * (lag - i));
      return sum;
    };
    const cents = Array.from({ length: 61 }, (_, i) => i - 30);
    const best = cents.reduce((a, c) => (match(c) > match(a) ? c : a));
    expect(Math.abs(best), `${kind} ${midi} is ${best} cents out`).toBeLessThanOrEqual(7);
    const loud = (from: number) => Math.max(...s.slice(from, from + 2000).map(Math.abs));
    expect(loud(0)).toBeGreaterThan(0.5);
    expect(loud(s.length - 9000)).toBeLessThan(0.25);
  }
});

it('your own castle quotes the title march, two semitones lower', () => {
  const start = (n: 'title' | 'region3') => SONGS[n].steps.slice(0, 8).flatMap((s) => s.voices.filter((v) => v.part === 'lead').map((v) => v.midi));
  expect(start('region3')).toEqual(start('title').map((m) => m - 2));
});

describe('sound effects', () => {
  /** Just enough of Web Audio to catch bad values, and to count live voices. */
  function fakeContext() {
    const state = { now: 0, live: 0, most: 0, started: 0, sources: [] as { end: number; onended?: () => void }[] };
    const param = () => {
      const ok = (...v: number[]) => { if (!v.every(Number.isFinite)) throw new Error(`bad value ${v}`); };
      return {
        value: 0, cancelScheduledValues: ok, setValueAtTime: ok, linearRampToValueAtTime: ok, setTargetAtTime: ok,
        exponentialRampToValueAtTime: (v: number, t: number) => { ok(v, t); if (v <= 0) throw new Error('exponential ramp to zero'); },
      };
    };
    const node = () => ({ gain: param(), frequency: param(), detune: param(), delayTime: param(), threshold: param(), ratio: param(), attack: param(), release: param(), connect() {}, disconnect() {} });
    const source = () => {
      const s: { end: number; onended?: () => void } = { end: Infinity };
      return Object.assign(s, node(), {
        setPeriodicWave() {}, start() { state.live++; state.started++; state.most = Math.max(state.most, state.live); state.sources.push(s); },
        stop(t: number) { s.end = t; },
      });
    };
    class FakeContext {
      state = 'running'; sampleRate = 8000; destination = {};
      get currentTime() { return state.now; }
      createGain = node; createDelay = node; createBiquadFilter = node; createDynamicsCompressor = node; createConvolver = node;
      createOscillator = source; createBufferSource = source;
      createBuffer = (_c: number, n: number) => ({ length: n, getChannelData: () => new Float32Array(n) });
      createPeriodicWave = () => ({});
    }
    const advance = (dt: number) => {
      state.now += dt;
      state.sources = state.sources.filter((s) => {
        if (s.end > state.now) return true;
        state.live--;
        s.onended?.();
        return false;
      });
    };
    return { FakeContext, state, advance };
  }

  it('all play with valid values, and a huge collapse stays within the voice limit', async () => {
    const { FakeContext, state, advance } = fakeContext();
    let tick = () => {};
    Object.assign(globalThis, { AudioContext: FakeContext, document: { hidden: false, addEventListener() {} }, window: { setInterval: (f: () => void) => { tick = f; return 1; } } });
    const { audio } = await import('../src/audio/audio');
    const { MATERIALS, MONSTER_KINDS } = await import('../src/sim/defs');
    const mats = Object.keys(MATERIALS) as (keyof typeof MATERIALS)[];

    audio.song('war3');
    audio.unlock();
    audio.intensity(1);
    for (let i = 0; i < 100; i++) { tick(); advance(0.04); }
    expect(state.started).toBeGreaterThan(50);

    const plays: Record<string, () => void> = {
      creak: () => audio.creak(0.5), fling: () => audio.fling(1), boom: () => audio.boom(), split: () => audio.split(), phase: () => audio.phase(true),
      ignite: () => audio.ignite(), freeze: () => audio.freeze(), zap: () => audio.zap(9), vortex: () => audio.vortex(), slam: () => audio.slam(),
      swoop: () => audio.swoop(), dig: () => audio.dig(), erupt: () => audio.erupt(), chomp: () => audio.chomp(), bones: () => audio.bones(), scream: () => audio.scream(), whoosh: () => audio.whoosh(), rumble: () => audio.rumble(),
      grab: () => audio.grab(), hold: () => audio.hold(1), hurl: () => audio.hurl(1), denied: () => audio.denied(), kill: () => audio.kill(),
      heartUp: () => audio.heart(true), heartDown: () => audio.heart(false), shieldUp: () => audio.shieldUp(), shieldBreak: () => audio.shieldBreak(), repair: () => audio.repair(),
      blink: () => audio.blink(), arrow: () => audio.arrow(), cannon: () => audio.cannon(), warn: () => audio.warn(), stomp: () => audio.stomp(),
      low: () => audio.gravity('low'), high: () => audio.gravity('high'), normal: () => audio.gravity('normal'), boss: () => audio.boss(), wave: () => audio.wave(),
      coin: () => audio.coin(30), poof: () => audio.poof(), click: () => audio.click(), hover: () => audio.hover(), buy: () => audio.buy(), reveal: () => audio.reveal(2),
      evolve: () => audio.evolve(), achievement: () => audio.achievement(), crown: () => audio.crown(2), win: () => audio.win(), lose: () => audio.lose(),
      ...Object.fromEntries((['gasp', 'ow', 'laugh', 'scream', 'fly'] as const).map((w) => [`hero ${w}`, () => audio.hero(w, 300)])),
      ...Object.fromEntries(MONSTER_KINDS.flatMap((k) => (['go', 'bonk', 'yay'] as const).map((w) => [`${k} ${w}`, () => audio.monster(k, w)]))),
      ...Object.fromEntries(mats.flatMap((m) => [[`hit ${m}`, () => audio.hit(m, 30)], [`break ${m}`, () => audio.shatter(m)]])),
    };
    for (const [name, play] of Object.entries(plays)) {
      advance(3); // silence first; no music tick, so only this effect counts
      const before = state.started;
      play();
      expect(state.started, name).toBeGreaterThan(before);
    }

    advance(3);
    state.most = 0;
    for (let i = 0; i < 300; i++) {
      for (const m of mats) { audio.hit(m, 40); audio.shatter(m); }
      audio.boom(); audio.coin(i); audio.kill();
      advance(1 / 60);
    }
    expect(state.most).toBeGreaterThan(20);
    expect(state.most).toBeLessThanOrEqual(34);

    // Crossfade: two songs overlap briefly, then only the new one is left.
    const decks = () => (audio as unknown as { decks: { name: string }[] }).decks.map((d) => d.name);
    audio.song('boss');
    audio.song('boss');
    tick();
    expect(decks()).toEqual(['war3', 'boss']);
    for (let i = 0; i < 120; i++) { advance(0.04); tick(); }
    expect(decks()).toEqual(['boss']);
    audio.musicVolume = 2;
    expect(audio.musicVolume).toBe(1);
  });
});
