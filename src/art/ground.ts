/** Paints the floor and walls of one small map from a grid of letters. Fast, because it happens every time you walk through a door. */
import { makeRng } from '../sim/rng';
import { C } from './palette';
import { Px, bayer } from './px';

/** How big one square of a map is in the art, which is shown at double size. */
export const TILE = 24;
/**
 * What the letters mean:
 *   #  thick wood (or sea, or hedge), which nobody gets through
 *   .  open ground    =  a road    +  paving    ~  water    w  standing crops
 *   M  a stone rampart    i  ice that will hold you
 *   H  the back wall of a room    _  floorboards    :  straw    (space)  nothing at all
 */
export type Cell = '#' | '.' | '=' | '+' | '~' | 'w' | 'M' | 'i' | 'H' | '_' | ':' | ' ';
export const SOLID = new Set<string>(['#', '~', 'w', 'M', 'H', ' ']);
export type Paper = 'cosy' | 'bare' | 'barn';
export interface GroundPlan { cells: readonly string[]; region: number; seed: number; paper?: Paper }

/** Colours packed the way a browser canvas wants them. */
const pack = (hex: string): number => { const n = parseInt(hex.slice(1), 16); return (0xff000000 | ((n & 0xff) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; };
const ramp = (...hex: string[]): number[] => hex.map(pack);
const [WHITE] = ramp('#ffffff');

interface Land { turf: number[]; road: number[]; stone: number[]; leaf: number[][]; deep: number; trunk: number[]; wall: number[] }
const LANDS: Land[] = [
  { turf: ramp(C.grass0, '#4a7a50', '#40704e', '#36644c'), road: ramp('#98686a', '#8c5f63', '#83575d', C.dirt0), stone: ramp(C.cream3, '#7a6470', C.cream4, C.night1), leaf: [ramp('#4e8a4c', '#386f4a', C.grass2, C.grass3), ramp(C.gold2, '#b0602c', C.gold3, C.wood3)], deep: pack('#13212b'), trunk: ramp(C.wood2, C.wood3, C.dirt3), wall: ramp(C.cream3, C.cream4, '#4c3d55', C.night1) },
  { turf: ramp('#ffffff', C.frost0, '#dcedfa', C.frost1), road: ramp(C.frost1, '#a5cae8', C.frost2, C.frost3), stone: ramp(C.frost1, C.frost2, C.frost3, C.frost4), leaf: [ramp('#ffffff', C.frost0, C.frost3, C.deep1), ramp(C.frost0, C.frost1, C.frost4, C.deep1)], deep: pack('#0d1730'), trunk: ramp(C.wood2, C.wood3, C.night0), wall: ramp(C.frost1, C.frost2, C.frost3, C.frost4) },
  { turf: ramp(C.sand1, C.sand2, '#a5714d', C.sand3), road: ramp(C.wood1, '#b06a3a', C.wood2, C.wood3), stone: ramp(C.cream2, C.cream3, C.cream4, C.night1), leaf: [ramp(C.glass1, C.glass2, C.glass3, C.deep1), ramp(C.glass1, C.glass2, C.glass3, C.deep1)], deep: pack('#122c4c'), trunk: ramp(C.wood2, C.wood3, C.storm0), wall: ramp(C.cream2, C.cream3, C.cream4, C.night1) },
  { turf: ramp(C.aur2, '#1f6f7a', C.deep2, C.deep1), road: ramp(C.royal0, C.royal1, C.royal2, C.royal3), stone: ramp(C.royal0, C.royal1, C.royal2, C.royal3), leaf: [ramp('#2b9a88', C.aur2, C.deep2, C.deep1), ramp(C.lord1, C.lord2, C.lord3, C.night0)], deep: pack('#0b1026'), trunk: ramp(C.royal2, C.royal3, C.royal4), wall: ramp(C.royal1, C.royal2, C.royal3, C.royal4) },
];
const PAPERS: Record<Paper, { wall: number[]; floor: number[]; trim: number }> = {
  cosy: { wall: ramp('#8d5a5e', '#7d4c54', C.wood3), floor: ramp(C.wood1, '#b36b3b', C.wood2, C.wood3), trim: pack(C.wood0) },
  bare: { wall: ramp(C.cream4, '#544459', C.night1), floor: ramp('#8a6a62', '#7a5b58', C.storm1, C.storm0), trim: pack(C.cream3) },
  barn: { wall: ramp(C.wood2, '#7f4329', C.wood3), floor: ramp(C.wood2, '#7f4329', C.wood3, C.dirt3), trim: pack(C.wood1) },
};

/** Paints a whole map. Whatever is nothing stays see-through. */
export function paintGround({ cells, region, seed, paper }: GroundPlan): { w: number; h: number; data: Uint32Array } {
  const [cols, rows] = [cells[0].length, cells.length];
  const [w, h] = [cols * TILE, rows * TILE];
  const out = new Uint32Array(w * h);
  const land = LANDS[region];
  const r = makeRng(seed);
  const cell = (cx: number, cy: number): string => cells[cy < 0 ? 0 : cy >= rows ? rows - 1 : cy][cx < 0 ? 0 : cx >= cols ? cols - 1 : cx];
  const wild = region < 2 && !paper;
  // What every pixel is, with the corners of things worn off out of doors.
  const kind = new Uint8Array(w * h);
  const sift = (y: number): void => {
    for (let x = 0, k = y * w; x < w; x++, k++) {
      let [sx, sy] = [x, y];
      if (wild) { sx += Math.round(Math.sin(y * 0.23 + Math.sin(x * 0.05) * 2) * 2.6); sy += Math.round(Math.sin(x * 0.19 + Math.sin(y * 0.06) * 2) * 2.6); }
      let c = cell(Math.floor(sx / TILE), Math.floor(sy / TILE));
      // Anything built has straight edges, whatever is growing round it.
      const own = cell(Math.floor(x / TILE), Math.floor(y / TILE));
      if ((c === 'M') !== (own === 'M')) c = own;
      kind[k] = c.charCodeAt(0);
    }
  };
  for (let y = 0; y < h; y++) sift(y);
  const [WOOD, TURF, ROAD, PAVE, POND, CROP, RAMP, WALL, BOARD, STRAW, ICE] = [...'#.=+~wMH_:i'].map((c) => c.charCodeAt(0));
  const p = paper ? PAPERS[paper] : null;
  const soft = (x: number, y: number) => Math.sin(x * 0.043 + Math.sin(y * 0.031) * 2.1) + Math.sin(y * 0.052 - x * 0.017 + seed);
  const row = (y: number): void => {
    for (let x = 0, k = y * w; x < w; x++, k++) {
      const c = kind[k];
      const up = y > 3 ? kind[k - 3 * w] : c;
      const b = bayer(x, y);
      if (c === TURF) {
        const { turf } = land;
        if (region === 2) { const n = Math.floor(y / 6); out[k] = y % 6 === 0 || (x + n * 41) % 57 === 0 ? turf[3] : n % 3 === 0 ? turf[2] : b > 0.9 ? turf[0] : turf[1]; }
        else out[k] = up === WOOD || up === RAMP ? turf[3] : soft(x, y) + (b - 0.5) * 0.5 > 0.75 ? turf[1] : soft(x, y) + (b - 0.5) * 0.4 < -1.1 ? turf[3] : turf[2];
        if (region < 2 && y + 1 < h && kind[k + w] === ROAD) out[k] = turf[0];
      } else if (c === ROAD) {
        const { road } = land;
        if (region === 3) { const n = Math.floor(y / 12); out[k] = y % 12 === 0 || (x + (n % 2) * 12) % 24 === 0 ? road[3] : (n * 5 + Math.floor((x + (n % 2) * 12) / 24) * 3) % 7 < 2 ? road[2] : road[1]; }
        else if (region === 2) out[k] = x % 7 === 0 ? road[3] : Math.floor(x / 7) % 3 ? road[1] : road[2];
        else out[k] = up !== ROAD && up !== PAVE ? road[3] : soft(x * 1.7, y * 2.3) + b > 1.5 ? road[0] : soft(y, x) + b < -0.6 ? road[2] : road[1];
      } else if (c === PAVE) {
        const { stone } = land;
        const n = Math.floor(y / 12);
        const odd = (n * 7 + Math.floor((x + (n % 2) * 9) / 18) * 5) % 11;
        out[k] = y % 12 === 0 || (x + (n % 2) * 9) % 18 === 0 ? stone[3] : y % 12 === 1 ? stone[0] : odd === 0 ? land.turf[3] : odd < 4 ? stone[2] : stone[1];
      } else if (c === POND) {
        const [a, q, z] = LANDS[2].leaf[0];
        out[k] = up !== POND ? z : (Math.sin(x * 0.12 + y * 0.9) + Math.sin(x * 0.05 - y * 0.4)) > 1.45 ? a : b > 0.8 ? z : q;
      } else if (c === ICE) {
        const [a, q, z, d] = land.stone;
        const v = Math.sin(x * 0.03 + y * 0.09) + Math.sin(x * 0.011 - y * 0.05);
        out[k] = up !== ICE ? d : (x + y * 3 + Math.round(Math.sin(y * 0.2) * 3)) % 97 < 2 && v > 0 ? WHITE : v > 1.1 ? a : v < -0.9 || b > 0.9 ? z : q;
      } else if (c === CROP) out[k] = land.turf[3];
      else if (c === RAMP) {
        const { wall } = land;
        // Battlements along the top, and moss where it meets the ground.
        const above = Math.floor(y / TILE) > 0 && cell(Math.floor(x / TILE), Math.floor(y / TILE) - 1) !== 'M';
        const below = cell(Math.floor(x / TILE), Math.floor(y / TILE) + 1) !== 'M';
        const [ty, n] = [y % TILE, Math.floor(y / 8)];
        if (above && ty < 9 && x % 20 > 11) { out[k] = land.deep; continue; }
        const joint = y % 8 === 0 || (x + (n % 2) * 8) % 16 === 0;
        out[k] = above && ty < 11 ? (ty < 2 || (ty > 8 && x % 20 > 11 && ty < 11) ? wall[0] : wall[1]) : below && ty > 18 && b < (ty - 17) / 7 ? wall[3] : joint ? wall[3] : (n * 3 + Math.floor((x + (n % 2) * 8) / 16) * 7) % 9 === 0 ? wall[0] : b > 0.82 ? wall[2] : wall[1];
        if (!joint && !above) out[k] = out[k] === wall[1] ? wall[2] : out[k] === wall[0] ? wall[1] : out[k];
      } else if (c === WALL && p) {
        const end = cell(Math.floor(x / TILE), Math.floor(y / TILE) + 1) !== 'H';
        const ty = y % TILE;
        out[k] = end && ty > 19 ? (ty === 20 ? p.trim : p.wall[2]) : paper === 'barn' ? (x % 9 === 0 ? p.wall[2] : Math.floor(x / 9) % 3 ? p.wall[0] : p.wall[1]) : x % 12 === 0 && y % 3 ? p.wall[2] : Math.floor(x / 12) % 2 ? p.wall[0] : p.wall[1];
      } else if ((c === BOARD || c === STRAW) && p) {
        const n = Math.floor(y / 8);
        out[k] = up === WALL ? p.floor[3] : y % 8 === 0 || (x + n * 29) % 61 === 0 ? p.floor[3] : n % 3 === 0 ? p.floor[2] : b > 0.93 ? p.floor[0] : p.floor[1];
      } else if (c === WOOD) out[k] = land.deep;
      else if (p) {
        // A line of light round the edge of a room, and then the dark.
        let near = false;
        for (const d of [1, 2]) near ||= (x + d < w && kind[k + d] !== 32) || (x >= d && kind[k - d] !== 32) || (y + d < h && kind[k + d * w] !== 32) || (y >= d && kind[k - d * w] !== 32);
        if (near) out[k] = p.trim;
      }
    }
  };
  for (let y = 0; y < h; y++) row(y);

  const put = (x: number, y: number, c: number): void => { if (x >= 0 && y >= 0 && x < w && y < h) out[y * w + x] = c; };
  const is = (x: number, y: number): number => (x < 0 || y < 0 || x >= w || y >= h ? 0 : kind[y * w + x]);
  grow(cells, region, land, { w, h, out, r, put, cell });

  // Small things in the grass and on the road.
  const [pink, butter, straw0, straw1] = ramp(C.pink, C.butter, C.gold1, C.gold2);
  for (let i = 0; i < (w * h) / 420; i++) {
    const [x, y] = [Math.floor(r() * w), Math.floor(r() * h)];
    const c = is(x, y);
    if (c === TURF && region !== 2) {
      if (i % 11 === 0 && region !== 1) { const f = [pink, butter, WHITE][i % 3]; put(x, y, f); put(x + 1, y - 1, f); put(x + 1, y + 1, land.turf[3]); } else { const t = land.turf[region === 1 ? 3 : i % 2 ? 0 : 1]; for (let j = 0; j < 3; j++) put(x, y - j, t); put(x + 2, y - 1, t); put(x + 2, y, t); put(x - 2, y, t); }
    } else if (c === ROAD && region < 2 && i % 2) { const [a, , , d] = land.road; put(x, y, a); put(x + 1, y, a); put(x + 2, y, a); put(x, y + 1, d); put(x + 1, y + 1, d); put(x + 2, y + 1, d); } else if (c === PAVE && i % 3 === 0) { for (let j = 0; j < 6; j++) put(x + j, y + Math.round(Math.sin(j) * 1.4), land.stone[3]); }
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = kind[y * w + x];
    if (c === STRAW && r() < 0.05) { const n = 3 + r() * 5; const s = r() < 0.5 ? 1 : -1; for (let j = 0; j < n; j++) if (is(x + j, y) === STRAW) put(x + j, y + Math.round((j / 3) * s), j % 2 ? straw1 : straw0); }
    if (c === CROP && y % 7 === 0 && x % 5 === (Math.floor(y / 7) % 2) * 2) { const lean = Math.sin(x * 0.09 + y * 0.05) * 3 + r() * 1.5; for (let j = 0; j < 13; j++) put(x + Math.round((lean * j) / 13), y + 4 - j, j > 8 ? straw0 : j > 5 ? straw1 : pack(C.gold3)); }
  }
  return { w, h, data: out };
}

interface Easel { w: number; h: number; out: Uint32Array; r: () => number; put: (x: number, y: number, c: number) => void; cell: (x: number, y: number) => string }
/** The woods: bright at the edge where the light gets in, and black farther back. */
function grow(cells: readonly string[], region: number, land: Land, { w, h, out, r, put, cell }: Easel): void {
  const [cols, rows] = [cells[0].length, cells.length];
  // How many squares in from the edge of the wood.
  const deep: number[][] = Array.from({ length: rows }, (_, y) => Array.from({ length: cols }, (_x, x) => (cells[y][x] === '#' ? 9 : 0)));
  for (let pass = 1; pass < 5; pass++) for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (deep[y][x] === 9 && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => (deep[y + dy]?.[x + dx] ?? 9) === pass - 1)) deep[y][x] = pass;
  const at = (x: number, y: number): number => deep[Math.floor(y / TILE)]?.[Math.floor(x / TILE)] ?? 0;
  if (region === 2) {
    // The sea, and the posts that keep the quay out of it.
    const [a, b, c] = land.leaf[0];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!at(x, y)) continue;
      const above = y >= 14 ? [2, 6, 10, 14].findIndex((d) => !at(x, y - d)) : -1;
      if (above >= 0) { out[y * w + x] = above < 1 ? land.trunk[0] : x % 24 < 4 ? land.trunk[x % 24 ? 1 : 0] : land.deep; continue; }
      const v = Math.sin(x * 0.09 + Math.sin(y * 0.11) * 2) + Math.sin(y * 0.55 + x * 0.02);
      if (v > 1.7) out[y * w + x] = a; else if (v > 1.35) out[y * w + x] = b; else if (v > 0.9 && bayer(x, y) > 0.4) out[y * w + x] = c;
    }
    return;
  }
  for (let cy = 0; cy < rows; cy++) for (let cx = 0; cx < cols; cx++) {
    if (cells[cy][cx] !== '#' || cy + 1 >= rows || cell(cx, cy + 1) === '#' || cell(cx, cy + 1) === 'M') continue;
    if (region === 3) continue;
    const x = cx * TILE + 6 + Math.floor(r() * 9);
    for (let j = 0; j < 17; j++) for (let i = 0; i < 6; i++) put(x + i - (j > 14 && i === 0 ? 1 : 0), (cy + 1) * TILE - 17 + j, i < 2 ? land.trunk[0] : i < 4 ? land.trunk[1] : land.trunk[2]);
  }
  const ball = (x: number, y: number, rx: number, ry: number, [a, b, c, d]: number[]): void => {
    for (let j = Math.floor(-ry); j <= ry; j++) for (let i = Math.floor(-rx); i <= rx; i++) {
      const q = (i / rx) ** 2 + (j / ry) ** 2;
      if (q > 1) continue;
      const light = -(i / rx) * 0.45 - (j / ry) * 0.7 + Math.sqrt(1 - q) * 0.5 + (bayer(x + i + 64, y + j + 64) - 0.5) * 0.3;
      put(x + i, y + j, q > 0.86 && j > 0 ? d : light > 0.72 ? a : light > 0.3 ? b : light > -0.2 ? c : d);
    }
  };
  const [sx, sy] = region === 3 ? [12, 12] : [14, 9];
  for (let y = 4; y < h + 8; y += sy) for (let gx = -4; gx < w + 14; gx += sx) {
    const x = Math.round(gx + (region === 3 ? 0 : (r() - 0.5) * 8 + (Math.floor(y / sy) % 2) * 7));
    const yy = Math.round(y + (region === 3 ? 0 : (r() - 0.5) * 5));
    const inside = Math.max(0, Math.min(w - 1, x));
    const d = at(inside, Math.min(h - 1, yy));
    const turn = r();
    if (!d || d > 4) continue;
    // Leaves stop above the trunks.
    if (region !== 3 && yy + 13 < h && !at(inside, yy + 13)) continue;
    const patch = Math.sin(x * 0.021 + 1.3) + Math.sin(yy * 0.034 + x * 0.008);
    const own = land.leaf[patch + turn * 0.7 > 1.15 ? 1 : 0];
    const tone = d === 1 ? own : d === 2 ? [own[1], own[2], own[3], land.deep] : d === 3 ? [own[2], own[3], land.deep, land.deep] : [own[3], land.deep, land.deep, land.deep];
    if (region === 1) for (let j = 0; j < 3; j++) ball(x, yy - 8 + j * 6, 5 + j * 3, 5, tone);
    else ball(x, yy, region === 3 ? 8 : 9 + turn * 4, region === 3 ? 7 : 7 + turn * 3, tone);
  }
}

