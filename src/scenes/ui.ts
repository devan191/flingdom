import Phaser from 'phaser';
import { C, num } from '../art/palette';
import { audio } from '../audio/audio';
import { HORIZON, VIEW_H, VIEW_W } from '../config';
import { MONSTERS, type Rarity, type Unit } from '../sim/defs';
import { RELIC_BY_ID } from '../sim/relics';
import { ACHIEVEMENT_COINS, type Achievement } from '../run/progress';
import type { Home } from '../run/meta';
import { describe, unitIcon, unitName, type Blurb } from '../run/rewards';
import { run, ROSTER_MAX } from '../run/state';
import { wrap } from '../run/wrap';
import { text } from './fx';
import { BLEED, ensureRegion, INSET, LAYERS } from './textures';

export const LINE = 11; // font line height at scale 1
export const RARITY_COLOR: Record<Rarity, string> = { common: C.steel1, uncommon: C.glass1, rare: C.gold1 };
const D = { back: 0, base: 10, bar: 30, modal: 60, tip: 90, toast: 100, veil: 120 };

type Text = Phaser.GameObjects.BitmapText;
type Obj = Phaser.GameObjects.GameObject;
type SongName = Parameters<typeof audio.song>[0];

export function label(s: Phaser.Scene, x: number, y: number, str: string, scale = 2, color: string = C.cream0, max = 0): Text {
  return text(s, x, y, max ? wrap(str, max, scale) : str, scale, color).setDepth(D.base + 2);
}
/** Centred, wrapped line by line so each line is centred too. */
export function centred(s: Phaser.Scene, x: number, y: number, str: string, scale = 2, color: string = C.cream0, max = 0): Phaser.GameObjects.Container {
  const lines = (max ? wrap(str, max, scale) : str).split('\n');
  return s.add.container(x, y, lines.map((l, i) => text(s, 0, i * LINE * scale, l, scale, color).setOrigin(0.5, 0))).setDepth(D.base + 2);
}
export const heightOf = (str: string, max: number, scale = 2): number => wrap(str, max, scale).split('\n').length * LINE * scale;

/** A picture fitted into a square at a whole-number scale, so pixels stay crisp. */
export function pic(s: Phaser.Scene, x: number, y: number, key: string, max: number): Phaser.GameObjects.Image {
  const img = s.add.image(x, y, s.textures.exists(key) ? key : 'coin-0').setDepth(D.base + 1);
  const big = Math.max(img.width, img.height);
  return img.setScale(big > max ? max / big : Math.max(1, Math.floor(max / big)));
}

export interface Skin { fill?: string; edge?: string; shine?: string }
/** Draws an inked box with a coloured rim. Coordinates are the top left corner. */
export function box(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, { fill = C.night0, edge = C.plum, shine }: Skin = {}): void {
  g.fillStyle(num(C.ink)).fillRect(x + 2, y, w - 4, h).fillRect(x, y + 2, w, h - 4);
  g.fillStyle(num(edge)).fillRect(x + 2, y + 2, w - 4, h - 4);
  g.fillStyle(num(C.ink)).fillRect(x + 4, y + 4, w - 8, h - 8);
  g.fillStyle(num(fill)).fillRect(x + 5, y + 5, w - 10, h - 10);
  if (shine) g.fillStyle(num(shine)).fillRect(x + 5, y + 5, w - 10, 2);
}
export function panel(s: Phaser.Scene, x: number, y: number, w: number, h: number, skin: Skin = {}): Phaser.GameObjects.Graphics {
  const g = s.add.graphics().setDepth(D.base);
  box(g, x, y, w, h, skin);
  return g;
}

// --- focus, keyboard and layers -------------------------------------------

export interface Item {
  x: number; y: number; w: number; h: number; // top left
  layer: number;
  enabled: boolean;
  press: () => void;
  paint: (focused: boolean) => void;
  onFocus?: () => void;
}

/** Keeps track of everything pressable in a scene. Works with mouse, touch and keyboard. */
export class Menu {
  items: Item[] = [];
  layer = 0;
  focus: Item | null = null;
  onBack: (() => void) | null = null;
  /** Off while the arrow keys are needed for walking. */
  keys = true;
  private stack: { back: (() => void) | null; focus: Item | null }[] = [];
  private keyed = false;
  private bornAt: number;

