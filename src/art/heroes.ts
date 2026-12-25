import type { FoeKind } from '../sim/defs';
import { C } from './palette';
import { Px } from './px';

const W = '#ffffff';
const KEY: Record<string, string> = {
  k: C.ink, w: W, c: C.cream0, e: C.cream1, t: C.cream3, s: C.steel0, S: C.steel1, d: C.steel2, D: C.steel3,
  b: C.blue0, B: C.blue1, N: C.blue2, n: C.blue3, y: C.gold1, Y: C.gold2, G: C.gold0, p: C.skin0, q: C.skin1, h: C.hair, H: C.wood1,
  r: C.imp1, R: C.imp2, x: C.wood2, X: C.wood3, g: C.grass1, j: C.grass2, l: C.grass0, a: C.glass1, A: C.glass2, z: C.glass3, V: C.lord2, v: C.lord3, o: C.imp0,
};

const SQUIRE = [
  '.....kkkkkk.....', '...kkSsssSdkk...', '..kSswwssssSdk..', '..kSssssssSSdk..', '.kkkkkkkkkkkkkk.', '.kdSssssssSSSDk.', '.kkkkkkkkkkkkkk.',
  '...kppppppppk...', '...kpkppppkpk...', '...kpkppppkpk...', '...kqppppppqk...', '...kqppkkppqk...', '..kkkqppppqkkk..', '.kbBBkkkkkkBBNk.',
  '.kbBkBByyBBkBNk.', '.kppkBBccBBkppk.', '..kkkNBccBNkkk..', '....kNNNNNNk....', '....khhkkhhk....', '....kkkk.kkkk...',
];
const KNIGHT = [
  '......kkkk......', '.....krrrRk.....', '....krrRkkk.....', '...kkkRRkkkkk...', '..kSsswwssSSdk..', '..kSsssyysSSdk..', '..kSsssyysSSdk..',
  '..kkkkkyykkkkk..', '..kkwwkyykwwkk..', '..kSsssyysSSdk..', '..kSksksksSkdk..', '..kSsssssSSSdk..', '...kdSSSSSddk...', '..kkkkkkkkkkkk..',
  '.kSskBBBBBBkSdk.', '.kSdkBByyBBkddk.', '.kkkkByyyyBkkkk.', '.kSkkBByyBNkkSk.', '..kkkNNNNNNkkk..', '...kSSdkkSSdk...', '...kddDkkddDk...', '...kkkkkkkkkk...',
];
const BAILIFF = [
  '....kkkkkkkk....', '....knNBNnnk....', '....knNBNnnk....', '....knNBNnnk....', '....kyyyyYYk....', '..kkkkkkkkkkkk..', '..knnnNNNNnnnk..', '..kkkkkkkkkkkk..',
  '...kppppppppk...', '...kykpppkpk....', '...kykpppkpk....', '...kyppppppk....', '...khhhkkhhhk...', '...khhqppqhhk...', '....kqppppkk....', '.kkkkkkwwkkkkk..',
  'kcccckwrwkknNk..', 'kcttckkrkknnNk..', 'kcccckrknnkppk..', 'kcttcknnnnkkk...', 'kkkkknnnnnk.....', '....kDDkkDDk....', '....kkkk.kkkk...',
];

