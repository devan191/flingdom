import type { Material, MonsterKind } from '../sim/defs';
import { persist, save } from '../store';
import { HELD, PARTNER, PLUCKED, SONGS, isBattle, midiHz as hz, type Held, type Plucked, type SongName, type Voice, type Wave } from './song';
import { pluck } from './pluck';

/** Most simultaneous effect voices. Extra ones in a big collapse are simply dropped. */
const MAX_VOICES = 32;
const clamp = (v: number) => Math.min(1, Math.max(0, Number.isFinite(v) ? v : 0));
const prefs = () => (save as unknown as { settings?: { music?: number; fx?: number } }).settings;

/** One playing song. Two exist at once only during a crossfade. */
interface Deck { name: SongName; gain: GainNode; hot: GainNode; next: number; index: number; stopAt: number }
interface Tone { attack?: number; echo?: boolean; out?: AudioNode }

/** How each player who can hold a note holds it: how far apart the strings are tuned, how much the note wavers, how dull it is, and how it stops. */
const PLAYERS: Record<Held, { cents: number[]; wobble: number; dull: number; stop: number; breath?: number }> = {
  strings: { cents: [-6, 6], wobble: 0, dull: 0, stop: 0.25 },
  fiddle: { cents: [-3, 3], wobble: 9, dull: 3600, stop: 0.09 },
  pipe: { cents: [0], wobble: 7, dull: 0, stop: 0.06, breath: 0.16 },
  shawm: { cents: [-2, 3], wobble: 5, dull: 4200, stop: 0.05 },
  organ: { cents: [-2, 2], wobble: 0, dull: 3000, stop: 0.08, breath: 0.03 },
  men: { cents: [-10, 0, 9], wobble: 5, dull: 1050, stop: 0.22, breath: 0.03 },
  choir: { cents: [-11, 0, 10], wobble: 8, dull: 1500, stop: 0.3, breath: 0.05 },
};
/** How long somebody can be away from a place before its song starts again from the top. */
const REMEMBER = 150;

/** Every sound is synthesised on the fly: no audio files anywhere. */
class Audio {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private fx!: GainNode;
  private music!: GainNode;
  private ducker!: GainNode;
  private echo!: GainNode;
  private hall!: GainNode;
  private noise!: AudioBuffer;
  private waves = new Map<Wave, PeriodicWave>();
  private strings = new Map<string, AudioBuffer>();
  private wobbles = new Map<number, GainNode>();
  private spots = new Map<SongName, { index: number; at: number }>();
  private last = new Map<string, number>();
  private voices = 0;
  private decks: Deck[] = [];
  private wanted: SongName | null = null;
  private heat = 0;
  private musicVol = clamp(prefs()?.music ?? 0.7);
  private fxVol = clamp(prefs()?.fx ?? 0.9);

