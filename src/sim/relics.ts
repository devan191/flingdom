import type { Rarity } from './defs';

/** Everything relics and castle upgrades can change. The battle only ever reads this. */
export interface Mods {
  power: number; hard: number; soft: number; glass: number; foe: number;
  launch: number;
  blastRadius: number; blastDamage: number;
  fireDamage: number; fireSpread: number;
  freezeArea: number; frozenDamage: number;
  zapJumps: number; zapDamage: number;
  crit: number; // chance to deal triple damage
  gold: number; chainWindow: number; chainBonus: number;
  dreadGain: number; dreadMax: number; dreadStart: number;
  handForce: number; handCost: number; handDamage: number;
  splits: number; // extra pieces from SPLIT and SCATTER
  echo: number; // chance that a throw is fired twice
  firstThrow: number; lastThrow: number; // damage multipliers
  // Triggers: 0 means off.
  handBurns: number; // held things catch fire
  woodIgnites: number; // chance that broken wood sets its neighbours alight
  burnBoom: number; // chance that a burning block explodes as it breaks
  glassShards: number; // damaging splinters per broken glass block
  killBlast: number; // blast strength when a hero falls
  killRefund: number; // chance that a kill returns the monster to your hand
  chainBolt: number; // lightning strikes every N links of a chain
  quake: number; // shockwave strength on a monster's first impact
  goldHeal: number; // every N gold earned in a battle mends a heart
  stoneSlime: number; // chance that broken stone releases a mini slime
  frostKill: number; // frozen heroes shatter below this share of health
  scavenge: number; // chance that a broken block drops into a keg
  magnet: number; // monsters curve towards the nearest hero
  shieldBreak: number; // 1 = ignore priest shields
  secondWind: number; // hearts saved when a wave fails, per battle
}
export const baseMods = (): Mods => ({
  power: 1, hard: 1, soft: 1, glass: 1, foe: 1, launch: 1,
  blastRadius: 1, blastDamage: 1, fireDamage: 1, fireSpread: 1, freezeArea: 1, frozenDamage: 2.5, zapJumps: 0, zapDamage: 1,
  crit: 0, gold: 1, chainWindow: 1, chainBonus: 1, dreadGain: 1, dreadMax: 100, dreadStart: 25,
  handForce: 1, handCost: 1, handDamage: 1, splits: 0, echo: 0, firstThrow: 1, lastThrow: 1,
  handBurns: 0, woodIgnites: 0, burnBoom: 0, glassShards: 0, killBlast: 0, killRefund: 0, chainBolt: 0, quake: 0,
  goldHeal: 0, stoneSlime: 0, frostKill: 0, scavenge: 0, magnet: 0, shieldBreak: 0, secondWind: 0,
});

export interface RelicDef {
  id: string; name: string; text: string; rarity: Rarity;
  apply?: (m: Mods) => void;
  /** Effects outside battle, handled by the run. */
  onGain?: { hearts?: number; maxHearts?: number; gold?: number };
  run?: { discount?: number; extraChoice?: number; interest?: number; restBonus?: number };
}
const relic = (id: string, name: string, rarity: Rarity, text: string, apply?: (m: Mods) => void, extra: Partial<RelicDef> = {}): RelicDef => ({ id, name, rarity, text, apply, ...extra });

