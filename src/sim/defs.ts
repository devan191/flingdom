/** Shared vocabulary and base balance numbers for the whole game. */

// --- masonry --------------------------------------------------------------

export type Material =
  | 'wood' | 'stone' | 'glass' | 'roof' | 'keg'
  | 'ice' // slippery, brittle
  | 'iron' // heavy, very tough, conducts lightning, can be yanked with the hand
  | 'gold' // treasure: soft, worth a fortune
  | 'balloon' // floats upwards, pops easily
  | 'ward' // crystal that protects a boss while it stands
  | 'chassis' // indestructible machinery under moving fortresses
  | 'brick' | 'marble' | 'bamboo' | 'bone' | 'clay' | 'copper' | 'bronze'
  | 'obsidian' // very tough, bursts into shards
  | 'thatch' | 'hay' | 'cloth' | 'paper' // light and very flammable
  | 'crystal' // lets lightning out when it breaks
  | 'jelly' // everything bounces off it
  | 'pumpkin' | 'cheese' | 'cake' // somebody's lunch
  | 'coal' // burns hot
  | 'oil' // spills fire
  | 'chill'; // spills frost

export interface MaterialDef {
  density: number; friction: number; restitution: number;
  /** Hit points per metre of block "size" (square root of its area). */
  toughness: number;
  /** Gold per metre of size. */
  value: number;
  /** Long pieces snap in half before they shatter. */
  splits: boolean;
  /** 0 = fireproof, 1 = tinder. */
  burns: number;
  /** Which monsters are good at breaking it. */
  feel: 'hard' | 'soft' | 'glass';
  /** What happens when it breaks. */
  boom?: 'blast' | 'fire' | 'frost' | 'zap' | 'shards';
  /** Lightning loves it. */
  conducts?: boolean;
}
export const MATERIALS: Record<Material, MaterialDef> = {
  wood: { density: 1.0, friction: 0.7, restitution: 0.04, toughness: 13, value: 5, splits: true, burns: 1, feel: 'soft' },
  stone: { density: 1.7, friction: 0.8, restitution: 0.02, toughness: 34, value: 8, splits: true, burns: 0, feel: 'hard' },
  glass: { density: 0.9, friction: 0.5, restitution: 0.04, toughness: 4, value: 7, splits: false, burns: 0, feel: 'glass' },
  roof: { density: 0.7, friction: 0.8, restitution: 0.04, toughness: 11, value: 7, splits: false, burns: 0.5, feel: 'soft' },
  keg: { density: 1.0, friction: 0.7, restitution: 0.05, toughness: 7, value: 20, splits: false, burns: 1, feel: 'soft', boom: 'blast' },
  ice: { density: 0.95, friction: 0.25, restitution: 0.03, toughness: 15, value: 7, splits: true, burns: 0, feel: 'hard' },
  iron: { density: 2.6, friction: 0.7, restitution: 0.02, toughness: 90, value: 14, splits: false, burns: 0, feel: 'hard', conducts: true },
  gold: { density: 1.8, friction: 0.6, restitution: 0.05, toughness: 9, value: 60, splits: false, burns: 0, feel: 'soft' },
  balloon: { density: 0.12, friction: 0.4, restitution: 0.4, toughness: 2, value: 12, splits: false, burns: 0.6, feel: 'glass' },
  ward: { density: 1.2, friction: 0.8, restitution: 0.02, toughness: 26, value: 40, splits: false, burns: 0, feel: 'hard', conducts: true },
  chassis: { density: 6, friction: 1, restitution: 0, toughness: 1e9, value: 0, splits: false, burns: 0, feel: 'hard' },
  brick: { density: 1.5, friction: 0.85, restitution: 0.02, toughness: 23, value: 7, splits: true, burns: 0, feel: 'hard' },
  marble: { density: 1.9, friction: 0.65, restitution: 0.02, toughness: 42, value: 16, splits: true, burns: 0, feel: 'hard' },
  bamboo: { density: 0.55, friction: 0.7, restitution: 0.12, toughness: 10, value: 6, splits: true, burns: 0.9, feel: 'soft' },
  bone: { density: 1.0, friction: 0.7, restitution: 0.04, toughness: 17, value: 9, splits: true, burns: 0, feel: 'hard' },
  clay: { density: 1.1, friction: 0.7, restitution: 0.02, toughness: 5, value: 9, splits: false, burns: 0, feel: 'glass' },
  copper: { density: 2.1, friction: 0.7, restitution: 0.03, toughness: 46, value: 14, splits: false, burns: 0, feel: 'hard', conducts: true },
  bronze: { density: 2.2, friction: 0.7, restitution: 0.05, toughness: 34, value: 32, splits: false, burns: 0, feel: 'hard', conducts: true },
  obsidian: { density: 2.2, friction: 0.7, restitution: 0.01, toughness: 58, value: 16, splits: false, burns: 0, feel: 'hard', boom: 'shards' },
  thatch: { density: 0.45, friction: 0.9, restitution: 0.02, toughness: 7, value: 5, splits: false, burns: 1.5, feel: 'soft' },
  hay: { density: 0.4, friction: 0.95, restitution: 0.02, toughness: 12, value: 4, splits: false, burns: 1.6, feel: 'soft' },
  cloth: { density: 0.35, friction: 0.8, restitution: 0.02, toughness: 4, value: 6, splits: false, burns: 1.3, feel: 'soft' },
  paper: { density: 0.5, friction: 0.8, restitution: 0.01, toughness: 4, value: 7, splits: false, burns: 1.8, feel: 'soft' },
  crystal: { density: 1.3, friction: 0.6, restitution: 0.04, toughness: 15, value: 26, splits: false, burns: 0, feel: 'glass', boom: 'zap', conducts: true },
  jelly: { density: 0.9, friction: 0.8, restitution: 0.75, toughness: 26, value: 10, splits: false, burns: 0, feel: 'soft' },
  pumpkin: { density: 0.8, friction: 0.8, restitution: 0.05, toughness: 7, value: 9, splits: false, burns: 0.3, feel: 'soft' },
  cheese: { density: 0.8, friction: 0.9, restitution: 0.1, toughness: 10, value: 14, splits: false, burns: 0.4, feel: 'soft' },
  cake: { density: 0.6, friction: 0.9, restitution: 0.02, toughness: 6, value: 13, splits: true, burns: 0.3, feel: 'soft' },
  coal: { density: 1.2, friction: 0.9, restitution: 0.02, toughness: 10, value: 5, splits: false, burns: 1.6, feel: 'soft' },
  oil: { density: 1.0, friction: 0.7, restitution: 0.05, toughness: 7, value: 18, splits: false, burns: 1, feel: 'soft', boom: 'fire' },
  chill: { density: 1.0, friction: 0.6, restitution: 0.05, toughness: 7, value: 18, splits: false, burns: 0, feel: 'glass', boom: 'frost' },
};

