import { describe, expect, it } from 'vitest';
import { drawFont } from '../src/art/font';
import { measure, wrap } from '../src/run/wrap';
import { FOE_KINDS } from '../src/sim/defs';
import { COMMON, CRIES, EXCHANGES, linesFor, LORD, PITCH, VOICES, type Mood } from '../src/story/barks';
import { nameOf } from '../src/story/names';
import { flatten, parse, type Step } from '../src/story/parse';
import { CAMPSITE, ELITES, EVICTED, FOLK, GUARDS, HALL, LOOKS, PARTY_TALK, PEDDLER, REMATCH, STRANGER, TREASURE } from '../src/story/folk';
import { CAST, MEMORIES, SCENES, type Speaker } from '../src/story/script';
import { ARRIVE, ROW, SEE } from '../src/story/row';
import { HAND_MADE, makePlace } from '../src/world/places';
import { EMOTES } from '../src/art/emotes';
import { SCENERY } from '../src/art/world';
import { SONG_NAMES } from '../src/audio/song';
import { feelings, pendingScene, ruinScene } from '../src/story/when';
import { newRun, type RunState } from '../src/run/state';
import { pages } from '../src/story/pages';
import { catalogue } from '../src/scenes/textures';

const known = new Set(drawFont().chars.map((c) => String.fromCharCode(c.code)));
export const readable = (s: string) => [...s].filter((ch) => ch !== '\n' && !known.has(ch));
const MOODS = Object.keys(COMMON) as Mood[];