// --- the fronts of houses ---------------------------------------------------

/** Nobody ever sees more of a house than this: a wall, a bit of roof, and the way in. */
export interface Face { w: number; door: number; paint: 'red' | 'blue' | 'green' | 'plain' | 'barn'; roof: 'thatch' | 'tile' | 'slate'; wall: 'cream' | 'stone' | 'board'; lamp?: boolean; boarded?: boolean; snow?: boolean; panes: number[] }
export const FACE_H = 84;
export function drawFace(f: Face): Px {
  const p = new Px(f.w * TILE, FACE_H);
  const { w } = p;
  const r = makeRng(f.w * 31 + f.door * 7);
  const wall = { cream: [C.cream1, C.cream2, C.cream3], stone: [C.cream3, C.cream4, C.night1], board: [C.wood1, C.wood2, C.wood3] }[f.wall];
  const roof = { thatch: [C.gold2, C.gold3, C.wood3], tile: [C.coral, C.imp2, C.imp3], slate: [C.steel2, C.steel3, C.night1] }[f.roof];
  for (let y = 24; y < FACE_H; y++) for (let x = 4; x < w - 4; x++) p.set(x, y, x < 7 ? wall[0] : x > w - 9 || y < 30 ? wall[2] : f.wall === 'board' ? (x % 8 === 0 ? wall[2] : wall[1]) : f.wall === 'stone' && (y % 8 === 0 || (x + (Math.floor(y / 8) % 2) * 7) % 14 === 0) ? wall[2] : wall[1]);
  if (f.wall === 'cream') { for (const x of [4, w - 8]) p.rect(x, 24, 4, FACE_H - 24, C.wood3).rect(x, 24, 1, FACE_H - 24, C.wood2); p.rect(4, 48, w - 8, 3, C.wood3).rect(4, 48, w - 8, 1, C.wood2); }
  // The roof goes up into the dark.
  for (let y = 0; y < 27; y++) for (let x = 0; x < w; x++) { const n = Math.floor(y / 6); if (y === 26) { p.set(x, y, roof[2]); continue; } p.set(x, y, y < 7 && bayer(x, y) > y / 7 ? null : y % 6 === 5 || (x + (n % 2) * 5) % 10 === 0 ? roof[2] : f.roof === 'thatch' ? (r() < 0.25 ? roof[0] : roof[1]) : y % 6 === 0 && y > 12 ? roof[0] : roof[1]); }
  // Snow on the roof, thick at the edge, and hanging over it a little.
  if (f.snow) for (let x = 0; x < w; x++) { const d = Math.round(9 + Math.sin(x * 0.17 + f.w) * 3 + Math.sin(x * 0.41) * 1.5); for (let y = 4; y < 27; y++) if (y > 27 - d || bayer(x, y) < 0.3 + (y - 4) / 40) if (p.get(x, y)) p.set(x, y, y > 25 ? C.frost2 : y > 23 ? C.frost0 : '#ffffff'); if (x % 9 === 4) for (let j = 0; j < 3 + ((x * 7) % 5); j++) p.set(x, 27 + j, j < 2 ? '#ffffff' : C.frost1); }
  p.rect(4, FACE_H - 5, w - 8, 5, C.cream4).rect(4, FACE_H - 5, w - 8, 1, C.cream3);
  const dx = f.door * TILE + 12;
  const paint = { red: [C.coral, C.imp1, C.imp2], blue: [C.blue0, C.blue1, C.blue2], green: [C.slime1, C.slime2, C.slime3], plain: [C.wood1, C.wood2, C.wood3], barn: [C.wood1, C.wood2, C.wood3] }[f.paint];
  const half = f.paint === 'barn' ? 20 : 11;
  p.rect(dx - half - 3, 39, half * 2 + 6, FACE_H - 39, C.ink).rect(dx - half - 2, 40, half * 2 + 4, FACE_H - 40, C.wood3).rect(dx - half - 2, 40, half * 2 + 4, 2, C.wood1);
  p.rect(dx - half, 43, half * 2, FACE_H - 43, paint[1]).rect(dx - half, 43, 3, FACE_H - 43, paint[0]).rect(dx + half - 4, 43, 4, FACE_H - 43, paint[2]);
  if (f.paint === 'barn') { p.line(dx - half, 44, dx - 1, FACE_H - 3, C.cream2).line(dx - 1, 44, dx - half, FACE_H - 3, C.cream2).line(dx, 44, dx + half - 1, FACE_H - 3, C.cream2).line(dx + half - 1, 44, dx, FACE_H - 3, C.cream2).rect(dx - 1, 43, 2, FACE_H - 43, C.ink); }
  else p.rect(dx - 7, 48, 13, 12, paint[2]).rect(dx - 6, 49, 11, 10, paint[1]).rect(dx - 7, 64, 13, 13, paint[2]).rect(dx - 6, 65, 11, 11, paint[1]).rect(dx + 5, 62, 2, 3, C.gold1);
  p.rect(dx - half - 2, FACE_H - 3, half * 2 + 4, 3, C.cream3);
  for (const [i, t] of f.panes.entries()) {
    const x = Math.round(t * TILE + 12);
    const on = !!f.lamp && i === 0;
    p.rect(x - 10, 52, 20, 19, C.ink).rect(x - 9, 53, 18, 17, C.wood3);
    if (f.boarded && !on) { p.rect(x - 8, 54, 16, 15, C.night0); for (const y of [55, 61, 66]) p.rect(x - 9, y, 18, 3, C.wood2).rect(x - 9, y, 18, 1, C.wood1); continue; }
    p.rect(x - 8, 54, 16, 15, on ? C.gold2 : C.night0);
    // A lantern standing on the sill.
    if (on) p.ball(x, 62, 8, 8, [C.gold0, C.gold1, C.gold2]).rect(x - 3, 58, 6, 10, C.ink).rect(x - 2, 60, 4, 7, C.gold0).rect(x - 1, 62, 2, 4, '#ffffff').rect(x - 1, 56, 2, 2, C.ink);
    else p.line(x - 6, 65, x + 2, 56, C.night1).line(x - 3, 67, x + 6, 57, C.night1);
    p.rect(x - 1, 54, 1, 15, C.wood3).rect(x - 8, 61, 16, 1, on ? C.gold3 : C.wood3).rect(x - 11, 70, 22, 3, C.wood2).rect(x - 11, 70, 22, 1, C.wood1);
  }
  return p;
}