interface Look { top: [string, string, string]; legs: string | null; belt?: string; skin?: [string, string]; robe?: boolean }
/** A small stout person on a 22x24 canvas: head at rows 9-15, feet on the bottom row. */
function person(look: Look, panic: boolean): Px {
  const p = new Px(22, 26);
  const [hi, mid, lo] = look.top;
  const [s0, s1] = look.skin ?? [C.skin0, C.skin1];
  p.rect(7, 9, 8, 7, s0).rect(14, 9, 1, 7, s1).rect(7, 14, 1, 2, s1).rect(8, 15, 6, 1, s1);
  p.rect(6, 17, 10, 6, mid).rect(6, 17, 2, 6, hi).rect(14, 17, 2, 6, lo).rect(6, 21, 10, 1, look.belt ?? lo);
  if (look.robe) p.rect(5, 21, 12, 4, mid).rect(5, 21, 2, 4, hi).rect(15, 21, 2, 4, lo).rect(5, 24, 12, 1, look.belt ?? lo);
  else if (look.legs) p.rect(7, 23, 3, 2, look.legs).rect(12, 23, 3, 2, look.legs);
  p.rect(3, 17, 2, 3, hi).rect(3, 20, 2, 2, s0).rect(17, 17, 2, 3, lo).rect(17, 20, 2, 2, s1);
  if (panic) {
    p.rect(7, 10, 3, 3, W).rect(12, 10, 3, 3, W).set(8, 11, C.ink).set(13, 11, C.ink).rect(9, 13, 4, 3, C.ink).rect(10, 15, 2, 1, C.imp1);
    p.set(16, 8, C.glass1).set(17, 9, C.glass1).set(17, 10, C.glass2);
  } else p.rect(8, 11, 1, 2, C.ink).rect(12, 11, 1, 2, C.ink).rect(9, 14, 2, 1, s1);
  return p;
}
const finish = (p: Px) => p.outline(C.ink);

function archer(panic: boolean): Px {
  const p = person({ top: [C.grass0, C.grass1, C.grass2], legs: C.wood2, belt: C.wood1 }, panic);
  p.art(5, 4, ['....jjjj....', '..llgggjj...', '.llggggggj..', '.lgggggggjj.', 'llggggggggj.', 'lg........jj', 'g..........j', 'g..........j'], KEY);
  p.line(14, 5, 18, 1, C.imp1).line(15, 5, 19, 2, C.imp2);
  for (let i = 0; i < 17; i++) p.rect(2 - Math.round(Math.sin((i / 16) * Math.PI) * 2.4) + 1, 7 + i, 1, 1, i % 16 < 2 ? C.gold1 : C.wood1);
  p.line(3, 8, panic ? 3 : 5, 15, C.cream1).line(panic ? 3 : 5, 15, 3, 22, C.cream1);
  if (!panic) p.rect(0, 15, 8, 1, C.wood0).rect(0, 14, 1, 3, C.steel0);
  return finish(p);
}
function priest(panic: boolean): Px {
  const p = person({ top: [W, C.cream0, C.cream2], legs: null, belt: C.gold1, robe: true }, panic);
  p.art(6, 1, ['....w.....', '...www....', '..wwwee...', '..wyyye...', '.wwyyyee..', '.wwwyweee.', '.wwwwweee.', 'yyyyyyyyYY'], KEY);
  p.rect(10, 17, 2, 7, C.gold1).rect(8, 18, 6, 1, C.gold2);
  p.rect(2, 9, 1, 16, C.gold2).ball(2, 6, 2.4, 2.4, [W, C.glass0, C.glass1, C.glass2]);
  return finish(p);
}
function engineer(panic: boolean): Px {
  const p = person({ top: [C.cream0, C.imp0, C.wood1], legs: C.blue3, belt: C.wood3 }, panic);
  p.rect(8, 17, 6, 5, C.blue2).rect(8, 17, 1, 5, C.blue1).rect(10, 18, 2, 1, C.gold1);
  p.art(5, 3, ['...oooooo...', '..ooGoooRR..', '..oooooooR..', '.ooooooooRR.', '.kkkkkkkkkk.', '.kaakkaakk..'], KEY);
  if (!panic) p.rect(7, 13, 8, 3, C.hair).rect(10, 14, 2, 1, C.ink);
  // A wrench as long as he is.
  p.rect(2, 10, 2, 11, C.steel1).rect(3, 10, 1, 11, C.steel2).art(0, 6, ['ss..sS', 'ss..sS', 'sssSSS', '.sSSS.'], KEY);
  return finish(p);
}
function mage(panic: boolean): Px {
  const p = person({ top: [C.blue1, C.blue2, C.blue3], legs: null, belt: C.gold1, robe: true }, panic);
  p.art(4, 0, ['..........NN..', '........BNNn..', '.......BBNn...', '......BBNNn...', '.....BBGNNn...', '.....BBNNNnn..', '....BBNNGNnn..', '..yyyyyyyyyyY.', '.BBBNNNNNNNnnn'], KEY);
  if (!panic) p.rect(8, 13, 7, 2, W).rect(8, 15, 6, 4, C.ghost1).rect(9, 19, 4, 2, W).set(10, 21, C.ghost1).rect(10, 14, 2, 1, C.skin1);
  else p.rect(8, 16, 6, 4, C.ghost1).rect(9, 20, 3, 1, W);
  p.rect(2, 9, 1, 16, C.wood1).art(0, 4, ['.A.a.', 'a.w.a', '.awa.', 'a.a.A'], KEY);
  return finish(p);
}
function bombardier(panic: boolean): Px {
  const p = person({ top: [C.imp0, C.imp1, C.imp2], legs: C.steel3, belt: C.gold1 }, panic);
  p.rect(10, 17, 2, 4, C.gold1).set(8, 18, C.gold0).set(13, 18, C.gold2);
  p.art(5, 4, ['...hhhhhX...', '..hHhhhhhX..', '..hhhhhhhX..', '.hyyyhyyyhX.', '.yaaayaaay..'], KEY);
  if (!panic) p.rect(6, 13, 10, 2, C.night1).set(5, 12, C.night1).set(16, 12, C.night1).rect(9, 14, 4, 1, C.skin1);
  // Smoking match and a spare ball.
  p.line(4, 20, 0, 14, C.wood1).rect(0, 12, 2, 2, C.gold1).set(0, 11, C.imp0).set(1, 10, C.steel1);
  p.ball(18, 22, 3, 3, [C.steel1, C.steel3, C.night1, C.ink]);
  return finish(p);
}

