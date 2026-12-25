/** Draws all art to tools/.out/sheet/*.png so it can be eyeballed. Run: npm run sheet */
import { writeFileSync } from 'node:fs';
import { deflateSync, crc32 } from 'node:zlib';
import { drawFont } from '../src/art/font';
import { Px } from '../src/art/px';
import { LAYERS, drawCamp, drawLayer, type LayerName } from '../src/art/scenery';
import * as S from '../src/art/sprites';
import { drawFloor, drawPeddler, drawScenery, drawWall, FLOOR_H, FLOOR_W, SCENERY, stepping, WALL_H, type Floor, type Scenery } from '../src/art/world';
import { ARENA_H, ARENA_W, GRASS } from '../src/config';
import { LOOKS, PROPS } from '../src/levels/props';
import { catalogue } from '../src/scenes/textures';
import { FOES, type Material } from '../src/sim/defs';
import { RELICS } from '../src/sim/relics';

const OUT = 'tools/.out/sheet/';
function png(name: string, p: Px, scale: number, bg = '#a08aa8'): void {
  const [w, h] = [p.w * scale, p.h * scale];
  const raw = Buffer.alloc(h * (w * 3 + 1));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    raw.writeUIntBE(parseInt((p.get(Math.floor(x / scale), Math.floor(y / scale)) ?? bg).slice(1), 16), y * (w * 3 + 1) + 1 + x * 3, 3);
  }
  const chunk = (type: string, data: Buffer) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0);
    body.copy(out, 4);
    out.writeUInt32BE(crc32(body), body.length + 4);
    return out;
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(w, 0);
  head.writeUInt32BE(h, 4);
  head.set([8, 2, 0, 0, 0], 8);
  writeFileSync(`${OUT}${name}.png`, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
}

const t0 = performance.now();
const all = Object.fromEntries(Object.entries(catalogue()).map(([k, f]) => [k, f()]));
console.log(`${Object.keys(all).length} sprites in ${(performance.now() - t0).toFixed(0)}ms`);
const missing = RELICS.filter((r) => !S.RELIC_ICON_IDS.includes(r.id)).map((r) => r.id);
if (missing.length) console.log('RELICS WITHOUT ART:', missing);

