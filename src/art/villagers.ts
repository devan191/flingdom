/** People who are not in anybody's army. Built on the same stout figure as the heroes. */
import { finish, person, type FoePose } from './heroes';
import { C } from './palette';
import type { Px } from './px';

export const VILLAGERS = ['hob', 'nan', 'ivy', 'pip', 'crisp'] as const;
export type Villager = (typeof VILLAGERS)[number];

/** Two sisters, one pattern, different wool. */
function sister(shawl: readonly [string, string, string], pose: FoePose): Px {
  const p = person({ top: [C.cream1, C.cream2, C.cream3], robe: true, hair: C.steel1 }, pose);
  p.ball(17, 7, 5, 4, [C.steel0, C.steel1, C.steel2]).rect(11, 11, 12, 2, C.steel0);
  for (let j = 0; j < 8; j++) p.rect(7 - (j >> 2), 25 + j, 7 - Math.max(0, j - 3), 1, shawl[j % 3 === 2 ? 2 : 0]).rect(20 + Math.max(0, j - 3), 25 + j, 7 - Math.max(0, j - 3) + (j >> 2), 1, shawl[j % 3 === 2 ? 2 : 1]);
  p.rect(9, 25, 16, 3, shawl[1]).rect(9, 25, 16, 1, shawl[0]).rect(16, 28, 3, 3, C.gold1);
  return finish(p);
}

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
};
export const drawVillager = (k: Villager, pose: FoePose): Px => PEOPLE[k](pose);