function reginald(panic: boolean): Px {
  const p = new Px(42, 44);
  const gold = [C.gold0, C.gold1, C.gold1, C.gold2, C.gold3];
  // Plume like a startled rooster.
  for (let i = 0; i < 9; i++) p.ball(21 + i * 1.7, 4 + Math.abs(i - 3) * 0.9, 3.2, 3, [C.imp0, C.imp1, C.imp2, C.imp3]);
  p.rect(27, 8, 9, 6, C.imp2).rect(30, 13, 6, 3, C.imp3);
  p.rect(13, 25, 18, 13, C.blue1).rect(13, 25, 4, 13, C.blue0).rect(27, 25, 4, 13, C.blue2);
  p.art(18, 27, ['..yy..', '.yyyy.', 'yyyyyy', '.yYYy.', '..YY..'], KEY);
  p.rect(12, 35, 20, 3, C.wood3).rect(20, 35, 4, 3, C.gold1);
  p.rect(14, 38, 6, 5, C.steel1).rect(24, 38, 6, 5, C.steel2).rect(12, 41, 8, 2, C.steel2).rect(22, 41, 8, 2, C.steel3);
  p.ball(12, 27, 5, 4.5, gold).ball(32, 27, 5, 4.5, gold);
  p.rect(33, 30, 4, 8, C.steel1).rect(36, 30, 1, 8, C.steel3).rect(33, 37, 4, 3, C.gold2);
  // Bucket helm.
  p.ball(21.5, 14, 9.5, 8, [C.steel0, C.steel1, C.steel1, C.steel2, C.steel3]).rect(12, 14, 19, 10, C.steel1).rect(12, 14, 4, 10, C.steel0).rect(27, 14, 4, 10, C.steel2);
  p.rect(12, 13, 19, 2, C.gold1).rect(20, 6, 3, 18, C.gold1).rect(22, 6, 1, 18, C.gold2);
  p.rect(13, 16, 7, 4, C.ink).rect(23, 16, 7, 4, C.ink);
  if (panic) p.rect(14, 16, 4, 4, W).rect(24, 16, 4, 4, W).rect(15, 17, 2, 2, C.ink).rect(25, 17, 2, 2, C.ink);
  else p.rect(14, 17, 4, 2, W).rect(24, 17, 4, 2, W).rect(14, 17, 2, 2, C.ink).rect(24, 17, 2, 2, C.ink);
  // The moustache does not fit in the helm.
  const m = panic ? -2 : 0;
  for (let i = 0; i < 12; i++) {
    const y = 22 + Math.round(Math.sin(i / 3.2) * 2.4) - (i > 8 ? i - 8 : 0) + (i > 5 ? m : 0);
    p.rect(20 - i, y, 1, 3 - (i > 9 ? 1 : 0), i % 4 ? C.wood1 : C.wood0).rect(23 + i, y, 1, 3 - (i > 9 ? 1 : 0), i % 4 ? C.wood1 : C.wood2);
  }
  // Shield with a coat of arms: a coin, rampant.
  p.rect(2, 25, 12, 11, C.blue2).rect(3, 36, 10, 2, C.blue2).rect(5, 38, 6, 2, C.blue3).rect(2, 25, 12, 1, C.gold1).rect(2, 25, 1, 11, C.gold1).rect(13, 25, 1, 11, C.gold2);
  p.ball(7.5, 31, 3.6, 3.6, gold).rect(7, 29, 1, 5, C.gold3);
  return p.outline(C.ink);
}

