import { save } from '../store';
import type { EngineKind, MonsterKind } from '../sim/defs';
import type { Mods } from '../sim/relics';

/** Permanent improvements bought with deeds, one room of the old home at a time. */
export interface Upgrade { id: string; name: string; room: string; ranks: string[]; costs: number[] }
export const UPGRADES: Upgrade[] = [
  { id: 'sofa', name: 'THE GOOD SOFA', room: 'LIVING ROOM', costs: [6, 10, 16],
    ranks: ['START RUNS WITH 120 GOLD FROM BETWEEN THE CUSHIONS', 'START WITH 240 GOLD', 'START WITH 400 GOLD'] },
  { id: 'hearth', name: 'WARM HEARTH', room: 'GREAT HALL', costs: [12, 24], ranks: ['+1 MAX HEART', '+2 MAX HEARTS'] },
  { id: 'cellar', name: 'DREADFUL CELLAR', room: 'BASEMENT', costs: [6, 11, 17],
    ranks: ['START BATTLES WITH +10 DREAD', '+20 DREAD', '+35 DREAD'] },
  { id: 'statue', name: 'GRASPING STATUE', room: 'GARDEN', costs: [8, 14, 20],
    ranks: ['THE DEMON HAND IS 15% STRONGER', '30% STRONGER', '50% STRONGER'] },
  { id: 'yard', name: 'DRILL YARD', room: 'COURTYARD', costs: [8, 13, 19, 26],
    ranks: ['MONSTERS DEAL +6% DAMAGE', '+12% DAMAGE', '+18% DAMAGE', '+25% DAMAGE'] },
  { id: 'workshop', name: 'SIEGE WORKSHOP', room: 'STABLES', costs: [14, 22],
    ranks: ['UNLOCKS THE SKEWER, A FAST BALLISTA', 'UNLOCKS THE BELCHER, A TRIPLE CANNON'] },
  { id: 'kennel', name: 'MONSTER KENNEL', room: 'EAST WING', costs: [9, 13, 18],
    ranks: ['ZAPP CAN JOIN YOUR RUNS', 'NIBBLES CAN JOIN YOUR RUNS', 'GULP CAN JOIN YOUR RUNS'] },
  { id: 'vault', name: 'CURSED VAULT', room: 'WEST WING', costs: [10, 18],
    ranks: ['8 NEW RELICS CAN APPEAR', '7 MORE RELICS CAN APPEAR'] },
  { id: 'gallery', name: 'TROPHY GALLERY', room: 'LONG HALL', costs: [28], ranks: ['CHOOSE FROM 4 REWARDS INSTEAD OF 3'] },
  { id: 'kitchen', name: 'BUBBLING KITCHEN', room: 'KITCHEN', costs: [12], ranks: ['RESTING HEALS 1 MORE HEART'] },
  { id: 'nursery', name: 'THE NURSERY', room: 'TOWER', costs: [20], ranks: ['ONE STARTING MONSTER BEGINS AT LEVEL 2'] },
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
  'THE USUAL TERMS.',
  'HEROES HAVE MORE HEALTH.',
  'YOU START WITH 1 LESS HEART.',
  'SHOPS CHARGE 20% MORE.',
  'ELITE FORTRESSES ARE MUCH TOUGHER.',
  'RESTING HEALS 1 LESS HEART.',
  'BOSSES ARE MUCH TOUGHER.',
  'YOU EARN 20% LESS GOLD.',
  'FLAPS CALLS IN SICK. YOU START WITH 4 MONSTERS.',
];
export const MAX_ASCENSION = ASCENSIONS.length - 1;
