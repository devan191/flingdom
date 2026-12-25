import type { Blueprint } from '../sim/blueprint';
import type { EngineKind, Unit } from '../sim/defs';
import type { Mods } from '../sim/relics';

export type NodeKind = 'battle' | 'elite' | 'boss' | 'shop' | 'event' | 'rest' | 'treasure';

/** Handed to the battle scene: scene.start('battle', setup). */
export interface BattleSetup {
  blueprint: Blueprint;
  /** The strongholds behind it, in order. */
  further: Blueprint[];
  region: number; // 0..3
  /** Battles fought so far, for heroes' health scaling (see difficulty). */
  difficulty: number; // 1 = first battle, grows ~0.12 per floor
  kind: 'battle' | 'elite' | 'boss';
  roster: Unit[];
  /** Throws in a wave, shared between everybody. Without it, each goes once. */
  throws?: number;
  /** How much more a boss can take than usual. */
  stout?: number;
  /** Part of the story: it ends by going back to it, not with a list of numbers. */
  story?: boolean;
  engine: EngineKind;
  mods: Mods;
  relics: string[];
  hearts: number; maxHearts: number;
  seed: number;
  /** Show the first-time hints. */
  tutorial: boolean;
}
/** What the battle reports back through finishBattle() in src/run/flow.ts. */
export interface BattleResult {
  won: boolean;
  hearts: number; // left after the battle
  gold: number; // earned
  waves: number; throws: number; bestChain: number; blocks: number; kills: number; handFlings: number;
}