function archmage(panic: boolean): Px {
  const p = new Px(42, 48);
  for (let j = 0; j < 22; j++) { // robe
    const half = 6 + j * 0.36;
    for (let i = -half; i <= half; i++) p.set(21 + i, 25 + j, Math.abs(i) > half - 1.2 ? C.gold1 : i < -half * 0.4 ? C.blue1 : i > half * 0.45 ? C.blue3 : C.blue2);
  }
  for (const [x, y] of [[15, 34], [25, 31], [22, 40], [16, 43], [28, 42]]) p.rect(x, y, 1, 3, C.gold1).rect(x - 1, y + 1, 3, 1, C.gold1);
  p.rect(14, 15, 14, 10, C.skin0).rect(26, 15, 2, 10, C.skin1);
  // Beard in three tiers.
  p.rect(13, 21, 16, 5, W).rect(14, 26, 14, 5, C.ghost1).rect(16, 31, 10, 4, W).rect(18, 35, 6, 3, C.ghost1).rect(20, 38, 2, 2, C.ghost2);
  p.rect(26, 21, 3, 5, C.ghost2).rect(25, 26, 3, 5, C.ghost2);
  if (panic) p.rect(15, 16, 5, 5, W).rect(22, 16, 5, 5, W).rect(17, 18, 2, 2, C.ink).rect(24, 18, 2, 2, C.ink).rect(18, 22, 6, 4, C.ink);
  else p.rect(16, 18, 2, 2, C.ink).rect(23, 18, 2, 2, C.ink).rect(14, 15, 5, 1, W).rect(22, 15, 5, 1, W).rect(19, 24, 4, 1, C.skin1);
  // Jeweller's loupe over one eye.
  p.ellipse(16.5, 18.5, 3.6, 3.6, C.gold1).ellipse(16.5, 18.5, 2.4, 2.4, C.glass0).rect(16, 18, 2, 2, C.ink).line(13, 20, 11, 26, C.gold2);
  p.rect(18, 19, 4, 3, C.skin1).rect(18, 19, 3, 2, C.skin0);
  // Hat, slumped under its own importance.
  for (let j = 0; j < 14; j++) {
    const half = 1.5 + j * 0.62;
    const cx = 21 + (14 - j) * 0.55;
    for (let i = -half; i <= half; i++) p.set(cx + i, 1 + j, i < -half * 0.3 ? C.blue1 : i > half * 0.5 ? C.blue3 : C.blue2);
  }
  p.rect(9, 14, 25, 2, C.blue3).rect(9, 14, 25, 1, C.blue1).rect(14, 11, 16, 3, C.gold1).rect(20, 11, 4, 3, C.imp1).rect(17, 7, 2, 2, C.gold0).rect(27, 3, 3, 3, C.gold0);
  // Brass scales in one hand, a floating ledger by the other.
  p.rect(4, 22, 1, 17, C.gold2).rect(0, 23, 10, 1, C.gold1).rect(0, 29, 4, 2, C.gold1).rect(6, 27, 4, 2, C.gold1).rect(1, 24, 1, 5, C.cream2).rect(7, 24, 1, 3, C.cream2).rect(1, 28, 2, 1, C.glass1);
  p.rect(9, 30, 6, 3, C.blue1).rect(5, 30, 4, 3, C.skin0).rect(29, 28, 5, 3, C.blue3).rect(33, 26, 3, 3, C.skin1);
  p.rect(32, 17, 9, 7, C.imp2).rect(33, 17, 7, 6, C.cream0).rect(36, 17, 1, 6, C.cream2).rect(34, 19, 2, 1, C.cream3).rect(37, 19, 2, 1, C.cream3).rect(34, 21, 2, 1, C.cream3);
  return p.outline(C.ink);
}

