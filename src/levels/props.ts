import type { Material } from '../sim/defs';

export type RoomSet = 'store' | 'office' | 'library' | 'kitchen' | 'bedroom' | 'armoury' | 'royal' | 'garden' | 'farm' | 'crypt' | 'bath' | 'lab' | 'coast' | 'ice';
export interface Prop { mat: Material; w: number; h: number; sets: RoomSet[]; outside?: boolean }
const prop = (mat: Material, w: number, h: number, sets: string, outside = false): Prop => ({ mat, w, h, sets: sets.split(' ') as RoomSet[], outside });

/** Furniture. Every one is a real block: it burns, breaks, falls on people and can be flung. */
export const PROPS = {
  crate: prop('wood', 22, 22, 'store coast', true),
  barrel: prop('wood', 18, 22, 'store kitchen coast', true),
  sack: prop('hay', 20, 18, 'store farm kitchen'),
  bookshelf: prop('wood', 34, 34, 'library office'),
  desk: prop('wood', 36, 20, 'office library'),
  cabinet: prop('iron', 18, 32, 'office'),
  papers: prop('paper', 18, 22, 'office library'),
  safe: prop('iron', 26, 26, 'office royal'),
  bed: prop('wood', 40, 20, 'bedroom'),
  wardrobe: prop('wood', 26, 34, 'bedroom royal'),
  clock: prop('wood', 16, 34, 'bedroom office library'),
  armour: prop('iron', 18, 34, 'armoury royal'),
  rack: prop('wood', 32, 28, 'armoury'),
  anvil: prop('iron', 26, 18, 'armoury coast'),
  stove: prop('iron', 28, 30, 'kitchen'),
  cauldron: prop('copper', 26, 22, 'kitchen lab'),
  table: prop('wood', 38, 22, 'kitchen royal'),
  wheel: prop('cheese', 24, 16, 'kitchen farm'),
  gateau: prop('cake', 26, 26, 'kitchen royal'),
  vase: prop('clay', 16, 22, 'royal garden bath crypt'),
  statue: prop('marble', 20, 34, 'royal garden bath'),
  bust: prop('marble', 16, 24, 'royal library'),
  throne: prop('gold', 24, 34, 'royal'),
  piano: prop('wood', 38, 28, 'royal'),
  harp: prop('bronze', 22, 32, 'royal'),
  globe: prop('bronze', 20, 26, 'library office'),
  telescope: prop('bronze', 28, 26, 'library lab'),
  plant: prop('clay', 20, 30, 'garden office bath'),
  gnome: prop('clay', 14, 22, 'garden farm', true),
  gourd: prop('pumpkin', 22, 17, 'farm garden', true),
  haybale: prop('hay', 30, 20, 'farm', true),
  coffin: prop('wood', 18, 34, 'crypt'),
  urn: prop('clay', 14, 20, 'crypt'),
  tomb: prop('stone', 24, 26, 'crypt', true),
  tub: prop('marble', 40, 20, 'bath'),
  loo: prop('clay', 18, 22, 'bath'),
  outhouse: prop('wood', 24, 34, 'farm coast', true),
  snowman: prop('ice', 20, 32, 'ice', true),
  swan: prop('ice', 26, 28, 'ice royal'),
  mortar: prop('iron', 30, 20, 'coast armoury', true),
  crabpot: prop('bamboo', 24, 18, 'coast', true),
  fishbowl: prop('glass', 18, 18, 'coast bedroom'),
  potion: prop('crystal', 14, 20, 'lab'),
  alembic: prop('glass', 22, 24, 'lab'),
  oil: prop('oil', 16, 20, 'coast lab', true),
  chill: prop('chill', 16, 20, 'ice lab'),
  coal: prop('coal', 24, 14, 'coast kitchen'),
  // These hang from ropes and are placed by hand.
  chandelier: prop('gold', 34, 16, ''),
  bell: prop('bronze', 22, 22, ''),
  cage: prop('iron', 20, 26, ''),
  lantern: prop('glass', 12, 16, ''),
} satisfies Record<string, Prop>;
export type Look = keyof typeof PROPS;
export const LOOKS = Object.keys(PROPS) as Look[];
