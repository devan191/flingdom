import { describe, expect, it } from 'vitest';
import { drawFont } from '../src/art/font';
import { measure, wrap } from '../src/run/wrap';
import { FOE_KINDS } from '../src/sim/defs';
import { COMMON, CRIES, ENCORE, EXCHANGES, FLEE, linesFor, LORD, PITCH, SECOND, VOICES, type Mood } from '../src/story/barks';
import { nameOf } from '../src/story/names';
import { flatten, parse, type Step } from '../src/story/parse';
import { COUNTED, FIZZ, HALL, LOOKS, PARTY_TALK, ROADS } from '../src/story/folk';
import { SNOW_TALK } from '../src/story/folk2';
import { COAST_TALK } from '../src/story/folk3';
import { CROWN_TALK } from '../src/story/folk4';
import { ENDING, HOME_REST, HOME_TALK, HOUSE } from '../src/story/homeward';
import { ARRIVE_VIGIL, FLAPS, TOWN, VIGIL } from '../src/story/vigil';
import { ARRIVE_TARRY, GLOOP, SHORE, TARRY } from '../src/story/tarry';
import { ARRIVE_HUSH, HUSH, MURMUR, SNOW } from '../src/story/hush';
import { foundBy, PARTY, CAST, MEMORIES, SCENES, type Speaker } from '../src/story/script';
import { ARRIVE, ROW, SEE } from '../src/story/row';
import { HAND_MADE, makePlace } from '../src/world/places';
import { EMOTES } from '../src/art/emotes';
import { SCENERY } from '../src/art/world';
import { SONG_NAMES } from '../src/audio/song';
import { feelings, pendingScene, ruinScene } from '../src/story/when';
import { goOn, newRun, openRegion, type RunState } from '../src/run/state';
import { pages } from '../src/story/pages';
import { catalogue } from '../src/scenes/textures';

const known = new Set(drawFont().chars.map((c) => String.fromCharCode(c.code)));
export const readable = (s: string) => [...s].filter((ch) => ch !== '\n' && !known.has(ch));
const MOODS = Object.keys(COMMON) as Mood[];

