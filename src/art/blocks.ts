import type { Material } from '../sim/defs';
import { makeRng } from '../sim/rng';
import { C } from './palette';
import { Px, bayer } from './px';

interface Theme {
  stone: [string, string, string, string]; // light, base, shade, mortar
  wood: [string, string, string, string];
  roof: [string, string, string, string];
  plaster: [string, string];
  banner: [string, string, string];
  pane: string;
}
export const THEMES: Theme[] = [
  { stone: [C.cream0, C.cream1, C.cream2, C.cream3], wood: [C.wood0, C.wood1, C.wood2, C.wood3], roof: [C.blue0, C.blue1, C.blue2, C.blue3], plaster: [C.cream0, C.cream1], banner: [C.blue1, C.blue2, C.gold1], pane: C.butter },
  { stone: [C.frost0, C.frost1, C.frost2, C.frost3], wood: [C.cream2, C.cream3, C.cream4, C.night1], roof: [C.glass0, C.glass1, C.glass2, C.glass3], plaster: [C.frost0, C.frost1], banner: [C.glass2, C.glass3, C.frost0], pane: C.gold0 },
  { stone: [C.sand0, C.sand1, C.sand2, C.sand3], wood: [C.fur0, C.fur1, C.fur2, C.sand4], roof: [C.imp0, C.imp1, C.imp2, C.imp3], plaster: [C.sand0, C.sand1], banner: [C.imp1, C.imp2, C.gold1], pane: C.imp0 },
  { stone: [C.royal0, C.royal1, C.royal2, C.royal3], wood: [C.wood1, C.wood2, C.wood3, C.night0], roof: [C.gold0, C.gold1, C.gold2, C.gold3], plaster: [C.royal0, C.royal1], banner: [C.blue1, C.blue2, C.gold1], pane: C.butter },
];

function window_(p: Px, x: number, y: number, w: number, h: number, t: Theme): void {
  p.rect(x - 1, y + 1, w + 2, h, t.stone[3]).rect(x, y, w, 1, t.stone[3]).rect(x - 1, y + h + 1, w + 2, 1, t.stone[0]);
  for (let j = 1; j <= h; j++) p.rect(x, y + j, w, 1, j < h * 0.4 ? C.gold1 : t.pane);
  p.set(x, y + 1, t.stone[3]).set(x + w - 1, y + 1, t.stone[3]);
  p.rect(x + (w >> 1), y + 1, 1, h, C.ink).rect(x, y + (h >> 1) + 1, w, 1, C.ink);
}
function banner(p: Px, x: number, y: number, w: number, h: number, t: Theme): void {
  const [a, b, c] = t.banner;
  p.rect(x - 1, y, w + 2, 1, C.gold2).rect(x, y + 1, w, h, a).rect(x + w - 2, y + 1, 2, h, b).rect(x, y + h - 2, w, 1, c);
  const m = x + (w >> 1);
  p.rect(m - 1, y + (h >> 1) - 2, 2, 5, c).rect(m - 2, y + (h >> 1) - 1, 4, 3, c);
  p.rect(m - 1, y + h, 2, 1, null).rect(x, y + h, 1, 1, b);
}

function stone(p: Px, w: number, h: number, t: Theme, variant: number, r: () => number): void {
  const [hi, mid, lo, mortar] = t.stone;
  const course = h >= 24 && w >= 24 ? 10 : 8;
  const len = course === 10 ? 18 : 14;
  for (let y = 0, row = variant; y < h; y += course, row++) {
    for (let x = row % 2 ? -(len >> 1) : 0; x < w; x += len) {
      const tone = r();
      const x0 = Math.max(0, x);
      p.rect(x0, y, Math.min(x + len, w) - x0, course, tone < 0.2 ? lo : tone > 0.88 ? hi : mid);
      p.rect(x0 + 1, y + 1, Math.min(x + len, w) - x0 - 2, 1, hi).rect(x, y, 1, course, mortar);
      if (r() < 0.45) p.rect(x + 4 + Math.floor(r() * (len - 7)), y + 4, 2, 1, lo);
    }
    p.rect(0, y + course - 1, w, 1, mortar);
  }
  p.rect(w - 2, 0, 1, h, lo);
  if (w >= 24 && h >= 28) {
    const wh = Math.min(16, h - 14);
    const count = w >= 60 ? 2 : 1;
    for (let i = 0; i < count; i++) {
      const cx = Math.round((w * (i * 2 + 1)) / (count * 2));
      if ((variant + i) % 3 === 1) banner(p, cx - 5, 4, 10, Math.min(24, h - 8), t);
      else if ((variant + i) % 3 === 0) window_(p, cx - 4, Math.round((h - wh) / 2) - 1, 8, wh, t);
      else { p.rect(cx - 1, (h >> 1) - 6, 2, 12, C.ink).rect(cx - 3, (h >> 1) - 1, 6, 2, C.ink); }
    }
  }
}