describe('chatter', () => {
  const all = [...FOE_KINDS.flatMap((k) => MOODS.flatMap((m) => linesFor(k, m))), ...EXCHANGES.flatMap((e) => e.lines), ...LORD.kill.flat(), ...LORD.miss.flat(), ...LORD.crash.flat(), ...Object.values(LORD.boss).flat(), ...Object.values(CRIES).flat()];
  it('uses only letters the font has', () => {
    expect(all.filter((l) => readable(l.replace(/[{}]/g, '')).length)).toEqual([]);
  });
  it('fits in the strip of sky above the battle', () => {
    for (const l of all) expect(wrap(l.replace(/ \/ /g, '\n'), 540, 2).split('\n').length, l).toBeLessThanOrEqual(2);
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

const art = new Set(Object.keys(catalogue()));
const ids = Object.keys(SCENES);
/** Checks a script the way the stage would play it. them: who the "them" of a roadside chat may be. */
function check(name: string, steps: Step[], them: string[]): void {
  const pose = (key: string, p: string) => expect(art.has(p ? `${key}-${p}` : key) || art.has(key), `${name}: ${key}-${p}`).toBe(true);
  for (const s of flatten(steps)) {
    if (s.do === 'say') {
      expect(readable(s.text), `${name}: ${s.text}`).toEqual([]);
      if (s.who === 'them') { for (const k of them) if (s.mood) pose(k, s.mood); } else {
        expect(s.who in CAST, `${name}: ${s.who}`).toBe(true);
        if (s.mood) pose(CAST[s.who as Speaker].key, s.mood);
      }
      const boxes = pages(s.text, s.who !== 'none');
      expect(boxes.length, `${name}: ${s.text}`).toBeLessThanOrEqual(3);
      for (const b of boxes) for (const l of b.split('\n')) expect(measure(l) * 3, l).toBeLessThanOrEqual(840);
    } else if (s.do === 'ask') {
      expect(s.options.length).toBeGreaterThanOrEqual(2);
      for (const o of s.options) { expect(readable(o.label)).toEqual([]); expect(o.steps.length, o.label).toBeGreaterThan(0); }
    } else {
      const [who, what] = s.args;
      if (['at', 'walk', 'face', 'pose', 'hop', 'emote', 'gone', 'fly'].includes(s.verb)) expect(who === 'them' || who in CAST, `${name}: @${s.verb} ${who}`).toBe(true);
      if (s.verb === 'emote') expect(EMOTES as readonly string[], name).toContain(what);
      if (s.verb === 'pose' && what !== '-') pose(CAST[who as Speaker].key, what);
      if (s.verb === 'item' && who !== 'none') expect(art.has(`keep-${who}`), who).toBe(true);
      if (s.verb === 'prop') expect(who === 'eng' || who in SCENERY, who).toBe(true);
      if (s.verb === 'song') expect(SONG_NAMES as string[]).toContain(who);
    }
  }
}

describe('story', () => {
  it.each(ids)('%s can be staged, is readable and has all its pictures', (id) => {
    const s = SCENES[id];
    expect(s.steps.filter((x) => x.do === 'say').length).toBeGreaterThanOrEqual(3);
    if (s.song) expect(SONG_NAMES as string[]).toContain(s.song);
    check(id, s.steps, []);
  });
  it('keeps every scene in the codex, once', () => {
    expect(MEMORIES.map((m) => m.id).sort()).toEqual([...ids].sort());
    for (const m of MEMORIES) { expect(art.has(m.icon), m.icon).toBe(true); expect(readable(m.name)).toEqual([]); }
  });
  it('everybody on the road has something sensible to say', () => {
    for (const f of FOLK.flat()) { expect(readable(f.name)).toEqual([]); expect(art.has(`${f.key}-talk`), f.key).toBe(true); check(f.name, parse(f.text), [f.key]); expect(f.again, f.name).toBeTruthy(); check(f.name, parse(f.again!), [f.key]); }
    const kinds = FOE_KINDS as readonly string[] as string[];
    [...GUARDS.flat(), ...ELITES, ...REMATCH, ...Object.values(EVICTED).flat(), ...PEDDLER, ...CAMPSITE, ...TREASURE, ...STRANGER, ...Object.values(HALL)].forEach((t) => check(t.slice(0, 40), parse(t), kinds));
    for (const list of Object.values(PARTY_TALK)) for (let n = 0; n <= 4; n++) expect(list.some((t) => t.needs <= n && n <= t.until)).toBe(true);
    for (const t of Object.values(PARTY_TALK).flat()) check(t.text.slice(0, 40), parse(t.text), []);
    for (const [k, list] of Object.entries(LOOKS)) { expect(k in SCENERY, k).toBe(true); for (const t of list) check(k, parse(t), []); }
  });

  it('everybody in Lantern Row makes sense, whatever you know and whatever you did', () => {
    const flags = ['hob', 'scarf', 'asked', 'told', 'kept', 'pip', 'crisp', 'ivy'];
    for (const v of Object.values(ROW)) {
      expect(readable(v.name)).toEqual([]);
      expect(art.has(`${v.key}-talk`) || art.has(v.key), v.key).toBe(true);
      check(v.name, parse(v.rest), [v.key]);
      const met = new Set<string>();
      for (let n = 0; n < 2 ** flags.length; n++) for (const ever of [false, true]) {
        const has = (f: string) => !!(n & (1 << flags.indexOf(f)));
        const says = v.says({ now: (f) => !ever && has(f), ever: (f) => ever && has(f) });
        expect(says.length, v.name).toBeGreaterThan(0);
        expect(new Set(says).size).toBe(says.length);
        for (const t of says) if (!met.has(t)) { met.add(t); check(v.name, parse(t), [v.key]); }
      }
    }
    check('arrive', parse(ARRIVE), []);
    for (const [k, t] of Object.entries(SEE)) check(k, parse(t), []);
    // Everything that was written can be found, and nothing is said by two different things.
    const looks = HAND_MADE.flatMap((id) => { const p = makePlace(id, { region: 0, seed: 1, by: 'e', ways: ['e'], kind: 'start' }); return [...p.looks.map((l) => l.text), ...p.props.flatMap((q) => q.look ?? [])]; });
    for (const [k, t] of Object.entries(SEE)) if (k !== 'castle') expect(looks.filter((l) => l === t).length, k).toBe(1);
    for (const t of looks) if (t !== LOOKS.hay![0]) expect(looks.filter((l) => l === t).length, t).toBe(1);
    for (const t of looks) check(t.slice(0, 40), parse(t), []);
  });

  const at = (region: number, phase: RunState['phase'], kind: 'battle' | 'boss' | null): RunState => {
    const r = newRun({ seed: 3 });
    r.region = region;
    r.phase = phase;
    if (kind) { r.path = [r.map.find((n) => n.kind === kind)!.id]; }
    return r;
  };
  it('tells the hunt in order over one long run', () => {
    const seen: string[] = ['home', 'prologue', 'gate'];
    for (let g = 0; g < 4; g++) {
      for (const [phase, kind] of [['map', null], ['node', 'battle'], ['node', 'boss'], [g === 3 ? 'won' : 'reward', 'boss']] as const) {
        const id = pendingScene(at(g, phase, kind), seen);
        if (id) seen.push(id);
      }
      expect(feelings(seen)).toBe(g + 1);
    }
    expect(seen).toEqual(['home', 'prologue', 'gate', ...[0, 1, 2, 3].flatMap((g) => [`region-${g}`, `before-${g}`, `after-${g}`])]);
    // Later wins and losses move on, and then there is peace.
    expect(pendingScene(at(3, 'won', 'boss'), seen)).toBe('win-2');
    expect(pendingScene(at(1, 'lost', 'battle'), seen)).toBe('late-1');
    expect(pendingScene(at(3, 'won', 'boss'), ids)).toBeNull();
  });
  it('says nothing new about a landlord already dealt with, and stays out of the daily', () => {
    expect(pendingScene(at(0, 'map', null), ['after-0'])).toBeNull();
    expect(pendingScene(at(0, 'node', 'boss'), ['after-0'])).toBeNull();
    const d = newRun({ mode: 'daily', date: '2026-01-01' });
    expect(pendingScene(d, [])).toBeNull();
  });
  it('leaves two things to find in the ruins of every country', () => {
    const seen: string[] = [];
    for (let g = 0; g < 4; g++) {
      for (const n of [0, 1]) { const id = ruinScene(at(g, 'map', 'battle'), seen)!; expect(id).toBe(`ruin-${g * 2 + n}`); seen.push(id); }
      expect(ruinScene(at(g, 'map', 'battle'), seen)).toBeNull();
      expect(ruinScene(at(g, 'node', 'battle'), [])).toBeNull();
    }
  });
  it('losing tells the fireside stories one at a time', () => {
    const seen: string[] = [];
    for (let i = 1; i <= 8; i++) { const id = pendingScene(at(0, 'lost', 'battle'), seen)!; expect(id).toBe(`fire-${i}`); seen.push(id); }
    expect(pendingScene(at(0, 'lost', 'battle'), seen)).toBeNull();
  });
});