// --- monsters -------------------------------------------------------------

export type MonsterKind =
  | 'slime' | 'imp' | 'ghost' | 'golem' | 'bat' | 'cinder' | 'frost' | 'zapp' | 'gulp' | 'mole' | 'bones' | 'mimic';
export type Level = 1 | 2 | 3;
export type Rarity = 'common' | 'uncommon' | 'rare';

export interface MonsterDef {
  name: string;
  /** Name after evolving at level 3. */
  evolved: string;
  ability: string; // verb on the prompt: "CLICK TO ___"
  hint: string;
  evolvedHint: string;
  rarity: Rarity;
  radius: number; // pixels
  density: number; friction: number; restitution: number;
  /** Multiplier against stone-like, wood-like, glass-like and heroes. */
  power: { hard: number; soft: number; glass: number; foe: number };
}
const mon = (name: string, evolved: string, ability: string, hint: string, evolvedHint: string, rarity: Rarity,
  radius: number, density: number, restitution: number, power: [number, number, number, number]): MonsterDef => ({
  name, evolved, ability, hint, evolvedHint, rarity, radius, density, friction: 0.55, restitution,
  power: { hard: power[0], soft: power[1], glass: power[2], foe: power[3] },
});
export const MONSTERS: Record<MonsterKind, MonsterDef> = {
  slime: mon('GLOOP', 'GLOOPOCALYPSE', 'SPLIT', 'SPLITS INTO 3 IN MID-AIR', 'SPLITS INTO 7 IN MID-AIR', 'common', 11, 3.6, 0.45, [0.8, 1.4, 2, 1.2]),
  imp: mon('FIZZ', 'KABOOMBA', 'EXPLODE', 'EXPLODES ON COMMAND', 'HUGE BLAST THAT SCATTERS 4 BOMBLETS', 'common', 10, 3.6, 0.15, [0.7, 1, 2, 1]),
  ghost: mon('MURMUR', 'BANSHEE', 'PHASE', 'SLIPS THROUGH A WALL, THEN HAUNTS WHOEVER IS INSIDE', 'PHASES THROUGH 3 WALLS AND SCREAMS AFTER EACH', 'common', 11, 3.4, 0.2, [0.6, 1.2, 2, 2.4]),
  golem: mon('GRUDGE', 'OLD GRUDGE', 'SLAM', 'DROPS STRAIGHT DOWN LIKE AN ANVIL', 'SLAM SENDS A QUAKE THROUGH THE GROUND', 'common', 13, 6.5, 0.02, [2, 1.6, 2, 1.5]),
  bat: mon('FLAPS', 'DUSKWING', 'SWOOP', 'SWOOPS TOWARDS YOUR POINTER', 'SWOOPS 3 TIMES, FASTER EACH TIME', 'common', 9, 3.4, 0.3, [0.9, 1.5, 2, 1.8]),
  cinder: mon('CINDER', 'INFERNO', 'IGNITE', 'BURSTS INTO FLAMES THAT SPREAD THROUGH TIMBER', 'RAINS FIRE ALL THE WAY DOWN', 'uncommon', 10, 3.4, 0.2, [0.7, 1.3, 2, 1.3]),
  frost: mon('BRR', 'PERMAFROST', 'FREEZE', 'FREEZES THE AREA: FROZEN THINGS SHATTER EASILY', 'FREEZES A HUGE AREA SOLID', 'uncommon', 11, 3.6, 0.1, [1, 1, 2, 1]),
  zapp: mon('ZAPP', 'THUNDERJELL', 'ZAP', 'LIGHTNING JUMPS BETWEEN 4 TARGETS. LOVES IRON', 'LIGHTNING JUMPS BETWEEN 9 TARGETS', 'uncommon', 10, 3.2, 0.3, [0.8, 1, 2, 1.4]),
  gulp: mon('GULP', 'EVENT HORIZON', 'INHALE', 'OPENS A HUNGRY VOID THAT DRAGS EVERYTHING IN', 'A BIGGER VOID THAT EXPLODES WHEN FULL', 'rare', 11, 3.4, 0.1, [0.8, 1, 2, 1]),
  mole: mon('DIGBY', 'TREMORJAW', 'DIG', 'TUNNELS UNDERGROUND AND ERUPTS UNDER THE FOUNDATIONS', 'ERUPTS 3 TIMES ALONG THE TUNNEL', 'uncommon', 11, 4.2, 0.05, [1.2, 1.4, 2, 1.4]),
  bones: mon('RATTLES', 'OSSUARY', 'SCATTER', 'BURSTS INTO 8 PIERCING BONES', 'BURSTS INTO 16 PIERCING BONES', 'uncommon', 10, 3.2, 0.25, [0.9, 1.5, 2.4, 1.6]),
  mimic: mon('NIBBLES', 'GLUTTON', 'CHOMP', 'SWALLOWS BLOCKS WHOLE AND PAYS DOUBLE GOLD', 'SWALLOWS EVERYTHING NEARBY FOR TRIPLE GOLD', 'rare', 12, 4, 0.1, [1, 1.4, 2, 1.6]),
};
export const MONSTER_KINDS = Object.keys(MONSTERS) as MonsterKind[];
/** Damage and ability strength per level. */
export const LEVEL_POWER: Record<Level, number> = { 1: 1, 2: 1.45, 3: 2.1 };