function captain(panic: boolean): Px {
  const p = new Px(44, 44);
  p.rect(12, 22, 20, 14, C.blue3).rect(12, 22, 4, 14, C.blue2).rect(18, 22, 8, 14, C.cream0).rect(24, 22, 2, 14, C.cream2);
  p.rect(16, 22, 2, 14, C.gold1).rect(26, 22, 2, 14, C.gold2).rect(12, 33, 20, 3, C.wood3).rect(20, 33, 4, 3, C.gold1);
  for (const y of [24, 28]) p.rect(20, y, 1, 1, C.gold2).rect(23, y, 1, 1, C.gold2);
  p.rect(10, 35, 6, 4, C.blue3).rect(28, 35, 6, 4, C.night0);
  p.rect(14, 36, 6, 6, C.ink).rect(12, 40, 8, 3, C.night1).rect(25, 36, 3, 7, C.wood1).rect(24, 36, 5, 2, C.wood2); // peg leg
  p.rect(9, 21, 6, 3, C.gold1).rect(29, 21, 6, 3, C.gold2);
  p.rect(14, 12, 16, 10, C.skin1).rect(14, 12, 12, 9, C.skin0);
  // Ginger beard with ribbons in it.
  p.rect(13, 17, 18, 5, C.wood1).rect(15, 22, 14, 4, C.wood1).rect(18, 26, 8, 2, C.wood2).rect(14, 17, 5, 2, C.wood0).rect(16, 25, 2, 2, C.imp1).rect(26, 25, 2, 2, C.imp1);
  if (panic) p.rect(15, 12, 5, 5, W).rect(17, 14, 2, 2, C.ink).rect(19, 19, 6, 4, C.ink);
  else p.rect(16, 13, 3, 3, W).rect(16, 14, 2, 2, C.ink).rect(18, 19, 7, 1, C.ink).set(20, 19, C.gold1);
  p.rect(23, 12, 5, 4, C.ink).line(14, 10, 30, 14, C.ink); // eye patch
  p.rect(19, 15, 4, 3, C.coral);
  // Bicorne with a price tag still attached.
  for (let i = -15; i <= 15; i++) { const h = Math.round(7 - (i * i) / 34); const y = 11 - h + (Math.abs(i) > 11 ? -1 : 0); p.rect(22 + i, y, 1, h, C.blue3).set(22 + i, y, C.gold1).set(22 + i, 10, C.blue2); }
  p.ball(22, 7, 2.6, 2.6, [C.cream0, C.cream1, C.cream3]).rect(21, 7, 1, 1, C.ink).rect(23, 7, 1, 1, C.ink);
  p.rect(36, 10, 1, 3, C.cream2).rect(34, 13, 5, 4, C.cream0).rect(35, 15, 3, 1, C.imp1);
  // Hook hand holding a contract, sword on the other side.
  p.rect(8, 23, 5, 7, C.blue2).rect(6, 29, 4, 2, C.gold1).art(1, 27, ['.SS..', 'S..S.', '...S.', '..SSS'], KEY).rect(0, 30, 6, 9, C.cream0).rect(1, 32, 4, 1, C.cream3).rect(1, 34, 3, 1, C.cream3).rect(3, 36, 2, 2, C.imp1);
  p.rect(31, 23, 5, 7, C.night0).rect(33, 29, 3, 3, C.skin1).rect(32, 32, 7, 1, C.gold1).line(35, 33, 40, 42, C.steel0).line(36, 33, 41, 42, C.steel2);
  // The parrot is unimpressed.
  p.ball(32, 16, 3, 4, [C.slime0, C.slime1, C.slime2]).rect(29, 14, 2, 2, C.gold2).set(31, 14, C.ink).rect(33, 20, 2, 3, C.imp1);
  return p.outline(C.ink);
}

