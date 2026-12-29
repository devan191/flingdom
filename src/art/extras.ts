/** Everybody who turns up when a place comes down: townspeople, mourners, a dog, a few sheep, and a good many pictures. */
import { drawFoe, finish, person, type FoePose } from './heroes';
import { drawMonster } from './monsters';
import { C } from './palette';
import { Px } from './px';
import { W } from './scenic';

type Art = Record<string, () => Px>;
const SPEAKING: FoePose[] = ['idle', 'blink', 'talk', 'laugh', 'panic', 'worry', 'sad', 'dizzy'];

interface Coat { top: string[]; robe?: boolean; legs?: string; hair: string; hat?: 'bobble' | 'flat' | 'scarf' | 'bun' | 'brim'; tone?: string; muffler?: string; beard?: string }
/** Eight people whom nobody has met, in their outdoor things. The first four are from the snow, and the rest from the sea. */
const FOLK: Coat[] = [
  { top: [C.imp0, C.wood1, C.wood2], robe: true, hair: C.wood2, hat: 'bobble', tone: C.imp1, muffler: C.cream0 },
  { top: [C.blue1, C.blue2, C.blue3], legs: C.wood3, hair: C.steel1, hat: 'flat', tone: C.steel3, muffler: C.gold1, beard: C.steel1 },
  { top: [C.slime2, C.slime3, C.grass3], robe: true, hair: C.hair, hat: 'scarf', tone: C.coral, muffler: C.coral },
  { top: [C.lord1, C.lord2, C.lord3], legs: C.night1, hair: C.wood1, hat: 'bobble', tone: C.gold1, muffler: C.blue0 },
  { top: [C.sand1, C.sand2, C.sand3], legs: C.blue3, hair: C.wood3, hat: 'brim', tone: C.sand3 },
  { top: [C.glass1, C.glass2, C.glass3], robe: true, hair: C.steel0, hat: 'bun', tone: C.steel1 },
  { top: [C.coral, C.rose, C.plum], robe: true, hair: C.wood2, hat: 'scarf', tone: C.butter },
  { top: [C.steel1, C.steel2, C.steel3], legs: C.wood3, hair: C.wood0, hat: 'flat', tone: C.wood2, beard: C.wood1 },
];
function folk(o: Coat, pose: FoePose): Px {
  const p = person({ top: o.top, robe: o.robe, legs: o.legs, hair: o.hair }, pose);
  const t = o.tone ?? o.hair;
  if (o.hat === 'bobble') p.ball(17, 9, 8, 5, [t, t, C.night1]).rect(9, 11, 16, 3, C.cream0).rect(9, 13, 16, 1, C.cream2).ball(17, 4, 2.6, 2.4, [W, C.cream0, C.cream2]);
  if (o.hat === 'flat') p.rect(9, 9, 16, 4, t).rect(9, 9, 16, 1, C.steel1).rect(6, 12, 13, 2, C.night0);
  if (o.hat === 'scarf') p.ball(17, 10, 8, 5.4, [t, t, C.imp3]).rect(9, 12, 2, 12, t).rect(23, 12, 2, 12, C.imp3).rect(13, 25, 8, 2, t).rect(12, 13, 10, 1, C.imp3);
  if (o.hat === 'bun') p.ball(17, 11, 8, 4, [W, C.steel0, t]).ball(17, 5, 3.2, 3, [W, C.steel0, t]);
  if (o.hat === 'brim') p.rect(11, 6, 12, 6, t).rect(11, 6, 12, 1, C.sand1).rect(5, 11, 24, 2, C.sand4).rect(5, 11, 24, 1, C.sand2).rect(11, 9, 12, 2, C.imp2);
  if (o.beard && pose !== 'panic') p.rect(12, 22, 10, 4, o.beard).rect(14, 26, 6, 1, o.beard).rect(15, 23, 4, 1, C.ink);
  if (o.muffler) p.rect(10, 25, 14, 3, o.muffler).rect(10, 27, 14, 1, C.cream3).rect(20, 28, 3, 6, o.muffler);
  return finish(p);
}