export interface Unit { kind: MonsterKind; level: Level }

// --- engines --------------------------------------------------------------

export type EngineKind = 'catapult' | 'ballista' | 'cannon';
export interface EngineDef { name: string; hint: string; speed: number; power: number; hard: number; copies: number }
export const ENGINES: Record<EngineKind, EngineDef> = {
  catapult: { name: 'OLD BESSIE', hint: 'A TRUSTY CATAPULT. GOOD AT EVERYTHING.', speed: 1, power: 1, hard: 1, copies: 0 },
  ballista: { name: 'THE SKEWER', hint: 'FAST, FLAT SHOTS THAT PUNCH THROUGH WALLS.', speed: 1.3, power: 0.95, hard: 1.35, copies: 0 },
  cannon: { name: 'THE BELCHER', hint: 'EVERY SHOT BRINGS TWO SMALLER COPIES.', speed: 0.92, power: 0.8, hard: 0.9, copies: 2 },
};

// --- heroes ---------------------------------------------------------------

export type FoeKind =
  | 'squire' | 'knight' | 'archer' | 'priest' | 'engineer' | 'mage' | 'bombardier' | 'bailiff'
  | 'goose' | 'cook' | 'jester' | 'bard' | 'alchemist' | 'taxman' | 'paladin'
  | 'reginald' | 'archmage' | 'captain' | 'king';
