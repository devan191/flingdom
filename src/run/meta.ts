import { save } from '../store';
import type { EngineKind, MonsterKind } from '../sim/defs';
import type { Mods } from '../sim/relics';

/** Permanent improvements bought with deeds, one room of the old home at a time. */
export interface Upgrade { id: string; name: string; room: string; ranks: string[]; costs: number[] }
export const UPGRADES: Upgrade[] = [
  { id: 'sofa', name: 'THE GOOD SOFA', room: 'LIVING ROOM', costs: [6, 10, 16],
    ranks: ['Start runs with 120 gold from between the cushions', 'Start with 240 gold', 'Start with 400 gold'] },
  { id: 'hearth', name: 'WARM HEARTH', room: 'GREAT HALL', costs: [12, 24], ranks: ['+1 max heart', '+2 max hearts'] },
  { id: 'cellar', name: 'DREADFUL CELLAR', room: 'BASEMENT', costs: [6, 11, 17],
    ranks: ['Start battles with +10 dread', '+20 DREAD', '+35 DREAD'] },
  { id: 'statue', name: 'GRASPING STATUE', room: 'GARDEN', costs: [8, 14, 20],
    ranks: ['The Demon Hand is 15% stronger', '30% stronger', '50% stronger'] },
  { id: 'yard', name: 'DRILL YARD', room: 'COURTYARD', costs: [8, 13, 19, 26],
    ranks: ['Monsters deal +6% damage', '+12% damage', '+18% damage', '+25% damage'] },
  { id: 'workshop', name: 'SIEGE WORKSHOP', room: 'STABLES', costs: [14, 22],
    ranks: ['Unlocks the Skewer, a fast ballista', 'Unlocks the Belcher, a triple cannon'] },
  { id: 'kennel', name: 'MONSTER KENNEL', room: 'EAST WING', costs: [9, 13, 18],
    ranks: ['Zapp can join your runs', 'Nibbles can join your runs', 'Gulp can join your runs'] },
  { id: 'vault', name: 'CURSED VAULT', room: 'WEST WING', costs: [10, 18],
    ranks: ['8 new relics can appear', '7 more relics can appear'] },
  { id: 'gallery', name: 'TROPHY GALLERY', room: 'LONG HALL', costs: [28], ranks: ['Choose from 4 rewards instead of 3'] },
  { id: 'kitchen', name: 'BUBBLING KITCHEN', room: 'KITCHEN', costs: [12], ranks: ['Resting heals 1 more heart'] },
  { id: 'nursery', name: 'THE NURSERY', room: 'TOWER', costs: [20], ranks: ['One starting monster begins at level 2'] },
];

export const rank = (id: string): number => Math.max(0, Math.min(save.upgrades[id] ?? 0, UPGRADES.find((u) => u.id === id)!.costs.length));
export const nextCost = (id: string): number | null => UPGRADES.find((u) => u.id === id)!.costs[rank(id)] ?? null;
export function buyUpgrade(id: string): boolean {
  const cost = nextCost(id);
  if (cost === null || save.deeds < cost) return false;
  save.deeds -= cost;
  save.upgrades[id] = rank(id) + 1;
  return true;
}
export const homeProgress = (): number => {
  const total = UPGRADES.reduce((s, u) => s + u.costs.length, 0);
  return UPGRADES.reduce((s, u) => s + rank(u.id), 0) / total;
};

export const engineUnlocked = (e: EngineKind): boolean => e === 'catapult' || rank('workshop') >= (e === 'ballista' ? 1 : 2);

const LOCKED_MONSTERS: MonsterKind[] = ['zapp', 'mimic', 'gulp'];
export const lockedMonsters = (): MonsterKind[] => LOCKED_MONSTERS.slice(rank('kennel'));
const LOCKED_RELICS = [
  ['anvil', 'mirror', 'oven', 'rod', 'quarry', 'gravestone', 'battery', 'mitosis'],
  ['hydra', 'smuggler', 'meteor', 'titan', 'phoenix', 'boomerang', 'icepick'],
];
export const lockedRelics = (): string[] => LOCKED_RELICS.slice(rank('vault')).flat();

export function metaMods(m: Mods): void {
  m.dreadStart += [0, 10, 20, 35][rank('cellar')];
  m.handForce *= 1 + [0, 0.15, 0.3, 0.5][rank('statue')];
  m.power *= 1 + [0, 0.06, 0.12, 0.18, 0.25][rank('yard')];
}

/** Rent increases: each level keeps everything from the ones before it. */
export const ASCENSIONS: string[] = [
  'The usual terms.',
  'Heroes have more health.',
  'You start with 1 less heart.',
  'Shops charge 20% more.',
  'Elite fortresses are much tougher.',
  'Resting heals 1 less heart.',
  'Bosses are much tougher.',
  'You earn 20% less gold.',
  'Flaps calls in sick. You start with 4 monsters.',
];
export const MAX_ASCENSION = ASCENSIONS.length - 1;
