import type { Material } from '../sim/defs';
import { flat, type ShapeKind } from '../sim/shapes';

/** A block of a building, with y pointing up and measured from its bottom edge. */
export interface Part { id: number; mat: Material; x: number; y: number; w: number; h: number; shape?: ShapeKind; look?: string }
/** The back wall of one room, and the three parts that hold it up. */
export interface Panel { x: number; y: number; w: number; h: number; mat: Material; beam: number; left: number; right: number }

const BARE = new Set<Material>(['roof', 'thatch', 'cloth', 'keg', 'gold', 'ward', 'balloon', 'chassis']);

/**
 * Finds the rooms of a building: every space with a ceiling and a wall on either side.
 * A back wall in each of them is what turns a stack of beams into a house.
 */
export function panels(parts: Part[]): Panel[] {
  const solid = parts.filter((p) => flat(p.shape) && !p.look && !BARE.has(p.mat));
  const out: Panel[] = [];
  for (const beam of solid) {
    if (beam.y < 24 || beam.w < 34 || beam.h > 30) continue;
    const posts = solid.filter((p) => p !== beam && p.w <= 46 && p.shape !== 'arch' && Math.abs(p.y + p.h - beam.y) < 1.5 && p.x < beam.x + beam.w - 1 && p.x + p.w > beam.x + 1).sort((a, b) => a.x - b.x);
    for (let i = 0; i + 1 < posts.length; i++) {
      const [l, r] = [posts[i], posts[i + 1]];
      const x = l.x + l.w;
      const w = r.x - x;
      if (w < 16 || w > 150) continue;
      const mid = x + w / 2;
      const floor = Math.max(0, ...solid.filter((p) => p !== beam && p.w >= 30 && p.x <= mid && p.x + p.w >= mid && p.y + p.h <= beam.y + 1).map((p) => p.y + p.h));
      const h = beam.y - floor;
      if (h < 20 || h > 130) continue;
      out.push({ x, y: floor, w, h, mat: l.mat === 'glass' || l.mat === 'crystal' ? r.mat : l.mat, beam: beam.id, left: l.id, right: r.id });
    }
  }
  return out;
}
