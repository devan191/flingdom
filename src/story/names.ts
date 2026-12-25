import type { FoeKind } from '../sim/defs';
import { makeRng } from '../sim/rng';

const FIRST = ['PERCIVAL', 'BARNABY', 'PRUDENCE', 'EDMUND', 'WINIFRED', 'OSBERT', 'MARGERY', 'CLIVE', 'AGNES', 'RUPERT', 'BEATRIX', 'NIGEL', 'HESTER', 'GODFREY', 'MABEL', 'CUTHBERT', 'DORIS', 'ALARIC', 'ENID', 'HUMPHREY', 'ROWENA', 'BASIL', 'MILDRED', 'TOBIAS', 'EDITH', 'GERALD', 'IVY', 'CEDRIC', 'MAUD', 'WILF', 'PEARL', 'NORBERT'];
const LAST = ['DAMP', 'THISTLEWICK', 'OF LOWER BOGGING', 'CRUMB', 'THE PUNCTUAL', 'MARROW', 'PEBBLETON', 'THE ADEQUATE', 'DRIZZLE', 'OF THE CAR PARK', 'BUTTERWORTH', 'THE MILD', 'GRAVELY', 'PICKLES', 'THE SECOND CHOICE', 'NETTLES', 'OF NO FIXED ABODE', 'BRISKET', 'THE UNINSURED', 'WOBBLE', 'TURNIPSEED', 'THE ALLERGIC', 'FENWICK', 'OF ACCOUNTS'];
const GEESE = ['GERTRUDE', 'MISTER BEAKS', 'THE COLONEL', 'BISCUIT', 'VENGEANCE', 'LADY HONKSWORTH', 'KEVIN', 'DOOM'];
const OWN: Partial<Record<FoeKind, string>> = { reginald: 'REGINALD', archmage: 'APPRAISER', captain: 'ESCROW', king: 'ALDOUS' };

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