  constructor(readonly scene: Phaser.Scene) {
    this.bornAt = performance.now();
    scene.input.keyboard?.on('keydown', (e: KeyboardEvent) => this.key(e));
  }
  /** Ignores the tail end of the click or key press that opened this scene. */
  get ready(): boolean {
    return performance.now() - this.bornAt > 180 && !leaving.has(this.scene);
  }
  add(item: Item): Item {
    this.items.push(item);
    return item;
  }
  remove(item: Item): void {
    this.items = this.items.filter((i) => i !== item);
    if (this.focus === item) this.focus = null;
  }
  setFocus(item: Item | null, keyed = false): void {
    if (this.focus === item && this.keyed === keyed) return;
    this.focus?.paint(false);
    this.focus = item;
    this.keyed = keyed;
    if (item) {
      item.paint(true);
      item.onFocus?.();
    }
  }
  press(item: Item): void {
    if (item.layer !== this.layer || !this.ready) return;
    if (!item.enabled) return void audio.denied();
    item.press();
  }
  push(back: () => void): void {
    this.stack.push({ back: this.onBack, focus: this.focus });
    this.setFocus(null);
    this.layer++;
    this.onBack = back;
  }
  pop(): void {
    this.items = this.items.filter((i) => i.layer < this.layer);
    this.layer = Math.max(0, this.layer - 1);
    const s = this.stack.pop();
    this.onBack = s?.back ?? null;
    this.focus = null;
  }
  private key(e: KeyboardEvent): void {
    audio.unlock();
    if (e.key === 'Escape') { if (this.ready) this.onBack?.(); return; }
    if (!this.keys && !this.layer) return;
    if (e.key === 'Enter' || e.key === ' ') {
      if (e.repeat) return;
      if (this.focus) this.press(this.focus);
      else this.step(0, 0);
      return;
    }
    const dir = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, [number, number]>)[e.key];
    if (dir) { e.preventDefault(); this.step(dir[0], dir[1]); }
  }
  private step(dx: number, dy: number): void {
    const live = this.items.filter((i) => i.layer === this.layer && i.enabled);
    if (!live.length) return;
    const mid = (i: Item) => ({ x: i.x + i.w / 2, y: i.y + i.h / 2 });
    if (!this.focus || !live.includes(this.focus)) return this.setFocus(live[0], true);
    const from = mid(this.focus);
    let best: Item | null = null;
    let bestCost = Infinity;
    for (const i of live) {
      if (i === this.focus) continue;
      const to = mid(i);
      const along = (to.x - from.x) * dx + (to.y - from.y) * dy;
      if (along < 6) continue;
      const cost = along + Math.abs((to.x - from.x) * dy + (to.y - from.y) * dx) * 2.4;
      if (cost < bestCost) { best = i; bestCost = cost; }
    }
    if (best) { audio.hover(); this.setFocus(best, true); }
  }
}

/** An invisible press area wired to the menu. Everything pressable is built on this. */
export function hotspot(m: Menu, x: number, y: number, w: number, h: number, o: { press: () => void; paint?: (focused: boolean) => void; onFocus?: () => void; onBlur?: () => void; enabled?: boolean }): { item: Item; zone: Phaser.GameObjects.Zone } {
  const item = m.add({ x, y, w, h, layer: m.layer, enabled: o.enabled ?? true, press: o.press, onFocus: o.onFocus, paint: (f) => { o.paint?.(f); if (!f) o.onBlur?.(); } });
  // At least a comfortable thumb's width, whatever the artwork's size.
  const zw = Math.max(w, 44);
  const zh = Math.max(h, 40);
  const zone = m.scene.add.zone(x + w / 2, y + h / 2, zw, zh).setDepth(m.layer ? D.modal + m.layer * 5 + 4 : D.bar + 5).setInteractive({ useHandCursor: true });
  let down = false;
  zone.on('pointerover', () => { if (item.layer === m.layer) { if (m.focus !== item && item.enabled) audio.hover(); m.setFocus(item); } });
  zone.on('pointerout', (p: Phaser.Input.Pointer) => { down = false; if (m.focus === item && !p.wasTouch) m.setFocus(null); });
  zone.on('pointerdown', () => { audio.unlock(); down = true; if (item.layer === m.layer) m.setFocus(item); });
  zone.on('pointerup', () => { if (down) { down = false; m.press(item); } });
  zone.once('destroy', () => m.remove(item));
  return { item, zone };
}

// --- buttons --------------------------------------------------------------