describe('chatter', () => {
  const all = [...FOE_KINDS.flatMap((k) => MOODS.flatMap((m) => linesFor(k, m))), ...EXCHANGES.flatMap((e) => e.lines), ...LORD.kill.flat(), ...LORD.miss.flat(), ...LORD.crash.flat(), ...Object.values(LORD.boss).flat(), ...Object.values(CRIES).flat(), ...FLEE, ...Object.values(ENCORE).flat(), ...Object.values(SECOND)];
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
  /** Crowds that this scene has called for, and what they are made of. */
  const crowds = new Map<string, string[]>([['out', ['ghost']]]);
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
      if (s.verb === 'crowd') { crowds.set(who, what.split(',')); for (const k of what.split(',')) expect(art.has(`${k}-idle`), `${name}: ${k}`).toBe(true); expect(Number(s.args[2])).toBeGreaterThan(0); }
      const many = crowds.get(who?.split('~')[0]);
      if (['drift', 'huddle', 'scatter'].includes(s.verb)) expect(many, `${name}: @${s.verb} ${who}`).toBeTruthy();
      if (['at', 'walk', 'fly'].includes(s.verb)) expect(who === 'them' || who in CAST || (!!many && who.includes('~')), `${name}: @${s.verb} ${who}`).toBe(true);
      if (['face', 'pose', 'hop', 'emote', 'gone'].includes(s.verb)) expect(who === 'them' || who in CAST || !!many, `${name}: @${s.verb} ${who}`).toBe(true);
      if (['throw', 'topple', 'hide', 'unhide'].includes(s.verb)) expect(who in SCENERY, who).toBe(true);
      if (s.verb === 'emote') expect(EMOTES as readonly string[], name).toContain(what);
      if (s.verb === 'pose' && what !== '-') for (const k of many ?? [CAST[who as Speaker].key]) expect(what === 'chatter' || art.has(`${k}-${what}`), `${name}: ${k}-${what}`).toBe(true);
      if (s.verb === 'item' && who !== 'none') expect(art.has(`keep-${who}`), who).toBe(true);
      if (s.verb === 'prop') expect(who === 'eng' || who in SCENERY, who).toBe(true);
      if (s.verb === 'song' && who !== '-') expect(SONG_NAMES as string[]).toContain(who);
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
    for (const f of ROADS.flatMap((q) => q.folk)) { expect(readable(f.name)).toEqual([]); expect(art.has(`${f.key}-talk`), f.key).toBe(true); check(f.name, parse(f.text), [f.key]); expect(f.again, f.name).toBeTruthy(); check(f.name, parse(f.again!), [f.key]); }
    const kinds = FOE_KINDS as readonly string[] as string[];
    [COUNTED, ...ROADS.flatMap((q) => [...q.guards, ...q.elites, ...q.rematch, ...q.freed, ...q.wake, ...q.peddler, ...q.campsite, ...q.treasure]), ...Object.values(FIZZ), ...Object.values(MURMUR), ...Object.values(GLOOP), ...Object.values(FLAPS), ...Object.values(HALL)].forEach((t) => check(t.slice(0, 40), parse(t), kinds));
    for (const t of [...Object.values(HOUSE), ...Object.values(HOME_TALK), ...Object.values(HOME_REST)]) check(t.slice(0, 40), parse(t), ['golem', 'imp', 'ghost', 'slime']);
    for (const t of [...Object.values(PARTY_TALK), ...Object.values(SNOW_TALK), ...Object.values(COAST_TALK), ...Object.values(CROWN_TALK)].flatMap((l) => l ?? [])) check(t.slice(0, 40), parse(t), []);
    for (const [k, list] of Object.entries(LOOKS)) { expect(k in SCENERY, k).toBe(true); for (const t of list) check(k, parse(t), []); }
  });

  const VILLAGES = [
    { people: ROW, see: SEE, first: ARRIVE, flags: ['hob', 'scarf', 'asked', 'told', 'kept', 'pip', 'with-fizz', 'ivy'] },
    { people: HUSH, see: SNOW, first: ARRIVE_HUSH, flags: ['with-murmur'] },
    { people: TARRY, see: SHORE, first: ARRIVE_TARRY, flags: ['with-gloop', 'orange'] },
    { people: VIGIL, see: TOWN, first: ARRIVE_VIGIL, flags: ['with-flaps', 'likeness', 'wa'] },
  ];
  it.each([0, 1, 2, 3])('everybody in the villages makes sense, whatever you know and whatever you did (%i)', (land) => {
    const { people, first, flags } = VILLAGES[land];
    for (const v of Object.values(people)) {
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
    const see = Object.entries(VILLAGES[land].see) as [string, string][];
    check('arrive', parse(first), []);
    for (const [k, t] of see) check(k, parse(t), []);
    // Everything that was written can be found, and nothing is said by two different things.
    const looks = HAND_MADE[land].flatMap((id) => { const p = makePlace(id, { region: 0, seed: 1, by: 'e', ways: ['e'], kind: 'start' }); return [...p.looks.map((l) => l.text), ...p.props.flatMap((q) => q.look ?? [])]; });
    for (const [k, t] of see) if (k !== 'castle') expect(looks.filter((l) => l === t).length, k).toBe(1);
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
    next(story(4, 'map'), 'keep-0');
    next(story(4, 'map'), null);
    next(story(5, 'map'), 'eve-0');
    next(story(6, 'node'), 'before-0');
    expect(feelings(seen)).toBe(0);
    next(story(6, 'won'), 'after-0');
    expect(feelings(seen)).toBe(1);
    next(story(6, 'won'), null);
  });
  it('tells the second land in order, and picks up where the first one stopped', () => {
    const r = story(6, 'won');
    const seen = ['home', 'prologue', 'gate', 'region-0', 'eve-0', 'before-0', 'after-0'];
    expect(pendingScene(r, seen)).toBeNull();
    goOn(r);
    expect([r.region, r.phase, r.path.length]).toEqual([1, 'map', 0]);
    const next = (n: number, phase: RunState['phase'], id: string | null) => { r.path = [0, 2, 4, 6, 7, 8].slice(0, n); r.phase = phase; expect(pendingScene(r, seen)).toBe(id); if (id) seen.push(id); };
    next(0, 'map', 'region-1');
    next(0, 'map', null);
    next(1, 'map', null);
    for (const n of [2, 3]) { const id = ruinScene(r, seen)!; expect(id).toBe(`ruin-${n}`); seen.push(id); }
    expect(ruinScene(r, seen)).toBeNull();
    next(4, 'map', 'keep-1');
    next(5, 'map', 'eve-1');
    next(6, 'node', 'before-1');
    next(6, 'won', 'after-1');
    expect(feelings(seen)).toBe(2);
    goOn(r);
    expect([r.region, r.phase, r.path.length]).toEqual([2, 'map', 0]);
  });
  it('tells the third land in order', () => {
    const r = newRun({ mode: 'story', seed: 3 });
    openRegion(r, 2);
    const seen = ids.filter((id) => SCENES[id].region < 2 || ['home', 'prologue', 'gate'].includes(id));
    const next = (n: number, phase: RunState['phase'], id: string | null) => { r.path = [0, 2, 4, 6, 7, 8].slice(0, n); r.phase = phase; expect(pendingScene(r, seen)).toBe(id); if (id) seen.push(id); };
    next(0, 'map', 'region-2');
    next(1, 'map', null);
    for (const n of [4, 5]) { const id = ruinScene(r, seen)!; expect(id).toBe(`ruin-${n}`); seen.push(id); }
    expect(ruinScene(r, seen)).toBeNull();
    next(4, 'map', 'keep-2');
    next(5, 'map', 'eve-2');
    next(6, 'node', 'before-2');
    next(6, 'won', 'after-2');
    expect(feelings(seen)).toBe(3);
  });
  it('tells the last land in order, and then the whole of the way home, without a break', () => {
    const r = newRun({ mode: 'story', seed: 3 });
    openRegion(r, 3);
    const seen = ids.filter((id) => SCENES[id].region < 3 && !id.startsWith('post') || ['home', 'prologue', 'gate'].includes(id));
    const next = (n: number, phase: RunState['phase'], id: string | null) => { r.path = [0, 2, 4, 6, 7, 8].slice(0, n); r.phase = phase; expect(pendingScene(r, seen)).toBe(id); if (id) seen.push(id); };
    next(0, 'map', 'region-3');
    next(1, 'map', null);
    for (const n of [6, 7]) { const id = ruinScene(r, seen)!; expect(id).toBe(`ruin-${n}`); seen.push(id); }
    expect(ruinScene(r, seen)).toBeNull();
    next(4, 'map', 'keep-3');
    next(5, 'map', 'eve-3');
    next(6, 'node', 'before-3');
    next(6, 'won', 'after-3');
    for (const id of ENDING) next(6, 'won', id);
    expect(feelings(seen)).toBe(5);
    next(6, 'won', null);
    // Nothing that was written has been left out.
    expect(ids.filter((id) => !seen.includes(id) && !id.startsWith('fire') && id !== 'legend')).toEqual([]);
  });
  it('puts nobody into an old memory who was not there', () => {
    for (const { id } of MEMORIES) {
      if (id === 'legend') continue;
      const there: string[] = foundBy(id);
      for (const s of flatten(SCENES[id].steps)) if (s.do === 'say' && (PARTY as readonly string[]).includes(s.who)) expect(there, `${id}: ${s.who}`).toContain(s.who);
    }
    expect([foundBy('gate'), foundBy('before-0'), foundBy('region-1'), foundBy('after-1'), foundBy('region-2'), foundBy('after-2'), foundBy('region-3'), foundBy('ruin-6'), foundBy('post-0')].map((l) => l.length)).toEqual([1, 2, 2, 3, 3, 4, 4, 5, 5]);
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
    // Everybody else is found in a land of their own, after the rest have got there.
    for (const id of ids) expect([...said(SCENES[id].steps)].filter((w) => (PARTY as readonly string[]).includes(w) && !(foundBy(id) as string[]).includes(w)), id).toEqual([]);
    for (const [land, late] of [[1, 'gloop|flaps'], [2, 'flaps']] as const) for (const x of [...ROADS[land].folk.map((f) => f.text + f.again), ...ROADS[land].guards, ...ROADS[land].elites, ...ROADS[land].freed, ...ROADS[land].wake]) expect(x, x.slice(0, 50)).not.toMatch(new RegExp(`\\b(${late})( \\(|:)`));
    for (const x of [...ROADS[0].folk.map((f) => f.text + f.again), ...ROADS[0].guards, ...ROADS[0].elites, ...ROADS[0].freed, ...ROADS[0].wake, ...PARTY_TALK.grudge!]) expect(x, x.slice(0, 50)).not.toMatch(/\b(fizz|murmur|gloop|flaps)( \(|:)/);
  });
  it('has left the old story behind', () => {
    const everything = JSON.stringify([SCENES, ROADS, COUNTED, FIZZ, MURMUR, PARTY_TALK, SNOW_TALK, COAST_TALK, CROWN_TALK, GLOOP, FLAPS, SNOW, SHORE, TOWN, HOUSE, HOME_TALK, HOME_REST, ARRIVE_HUSH, ARRIVE_TARRY, ARRIVE_VIGIL, ...[...Object.values(HUSH), ...Object.values(TARRY), ...Object.values(VIGIL)].map((v) => [v.rest, ...v.says({ now: () => true }), ...v.says({ now: () => false })]), LOOKS, VOICES, COMMON, EXCHANGES, CRIES, LORD, SEE, ARRIVE]);
    expect(everything.match(/\b(evict\w*|landlord\w*|lease|catapult|lunchbox|clause nine|rent)\b/gi)).toBeNull();
  });
});