/** Black, and well worn. */
const CREPE: Coat[] = [
  { top: [C.royal3, C.night1, C.night0], robe: true, hair: C.wood2, hat: 'scarf', tone: C.night1 },
  { top: [C.royal2, C.royal3, C.night0], legs: C.night0, hair: C.steel1, hat: 'flat', tone: C.night1, beard: C.steel1 },
  { top: [C.night1, C.night0, C.ink], robe: true, hair: C.imp2, hat: 'bun', tone: C.imp2 },
  { top: [C.royal3, C.night1, C.ink], legs: C.ink, hair: C.wood1, hat: 'brim', tone: C.night1 },
];
function mourner(o: Coat, pose: FoePose, holding: 'basket' | 'cabbage' | null): Px {
  const p = person({ top: o.top, robe: o.robe, legs: o.legs, hair: o.hair }, pose);
  const t = o.tone ?? o.hair;
  if (o.hat === 'scarf') p.ball(17, 10, 8, 5.4, [C.royal2, t, C.night0]).rect(9, 12, 2, 12, t).rect(23, 12, 2, 12, C.night0).rect(13, 25, 8, 2, t);
  if (o.hat === 'flat') p.rect(9, 9, 16, 4, t).rect(9, 9, 16, 1, C.royal2).rect(6, 12, 13, 2, C.ink);
  if (o.hat === 'bun') p.ball(17, 11, 8, 4, [C.coral, t, C.imp3]).ball(17, 5, 3.2, 3, [C.coral, t, C.imp3]);
  if (o.hat === 'brim') p.rect(12, 3, 10, 9, t).rect(12, 3, 3, 9, C.royal3).rect(7, 11, 20, 2, C.ink).rect(7, 11, 20, 1, C.royal3);
  if (o.beard && pose !== 'panic') p.rect(12, 22, 10, 4, o.beard).rect(15, 23, 4, 1, C.ink);
  p.rect(6, 28, 4, 3, C.ink).rect(6, 28, 4, 1, C.royal2);
  if (holding) {
    p.rect(9, 31, 15, 7, C.wood1).rect(9, 31, 15, 1, C.wood0).rect(9, 37, 15, 1, C.wood3); for (let i = 1; i < 14; i += 3) p.rect(9 + i, 33, 1, 4, C.wood2);
    if (holding === 'cabbage') p.ball(16, 29, 5, 4, [C.slime0, C.slime1, C.slime2, C.slime3]);
  }
  return finish(p);
}
/** All of it, with the whole face. Head back, mouth open, and one hand up to it with a handkerchief as big as a pillowcase. */
function weeping(o: Coat, beat: 0 | 1, cabbage: boolean): Px {
  const p = mourner(o, 'laugh', null);
  // The face: shut eyes that slope down at the sides, and a mouth like a letterbox.
  p.rect(11, 15, 12, 10, C.skin0).rect(21, 15, 2, 10, C.skin1);
  p.line(12, 18, 15, 17, C.ink).line(18, 17, 21, 18, C.ink).line(12, 15, 15, 14, C.hair).line(18, 14, 21, 15, C.hair);
  p.rect(14, 20 - beat, 6, 4 + beat, C.ink).rect(15, 23, 4, 1, C.imp1);
  p.rect(12, 19, 2, 6, C.glass1).rect(20, 19, 2, 6, C.glass1).rect(beat ? 12 : 13, 20, 1, 4, W).rect(beat ? 21 : 20, 20, 1, 4, W);
  // What leaves the face at speed.
  const drops: [number, number][] = beat ? [[6, 13], [28, 15], [4, 20]] : [[7, 17], [27, 11], [30, 21]];
  for (const [x, y] of drops) p.rect(x, y, 2, 2, C.glass1).set(x, y - 1, C.glass0);
  if (cabbage) p.ball(16, 30, 6, 5, [C.slime0, C.slime1, C.slime2, C.slime3]).rect(9, 29, 3, 3, C.skin0).rect(21, 29, 3, 3, C.skin1);
  else p.rect(20, 21 + beat, 8, 8, W).rect(27, 21 + beat, 1, 8, C.cream2).rect(20, 28 + beat, 8, 1, C.cream2).rect(24, 27 + beat, 4, 4, C.skin1);
  return finish(p);
}

