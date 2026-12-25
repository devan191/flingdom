import type { Body } from 'planck';
import type { FoeKind, Level, Material, MonsterKind } from './defs';

interface EntityBase {
  id: number;
  body: Body;
  /** Transform before the latest step (metres), for smooth rendering. */
  px: number; py: number; pa: number;
  dead: boolean;
  /** Hardest knock this step, who dealt it, and the weight usually carried. */
  peak: number; by: Entity | null; load: number;
  /** Seconds left of each status. */
  burn: number; frozen: number;
  /** Seconds during which this counts as flung by the Demon Hand. */
  flung: number;
}
export interface Block extends EntityBase {
  type: 'block';
  mat: Material; w: number; h: number; shape: 'box' | 'roof' | 'ball';
  hp: number; maxHp: number;
  flag: boolean;
}
export interface Foe extends EntityBase {
  type: 'foe';
  kind: FoeKind; w: number; h: number;
  hp: number; maxHp: number;
  shield: boolean;
  /** Throws until a bombardier fires, or whether an archer/mage may still react. */
  charge: number;
  phase: number;
}
export interface Shot extends EntityBase {
  type: 'shot';
  kind: MonsterKind; level: Level;
  radius: number; mini: boolean;
  /** Damage multiplier from relics, engine and throw order. */
  boost: number;
  uses: number; // ability uses left
  age: number;
  sinceImpact: number; // -1 while still flying
  fuse: number;
  walls: number; phasing: boolean; inWall: boolean; phaseTime: number;
  raining: boolean; slamming: boolean;
  still: number;
  vx: number; vy: number;
}
/** A cannonball fired back at the player. */
export interface Ball extends EntityBase { type: 'ball'; returned: boolean; age: number }
export type Entity = Block | Foe | Shot | Ball;

export interface Vortex { x: number; y: number; r: number; time: number; pull: number; boom: number }
export interface Tunnel { x: number; dir: number; left: number; total: number; bursts: number; power: number }

type At = { x: number; y: number };
/** Everything the presentation layer needs to know. Positions are world pixels, y down. */
export type SimEvent =
  | ({ t: 'launch'; kind: MonsterKind; echo: boolean } & At)
  | ({ t: 'impact'; force: number; mat: Material | 'ground' | 'foe' } & At)
  | { t: 'crack'; id: number; mat: Material }
  | ({ t: 'break'; mat: Material; w: number; h: number; angle: number; vx: number; vy: number; split: boolean; eaten: boolean } & At)
  | ({ t: 'explode'; r: number } & At)
  | ({ t: 'ability'; kind: MonsterKind; level: Level; r: number } & At)
  | ({ t: 'solid' } & At)
  | { t: 'zap'; points: At[] }
  | ({ t: 'quake'; r: number } & At)
  | ({ t: 'erupt'; r: number } & At)
  | ({ t: 'splinters' } & At)
  | ({ t: 'ignite'; id: number } & At)
  | ({ t: 'freeze'; r: number } & At)
  | ({ t: 'hurt'; id: number; amount: number; crit: boolean } & At)
  | ({ t: 'immune'; id: number } & At)
  | ({ t: 'kill'; kind: FoeKind; vx: number; vy: number; last: boolean } & At)
  | ({ t: 'poof'; kind: MonsterKind; mini: boolean } & At)
  | ({ t: 'gold'; amount: number; chain: number } & At)
  | ({ t: 'refund'; kind: MonsterKind } & At)
  | ({ t: 'shield' } & At) | ({ t: 'unshield' } & At)
  | ({ t: 'repair' } & At)
  | { t: 'blink'; from: At; to: At }
  | { t: 'arrow'; from: At; to: At; hit: boolean }
  | ({ t: 'cannon' } & At) | ({ t: 'engineHit' } & At)
  | ({ t: 'grab' } & At) | ({ t: 'fling'; speed: number } & At)
  | { t: 'heart'; delta: number } | { t: 'saved' }
  | { t: 'wave'; n: number }
  | { t: 'gravity'; factor: number }
  | { t: 'march' } | { t: 'phase'; kind: FoeKind }
  | { t: 'won' } | { t: 'lost' };

export type Outcome = 'playing' | 'won' | 'lost';
