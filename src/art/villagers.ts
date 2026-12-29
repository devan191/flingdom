/** People who are not in anybody's army. Built on the same stout figure as the heroes. */
import { aldousHead, finish, person, type FoePose } from './heroes';
import { C } from './palette';
import { Px } from './px';

export const VILLAGERS = ['hob', 'nan', 'ivy', 'pip', 'crisp', 'bram', 'wilf', 'bea', 'dorcas', 'amos', 'lamb', 'snell', 'dot', 'mab', 'ned', 'halloway', 'posy', 'tobit', 'lavender', 'gil', 'otty', 'dunnock', 'perpetua', 'tess', 'aldous', 'nephew'] as const;
export type Villager = (typeof VILLAGERS)[number];

/** Two sisters, one pattern, different wool. */
function sister(shawl: readonly [string, string, string], pose: FoePose): Px {
  const p = person({ top: [C.cream1, C.cream2, C.cream3], robe: true, hair: C.steel1 }, pose);
  p.ball(17, 7, 5, 4, [C.steel0, C.steel1, C.steel2]).rect(11, 11, 12, 2, C.steel0);
  for (let j = 0; j < 8; j++) p.rect(7 - (j >> 2), 25 + j, 7 - Math.max(0, j - 3), 1, shawl[j % 3 === 2 ? 2 : 0]).rect(20 + Math.max(0, j - 3), 25 + j, 7 - Math.max(0, j - 3) + (j >> 2), 1, shawl[j % 3 === 2 ? 2 : 1]);
  p.rect(9, 25, 16, 3, shawl[1]).rect(9, 25, 16, 1, shawl[0]).rect(16, 28, 3, 3, C.gold1);
  return finish(p);
}