function wood(p: Px, w: number, h: number, t: Theme, r: () => number): void {
  const [hi, mid, lo, dark] = t.wood;
  if (w >= 24 && h >= 24) { // timber framing with plaster infill
    p.rect(0, 0, w, h, t.plaster[1]);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (bayer(x, y) < 0.16 + (y / h) * 0.12) p.set(x, y, t.plaster[0]);
    const bar = (x0: number, y0: number, x1: number, y1: number) => { for (let k = 0; k < 4; k++) p.line(x0 + (x0 === x1 ? k : 0), y0 + (x0 === x1 ? 0 : k), x1 + (x0 === x1 ? k : 0), y1 + (x0 === x1 ? 0 : k), k === 0 ? hi : k === 3 ? dark : k === 1 ? mid : lo); };
    const n = Math.max(1, Math.round(w / 40));
    for (let i = 0; i < n; i++) {
      const [a, b] = [(i * w) / n, ((i + 1) * w) / n];
      if (i % 2) bar(a, h - 5, b, 1); else bar(a, 1, b, h - 5);
      if (i) bar(Math.round(a) - 2, 0, Math.round(a) - 2, h - 1);
    }
    bar(0, 0, w - 1, 0); bar(0, h - 4, w - 1, h - 4); bar(0, 0, 0, h - 1); bar(w - 4, 0, w - 4, h - 1);
    if (w >= 40 && h >= 32) { p.rect((w >> 1) - 6, (h >> 1) - 7, 12, 13, dark).rect((w >> 1) - 4, (h >> 1) - 5, 8, 9, t.pane).rect(w >> 1, (h >> 1) - 5, 1, 9, dark).rect((w >> 1) - 4, (h >> 1) - 1, 8, 1, dark); }
    return;
  }
  const wide = w >= h;
  const [len, thick] = wide ? [w, h] : [h, w];
  const put = (a: number, b: number, c: string) => (wide ? p.set(a, b, c) : p.set(b, a, c));
  for (let b = 0; b < thick; b++) for (let a = 0; a < len; a++) put(a, b, b <= 1 ? hi : b >= thick - 2 ? lo : mid);
  for (let k = 0; k < len / 7; k++) {
    const a = Math.floor(r() * len);
    const b = 2 + Math.floor(r() * Math.max(1, thick - 4));
    const n = 3 + Math.floor(r() * 8);
    for (let i = 0; i < n; i++) if (a + i < len) put(a + i, b, lo);
  }
  for (const a of [3, len - 4]) put(a, Math.floor(thick / 2), dark);
  if (thick >= 10 && len >= 40) for (const a of [6, len - 9]) for (let b = 1; b < thick - 1; b++) { put(a, b, C.steel2); put(a + 1, b, C.steel1); put(a + 2, b, C.steel3); }
}

export type Shape = 'box' | 'roof' | 'ball';