/** Lays sprites out left to right, wrapping. */
function flow(keys: string[], width: number, pad = 3): Px {
  const items = keys.map((k) => { if (!all[k]) throw new Error(`no texture ${k}`); return all[k]; });
  const spots: [Px, number, number][] = [];
  let [x, y, row] = [pad, pad, 0];
  for (const s of items) {
    if (x + s.w + pad > width) { x = pad; y += row + pad; row = 0; }
    spots.push([s, x, y]);
    x += s.w + pad;
    row = Math.max(row, s.h);
  }
  const p = new Px(width, y + row + pad);
  for (const [s, sx, sy] of spots) p.blit(s, sx, sy);
  return p;
}
const keys = Object.keys(all);
const mk = ['slime', 'imp', 'ghost', 'golem', 'bat', 'cinder', 'frost', 'zapp', 'gulp', 'mole', 'bones', 'mimic'];
png('monsters', flow(mk.flatMap((k) => [...['idle', 'blink', 'fly', 'mini'].map((f) => `${k}-${f}`), ...['idle', 'fly'].map((f) => `${k}3-${f}`)]).concat('ghost-phase'), 352), 4);
png('moods', flow(mk.flatMap((k) => ['idle', 'ready', 'hurt', 'happy'].flatMap((f) => [`${k}-${f}`, `${k}3-${f}`])).concat(keys.filter((k) => k.startsWith('emote-'))), 274), 4);
png('heroes', flow(Object.keys(FOES).flatMap((k) => S.FOE_POSES.map((q) => `${k}-${q}`)).concat(keys.filter((k) => k.startsWith('wren'))), 640), 3);
png('keepsakes', flow(keys.filter((k) => k.startsWith('keep-')), 260), 4);
png('lord', flow(keys.filter((k) => k.startsWith('lord-')), 400), 3);
png('engines', flow([...keys.filter((k) => k.startsWith('eng-')), ...['hand-open', 'hand-ready', 'hand-grab', 'mound', 'shield', 'frostlay', 'bone', 'cannonball', 'arrow', 'spark', 'ember', 'sign'], ...keys.filter((k) => /^(void|fire|fireball|puff|coin|flag)-\d/.test(k))], 330), 4);
png('icons', flow([...RELICS.map((r) => `relic-${r.id}`), ...keys.filter((k) => /^(node|icon|frame|heart|crown)-/.test(k)), 'star', 'deed', 'medal'], 300), 4);
png('font', drawFont().sheet, 4);
{
  const { sheet, chars } = drawFont();
  const lines = ['Did you hear that? Something went "THUD" upstairs,', 'and the jug on my shelf quietly jumped. Fix it!', 'pack my box with five dozen liquor jugs (12 & 90%)', 'THE QUICK BROWN FOX: Percy, Wren, Gloam, Quincy'];
  const p = new Px(300, 60);
  lines.forEach((l, j) => { let x = 2; for (const ch of l) { const c = chars.find((q) => q.code === ch.charCodeAt(0))!; for (let b = 0; b < c.h; b++) for (let a = 0; a < c.w; a++) { const v = sheet.get(c.x + a, c.y + b); if (v) p.set(x + a, 2 + j * 13 + b, v); } x += c.advance; } });
  png('words', p, 4);
}
png('logo', all.logo, 2);
for (const k of Object.keys(SCENERY) as Scenery[]) all[`w-${k}`] = drawScenery(k);
Object.assign(all, { 'w-peddler': drawPeddler('idle'), 'w-peddler-talk': drawPeddler('talk'), 'w-step0': stepping(all['lord-idle'], 0), 'w-step1': stepping(all['lord-idle'], 1), 'w-knight0': stepping(all['knight-idle'], 0) });
png('world', flow(Object.keys(all).filter((k) => k.startsWith('w-')), 700, 6), 2);
{
  const p = new Px(FLOOR_W * 3 + 20, (FLOOR_H + 10) * 2 + WALL_H + 10);
  ([0, 1, 2, 3, 'hall', 'kitchen'] as Floor[]).forEach((f, i) => p.blit(drawFloor(f), (i % 3) * (FLOOR_W + 10), Math.floor(i / 3) * (FLOOR_H + 10)));
  (['hall', 'kitchen'] as const).forEach((f, i) => p.blit(drawWall(f), i * (FLOOR_W + 10), (FLOOR_H + 10) * 2));
  png('floors', p, 2);
}

const wall = new Px(620, 400);
for (let r = 0; r < 4; r++) {
  const [ox, oy] = [(r % 2) * 310 + 6, Math.floor(r / 2) * 200 + 6];
  let x = ox;
  const put = (m: Material, w: number, h: number, st: 0 | 1 | 2, v: number, y: number, sh?: S.Shape) => { wall.blit(S.drawBlock(m, w, h, st, v, r, sh), x, y); x += w + 4; };
  put('stone', 64, 48, 0, 0, oy); put('stone', 32, 48, 1, 1, oy); put('stone', 32, 48, 0, 2, oy); put('stone', 16, 40, 2, 0, oy); put('wood', 64, 48, 0, 1, oy); put('wood', 32, 32, 1, 0, oy);
  x = ox;
  put('roof', 80, 40, 0, 0, oy + 52); put('roof', 48, 24, 1, 0, oy + 52); put('ice', 32, 48, 0, 0, oy + 52); put('ice', 16, 40, 2, 1, oy + 52); put('glass', 32, 32, 0, 0, oy + 52); put('glass', 8, 40, 0, 1, oy + 52); put('ward', 20, 34, 0, 0, oy + 52); put('keg', 14, 16, 0, 0, oy + 52);
  x = ox;
  put('iron', 48, 32, 0, 0, oy + 104); put('iron', 12, 40, 1, 1, oy + 104); put('gold', 32, 24, 0, 0, oy + 104); put('gold', 16, 12, 0, 1, oy + 104); put('balloon', 44, 44, 0, 0, oy + 104, 'ball'); put('balloon', 28, 28, 0, 1, oy + 104, 'ball'); put('chassis', 24, 24, 0, 0, oy + 104, 'ball'); put('wood', 24, 24, 0, 0, oy + 104, 'ball');
  x = ox;
  put('chassis', 160, 26, 0, 0, oy + 154); put('wood', 64, 8, 0, 0, oy + 154); put('wood', 48, 12, 1, 0, oy + 154);
}
png('blocks', wall, 2);