const W = '#ffffff';
const PEOPLE: Record<Villager, (pose: FoePose) => Px> = {
  // The lamplighter: a long coat, a white beard, and a light on a stick.
  hob(pose) {
    const p = person({ top: ['#6b5a8a', '#4a3d68', '#32284a'], robe: true, belt: C.wood2, hair: C.steel0 }, pose);
    p.rect(9, 8, 16, 4, '#32284a').rect(5, 11, 24, 2, C.ink).rect(9, 8, 16, 1, '#6b5a8a').rect(9, 10, 16, 1, C.gold2);
    const mouth = pose === 'talk' || pose === 'laugh' || pose === 'panic';
    for (let j = 0; j < 9; j++) p.rect(11 + (j >> 1), 22 + j, 12 - (j >> 1) * 2, 1, j % 3 === 1 ? C.steel1 : C.steel0);
    if (mouth) p.rect(14, 22, 5, 3, C.ink).rect(15, 24, 3, 1, C.imp1); else p.rect(14, 23, 5, 1, C.steel2);
    p.rect(28, 6, 1, 35, C.wood1).rect(29, 6, 1, 35, C.wood3).rect(26, 1, 6, 7, C.ink).rect(27, 2, 4, 5, C.gold1).rect(28, 3, 2, 3, C.gold0);
    return finish(p);
  },
  nan: (pose) => sister([C.coral, C.imp1, C.imp2], pose),
  ivy: (pose) => sister([C.slime1, C.slime2, C.slime3], pose),
  // A boy under a cow-coloured blanket. The horns are spoons.
  pip(pose) {
    const p = person({ top: [C.cream0, C.cream1, C.cream2], legs: C.wood2, hair: C.wood2 }, pose);
    p.rect(8, 9, 18, 5, C.cream0).rect(7, 12, 3, 22, C.cream1).rect(24, 12, 3, 22, C.cream2).rect(8, 26, 18, 8, C.cream1);
    p.ball(12, 30, 3, 3, [C.night0]).ball(22, 28, 3, 2.5, [C.night0]).ball(20, 10, 3, 1.6, [C.night0]);
    for (const [x, s] of [[7, -1], [26, 1]] as const) p.rect(x, 5, 1, 6, C.steel1).ball(x + s, 3, 2, 2.6, [C.steel0, C.steel1, C.steel2]);
    return finish(p);
  },
  // The clerk of booth one: a green eyeshade, sleeve garters, and a pencil he has been meaning to sharpen.
  crisp(pose) {
    const p = person({ top: [C.cream0, C.cream1, C.cream2], legs: C.steel3, belt: C.wood3, hair: C.wood3 }, pose);
    p.rect(12, 25, 3, 9, C.steel3).rect(19, 25, 3, 9, C.steel3).rect(15, 26, 4, 5, C.imp2).rect(16, 26, 2, 7, C.imp1);
    p.rect(6, 28, 4, 2, C.steel3).rect(24, 28, 4, 2, C.steel3).rect(9, 11, 16, 2, C.slime3).rect(8, 13, 18, 2, C.slime2).rect(8, 13, 18, 1, C.slime1);
    p.rect(24, 12, 5, 1, C.gold1).rect(28, 12, 2, 1, C.ink);
    return finish(p);
  },
  // The bell ringer: a sheepskin coat, a cap with the ears down, and a moustache with frost in it.
  wilf(pose) {
    const p = person({ top: ['#a8764a', '#865636', '#5e3a2a'], robe: true, wide: 1, hair: C.steel1 }, pose);
    p.rect(9, 7, 16, 5, C.wood2).rect(9, 7, 16, 1, C.wood1).rect(8, 11, 18, 2, C.cream1).rect(6, 11, 4, 11, C.cream1).rect(6, 20, 4, 2, C.cream3).rect(24, 11, 4, 11, C.cream2).rect(24, 20, 4, 2, C.cream3);
    p.rect(9, 25, 16, 3, C.cream0).rect(9, 27, 16, 1, C.cream2).rect(15, 28, 4, 12, C.cream1).rect(18, 28, 1, 12, C.cream3);
    p.rect(12, 21, 10, 2, C.steel0).rect(11, 22, 3, 2, C.steel1).rect(20, 22, 3, 2, C.steel1);
    return finish(p);
  },
  // Eight years old, most of it scarf.
  bea(pose) {
    const p = person({ top: [C.blue0, C.blue1, C.blue2], legs: C.blue3, hair: C.wood2 }, pose);
    p.ball(17, 9, 9, 6, [C.butter, C.gold1, C.gold2]).rect(8, 11, 18, 3, C.gold2).ball(17, 2, 3.4, 3, ['#ffffff', C.cream0, C.cream2]);
    for (let x = 9; x < 25; x += 3) p.rect(x, 11, 1, 3, C.gold3);
    p.rect(8, 23, 18, 5, C.slime2).rect(8, 23, 18, 1, C.slime1).rect(8, 27, 18, 1, C.slime3).rect(21, 27, 5, 9, C.slime2).rect(25, 27, 1, 9, C.slime3);
    for (const x of [11, 15, 19, 23]) p.rect(x, 24, 1, 3, C.slime1);
    p.rect(12, 30, 9, 10, C.glass2).rect(12, 30, 2, 10, C.glass0).rect(19, 30, 2, 10, C.glass3).rect(12, 28, 9, 2, C.imp1);
    return finish(p);
  },
  // Keeps the inn. Sleeves rolled up in a snowstorm.
  dorcas(pose) {
    const p = person({ top: [C.coral, C.imp2, C.imp3], robe: true, wide: 2, hair: C.gold3 }, pose);
    p.ball(17, 6, 5, 4, [C.gold2, C.gold3, C.wood3]).rect(10, 10, 14, 2, C.gold3).rect(20, 4, 6, 1, C.cream1);
    p.rect(12, 26, 10, 14, '#ffffff').rect(12, 26, 1, 14, C.cream1).rect(21, 26, 1, 14, C.cream2).rect(12, 33, 10, 1, C.cream2).rect(14, 35, 6, 3, C.cream0).rect(14, 35, 6, 1, C.cream2);
    p.rect(6, 25, 5, 3, C.blue0).rect(5, 28, 3, 6, C.blue0).rect(5, 30, 3, 1, C.blue1).rect(5, 33, 3, 1, C.blue1);
    return finish(p);
  },
  // Bald on top, a cardigan done up on the wrong buttons, and somebody else's slippers.
  amos(pose) {
    const p = person({ top: [C.slime2, C.slime3, C.grass3], legs: C.wood3, hair: C.steel1 }, pose);
    p.rect(11, 8, 12, 4, C.skin0).rect(13, 7, 8, 1, C.skin0).rect(20, 8, 3, 4, C.skin1).rect(8, 13, 3, 5, C.steel0).rect(23, 13, 3, 5, C.steel1);
    p.rect(16, 25, 2, 10, C.cream1).rect(16, 28, 2, 1, C.wood2).rect(16, 32, 2, 1, C.wood2).rect(12, 30, 3, 3, C.wood1);
    p.rect(9, 38, 7, 3, C.pink).rect(17, 38, 7, 3, C.pink).rect(9, 38, 7, 1, '#ffffff').rect(17, 38, 7, 1, '#ffffff');
    return finish(p);
  },
  // The assistant keeper. Round spectacles, mittens, and more keys than anybody could want.
  lamb(pose) {
    const p = person({ top: [C.royal0, C.royal1, C.royal2], robe: true, belt: C.gold3, hair: C.wood3 }, pose);
    p.ball(17, 7, 6, 4, [C.wood2, C.wood3]).rect(9, 10, 3, 9, C.wood3).rect(22, 10, 3, 9, C.wood3);
    for (const x of [11, 18]) p.rect(x, 14, 5, 1, C.gold2).rect(x, 18, 5, 1, C.gold2).rect(x, 14, 1, 5, C.gold2).rect(x + 4, 14, 1, 5, C.gold2);
    p.rect(16, 15, 2, 1, C.gold2).rect(12, 25, 10, 2, '#ffffff').rect(16, 27, 2, 2, C.imp1);
    p.ball(23, 35, 3, 3, [C.steel1, C.steel2]).rect(22, 34, 2, 2, C.royal2); for (const x of [20, 23, 26]) p.rect(x, 37, 1, 4, C.steel1);
    return finish(p);
  },
  // Minds the lamps on the front. An oilskin, a drip on the end of his nose, and a pole.
  snell(pose) {
    const p = person({ top: [C.butter, C.gold1, C.gold2], robe: true, wide: 1, hair: C.steel1 }, pose);
    p.ball(17, 9, 8, 6, [C.butter, C.gold1, C.gold2]).rect(6, 12, 22, 2, C.gold2).rect(6, 12, 22, 1, C.butter).rect(22, 13, 7, 2, C.gold3);
    p.rect(9, 18, 2, 6, C.steel1).rect(23, 18, 2, 6, C.steel1).rect(16, 25, 2, 15, C.gold3); for (const y of [27, 31, 35]) p.rect(18, y, 2, 1, C.wood3);
    p.set(17, 21, C.glass1).rect(30, 5, 1, 36, C.wood1).rect(31, 5, 1, 36, C.wood3).rect(28, 2, 4, 2, C.steel1).rect(28, 2, 1, 5, C.steel2);
    return finish(p);
  },
  // Six. A coat that is ready to go, and a label on it with her name.
  dot(pose) {
    const p = person({ top: [C.coral, C.imp1, C.imp2], robe: true, hair: C.imp0 }, pose);
    p.ball(17, 9, 8, 5, [C.coral, C.imp0, C.wood1]);
    for (const x of [5, 25]) p.ball(x + 2, 15, 3, 4, [C.coral, C.imp0, C.wood1]).rect(x + 1, 11, 3, 2, C.slime1);
    p.rect(13, 18, 1, 1, C.wood1).rect(20, 18, 1, 1, C.wood1).rect(16, 26, 2, 14, C.imp3); for (const y of [27, 31, 35]) p.rect(14, y, 2, 2, C.gold1);
    p.rect(20, 28, 6, 4, C.cream0).rect(20, 28, 6, 1, '#ffffff').rect(21, 30, 4, 1, C.lord3).rect(8, 24, 18, 2, C.slime2);
    return finish(p);
  },
  // Thirty now. Rolled sleeves, earth on her apron, and a leaf in her hair.
  mab(pose) {
    const p = person({ top: [C.glass1, C.glass2, C.glass3], robe: true, hair: C.wood3 }, pose);
    p.ball(17, 9, 8, 5, [C.wood1, C.wood2, C.wood3]).rect(8, 11, 3, 13, C.wood2).rect(23, 11, 3, 13, C.wood3).ball(25, 24, 2.4, 3, [C.wood2, C.wood3]);
    p.rect(12, 5, 4, 2, C.slime1).rect(14, 4, 3, 2, C.slime2).rect(12, 26, 10, 13, C.wood1).rect(12, 26, 1, 13, C.wood0).rect(21, 26, 1, 13, C.wood3).rect(14, 32, 6, 4, C.wood2).rect(15, 30, 2, 3, C.slime1).rect(17, 29, 1, 3, C.slime2);
    return finish(p);
  },
  // Was the lookout once. A blue jersey, a grey beard, and eyes that are used to a long way off.
  ned(pose) {
    const p = person({ top: [C.blue2, C.blue3, C.deep1], legs: C.steel3, wide: 1, hair: C.steel1 }, pose);
    p.ball(17, 9, 8, 5, [C.blue1, C.blue2, C.blue3]).rect(9, 11, 16, 3, C.blue2).rect(9, 11, 16, 1, C.blue1).ball(17, 3, 2, 2, [C.steel0, C.steel1]);
    const mouth = pose === 'talk' || pose === 'laugh' || pose === 'panic';
    for (let j = 0; j < 6; j++) p.rect(10 + (j >> 1), 21 + j, 14 - (j >> 1) * 2, 1, j % 2 ? C.steel1 : C.steel0);
    if (mouth) p.rect(14, 21, 6, 3, C.ink).rect(15, 23, 4, 1, C.imp1); else p.rect(14, 22, 6, 1, C.steel3);
    for (const y of [28, 31]) for (let x = 9; x < 25; x += 2) p.rect(x, y + ((x >> 1) % 2), 1, 1, C.blue1);
    return finish(p);
  },
  // Keeps the inn where it is always the last night. Her good dress, and her hat, and her coat over her arm.
  halloway(pose) {
    const p = person({ top: [C.pink, C.rose, C.plum], robe: true, wide: 2, hair: C.steel1 }, pose);
    p.ball(17, 9, 9, 5, [C.steel0, C.steel1, C.steel2]).rect(6, 9, 22, 2, C.plum).ball(17, 6, 7, 4, [C.rose, C.plum, C.night1]).ball(23, 5, 3, 3, [C.butter, C.gold1, C.gold2]).rect(25, 1, 1, 4, C.slime1);
    p.rect(10, 25, 14, 2, '#ffffff').ball(17, 28, 2, 2, [C.gold0, C.gold1]); for (let x = 9; x < 26; x += 3) p.rect(x, 38, 2, 2, C.pink);
    p.rect(3, 30, 7, 9, C.wood2).rect(3, 30, 2, 9, C.wood1).rect(8, 30, 2, 9, C.wood3);
    return finish(p);
  },
  // The Passage Office. A straw boater, a badge, and her lips just about to do something.
  posy(pose) {
    const p = person({ top: ['#ffffff', C.cream0, C.cream2], legs: C.blue2, hair: C.gold2 }, pose);
    p.ball(17, 10, 9, 5, [C.gold1, C.gold2, C.gold3]).rect(8, 12, 3, 9, C.gold2).rect(23, 12, 3, 9, C.gold3).rect(6, 10, 22, 2, C.butter).rect(10, 5, 14, 5, C.butter).rect(10, 8, 14, 2, C.blue1).rect(10, 5, 14, 1, '#ffffff');
    for (let y = 25; y < 35; y += 2) p.rect(10, y, 14, 1, C.blue1); p.rect(10, 34, 14, 6, C.blue2).rect(10, 34, 4, 6, C.blue1).rect(14, 25, 6, 3, C.blue2).rect(16, 28, 2, 3, C.blue3).ball(22, 28, 2, 2, [C.gold0, C.gold1, C.gold2]);
    return finish(p);
  },
  // The Minute. A top hat, a black coat, and one hand that is always holding something small.
  tobit(pose) {
    const p = person({ top: [C.royal3, C.night1, C.night0], robe: true, hair: C.steel1 }, pose);
    p.rect(11, 1, 12, 9, C.night0).rect(11, 1, 3, 9, C.royal3).rect(8, 10, 18, 2, C.ink).rect(8, 10, 18, 1, C.royal3).rect(11, 7, 12, 2, C.night1);
    p.rect(14, 25, 6, 5, W).rect(16, 26, 2, 5, C.ink).rect(9, 17, 2, 6, C.steel1).rect(23, 17, 2, 6, C.steel1).rect(12, 21, 10, 1, C.steel1);
    p.line(19, 31, 25, 33, C.gold2).ball(26, 32, 3, 3, [C.gold0, C.gold1, C.gold2]).rect(25, 31, 3, 3, W).set(26, 32, C.ink).set(26, 31, C.ink);
    return finish(p);
  },
  // Weeps, professionally. A long veil, thrown back, and a handkerchief the size of a pillowcase.
  lavender(pose) {
    const p = person({ top: [C.royal2, C.royal3, C.night1], robe: true, wide: 1, hair: C.steel1 }, pose);
    p.ball(17, 9, 9, 5, [C.royal3, C.night1, C.night0]).rect(7, 11, 3, 17, C.night1).rect(24, 11, 3, 17, C.night0).rect(8, 12, 18, 1, C.night0).rect(10, 12, 14, 2, C.steel0);
    for (let y = 13; y < 27; y += 3) p.set(8, y, C.royal2).set(25, y, C.royal3);
    p.rect(15, 25, 5, 2, C.lord0).ball(17, 28, 2, 2, [C.lord0, C.lord1]).rect(3, 31, 8, 8, W).rect(3, 38, 8, 1, C.cream2).rect(9, 31, 2, 8, C.cream1).rect(4, 33, 1, 4, C.blue0);
    return finish(p);
  },
  // The mason. An apron, forearms, and dust.
  gil(pose) {
    const p = person({ top: [C.cream1, C.cream2, C.cream3], legs: C.royal3, wide: 2, hair: C.cream3 }, pose);
    p.rect(9, 8, 16, 4, C.royal2).rect(9, 8, 16, 1, C.royal1).rect(20, 11, 8, 2, C.royal3).rect(12, 26, 10, 14, C.wood1).rect(12, 26, 1, 14, C.wood0).rect(21, 26, 1, 14, C.wood3).rect(14, 32, 7, 4, C.wood2).rect(16, 29, 1, 5, C.steel1).rect(18, 28, 2, 6, C.wood0);
    p.rect(11, 21, 12, 4, C.cream3).rect(14, 22, 6, 1, pose === 'talk' || pose === 'laugh' || pose === 'panic' ? C.ink : C.cream4).rect(6, 25, 23, 2, C.cream0); for (const [x, y] of [[9, 28], [25, 30], [13, 16], [11, 39]]) p.set(x, y, W);
    return finish(p);
  },
  // Seven, in black, with a crayon. It has got on everything.
  otty(pose) {
    const p = person({ top: [C.royal3, C.night1, C.night0], robe: true, hair: C.imp2 }, pose);
    p.ball(17, 9, 8, 5, [C.imp0, C.wood1, C.wood2]).rect(8, 11, 3, 8, C.wood1).rect(23, 11, 3, 8, C.wood2).ball(17, 3, 4, 3, [C.imp0, C.wood1, C.wood2]).rect(14, 5, 7, 2, C.night0);
    p.rect(11, 25, 12, 3, W).rect(16, 28, 2, 2, C.night0).rect(24, 28, 6, 2, C.gold1).rect(29, 28, 2, 2, C.gold2).set(12, 31, C.gold1).rect(13, 34, 3, 1, C.imp1).rect(19, 36, 2, 1, C.blue0).set(12, 20, C.gold1).rect(9, 38, 3, 3, C.butter);
    return finish(p);
  },
  // The Dead Letter Office. Two pairs of spectacles, sleeve guards, and a pencil in her bun.
  dunnock(pose) {
    const p = person({ top: [C.fur0, C.fur1, C.fur2], robe: true, wide: 1, hair: C.steel2 }, pose);
    p.ball(17, 8, 8, 5, [C.steel1, C.steel2, C.steel3]).ball(17, 3, 4, 3, [C.steel1, C.steel2]).line(11, 5, 23, 1, C.gold1).rect(22, 0, 3, 2, C.pink);
    p.rect(11, 11, 5, 3, C.gold2).rect(18, 11, 5, 3, C.gold2).rect(12, 12, 3, 1, C.glass0).rect(19, 12, 3, 1, C.glass0); for (const x of [11, 18]) p.rect(x, 19, 5, 1, C.gold2);
    p.rect(12, 25, 10, 2, C.cream0).rect(6, 28, 4, 5, C.night1).rect(24, 28, 4, 5, C.night1).rect(12, 30, 10, 7, W).rect(12, 36, 10, 1, C.cream2).rect(14, 32, 6, 1, C.lord3).set(20, 31, C.imp1).rect(12, 30, 10, 1, C.cream1);
    return finish(p);
  },
  // His nurse. An apron, a cap, and arms that you could hide in.
  perpetua(pose) {
    const p = person({ top: [C.steel2, C.steel3, C.night1], robe: true, wide: 3, hair: C.steel0 }, pose);
    p.ball(17, 8, 9, 5, [W, C.cream0, C.cream2]).rect(8, 11, 18, 2, W); for (let x = 8; x < 26; x += 2) p.set(x, 13, W);
    p.rect(11, 25, 12, 16, W).rect(11, 25, 1, 16, C.cream1).rect(22, 25, 1, 16, C.cream2).rect(13, 34, 8, 4, C.cream0).rect(13, 34, 8, 1, C.cream2).set(19, 26, C.wood1).set(20, 27, C.wood1).rect(12, 19, 2, 1, C.pink).rect(20, 19, 2, 1, C.pink);
    return finish(p);
  },
  // Pip's mother, who has walked a long way with ten gold in her hand.
  tess(pose) {
    const p = person({ top: [C.slime2, C.slime3, C.grass3], robe: true, hair: C.wood2 }, pose);
    p.ball(17, 9, 8, 5, [C.wood1, C.wood2, C.wood3]).rect(8, 11, 3, 14, C.wood2).rect(23, 11, 3, 14, C.wood3).rect(7, 25, 20, 4, C.cream2).rect(7, 25, 20, 1, C.cream0).rect(7, 28, 20, 1, C.cream3).rect(21, 28, 5, 8, C.cream2).rect(12, 33, 4, 4, C.wood1).rect(12, 33, 4, 1, C.cream1).rect(9, 38, 3, 2, C.dirt1).rect(20, 39, 4, 1, C.dirt1);
    return finish(p);
  },
  // The king, who is forty. The crown was made for his great-grandfather, and it has paper in it.
  aldous(pose) {
    const p = person({ top: [C.royal3, C.night1, C.night0], robe: true, hair: C.wood3 }, pose);
    aldousHead(p);
    p.rect(14, 25, 6, 4, W).rect(16, 27, 2, 3, C.ink).rect(16, 30, 1, 10, C.ink); for (const y of [31, 34, 37]) p.set(18, y, C.gold1);
    p.rect(6, 27, 5, 3, C.ink).rect(6, 27, 5, 1, C.royal2);
    return finish(p);
  },
  // The same man, two hundred miles later. No crown, and a parcel, which is dry.
  nephew(pose) {
    const p = person({ top: [C.royal3, C.night1, C.night0], robe: true, hair: C.wood3 }, pose);
    aldousHead(p, 11, 14, false);
    p.rect(14, 25, 6, 4, W).rect(16, 30, 1, 10, C.ink).rect(9, 30, 9, 7, C.wood0).rect(9, 30, 9, 1, C.sand0).rect(13, 30, 1, 7, C.imp1).rect(9, 33, 9, 1, C.imp1);
    p.rect(8, 41, 3, 2, C.dirt1).rect(21, 41, 4, 2, C.dirt1).set(20, 21, C.blue0).set(20, 22, C.blue0).set(9, 19, C.blue0).set(25, 27, C.blue1);
    return finish(p);
  },
  // The ferryman. One horn, a blanket for a coat, and nothing on his feet.
  bram(pose) {
    const p = person({ top: ['#6d5a52', '#4c3d3c', '#33292d'], legs: '#4c3d3c', hair: C.steel1 }, pose);
    const skin: Record<string, string> = { [C.skin0]: '#8f6a8c', [C.skin1]: '#6a4a6c' };
    for (let i = 0; i < p.data.length; i++) { const c = p.data[i]; if (c && skin[c]) p.data[i] = skin[c]; }
    p.rect(10, 39, 6, 2, '#8f6a8c').rect(17, 39, 6, 2, '#8f6a8c');
    for (let j = 0; j < 8; j++) p.rect(8 - (j >> 2), 11 - j, 3 - (j >> 2), 1, j > 5 ? C.cream0 : C.cream2);
    p.rect(23, 9, 3, 3, C.cream3).rect(23, 9, 3, 1, C.cream1);
    // Somebody has tried to bandage him, and run out.
    p.rect(11, 16, 11, 2, C.cream0).rect(18, 16, 3, 2, C.imp1).rect(8, 25, 18, 3, '#6d5a52').rect(17, 28, 5, 5, C.imp2).rect(18, 29, 3, 3, C.imp1);
    for (const x of [9, 13, 19, 23]) p.rect(x, 34, 2, 2, '#33292d');
    if (pose !== 'talk') p.rect(13, 22, 7, 3, C.steel1).rect(14, 25, 5, 2, C.steel2);
    return finish(p);
  },
};
/** Flat on his back. */
function fallen(p: Px): Px {
  const o = new Px(p.h, p.w);
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) o.set(y, p.w - 1 - x, p.get(x, y));
  return o;
}
export const drawFallen = (pose: FoePose = 'sad'): Px => fallen(PEOPLE.bram(pose));
/** His face, close to, still lying down. */
export function drawLying(): Px {
  const all = drawFallen();
  const o = new Px(30, 32);
  for (let y = 0; y < 32; y++) for (let x = 0; x < 30; x++) o.set(x, y, all.get(x, y + 1));
  return o;
}
export const drawVillager = (k: Villager, pose: FoePose): Px => PEOPLE[k](pose);
