import type { Scene } from 'phaser';
import { drawFont, drawLogo } from '../art/font';
import { drawKeepsake } from '../art/keepsakes';
import { drawEmote, EMOTES } from '../art/emotes';
import { extras } from '../art/extras';
import type { Px } from '../art/px';
import { LAYERS, drawCamp, drawMapPaper, drawLayer, type LayerName } from '../art/scenery';
import { drawBackwall } from '../art/backwall';
import { drawFace, drawPortal, paintGround, type Face, type GroundPlan } from '../art/ground';
import { drawFallen, drawLying, drawVillager, VILLAGERS } from '../art/villagers';
import { drawGloom } from '../art/gloom';
import * as S from '../art/sprites';
import { drawFloor, drawPeddler, drawScenery, drawWall, framesOf, stepping, type Floor, type Scenery } from '../art/world';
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
  const art: Art = extras();
  for (const k of Object.keys(MONSTERS) as MonsterKind[]) {
    for (const f of ['idle', 'blink', 'fly', 'mini', 'ready', 'hurt', 'happy'] as const) art[`${k}-${f}`] = () => S.drawMonster(k, f);
    for (const f of ['idle', 'blink', 'fly', 'ready', 'hurt', 'happy'] as const) art[`${k}3-${f}`] = () => S.drawMonster(k, f, true);
  }
  art['ghost-phase'] = () => S.drawMonster('ghost', 'phase');
  art['ghost3-phase'] = () => S.drawMonster('ghost', 'phase', true);
  for (const k of Object.keys(FOES) as FoeKind[]) for (const q of S.FOE_POSES) art[`${k}-${q}`] = () => S.drawFoe(k, q);
  for (const q of ['sit', 'doze'] as const) { art[`lord-${q}`] = () => S.drawLordSeated(q); art[`lord-face-${q}`] = () => S.drawLordFace(q); }
  art['bram-down'] = () => drawFallen();
  art['bram-rest'] = () => drawFallen('blink');
  art['bram-lying'] = drawLying;
  for (const k of VILLAGERS) for (const q of S.FOE_POSES) art[`${k}-${q}`] = () => drawVillager(k, q);
  for (const [k, old] of [['wren-old', true], ['wren-young', false]] as const) { art[k] = () => S.drawWren(old); for (const q of S.FOE_POSES) art[`${k}-${q}`] = () => S.drawWren(old, q); }
  for (const q of ['sit', 'said', 'rest'] as const) art[`wren-old-${q}`] = () => S.drawWren(true, q);
  for (const q of ['idle', 'talk', 'blink'] as const) art[`peddler-${q}`] = () => drawPeddler(q);
  for (const k of ['chest', 'letter', 'cup', 'lantern', 'bell', 'egg', 'mirror', 'ticket', 'musicbox', 'scarf', 'card', 'sketch', 'tag'] as const) art[`keep-${k}`] = () => drawKeepsake(k);
  for (const q of ['idle', 'blink', 'talk', 'point', 'cheer', 'sulk', 'cast', 'calm', 'speak', 'kneel', 'smirk', 'smile'] as const) { art[`lord-${q}`] = () => S.drawLord(q); art[`lord-face-${q}`] = () => S.drawLordFace(q); }
  for (const k of Object.keys(ENGINES) as EngineKind[]) { art[`eng-${k}-base`] = () => S.drawEngine(k, 'base'); art[`eng-${k}-arm`] = () => S.drawEngine(k, 'arm'); }
  for (const r of RELICS) art[`relic-${r.id}`] = () => S.drawRelic(r.id);
  for (const n of ['battle', 'elite', 'boss', 'shop', 'event', 'rest', 'treasure', 'done'] as const) art[`node-${n}`] = () => S.drawNode(n);
  for (const n of ['sound', 'mute', 'retry', 'gear', 'back', 'codex', 'daily', 'trophy', 'map', 'speed'] as const) art[`icon-${n}`] = () => S.drawIcon(n);
  for (const n of ['common', 'uncommon', 'rare'] as const) art[`frame-${n}`] = () => S.drawFrame(n);
  for (const n of ['open', 'grab', 'ready'] as const) art[`hand-${n}`] = () => S.drawHand(n);
  for (const n of EMOTES) art[`emote-${n}`] = () => drawEmote(n);
  for (const m of MATERIAL_LIST) for (let i = 0; i < CHIPS; i++) art[`chip-${m}-${i}`] = () => S.drawChip(m, i);
  for (const { key, frames, draw } of ANIMS) for (let i = 0; i < frames; i++) art[`${key}-${i}`] = () => draw(i);
  return Object.assign(art, {
    'heart-on': () => S.drawHeart(true), 'heart-off': () => S.drawHeart(false), 'crown-on': () => S.drawCrown(true), 'crown-off': () => S.drawCrown(false),
    star: S.drawStar, deed: S.drawDeed, medal: S.drawMedal, sign: S.drawSign, frostlay: S.drawFrostlay, shield: S.drawShield,
    bone: S.drawBone, cannonball: S.drawCannonball, arrow: S.drawArrow, spark: S.drawSpark, ember: S.drawEmber, mound: S.drawMound,
    logo: () => drawLogo('THE KNOCK', 10),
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

/** The camp at home. Drawn when first needed, like all the big pictures. */
export function ensureGloom(scene: Scene): string {
  return scene.textures.exists('gloom') ? 'gloom' : addTexture(scene, 'gloom', drawGloom());
}
export function ensureCamp(scene: Scene): string {
  return scene.textures.exists('camp-bg') ? 'camp-bg' : addTexture(scene, 'camp-bg', drawCamp());
}
export function ensurePaper(scene: Scene): string {
  return scene.textures.exists('map-paper') ? 'map-paper' : addTexture(scene, 'map-paper', drawMapPaper());
}
/** Scenery for the road. Returns the texture; things that move also get an animation of the same name. */
export function ensureScenery(scene: Scene, k: Scenery): { key: string; moves: boolean } {
  const n = framesOf(k);
  const key = `w-${k}`;
  for (let i = 0; i < n; i++) if (!scene.textures.exists(`${key}-${i}`)) addTexture(scene, `${key}-${i}`, drawScenery(k, i));
  if (n > 1 && !scene.anims.exists(key)) scene.anims.create({ key, frameRate: k === 'windmill' ? 6 : n > 2 ? 8 : 3, repeat: -1, frames: Array.from({ length: n }, (_, i) => ({ key: `${key}-${i}` })) });
  return { key: `${key}-0`, moves: n > 1 };
}
/** The back wall of a room in a stronghold. A few variants of each size are plenty. */
export function backwallTexture(scene: Scene, mat: Material, w: number, h: number, variant: number): string {
  const key = `back-${mat}-${Math.round(w)}x${Math.round(h)}-${variant}`;
  return scene.textures.exists(key) ? key : addTexture(scene, key, drawBackwall(Math.round(w), Math.round(h), mat, variant));
}
export function ensureFloor(scene: Scene, floor: Floor): string {
  const key = `floor-${floor}`;
  return scene.textures.exists(key) ? key : addTexture(scene, key, drawFloor(floor));
}
/** A pool of light with no edge to it. */
export function glow(scene: Scene, x: number, y: number, w: number, h: number, color: number, alpha: number): Phaser.GameObjects.Image {
  if (!scene.textures.exists('glow-soft')) {
    const tex = scene.textures.createCanvas('glow-soft', 128, 128)!;
    const g = tex.context.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.5, 'rgba(255,255,255,0.35)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    tex.context.fillStyle = g;
    tex.context.fillRect(0, 0, 128, 128);
    tex.refresh();
  }
  return scene.add.image(x, y, 'glow-soft').setDisplaySize(w, h).setTint(color).setAlpha(alpha).setBlendMode('ADD');
}
/** The floor of one map. The last few are kept, so going in and out of a door is instant. */
export function groundTexture(scene: Scene, plan: GroundPlan, name: string): string {
  const key = `ground-${name}`;
  if (scene.textures.exists(key)) return key;
  const old = scene.textures.getTextureKeys().filter((k) => k.startsWith('ground-'));
  for (const k of old.slice(0, Math.max(0, old.length - 5))) scene.textures.remove(k);
  const { w, h, data } = paintGround(plan);
  const tex = scene.textures.createCanvas(key, w, h)!;
  const img = tex.context.createImageData(w, h);
  new Uint32Array(img.data.buffer).set(data);
  tex.context.putImageData(img, 0, 0);
  tex.refresh();
  return key;
}
export function faceTexture(scene: Scene, f: Face): string {
  const key = `face-${f.w}-${f.door}-${f.paint}-${f.roof}-${f.wall}-${f.panes.join('_')}${f.lamp ? '-lit' : ''}${f.boarded ? '-shut' : ''}`;
  return scene.textures.exists(key) ? key : addTexture(scene, key, drawFace(f));
}
export function portalTexture(scene: Scene, region: number, broken: boolean): string {
  const key = `portal-${region}-${broken}`;
  return scene.textures.exists(key) ? key : addTexture(scene, key, drawPortal(region, broken));
}
export function ensureWall(scene: Scene, kind: 'hall' | 'kitchen'): string {
  const key = `wall-${kind}`;
  return scene.textures.exists(key) ? key : addTexture(scene, key, drawWall(kind));
}
let art: Art | null = null;
/** The same picture with one foot off the ground. */
export function stepTexture(scene: Scene, key: string, foot: 0 | 1): string {
  const name = `${key}~${foot}`;
  if (scene.textures.exists(name)) return name;
  art ??= catalogue();
  return art[key] ? addTexture(scene, name, stepping(art[key](), foot)) : key;
}
export function ensureRegion(scene: Scene, region: number): void {
  for (const name of Object.keys(LAYERS) as LayerName[]) {
    const key = `${name}-${region}`;
    if (!scene.textures.exists(key)) addTexture(scene, key, drawLayer(name, region));
  }
}

export function buildTextures(scene: Scene): void {
  for (const [key, draw] of Object.entries(catalogue())) if (!scene.textures.exists(key)) addTexture(scene, key, draw());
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