export const RELICS: RelicDef[] = [
  // Common: honest numbers.
  relic('knuckles', 'BRASS KNUCKLES', 'common', '+20% DAMAGE', (m) => { m.power *= 1.2; }),
  relic('pickaxe', 'STOLEN PICKAXE', 'common', '+45% DAMAGE TO STONE, ICE AND IRON', (m) => { m.hard *= 1.45; }),
  relic('termites', 'JAR OF TERMITES', 'common', '+60% DAMAGE TO WOOD AND ROOFS', (m) => { m.soft *= 1.6; }),
  relic('boots', 'POINTY BOOTS', 'common', '+45% DAMAGE TO HEROES', (m) => { m.foe *= 1.45; }),
  relic('springs', 'EXTRA SPRINGS', 'common', 'THROW 12% FASTER, HIT 10% HARDER', (m) => { m.launch *= 1.12; m.power *= 1.1; }),
  relic('purse', 'BOTTOMLESS PURSE', 'common', '+35% GOLD', (m) => { m.gold *= 1.35; }),
  relic('drum', 'WAR DRUM', 'common', 'FIRST THROW OF EACH WAVE DEALS DOUBLE DAMAGE', (m) => { m.firstThrow *= 2; }),
  relic('encore', 'ENCORE BELL', 'common', 'LAST THROW OF EACH WAVE DEALS TRIPLE DAMAGE', (m) => { m.lastThrow *= 3; }),
  relic('gloves', 'BIG VELVET GLOVES', 'common', 'THE DEMON HAND IS 50% STRONGER', (m) => { m.handForce *= 1.5; m.handDamage *= 1.25; }),
  relic('candle', 'BLACK CANDLE', 'common', 'START EVERY BATTLE WITH +40 DREAD', (m) => { m.dreadStart += 40; }),
  relic('fuse', 'LONGER FUSE', 'common', 'EXPLOSIONS ARE 25% BIGGER', (m) => { m.blastRadius *= 1.25; }),
  relic('soup', 'HEARTY SOUP', 'common', '+1 MAX HEART AND HEAL IT', undefined, { onGain: { maxHearts: 1, hearts: 1 } }),
  relic('coupon', 'EXPIRED COUPON', 'common', 'SHOPS ARE 25% CHEAPER', undefined, { run: { discount: 0.25 } }),
  relic('pillow', 'THE GOOD PILLOW', 'common', 'RESTING HEALS 1 MORE HEART', undefined, { run: { restBonus: 1 } }),
  relic('metronome', 'CURSED METRONOME', 'common', 'CHAINS LAST 60% LONGER', (m) => { m.chainWindow *= 1.6; }),
  relic('whistle', 'DOG WHISTLE', 'common', 'MONSTERS CURVE TOWARDS HEROES', (m) => { m.magnet += 1; }),
  // Uncommon: rules start to bend.
  relic('matchbox', 'DAMP MATCHBOX', 'uncommon', 'BROKEN WOOD HAS A 35% CHANCE TO START A FIRE', (m) => { m.woodIgnites += 0.35; }),
  relic('lampoil', 'LAMP OIL', 'uncommon', 'FIRE SPREADS TWICE AS FAST AND BURNS HOTTER', (m) => { m.fireSpread *= 2; m.fireDamage *= 1.4; }),
  relic('powderkeg', 'VOLATILE SAWDUST', 'uncommon', 'BURNING BLOCKS HAVE A 30% CHANCE TO EXPLODE', (m) => { m.burnBoom += 0.3; }),
  relic('shards', 'BAG OF SHARDS', 'uncommon', 'BROKEN GLASS AND ICE SPRAY 4 CUTTING SPLINTERS', (m) => { m.glassShards += 4; }),
  relic('gravestone', 'PORTABLE GRAVESTONE', 'uncommon', 'HEROES EXPLODE WHEN DEFEATED', (m) => { m.killBlast += 0.6; }),
  relic('boomerang', 'BOOMERANG BONE', 'uncommon', '30% CHANCE TO GET A MONSTER BACK PER HERO DEFEATED', (m) => { m.killRefund += 0.3; }),
  relic('rod', 'LIGHTNING ROD', 'uncommon', 'LIGHTNING STRIKES AT EVERY 8TH LINK OF A CHAIN', (m) => { m.chainBolt = m.chainBolt ? Math.max(3, m.chainBolt - 3) : 8; }),
  relic('battery', 'EEL IN A JAR', 'uncommon', 'LIGHTNING JUMPS 3 MORE TIMES AND HITS 30% HARDER', (m) => { m.zapJumps += 3; m.zapDamage *= 1.3; }),
  relic('snowglobe', 'ANGRY SNOWGLOBE', 'uncommon', 'FREEZE A 40% LARGER AREA. FROZEN THINGS TAKE 4X DAMAGE', (m) => { m.freezeArea *= 1.4; m.frozenDamage = Math.max(m.frozenDamage, 4); }),
  relic('anvil', 'SECOND-HAND ANVIL', 'uncommon', 'FIRST IMPACT OF EVERY MONSTER SENDS A SHOCKWAVE', (m) => { m.quake += 1; }),
  relic('mirror', 'FUNHOUSE MIRROR', 'uncommon', '25% CHANCE TO THROW A COPY FOR FREE', (m) => { m.echo += 0.25; }),
  relic('mitosis', 'MITOSIS FOR BEGINNERS', 'uncommon', 'SPLIT AND SCATTER MAKE 2 MORE PIECES', (m) => { m.splits += 2; }),
  relic('oven', 'OVEN MITT', 'uncommon', 'THINGS HELD BY THE DEMON HAND CATCH FIRE', (m) => { m.handBurns = 1; m.handCost *= 0.85; }),
  relic('diary', 'DREAD DIARY', 'uncommon', 'GAIN 50% MORE DREAD', (m) => { m.dreadGain *= 1.5; }),
  relic('dice', 'LOADED DICE', 'uncommon', '15% CHANCE FOR TRIPLE DAMAGE', (m) => { m.crit += 0.15; }),
  relic('candlesnuffer', 'HOLY SNUFFER', 'uncommon', 'MONSTERS IGNORE SHIELDS', (m) => { m.shieldBreak = 1; m.foe *= 1.15; }),
  relic('piggy', 'HUNGRY PIGGY BANK', 'uncommon', 'EARN 12% INTEREST ON YOUR GOLD AFTER BATTLES', undefined, { run: { interest: 0.12 } }),
  relic('quarry', 'HAUNTED QUARRY', 'uncommon', 'BROKEN STONE HAS A 15% CHANCE TO RELEASE A SLIME', (m) => { m.stoneSlime += 0.15; }),
  relic('icepick', 'ICE PICK', 'uncommon', 'FROZEN HEROES SHATTER BELOW HALF HEALTH', (m) => { m.frostKill = Math.max(m.frostKill, 0.5); }),
  // Rare: build around these.
  relic('crownjewel', 'CROWN JEWEL', 'rare', 'EVERY 5 LINKS IN A CHAIN ADD DOUBLE THE GOLD', (m) => { m.chainBonus *= 2; }),
  relic('phoenix', 'PHOENIX EGG', 'rare', 'ONCE PER BATTLE, A FAILED WAVE COSTS NO HEARTS', (m) => { m.secondWind += 1; }),
  relic('smuggler', "SMUGGLER'S LEDGER", 'rare', '10% OF BROKEN BLOCKS TURN INTO POWDER KEGS', (m) => { m.scavenge += 0.1; }),
  relic('titan', 'TITAN GAUNTLET', 'rare', 'THE DEMON HAND COSTS HALF AND HITS TWICE AS HARD', (m) => { m.handCost *= 0.5; m.handDamage *= 2; m.handForce *= 1.6; }),
  relic('sun', 'PET SUN', 'rare', 'EXPLOSIONS DEAL 60% MORE DAMAGE AND ARE 30% BIGGER', (m) => { m.blastDamage *= 1.6; m.blastRadius *= 1.3; }),
  relic('leech', 'GOLDEN LEECH', 'rare', 'EVERY 400 GOLD EARNED IN A BATTLE MENDS A HEART', (m) => { m.goldHeal = 400; }),
  relic('hydra', 'HYDRA CONTRACT', 'rare', 'THROWS HAVE A 40% CHANCE TO COPY THEMSELVES. -10% DAMAGE', (m) => { m.echo += 0.4; m.power *= 0.9; }),
  relic('meteor', 'POCKET METEOR', 'rare', 'EVERYTHING HITS 50% HARDER AND SHAKES THE GROUND', (m) => { m.power *= 1.5; m.quake += 1; }),
  relic('contract', 'FINE PRINT', 'rare', 'SEE ONE MORE REWARD EVERY TIME', undefined, { run: { extraChoice: 1 } }),
];
export const RELIC_BY_ID: Record<string, RelicDef> = Object.fromEntries(RELICS.map((r) => [r.id, r]));

export function modsFrom(relicIds: readonly string[], tweak?: (m: Mods) => void): Mods {
  const m = baseMods();
  tweak?.(m);
  for (const id of relicIds) RELIC_BY_ID[id]?.apply?.(m);
  return m;
}
