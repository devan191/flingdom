import { save, type Save } from '../store';
import type { EngineKind, MonsterKind } from '../sim/defs';
import type { Mods } from '../sim/relics';

/** Permanent improvements bought with coins, one room of the old home at a time. */
export interface Upgrade { id: string; name: string; room: string; ranks: string[]; costs: number[]; /** Only there in Free Play. */ free?: true; /** What it says there, where it does something else. */ freeRanks?: string[] }
/** A purse, and what it has paid for. The story has one and Free Play has another. */
export type Home = Pick<Save, 'coins' | 'upgrades' | 'engine'>;
/** In the story there is only the one purse: what he is carrying is what he has got. Between journeys it is in a drawer. */
const castle: Home = {
  get coins() { return save.run?.mode === 'story' ? save.run.gold : save.coins; },
  set coins(n) { if (save.run?.mode === 'story') save.run.gold = n; else save.coins = n; },
  get upgrades() { return save.upgrades; }, set upgrades(u) { save.upgrades = u; },
  get engine() { return save.engine; }, set engine(e) { save.engine = e; },
};
export const homeOf = (mode: string): Home => (mode === 'story' ? castle : save.free);
export const UPGRADES: Upgrade[] = [
  { id: 'sofa', name: 'THE GOOD SOFA', room: 'LIVING ROOM', costs: [120, 200, 320],
    ranks: ['Down the back of it: 15 more coins after every battle', '30 more coins after every battle', '50 more coins after every battle'],
    freeRanks: ['Start with 120 coins from between the cushions', 'Start with 240 coins', 'Start with 400 coins'] },
  { id: 'hearth', name: 'WARM HEARTH', room: 'GREAT HALL', costs: [240, 480], ranks: ['+1 max heart', '+2 max hearts'] },
  { id: 'cellar', name: 'DREADFUL CELLAR', room: 'BASEMENT', costs: [120, 220, 340],
    ranks: ['Start battles with +10 dread', '+20 DREAD', '+35 DREAD'] },
  { id: 'statue', name: 'GRASPING STATUE', room: 'GARDEN', costs: [160, 280, 400],
    ranks: ['The Demon Hand is 15% stronger', '30% stronger', '50% stronger'] },
  { id: 'yard', name: 'DRILL YARD', room: 'COURTYARD', costs: [160, 260, 380, 520],
    ranks: ['Monsters deal +6% damage', '+12% damage', '+18% damage', '+25% damage'] },
  { id: 'workshop', name: 'THE WORKSHOP', room: 'STABLES', costs: [280, 440],
    ranks: ['Unlocks the Skewer, a fast ballista', 'Unlocks the Belcher, a triple cannon'] },
  { id: 'kennel', name: 'MONSTER KENNEL', room: 'EAST WING', costs: [180, 260, 360], free: true,
    ranks: ['Zapp can turn up', 'Nibbles can turn up', 'Gulp can turn up'] },
  { id: 'vault', name: 'CURSED VAULT', room: 'WEST WING', costs: [200, 360],
    ranks: ['8 new relics can appear', '7 more relics can appear'] },
  { id: 'gallery', name: 'TROPHY GALLERY', room: 'LONG HALL', costs: [560], ranks: ['The cart always has something extra'], freeRanks: ['Choose from 4 rewards instead of 3'] },
  { id: 'kitchen', name: 'BUBBLING KITCHEN', room: 'KITCHEN', costs: [240], free: true, ranks: ['Resting heals 1 more heart'] },
  { id: 'nursery', name: 'THE NURSERY', room: 'TOWER', costs: [400], ranks: ['Friends grow after one battle fewer'], freeRanks: ['One of your monsters begins at level 2'] },
];
export const roomsOf = (home: Home): Upgrade[] => (home === castle ? UPGRADES.filter((u) => !u.free) : UPGRADES);
export const ranksOf = (u: Upgrade, home: Home): string[] => (home === castle ? u.ranks : u.freeRanks ?? u.ranks);

export const rank = (id: string, home: Home): number => Math.max(0, Math.min(home.upgrades[id] ?? 0, UPGRADES.find((u) => u.id === id)!.costs.length));
export const nextCost = (id: string, home: Home): number | null => UPGRADES.find((u) => u.id === id)!.costs[rank(id, home)] ?? null;
export function buyUpgrade(id: string, home: Home): boolean {
  const cost = nextCost(id, home);
  if (cost === null || home.coins < cost) return false;
  home.coins -= cost;
  home.upgrades[id] = rank(id, home) + 1;
  return true;
}
export const homeProgress = (home: Home): number => {
  const rooms = roomsOf(home);
  return rooms.reduce((s, u) => s + rank(u.id, home), 0) / rooms.reduce((s, u) => s + u.costs.length, 0);
};

export const engineUnlocked = (e: EngineKind, home: Home): boolean => e === 'catapult' || rank('workshop', home) >= (e === 'ballista' ? 1 : 2);

const LOCKED_MONSTERS: MonsterKind[] = ['zapp', 'mimic', 'gulp'];
export const lockedMonsters = (home: Home): MonsterKind[] => LOCKED_MONSTERS.slice(rank('kennel', home));
const LOCKED_RELICS = [
  ['anvil', 'mirror', 'oven', 'rod', 'quarry', 'gravestone', 'battery', 'mitosis'],
  ['hydra', 'smuggler', 'meteor', 'titan', 'phoenix', 'boomerang', 'icepick'],
];
export const lockedRelics = (home: Home): string[] => LOCKED_RELICS.slice(rank('vault', home)).flat();

export const metaMods = (home: Home) => (m: Mods): void => {
  m.dreadStart += [0, 10, 20, 35][rank('cellar', home)];
  m.handForce *= 1 + [0, 0.15, 0.3, 0.5][rank('statue', home)];
  m.power *= 1 + [0, 0.06, 0.12, 0.18, 0.25][rank('yard', home)];
};

/** Harder journeys: each level keeps everything from the ones before it. */
export const ASCENSIONS: string[] = [
  'As it is.',
  'Heroes have more health.',
  'You start with 1 less heart.',
  'Shops charge 20% more.',
  'Elite fortresses are much tougher.',
  'Resting heals 1 less heart.',
  'Bosses are much tougher.',
  'You earn 20% fewer coins.',
  'Flaps calls in sick. You start with 4 monsters.',
];
export const MAX_ASCENSION = ASCENSIONS.length - 1;
