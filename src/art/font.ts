import { C } from './palette';
import { Px } from './px';

/** Hand-drawn 5x7 capitals: seven rows of five bits each. */
const GLYPHS: Record<string, number[]> = {
  A: [14, 17, 17, 31, 17, 17, 17], B: [30, 17, 17, 30, 17, 17, 30], C: [14, 17, 16, 16, 16, 17, 14],
  D: [30, 17, 17, 17, 17, 17, 30], E: [31, 16, 16, 30, 16, 16, 31], F: [31, 16, 16, 30, 16, 16, 16],
  G: [14, 17, 16, 23, 17, 17, 15], H: [17, 17, 17, 31, 17, 17, 17], I: [14, 4, 4, 4, 4, 4, 14],
  J: [7, 2, 2, 2, 2, 18, 12], K: [17, 18, 20, 24, 20, 18, 17], L: [16, 16, 16, 16, 16, 16, 31],
  M: [17, 27, 21, 21, 17, 17, 17], N: [17, 17, 25, 21, 19, 17, 17], O: [14, 17, 17, 17, 17, 17, 14],
  P: [30, 17, 17, 30, 16, 16, 16], Q: [14, 17, 17, 17, 21, 18, 13], R: [30, 17, 17, 30, 20, 18, 17],
  S: [15, 16, 16, 14, 1, 1, 30], T: [31, 4, 4, 4, 4, 4, 4], U: [17, 17, 17, 17, 17, 17, 14],
  V: [17, 17, 17, 17, 17, 10, 4], W: [17, 17, 17, 21, 21, 21, 10], X: [17, 17, 10, 4, 10, 17, 17],
  Y: [17, 17, 10, 4, 4, 4, 4], Z: [31, 1, 2, 4, 8, 16, 31],
  0: [14, 17, 19, 21, 25, 17, 14], 1: [4, 12, 4, 4, 4, 4, 14], 2: [14, 17, 1, 2, 4, 8, 31],
  3: [31, 2, 4, 2, 1, 17, 14], 4: [2, 6, 10, 18, 31, 2, 2], 5: [31, 16, 30, 1, 1, 17, 14],
  6: [6, 8, 16, 30, 17, 17, 14], 7: [31, 1, 2, 4, 8, 8, 8], 8: [14, 17, 17, 14, 17, 17, 14],
  9: [14, 17, 17, 15, 1, 2, 12],
  '.': [0, 0, 0, 0, 0, 12, 12], ',': [0, 0, 0, 0, 12, 4, 8], '!': [4, 4, 4, 4, 4, 0, 4],
  '?': [14, 17, 1, 2, 4, 0, 4], ':': [0, 12, 12, 0, 12, 12, 0], "'": [4, 4, 8, 0, 0, 0, 0],
  '-': [0, 0, 0, 14, 0, 0, 0], '+': [0, 4, 4, 31, 4, 4, 0], '/': [1, 1, 2, 4, 8, 16, 16],
  '(': [2, 4, 8, 8, 8, 4, 2], ')': [8, 4, 2, 2, 2, 4, 8], '%': [24, 25, 2, 4, 8, 19, 3],
  '&': [12, 18, 20, 8, 21, 18, 13], '"': [10, 10, 0, 0, 0, 0, 0], '*': [0, 17, 10, 4, 10, 17, 0],
  ';': [0, 12, 12, 0, 12, 4, 8], '=': [0, 0, 31, 0, 31, 0, 0], '<': [2, 4, 8, 16, 8, 4, 2], '>': [8, 4, 2, 1, 2, 4, 8],
  '[': [14, 8, 8, 8, 8, 8, 14], ']': [14, 2, 2, 2, 2, 2, 14], '#': [10, 10, 31, 10, 31, 10, 10], '$': [4, 15, 20, 14, 5, 30, 4],
  _: [0, 0, 0, 0, 0, 0, 31], '|': [4, 4, 4, 4, 4, 4, 4], '@': [14, 17, 23, 21, 23, 16, 14],
};

interface Glyph { x: number; w: number; rows: number[] }
function trim(rows: number[]): Glyph {
  const all = rows.reduce((a, b) => a | b, 0);
  let x = 0;
  while (!((all >> (4 - x)) & 1)) x++;
  let end = 4;
  while (!((all >> (4 - end)) & 1)) end--;
  return { x, w: end - x + 1, rows };
}

export interface FontChar { code: number; x: number; y: number; w: number; h: number; advance: number }
export const FONT_HEIGHT = 9;

/** White letters with an ink outline baked in; tint the text to colour it. */
export function drawFont(): { sheet: Px; chars: FontChar[] } {
  const sheet = new Px(128, 64);
  const chars: FontChar[] = [{ code: 32, x: 126, y: 62, w: 1, h: 1, advance: 4 }];
  let cx = 0;
  let cy = 0;
  for (const [ch, rows] of Object.entries(GLYPHS)) {
    const g = trim(rows);
    const cell = new Px(g.w + 2, FONT_HEIGHT);
    rows.forEach((bits, j) => {
      for (let i = 0; i < g.w; i++) if ((bits >> (4 - g.x - i)) & 1) cell.set(i + 1, j + 1, '#ffffff');
    });
    cell.outline(C.ink, true);
    if (cx + cell.w > 124) { cx = 0; cy += FONT_HEIGHT + 1; }
    sheet.blit(cell, cx, cy);
    chars.push({ code: ch.charCodeAt(0), x: cx, y: cy, w: cell.w, h: cell.h, advance: g.w + 1 });
    cx += cell.w + 1;
  }
  return { sheet, chars };
}

/** The title, in chunky letters that look like they were flung there. */
export function drawLogo(text: string, scale: number): Px {
  const hop = [2, -3, 1, -2, 3, -1, 2, -4];
  const glyphs = [...text].map((ch) => trim(GLYPHS[ch]));
  const width = glyphs.reduce((s, g) => s + (g.w + 1) * scale, 0);
  const face = new Px(width + 16, 7 * scale + 24);
  const ramp = [C.gold0, C.gold0, C.gold1, C.gold1, C.gold2, C.gold2, C.coral];
  let x = 6;
  glyphs.forEach((g, n) => {
    const y = 8 + hop[n % hop.length];
    g.rows.forEach((bits, j) => {
      for (let i = 0; i < g.w; i++) {
        if (!((bits >> (4 - g.x - i)) & 1)) continue;
        face.rect(x + i * scale, y + j * scale, scale, scale, ramp[j]);
        if (!(j && (g.rows[j - 1] >> (4 - g.x - i)) & 1)) face.rect(x + i * scale, y + j * scale, scale, 1, C.cream0);
      }
    });
    x += (g.w + 1) * scale;
  });
  const out = new Px(face.w, face.h);
  for (let d = 6; d >= 1; d--) {
    for (let j = 0; j < face.h; j++) for (let i = 0; i < face.w; i++) if (face.get(i, j)) out.set(i, j + d, d > 4 ? C.imp3 : C.imp2);
  }
  out.blit(face, 0, 0);
  return out.outline(C.ink, true).outline(C.ink);
}
