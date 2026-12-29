/**
 * Scenes are written like stage plays and turned into steps here.
 *
 *   gloam (sulk): Is it raining?       somebody speaks, with an expression
 *   > Nobody answered.                 the narrator
 *   @walk fizz 120 40                  a stage direction; @&walk does not wait for it to finish
 *   - "I am fine."                     a choice, with what follows it indented by two spaces
 *     grudge: Of course, my lord.
 *   ? pip                              only if this has happened (or "? !pip", if it has not), indented in the same way
 */
export type Step =
  | { do: 'say'; who: string; mood: string; text: string }
  | { do: 'act'; verb: Verb; args: string[]; wait: boolean }
  | { do: 'ask'; options: { label: string; steps: Step[] }[] }
  | { do: 'if'; flag: string; not: boolean; steps: Step[] };

/** Every direction and how many words it needs at least. x runs from -440 to 440 around the middle of the stage, y from 0 (back) to 100 (front). */
export const VERBS = {
  at: 3, party: 1, walk: 3, face: 2, pose: 2, hop: 1, emote: 2, gone: 1, prop: 4, clear: 1,
  quake: 1, flash: 0, wait: 1, sfx: 1, song: 1, fade: 1, item: 1, feel: 1, pan: 1, rain: 1, title: 1, fly: 3, set: 1, keep: 1, rise: 1, shower: 3, flyby: 2, release: 1,
  // A good many people at once: crowd NAME KEY[,KEY] HOW-MANY X0 Y0 X1 Y1 [l|r] [ROWS]. After that the name does for all of them.
  crowd: 7, drift: 3, huddle: 5, scatter: 1,
  // near ZOOM [X Y MS] goes in close, and near 1 comes back out. words high|low moves the box that people talk in.
  near: 1, words: 1, glow: 5, noise: 1, hide: 1, unhide: 1,
  // drawers HOW-MANY MS pulls them open one after another, and lets out whoever is in them. throw PROP X0 Y0 X1 Y1 MS. topple PROP MS brings it down on its face.
  drawers: 2, throw: 6, topple: 2,
} as const;
export type Verb = keyof typeof VERBS;

export function parse(source: string): Step[] {
  const lines = source.split('\n').map((l) => l.replace(/\s+$/, '')).filter((l) => l.trim() && !l.trim().startsWith('#'));
  const base = Math.min(...lines.map((l) => l.length - l.trimStart().length), 99);
  let i = 0;
  const block = (indent: number): Step[] => {
    const out: Step[] = [];
    while (i < lines.length) {
      const raw = lines[i];
      const depth = raw.length - raw.trimStart().length;
      if (depth < indent) break;
      const line = raw.trim();
      i++;
      if (line.startsWith('- ')) {
        const options = [{ label: line.slice(2), steps: block(depth + 1) }];
        while (i < lines.length && lines[i].startsWith(`${' '.repeat(depth)}- `)) { const label = lines[i].trim().slice(2); i++; options.push({ label, steps: block(depth + 1) }); }
        out.push({ do: 'ask', options });
      } else if (line.startsWith('? ')) {
        const not = line[2] === '!';
        out.push({ do: 'if', flag: line.slice(not ? 3 : 2), not, steps: block(depth + 1) });
      } else if (line.startsWith('> ')) out.push({ do: 'say', who: 'none', mood: '', text: line.slice(2) });
      else if (line.startsWith('@')) {
        const wait = line[1] !== '&';
        const [verb, ...args] = line.slice(wait ? 1 : 2).split(/\s+/);
        if (!(verb in VERBS) || args.length < VERBS[verb as Verb]) throw new Error(`Bad stage direction: ${line}`);
        out.push({ do: 'act', verb: verb as Verb, args, wait });
      } else {
        const m = /^(\w+)(?: \((\w+)\))?: (.+)$/.exec(line);
        if (!m) throw new Error(`Nobody is saying: ${line}`);
        out.push({ do: 'say', who: m[1], mood: m[2] ?? '', text: m[3] });
      }
    }
    return out;
  };
  return block(base);
}

/** Everything in a scene, choices included, one after another. */
export const flatten = (steps: Step[]): Exclude<Step, { do: 'if' }>[] => steps.flatMap((s) => (s.do === 'ask' ? [s, ...s.options.flatMap((o) => flatten(o.steps))] : s.do === 'if' ? flatten(s.steps) : [s]));