  /** Browsers only allow sound after a click, tap or key press. */
  unlock(): void {
    if (this.ctx) {
      if (this.ctx.state !== 'running' && !document.hidden) void this.ctx.resume();
      return;
    }
    if (typeof AudioContext === 'undefined') return;
    const ctx = new AudioContext();
    this.build(ctx);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) void ctx.suspend();
      else void ctx.resume();
    });
    window.setInterval(() => this.schedule(), 40);
    if (this.wanted) this.startDeck(this.wanted, 0.1, 0.5);
  }
  private build(ctx: BaseAudioContext): void {
    this.ctx = ctx as AudioContext;
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -12;
    limiter.ratio.value = 14;
    limiter.attack.value = 0.002;
    limiter.release.value = 0.16;
    limiter.connect(ctx.destination);
    const gain = (value: number, to: AudioNode) => {
      const g = ctx.createGain();
      g.gain.value = value;
      g.connect(to);
      return g;
    };
    this.master = gain(save.muted ? 0 : 0.8, limiter);
    this.fx = gain(this.fxVol, this.master);
    this.music = gain(this.musicVol * 0.5, this.master);
    this.ducker = gain(1, this.music);

    // A short, dark echo gives the thin chip voices some air.
    const delay = ctx.createDelay(1);
    delay.delayTime.value = 0.27;
    const tone = ctx.createBiquadFilter();
    tone.type = 'lowpass';
    tone.frequency.value = 1700;
    this.echo = gain(0.24, delay);
    delay.connect(tone);
    tone.connect(this.ducker);
    const feedback = gain(0.32, delay);
    tone.connect(feedback);

    this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    // Held samples give the noise its crunchy 8-bit character.
    let v = 0;
    for (let i = 0; i < d.length; i++) {
      if (i % 4 === 0) v = Math.random() * 2 - 1;
      d[i] = v;
    }
    // Pulse waves with the harsh top harmonics left out.
    const pulse = (duty: number) => {
      const n = 20;
      const real = new Float32Array(n);
      for (let k = 1; k < n; k++) real[k] = ((2 / (k * Math.PI)) * Math.sin(k * Math.PI * duty)) / (1 + k / 16);
      return ctx.createPeriodicWave(real, new Float32Array(n));
    };
    this.waves.set('thin', pulse(0.125)).set('reed', pulse(0.25)).set('square', pulse(0.5));
    const bell = new Float32Array([0, 1, 0, 0.22, 0, 0, 0.16, 0, 0, 0.05]);
    const partials = (list: number[]) => ctx.createPeriodicWave(new Float32Array(list.length), new Float32Array(list));
    this.waves.set('strings', partials([0, 1, 0.46, 0.34, 0.2, 0.15, 0.1, 0.07, 0.05, 0.03]))
      .set('fiddle', partials([0, 0.8, 1, 0.62, 0.5, 0.42, 0.2, 0.24, 0.14, 0.1, 0.08, 0.06, 0.05]))
      .set('pipe', partials([0, 1, 0.14, 0.2, 0.03, 0.05, 0.01]))
      .set('shawm', partials([0, 0.55, 0.8, 1, 0.85, 0.6, 0.42, 0.34, 0.2, 0.16, 0.12, 0.08, 0.06]))
      .set('organ', partials([0, 1, 0.55, 0.16, 0.34, 0.04, 0.08, 0.02, 0.14]))
      .set('men', partials([0, 0.8, 1, 0.85, 0.6, 0.3, 0.14, 0.12, 0.1, 0.06]))
      .set('choir', partials([0, 1, 0.7, 0.5, 0.22, 0.3, 0.16, 0.06, 0.05]));
    // A cold stone hall for everybody to stand in.
    const hall = ctx.createConvolver();
    const size = Math.round(ctx.sampleRate * 3.2);
    const air = ctx.createBuffer(2, size, ctx.sampleRate);
    for (const side of [0, 1]) {
      const a = air.getChannelData(side);
      let dull = 0;
      for (let i = 0; i < size; i++) { const q = i / size; dull += (Math.random() * 2 - 1 - dull) * (0.5 - q * 0.42); a[i] = dull * (1 - q) ** 2.6; }
    }
    hall.buffer = air;
    this.hall = gain(0.55, hall);
    hall.connect(this.ducker);
    this.waves.set('bell', ctx.createPeriodicWave(new Float32Array(bell.length), bell));
  }

  /** True while the browser is holding back music the player would want to hear. */
  get waiting(): boolean {
    return !!this.ctx && this.ctx.state !== 'running' && !save.muted && this.musicVol > 0;
  }
  /** Calls back once sound is allowed. Returns a way to stop listening. */
  whenAwake(run: () => void): () => void {
    const { ctx } = this;
    const check = () => { if (ctx?.state === 'running') { stop(); run(); } };
    const stop = () => ctx?.removeEventListener('statechange', check);
    ctx?.addEventListener('statechange', check);
    return stop;
  }

  // --- volume -------------------------------------------------------------

  get muted(): boolean {
    return save.muted;
  }
  toggleMute(): boolean {
    save.muted = !save.muted;
    persist();
    if (this.ctx) this.master.gain.setTargetAtTime(save.muted ? 0 : 0.8, this.ctx.currentTime, 0.02);
    return save.muted;
  }
  get musicVolume(): number {
    return this.musicVol;
  }
  set musicVolume(v: number) {
    this.musicVol = clamp(v);
    if (this.ctx) this.music.gain.setTargetAtTime(this.musicVol * 0.5, this.ctx.currentTime, 0.03);
  }
  get fxVolume(): number {
    return this.fxVol;
  }
  set fxVolume(v: number) {
    this.fxVol = clamp(v);
    if (this.ctx) this.fx.gain.setTargetAtTime(this.fxVol, this.ctx.currentTime, 0.03);
  }
  /** Music steps back so big moments can be heard. */
  duck(seconds: number): void {
    if (!this.ctx) return;
    const g = this.ducker.gain;
    const t = this.ctx.currentTime;
    g.cancelScheduledValues(t);
    g.setTargetAtTime(0.2, t, 0.03);
    g.setTargetAtTime(1, t + seconds, 0.4);
  }

  // --- music --------------------------------------------------------------

  /** Goes over to a song. Safe to call before unlock() and with the current song. */
  song(name: SongName): void {
    const was = this.wanted;
    if (was === name) return;
    this.wanted = name;
    if (!this.ctx) return;
    // It may have got there by itself already.
    if (this.decks.some((d) => d.stopAt === Infinity && d.name === name)) return;
    // A fight comes straight in. Anything else lets the last song finish its breath first.
    if (isBattle(name)) { this.fadeOut(0.45); this.startDeck(name, 0.25, 0.15); }
    else { const long = was && isBattle(was) ? 1.1 : 1.7; this.fadeOut(long); this.startDeck(name, this.decks.length ? long * 0.6 : 0.1, 0.9); }
  }
  /** No music at all, until somebody asks for some. */
  quiet(fade = 0.5): void {
    this.wanted = null;
    if (this.ctx) this.fadeOut(fade * 1.6);
  }
  private fadeOut(seconds: number): void {
    const t = this.ctx!.currentTime;
    for (const d of this.decks) {
      if (d.stopAt < Infinity) continue;
      const { barSteps } = SONGS[d.name];
      this.spots.set(d.name, { index: d.index - (d.index % barSteps), at: t });
      d.gain.gain.cancelScheduledValues(t);
      d.gain.gain.setTargetAtTime(0, t, seconds / 4);
      d.stopAt = t + seconds;
    }
  }
  /** 0..1: brings in extra drums, harmony and arpeggios while a chain is rolling. */
  intensity(level: number): void {
    const v = clamp(level);
    if (Math.abs(v - this.heat) < 0.02) return;
    this.heat = v;
    if (!this.ctx) return;
    for (const d of this.decks) d.hot.gain.setTargetAtTime(v, this.ctx.currentTime, v > d.hot.gain.value ? 0.12 : 0.9);
  }
  private startDeck(name: SongName, wait: number, fade: number): void {
    const ctx = this.ctx!;
    const t = ctx.currentTime + wait;
    // Somebody who has only stepped indoors for a moment comes back to the same tune where they left it.
    const spot = this.spots.get(name);
    const index = spot && /^(region|road|inn|tavern|psalm|hall|camp|map|shop)/.test(name) && t - spot.at < REMEMBER ? spot.index : 0;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.setTargetAtTime(SONGS[name].level, t, index ? fade / 2 : fade / 6);
    gain.connect(this.ducker);
    const hot = ctx.createGain();
    hot.gain.value = this.heat;
    hot.connect(gain);
    this.decks.push({ name, gain, hot, next: t, index, stopAt: Infinity });
  }
  private schedule(): void {
    const ctx = this.ctx!;
    if (ctx.state !== 'running') return;
    const now = ctx.currentTime;
    this.decks = this.decks.filter((d) => {
      if (now < d.stopAt + 2.5) return true;
      d.gain.disconnect();
      return false;
    });
    for (const d of this.decks) {
      const song = SONGS[d.name];
      if (d.next < now) d.next = now + 0.05;
      while (d.next < now + 0.16 && d.next < d.stopAt) {
        for (const v of song.steps[d.index].voices) if (!v.hot || this.heat > 0 || d.hot.gain.value > 0.02) this.playVoice(v, d);
        d.next += song.stepSeconds;
        d.index = (d.index + 1) % song.steps.length;
        if (!d.index && d.stopAt === Infinity) this.passOn(d);
      }
    }
  }
  /** All the way round. Somebody else has a turn, and this one rings out. */
  private passOn(d: Deck): void {
    const { wanted } = this;
    const to = wanted && (d.name === wanted ? PARTNER[wanted] : wanted);
    if (!to) return;
    d.stopAt = d.next;
    this.spots.delete(to);
    this.startDeck(to, d.next - this.ctx!.currentTime + (isBattle(to) ? 0 : 0.5), 0.05);
  }
  /** Plays a song through as fast as it can be worked out, for anybody who wants to measure it. */
  async render(name: SongName, heat = 0, rate = 32000): Promise<AudioBuffer> {
    const song = SONGS[name];
    const ctx = new OfflineAudioContext(2, Math.ceil((song.steps.length * song.stepSeconds + 2.5) * rate), rate);
    const a = new Audio();
    a.build(ctx);
    a.master.gain.value = 0.8;
    a.music.gain.value = 0.35;
    a.heat = heat;
    a.startDeck(name, 0.05, 0.05);
    const [d] = a.decks;
    // A second at a time, the way that it goes when it is played for real.
    let i = 0;
    const ahead = (until: number) => { for (; i < song.steps.length && d.next < until; i++, d.next += song.stepSeconds) for (const v of song.steps[i].voices) if (!v.hot || heat) a.playVoice(v, d); };
    ahead(1.2);
    for (let t = 1; t < ctx.length / rate; t++) void ctx.suspend(t).then(() => { ahead(t + 1.2); return ctx.resume(); });
    return ctx.startRendering();
  }
  private playVoice(v: Voice, d: Deck): void {
    const out = v.hot ? d.hot : d.gain;
    const at = d.next + v.late;
    const opt = { attack: v.attack, echo: v.echo && d.stopAt === Infinity, out };
    if (v.wave === 'noise') this.hiss(v.hz > 5000 ? 'highpass' : 'bandpass', v.hz, v.toHz, at, v.len, v.vol, opt);
    else if (HELD.includes(v.wave)) this.sustain(v, at, out);
    else if (PLUCKED.includes(v.wave)) this.string(v, at, out);
    else this.tone(v.wave, v.hz, v.toHz, at, v.len, v.vol, opt);
  }
  /** One string of a lute or a harp, worked out once and kept. */
  private string(v: Voice, at: number, out: AudioNode): void {
    const ctx = this.ctx!;
    const wave = v.wave as Plucked;
    const key = `${wave}${v.midi}`;
    let buffer = this.strings.get(key);
    if (!buffer) {
      const data = pluck(ctx.sampleRate, v.hz, wave);
      buffer = ctx.createBuffer(1, data.length, ctx.sampleRate);
      buffer.getChannelData(0).set(data);
      this.strings.set(key, buffer);
    }
    const ring = Math.min(Math.max(wave === 'harp' ? 1.5 : 1, v.len * 1.5), buffer.length / ctx.sampleRate);
    const g = ctx.createGain();
    g.gain.setValueAtTime(v.vol, at);
    g.gain.setValueAtTime(v.vol, at + ring * 0.7);
    g.gain.linearRampToValueAtTime(0, at + ring);
    g.connect(out);
    if (v.echo) g.connect(this.hall);
    const s = ctx.createBufferSource();
    s.buffer = buffer;
    s.connect(g);
    s.start(at);
    s.stop(at + ring + 0.02);
    s.onended = () => g.disconnect();
  }
  /** One waver, shared by everybody who wavers by that much. */
  private wobble(cents: number): GainNode {
    let g = this.wobbles.get(cents);
    if (!g) {
      const o = this.ctx!.createOscillator();
      o.frequency.value = 4.7 + cents * 0.09;
      g = this.ctx!.createGain();
      g.gain.value = cents;
      o.connect(g);
      o.start();
      this.wobbles.set(cents, g);
    }
    return g;
  }
  /** Somebody bowing, blowing or singing: it swells, it stays, and it stops. */
  private sustain(v: Voice, at: number, out: AudioNode): void {
    const ctx = this.ctx!;
    const p = PLAYERS[v.wave as Held];
    const g = ctx.createGain();
    const rise = Math.min(v.attack, v.len * 0.5);
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(v.vol, at + rise);
    g.gain.setValueAtTime(v.vol, at + Math.max(rise, v.len * (p.stop > 0.2 ? 0.72 : 0.9)));
    g.gain.linearRampToValueAtTime(0, at + v.len + p.stop);
    g.connect(out);
    if (v.echo) g.connect(this.hall);
    let into: AudioNode = g;
    if (p.dull) {
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = p.dull;
      f.connect(g);
      into = f;
    }
    if (p.breath) {
      const s = ctx.createBufferSource();
      s.buffer = this.noise;
      s.loop = true;
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = Math.min(6000, v.hz * 2.5);
      const puff = ctx.createGain();
      puff.gain.setValueAtTime(p.breath, at);
      puff.gain.linearRampToValueAtTime(p.breath * 0.2, at + Math.min(0.12, v.len));
      s.connect(f);
      f.connect(puff);
      puff.connect(g);
      s.start(at, Math.random() * 0.9);
      s.stop(at + v.len + p.stop);
      s.onended = () => puff.disconnect();
    }
    p.cents.forEach((cents, i) => {
      const o = ctx.createOscillator();
      o.setPeriodicWave(this.waves.get(v.wave)!);
      o.frequency.value = v.hz;
      o.detune.value = cents;
      if (p.wobble && v.len > 0.35) this.wobble(p.wobble).connect(o.detune);
      o.connect(into);
      o.start(at);
      o.stop(at + v.len + p.stop + 0.05);
      if (i === p.cents.length - 1) o.onended = () => { g.disconnect(); if (into !== g) into.disconnect(); };
    });
  }

  // --- building blocks ----------------------------------------------------

  private ready(name: string, gap: number): number | null {
    if (!this.ctx) return null;
    const t = this.ctx.currentTime;
    if (t - (this.last.get(name) ?? -1) < gap) return null;
    this.last.set(name, t);
    return t;
  }
  /** Shared envelope and voice counting. Effects pass no `out`; music always does. */
  private play(src: AudioScheduledSourceNode, shaped: AudioNode, at: number, len: number, vol: number, o: Tone): void {
    const ctx = this.ctx!;
    const attack = Math.min(o.attack ?? 0.003, len / 2);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(vol, at + attack);
    g.gain.exponentialRampToValueAtTime(0.0008, at + len);
    shaped.connect(g);
    g.connect(o.out ?? this.fx);
    if (o.echo) { g.connect(this.echo); if (o.out) g.connect(this.hall); }
    const counted = !o.out;
    if (counted) this.voices++;
    src.onended = () => {
      if (counted) this.voices--;
      g.disconnect();
    };
    src.stop(at + len + 0.02);
  }
  private tone(wave: Wave | 'saw', from: number, to: number, at: number, len: number, vol: number, o: Tone = {}): void {
    if (!o.out && this.voices >= MAX_VOICES) return;
    const osc = this.ctx!.createOscillator();
    const custom = this.waves.get(wave as Wave);
    if (custom) osc.setPeriodicWave(custom);
    else osc.type = wave === 'saw' ? 'sawtooth' : (wave as OscillatorType);
    osc.frequency.setValueAtTime(from, at);
    if (to !== from) osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), at + len);
    osc.start(at);
    this.play(osc, osc, at, len, vol, o);
  }
  private hiss(filter: BiquadFilterType, from: number, to: number, at: number, len: number, vol: number, o: Tone = {}): void {
    if (!o.out && this.voices >= MAX_VOICES) return;
    const s = this.ctx!.createBufferSource();
    s.buffer = this.noise;
    s.loop = true;
    const f = this.ctx!.createBiquadFilter();
    f.type = filter;
    f.frequency.setValueAtTime(from, at);
    f.frequency.exponentialRampToValueAtTime(Math.max(30, to), at + len);
    s.connect(f);
    s.start(at, Math.random() * 0.9);
    this.play(s, f, at, len, vol, o);
  }
  private tune(notes: number[], gap: number, vol: number, wave: Wave = 'reed', hold = 1.6): void {
    const t = this.ctx!.currentTime;
    notes.forEach((n, i) => n && this.tone(wave, hz(n), hz(n), t + i * gap, gap * hold, vol));
  }
  /** Inharmonic partials: the ring of struck metal. */
  private clang(at: number, base: number, len: number, vol: number): void {
    for (const [r, v] of [[1, 1], [1.51, 0.6], [2.67, 0.4]]) this.tone('square', base * r, base * r * 0.985, at, len / r, vol * v);
  }

  // --- throwing -----------------------------------------------------------

  creak(power: number): void {
    const t = this.ready('creak', 0.045);
    if (t !== null) this.tone('saw', 70 + power * 110, 60 + power * 90, t, 0.04, 0.08);
  }
  fling(power: number): void {
    const t = this.ready('fling', 0.05);
    if (t === null) return;
    this.hiss('bandpass', 500, 2600, t, 0.28, 0.5);
    this.tone('triangle', 130, 520 + power * 260, t, 0.22, 0.35);
    this.tone('square', 90, 50, t, 0.09, 0.2);
  }

  // --- masonry ------------------------------------------------------------

  hit(mat: Material | 'ground' | 'foe', force: number): void {
    const t = this.ready(`hit-${mat}`, 0.05);
    if (t === null) return;
    const v = Math.min(0.4, force / 55);
    switch (mat) {
      case 'glass': this.tone('sine', 1900, 1500, t, 0.08, v * 0.5); break;
      case 'ice': this.tone('bell', 1250, 1180, t, 0.12, v * 0.5); this.hiss('highpass', 4200, 3000, t, 0.04, v * 0.4); break;
      case 'stone': this.hiss('lowpass', 900, 200, t, 0.1, v); this.tone('triangle', 120, 60, t, 0.09, v); break;
      case 'iron': this.clang(t, 310 + Math.random() * 50, 0.22, v * 0.35); this.tone('triangle', 150, 70, t, 0.08, v * 0.8); break;
      case 'chassis': this.tone('triangle', 82, 38, t, 0.2, v); this.clang(t, 145, 0.16, v * 0.25); break;
      case 'gold': this.tone('bell', 1650, 1650, t, 0.16, v * 0.45); this.tone('triangle', 240, 130, t, 0.06, v * 0.6); break;
      case 'balloon': this.tone('sine', 300, 480, t, 0.09, v * 0.7); break;
      case 'ward': this.tone('bell', 740, 735, t, 0.35, v * 0.5); this.tone('bell', 1108, 1100, t, 0.28, v * 0.3); break;
      case 'foe': this.tone('square', 420, 260, t, 0.06, v * 0.6); break;
      case 'marble': case 'brick': this.hiss('lowpass', 1200, 260, t, 0.08, v); this.tone('triangle', mat === 'brick' ? 150 : 190, 80, t, 0.09, v); break;
      case 'obsidian': this.tone('bell', 520, 500, t, 0.14, v * 0.4); this.hiss('lowpass', 1500, 300, t, 0.07, v * 0.8); break;
      case 'bone': this.tone('triangle', 900 + Math.random() * 300, 700, t, 0.05, v * 0.9); break;
      case 'clay': this.tone('bell', 880, 820, t, 0.07, v * 0.4); this.tone('triangle', 300, 200, t, 0.05, v * 0.6); break;
      case 'copper': this.clang(t, 420 + Math.random() * 60, 0.26, v * 0.3); break;
      case 'bronze': this.clang(t, 250 + Math.random() * 30, 0.4, v * 0.3); break;
      case 'bamboo': this.tone('triangle', 480 + Math.random() * 120, 360, t, 0.07, v * 1.1); break;
      case 'thatch': case 'hay': case 'cloth': case 'paper': this.hiss('bandpass', mat === 'paper' ? 3400 : 1500, 700, t, 0.08, v * 0.5); break;
      case 'crystal': this.tone('bell', 1480, 1470, t, 0.3, v * 0.4); this.tone('bell', 2220, 2210, t + 0.02, 0.2, v * 0.2); break;
      case 'jelly': this.tone('sine', 130, 330, t, 0.12, v * 1.4); this.tone('sine', 330, 170, t + 0.1, 0.12, v * 0.8); break;
      case 'pumpkin': case 'cheese': case 'cake': this.tone('sine', 170, 80, t, 0.09, v * 1.3); this.hiss('lowpass', 700, 200, t, 0.06, v * 0.6); break;
      case 'coal': this.hiss('lowpass', 1100, 240, t, 0.09, v * 0.9); break;
      default: this.hiss('lowpass', 1400, 300, t, 0.07, v * 0.7); this.tone('triangle', 210, 110, t, 0.08, v);
    }
  }
  shatter(mat: Material): void {
    const t = this.ready(`break-${mat}`, 0.045);
    if (t === null) return;
    switch (mat) {
      case 'glass':
        this.hiss('highpass', 5200, 2600, t, 0.22, 0.26);
        for (let i = 0; i < 3; i++) this.tone('sine', 1700 + Math.random() * 1900, 1200, t + i * 0.025, 0.12, 0.08);
        break;
      case 'ice':
        this.hiss('highpass', 3600, 1500, t, 0.18, 0.3);
        for (let i = 0; i < 3; i++) this.tone('bell', 1500 - i * 260, 1300 - i * 260, t + i * 0.03, 0.14, 0.12);
        break;
      case 'stone': case 'brick': case 'marble': case 'coal':
      case 'chassis':
        this.hiss('lowpass', 2200, 160, t, 0.32, 0.48);
        this.tone('square', 95, 38, t, 0.16, 0.16);
        break;
      case 'roof':
        this.hiss('bandpass', 2600, 700, t, 0.2, 0.42);
        this.tone('triangle', 340, 120, t, 0.09, 0.22);
        this.tone('triangle', 280, 110, t + 0.05, 0.08, 0.16);
        break;
      case 'iron':
        this.clang(t, 210, 0.5, 0.17);
        this.hiss('bandpass', 1500, 300, t, 0.2, 0.35);
        break;
      case 'gold':
        for (let i = 0; i < 4; i++) this.tone('bell', hz(88 + [0, 4, 7, 12][i]), hz(88 + [0, 4, 7, 12][i]), t + i * 0.035, 0.16, 0.13);
        this.hiss('highpass', 6000, 4000, t, 0.1, 0.12);
        break;
      case 'balloon':
        this.hiss('bandpass', 2200, 500, t, 0.06, 0.7);
        this.tone('sine', 620, 120, t, 0.08, 0.35);
        break;
      case 'ward':
        for (const [i, n] of [81, 76, 73, 67].entries()) this.tone('bell', hz(n), hz(n) * 0.94, t + i * 0.05, 0.45, 0.17);
        this.hiss('highpass', 4800, 1800, t, 0.35, 0.22);
        break;
      case 'obsidian':
        this.hiss('highpass', 3000, 1200, t, 0.25, 0.35);
        this.tone('square', 130, 50, t, 0.14, 0.15);
        for (let i = 0; i < 3; i++) this.tone('bell', 700 + i * 310, 640 + i * 290, t + i * 0.02, 0.14, 0.1);
        break;
      case 'bone':
        [0, 5, 2, 7].forEach((n, i) => this.tone('triangle', hz(77 + n), hz(75 + n), t + i * 0.03, 0.05, 0.3));
        break;
      case 'clay':
        this.hiss('highpass', 2600, 1300, t, 0.14, 0.3);
        for (let i = 0; i < 3; i++) this.tone('bell', 1000 - i * 170, 900 - i * 160, t + i * 0.025, 0.08, 0.13);
        break;
      case 'copper':
      case 'bronze':
        this.clang(t, mat === 'copper' ? 330 : 185, 0.6, 0.16);
        this.hiss('bandpass', 1700, 500, t, 0.12, 0.25);
        break;
      case 'bamboo':
        for (let i = 0; i < 3; i++) this.tone('triangle', 620 - i * 110, 400 - i * 70, t + i * 0.03, 0.06, 0.28);
        this.hiss('bandpass', 2600, 1200, t, 0.06, 0.3);
        break;
      case 'thatch': case 'hay': case 'cloth': case 'paper':
        this.hiss('bandpass', mat === 'paper' ? 4200 : 1900, 800, t, 0.24, 0.4, { attack: 0.03 });
        break;
      case 'crystal':
        for (const [i, n] of [91, 98, 103, 86].entries()) this.tone('bell', hz(n), hz(n) * 0.99, t + i * 0.03, 0.35, 0.12);
        this.hiss('highpass', 6000, 3000, t, 0.2, 0.2);
        break;
      case 'jelly':
        this.tone('sine', 320, 60, t, 0.22, 0.5);
        this.tone('sine', 110, 420, t + 0.12, 0.12, 0.3);
        break;
      case 'pumpkin': case 'cheese': case 'cake':
        this.hiss('lowpass', 1400, 200, t, 0.18, 0.55);
        this.tone('sine', 230, 60, t, 0.13, 0.45);
        break;
      case 'oil': case 'chill':
        this.tone('triangle', 200, 90, t, 0.1, 0.3);
        this.hiss('bandpass', 900, 2400, t, 0.3, 0.3, { attack: 0.05 });
        break;
      default:
        this.hiss('bandpass', 1900, 500, t, 0.15, 0.5);
        this.tone('saw', 260, 80, t, 0.08, 0.14);
    }
  }
  boom(): void {
    const t = this.ready('boom', 0.06);
    if (t === null) return;
    this.hiss('lowpass', 3800, 60, t, 0.85, 0.95);
    this.tone('sine', 170, 28, t, 0.6, 0.85);
    this.tone('square', 70, 25, t, 0.3, 0.2);
  }

  // --- monster abilities --------------------------------------------------

  split(): void {
    if (this.ready('split', 0.05) !== null) this.tune([72, 79, 84], 0.035, 0.18);
  }
  phase(out: boolean): void {
    const t = this.ready('phase', 0.05);
    if (t === null) return;
    const [a, b] = out ? [900, 300] : [320, 1300];
    this.tone('sine', a, b, t, 0.3, 0.3);
    this.tone('sine', a * 1.5, b * 1.5, t + 0.05, 0.3, 0.16);
  }
  ignite(): void {
    const t = this.ready('ignite', 0.08);
    if (t === null) return;
    this.hiss('bandpass', 400, 2400, t, 0.35, 0.5, { attack: 0.06 });
    this.tone('triangle', 110, 240, t, 0.25, 0.25);
  }
  /** Soft crackle. Call it as often as you like while something burns. */
  burn(): void {
    const t = this.ready('burn', 0.09);
    if (t === null || Math.random() < 0.35) return;
    this.hiss('bandpass', 1800 + Math.random() * 2200, 900, t + Math.random() * 0.05, 0.03, 0.07 + Math.random() * 0.06);
  }
  freeze(): void {
    const t = this.ready('freeze', 0.08);
    if (t === null) return;
    [96, 91, 88, 84, 79].forEach((n, i) => this.tone('bell', hz(n), hz(n), t + i * 0.035, 0.3, 0.13));
    this.hiss('highpass', 7000, 2500, t, 0.4, 0.16, { attack: 0.05 });
  }
  zap(jumps = 1): void {
    const t = this.ready('zap', 0.05);
    if (t === null) return;
    for (let i = 0; i < Math.min(6, Math.max(1, jumps)); i++) {
      this.tone('saw', 1500 - i * 110, 160, t + i * 0.045, 0.07, 0.16);
      this.hiss('highpass', 4500, 2200, t + i * 0.045, 0.04, 0.22);
    }
  }
  vortex(): void {
    const t = this.ready('vortex', 0.3);
    if (t === null) return;
    this.tone('saw', 48, 150, t, 1.1, 0.2, { attack: 0.3 });
    this.tone('sine', 65, 38, t, 1.2, 0.5, { attack: 0.2 });
    this.hiss('bandpass', 260, 1900, t, 1.1, 0.4, { attack: 0.5 });
  }
  slam(): void {
    const t = this.ready('slam', 0.08);
    if (t === null) return;
    this.tone('triangle', 620, 90, t, 0.16, 0.3);
    this.hiss('bandpass', 2200, 300, t, 0.18, 0.3);
  }
  swoop(): void {
    const t = this.ready('swoop', 0.06);
    if (t === null) return;
    this.hiss('bandpass', 700, 3000, t, 0.2, 0.42, { attack: 0.05 });
    this.tone('thin', 950, 1500, t, 0.07, 0.12);
    this.tone('thin', 1250, 1750, t + 0.07, 0.07, 0.1);
  }
  dig(): void {
    const t = this.ready('dig', 0.12);
    if (t === null) return;
    for (let i = 0; i < 4; i++) this.hiss('lowpass', 750 - i * 90, 180, t + i * 0.07, 0.07, 0.5);
    this.tone('triangle', 110, 50, t, 0.3, 0.3);
  }
  erupt(): void {
    const t = this.ready('erupt', 0.08);
    if (t === null) return;
    this.tone('sine', 45, 190, t, 0.22, 0.65);
    this.hiss('lowpass', 500, 2600, t, 0.28, 0.65, { attack: 0.03 });
  }
  chomp(): void {
    const t = this.ready('chomp', 0.08);
    if (t === null) return;
    this.tone('square', 240, 75, t, 0.07, 0.28);
    this.hiss('lowpass', 1600, 300, t, 0.06, 0.5);
    this.tone('sine', 190, 95, t + 0.11, 0.1, 0.35);
  }
  bones(): void {
    const t = this.ready('bones', 0.06);
    if (t === null) return;
    [0, 4, 2, 7, 5].forEach((n, i) => this.tone('triangle', hz(79 + n), hz(77 + n), t + i * 0.028, 0.05, 0.36));
  }
  scream(): void {
    const t = this.ready('scream', 0.15);
    if (t === null) return;
    this.tone('reed', 560, 1150, t, 0.16, 0.15, { attack: 0.03 });
    this.tone('reed', 1150, 430, t + 0.15, 0.42, 0.15);
    this.hiss('bandpass', 1700, 900, t, 0.5, 0.2, { attack: 0.1 });
  }

  // --- voices -------------------------------------------------------------

  /** A few syllables: [start, end, seconds], as multiples of a pitch. */
  private say(at: number, pitch: number, wave: Wave | 'saw', vol: number, sounds: [number, number, number][]): void {
    let t = at;
    for (const [from, to, len] of sounds) {
      const drift = 0.95 + Math.random() * 0.1;
      if (from) this.tone(wave, pitch * from * drift, pitch * to * drift, t, len, vol, { attack: Math.min(0.02, len / 4) });
      t += len * 0.92;
    }
  }
  /** Heroes: a gasp when they see it coming, a yelp, a laugh, a long way down. */
  hero(what: 'gasp' | 'ow' | 'laugh' | 'scream' | 'fly', pitch: number): void {
    const t = this.ready(`hero-${what}`, what === 'ow' ? 0.14 : 0.3);
    if (t === null) return;
    const p = pitch * 1.25;
    switch (what) {
      case 'gasp':
        this.hiss('bandpass', 1400, 3000, t, 0.16, 0.16, { attack: 0.08 });
        return this.say(t + 0.13, p, 'reed', 0.11, [[1.3, 1.9, 0.16]]);
      case 'ow': return this.say(t, p, 'reed', 0.14, [[1.8, 1.1, 0.09], [1.2, 0.8, 0.13]]);
      case 'laugh': return this.say(t, p, 'reed', 0.11, [[1.5, 1.2, 0.09], [0, 0, 0.03], [1.45, 1.15, 0.09], [0, 0, 0.03], [1.35, 1.05, 0.09], [0, 0, 0.03], [1.2, 0.9, 0.14]]);
      case 'scream': return this.say(t, p, 'reed', 0.13, [[1.4, 2.4, 0.14], [2.4, 2.1, 0.16], [2.3, 1.6, 0.22]]);
      case 'fly': return this.say(t, p, 'reed', 0.13, [[1.5, 2.5, 0.16], [2.5, 2.3, 0.2], [2.3, 0.7, 0.6]]);
    }
  }
  /** Monsters: on the way out, on the way in, and when it went well. */
  monster(kind: MonsterKind, what: 'go' | 'bonk' | 'yay'): void {
    const t = this.ready(`monster-${what}`, what === 'go' ? 0.1 : 0.35);
    if (t === null) return;
    const [pitch, wave, go]: [number, Wave | 'saw', [number, number, number][]] = {
      slime: [170, 'sine', [[1, 2.4, 0.14], [2.4, 1.2, 0.12], [1.2, 2.8, 0.24]]],
      imp: [560, 'reed', [[1, 1.7, 0.1], [1.7, 1.5, 0.08], [1.5, 2.3, 0.36]]],
      ghost: [420, 'sine', [[1, 1.5, 0.2], [1.5, 1.3, 0.14], [1.3, 2, 0.4]]],
      golem: [92, 'square', [[1.2, 1, 0.16], [0, 0, 0.05], [1.1, 0.7, 0.32]]],
      bat: [980, 'thin', [[1, 1.4, 0.05], [0, 0, 0.02], [1.2, 1.6, 0.05], [0, 0, 0.02], [1.4, 2, 0.16]]],
      cinder: [300, 'saw', [[1, 1.6, 0.1], [1.6, 1.4, 0.08], [1.5, 2.2, 0.24]]],
      frost: [640, 'bell', [[1.5, 1.4, 0.08], [1.5, 1.4, 0.08], [1.5, 2.2, 0.26]]],
      zapp: [700, 'saw', [[1, 1.02, 0.05], [1.6, 1.5, 0.05], [1, 1.02, 0.05], [2, 1.6, 0.16]]],
      gulp: [78, 'saw', [[1, 1.8, 0.2], [1.8, 0.8, 0.34]]],
      mole: [230, 'reed', [[1.4, 1.2, 0.07], [1.2, 1.6, 0.09], [1.6, 1, 0.2]]],
      bones: [480, 'triangle', [[1, 1.3, 0.05], [1.5, 1.2, 0.05], [1, 1.4, 0.05], [1.6, 1.2, 0.05], [1.3, 2, 0.16]]],
      mimic: [140, 'square', [[1.6, 0.8, 0.07], [0, 0, 0.04], [1.6, 0.8, 0.07], [1.1, 2, 0.2]]],
    }[kind] as [number, Wave | 'saw', [number, number, number][]];
    const loud = wave === 'sine' || wave === 'triangle' || wave === 'bell' ? 0.34 : wave === 'saw' ? 0.12 : 0.15;
    if (what === 'go') this.say(t, pitch, wave, loud, go);
    else if (what === 'bonk') this.say(t, pitch, wave, loud, [[1.6, 0.9, 0.08], [1, 0.7, 0.12]]);
    else this.say(t, pitch, wave, loud, [[1, 1.3, 0.09], [0, 0, 0.03], [1.3, 1.7, 0.09], [0, 0, 0.03], [1.7, 2.1, 0.18]]);
  }
  whoosh(): void {
    const t = this.ready('whoosh', 0.2);
    if (t !== null) this.hiss('bandpass', 900, 260, t, 0.5, 0.16, { attack: 0.15 });
  }
  /** A whole wall giving up at once. */
  rumble(): void {
    const t = this.ready('rumble', 0.7);
    if (t === null) return;
    this.hiss('lowpass', 420, 90, t, 1.1, 0.5, { attack: 0.08 });
    this.tone('sine', 62, 34, t, 0.9, 0.35, { attack: 0.05 });
  }

  // --- the demon hand -----------------------------------------------------

  grab(): void {
    const t = this.ready('grab', 0.06);
    if (t === null) return;
    this.tone('triangle', 95, 230, t, 0.14, 0.5);
    this.tone('thin', 230, 460, t + 0.04, 0.12, 0.14);
  }
  /** Overlapping hums that rise with the strain. Call every frame while holding. */
  hold(tension: number): void {
    const t = this.ready('hold', 0.09);
    if (t === null) return;
    const k = clamp(tension);
    this.tone('triangle', 62 + k * 95, 64 + k * 100, t, 0.2, 0.1 + k * 0.12, { attack: 0.07 });
    if (k > 0.5) this.tone('saw', 124 + k * 190, 126 + k * 200, t, 0.16, (k - 0.5) * 0.09, { attack: 0.06 });
  }
  hurl(power: number): void {
    const t = this.ready('hurl', 0.05);
    if (t === null) return;
    const k = clamp(power);
    this.hiss('bandpass', 380, 1500 + k * 2200, t, 0.26, 0.3 + k * 0.35);
    this.tone('triangle', 260 + k * 160, 70, t, 0.2, 0.3 + k * 0.15);
  }
  denied(): void {
    if (this.ready('denied', 0.2) !== null) this.tune([50, 49], 0.09, 0.2, 'square', 0.9);
  }

  // --- heroes -------------------------------------------------------------

  kill(): void {
    const t = this.ready('kill', 0.05);
    if (t === null) return;
    this.tone('square', 880, 110, t, 0.3, 0.18);
    this.hiss('highpass', 2500, 900, t, 0.1, 0.22);
  }
  /** One syllable of heroic chatter. Pitch says who is speaking. */
  babble(pitch: number): void {
    const t = this.ready('babble', 0.055);
    if (t === null) return;
    const f = pitch * (0.86 + Math.random() * 0.32);
    this.tone('reed', f, f * (Math.random() < 0.5 ? 1.12 : 0.9), t, 0.05, 0.055);
  }
  knock(): void {
    const t = this.ready('knock', 0.3);
    if (t === null) return;
    for (const d of [0, 0.17, 0.34]) { this.tone('triangle', 190, 90, t + d, 0.09, 0.4); this.tone('square', 420, 200, t + d, 0.03, 0.08); }
  }
  /** One sob out of a whole street of them. */
  sob(): void {
    const t = this.ready('sob', 0.1);
    if (t === null) return;
    const f = 190 + Math.random() * 330;
    for (let k = 0; k < 3; k++) this.tone('reed', f * (1.12 - k * 0.07), f * (0.92 - k * 0.07), t + k * 0.13, 0.17, 0.07 - k * 0.012, { attack: 0.03 });
  }
  bark(): void {
    const t = this.ready('bark', 0.15);
    if (t === null) return;
    for (const d of [0, 0.2]) { this.tone('saw', 420, 190, t + d, 0.09, 0.2); this.hiss('bandpass', 1300, 500, t + d, 0.07, 0.25); }
  }
  /** Something small and metal, landing. */
  tink(): void {
    const t = this.ready('tink', 0.2);
    if (t === null) return;
    [2637, 3136, 2637, 2093].forEach((f, i) => this.tone('triangle', f, f, t + i * 0.13, 0.22 - i * 0.03, 0.16 - i * 0.03));
  }
  quack(): void {
    const t = this.ready('quack', 0.2);
    if (t === null) return;
    this.tone('reed', 300, 210, t, 0.12, 0.24);
    this.tone('saw', 610, 400, t, 0.1, 0.06);
  }
  honk(): void {
    const t = this.ready('honk', 0.12);
    if (t === null) return;
    this.tone('reed', 330, 290, t, 0.13, 0.22);
    this.tone('saw', 335, 270, t, 0.13, 0.08);
  }
  lute(): void {
    if (this.ready('lute', 0.4) !== null) this.tune([69, 73, 76, 73], 0.09, 0.13, 'triangle', 2);
  }
  dong(): void {
    const t = this.ready('dong', 0.3);
    if (t === null) return;
    for (const [r, v, l] of [[1, 0.3, 1.6], [2.01, 0.16, 1.1], [2.76, 0.1, 0.7]]) this.tone('bell', 196 * r, 195 * r, t, l, v);
  }
  heart(gained: boolean): void {
    if (this.ready('heart', 0.1) === null) return;
    if (gained) this.tune([69, 73, 76, 81], 0.07, 0.2);
    else {
      this.duck(0.7);
      this.tune([64, 60, 57, 52], 0.1, 0.24, 'square', 1.2);
      this.tone('sine', 120, 40, this.ctx!.currentTime, 0.4, 0.6);
    }
  }
  shieldUp(): void {
    const t = this.ready('shieldUp', 0.1);
    if (t === null) return;
    [72, 79, 84].forEach((n, i) => this.tone('sine', hz(n), hz(n), t + i * 0.06, 0.4, 0.16, { attack: 0.04 }));
  }
  shieldBreak(): void {
    const t = this.ready('shieldBreak', 0.06);
    if (t === null) return;
    this.tone('bell', 1400, 480, t, 0.25, 0.26);
    this.hiss('highpass', 3500, 1700, t, 0.16, 0.2);
  }
  repair(): void {
    const t = this.ready('repair', 0.15);
    if (t === null) return;
    for (const i of [0, 1, 3]) this.clang(t + i * 0.085, 640, 0.06, 0.09);
  }
  blink(): void {
    const t = this.ready('blink', 0.08);
    if (t === null) return;
    this.tone('sine', 420, 1900, t, 0.09, 0.22);
    this.tone('sine', 1900, 700, t + 0.1, 0.12, 0.18);
  }
  arrow(): void {
    const t = this.ready('arrow', 0.05);
    if (t === null) return;
    this.tone('triangle', 520, 190, t, 0.05, 0.3);
    this.hiss('bandpass', 3800, 1900, t + 0.02, 0.14, 0.24);
  }
  cannon(): void {
    const t = this.ready('cannon', 0.1);
    if (t === null) return;
    this.hiss('lowpass', 2400, 90, t, 0.45, 0.8);
    this.tone('sine', 140, 34, t, 0.35, 0.8);
  }
  /** A cannonball is on its way: urgent, but not a siren. */
  warn(): void {
    if (this.ready('warn', 0.35) !== null) this.tune([77, 0, 77, 0, 80], 0.06, 0.2, 'reed', 1);
  }
  stomp(): void {
    const t = this.ready('stomp', 0.18);
    if (t === null) return;
    this.tone('sine', 88, 30, t, 0.34, 0.85);
    this.hiss('lowpass', 480, 90, t, 0.22, 0.55);
    this.clang(t + 0.05, 120, 0.22, 0.09);
  }
  gravity(kind: 'low' | 'normal' | 'high'): void {
    const t = this.ready('gravity', 0.2);
    if (t === null) return;
    const [a, b] = kind === 'low' ? [150, 620] : kind === 'high' ? [520, 62] : [260, 330];
    this.tone('sine', a, b, t, 0.7, 0.34, { attack: 0.08 });
    this.tone('triangle', a * 1.5, b * 1.5, t + 0.06, 0.65, 0.16, { attack: 0.08 });
  }
  boss(): void {
    if (this.ready('boss', 1) === null) return;
    this.duck(1.6);
    this.tune([40, 0, 40, 41, 0, 0, 35], 0.19, 0.3, 'square', 1.7);
    this.tune([52, 0, 52, 53, 0, 0, 47], 0.19, 0.24, 'reed', 1.7);
  }
  wave(): void {
    if (this.ready('wave', 0.5) === null) return;
    this.tune([50, 57, 0, 57, 62], 0.12, 0.24, 'reed', 1.5);
    this.tune([38, 45, 0, 45, 50], 0.12, 0.35, 'triangle', 1.5);
  }

  // --- rewards and menus --------------------------------------------------

  /** Pitch climbs with the chain. */
  coin(chain: number): void {
    const t = this.ready('coin', 0.05);
    if (t === null) return;
    const n = 76 + [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24][Math.min(10, Math.floor(chain / 2))];
    this.tone('reed', hz(n), hz(n), t, 0.05, 0.075);
    this.tone('reed', hz(n + 5), hz(n + 5), t + 0.045, 0.12, 0.075);
  }
  poof(): void {
    const t = this.ready('poof', 0.05);
    if (t !== null) this.hiss('bandpass', 1300, 400, t, 0.14, 0.25);
  }
  click(): void {
    const t = this.ready('click', 0.03);
    if (t !== null) this.tone('reed', 660, 880, t, 0.05, 0.14);
  }
  hover(): void {
    const t = this.ready('hover', 0.04);
    if (t !== null) this.tone('sine', 740, 780, t, 0.03, 0.09);
  }
  buy(): void {
    const t = this.ready('buy', 0.08);
    if (t === null) return;
    this.hiss('highpass', 5200, 4000, t, 0.05, 0.2);
    this.tune([83, 88], 0.07, 0.17, 'bell', 3);
  }
  reveal(rarity: number): void {
    if (this.ready('reveal', 0.08) === null) return;
    this.tune([[72, 76], [72, 76, 79, 84], [69, 73, 76, 81, 85, 88]][Math.min(2, Math.max(0, Math.floor(rarity)))], 0.06, 0.18, 'bell', 3);
  }
  evolve(): void {
    const t = this.ready('evolve', 0.3);
    if (t === null) return;
    this.duck(1.2);
    this.tone('triangle', 110, 880, t, 0.6, 0.35, { attack: 0.1 });
    [62, 66, 69, 74, 78, 81].forEach((n, i) => this.tone('reed', hz(n), hz(n), t + 0.5 + i * 0.05, 0.5, 0.13));
  }
  achievement(): void {
    if (this.ready('achievement', 0.5) === null) return;
    this.tune([74, 78, 81, 0, 78, 86], 0.085, 0.17, 'bell', 3);
  }
  crown(i: number): void {
    if (this.ready('crown', 0.03) !== null) this.tune([74 + i * 4, 81 + i * 4], 0.06, 0.2);
  }
  win(): void {
    if (this.ready('win', 1) === null) return;
    this.duck(1.8);
    this.tune([62, 66, 69, 74, 0, 69, 74, 78], 0.1, 0.2);
    this.tune([50, 0, 57, 0, 50, 0, 62, 0], 0.1, 0.3, 'triangle');
  }
  lose(): void {
    if (this.ready('lose', 1) === null) return;
    this.duck(2);
    this.tune([65, 64, 62, 61, 0, 57, 0, 50], 0.16, 0.18);
    this.tune([50, 0, 49, 0, 45, 0, 38, 0], 0.16, 0.3, 'triangle');
  }
}

export const audio = new Audio();
