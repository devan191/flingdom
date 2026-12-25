import type { Body } from 'planck';
import type { ShapeKind } from './shapes';
import type { FoeKind, Level, Material, MonsterKind } from './defs';

interface EntityBase {
  id: number;
  body: Body;
  /** Transform before the latest step (metres), for smooth rendering. */
  px: number; py: number; pa: number;
  /** Speed before the latest step, in m/s. */
  pace: number;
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
  mat: Material; w: number; h: number; shape: ShapeKind;
  /** Furniture is a block with a costume, see art/props.ts. */
  look?: string;
  hp: number; maxHp: number;
  flag: boolean;
  /** Where it was built, relative to a moving fortress's chassis (metres, radians). */
  home: { x: number; y: number; a: number };
  /** Knocked out of place: weakened, and on its way to becoming dust. */
  loose: boolean;
  /** Seconds this loose piece has lain still, and how long it lasts. Ruins last forever. */
  rest: number; lasts: number;
}
export interface Foe extends EntityBase {
  type: 'foe';
  kind: FoeKind; w: number; h: number;
  hp: number; maxHp: number;
  shield: boolean;
  /** Throws until a bombardier fires, or whether an archer/mage may still react. */
  charge: number;
  phase: number;
  /** Ears still ringing: misses the next turn. */
  dazed: boolean;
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
  | ({ t: 'break'; mat: Material; w: number; h: number; angle: number; vx: number; vy: number; split: boolean; eaten: boolean; /** Fell to dust by itself. */ crumbled: boolean } & At)
  | ({ t: 'explode'; r: number } & At)
  | ({ t: 'ability'; kind: MonsterKind; level: Level; r: number } & At)
  | ({ t: 'solid' } & At)
  | { t: 'zap'; points: At[] }
  | ({ t: 'quake'; r: number } & At)
  | ({ t: 'erupt'; r: number } & At)
  | ({ t: 'splinters' } & At)
  | ({ t: 'spill'; r: number } & At)
  | ({ t: 'ignite'; id: number } & At)
  | ({ t: 'freeze'; r: number } & At)
  | ({ t: 'hurt'; id: number; amount: number; crit: boolean } & At)
  | ({ t: 'immune'; id: number } & At)
  | ({ t: 'kill'; id: number; kind: FoeKind; vx: number; vy: number; last: boolean } & At)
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
  /** A stronghold has fallen and another stands behind it; then the moment it comes into view. */
  | { t: 'cleared'; left: number } | { t: 'advance'; stage: number }
  | ({ t: 'dodge'; id: number } & At) | ({ t: 'clang'; id: number } & At) | ({ t: 'snack' } & At) | ({ t: 'song'; id: number } & At)
  /** Bells daze heroes, lanterns burn, birds pay for their freedom. */
  | ({ t: 'dong'; r: number; ids: number[] } & At) | ({ t: 'free' } & At)
  | ({ t: 'honk'; id: number } & At) | ({ t: 'tax'; id: number; amount: number } & At)
  | { t: 'gravity'; factor: number }
  | ({ t: 'getup'; id: number; kind: FoeKind } & At)
  | { t: 'march' } | { t: 'phase'; kind: FoeKind }
  /** A throw is over and the dust is down. */
  | { t: 'settled' }
  | { t: 'won' } | { t: 'lost' };

export type Outcome = 'playing' | 'won' | 'lost';