export interface ButtonOptions {
  label?: string; sub?: string; icon?: string; iconSize?: number; scale?: number;
  tone?: 'main' | 'plain' | 'quiet';
  enabled?: boolean; onPress: () => void; onFocus?: () => void;
  align?: 'left' | 'center';
}
export interface Button { root: Phaser.GameObjects.Container; item: Item; set: (o: { label?: string; sub?: string; enabled?: boolean; tone?: ButtonOptions['tone'] }) => void; destroy: () => void }

export function button(m: Menu, x: number, y: number, w: number, h: number, o: ButtonOptions): Button {
  const s = m.scene;
  const root = s.add.container(x, y).setDepth(m.layer ? D.modal + m.layer * 5 + 2 : D.bar + 2);
  const g = s.add.graphics();
  const state = { label: o.label ?? '', sub: o.sub ?? '', tone: o.tone ?? 'plain', focused: false };
  let bits: Obj[] = [];
  let item: Item;
  const paint = () => {
    const on = item.enabled;
    const tones = {
      main: [C.imp2, C.imp0, C.imp1], plain: [C.night1, C.plum, C.plum], quiet: [C.night0, C.night1, C.night1],
    }[state.tone];
    g.clear();
    box(g, 0, 0, w, h, {
      fill: !on ? C.night0 : state.focused ? tones[2] : tones[0],
      edge: state.focused ? C.gold1 : !on ? C.night1 : tones[1],
      shine: on && state.tone !== 'quiet' ? tones[1] : undefined,
    });
    bits.forEach((b) => b.destroy());
    bits = [];
    const scale = o.scale ?? 2;
    const textColor = !on ? C.cream4 : state.focused && state.tone !== 'main' ? C.gold0 : C.cream0;
    const iconSize = o.iconSize ?? 32;
    const iconSpace = o.icon ? iconSize + 10 : 0;
    const inner = w - 20 - iconSpace;
    const main = state.label ? wrap(state.label, inner, scale).split('\n') : [];
    const sub = state.sub ? wrap(state.sub, inner, 2).split('\n') : [];
    let ty = Math.round((h - main.length * LINE * scale - sub.length * LINE * 2) / 2) + 2;
    const left = o.align === 'left' || !!(o.icon && state.label);
    const put = (line: string, sc: number, color: string) => {
      const t = text(s, left ? 10 + iconSpace : w / 2, ty, line, sc, color).setOrigin(left ? 0 : 0.5, 0);
      ty += LINE * sc;
      bits.push(t);
    };
    main.forEach((l) => put(l, scale, textColor));
    sub.forEach((l) => put(l, 2, on ? C.cream2 : C.cream4));
    if (o.icon) bits.push(pic(s, state.label ? 10 + iconSize / 2 : w / 2, h / 2, o.icon, iconSize).setAlpha(on ? 1 : 0.45));
    root.add(bits);
  };
  const made = hotspot(m, x, y, w, h, { press: () => { audio.click(); o.onPress(); }, paint: (f) => { state.focused = f; paint(); }, onFocus: o.onFocus, enabled: o.enabled });
  item = made.item;
  root.add(g);
  paint();
  return {
    root, item,
    set: (n) => {
      if (n.label !== undefined) state.label = n.label;
      if (n.sub !== undefined) state.sub = n.sub;
      if (n.tone) state.tone = n.tone;
      if (n.enabled !== undefined) item.enabled = n.enabled;
      paint();
    },
    destroy: () => { root.destroy(); made.zone.destroy(); },
  };
}

// --- tooltips -------------------------------------------------------------

let tipBox: { scene: Phaser.Scene; root: Phaser.GameObjects.Container; timer?: Phaser.Time.TimerEvent } | null = null;
export function hideTip(): void {
  tipBox?.timer?.remove();
  tipBox?.root.destroy();
  tipBox = null;
}
export function showTip(s: Phaser.Scene, x: number, y: number, title: string, body: string, color: string = C.gold1): void {
  hideTip();
  const w = 300;
  const head = wrap(title, w - 24, 2);
  const th = head.split('\n').length * LINE * 2;
  const h = th + (body ? heightOf(body, w - 24) : 0) + 24;
  const left = Phaser.Math.Clamp(x - w / 2, 6, VIEW_W - w - 6);
  const top = y + 8 + h > VIEW_H - 6 ? Math.max(6, y - h - 60) : y + 8;
  const g = s.add.graphics();
  box(g, 0, 0, w, h, { edge: color });
  const root = s.add.container(left, top, [g, text(s, 12, 13, head, 2, color), text(s, 12, 13 + th, body ? wrap(body, w - 24, 2) : '', 2, C.cream1)]).setDepth(D.tip);
  tipBox = { scene: s, root, timer: s.time.delayedCall(6000, hideTip) };
}

