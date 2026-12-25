/** Hands out people and lines so that nobody turns up twice, and nothing already heard is said again while something new is left. */
import { hash, type RunState } from '../run/state';
import { save } from '../store';

/** A short name for a piece of writing. */
export function idOf(text: string): string {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return (h >>> 0).toString(36);
}
export const heard = (text: string): boolean => save.heard.includes(idOf(text));
export function hear(r: RunState | null, text: string): void {
  const id = idOf(text);
  if (r) r.dealt[`met/${id}`] = '1';
  if (!save.heard.includes(id)) save.heard.push(id);
  if (save.heard.length > 600) save.heard.splice(0, 100);
}
/** Whether this has been said to you since you last set out. */
export const metOn = (r: RunState, text: string): boolean => `met/${idOf(text)}` in r.dealt;

/** The card for one spot. The same spot always gives the same card; null when the pack is empty and repeats are not wanted. */
export function deal<T>(r: RunState, pack: string, spot: string, list: readonly T[], text: (t: T) => string, repeats = true): T | null {
  const at = `${pack}@${r.loop}/${r.region}/${spot}`;
  const ids = list.map((t) => idOf(text(t)));
  const had = ids.indexOf(r.dealt[at] ?? '');
  if (had >= 0) return list[had];
  const used = Object.entries(r.dealt).filter(([k]) => k.startsWith(`${pack}@`)).map(([, v]) => v);
  let free = ids.map((_, i) => i).filter((i) => !used.includes(ids[i]));
  if (!free.length) {
    if (!repeats || !list.length) return null;
    // Whatever was said longest ago.
    free = [ids.indexOf([...ids].sort((a, b) => used.lastIndexOf(a) - used.lastIndexOf(b))[0])];
  }
  const fresh = free.filter((i) => !save.heard.includes(ids[i]));
  const from = fresh.length ? fresh : free;
  const i = from[hash(r.seed, at) % from.length];
  r.dealt[at] = ids[i];
  return list[i];
}