function king(panic: boolean): Px {
  const p = new Px(50, 50);
  // Your throne: horned, violet, and clearly not his size.
  p.rect(9, 8, 32, 34, C.lord3).rect(11, 10, 28, 30, C.lord2).rect(13, 12, 24, 26, C.imp3).rect(9, 40, 32, 7, C.lord3).rect(9, 40, 32, 1, C.lord1);
  p.rect(10, 46, 5, 3, C.night0).rect(35, 46, 5, 3, C.night0);
  p.art(4, 0, ['c......', 'cc.....', 'cce....', '.ccee..', '.cceet.', '..ceett', '...eett', '....ett'], KEY).art(39, 0, ['......c', '.....cc', '....cce', '..ccee.', '.cceet.', 'cceet..', 'ceet...', 'eet....'], KEY);
  p.art(21, 7, ['.LLLLLL.', 'LkkLLkkL', 'LkkLLkkL', '.LLkkLL.', '..L..L..'], { L: C.lord0, k: C.ink });
  p.rect(5, 28, 6, 14, C.lord2).rect(39, 28, 6, 14, C.lord3).rect(4, 26, 8, 3, C.lord1).rect(38, 26, 8, 3, C.lord2);
  // A great deal of king.
  p.ball(25, 33, 12.5, 10.5, [C.imp0, C.imp1, C.imp1, C.imp2, C.imp3], 0.5);
  p.rect(22, 25, 6, 18, C.cream0).rect(27, 25, 1, 18, C.cream2);
  for (const [x, y] of [[23, 30], [25, 34], [23, 38]]) p.rect(x, y, 1, 2, C.ink);
  for (let i = 0; i < 9; i++) p.ellipse(13.5 + i * 2.9, 26 + (i % 2), 2, 1.7, i % 2 ? C.cream0 : C.cream1);
  p.rect(12, 40, 11, 5, C.imp2).rect(27, 40, 11, 5, C.imp3);
  // Your fluffy slippers. Your actual slippers.
  for (const x of [11, 28]) p.ball(x + 5, 46, 5, 2.8, [C.lord0, C.lord0, C.lord1, C.lord2]).rect(x + 2, 43, 1, 2, C.lord1).rect(x + 5, 43, 1, 2, C.lord1).set(x + 2, 46, C.ink).set(x + 4, 46, C.ink);
  p.rect(17, 14, 16, 9, C.skin0).rect(31, 14, 2, 9, C.skin1);
  p.rect(16, 19, 18, 5, W).rect(18, 24, 14, 5, C.ghost1).rect(21, 29, 8, 3, W).rect(31, 19, 3, 5, C.ghost2).rect(16, 15, 2, 5, W).rect(32, 15, 2, 5, C.ghost2);
  if (panic) p.rect(18, 14, 5, 5, W).rect(26, 14, 5, 5, W).rect(20, 16, 2, 2, C.ink).rect(27, 16, 2, 2, C.ink).rect(21, 21, 7, 4, C.ink).rect(23, 23, 3, 2, C.imp1);
  else p.rect(19, 16, 3, 2, C.ink).rect(27, 16, 3, 2, C.ink).rect(18, 15, 5, 1, W).rect(26, 15, 5, 1, W).rect(21, 21, 7, 1, C.imp2);
  p.rect(23, 17, 4, 3, C.coral).set(23, 17, C.pink);
  // The crown, worn over a smaller crown.
  p.art(16, 5, ['y...y....y...y...y', 'yy.yyy..yyy.yyy.yY', 'yyyyyyyyyyyyyyyyYY', 'yyryyyybbyyyyrryYY', 'yyryyyybbyyyyrryYY', 'YYYYYYYYYYYYYYYYYY'], KEY);
  p.art(21, 11, ['G.G.G.G.G', 'GGGGGGGGG', 'YYYYYYYYY'], KEY);
  // Sceptre and a half-eaten drumstick.
  p.rect(6, 14, 2, 20, C.gold2).ball(6.5, 11, 3.4, 3.4, [W, C.blue0, C.blue1, C.blue2]).rect(4, 14, 6, 1, C.gold1).rect(5, 27, 5, 4, C.skin0).rect(9, 27, 5, 4, C.imp1);
  p.rect(37, 27, 5, 4, C.imp3).rect(40, 24, 4, 4, C.skin1).rect(41, 20, 2, 5, C.cream0).ball(42, 17, 4, 4, [C.wood0, C.wood1, C.wood2]).rect(44, 15, 2, 3, null);
  return p.outline(C.ink);
}