// New masonry in every shape, then the furniture shop.
const mats: Material[] = ['brick', 'marble', 'bamboo', 'bone', 'clay', 'copper', 'bronze', 'obsidian', 'thatch', 'hay', 'cloth', 'paper', 'crystal', 'jelly', 'pumpkin', 'cheese', 'cake', 'coal'];
const yard = new Px(620, 560);
mats.forEach((m, i) => {
  const [ox, oy] = [(i % 2) * 310 + 4, Math.floor(i / 2) * 62 + 4];
  let x = ox;
  for (const [w, h, st, sh] of [[16, 48, 0, 'box'], [60, 12, 0, 'box'], [40, 30, 1, 'box'], [54, 36, 0, 'roof'], [54, 34, 0, 'dome'], [58, 50, 0, 'arch']] as const) { yard.blit(S.drawBlock(m, w, h, st, i % 3, i % 4, sh), x, oy); x += w + 4; }
});
png('materials', yard, 2);
const shop = new Px(330, 230);
{ let [x, y, row] = [3, 3, 0]; for (const k of LOOKS) { const q = PROPS[k]; if (x + q.w > 327) { x = 3; y += row + 4; row = 0; } shop.blit(S.drawBlock(q.mat, q.w, q.h, 0, 0, 0, 'box', k), x, y); x += q.w + 4; row = Math.max(row, q.h); } }
png('props', shop, 4);

for (let r = 0; r < 4; r++) {
  const t1 = performance.now();
  const layers = Object.fromEntries((Object.keys(LAYERS) as LayerName[]).map((n) => [n, drawLayer(n, r)]));
  const ms = performance.now() - t1;
  const p = new Px(ARENA_W, ARENA_H).blit(layers.sky, -24, LAYERS.sky.y).blit(layers.far, -24, LAYERS.far.y).blit(layers.hills, -24, LAYERS.hills.y).blit(layers.ground, 0, LAYERS.ground.y).blit(layers.ground, 512, LAYERS.ground.y).blit(layers.ground, 1024, LAYERS.ground.y);
  p.blit(all['lord-idle'], 20, GRASS - 52).blit(all['eng-catapult-base'], 80, GRASS - 42);
  png(`region${r}`, p, 1);
  console.log(`region ${r}: ${ms.toFixed(0)}ms`);
}
for (const [n, f] of [['camp', drawCamp]] as const) { const t1 = performance.now(); const p = f(); console.log(`${n}: ${(performance.now() - t1).toFixed(0)}ms`); png(n, p, 1); }

// Contract checks: feet at the bottom (the lord keeps two spare rows, which the scenes allow for), and engine sizes.
for (const k of keys.filter((k) => /-(idle|panic|cheer|base|point|cast|sulk)$/.test(k) && !mk.some((m) => k.startsWith(m)))) {
  const s = all[k];
  let y = s.h - 1;
  while (y > 0 && !Array.from({ length: s.w }, (_, x) => s.get(x, y)).some(Boolean)) y--;
  if (s.h - 1 - y !== (k.startsWith('lord') ? 2 : 0)) console.log('FLOATS:', k, s.h - 1 - y);
}
for (const [k, parts] of Object.entries(S.ENGINE_ANCHORS)) for (const [part, a] of Object.entries(parts)) {
  const s = all[`eng-${k}-${part}`];
  if (s.w !== a.w || s.h !== a.h || (part === 'base' && s.h - 1 - a.y !== 34 && s.h - a.y !== 34)) console.log('ENGINE SIZE:', k, part, s.w, s.h, a);
}