// --- cards ----------------------------------------------------------------

/** Three little lamps that show a monster's level. */
export function pips(g: Phaser.GameObjects.Graphics, cx: number, y: number, level: number): void {
  for (let i = 0; i < 3; i++) {
    const x = Math.round(cx - 14 + i * 10);
    g.fillStyle(num(C.ink)).fillRect(x, y, 8, 8);
    g.fillStyle(num(i < level ? (level === 3 ? C.imp0 : C.gold1) : C.plum)).fillRect(x + 1, y + 1, 6, 6);
    if (i < level) g.fillStyle(num(C.gold0)).fillRect(x + 2, y + 2, 2, 2);
  }
}

export interface CardOptions extends Blurb { level?: number; badge?: string; onPress: () => void }
/** A large choice card: picture, name and what it does. */
export function card(m: Menu, x: number, y: number, w: number, h: number, o: CardOptions): Phaser.GameObjects.Container {
  const s = m.scene;
  const root = s.add.container(x, y).setDepth(D.base + 3);
  const g = s.add.graphics();
  const color = RARITY_COLOR[o.rarity];
  const capH = heightOf(o.title, w - 22);
  // Wordy cards give up some of the picture so the text always fits.
  const cut = Phaser.Math.Clamp(114 + capH + heightOf(o.body, w - 22) - h, 0, 34);
  const paint = (f: boolean) => {
    g.clear();
    box(g, 0, 0, w, h, { edge: f ? C.gold0 : color, fill: f ? C.night1 : C.night0 });
    g.fillStyle(num(C.ink)).fillRect(12, 12, w - 24, 78 - cut).fillStyle(num(f ? C.plum : C.night1)).fillRect(13, 13, w - 26, 76 - cut);
    g.fillStyle(num(color)).fillRect(13, 86 - cut, w - 26, 3);
    if (o.level) pips(g, w / 2, 74 - cut, o.level);
    root.y = y - (f ? 6 : 0);
  };
  const cap = centred(s, w / 2, 100 - cut, o.title, 2, color, w - 22);
  const body = centred(s, w / 2, 106 - cut + capH, o.body, 2, C.cream1, w - 22);
  root.add([g, pic(s, w / 2, 48 - cut / 2, o.icon, 60 - cut), cap, body]);
  if (o.badge) {
    const t = text(s, w / 2, -6, o.badge, 2, C.ink).setOrigin(0.5, 0);
    const b = s.add.graphics();
    b.fillStyle(num(C.ink)).fillRect(w / 2 - t.width / 2 - 8, -11, t.width + 16, 26).fillStyle(num(C.slime2)).fillRect(w / 2 - t.width / 2 - 6, -9, t.width + 12, 22);
    root.add([b, t.setTint(num(C.slime0))]);
  }
  hotspot(m, x, y, w, h, { press: () => { audio.click(); o.onPress(); }, paint });
  paint(false);
  root.setScale(1, 0);
  s.tweens.add({ targets: root, scaleY: 1, duration: 180, delay: x / 6, ease: 'Back.Out' });
  return root;
}

/** Small square with an icon, used for rosters, relics, stock and the codex. */
export function tile(m: Menu, x: number, y: number, size: number, o: { icon: string; level?: number; edge?: string; dark?: boolean; selected?: boolean; enabled?: boolean; onPress: () => void; onFocus?: () => void; onBlur?: () => void }): { root: Phaser.GameObjects.Container; item: Item; select: (on: boolean) => void; destroy: () => void } {
  const s = m.scene;
  const root = s.add.container(x, y).setDepth(m.layer ? D.modal + m.layer * 5 + 2 : D.bar + 2);
  const g = s.add.graphics();
  let focused = false;
  let selected = !!o.selected;
  const paint = () => {
    g.clear();
    box(g, 0, 0, size, size, { edge: selected ? C.gold1 : focused ? C.gold0 : o.edge ?? C.plum, fill: selected || focused ? C.plum : C.night1 });
    if (o.level) pips(g, size / 2, size - 13, o.level);
  };
  const img = pic(s, size / 2, size / 2 - (o.level ? 4 : 0), o.icon, size - 14);
  if (o.dark) img.setTint(num(C.ink)).setTintMode(Phaser.TintModes.FILL);
  root.add([g, img]);
  const made = hotspot(m, x, y, size, size, { press: o.onPress, paint: (f) => { focused = f; paint(); }, onFocus: o.onFocus, onBlur: o.onBlur, enabled: o.enabled });
  paint();
  return { root, item: made.item, select: (on) => { selected = on; paint(); }, destroy: () => { root.destroy(); made.zone.destroy(); } };
}

