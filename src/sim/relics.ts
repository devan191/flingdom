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
  relic('knuckles', 'BRASS KNUCKLES', 'common', '+20% damage', (m) => { m.power *= 1.2; }),
  relic('pickaxe', 'STOLEN PICKAXE', 'common', '+45% damage to stone, ice and iron', (m) => { m.hard *= 1.45; }),
  relic('termites', 'JAR OF TERMITES', 'common', '+60% damage to wood and roofs', (m) => { m.soft *= 1.6; }),
  relic('boots', 'POINTY BOOTS', 'common', '+45% damage to heroes', (m) => { m.foe *= 1.45; }),
  relic('springs', 'EXTRA SPRINGS', 'common', 'Throw 12% faster, hit 10% harder', (m) => { m.launch *= 1.12; m.power *= 1.1; }),
  relic('purse', 'BOTTOMLESS PURSE', 'common', '+35% coins', (m) => { m.gold *= 1.35; }),
  relic('drum', 'WAR DRUM', 'common', 'First throw of each wave deals double damage', (m) => { m.firstThrow *= 2; }),
  relic('encore', 'ENCORE BELL', 'common', 'Last throw of each wave deals triple damage', (m) => { m.lastThrow *= 3; }),
  relic('gloves', 'BIG VELVET GLOVES', 'common', 'The Demon Hand is 50% stronger', (m) => { m.handForce *= 1.5; m.handDamage *= 1.25; }),
  relic('candle', 'BLACK CANDLE', 'common', 'Start every battle with +40 dread', (m) => { m.dreadStart += 40; }),
  relic('fuse', 'LONGER FUSE', 'common', 'Explosions are 25% bigger', (m) => { m.blastRadius *= 1.25; }),
  relic('soup', 'HEARTY SOUP', 'common', '+1 max heart and heal it', undefined, { onGain: { maxHearts: 1, hearts: 1 } }),
  relic('coupon', 'EXPIRED COUPON', 'common', 'Shops are 25% cheaper', undefined, { run: { discount: 0.25 } }),
  relic('pillow', 'THE GOOD PILLOW', 'common', 'Resting heals 1 more heart', undefined, { run: { restBonus: 1 } }),
  relic('metronome', 'CURSED METRONOME', 'common', 'Chains last 60% longer', (m) => { m.chainWindow *= 1.6; }),
  relic('whistle', 'DOG WHISTLE', 'common', 'Monsters curve towards heroes', (m) => { m.magnet += 1; }),
  // Uncommon: rules start to bend.
  relic('matchbox', 'DAMP MATCHBOX', 'uncommon', 'Broken wood has a 35% chance to start a fire', (m) => { m.woodIgnites += 0.35; }),
  relic('lampoil', 'LAMP OIL', 'uncommon', 'Fire spreads twice as fast and burns hotter', (m) => { m.fireSpread *= 2; m.fireDamage *= 1.4; }),
  relic('powderkeg', 'VOLATILE SAWDUST', 'uncommon', 'Burning blocks have a 30% chance to explode', (m) => { m.burnBoom += 0.3; }),
  relic('shards', 'BAG OF SHARDS', 'uncommon', 'Broken glass and ice spray 4 cutting splinters', (m) => { m.glassShards += 4; }),
  relic('gravestone', 'PORTABLE GRAVESTONE', 'uncommon', 'Heroes explode when defeated', (m) => { m.killBlast += 0.6; }),
  relic('boomerang', 'BOOMERANG BONE', 'uncommon', '30% chance to get a monster back per hero defeated', (m) => { m.killRefund += 0.3; }),
  relic('rod', 'LIGHTNING ROD', 'uncommon', 'Lightning strikes at every 8th link of a chain', (m) => { m.chainBolt = m.chainBolt ? Math.max(3, m.chainBolt - 3) : 8; }),
  relic('battery', 'EEL IN A JAR', 'uncommon', 'Lightning jumps 3 more times and hits 30% harder', (m) => { m.zapJumps += 3; m.zapDamage *= 1.3; }),
  relic('snowglobe', 'ANGRY SNOWGLOBE', 'uncommon', 'Freeze a 40% larger area. Frozen things take 4x damage', (m) => { m.freezeArea *= 1.4; m.frozenDamage = Math.max(m.frozenDamage, 4); }),
  relic('anvil', 'SECOND-HAND ANVIL', 'uncommon', 'First impact of every monster sends a shockwave', (m) => { m.quake += 1; }),
  relic('mirror', 'FUNHOUSE MIRROR', 'uncommon', '25% chance to throw a copy for free', (m) => { m.echo += 0.25; }),
  relic('mitosis', 'MITOSIS FOR BEGINNERS', 'uncommon', 'Split and scatter make 2 more pieces', (m) => { m.splits += 2; }),
  relic('oven', 'OVEN MITT', 'uncommon', 'Things held by the Demon Hand catch fire', (m) => { m.handBurns = 1; m.handCost *= 0.85; }),
  relic('diary', 'DREAD DIARY', 'uncommon', 'Gain 50% more dread', (m) => { m.dreadGain *= 1.5; }),
  relic('dice', 'LOADED DICE', 'uncommon', '15% chance for triple damage', (m) => { m.crit += 0.15; }),
  relic('candlesnuffer', 'HOLY SNUFFER', 'uncommon', 'Monsters ignore shields', (m) => { m.shieldBreak = 1; m.foe *= 1.15; }),
  relic('piggy', 'HUNGRY PIGGY BANK', 'uncommon', 'Earn 12% interest on your coins after battles', undefined, { run: { interest: 0.12 } }),
  relic('quarry', 'HAUNTED QUARRY', 'uncommon', 'Broken stone has a 15% chance to release a slime', (m) => { m.stoneSlime += 0.15; }),
  relic('icepick', 'ICE PICK', 'uncommon', 'Frozen heroes shatter below half health', (m) => { m.frostKill = Math.max(m.frostKill, 0.5); }),
  // Rare: build around these.
  relic('crownjewel', 'CROWN JEWEL', 'rare', 'Every 5 links in a chain add double the coins', (m) => { m.chainBonus *= 2; }),
  relic('phoenix', 'PHOENIX EGG', 'rare', 'Once per battle, a failed wave costs no hearts', (m) => { m.secondWind += 1; }),
  relic('smuggler', "SMUGGLER'S LEDGER", 'rare', '10% of broken blocks turn into powder kegs', (m) => { m.scavenge += 0.1; }),
  relic('titan', 'TITAN GAUNTLET', 'rare', 'The Demon Hand costs half and hits twice as hard', (m) => { m.handCost *= 0.5; m.handDamage *= 2; m.handForce *= 1.6; }),
  relic('sun', 'PET SUN', 'rare', 'Explosions deal 60% more damage and are 30% bigger', (m) => { m.blastDamage *= 1.6; m.blastRadius *= 1.3; }),
  relic('leech', 'GOLDEN LEECH', 'rare', 'Every 120 coins earned in a battle mends a heart', (m) => { m.goldHeal = 120; }),
  relic('hydra', 'HYDRA CONTRACT', 'rare', 'Throws have a 40% chance to copy themselves. -10% damage', (m) => { m.echo += 0.4; m.power *= 0.9; }),
  relic('meteor', 'POCKET METEOR', 'rare', 'Everything hits 50% harder and shakes the ground', (m) => { m.power *= 1.5; m.quake += 1; }),
  relic('contract', 'FINE PRINT', 'rare', 'See one more reward every time', undefined, { run: { extraChoice: 1 } }),
];
export const RELIC_BY_ID: Record<string, RelicDef> = Object.fromEntries(RELICS.map((r) => [r.id, r]));

export function modsFrom(relicIds: readonly string[], tweak?: (m: Mods) => void): Mods {
  const m = baseMods();
  tweak?.(m);
  for (const id of relicIds) RELIC_BY_ID[id]?.apply?.(m);
  return m;
}
