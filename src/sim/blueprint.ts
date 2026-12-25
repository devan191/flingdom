import type { FoeKind, Material } from './defs';
import type { ShapeKind } from './shapes';

/** x is the left edge and y the bottom edge, in pixels, y = 0 on the grass and pointing UP. */
export interface Piece {
  mat: Material;
  x: number; y: number; w: number; h: number;
  shape?: ShapeKind;
  /** Drawn as this piece of furniture. */
  look?: string;
  flag?: boolean;
}
/** Joins two pieces (indices into pieces, or 'world'). Anchor points are blueprint pixels, y up. */
export interface Joint {
  kind: 'rope' | 'weld' | 'hinge';
  a: number | 'world'; b: number;
  ax: number; ay: number; bx: number; by: number;
}
export interface FoeSpawn { kind: FoeKind; x: number; y: number } // centre x, feet y

export interface Blueprint {
  id: string;
  name: string;
  pieces: Piece[];
  joints: Joint[];
  foes: FoeSpawn[];
  width: number;
  height: number;
  /** Pushes the whole thing to the right on screen. */
  offset?: number;
  /** Boss scripting: 'walker' marches its chassis at you, 'airship' hangs from balloons. */
  special?: 'walker' | 'airship' | 'gravity' | 'throne';
}

/** Collects pieces while a fortress is being designed. */
export class Builder {
  pieces: Piece[] = [];
  joints: Joint[] = [];
  foes: FoeSpawn[] = [];
  add(mat: Material, x: number, y: number, w: number, h: number, extra: Partial<Piece> = {}): number {
    return this.pieces.push({ mat, x, y, w, h, ...extra }) - 1;
  }
  foe(kind: FoeKind, x: number, y: number): this {
    this.foes.push({ kind, x, y });
    return this;
  }
  join(kind: Joint['kind'], a: number | 'world', b: number, ax: number, ay: number, bx = ax, by = ay): this {
    this.joints.push({ kind, a, b, ax, ay, bx, by });
    return this;
  }
  done(id: string, name: string, special?: Blueprint['special']): Blueprint {
    const right = Math.max(...this.pieces.map((p) => p.x + p.w));
    const top = Math.max(...this.pieces.map((p) => p.y + p.h));
    return { id, name, pieces: this.pieces, joints: this.joints, foes: this.foes, width: right, height: top, special };
  }
}