export function drawBlock(mat: Material, w: number, h: number, stage: 0 | 1 | 2, variant: number, region = 0, shape?: Shape): Px {
  w = Math.max(3, Math.round(w));
  h = Math.max(3, Math.round(h));
  const p = new Px(w, h);
  const t = THEMES[region] ?? THEMES[0];
  const r = makeRng(variant * 977 + w * 31 + h);
  const roof = shape === 'roof' || (mat === 'roof' && !shape);
  if (shape === 'ball') {
    const [cx, cy, rx, ry] = [(w - 1) / 2, (h - 1) / 2, (w - 1) / 2, (h - 1) / 2];
    if (mat === 'balloon') {
      const set = region === 2 ? [[C.imp0, C.imp1, C.imp2, C.imp3], [C.cream0, C.cream0, C.cream1, C.cream3]] : [[C.blue0, C.blue1, C.blue2, C.blue3], [C.gold0, C.gold1, C.gold1, C.gold2]];
      const a = new Px(w, h).ball(cx, cy, rx, ry, set[0], 0.5);
      const b = new Px(w, h).ball(cx, cy, rx, ry, set[1], 0.5);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const ny = (y - cy) / ry;
        const u = (x - cx) / (rx * Math.sqrt(Math.max(0.06, 1 - ny * ny)));
        p.set(x, y, Math.floor((Math.asin(Math.max(-1, Math.min(1, u))) / Math.PI) * 6 + 9 + variant) % 2 ? a.get(x, y) : b.get(x, y));
      }
      p.rect(cx - rx * 0.45, cy - ry * 0.55, Math.max(2, rx * 0.25), Math.max(2, ry * 0.18), '#ffffff');
      p.rect(cx - 2, h - 4, 5, 3, C.gold2);
    } else {
      const [hi, mid, lo] = mat === 'chassis' || mat === 'iron' ? [C.steel1, C.steel2, C.steel3] : t.wood;
      p.ellipse(cx, cy, rx, ry, mid).ellipse(cx, cy, rx - 1.5, ry - 1.5, hi).ellipse(cx, cy, rx - 3, ry - 3, C.night0);
      for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI + 0.3; const [dx, dy] = [Math.cos(a) * (rx - 2), Math.sin(a) * (ry - 2)]; p.line(cx - dx, cy - dy, cx + dx, cy + dy, mid).line(cx - dx, cy - dy + 1, cx + dx, cy + dy + 1, lo); }
      p.ball(cx, cy, Math.max(2, rx * 0.28), Math.max(2, ry * 0.28), [C.gold0, C.gold1, C.gold2]);
    }
  } else if (roof) {
    const [hi, mid, lo, dark] = mat === 'roof' ? t.roof : mat === 'wood' ? t.wood : mat === 'ice' ? [C.frost0, C.glass1, C.frost2, C.frost3] : t.stone;
    for (let y = 0; y < h; y++) {
      const half = 5 + ((w / 2 - 5) * y) / Math.max(1, h - 1);
      for (let x = Math.ceil(w / 2 - half); x < w / 2 + half; x++) {
        const row = Math.floor(y / 5);
        const u = (((x + row * 4) % 8) + 8) % 8;
        const v = y % 5;
        p.set(x, y, v === 4 || (v === 3 && (u === 0 || u === 7)) ? dark : v === 0 ? hi : x > w * 0.62 ? lo : mid);
      }
    }
    if (w >= 60 && h >= 28) { // dormer window
      const [cx, cy] = [w >> 1, h - 15];
      p.rect(cx - 7, cy, 14, 12, C.ink).rect(cx - 5, cy + 1, 10, 10, t.pane).rect(cx, cy + 1, 1, 10, C.ink).rect(cx - 5, cy + 5, 10, 1, C.ink);
      for (let i = 0; i < 6; i++) p.rect(cx - 3 - i, cy - 6 + i, 6 + i * 2, 1, i ? mid : hi);
    }
  } else if (mat === 'wood' || mat === 'balloon') wood(p, w, h, t, r);
  else if (mat === 'stone' || mat === 'roof') stone(p, w, h, t, variant, r);
  else if (mat === 'glass') {
    const sets = [[C.glass1, C.glass2, C.coral, C.gold1, C.glass1, C.blue1], [C.frost1, C.glass1, C.lord0, C.frost2, C.glass2, C.blue0], [C.gold1, C.imp0, C.coral, C.glass1, C.gold0, C.imp1], [C.lord0, C.blue1, C.gold1, C.rose, C.blue0, C.lord1]];
    const panes = sets[region] ?? sets[0];
    if (w >= 20 && h >= 20) { // rose window
      const [cx, cy] = [(w - 1) / 2, (h - 1) / 2];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const d = Math.hypot(x - cx, y - cy);
        const a = Math.floor(((Math.atan2(y - cy, x - cx) + Math.PI) / (Math.PI * 2)) * 8);
        const ring = Math.floor(d / 6);
        p.set(x, y, Math.floor(d) % 6 === 5 ? C.ink : panes[(a + ring * 2 + variant) % 6]);
        if ((x + y) % 14 === 4) p.set(x, y, C.glass0);
      }
      for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI; p.line(cx - Math.cos(a) * w, cy - Math.sin(a) * h, cx + Math.cos(a) * w, cy + Math.sin(a) * h, C.ink); }
      p.ellipse(cx, cy, 2.5, 2.5, C.gold0);
    } else for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const [along, across, size] = h >= w ? [y, x, w] : [x, y, h];
      const right = across >= size / 2;
      const k = Math.floor((along + (right ? 5 : 0)) / 10) + (right ? 3 : 0) + variant;
      p.set(x, y, (along + (right ? 5 : 0)) % 10 === 0 ? C.ink : (x + y) % 10 === 4 ? C.glass0 : panes[k % 6]);
    }
  } else if (mat === 'ice') {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const v = (x + y + variant * 9) % 26;
      p.set(x, y, v < 4 ? '#ffffff' : v < 6 ? C.frost0 : bayer(x, y) < (y / h) * 0.7 ? C.frost2 : C.frost1);
    }
    p.rect(0, 0, w, 2, C.frost0).rect(0, h - 2, w, 1, C.frost3).rect(w - 2, 0, 1, h, C.frost2);
    for (let k = 0; k < (w * h) / 260; k++) p.rect(3 + r() * (w - 6), 4 + r() * (h - 8), 2, 2, C.glass0);
  } else if (mat === 'iron') {
    p.rect(0, 0, w, h, C.steel3).rect(0, 0, w, 3, C.steel1).rect(0, 0, 3, h, C.steel2).rect(0, h - 3, w, 2, C.night1).rect(w - 3, 0, 2, h, C.night1);
    for (let y = 3; y < h - 3; y++) for (let x = 3; x < w - 3; x++) if ((x * 3 + y * 7 + variant) % 23 === 0) p.set(x, y, C.steel2);
    for (let x = 4; x < w - 3; x += 9) for (const y of h > 12 ? [4, h - 6] : [h >> 1]) p.rect(x, y, 2, 2, C.steel0).set(x + 1, y + 1, C.steel2);
    if (h > 26) for (const x of [4, w - 6]) for (let y = 12; y < h - 8; y += 9) p.rect(x, y, 2, 2, C.steel0);
    if (w >= 30 && h >= 24) for (let k = 0; k < 3; k++) p.line(9 + k, h - 9, w - 11 + k, 8, k === 1 ? C.steel2 : C.night1);
  } else if (mat === 'gold') {
    p.rect(0, 0, w, h, C.gold2);
    for (let y = h - 6, row = variant; y > -6; y -= 6, row++) for (let x = row % 2 ? -6 : 0; x < w; x += 12) {
      p.rect(x, y, 11, 5, C.gold1).rect(x + 1, y, 9, 1, C.gold0).rect(x, y + 4, 11, 1, C.gold3).rect(x + 4, y + 2, 3, 1, C.gold2);
    }
    for (let k = 0; k < Math.max(1, (w * h) / 220); k++) { const [x, y] = [3 + Math.floor(r() * (w - 6)), 3 + Math.floor(r() * (h - 6))]; p.rect(x - 1, y, 3, 1, '#ffffff').rect(x, y - 1, 1, 3, '#ffffff'); }
  } else if (mat === 'ward') {
    // A faceted crystal; its silhouette tapers but fills most of the box.
    const cx = (w - 1) / 2;
    for (let y = 0; y < h; y++) {
      const v = y / (h - 1);
      const half = Math.min(1, 0.35 + v * 2.4, 0.35 + (1 - v) * 3.4) * (w / 2);
      for (let x = Math.ceil(cx - half); x <= cx + half; x++) {
        const u = (x - cx) / half;
        const facet = u < -0.45 ? 1 : u < 0.1 ? 0 : u < 0.6 ? 2 : 3;
        p.set(x, y, [C.glow, C.lord0, C.lord1, C.lord2][Math.min(3, facet + (v > 0.7 && bayer(x, y) > 0.5 ? 1 : 0))]);
      }
    }
    p.line(cx - w * 0.2, h * 0.15, cx - w * 0.12, h * 0.8, '#ffffff').ball(cx, h / 2, Math.min(4, w / 4), Math.min(5, h / 5), ['#ffffff', C.gold0, C.gold1]);
  } else if (mat === 'chassis') {
    p.rect(0, 0, w, h, C.steel3).rect(0, 0, w, 2, C.steel1).rect(0, h - 3, w, 3, C.night0);
    for (let x = 0; x < w; x++) for (let y = 3; y < Math.min(9, h - 3); y++) p.set(x, y, (x + y) % 12 < 6 ? C.gold1 : C.ink);
    if (h >= 18) for (let x = 14; x < w - 8; x += 30) {
      const cy = 9 + (h - 12) / 2;
      const gr = Math.min(8, (h - 13) / 2);
      for (let a = 0; a < 8; a++) p.rect(x + Math.cos((a / 8) * 6.283) * gr - 1, cy + Math.sin((a / 8) * 6.283) * gr - 1, 3, 3, C.steel1);
      p.ball(x, cy, gr - 1, gr - 1, [C.steel0, C.steel1, C.steel2, C.steel3]).ellipse(x, cy, 1.5, 1.5, C.ink);
    }
    for (let x = 4; x < w; x += 15) p.rect(x, h - 6, 2, 2, C.steel1);
  } else {
    p.rect(1, 0, w - 2, h, C.imp1).rect(0, 2, w, h - 4, C.imp1).rect(2, 1, 2, h - 2, C.imp0).rect(w - 4, 1, 3, h - 2, C.imp2);
    p.rect(0, 3, w, 2, C.steel2).rect(0, h - 5, w, 2, C.steel2).set(2, 3, C.steel0).set(2, h - 5, C.steel0);
    p.art((w >> 1) - 2, (h >> 1) - 2, ['..y..', '.yy..', 'yyyyy', '..yy.', '..y..'], { y: C.gold1 });
  }
  if (stage && mat !== 'chassis') p.crack(stage, variant + w * 3 + h * 5, mat === 'glass' || mat === 'ward' ? '#ffffff' : mat === 'ice' ? C.frost4 : C.ink);
  const edge: number[] = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (p.get(x, y) && (!p.get(x - 1, y) || !p.get(x + 1, y) || !p.get(x, y - 1) || !p.get(x, y + 1))) edge.push(y * w + x);
  }
  for (const i of edge) p.data[i] = mat === 'ice' ? C.frost4 : C.ink;
  return p;
}