// --- shared furniture -----------------------------------------------------

export function hearts(s: Phaser.Scene, x: number, y: number, n: number, max: number): Phaser.GameObjects.Container {
  const step = max > 9 ? 17 : 22;
  return s.add.container(x, y, Array.from({ length: max }, (_, i) => pic(s, i * step, 0, i < n ? 'heart-on' : 'heart-off', 20))).setDepth(D.bar + 1);
}

/** Hearts, gold, relics and settings along the top. Rebuilt whenever something changes. */
export class TopBar {
  private bits: { destroy: () => void }[] = [];
  constructor(private m: Menu, private title = '') {
    this.refresh();
  }
  retitle(title: string): void {
    this.title = title;
    this.refresh();
  }
  refresh(): void {
    this.bits.forEach((b) => b.destroy());
    this.bits = [];
    const { m } = this;
    const s = m.scene;
    const r = run();
    const g = s.add.graphics().setDepth(D.bar);
    g.fillStyle(num(C.ink)).fillRect(0, 0, VIEW_W, 46).fillStyle(num(C.night0)).fillRect(0, 0, VIEW_W, 42).fillStyle(num(C.plum)).fillRect(0, 42, VIEW_W, 2);
    const heartW = r.maxHearts * (r.maxHearts > 9 ? 17 : 22);
    const gx = 26 + heartW;
    this.bits.push(g, hearts(s, 20, 21, r.hearts, r.maxHearts), pic(s, gx + 6, 21, 'coin-0', 18).setDepth(D.bar + 1), label(s, gx + 20, 13, String(r.gold), 2, C.gold1).setDepth(D.bar + 1));
    const from = gx + 100;
    const to = this.title ? 640 : 890;
    const step = Math.min(38, (to - from) / Math.max(1, r.relics.length));
    r.relics.forEach((id, i) => {
      const d = RELIC_BY_ID[id];
      const x = from + i * step;
      const tip = () => showTip(s, x + 17, 46, d.name, d.text, RARITY_COLOR[d.rarity]);
      const t = tile(m, x, 4, 36, { icon: `relic-${id}`, edge: RARITY_COLOR[d.rarity], onPress: tip, onFocus: tip, onBlur: hideTip });
      this.bits.push(t);
    });
    if (this.title) this.bits.push(label(s, 896, 13, this.title, 2, C.butter).setOrigin(1, 0).setDepth(D.bar + 1));
    this.bits.push(button(m, 910, 1, 46, 40, { icon: 'icon-gear', iconSize: 26, tone: 'quiet', onPress: () => openSettings(s) }));
  }
}

/** The team along the bottom, with explanations on hover, focus or tap. */
export class RosterBar {
  private bits: { destroy: () => void }[] = [];
  constructor(private m: Menu, private y: number) {
    this.refresh();
  }
  refresh(): void {
    this.bits.forEach((b) => b.destroy());
    this.bits = [];
    const s = this.m.scene;
    const { roster } = run();
    const size = 54;
    this.bits.push(label(s, 16, this.y + 8, 'YOUR', 2, C.cream2), label(s, 16, this.y + 30, run().mode === 'story' ? 'FRIENDS' : 'MONSTERS', 2, C.cream2));
    for (let i = 0; i < (run().mode === 'story' ? roster.length : ROSTER_MAX); i++) {
      const x = 128 + i * (size + 6);
      const u = roster[i];
      if (!u) {
        const g = s.add.graphics().setDepth(D.base);
        g.lineStyle(2, num(C.plum), 0.7).strokeRect(x + 4, this.y + 4, size - 8, size - 8);
        this.bits.push(g);
        continue;
      }
      const tip = () => unitTip(s, x + size / 2, this.y, u);
      this.bits.push(tile(this.m, x, this.y, size, { icon: unitIcon(u), level: u.level, edge: RARITY_COLOR[MONSTERS[u.kind].rarity], onPress: tip, onFocus: tip, onBlur: hideTip }));
    }
  }
}
export function unitTip(s: Phaser.Scene, x: number, y: number, u: Unit): void {
  const d = MONSTERS[u.kind];
  showTip(s, x, y + 56, `${unitName(u)}  LEVEL ${u.level}`, u.level === 3 ? d.evolvedHint : d.hint, RARITY_COLOR[d.rarity]);
}

