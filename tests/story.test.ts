import { describe, expect, it } from 'vitest';
import { drawFont } from '../src/art/font';
import { measure, wrap } from '../src/run/wrap';
import { FOE_KINDS } from '../src/sim/defs';
import { COMMON, EXCHANGES, linesFor, LORD, PITCH, VOICES, type Mood } from '../src/story/barks';
import { nameOf } from '../src/story/names';
import { BANTER, CAST, MEMORIES, SCENES, type SceneId, type StoryScene } from '../src/story/script';
import { feelings, pendingScene } from '../src/story/when';
import { newRun, type RunState } from '../src/run/state';
import { catalogue } from '../src/scenes/textures';

const known = new Set(drawFont().chars.map((c) => String.fromCharCode(c.code)));
export const readable = (s: string) => [...s].filter((ch) => ch !== '\n' && !known.has(ch));
const MOODS = Object.keys(COMMON) as Mood[];

describe('chatter', () => {
  const all = [...FOE_KINDS.flatMap((k) => MOODS.flatMap((m) => linesFor(k, m))), ...EXCHANGES.flatMap((e) => e.lines), ...LORD.kill, ...LORD.miss, ...LORD.crash, ...Object.values(LORD.boss)];
  it('uses only letters the font has', () => {
    expect(all.filter((l) => readable(l.replace(/[{}]/g, '')).length)).toEqual([]);
  });
  it('fits in a bubble', () => {
    for (const l of all) {
      const lines = wrap(l.replace(/ \/ /g, '\n'), 236, 2).split('\n');
      expect(lines.length, l).toBeLessThanOrEqual(5);
      for (const x of lines) expect(measure(x) * 2, x).toBeLessThanOrEqual(240);
    }
  });
  it('gives every hero plenty to say, and always something for a miss', () => {
    for (const k of FOE_KINDS) {
      expect(VOICES[k].idle?.length, k).toBeGreaterThanOrEqual(5);
      expect(VOICES[k].miss?.length, k).toBeGreaterThanOrEqual(3);
      expect(PITCH[k], k).toBeGreaterThan(60);
    }
  });
  it('names heroes the same way every time, and differently from each other', () => {
    expect(nameOf(5, 3, 'knight')).toEqual(nameOf(5, 3, 'knight'));
    const names = Array.from({ length: 40 }, (_, i) => nameOf(9, i, 'squire').full);
    expect(new Set(names).size).toBeGreaterThan(30);
  });
});

describe('story', () => {
  const art = new Set(Object.keys(catalogue()));
  const scenes = Object.entries(SCENES) as [SceneId, StoryScene][];
  it.each(scenes)('%s is short, readable and has all its pictures', (_id, s) => {
    expect(s.lines.length).toBeGreaterThanOrEqual(3);
    expect(s.lines.length).toBeLessThanOrEqual(13);
    for (const { who, say, pose, item } of s.lines) {
      expect(readable(say), say).toEqual([]);
      expect(wrap(say, 832, 3).split('\n').length, say).toBeLessThanOrEqual(3);
      const c = CAST[who];
      for (const p of c.key ? [c.rest, c.talk, pose ?? c.rest] : []) expect(art.has(p ? `${c.key}-${p}` : c.key), `${c.key}-${p}`).toBe(true);
      if (item) expect(art.has(`keep-${item}`)).toBe(true);
    }
  });
  it('keeps every scene in the codex, once', () => {
    expect(MEMORIES.map((m) => m.id).sort()).toEqual(scenes.map(([id]) => id).sort());
    for (const m of MEMORIES) { expect(art.has(m.icon), m.icon).toBe(true); expect(readable(m.name)).toEqual([]); }
  });
  it('banter fits beside the team', () => {
    for (const b of BANTER) {
      expect(readable(b.say), b.say).toEqual([]);
      expect(wrap(b.say, 262, 2).split('\n').length, b.say).toBeLessThanOrEqual(3);
    }
  });

  const at = (region: number, phase: RunState['phase'], kind: 'battle' | 'boss' | null): RunState => {
    const r = newRun({ seed: 3 });
    r.region = region;
    r.phase = phase;
    if (kind) { r.path = [r.map.find((n) => n.kind === kind)!.id]; }
    return r;
  };
  it('tells the hunt in order over one long run', () => {
    const seen: string[] = ['prologue'];
    for (let g = 0; g < 4; g++) {
      for (const [phase, kind] of [['map', null], ['node', 'battle'], ['node', 'boss'], [g === 3 ? 'won' : 'reward', 'boss']] as const) {
        const id = pendingScene(at(g, phase, kind), seen);
        if (id) seen.push(id);
      }
      expect(feelings(seen)).toBe(g + 1);
    }
    expect(seen).toEqual(['prologue', ...[0, 1, 2, 3].flatMap((g) => [`region-${g}`, `before-${g}`, `after-${g}`])]);
    // Later wins and losses move on, and then there is peace.
    expect(pendingScene(at(3, 'won', 'boss'), seen)).toBe('win-2');
    expect(pendingScene(at(1, 'lost', 'battle'), seen)).toBe('late-1');
    expect(pendingScene(at(3, 'won', 'boss'), scenes.map(([id]) => id))).toBeNull();
  });
  it('says nothing new about a landlord already dealt with, and stays out of the daily', () => {
    expect(pendingScene(at(0, 'map', null), ['after-0'])).toBeNull();
    expect(pendingScene(at(0, 'node', 'boss'), ['after-0'])).toBeNull();
    const d = newRun({ mode: 'daily', date: '2026-01-01' });
    expect(pendingScene(d, [])).toBeNull();
  });
  it('losing tells the fireside stories one at a time', () => {
    const seen: string[] = [];
    for (let i = 1; i <= 8; i++) { const id = pendingScene(at(0, 'lost', 'battle'), seen)!; expect(id).toBe(`fire-${i}`); seen.push(id); }
    expect(pendingScene(at(0, 'lost', 'battle'), seen)).toBeNull();
  });
});