export function drawFoe(kind: FoeKind, panic: boolean): Px {
  switch (kind) {
    case 'archer': return archer(panic);
    case 'priest': return priest(panic);
    case 'engineer': return engineer(panic);
    case 'mage': return mage(panic);
    case 'bombardier': return bombardier(panic);
    case 'reginald': return reginald(panic);
    case 'archmage': return archmage(panic);
    case 'captain': return captain(panic);
    case 'king': return king(panic);
    default: break;
  }
  const rows = kind === 'squire' ? SQUIRE : kind === 'knight' ? KNIGHT : BAILIFF;
  const p = new Px(16, rows.length).art(0, 0, rows, KEY);
  if (!panic) return p;
  if (kind === 'knight') {
    p.rect(3, 7, 3, 3, C.ink).rect(10, 7, 3, 3, C.ink).rect(4, 7, 2, 3, W).rect(10, 7, 2, 3, W);
    return p.set(5, 8, C.ink).set(10, 8, C.ink);
  }
  const y = kind === 'squire' ? 8 : 9;
  p.rect(4, y, 3, 3, W).rect(9, y, 3, 3, W).set(5, y + 1, C.ink).set(10, y + 1, C.ink);
  p.rect(6, y + 3, 4, 3, C.ink).rect(7, y + 5, 2, 1, C.imp1);
  if (kind === 'squire') p.set(12, 7, C.glass1).set(13, 8, C.glass1);
  return p;
}

// --- the evicted lord -----------------------------------------------------

export type LordPose = 'idle' | 'blink' | 'point' | 'cheer' | 'sulk' | 'cast';