/** Dims the scene and puts a panel on top. Returns a function that closes it. */
export function modal(m: Menu, w: number, h: number, title: string, build: (x: number, y: number, close: () => void, keep: <T extends { destroy: () => void }>(o: T) => T) => void, onCancel?: () => void): () => void {
  const s = m.scene;
  hideTip();
  const x = Math.round((VIEW_W - w) / 2);
  const y = Math.round((VIEW_H - h) / 2);
  const things: { destroy: () => void }[] = [];
  const keep = <T extends { destroy: () => void }>(o: T): T => { things.push(o); return o; };
  let open = true;
  const close = () => {
    if (!open) return;
    open = false;
    hideTip();
    things.forEach((t) => t.destroy());
    m.pop();
  };
  m.push(() => { close(); onCancel?.(); });
  const depth = D.modal + m.layer * 5;
  keep(s.add.rectangle(VIEW_W / 2, VIEW_H / 2, VIEW_W * 1.3, VIEW_H * 1.3, num(C.ink), 0.72).setDepth(depth).setInteractive());
  const g = keep(s.add.graphics().setDepth(depth + 1));
  box(g, x, y, w, h, { edge: C.gold1 });
  keep(centred(s, VIEW_W / 2, y + 18, title, 3, C.gold1)).setDepth(depth + 2);
  build(x, y, close, keep);
  return close;
}
/** Lets the player point at one of their monsters. */
export function pickUnit(m: Menu, title: string, note: string, ok: (u: Unit, i: number) => boolean, done: (i: number) => void, cancel: string = 'NEVER MIND'): void {
  modal(m, 620, 270, title, (x, y, close, keep) => {
    const s = m.scene;
    const info = keep(label(s, x + 30, y + 146, note, 2, C.cream1, 560)).setDepth(D.modal + m.layer * 5 + 2);
    const roster = run().roster;
    const left = VIEW_W / 2 - (roster.length * 68 - 6) / 2;
    roster.forEach((u, i) => {
      const say = () => info.setText(wrap(`${describe(run(), { type: 'monster', unit: u }).title}, LEVEL ${u.level}. ${u.level === 3 ? MONSTERS[u.kind].evolvedHint : MONSTERS[u.kind].hint}`, 560, 2));
      const t = keep(tile(m, left + i * 68, y + 64, 62, { icon: unitIcon(u), level: u.level, edge: RARITY_COLOR[MONSTERS[u.kind].rarity], enabled: ok(u, i), onFocus: say, onPress: () => { audio.click(); close(); done(i); } }));
      if (!ok(u, i)) t.root.setAlpha(0.35);
    });
    keep(button(m, VIEW_W / 2 - 110, y + 212, 220, 42, { label: cancel, onPress: close }));
  });
}
export function confirm(m: Menu, title: string, body: string, yes: string, act: () => void, no?: { label: string; act: () => void }): void {
  modal(m, 520, 210, title, (x, y, close, keep) => {
    keep(centred(m.scene, VIEW_W / 2, y + 66, body, 2, C.cream1, 460)).setDepth(D.modal + m.layer * 5 + 2);
    keep(button(m, x + 30, y + 146, 220, 44, { label: no?.label ?? 'CANCEL', onPress: () => { close(); no?.act(); } }));
    keep(button(m, x + 270, y + 146, 220, 44, { label: yes, tone: 'main', onPress: () => { close(); act(); } }));
  });
}

// --- scenes ---------------------------------------------------------------

/** The country behind a menu, darkened so panels stay readable. */
export function backdrop(s: Phaser.Scene, region: number, dim = 0.45): void {
  ensureRegion(s, region);
  for (const name of ['sky', 'far', 'hills'] as const) s.add.image(-BLEED - INSET.x, LAYERS[name].y - INSET.y, `${name}-${region}`).setOrigin(0).setDepth(D.back);
  s.add.tileSprite(0, HORIZON - 8, VIEW_W, LAYERS.ground.h, `ground-${region}`).setOrigin(0).setDepth(D.back);
  if (dim) s.add.rectangle(VIEW_W / 2, VIEW_H / 2, VIEW_W, VIEW_H, num(C.ink), dim).setDepth(D.back + 1);
}