/** The way into a stronghold, or what is left of it. */
export const PORTAL = { w: 120, h: 132 };
export function drawPortal(region: number, broken: boolean): Px {
  const p = new Px(PORTAL.w, PORTAL.h);
  const s = [[C.cream2, C.cream3, C.cream4, C.night1], [C.frost0, C.frost1, C.frost2, C.frost4], [C.sand1, C.sand2, C.sand3, C.sand4], [C.royal0, C.royal1, C.royal2, C.royal4]][region];
  const flag = [C.imp1, C.blue1, C.glass2, C.lord1][region];
  const r = makeRng(region + 5);
  for (const x0 of [0, 92]) for (let y = 14; y < PORTAL.h; y++) for (let i = 0; i < 28; i++) p.set(x0 + i, y, y % 9 === 0 || (i + (Math.floor(y / 9) % 2) * 7) % 14 === 0 ? s[3] : i < 5 ? s[0] : i > 21 ? s[2] : s[1]);
  for (const x0 of [0, 92]) { p.rect(x0 - 2, 8, 32, 8, s[1]).rect(x0 - 2, 8, 32, 2, s[0]); for (const i of [0, 11, 22]) p.rect(x0 + i, 0, 7, 9, s[1]).rect(x0 + i, 0, 7, 2, s[0]); }
  p.rect(28, 30, 64, 102, s[2]);
  for (let y = 30; y < 60; y += 9) p.rect(28, y, 64, 1, s[3]);
  p.ball(60, 76, 29, 30, [C.ink]).rect(31, 76, 58, 56, C.ink);
  if (!broken) {
    for (let x = 34; x < 88; x += 9) for (let y = 48; y < 132; y++) if (p.get(x, y) === C.ink && (x - 60) ** 2 / 676 + Math.min(0, y - 76) ** 2 / 729 < 1) p.rect(x, y, 3, 1, C.steel2).set(x, y, C.steel1);
    for (const y of [70, 92, 114]) p.rect(32, y, 56, 3, C.steel3).rect(32, y, 56, 1, C.steel1);
  } else {
    // It came down in the night, and nobody has swept.
    for (let x = 28; x < 92; x++) p.rect(x, 26, 1, 14 + Math.round(Math.abs(Math.sin(x * 0.31)) * 12), null);
    for (let k = 0; k < 9; k++) { const x = 30 + r() * 48; const q = 5 + r() * 6; p.rect(x, 132 - q, q * 1.3, q, s[1 + (k % 2)]).rect(x, 132 - q, q * 1.3, 1, s[0]); }
  }
  for (const x of [9, 101]) { p.rect(x, 26, 12, 30, flag).rect(x, 26, 12, 2, C.gold1).rect(x + 9, 28, 3, 28, C.ink); for (let i = 0; i < 6; i++) p.rect(x + i, 56 - i, 12 - i * 2, 1, flag); p.ball(x + 6, 40, 3, 3, [C.gold1]); }
  return p.outline(C.ink);
}