/** A soldier on a wall. sad: he has taken his helmet off, and is holding it in front of him. */
function sentry(pose: FoePose): Px {
  if (pose !== 'sad') return drawFoe('knight', pose);
  const p = person({ top: [C.steel0, C.steel1, C.steel2], legs: C.steel2, wide: 2, hair: C.wood1 }, 'sad');
  p.rect(11, 26, 12, 9, C.blue1).rect(11, 26, 3, 9, C.blue0).rect(20, 26, 3, 9, C.blue2);
  p.ball(17, 32, 7, 6, [C.steel0, C.steel1, C.steel2, C.steel3]).rect(16, 26, 3, 12, C.gold1).rect(12, 32, 11, 3, C.ink).rect(8, 31, 3, 4, C.skin0).rect(23, 31, 3, 4, C.skin1);
  return finish(p);
}
/** The man who holds up a picture of a bell, so that nobody need ring one. */
function bellman(pose: FoePose): Px {
  const p = person({ top: [C.frost1, C.frost2, C.frost3], robe: true, hair: C.steel1 }, pose);
  p.rect(11, 8, 12, 5, C.frost3).rect(11, 8, 12, 1, C.frost1).rect(9, 12, 16, 2, C.frost4);
  p.rect(6, 25, 22, 14, C.wood2).rect(7, 26, 20, 12, C.cream0).rect(7, 37, 20, 1, C.cream2);
  p.rect(16, 27, 2, 2, C.gold2).ball(17, 32, 4.4, 4.4, [C.gold0, C.gold1, C.gold2, C.gold3]).rect(11, 34, 12, 2, C.gold2).rect(16, 36, 2, 1, C.ink);
  p.rect(5, 29, 3, 3, C.skin0).rect(26, 29, 3, 3, C.skin1);
  return finish(p);
}
/** Captain Escrow without his hat, or his voice. */
function barehead(pose: 'idle' | 'blink' | 'talk' | 'sad' | 'worry'): Px {
  const p = person({ top: [C.blue2, C.blue3, C.night0], legs: C.ink, hair: C.wood1 }, pose === 'sad' ? 'blink' : pose);
  // There is not a great deal of it on top.
  p.rect(12, 10, 10, 4, C.skin0).rect(12, 10, 10, 1, C.skin1).rect(10, 13, 2, 7, C.wood1).rect(22, 13, 2, 7, C.wood2);
  p.rect(17, 16, 5, 4, C.ink).line(11, 15, 22, 17, C.ink);
  p.rect(11, 21, 12, 6, C.wood1).rect(13, 27, 8, 2, C.wood2);
  if (pose === 'talk' || pose === 'worry') p.rect(14, 22, 5, 3, C.ink); else p.rect(14, 23, 5, 1, C.ink);
  p.rect(13, 29, 8, 6, C.cream0).rect(12, 29, 1, 6, C.gold1).rect(21, 29, 1, 6, C.gold2).rect(18, 35, 5, 6, null).rect(19, 35, 3, 6, C.wood1);
  return finish(p);
}

