import type { FoeKind } from '../sim/defs';
import { makeRng } from '../sim/rng';

const FIRST = ['Percival', 'Barnaby', 'Prudence', 'Edmund', 'Winifred', 'Osbert', 'Margery', 'Clive', 'Agnes', 'Rupert', 'Beatrix', 'Nigel', 'Hester', 'Godfrey', 'Mabel', 'Cuthbert', 'Doris', 'Alaric', 'Enid', 'Humphrey', 'Rowena', 'Basil', 'Mildred', 'Tobias', 'Edith', 'Gerald', 'Ivy', 'Cedric', 'Maud', 'Wilf', 'Pearl', 'Norbert'];
const LAST = ['Damp', 'Thistlewick', 'of Lower Bogging', 'Crumb', 'the Punctual', 'Marrow', 'Pebbleton', 'the Adequate', 'Drizzle', 'of the Car Park', 'Butterworth', 'the Mild', 'Gravely', 'Pickles', 'the Second Choice', 'Nettles', 'of no Fixed Abode', 'Brisket', 'the Uninsured', 'Wobble', 'Turnipseed', 'the Allergic', 'Fenwick', 'of Accounts'];
const GEESE = ['Gertrude', 'Mister Beaks', 'the Colonel', 'Biscuit', 'Vengeance', 'Lady Honksworth', 'Kevin', 'Doom'];
const OWN: Partial<Record<FoeKind, string>> = { reginald: 'Reginald', archmage: 'the Appraiser', captain: 'Escrow', king: 'Aldous' };

export interface Name { first: string; full: string }
/** The same hero in the same battle always has the same name. */
export function nameOf(seed: number, id: number, kind: FoeKind): Name {
  const own = OWN[kind];
  if (own) return { first: own, full: own };
  const r = makeRng((seed ^ Math.imul(id + 1, 0x9e3779b1)) >>> 0);
  r();
  const pick = (list: string[]) => list[Math.floor(r() * list.length)];
  if (kind === 'goose') { const g = pick(GEESE); return { first: g, full: g }; }
  const first = pick(FIRST);
  return { first, full: `${first} ${pick(LAST)}` };
}
