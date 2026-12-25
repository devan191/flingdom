import { makeRng } from '../sim/rng';

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
/** Ordered-dither threshold 0..1 for a pixel. */
export const bayer = (x: number, y: number): number => BAYER[(y & 3) * 4 + (x & 3)];

/** A tiny pixel canvas that has no idea about browsers, so art can be tested in Node. */
export class Px {
  readonly data: (string | null)[];
  private ox = 0;
  private oy = 0;
  constructor(readonly w: number, readonly h: number) {
    this.data = new Array<string | null>(w * h).fill(null);
  }
  get(x: number, y: number): string | null {
    return x < 0 || y < 0 || x >= this.w || y >= this.h ? null : this.data[y * this.w + x];
  }
  /** Moves the origin for everything drawn from here on. */
  from(ox: number, oy: number): this {
    this.ox = ox;
    this.oy = oy;
    return this;
  }
  set(x: number, y: number, c: string | null): this {
    x = Math.round(x) + this.ox;
    y = Math.round(y) + this.oy;
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.data[y * this.w + x] = c;
    return this;
  }
  rect(x: number, y: number, w: number, h: number, c: string | null): this {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c);
    return this;
  }
  line(x0: number, y0: number, x1: number, y1: number, c: string): this {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) this.set(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, c);
    return this;
  }
  ellipse(cx: number, cy: number, rx: number, ry: number, c: string): this {
    return this.eachInEllipse(cx, cy, rx, ry, () => c);
  }
  /** A ball lit from the upper left. ramp runs from light to dark. */
  ball(cx: number, cy: number, rx: number, ry: number, ramp: readonly string[], dither = 0.35): this {
    return this.eachInEllipse(cx, cy, rx, ry, (nx, ny, x, y) => {
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      const light = -nx * 0.5 - ny * 0.62 + nz * 0.6;
      const shade = (1 - light) * 0.62 + (bayer(x, y) - 0.5) * dither * 0.4;
      return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(shade * ramp.length)))];
    });
  }
  private eachInEllipse(cx: number, cy: number, rx: number, ry: number, f: (nx: number, ny: number, x: number, y: number) => string): this {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const nx = (x - cx) / (rx + 0.25);
        const ny = (y - cy) / (ry + 0.25);
        if (nx * nx + ny * ny <= 1) this.set(x, y, f(nx, ny, x, y));
      }
    }
    return this;
  }
  /** Stamp text art. Characters missing from the key are transparent. */
  art(x: number, y: number, rows: readonly string[], key: Record<string, string>): this {
    rows.forEach((row, j) => [...row].forEach((ch, i) => key[ch] && this.set(x + i, y + j, key[ch])));
    return this;
  }
  blit(src: Px, x: number, y: number): this {
    for (let j = 0; j < src.h; j++) for (let i = 0; i < src.w; i++) {
      const c = src.get(i, j);
      if (c) this.set(x + i, y + j, c);
    }
    return this;
  }
  outline(c: string, corners = false): this {
    const add: [number, number][] = [];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (this.get(x, y)) continue;
      const near = this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1) ||
        (corners && (this.get(x - 1, y - 1) || this.get(x + 1, y - 1) || this.get(x - 1, y + 1) || this.get(x + 1, y + 1)));
      if (near) add.push([x, y]);
    }
    for (const [x, y] of add) this.set(x, y, c);
    return this;
  }
  /** Dark jagged cracks plus chipped edges; stage 1 or 2. */
  crack(stage: number, seed: number, color: string): this {
    const r = makeRng(seed * 7 + stage);
    const cracks = Math.max(1, Math.round((this.w * this.h) / 420)) * stage;
    for (let k = 0; k < cracks; k++) {
      let x = r() * this.w;
      let y = r() < 0.5 ? 0 : this.h - 1;
      if (this.h > this.w * 1.5) [x, y] = [r() < 0.5 ? 0 : this.w - 1, r() * this.h];
      let dir = Math.atan2(this.h / 2 - y, this.w / 2 - x) + (r() - 0.5);
      const len = 5 + r() * Math.min(18, Math.max(this.w, this.h) * 0.6);
      for (let i = 0; i < len; i++) {
        if (this.get(Math.round(x), Math.round(y))) this.set(x, y, color);
        x += Math.cos(dir);
        y += Math.sin(dir);
        if (r() < 0.35) dir += (r() - 0.5) * 2;
      }
    }
    if (stage === 2) {
      for (let k = 0; k < (this.w + this.h) / 9; k++) {
        const side = r() < 0.5;
        const x = Math.floor(side ? r() * this.w : r() < 0.5 ? 0 : this.w - 1);
        const y = Math.floor(side ? (r() < 0.5 ? 0 : this.h - 1) : r() * this.h);
        this.rect(x, y, r() < 0.5 ? 2 : 1, 1, null);
      }
    }
    return this;
  }
}
