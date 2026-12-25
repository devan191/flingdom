import type { MonsterKind } from '../sim/defs';
import { C } from './palette';
import { Px } from './px';

/** ready: about to be thrown and loving it. hurt: just met a wall. happy: the wall lost. */
export type MonsterFrame = 'idle' | 'blink' | 'fly' | 'mini' | 'phase' | 'ready' | 'hurt' | 'happy';
type R = readonly string[];
const W = '#ffffff';

const KEY: Record<string, string> = { k: C.ink, w: W, c: C.cream0, e: C.cream1, t: C.cream3, y: C.gold1, Y: C.gold2, G: C.gold0, r: C.imp1, R: C.imp2, s: C.steel0, S: C.steel1, d: C.steel2, D: C.steel3 };

const RAMPS: Record<MonsterKind, [normal: R, evolved: R]> = {
  slime: [[C.slime0, C.slime1, C.slime1, C.slime2, C.slime3], [C.slime0, C.slime1, C.slime2, C.slime3, C.grass3]],
  imp: [[C.imp0, C.imp1, C.imp1, C.imp2, C.imp3], [C.imp1, C.imp2, C.imp3, C.night0, C.ink]],
  ghost: [[W, W, C.ghost1, C.ghost1, C.ghost2], [C.glass0, C.ghost1, C.ghost2, C.ghost3, C.night1]],
  golem: [[C.cream1, C.cream2, C.cream3, C.cream3, C.cream4], [C.cream2, C.cream3, C.cream4, C.night1, C.night0]],
  bat: [[C.lord0, C.lord1, C.lord2, C.lord2, C.lord3], [C.blue0, C.blue2, C.blue3, C.lord3, C.night0]],
  cinder: [[C.gold0, C.peach, C.imp0, C.imp0, C.imp1], [C.gold1, C.imp0, C.imp1, C.imp2, C.imp3]],
  frost: [[W, C.frost0, C.frost1, C.frost1, C.frost2], [C.frost0, C.frost1, C.frost2, C.frost3, C.frost4]],
  zapp: [[W, C.gold0, C.gold1, C.gold1, C.gold2], [W, C.glass0, C.glass1, C.glass2, C.glass3]],
  gulp: [[C.lord2, C.lord3, C.night1, C.night0, C.ink], [C.blue2, C.blue3, C.night0, C.ink, C.ink]],
  mole: [[C.fur0, C.fur0, C.fur1, C.fur1, C.fur2], [C.cream3, C.cream4, C.fur2, C.night1, C.night0]],
  bones: [[W, C.cream0, C.cream0, C.cream1, C.cream2], [C.cream0, C.cream1, C.cream2, C.cream3, C.cream4]],
  mimic: [[C.wood0, C.wood1, C.wood1, C.wood2, C.wood3], [C.gold0, C.gold1, C.gold1, C.gold2, C.gold3]],
};

function eye(p: Px, x: number, y: number, w = 4, h = 5, white: string = W, pupil: string = C.ink): void {
  p.rect(x, y, w, h, white).rect(x + w - 2, y + 1, 2, h - 2, pupil);
}
function eyes(p: Px, frame: MonsterFrame, lx: number, rx: number, y: number, w = 4, h = 5, white: string = W, pupil: string = C.ink): void {
  if (frame === 'blink') p.rect(lx, y + 2, w, 1, C.ink).rect(rx, y + 2, w, 1, C.ink);
  else { eye(p, lx, y, w, h, white, pupil); eye(p, rx, y, w, h, white, pupil); }
}
const bolt = (p: Px, x: number, y: number, c: string) => p.art(x, y, ['..b', '.b.', 'bbb', '.b.', 'b..'], { b: c });

