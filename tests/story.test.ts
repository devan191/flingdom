import { describe, expect, it } from 'vitest';
import { drawFont } from '../src/art/font';
import { measure, wrap } from '../src/run/wrap';
import { FOE_KINDS } from '../src/sim/defs';
import { COMMON, CRIES, EXCHANGES, linesFor, LORD, PITCH, VOICES, type Mood } from '../src/story/barks';
import { nameOf } from '../src/story/names';
import { flatten, parse, type Step } from '../src/story/parse';
import { CAMPSITE, ELITES, FIZZ, FOLK, FREED, GUARDS, HALL, LOOKS, PARTY_TALK, PEDDLER, REMATCH, TREASURE, WAKE } from '../src/story/folk';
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
    for (const f of FOLK) { expect(readable(f.name)).toEqual([]); expect(art.has(`${f.key}-talk`), f.key).toBe(true); check(f.name, parse(f.text), [f.key]); expect(f.again, f.name).toBeTruthy(); check(f.name, parse(f.again!), [f.key]); }
    const kinds = FOE_KINDS as readonly string[] as string[];
    [...GUARDS, ...ELITES, ...REMATCH, ...FREED, ...WAKE, ...PEDDLER, ...CAMPSITE, ...TREASURE, ...Object.values(FIZZ), ...Object.values(HALL)].forEach((t) => check(t.slice(0, 40), parse(t), kinds));
    for (const t of Object.values(PARTY_TALK).flatMap((l) => l ?? [])) check(t.slice(0, 40), parse(t), []);
    for (const [k, list] of Object.entries(LOOKS)) { expect(k in SCENERY, k).toBe(true); for (const t of list) check(k, parse(t), []); }
  });

  it('everybody in Lantern Row makes sense, whatever you know and whatever you did', () => {
    const flags = ['hob', 'scarf', 'asked', 'told', 'kept', 'pip', 'with-fizz', 'ivy'];
    for (const v of Object.values(ROW)) {
      expect(readable(v.name)).toEqual([]);
      expect(art.has(`${v.key}-talk`) || art.has(v.key), v.key).toBe(true);
      check(v.name, parse(v.rest), [v.key]);
      const met = new Set<string>();
      for (let n = 0; n < 2 ** flags.length; n++) {
        const has = (f: string) => !!(n & (1 << flags.indexOf(f)));
        const says = v.says({ now: has });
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

  const story = (n: number, phase: RunState['phase']): RunState => {
    const r = newRun({ mode: 'story', seed: 3 });
    r.path = [0, 3, 5, 7, 8, 9].slice(0, n);
    r.phase = phase;
    return r;
  };
  it('tells the first land in order', () => {
    const seen = ['home', 'prologue', 'gate'];
    const next = (r: RunState, id: string | null) => { expect(pendingScene(r, seen)).toBe(id); if (id) seen.push(id); };
    next(story(0, 'map'), 'region-0');
    next(story(0, 'map'), null);
    next(story(1, 'node'), null);
    next(story(1, 'map'), null);
    next(story(5, 'map'), 'eve-0');
    next(story(6, 'node'), 'before-0');
    expect(feelings(seen)).toBe(0);
    next(story(6, 'won'), 'after-0');
    expect(feelings(seen)).toBe(1);
    next(story(6, 'won'), null);
  });
  it('leaves two things to find in the ruins', () => {
    const seen: string[] = [];
    for (const n of [0, 1]) { const id = ruinScene(story(1, 'map'), seen)!; expect(id).toBe(`ruin-${n}`); seen.push(id); }
    expect(ruinScene(story(1, 'map'), seen)).toBeNull();
    expect(ruinScene(story(1, 'node'), [])).toBeNull();
    expect(ruinScene(story(2, 'map'), [])).toBeNull();
  });
  it('has something to say by the fire after a bad day, once each', () => {
    const r = story(0, 'map');
    r.fell = true;
    const seen: string[] = ['region-0'];
    for (let i = 1; i <= 3; i++) { const id = pendingScene(r, seen)!; expect(id).toBe(`fire-${i}`); seen.push(id); }
    expect(pendingScene(r, seen)).toBeNull();
  });
  it('stays out of the daily', () => {
    const d = newRun({ mode: 'daily', date: '2026-01-01' });
    expect(pendingScene(d, [])).toBeNull();
  });
  it('never lets anybody speak who has not turned up yet', () => {
    // Before Fizz is found there is only Grudge, and the other three are still out there somewhere.
    const said = (steps: Step[]) => new Set(flatten(steps).flatMap((s) => (s.do === 'say' ? [s.who] : [])));
    const alone = ['home', 'prologue', 'gate', 'region-0', 'fire-1', 'fire-2', 'fire-3'];
    for (const id of alone) expect([...said(SCENES[id].steps)].filter((w) => ['fizz', 'murmur', 'gloop', 'flaps'].includes(w)), id).toEqual([]);
    for (const id of ids) expect([...said(SCENES[id].steps)].filter((w) => ['murmur', 'gloop', 'flaps'].includes(w)), id).toEqual([]);
    for (const x of [...FOLK.map((f) => f.text + f.again), ...GUARDS, ...ELITES, ...FREED, ...WAKE, ...PARTY_TALK.grudge!]) expect(x, x.slice(0, 50)).not.toMatch(/\b(fizz|murmur|gloop|flaps)( \(|:)/);
  });
  it('has left the old story behind', () => {
    const everything = JSON.stringify([SCENES, FOLK, GUARDS, ELITES, REMATCH, FREED, WAKE, PEDDLER, TREASURE, FIZZ, PARTY_TALK, LOOKS, VOICES, COMMON, EXCHANGES, CRIES, LORD, SEE, ARRIVE]);
    expect(everything.match(/\b(evict\w*|landlord\w*|lease|catapult|lunchbox|clause nine|rent)\b/gi)).toBeNull();
  });
});
