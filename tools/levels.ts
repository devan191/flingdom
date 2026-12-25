/**
 * Draws every fortress and checks that it stands.
 * node tools/.out/levels/levels.js sheet|stand [region]
 */
import { writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';
import type { Blueprint } from '../src/sim/blueprint';
import { FOES } from '../src/sim/defs';
import { ARCHITECTURES, buildFortress, type Arch, type FortKind } from '../src/levels';
import { standTest } from '../src/levels/stability';

const [mode = 'sheet', regionArg] = process.argv.slice(2);
const COLORS: Record<string, number> = {
  wood: 0xcb7d43, stone: 0xecdabb, glass: 0xf08fb0, roof: 0x5285e6, keg: 0xee473f, ice: 0x8ae6f0, iron: 0x7580aa,
  gold: 0xffcf3f, balloon: 0xe06cc0, ward: 0xd79bff, chassis: 0x464c78,
};

class Canvas {
  readonly px: Uint8Array;
  constructor(readonly w: number, readonly h: number) { this.px = new Uint8Array(w * h * 3).fill(0x3a); }
  set(x: number, y: number, c: number): void {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    this.px.set([c >> 16, (c >> 8) & 255, c & 255], (y * this.w + x) * 3);
  }
  save(file: string): void {
    const raw = Buffer.alloc(this.h * (this.w * 3 + 1));
    for (let y = 0; y < this.h; y++) Buffer.from(this.px.buffer, y * this.w * 3, this.w * 3).copy(raw, y * (this.w * 3 + 1) + 1);
    const chunk = (type: string, data: Buffer) => {
      const body = Buffer.concat([Buffer.from(type), data]);
      const out = Buffer.alloc(body.length + 8);
      out.writeUInt32BE(data.length, 0); body.copy(out, 4); out.writeUInt32BE(crc32(body), body.length + 4);
      return out;
    };
    const head = Buffer.alloc(13);
    head.writeUInt32BE(this.w, 0); head.writeUInt32BE(this.h, 4); head.set([8, 2, 0, 0, 0], 8);
    writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
  }
}

function draw(c: Canvas, b: Blueprint, ox: number, oy: number, k: number): void {
  for (let x = 0; x < 1000 * k; x++) c.set(ox + x, oy + 1, 0x5d8f4e);
  for (const p of b.pieces) {
    const [w, h] = [Math.round(p.w * k), Math.round(p.h * k)];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const u = (i + 0.5) / w - 0.5;
      const v = (j + 0.5) / h;
      if (p.shape === 'roof' && Math.abs(u) > 0.5 - (0.5 - 5 / p.w) * v) continue;
      if (p.shape === 'ball' && u * u + (v - 0.5) ** 2 > 0.25) continue;
      const edge = i === 0 || j === 0;
      c.set(ox + p.x * k + i, oy - p.y * k - j, edge ? 0x1a1026 : COLORS[p.mat]);
    }
  }
  for (const j of b.joints) for (let t = 0; t <= 1; t += 0.02) c.set(ox + (j.ax + (j.bx - j.ax) * t) * k, oy - (j.ay + (j.by - j.ay) * t) * k, 0xffffff);
  for (const f of b.foes) {
    const d = FOES[f.kind];
    for (let j = 0; j < d.h * k; j++) for (let i = 0; i < d.w * k; i++) c.set(ox + (f.x - d.w / 2) * k + i, oy - f.y * k - j, d.boss ? 0xff00ff : 0x20ff40);
  }
}

const cases = (a: Arch): { region: number; depth: number; kind: FortKind; seed: number }[] => {
  const kind = a.kinds[0];
  const out = a.regions.flatMap((region) => [0, 3, 7].flatMap((depth) => [11, 12, 13].map((s) => ({ region, depth, kind, seed: s * 101 + depth }))));
  if (a.kinds.includes('elite')) for (const region of a.regions) out.push({ region, depth: 7, kind: 'elite', seed: 77 }, { region, depth: 4, kind: 'elite', seed: 78 });
  return out;
};

const chosen = ARCHITECTURES.filter((a) => regionArg === undefined || a.regions[0] === Number(regionArg));
const iters: [number, number] = process.argv[4] ? [Number(process.argv[4]), Number(process.argv[5])] : [8, 4];
if (mode === 'stand') {
  for (const a of chosen) {
    let bad = 0;
    let line = '';
    const counts: number[] = [];
    let slow = 0;
    const all = cases(a);
    for (const q of all) {
      const b = buildFortress(a, { ...q, difficulty: 1 });
      const s = standTest(b, 6, 1, iters);
      counts.push(b.pieces.length);
      slow = Math.max(slow, s.ms);
      if (s.drift > (b.special === 'airship' ? 30 : 5) || (s.side > 3 && b.special !== 'airship') || s.tilt > (b.special === 'airship' ? 0.12 : 0.05)) {
        if (!bad++) line = `  r${q.region} d${q.depth} ${q.kind} seed ${q.seed}: drift ${s.drift.toFixed(1)} side ${s.side.toFixed(1)} tilt ${s.tilt.toFixed(2)} ${s.worst}`;
      }
    }
    console.log(`${bad ? 'BAD' : 'ok '} ${a.id} ${bad}/${all.length} pieces ${Math.min(...counts)}-${Math.max(...counts)} slowest ${slow.toFixed(0)}ms${line}`);
  }
} else {
  const k = 0.5;
  const cw = 500;
  const ch = 270;
  const sheet = new Canvas(cw * 3, ch * chosen.length);
  chosen.forEach((a, row) => {
    const region = a.regions[0];
    const kinds: [FortKind, number, number][] = [[a.kinds[0], 0, 5], [a.kinds[0], 4, 6], [a.kinds.includes('elite') ? 'elite' : a.kinds[0], 7, 7]];
    kinds.forEach(([kind, depth, seed], i) => {
      const b = buildFortress(a, { region, depth, kind, seed: seed * 991, difficulty: 1 });
      draw(sheet, b, i * cw + 6, (row + 1) * ch - 8, k);
      console.log(`${a.id} ${kind} d${depth}: ${b.pieces.length} pieces ${Math.round(b.width)}x${Math.round(b.height)} foes ${b.foes.length}`);
    });
  });
  sheet.save(`tools/.out/levels-${regionArg ?? 'all'}.png`);
}
