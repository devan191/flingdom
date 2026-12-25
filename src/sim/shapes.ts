import { Box, Circle, Polygon, Vec2, type Shape } from 'planck';
import { PPM } from '../config';

/** The outlines a block can have. Sizes are always the bounding box, in pixels. */
export type ShapeKind = 'box' | 'roof' | 'ball' | 'dome' | 'arch' | 'wedgeL' | 'wedgeR';
/** Shapes with a flat top that something can stand on. */
export const flat = (s: ShapeKind | undefined): boolean => !s || s === 'box' || s === 'arch';

const m = (v: number) => v / PPM;
const poly = (points: [number, number][]) => new Polygon(points.map(([x, y]) => new Vec2(m(x), m(y))));
/** Thickness of an arch's legs and of the stone above the opening. */
export const archParts = (w: number, h: number) => ({ leg: Math.min(18, Math.max(8, Math.round(w * 0.17))), top: Math.max(8, Math.round(h * 0.24)) });

/** Collision hulls, y down, centred on the block. */
export function hulls(shape: ShapeKind, w: number, h: number): Shape[] {
  const [x, y] = [w / 2, h / 2];
  switch (shape) {
    case 'ball': return [new Circle(m(x))];
    case 'roof': {
      const top = Math.min(5, w / 4);
      return [poly([[-x, y], [-top, -y], [top, -y], [x, y]])];
    }
    case 'dome': return [poly(Array.from({ length: 8 }, (_, i): [number, number] => {
      const a = Math.PI + (i / 7) * Math.PI;
      return [Math.cos(a) * x, y + Math.sin(a) * h];
    }))];
    case 'wedgeL': return [poly([[-x, y], [x, -y], [x, y]])]; // climbs to the right
    case 'wedgeR': return [poly([[-x, y], [-x, -y], [x, y]])];
    case 'arch': {
      const { leg, top } = archParts(w, h);
      const knee = Math.min(x - leg - 2, (h - top) * 0.5);
      return [
        poly([[-x, -y], [x, -y], [x, -y + top], [-x, -y + top]]),
        poly([[-x, -y + top], [-x + leg, -y + top], [-x + leg, y], [-x, y]]),
        poly([[x - leg, -y + top], [x, -y + top], [x, y], [x - leg, y]]),
        poly([[-x + leg, -y + top], [-x + leg + knee, -y + top], [-x + leg, -y + top + knee]]),
        poly([[x - leg, -y + top], [x - leg, -y + top + knee], [x - leg - knee, -y + top]]),
      ];
    }
    default: return [new Box(m(x), m(y))];
  }
}