/** Body parts are laid out on a 28x28 grid; ox, oy shift them onto larger canvases. */
const DRAW: Record<MonsterKind, (p: Px, f: MonsterFrame, evo: boolean, ramp: R) => void> = {
  slime(p, f, evo, ramp) {
    const fly = f === 'fly';
    if (evo) for (const [x, y, h] of [[8, 4, 4], [13, 1, 6], [19, 4, 4]]) for (let j = 0; j < h; j++) p.rect(x - Math.floor(j / 2), y + j, 1 + Math.floor(j / 2) * 2, 1, j < 2 ? C.slime0 : C.slime1);
    p.ball(13.5, fly ? 13.5 : 14, fly ? 11 : 10.5, fly ? 9 : 9.5, ramp);
    if (!fly) p.rect(5, 22, 18, 2, C.slime2).rect(3, 23, 22, 2, C.slime3).rect(4, 23, 6, 1, C.slime2);
    p.rect(7, 7, 4, 1, W).rect(6, 8, 2, 2, W);
    p.set(19, 19, ramp[0]).set(8, 20, ramp[0]).set(20, 9, ramp[0]);
    eyes(p, f, 8, 16, 11, 4, 6);
    if (evo) { p.rect(12, 7, 4, 4, f === 'blink' ? C.slime2 : C.gold0); if (f !== 'blink') p.rect(13, 8, 2, 2, C.imp1); }
    if (fly) p.rect(12, 17, 6, 5, C.ink).rect(13, 20, 4, 2, C.imp1).set(12, 17, W);
    else p.rect(10, 19, 8, 1, C.ink).set(9, 18, C.ink).set(18, 18, C.ink).rect(11, 20, 1, 2, W).rect(16, 20, 1, 2, W);
  },
  imp(p, f, evo, ramp) {
    p.ball(13.5, 15.5, 9.5, 9.5, ramp);
    const horn = evo ? ['c......', 'cc.....', 'cce....', '.cce...', '.ccee..', '..ceet.', '...eet.'] : ['c.....', 'cc....', '.ce...', '.cee..', '..eet.'];
    p.art(evo ? 1 : 3, evo ? 1 : 4, horn, KEY).art(evo ? 20 : 19, evo ? 1 : 4, horn.map((s) => [...s].reverse().join('')), KEY);
    p.rect(13, 3, 2, 4, C.cream2).set(14, 2, C.cream2).set(15, 1, C.gold2).rect(15, 0, 2, 2, C.gold0).set(17, 1, C.gold1).set(14, 0, C.gold1);
    if (evo) p.line(6, 20, 9, 22, C.gold1).line(9, 22, 8, 24, C.imp0).line(20, 20, 18, 23, C.gold1).line(13, 8, 11, 10, C.imp0);
    eyes(p, f, 8, 16, 12, 4, 4, C.gold0);
    if (f !== 'blink') p.line(6, 9, 11, 12, C.ink).line(6, 10, 11, 13, C.ink).line(21, 9, 16, 12, C.ink).line(21, 10, 16, 13, C.ink);
    if (f === 'fly') p.rect(10, 18, 8, 5, C.ink).rect(11, 18, 6, 1, W).rect(12, 21, 4, 2, C.gold2);
    else p.rect(9, 19, 10, 3, C.ink).rect(10, 19, 2, 1, W).rect(13, 19, 2, 1, W).rect(16, 19, 2, 1, W).set(11, 21, W).set(14, 21, W).set(17, 21, W);
  },
  ghost(p, f, evo, ramp) {
    p.ball(13.5, 11.5, 9.5, 9.5, ramp, 0.2);
    const wave = f === 'blink' ? 2 : f === 'fly' ? 1 : 0;
    for (let x = 4; x <= 23; x++) {
      const hem = 21 + ((x + wave) % 6 < 3 ? 3 : 0) + (evo && (x + wave) % 6 === 1 ? 2 : 0);
      for (let y = 12; y <= hem; y++) if (!p.get(x, y)) p.set(x, y, x > 19 || y > 20 ? ramp[4] : x > 15 && (x + y) % 2 ? ramp[4] : ramp[2]);
    }
    if (evo) {
      for (const [x, d] of [[5, 0], [8, 1], [20, 0], [23, 1]]) for (let j = 0; j < 11; j++) p.set(x + Math.round(Math.sin(j / 2 + d) * 1.4), 3 + j, j % 3 ? C.glass1 : C.glass2);
      p.rect(7, 2, 14, 2, C.glass1).rect(9, 1, 10, 1, C.glass0);
    }
    if (f === 'blink') p.rect(8, 11, 3, 1, C.ink).rect(16, 11, 3, 1, C.ink);
    else for (const x of [8, 16]) { p.rect(x, 8, 3, 6, C.ink).set(x, 8, ramp[3]).set(x + 2, 13, ramp[3]); if (evo) p.rect(x + 1, 10, 1, 2, C.aur0); }
    p.rect(6, 15, 3, 1, C.coral).rect(18, 15, 3, 1, C.coral);
    if (f === 'fly' || f === 'phase' || evo) p.rect(11, 15, 6, evo ? 7 : 5, C.ink).rect(12, 14, 4, 1, C.ink).rect(12, 19, 4, 1, C.ghost3);
    else p.rect(12, 15, 3, 3, C.ink);
    p.rect(2, 14, 3, 3, ramp[1]).rect(23, 13, 3, 3, ramp[4]);
  },
  golem(p, f, evo, ramp) {
    p.ball(13.5, 14, 12, 11.5, ramp, 0.5);
    // Knock the corners off: boulders are not balls.
    for (const [x, y, w, h] of [[0, 0, 5, 7], [22, 1, 6, 5], [0, 22, 5, 5], [23, 21, 5, 6]]) p.rect(x, y, w, h, null);
    p.line(5, 6, 9, 3, ramp[0]).line(19, 4, 23, 8, ramp[2]).line(18, 21, 22, 17, ramp[4]).line(4, 18, 8, 22, ramp[3]);
    const glow = evo ? C.imp0 : ramp[4];
    p.line(17, 3, 19, 7, glow).line(19, 7, 17, 9, glow).line(4, 16, 7, 18, glow).line(7, 18, 6, 21, glow).line(21, 20, 23, 17, glow);
    if (evo) {
      p.set(18, 6, C.gold0).set(6, 19, C.gold0).set(22, 19, C.gold0);
      for (const [x, y, h] of [[6, 5, 5], [11, 3, 6], [21, 6, 4]]) for (let j = 0; j < h; j++) p.rect(x - (j >> 1), y - h + j + 1, 1 + (j >> 1) * 2, 1, j < 2 ? C.gold0 : C.imp0);
    } else p.rect(6, 3, 9, 2, C.grass1).rect(7, 2, 6, 1, C.grass0).rect(7, 5, 2, 2, C.grass2).rect(12, 5, 1, 1, C.grass2).set(10, 1, C.pink).set(10, 0, C.gold0);
    // Heavy brow and an enormous frown.
    p.rect(5, 10, 18, 3, ramp[3]).rect(5, 10, 18, 1, ramp[1]).rect(12, 13, 4, 5, ramp[1]).rect(15, 13, 1, 5, ramp[3]);
    if (f === 'blink') p.rect(7, 14, 4, 1, C.ink).rect(17, 14, 4, 1, C.ink);
    else for (const x of [7, 17]) p.rect(x, 13, 4, 3, evo ? C.gold0 : W).rect(x + 2, 13, 2, 2, evo ? C.imp2 : C.ink);
    if (f === 'fly') p.rect(9, 19, 10, 4, C.ink).rect(10, 19, 2, 2, C.cream0).rect(16, 19, 2, 2, C.cream0);
    else p.rect(9, 20, 10, 1, C.ink).set(8, 21, C.ink).set(19, 21, C.ink).set(11, 19, C.cream0).set(16, 19, C.cream0);
  },
  bat(p, f, evo, ramp) {
    const up = f === 'fly';
    const wing = (dir: number) => {
      const cx = dir < 0 ? 7 : 20;
      for (let i = 0; i < 9; i++) {
        const top = up ? 9 - i * 0.7 : 13 - Math.sin((i / 8) * Math.PI) * 4;
        const len = (up ? 9 : 7) - Math.abs(i - 4) * 0.4 - (i % 3 === 2 ? 2 : 0);
        for (let j = 0; j < len; j++) p.set(cx + dir * i, top + j, j === 0 ? ramp[1] : i % 3 === 2 ? ramp[2] : evo ? C.imp2 : C.rose);
      }
    };
    wing(-1); wing(1);
    p.ball(13.5, 15, 7.5, 8, ramp, 0.7);
    p.art(6, 2, ['E.....', 'EE....', 'EpE...', 'EppE..', '.EpEE.', '..EEEE'], { E: ramp[2], p: C.pink }).art(16, 2, ['.....E', '....EE', '...EpE', '..EppE', '.EEpE.', 'EEEE..'], { E: ramp[3], p: C.pink });
    p.ellipse(13.5, 18, 5, 4, ramp[1]);
    eyes(p, f, 8, 15, 11, 5, 5, evo ? C.gold0 : W, evo ? C.imp1 : C.ink);
    p.rect(13, 16, 2, 1, C.pink).rect(10, 18, 8, 1, C.ink).rect(11, 19, 1, 2, W).rect(16, 19, 1, 2, W);
    if (up) p.rect(12, 19, 4, 2, C.ink).set(13, 20, C.imp1).set(14, 20, C.imp1);
    p.rect(10, 23, 2, 2, ramp[4]).rect(16, 23, 2, 2, ramp[4]);
    if (evo) p.art(12, 6, ['.mm.', 'mm..', 'mm..', '.mm.'], { m: C.gold0 });
  },
  cinder(p, f, evo, ramp) {
    const [a, b, c] = evo ? [W, C.glass1, C.blue1] : [C.gold0, C.gold1, C.imp1];
    // Flame mohawk and tail flame flicker between frames.
    const k = f === 'blink' ? 1 : f === 'fly' ? 2 : 0;
    for (const [x, h] of [[8, 5], [12, 8 + k % 2], [16, 7], [20, 4 + k]]) for (let j = 0; j < h; j++) {
      const half = Math.max(0, Math.round(Math.sin((j / h) * 2.6) * 2.2));
      const y = 9 - h + j + (x > 18 ? 2 : 0);
      p.rect(x - half, y, half * 2 + 1, 1, c).rect(x - Math.max(0, half - 1), y, Math.max(1, half * 2 - 1), 1, j > h * 0.55 ? a : b);
    }
    for (let i = 0; i < 6; i++) p.rect(21 + i * 0.8, 20 - i, 3, 3, i > 3 ? b : ramp[3]);
    p.set(26, 13, a).set(25, 12, b);
    p.ball(13, 16, 9.5, 8.5, ramp);
    p.ellipse(12, 20, 6, 4, C.gold0);
    for (const [x, y] of [[19, 13], [21, 17], [17, 10], [6, 11]]) p.rect(x, y, 2, 2, evo ? C.gold1 : C.imp2);
    eyes(p, f, 5, 13, 11, 5, 6);
    p.rect(4, 18, 1, 1, C.imp2).rect(9, 18, 1, 1, C.imp2);
    if (f === 'fly') p.rect(7, 19, 8, 4, C.ink).rect(9, 21, 4, 2, C.gold1).set(8, 19, W).set(13, 19, W);
    else p.line(6, 19, 9, 21, C.ink).line(9, 21, 15, 20, C.ink).line(15, 20, 17, 18, C.ink);
    p.rect(5, 23, 4, 3, ramp[3]).rect(16, 23, 4, 3, ramp[4]);
  },
  frost(p, f, evo, ramp) {
    p.ball(13.5, 14.5, 10.5, 10.5, ramp, 0.6);
    for (let k = 0; k < 14; k++) { // shaggy edge
      const a = (k / 14) * Math.PI * 2;
      const x = 13.5 + Math.cos(a) * 10.5;
      const y = 14.5 + Math.sin(a) * 10.5;
      p.line(x, y, x + Math.cos(a + 0.6) * 2.2, y + Math.sin(a + 0.6) * 2.2, Math.sin(a) < 0 ? ramp[0] : ramp[3]);
    }
    const face = evo ? [C.lord1, C.lord2] : [C.frost2, C.frost3];
    p.ellipse(13.5, 14.5, 7.5, 5.5, face[0]).rect(7, 18, 14, 1, face[1]);
    p.art(2, 3, ['e....', 'ee...', '.ee..', '.eet.', '..ett'], KEY).art(21, 3, ['....e', '...ee', '..ee.', '.eet.', 'ett..'], KEY);
    if (evo) for (const [x, h] of [[8, 5], [13, 8], [18, 5]]) for (let j = 0; j < h; j++) p.rect(x - (j >> 1) * 0.7, 6 - h + j, 1 + (j >> 1), 1, j % 2 ? C.glass1 : C.glass0);
    else p.rect(11, 3, 2, 2, ramp[0]).rect(14, 2, 2, 3, ramp[0]);
    eyes(p, f, 8, 16, 11, 4, 5);
    p.rect(12, 15, 4, 2, C.frost4);
    if (f === 'fly') p.rect(9, 18, 10, 4, C.ink).rect(10, 18, 2, 1, W).rect(16, 18, 2, 1, W).rect(12, 20, 4, 2, C.imp1);
    else p.rect(9, 18, 10, 2, C.ink).rect(10, 18, 1, 1, W).rect(12, 18, 1, 1, W).rect(14, 18, 1, 1, W).rect(16, 18, 1, 1, W);
    p.rect(1, 15, 4, 5, ramp[1]).rect(23, 15, 4, 5, ramp[3]).rect(1, 19, 4, 1, C.frost3).rect(23, 19, 4, 1, C.frost4);
  },
  zapp(p, f, evo, ramp) {
    const k = f === 'blink' ? 1 : f === 'fly' ? -1 : 0;
    for (let i = 0; i < 5; i++) for (let j = 0; j < 9 - (i % 2) * 2; j++) p.rect(6 + i * 4 + ((j >> 1) + i + k) % 2, 17 + j, 1 + (j < 4 ? 1 : 0), 1, j % 4 < 2 ? ramp[2] : ramp[4]);
    p.ball(13.5, 11, 10, 9, ramp, 0.5);
    for (let x = 0; x < 28; x++) for (let y = 17; y < 21; y++) if (y > 17 + (x % 4 < 2 ? 1 : 0) && x > 3 && x < 24 && y < 19) p.set(x, y, ramp[4]);
    p.rect(8, 4, 5, 1, W).rect(6, 6, 2, 2, W);
    if (evo) {
      for (const [x, y, r] of [[7, 5, 4], [13, 3, 4.5], [20, 5, 4]]) p.ball(x, y, r, r * 0.8, [C.steel1, C.steel2, C.steel3, C.night1]);
      bolt(p, 2, 8, C.gold0); bolt(p, 23, 9, C.gold0); bolt(p, 12, 19, C.gold0);
    } else { bolt(p, 1, 14, C.glass0); bolt(p, 24, 13, C.glass0); }
    eyes(p, f, 7, 15, 9, 5, 5, W, evo ? C.blue3 : C.blue2);
    if (f === 'fly') p.rect(11, 14, 5, 3, C.ink); else p.line(11, 15, 13, 16, C.ink).line(13, 16, 16, 15, C.ink);
  },
  gulp(p, f, evo, ramp) {
    p.ball(13.5, 14, 11.5, 11.5, [C.lord0, C.lord1, C.lord2, C.lord3], 0.8);
    p.ellipse(13.5, 14, 9.5, 9.5, ramp[3]);
    // A small, badly behaved galaxy.
    for (let t = 0; t < 46; t++) for (const s of [0, Math.PI]) {
      const r = 1 + t * 0.18;
      p.set(13.5 + Math.cos(t * 0.17 + s) * r, 14 + Math.sin(t * 0.17 + s) * r * 0.85, t < 12 ? C.glow : t < 28 ? (evo ? C.glass1 : C.lord0) : evo ? C.blue1 : C.lord1);
    }
    for (const [x, y] of [[8, 9], [19, 10], [7, 17], [20, 18], [16, 6]]) p.set(x, y, W);
    if (f === 'blink') p.rect(8, 9, 4, 1, C.lord0).rect(16, 9, 4, 1, C.lord0);
    else { eye(p, 8, 7, 4, 4, C.gold0, C.imp2); eye(p, 16, 7, 4, 4, C.gold0, C.imp2); }
    const open = f === 'fly' ? 8 : 5;
    p.rect(6, 15, 16, open, C.ink).rect(7, 14, 14, 1, C.ink).rect(8, 15 + open, 12, 1, C.ink);
    for (let i = 0; i < 5; i++) p.rect(7 + i * 3, 14, 2, 2, C.cream0).set(7 + i * 3, 16, C.cream0);
    for (let i = 0; i < 4; i++) p.rect(8 + i * 3, 14 + open, 2, 2, C.cream1).set(9 + i * 3, 13 + open, C.cream1);
    p.set(12, 17, C.lord0).set(16, 18, C.glow);
    if (evo) for (let a = 0; a < 64; a++) {
      const t = (a / 64) * Math.PI * 2;
      const [x, y] = [13.5 + Math.cos(t) * 13.4, 14 + Math.sin(t) * 3.2 + Math.cos(t) * -2.5];
      if (Math.sin(t) > -0.15 || Math.abs(Math.cos(t)) > 0.86) p.set(x, y + 9 - 9 * 1, a % 5 ? C.gold1 : C.gold0);
    }
  },
  mole(p, f, evo, ramp) {
    p.ball(13.5, 16, 10.5, 9.5, ramp, 0.5);
    p.ellipse(9, 18, 6, 4.5, ramp[0]);
    p.ball(5, 16, 2.6, 2.3, [W, C.pink, C.pink, C.coral]);
    if (f === 'blink') p.rect(9, 13, 3, 1, C.ink).rect(16, 13, 3, 1, C.ink);
    else for (const x of [8, 15]) p.ellipse(x + 2, 13, 2.6, 2.6, C.ink).ellipse(x + 2, 13, 1.7, 1.7, C.glass0).set(x + 2, 13, C.ink).set(x + 3, 13, C.ink);
    p.rect(12, 13, 2, 1, C.ink);
    p.rect(7, 20, 6, f === 'fly' ? 4 : 1, C.ink).rect(8, 20, 1, 3, W).rect(10, 20, 1, 3, W);
    const hat = evo ? [C.imp0, C.imp1, C.imp2] : [C.gold0, C.gold1, C.gold2];
    p.ball(15, 8.5, 8.5, 6.5, [hat[0], hat[1], hat[1], hat[2]]);
    for (let y = 9; y < 16; y++) for (let x = 6; x < 25; x++) if (y > 9 && p.get(x, y) && (hat as string[]).includes(p.get(x, y)!)) p.set(x, y, ramp[2]);
    p.rect(4, 9, 21, 2, hat[2]).rect(4, 9, 21, 1, hat[1]).rect(14, 2, 2, 7, hat[2]);
    if (evo) for (let j = 0; j < 8; j++) p.rect(14 - (j >> 1), j - 1, 2 + (j >> 1) * 2, 1, j % 2 ? C.steel0 : C.steel2);
    else p.ball(8, 7, 2.4, 2.4, [W, C.gold0, C.butter, C.steel2]);
    for (const x of [3, 19]) { p.rect(x, 21, 6, 3, C.pink).rect(x, 24, 1, 2, C.cream0).rect(x + 2, 24, 1, 2, C.cream0).rect(x + 4, 24, 1, 2, C.cream0); }
  },
  bones(p, f, evo, ramp) {
    for (const [x0, y0, x1, y1] of [[4, 24, 23, 15], [23, 24, 4, 15]]) {
      p.line(x0, y0, x1, y1, C.cream1).line(x0, y0 - 1, x1, y1 - 1, C.cream0);
      for (const [x, y] of [[x0, y0], [x1, y1]]) p.rect(x - 1, y - 2, 3, 2, C.cream0).rect(x - 1, y + 1, 3, 1, C.cream1);
    }
    p.ball(13.5, 11, 9, 8.5, ramp, 0.2);
    p.rect(8, 17, 12, 6, ramp[1]).rect(8, 22, 12, 1, ramp[3]).rect(19, 17, 1, 6, ramp[3]);
    p.outline(C.ink);
    const eyeC = evo ? C.aur1 : C.imp1;
    for (const x of [7, 15]) { p.rect(x, 9, 5, 6, C.ink).set(x, 9, ramp[1]).set(x + 4, 14, ramp[2]); if (f !== 'blink') p.rect(x + 2, 11, 2, 2, eyeC).set(x + 2, 11, C.gold0); }
    p.rect(13, 14, 2, 3, C.ink);
    const gap = f === 'fly' ? 3 : 1;
    p.rect(9, 19, 10, gap, C.ink);
    for (const x of [10, 13, 16]) p.rect(x, 18, 1, 4, C.ink);
    p.line(17, 3, 19, 6, ramp[4]).line(19, 6, 18, 8, ramp[4]);
    if (evo) {
      p.art(4, -1, ['V...V...V...V...V', 'VV.VVV.VVV.VVV.VV', 'VVVVVVVVVVVVVVVVV', 'VVrVVVVyVVVVyVVrV', 'vvvvvvvvvvvvvvvvv'].map((r) => r.slice(0, 19)), { V: C.lord1, v: C.lord3, r: C.imp1, y: C.gold1 });
      p.rect(10, 11, 1, 1, W).rect(18, 11, 1, 1, W);
    }
  },
  mimic(p, f, evo, ramp) {
    const open = f === 'fly' ? 8 : 5;
    const lid = 12 - open + 1;
    p.rect(3, lid - 5 < 0 ? 0 : lid - 5, 22, 7, ramp[1]).rect(4, Math.max(0, lid - 6), 20, 1, ramp[0]).rect(3, lid + 1, 22, 1, ramp[3]);
    p.rect(3, 13, 22, 11, ramp[1]).rect(3, 22, 22, 2, ramp[3]).rect(3, 17, 22, 1, ramp[3]);
    p.rect(4, lid + 2, 20, 13 - lid, C.ink);
    const metal = evo ? [C.imp0, C.imp1, C.imp2] : [C.gold0, C.gold1, C.gold2];
    for (const x of [3, 12, 22]) p.rect(x, Math.max(0, lid - 5), 3, 7, metal[1]).rect(x, 14, 3, 10, metal[1]).rect(x + 2, 14, 1, 10, metal[2]).rect(x, Math.max(0, lid - 5), 3, 1, metal[0]);
    // Eyes glow in the dark gap; teeth line both edges.
    if (f === 'blink') p.rect(8, lid + 4, 4, 1, C.gold0).rect(16, lid + 4, 4, 1, C.gold0);
    else for (const x of [8, 16]) p.rect(x, lid + 3, 4, 3, C.gold0).rect(x + 1, lid + 3, 2, 3, C.imp1);
    for (let i = 0; i < 7; i++) { p.rect(4 + i * 3, lid + 2, 2, 1, W).set(4 + i * 3, lid + 3, W); p.rect(5 + i * 3, 12, 2, 1, W).set(5 + i * 3, 11, W); }
    p.rect(10, 13, 8, 3, C.coral).rect(10, 16, 7, 5, C.coral).rect(13, 13, 1, 7, C.imp2).rect(11, 21, 5, 1, C.imp2);
    if (evo) { p.rect(6, 19, 2, 2, C.glass1).rect(20, 19, 2, 2, C.lord0).set(6, 19, W).set(20, 19, W); p.rect(18, 18, 2, 2, C.gold0).set(19, 19, C.ink); }
    p.rect(4, 24, 4, 2, ramp[4]).rect(20, 24, 4, 2, ramp[4]);
  },
};