/** Brown, with one ear that has never gone the same way as the other. Faces left, like everybody else. */
function dog(pose: 'idle' | 'sit' | 'run' | 'run2', stick: boolean): Px {
  const p = new Px(36, 28);
  const [a, b, c] = [C.fur0, C.fur1, C.fur2];
  const run = pose === 'run' || pose === 'run2';
  if (pose === 'sit') {
    for (let j = 0; j < 16; j++) p.rect(12 - j * 0.1, 10 + j, 8 + j * 0.55, 1, b);
    p.ball(22, 21, 6, 5, [a, b, c]).rect(11, 14, 3, 12, a).rect(16, 16, 3, 10, b).rect(10, 25, 5, 2, a).rect(15, 25, 5, 2, b).rect(12, 12, 4, 8, C.cream1).line(27, 24, 32, 21, b).line(27, 25, 32, 22, c);
  } else {
    const y = pose === 'run' ? 11 : 12;
    p.ball(18, y + 4, 10, 5.4, [a, b, c]).rect(9, y + 3, 5, 5, C.cream1);
    if (pose === 'idle') { for (const x of [10, 14, 23, 26]) p.rect(x, y + 6, 3, 9, x % 2 ? c : b); p.line(28, y + 2, 32, y - 3, b).line(29, y + 2, 33, y - 3, c); }
    if (pose === 'run') { p.line(10, y + 6, 3, y + 11, b).line(11, y + 7, 4, y + 12, b).line(14, y + 7, 9, y + 12, c).line(25, y + 5, 32, y + 11, b).line(24, y + 6, 31, y + 12, b).line(22, y + 7, 27, y + 12, c).line(28, y + 1, 34, y - 1, b); }
    if (pose === 'run2') { p.line(12, y + 6, 17, y + 12, b).line(13, y + 6, 18, y + 12, b).line(14, y + 7, 20, y + 11, c).line(24, y + 6, 19, y + 12, b).line(25, y + 6, 20, y + 12, b).line(28, y + 2, 33, y - 4, b).line(28, y + 3, 33, y - 3, c); }
  }
  // His head, which is mostly nose.
  const [hx, hy] = pose === 'sit' ? [11, 7] : run ? [7, pose === 'run' ? 8 : 9] : [8, 7];
  p.ball(hx, hy, 6, 5.4, [a, b, c]).rect(hx - 8, hy, 6, 4, C.cream1).rect(hx - 8, hy, 6, 1, a).rect(hx - 9, hy, 2, 2, C.ink).rect(hx - 3, hy - 2, 2, 2, C.ink);
  p.rect(hx + 2, hy - 2, 4, 8, c).line(hx + 1, hy - 4, hx + 3, hy - 7, c).line(hx + 2, hy - 4, hx + 4, hy - 7, c);
  p.rect(hx + 1, hy + 5, 5, 1, C.imp1);
  if (stick) p.rect(hx - 15 < 0 ? 0 : hx - 15, hy + 3, 14, 2, C.wood1).rect(hx - 15 < 0 ? 0 : hx - 15, hy + 3, 14, 1, C.wood0);
  else if (run) p.rect(hx - 6, hy + 4, 3, 3, C.pink);
  return finish(p);
}
function sheep(pose: 'idle' | 'sit'): Px {
  const p = new Px(32, 25);
  const low = pose === 'sit' ? 5 : 0;
  if (!low) for (const x of [9, 13, 21, 24]) p.rect(x, 17, 2, 7, C.night1);
  const wool = [W, C.cream0, C.cream1, C.cream2];
  p.ball(18, 12 + low, 11, 7.4, wool); for (const [x, y] of [[9, 8], [14, 5], [20, 5], [26, 8], [28, 13], [10, 15], [24, 17], [16, 18]]) p.ball(x, y + low, 3.6, 3, wool);
  p.ball(6, 11 + low, 4, 4.6, [C.royal3, C.night1, C.night0]).rect(8, 7 + low, 4, 2, C.night1).ball(8, 6 + low, 3, 2, wool);
  if (low) p.rect(3, 10 + low, 3, 1, C.cream2); else p.rect(3, 10, 2, 2, W).set(3, 11, C.ink);
  return finish(p);
}