export function drawLord(pose: LordPose): Px {
  const p = new Px(36, 36);
  const skin = [C.lord0, C.lord1, C.lord1, C.lord2, C.lord3];
  const y = pose === 'sulk' ? 3 : 0;
  for (let j = 0; j < 14 - y; j++) {
    const half = 5 + j * 0.5;
    for (let i = -half; i <= half; i++) p.set(16 + i, 20 + y + j, Math.abs(i) > half - 2 ? C.imp1 : i > 1 ? C.imp3 : C.imp2);
  }
  p.rect(12, 21 + y, 9, 11 - y, C.lord3).rect(13, 22 + y, 7, 3, C.night1).rect(15, 26, 3, 2, C.gold1);
  p.rect(12, 32, 3, 2, C.ink).rect(18, 32, 3, 2, C.ink);
  for (let i = 0; i < 6; i++) p.ellipse(10 + i * 2.4, 21 + y + (i % 2), 1.6, 1.4, i % 2 ? C.cream1 : C.cream0);
  p.ball(16, 14 + y, 8, 7.2, skin);
  p.art(3, 11 + y, ['LL...', '.LLL.', '..LLL', '...LL'], { L: C.lord1 });
  p.art(24, 11 + y, ['...LL', '.LLL.', 'LLL..', 'LL...'], { L: C.lord2 });
  p.art(5, 1 + y, ['c.....', 'cc....', 'cce...', '.cce..', '.ccee.', '..ceet', '...eet'], KEY);
  p.art(21, 1 + y, ['.....c', '....ce', '...cee', '..cee.', '.ceet.', 'ceet..', 'eet...'], KEY);
  p.art(12, 1 + y, ['y...y...y', 'yy.yyy.yY', 'yyyyyyyYY', 'yryybyyrY', 'YYYYYYYYY'], KEY);
  if (pose === 'blink' || pose === 'sulk') p.rect(11, 14 + y, 4, 1, C.ink).rect(18, 14 + y, 4, 1, C.ink);
  else {
    const iris = pose === 'cast' ? C.glow : C.gold0;
    p.rect(11, 11 + y, 4, 5, iris).rect(18, 11 + y, 4, 5, iris);
    if (pose === 'cast') p.rect(12, 12, 2, 3, W).rect(19, 12, 2, 3, W);
    else p.rect(13, 12 + y, 2, 4, C.ink).rect(19, 12 + y, 2, 4, C.ink);
    p.line(10, 9 + y, 14, 11 + y, C.lord3).line(22, 9 + y, 18, 11 + y, C.lord3);
  }
  if (pose === 'cheer' || pose === 'point' || pose === 'cast') p.rect(13, 17, 7, 4, C.ink).rect(14, 17, 1, 1, W).rect(18, 17, 1, 1, W).rect(15, 19, 3, 2, C.imp1);
  else if (pose === 'sulk') p.rect(14, 18 + y, 5, 1, C.ink).set(13, 19 + y, C.ink).set(19, 19 + y, C.ink).set(20, 16 + y, C.glass1).set(20, 17 + y, C.glass2);
  else p.rect(13, 18, 7, 1, C.ink).set(20, 17, C.ink).set(14, 19, W).set(18, 19, W);
  const arm = (x0: number, y0: number, x1: number, y1: number) => {
    p.line(x0, y0, x1, y1, C.lord1).line(x0, y0 + 1, x1, y1 + 1, C.lord2).rect(x1 - 1, y1 - 1, 3, 3, C.lord0);
  };
  if (pose === 'point') { arm(21, 24, 31, 19); p.rect(32, 18, 3, 1, C.lord0); arm(10, 24, 7, 28); }
  else if (pose === 'cheer') { arm(22, 23, 30, 14); arm(9, 23, 3, 17); }
  else if (pose === 'cast') {
    arm(22, 23, 30, 15); arm(10, 24, 7, 28);
    p.outline(C.ink);
    p.ball(31, 9, 3.4, 3.4, [W, C.glow, C.lord0, C.lord1]).set(27, 6, C.glow).set(34, 4, C.glow).set(30, 3, C.lord0).set(35, 11, C.lord0);
    return p;
  } else { arm(22, 24, 24, 29); arm(9, 24, 8, 29); }
  return p.outline(C.ink);
}