/** Where each face keeps its eyes: left x, right x, top, width, height, and what colour a squint is drawn in. */
const EYES: Record<MonsterKind, [lx: number, rx: number, y: number, w: number, h: number, squint: string]> = {
  slime: [8, 16, 11, 4, 6, C.ink], imp: [8, 16, 12, 4, 4, C.ink], ghost: [8, 16, 8, 3, 6, C.ink], golem: [7, 17, 12, 4, 4, C.ink],
  bat: [8, 15, 11, 5, 5, C.ink], cinder: [5, 13, 11, 5, 6, C.ink], frost: [8, 16, 11, 4, 5, C.ink], zapp: [7, 15, 9, 5, 5, C.ink],
  gulp: [8, 16, 7, 4, 4, C.gold0], mole: [8, 15, 11, 5, 5, C.ink], bones: [7, 15, 9, 5, 6, C.gold0], mimic: [8, 16, 10, 4, 4, C.gold0],
};
function express(p: Px, kind: MonsterKind, f: 'ready' | 'hurt' | 'happy', ramp: R): void {
  const [lx, rx, y, w, h, c] = EYES[kind];
  if (f === 'ready') {
    // Heavy lids slanting towards the middle: pure determination.
    for (let i = 0; i <= w; i++) { const d = Math.round((i / w) * 2.4); p.rect(lx + i, y - 1, 1, 1 + d, ramp[3]).set(lx + i, y + d, C.ink); p.rect(rx + w - 1 - i, y - 1, 1, 1 + d, ramp[3]).set(rx + w - 1 - i, y + d, C.ink); }
    return;
  }
  const mid = y + Math.floor(h / 2);
  if (f === 'hurt') p.line(lx, mid - 2, lx + 3, mid, c).line(lx, mid + 2, lx + 3, mid, c).line(rx + 3, mid - 2, rx, mid, c).line(rx + 3, mid + 2, rx, mid, c);
  else for (const x of [lx, rx]) p.set(x, mid + 1, c).set(x + 1, mid, c).set(x + 2, mid, c).set(x + 3, mid + 1, c).set(x + 1, mid - 1, c).set(x + 2, mid - 1, c);
}