export interface FoeDef { name: string; hint: string; hp: number; w: number; h: number; value: number; boss?: boolean; cost: number }
const foe = (name: string, hint: string, hp: number, w: number, h: number, value: number, cost: number, boss = false): FoeDef => ({ name, hint, hp, w, h, value, cost, boss });
export const FOES: Record<FoeKind, FoeDef> = {
  squire: foe('SQUIRE', 'NEW ON THE JOB.', 16, 17, 26, 10, 1),
  knight: foe('KNIGHT', 'HEAVY ARMOUR. HIT HIM HARD.', 48, 20, 28, 20, 2),
  archer: foe('ARCHER', 'SHOOTS MONSTERS OUT OF THE SKY.', 16, 17, 27, 18, 2),
  priest: foe('PRIEST', 'SHIELDS NEARBY HEROES AFTER EVERY THROW.', 20, 18, 28, 22, 3),
  engineer: foe('ENGINEER', 'REPAIRS THE FORTRESS AFTER EVERY THROW.', 20, 18, 26, 20, 2),
  mage: foe('MAGE', 'BLINKS AWAY FROM DANGER.', 18, 17, 30, 24, 3),
  bombardier: foe('BOMBARDIER', 'FIRES BACK! CATCH THE BALL AND RETURN IT.', 26, 20, 26, 28, 4),
  bailiff: foe('BAILIFF', 'CARRIES THE PAPERWORK. WORTH PLENTY.', 40, 20, 31, 60, 3),
  goose: foe('GUARD GOOSE', 'NOBODY HIRED IT. NOBODY DARES FIRE IT.', 9, 17, 18, 15, 1),
  cook: foe('COOK', 'FEEDS NEARBY HEROES BACK TO HEALTH.', 24, 21, 27, 20, 2),
  jester: foe('JESTER', 'CARTWHEELS OUT OF THE WAY ONCE PER THROW.', 18, 17, 27, 26, 3),
  bard: foe('BARD', 'WHILE THE SONG LASTS, HEROES TAKE LESS HARM.', 18, 18, 27, 24, 3),
  alchemist: foe('ALCHEMIST', 'FULL OF POTIONS. HANDLE ROUGHLY.', 18, 18, 28, 24, 2),
  taxman: foe('TAX MAN', 'TAKES GOLD EVERY TURN. EVICT HIM TO GET DOUBLE BACK.', 26, 18, 29, 20, 2),
  paladin: foe('PALADIN', 'DIRECT HITS BOUNCE OFF. TRY DROPPING A ROOF.', 60, 22, 30, 36, 4),
  reginald: foe('SIR REGINALD', 'HIS FORTRESS WALKS TOWARDS YOU.', 320, 40, 58, 250, 0, true),
  archmage: foe('THE APPRAISER', 'BENDS GRAVITY. SMASH THE WARDS TO HURT HIM.', 250, 38, 64, 300, 0, true),
  captain: foe('CAPTAIN ESCROW', 'FLIES A GALLEON. BALLOONS POP.', 380, 40, 60, 350, 0, true),
  king: foe('KING ALDOUS', 'HE IS SITTING IN YOUR CHAIR.', 290, 48, 66, 500, 0, true),
};
export const FOE_KINDS = Object.keys(FOES) as FoeKind[];

// --- blasts and hand ------------------------------------------------------

export interface Blast { radius: number; damage: number; push: number }
export const IMP_BLAST: Blast = { radius: 105, damage: 150, push: 17 };
export const KEG_BLAST: Blast = { radius: 92, damage: 120, push: 15 };
export const IMP_FUSE = 1.0;
export const CHAIN_WINDOW = 1.7;

export const HAND = {
  /** Dread needed to close the hand, then per second while holding. */
  grab: 12, hold: 16,
  /** Pulling force in newtons, and the fastest the hand can fling something. */
  force: 1500, maxSpeed: 44,
};

// --- regions --------------------------------------------------------------

export interface RegionDef { name: string; blurb: string; boss: FoeKind }
export const REGIONS: RegionDef[] = [
  { name: 'THE TOLL MARCHES', blurb: 'FARMLAND, TOLL ROADS AND PAPERWORK.', boss: 'reginald' },
  { name: 'THE FROZEN AUDIT', blurb: 'ICE PALACES WHERE EVERY COIN IS COUNTED.', boss: 'archmage' },
  { name: 'THE GILDED COAST', blurb: 'IRONWORKS, HARBOURS AND FAR TOO MUCH GUNPOWDER.', boss: 'captain' },
  { name: 'YOUR OWN CASTLE', blurb: 'THEY HAVE REDECORATED.', boss: 'king' },
];