export const DEBRIS_COLORS: Record<Material, string[]> = {
  wood: [C.wood0, C.wood1, C.wood2],
  stone: [C.cream0, C.cream1, C.cream2],
  glass: [C.glass0, C.glass1, C.coral, C.gold1],
  roof: [C.blue0, C.blue1, C.blue2],
  keg: [C.imp1, C.steel2, C.wood1],
  ice: ['#ffffff', C.frost1, C.frost2],
  iron: [C.steel1, C.steel2, C.steel3],
  gold: [C.gold0, C.gold1, C.gold2],
  balloon: [C.imp0, C.imp1, C.gold1],
  ward: [C.glow, C.lord0, C.lord1],
  chassis: [C.steel1, C.steel2, C.steel3],
};

/** One chip of rubble. */
export function drawChip(mat: Material, variant: number): Px {
  const r = makeRng(variant * 131 + mat.length);
  const w = 3 + Math.floor(r() * 4);
  const h = mat === 'wood' || mat === 'balloon' ? 2 + Math.floor(r() * 2) : 3 + Math.floor(r() * 3);
  const [hi, mid, lo] = DEBRIS_COLORS[mat];
  const p = new Px(w + 2, h + 2).rect(1, 1, w, h, variant % 2 ? mid : hi).rect(1, h, w, 1, lo);
  if (mat !== 'wood') p.set(1, 1, null).set(w, h, null);
  return p.outline(C.ink);
}