function drawMini(kind: MonsterKind): Px {
  const p = new Px(18, 18);
  const ramp = kind === 'gulp' ? [C.lord1, C.lord2, C.lord3, C.night0] : RAMPS[kind][0];
  if (kind === 'mimic') p.rect(3, 4, 12, 10, ramp[1]).rect(3, 4, 12, 1, ramp[0]).rect(3, 12, 12, 2, ramp[3]).rect(8, 9, 2, 3, C.gold1);
  else p.ball(8.5, 9.5, 6, kind === 'zapp' ? 5 : 6, ramp);
  if (kind === 'imp' || kind === 'frost') p.rect(3, 2, 1, 3, C.cream0).rect(14, 2, 1, 3, C.cream0);
  if (kind === 'bat') p.rect(3, 2, 2, 4, ramp[1]).rect(13, 2, 2, 4, ramp[2]).rect(0, 8, 3, 3, C.rose).rect(15, 8, 3, 3, C.rose);
  if (kind === 'cinder') p.rect(7, 1, 3, 3, C.gold1).set(8, 0, C.gold0);
  if (kind === 'mole') p.rect(4, 3, 10, 3, C.gold1).rect(3, 6, 12, 1, C.gold2);
  if (kind === 'golem') p.rect(5, 3, 5, 1, C.grass1);
  if (kind === 'zapp') for (const x of [5, 8, 11]) p.rect(x, 14, 1, 3, C.gold2);
  if (kind === 'ghost') for (const x of [3, 7, 11]) p.rect(x, 13, 3, 4, ramp[3]);
  const [w, k] = kind === 'bones' ? [C.ink, C.imp1] : kind === 'gulp' ? [C.gold0, C.imp2] : [W, C.ink];
  for (const x of [5, 10]) p.rect(x, 7, 3, 3, w).rect(x + 1, 8, 2, 2, k);
  p.rect(7, 12, 4, 1, C.ink);
  return p.outline(C.ink);
}

export function drawMonster(kind: MonsterKind, frame: MonsterFrame, evolved = false): Px {
  if (frame === 'mini') return drawMini(kind);
  const body = new Px(28, 28);
  const ramp = RAMPS[kind][evolved ? 1 : 0];
  const mood = frame === 'ready' || frame === 'hurt' || frame === 'happy' ? frame : null;
  DRAW[kind](body, mood ? (mood === 'ready' ? 'idle' : 'blink') : frame, evolved, ramp);
  if (mood) express(body, kind, mood, ramp);
  const p = new Px(evolved ? 34 : 30, evolved ? 34 : 30).blit(body, evolved ? 3 : 1, evolved ? 3 : 1);
  p.outline(frame === 'phase' ? C.glass1 : C.ink);
  // Evolved monsters carry a glowing rim so they read at a glance.
  return evolved ? p.outline(C.gold1) : p;
}