const leaving = new WeakSet<Phaser.Scene>();
/** Call first in every menu scene. */
export function enter(s: Phaser.Scene, song: SongName): Menu {
  leaving.delete(s);
  hideTip();
  audio.song(song);
  s.cameras.main.fadeIn(180, 26, 16, 38);
  s.time.delayedCall(350, () => flushToasts(s));
  return new Menu(s);
}
/** Fades to another scene; extra presses while leaving are ignored. */
export function go(s: Phaser.Scene, key: string, data?: object): void {
  if (leaving.has(s)) return;
  leaving.add(s);
  hideTip();
  s.input.enabled = false;
  s.cameras.main.fadeOut(150, 26, 16, 38);
  s.time.delayedCall(170, () => {
    s.input.enabled = true;
    leaving.delete(s);
    s.scene.start(key, data);
  });
}
/** Rebuilds a scene in place, ignoring any further presses on the old one. */
export function again(s: Phaser.Scene, data?: object): void {
  if (leaving.has(s)) return;
  leaving.add(s);
  hideTip();
  s.time.delayedCall(80, () => s.scene.restart(data));
}
/** Settings open on top of whatever is happening, battles included. */
export function openSettings(s: Phaser.Scene): void {
  if (s.scene.isActive('settings')) return;
  s.scene.launch('settings', { from: s.scene.key });
  s.scene.bringToTop('settings');
  s.scene.pause();
}

/** How to play, over whatever is on screen. */
export function openHelp(s: Phaser.Scene): void {
  if (s.scene.isActive('help')) return;
  s.scene.launch('help', { from: s.scene.key });
  s.scene.bringToTop('help');
  s.scene.pause();
}

// --- toasts ---------------------------------------------------------------

interface Toast { title: string; body: string; icon: string }
const queue: Toast[] = [];
let showing = false;
/** A note that slides in at the top. Safe to call right before changing scene. */
export function toast(s: Phaser.Scene, title: string, body: string, icon = 'icon-trophy'): void {
  queue.push({ title, body, icon });
  if (!leaving.has(s)) flushToasts(s);
}
/** The same, but for whichever screen comes next. */
export function tell(_s: Phaser.Scene, title: string, body: string, icon: string): void {
  queue.push({ title: title.toUpperCase(), body, icon });
}
export function toastAchievements(s: Phaser.Scene, list: Achievement[], now = true): void {
  for (const a of list) queue.push({ title: a.name, body: `${a.text}. +${ACHIEVEMENT_COINS} COINS`, icon: 'medal' });
  if (now) flushToasts(s);
}
export function flushToasts(s: Phaser.Scene): void {
  if (showing || !queue.length || !s.scene.isActive()) return;
  showing = true;
  const t = queue.shift()!;
  const w = 430;
  const h = 34 + heightOf(t.body, w - 74);
  const g = s.add.graphics();
  box(g, 0, 0, w, h, { edge: C.gold1, fill: C.night1 });
  const root = s.add.container((VIEW_W - w) / 2, -h - 10, [g, pic(s, 34, h / 2, t.icon, 36), text(s, 62, 10, t.title, 2, C.gold1), text(s, 62, 32, wrap(t.body, w - 74, 2), 2, C.cream1)]).setDepth(D.toast).setScrollFactor(0);
  const finish = () => { showing = false; };
  // If the scene ends early, let the next one carry on with the queue.
  root.once('destroy', finish);
  audio.reveal(1);
  s.tweens.chain({ targets: root, tweens: [{ y: 4, duration: 260, ease: 'Back.Out' }, { y: -h - 10, delay: 2300, duration: 220 }], onComplete: () => { root.destroy(); finish(); flushToasts(s); } });
}

/** Shown on the first line of menus that spend coins. */
export function purse(s: Phaser.Scene, x: number, y: number, home: Home): { root: Phaser.GameObjects.Container; refresh: () => void } {
  const t = text(s, 18, -8, String(home.coins), 2, C.butter);
  const root = s.add.container(x, y, [pic(s, 0, 0, 'coin-0', 24), t]).setDepth(D.bar + 1);
  return { root, refresh: () => t.setText(String(home.coins)) };
}