/** A picture, lying in the grass. Down is the back of it. Up is somebody noble, and none of them is her. */
function canvas(n: number, up: boolean): Px {
  const [w, h] = [n === 1 ? 26 : 30, n === 2 ? 22 : 18];
  const p = new Px(w + 4, h + 3);
  // It lies away from you, so the far edge of it is the shorter one.
  const row = (y: number, inset: number, c: string) => { const cut = Math.round(((h - y) / h) * 3) + inset; p.rect(2 + cut, y, w - cut * 2, 1, c); };
  for (let y = 0; y < h; y++) row(y, 0, y < 2 ? C.gold0 : y > h - 3 ? C.gold3 : C.gold1);
  if (!up) {
    for (let y = 2; y < h - 2; y++) row(y, 2, y % 4 === 3 ? C.cream2 : C.cream1);
    p.rect(3, h >> 1, w - 2, 2, C.wood2).rect((w >> 1) + 1, 1, 2, h - 2, C.wood2).rect(6, 4, 6, 3, W).rect(7, 5, 4, 1, C.lord3);
    return finish(p);
  }
  const back = [C.blue3, C.slime3, C.imp3][n];
  for (let y = 2; y < h - 2; y++) row(y, 2, back);
  // Chin up, eyes on the horizon, and a good deal more gold on her than anybody ought to walk about in.
  const x = (w >> 1) + 2;
  p.rect(x - 5, h - 7, 10, 5, [W, C.steel0, C.butter][n]).rect(x - 5, h - 7, 10, 1, C.gold1).rect(x - 3, 3, 6, 7, C.skin0).rect(x - 4, 2, 8, 2, [C.gold1, C.wood3, C.gold0][n]).rect(x - 4, 3, 1, 8, [C.gold1, C.wood3, C.gold0][n]).rect(x + 3, 3, 1, 8, [C.gold2, C.ink, C.gold1][n]);
  p.rect(x - 2, 6, 1, 1, C.ink).rect(x + 1, 6, 1, 1, C.ink).rect(x - 1, 8, 2, 1, C.imp2);
  return finish(p);
}
/** One drawer, pulled right out, with a card on the front. */
function drawer(): Px {
  const p = new Px(15, 14);
  p.rect(2, 1, 11, 6, C.ink).rect(3, 2, 9, 4, C.night1).rect(1, 6, 13, 7, C.steel1).rect(1, 6, 13, 1, C.steel0).rect(1, 12, 13, 1, C.steel3).rect(4, 8, 7, 2, C.cream0).rect(6, 11, 3, 1, C.gold1);
  return finish(p);
}
/** Down on the grass, with his feet out in front. He has never had any before now. */
function golemSitting(shut: boolean): Px {
  const p = new Px(36, 31);
  p.blit(drawMonster('golem', shut ? 'blink' : 'idle'), 3, 0);
  for (const x of [3, 22]) p.ball(x + 5, 26, 5.4, 4, [C.cream1, C.cream2, C.cream3, C.cream4]).rect(x + 2, 26, 5, 1, C.cream4);
  return finish(p);
}

/** All of them, by name and pose, for the catalogue. */
export function extras(): Art {
  const art: Art = {};
  FOLK.forEach((o, i) => { for (const q of SPEAKING) art[`folk${i + 1}-${q}`] = () => folk(o, q); });
  CREPE.forEach((o, i) => {
    const hold = i === 0 ? 'cabbage' : i === 3 ? null : 'basket';
    for (const q of SPEAKING) art[`black${i + 1}-${q}`] = () => mourner(o, q, hold);
    art[`black${i + 1}-weep`] = () => weeping(o, 0, i === 0);
    art[`black${i + 1}-weep2`] = () => weeping(o, 1, i === 0);
  });
  for (const q of SPEAKING) { art[`sentry-${q}`] = () => sentry(q); art[`bellman-${q}`] = () => bellman(q); }
  for (const q of ['idle', 'blink', 'talk', 'sad', 'worry'] as const) art[`barehead-${q}`] = () => barehead(q);
  for (const q of ['idle', 'sit', 'run', 'run2'] as const) { art[`dog-${q}`] = () => dog(q, false); art[`dogstick-${q}`] = () => dog(q, true); }
  for (const q of ['idle', 'sit'] as const) art[`sheep-${q}`] = () => sheep(q);
  for (const n of [0, 1, 2]) { art[`canvas${n + 1}-idle`] = () => canvas(n, false); art[`canvas${n + 1}-up`] = () => canvas(n, true); }
  art['drawerout'] = drawer;
  art['golem-sit'] = () => golemSitting(false);
  art['golem-doze'] = () => golemSitting(true);
  art['golem-shut'] = () => drawMonster('golem', 'blink');
  return art;
}
