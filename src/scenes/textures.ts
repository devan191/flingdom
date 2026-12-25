import type { Scene } from 'phaser';
import { drawFont, drawLogo } from '../art/font';
import { drawKeepsake } from '../art/keepsakes';
import type { Px } from '../art/px';
import { LAYERS, drawCamp, drawLayer, drawMapPaper, type LayerName } from '../art/scenery';
import * as S from '../art/sprites';
import { ENGINES, FOES, MATERIALS, MONSTERS, type EngineKind, type FoeKind, type Material, type MonsterKind } from '../sim/defs';
import { RELICS } from '../sim/relics';

export { ENGINE_ANCHORS } from '../art/engines';
export { BLEED, INSET, LAYERS, LAYER_W } from '../art/scenery';

const rgba = new Map<string, number>();
function pack(hex: string): number {
  let v = rgba.get(hex);
  if (v === undefined) {
    const n = parseInt(hex.slice(1), 16);
    v = ((255 << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; // little endian ABGR
    rgba.set(hex, v);
  }
  return v;
}

export function addTexture(scene: Scene, key: string, px: Px): string {
  if (scene.textures.exists(key)) return key;
  const tex = scene.textures.createCanvas(key, px.w, px.h)!;
  const img = tex.context.createImageData(px.w, px.h);
  const out = new Uint32Array(img.data.buffer);
  for (let i = 0; i < out.length; i++) { const c = px.data[i]; if (c) out[i] = pack(c); }
  tex.context.putImageData(img, 0, 0);
  tex.refresh();
  return key;
}

export const CHIPS = 5;
export const MATERIAL_LIST = Object.keys(MATERIALS) as Material[];

export function blockTexture(scene: Scene, mat: Material, w: number, h: number, stage: 0 | 1 | 2, variant: number, region = 0, shape?: S.Shape, look?: string): string {
  const key = `b${region}-${look ?? mat}-${shape ?? 'd'}-${Math.round(w)}x${Math.round(h)}-${stage}-${variant}`;
  return scene.textures.exists(key) ? key : addTexture(scene, key, S.drawBlock(mat, w, h, stage, variant, region, shape, look));
}

type Art = Record<string, () => Px>;

/** Every fixed texture in the game, by key. Pure data, so tests can draw it all without a browser. */
export function catalogue(): Art {
  const art: Art = {};
  for (const k of Object.keys(MONSTERS) as MonsterKind[]) {
    for (const f of ['idle', 'blink', 'fly', 'mini'] as const) art[`${k}-${f}`] = () => S.drawMonster(k, f);
    for (const f of ['idle', 'blink', 'fly'] as const) art[`${k}3-${f}`] = () => S.drawMonster(k, f, true);
  }
  art['ghost-phase'] = () => S.drawMonster('ghost', 'phase');
  art['ghost3-phase'] = () => S.drawMonster('ghost', 'phase', true);
  for (const k of Object.keys(FOES) as FoeKind[]) for (const q of S.FOE_POSES) art[`${k}-${q}`] = () => S.drawFoe(k, q);
  Object.assign(art, { 'wren-old': () => S.drawWren(true), 'wren-old-talk': () => S.drawWren(true, true), 'wren-young': () => S.drawWren(false), 'wren-young-talk': () => S.drawWren(false, true) });
  for (const k of ['chest', 'hare', 'duck', 'egg', 'needle', 'letter', 'cup'] as const) art[`keep-${k}`] = () => drawKeepsake(k);
  for (const q of ['idle', 'blink', 'talk', 'point', 'cheer', 'sulk', 'cast'] as const) art[`lord-${q}`] = () => S.drawLord(q);
  for (const k of Object.keys(ENGINES) as EngineKind[]) { art[`eng-${k}-base`] = () => S.drawEngine(k, 'base'); art[`eng-${k}-arm`] = () => S.drawEngine(k, 'arm'); }
  for (const r of RELICS) art[`relic-${r.id}`] = () => S.drawRelic(r.id);
  for (const n of ['battle', 'elite', 'boss', 'shop', 'event', 'rest', 'treasure', 'done'] as const) art[`node-${n}`] = () => S.drawNode(n);
  for (const n of ['sound', 'mute', 'retry', 'gear', 'back', 'codex', 'daily', 'trophy', 'map', 'speed'] as const) art[`icon-${n}`] = () => S.drawIcon(n);
  for (const n of ['common', 'uncommon', 'rare'] as const) art[`frame-${n}`] = () => S.drawFrame(n);
  for (const n of ['open', 'grab', 'ready'] as const) art[`hand-${n}`] = () => S.drawHand(n);
  for (const m of MATERIAL_LIST) for (let i = 0; i < CHIPS; i++) art[`chip-${m}-${i}`] = () => S.drawChip(m, i);
  for (const { key, frames, draw } of ANIMS) for (let i = 0; i < frames; i++) art[`${key}-${i}`] = () => draw(i);
  return Object.assign(art, {
    'heart-on': () => S.drawHeart(true), 'heart-off': () => S.drawHeart(false), 'crown-on': () => S.drawCrown(true), 'crown-off': () => S.drawCrown(false),
    star: S.drawStar, deed: S.drawDeed, medal: S.drawMedal, sign: S.drawSign, frostlay: S.drawFrostlay, shield: S.drawShield,
    bone: S.drawBone, cannonball: S.drawCannonball, arrow: S.drawArrow, spark: S.drawSpark, ember: S.drawEmber, mound: S.drawMound,
    logo: () => drawLogo('FLINGDOM', 10),
  });
}
const ANIMS = [
  { key: 'puff', frames: 4, draw: S.drawPuff, frameRate: 11, repeat: 0 },
  { key: 'fireball', frames: 5, draw: S.drawFireball, frameRate: 16, repeat: 0 },
  { key: 'coin', frames: 4, draw: S.drawCoin, frameRate: 8, repeat: -1 },
  { key: 'flag', frames: 4, draw: S.drawFlag, frameRate: 7, repeat: -1 },
  { key: 'fire', frames: 4, draw: S.drawFire, frameRate: 10, repeat: -1 },
  { key: 'void', frames: 4, draw: S.drawVoid, frameRate: 12, repeat: -1 },
];

/** Full screen backdrops. */
const BIG: Art = { 'camp-bg': drawCamp, 'map-paper': drawMapPaper };
export function ensureTexture(scene: Scene, key: 'camp-bg' | 'map-paper'): string {
  return scene.textures.exists(key) ? key : addTexture(scene, key, BIG[key]());
}
export function ensureRegion(scene: Scene, region: number): void {
  for (const name of Object.keys(LAYERS) as LayerName[]) {
    const key = `${name}-${region}`;
    if (!scene.textures.exists(key)) addTexture(scene, key, drawLayer(name, region));
  }
}

export function buildTextures(scene: Scene): void {
  for (const [key, draw] of Object.entries(catalogue())) if (!scene.textures.exists(key)) addTexture(scene, key, draw());
  // The camp and the map look these up directly, so they have to be there from the start.
  for (const key of ['camp-bg', 'map-paper'] as const) ensureTexture(scene, key);
  for (const { key, frames, frameRate, repeat } of ANIMS) {
    if (!scene.anims.exists(key)) scene.anims.create({ key, frameRate, repeat, frames: Array.from({ length: frames }, (_, i) => ({ key: `${key}-${i}` })) });
  }
  if (scene.cache.bitmapFont.exists('font')) return;
  const { sheet, chars } = drawFont();
  addTexture(scene, 'font', sheet);
  const glyphs = Object.fromEntries(chars.map((c) => [c.code, {
    x: c.x, y: c.y, width: c.w, height: c.h, centerX: Math.floor(c.w / 2), centerY: Math.floor(c.h / 2),
    xOffset: 0, yOffset: 0, xAdvance: c.advance, data: {}, kerning: {},
    u0: c.x / sheet.w, v0: 1 - c.y / sheet.h, u1: (c.x + c.w) / sheet.w, v1: 1 - (c.y + c.h) / sheet.h,
  }]));
  scene.cache.bitmapFont.add('font', { data: { font: 'font', size: 9, lineHeight: 11, chars: glyphs }, texture: 'font', frame: null });
}
