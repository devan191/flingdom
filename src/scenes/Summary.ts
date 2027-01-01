import Phaser from 'phaser';
import { C } from '../art/palette';
import { audio } from '../audio/audio';
import { VIEW_W } from '../config';
import { route, startRun } from '../run/flow';
import { ASCENSIONS, homeOf } from '../run/meta';
import { checkAchievements, endRun, score, type RunEnd } from '../run/progress';
import { goOn, moreToCome, renewLease, run, setRun, type RunState } from '../run/state';
import { REGIONS } from '../sim/defs';
import { save } from '../store';
import { reducedMotion } from './fx';
import { backdrop, box, button, centred, enter, go, label, pic, toast, toastAchievements, type Menu } from './ui';

/** The end of a run: the ending if you won, then the bill. */
export class Summary extends Phaser.Scene {
  constructor() {
    super('summary');
  }

  create(): void {
    const r = run();
    if (r.mode === 'story') return this.chapter();
    backdrop(this, r.phase === 'won' ? 3 : r.region, r.phase === 'won' ? 0.35 : 0.65);
    const m = enter(this, r.phase === 'won' ? 'party' : 'dust');
    if (r.phase === 'won') this.ending(m, r);
    else {
      audio.lose();
      this.bill(m, r);
    }
  }

  /** The end of a part. The journey is kept, so that it can go on from here. */
  private chapter(): void {
    const r = run();
    const names = save.story.includes('ruin-1') ? 'Twelve' : 'Eleven';
    if (r.region === 3) return this.last();
    if (r.region === 2) return this.third();
    if (r.region > 0) return this.second(names);
    backdrop(this, 0, 0.78);
    const m = enter(this, 'hall');
    centred(this, VIEW_W / 2, 62, 'THE END OF THE FIRST PART', 4, C.gold1);
    const bell = pic(this, VIEW_W / 2 - 74, 196, 'keep-bell', 104);
    const lamp = pic(this, VIEW_W / 2 + 74, 196, 'keep-lantern', 112);
    for (const [p, ms] of [[bell, 1500], [lamp, 1900]] as const) if (!reducedMotion()) this.tweens.add({ targets: p, y: 189, duration: ms, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    centred(this, VIEW_W / 2, 284, `One piece of his heart, out of a ferryman's bell. ${names} names in a lantern.`, 2, C.cream0, 700);
    centred(this, VIEW_W / 2, 340, 'The road goes on north from here, and it has started to snow.', 2, C.cream2, 620);
    this.doors(m, r);
  }
  private second(names: string): void {
    backdrop(this, 1, 0.8);
    const m = enter(this, 'edie');
    centred(this, VIEW_W / 2, 62, 'THE END OF THE SECOND PART', 4, C.gold1);
    const kept = [pic(this, VIEW_W / 2 - 130, 196, 'keep-bell', 92), pic(this, VIEW_W / 2, 196, 'keep-mirror', 104), pic(this, VIEW_W / 2 + 130, 196, 'keep-lantern', 100)];
    if (!reducedMotion()) kept.forEach((p, i) => this.tweens.add({ targets: p, y: 189, duration: 1500 + i * 230, yoyo: true, repeat: -1, ease: 'Sine.InOut' }));
    centred(this, VIEW_W / 2, 284, `Two pieces of his heart. ${names} names in a lantern. Three friends, and he has counted them.`, 2, C.cream0, 700);
    centred(this, VIEW_W / 2, 340, 'The road goes down from here, to the sea. Grudge says that the next one is a nice one.', 2, C.cream2, 620);
    this.doors(m, run());
  }
  private third(): void {
    backdrop(this, 2, 0.8);
    const m = enter(this, 'wren');
    centred(this, VIEW_W / 2, 62, 'THE END OF THE THIRD PART', 4, C.gold1);
    const kept = [pic(this, VIEW_W / 2 - 130, 196, 'keep-mirror', 92), pic(this, VIEW_W / 2, 196, 'keep-musicbox', 112), pic(this, VIEW_W / 2 + 130, 196, 'keep-lantern', 100)];
    if (!reducedMotion()) kept.forEach((p, i) => this.tweens.add({ targets: p, y: 189, duration: 1500 + i * 230, yoyo: true, repeat: -1, ease: 'Sine.InOut' }));
    centred(this, VIEW_W / 2, 284, `Three pieces of his heart. Four friends, and a space${save.story.includes('ruin-4') ? ', and one very small light who got his wish' : ''}.`, 2, C.cream0, 700);
    centred(this, VIEW_W / 2, 340, "The road goes home from here. It goes through the king's town first.", 2, C.cream2, 620);
    this.doors(m, run());
  }
  /** All of it. */
  private last(): void {
    backdrop(this, 3, 0.86);
    const m = enter(this, 'home');
    const slow = reducedMotion() ? 0 : 1;
    const come = <T extends Phaser.GameObjects.GameObject>(o: T, at: number): T => { if (slow) { (o as unknown as Phaser.GameObjects.Image).setAlpha(0); this.tweens.add({ targets: o, alpha: 1, delay: at, duration: 1100 }); } return o; };
    come(centred(this, VIEW_W / 2, 58, 'THE END', 6, C.gold1), 200);
    (['bell', 'mirror', 'musicbox', 'scarf', 'letter'] as const).forEach((k, i) => {
      const p = come(pic(this, VIEW_W / 2 + (i - 2) * 124, 200, `keep-${k}`, 92), 1100 + i * 420);
      if (slow) this.tweens.add({ targets: p, y: 193, duration: 1500 + i * 210, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    });
    come(centred(this, VIEW_W / 2, 284, 'He has got all of it back, and all of it hurt. Five friends. A hundred and forty for soup.', 2, C.cream0, 700), 3400);
    come(centred(this, VIEW_W / 2, 346, 'Thank you for coming. The door is open, if you are ever passing.', 2, C.cream2, 620), 4600);
    this.doors(m, run());
  }
  private doors(m: Menu, r: RunState): void {
    const more = moreToCome(r);
    const w = more ? 236 : 270;
    const at = (i: number, n: number) => VIEW_W / 2 - (w * n + 16 * (n - 1)) / 2 + i * (w + 16);
    const n = more ? 3 : 2;
    const on = more ? button(m, at(0, n), 420, w, 56, { label: ['GO ON, NORTH', 'GO ON, TO THE SEA', 'GO ON, HOMEWARD'][r.region] ?? 'GO ON', tone: 'main', onPress: () => { goOn(r); route(this); } }) : null;
    const back = button(m, at(more ? 1 : 0, n), 420, w, 56, { label: more ? 'LOOK BACK' : 'BACK TO THE TITLE', tone: more ? undefined : 'main', onPress: () => (more ? go(this, 'codex', { tab: 4 }) : go(this, 'title')) });
    button(m, at(n - 1, n), 420, w, 56, { label: more ? 'REST A WHILE' : 'LOOK BACK OVER IT', onPress: () => (more ? go(this, 'title') : go(this, 'codex', { tab: 4 })) });
    m.onBack = () => go(this, 'title');
    m.setFocus((on ?? back).item);
  }

  private ending(m: Menu, r: RunState): void {
    audio.win();
    const again = r.loop > 0;
    centred(this, VIEW_W / 2, 50, 'NOTHING LEFT STANDING', 5, C.gold1);
    const cast = ['slime-idle', 'imp-idle', 'lord-cheer', 'golem3-idle', 'king-idle', 'ghost-idle', 'golem-idle'];
    cast.forEach((k, i) => {
      const p = pic(this, VIEW_W / 2 + (i - 3) * 122, 180, k, 110);
      this.tweens.add({ targets: p, y: 164, duration: 300, yoyo: true, repeat: -1, delay: i * 70 });
    });
    centred(this, VIEW_W / 2, 262, again ? 'All four of them, and then all four again.' : 'Four lands, and every castle in them. The sky looks very big.', 2, C.cream0, 720);
    const stay = button(m, 180, 370, 290, 92, { label: 'FINISH', scale: 3, tone: 'main', sub: 'Count it all up', onPress: () => { this.children.removeAll(true); m.items = []; backdrop(this, 3, 0.65); this.bill(m, r); } });
    button(m, 490, 370, 290, 92, { label: 'GO ON', scale: 3, sub: 'Keep everything. Face it all again, harder.', onPress: () => { renewLease(r); route(this); } });
    m.setFocus(stay.item);
  }

  private bill(m: Menu, r: RunState): void {
    const place = REGIONS[r.region].name;
    const points = score(r);
    const end: RunEnd = endRun(r);
    const fresh = checkAchievements(r);
    setRun(null);
    const s = r.stats;
    centred(this, VIEW_W / 2, 24, end.won ? 'EVERY LAST TOWER' : 'NOT THIS TIME', 5, end.won ? C.gold1 : C.coral);
    centred(this, VIEW_W / 2, 80, end.won ? 'Not one of them is left.' : `You made it to ${place}.`, 2, C.cream1);

    const g = this.add.graphics().setDepth(10);
    box(g, 40, 112, 430, 300);
    box(g, 490, 112, 430, 300, { edge: C.gold2 });
    const row = (x: number, y: number, a: string, b: string, color: string = C.cream0) => {
      label(this, x, y, a, 2, C.cream2);
      label(this, x + 394, y, b, 2, color).setOrigin(1, 0);
    };
    const rows: [string, string][] = [
      ['STOPS CLEARED', String(s.floors)], ['HEROES THROWN OUT', String(s.kills)], ['BLOCKS BROKEN', String(s.blocks)],
      ['BEST CHAIN', String(s.bestChain)], ['THINGS FLUNG BY HAND', String(s.handFlings)], ['MONSTERS MERGED', String(s.merges)], ['COINS EARNED', String(s.goldEarned)],
    ];
    rows.forEach(([a, b], i) => row(58, 128 + i * 27, a, b));
    row(58, 336, 'SCORE', String(points), C.gold1);
    label(this, 58, 372, end.best ? 'A NEW RECORD!' : `BEST: ${r.mode === 'daily' ? save.daily[r.date] : save.bestScore}`, 2, end.best ? C.slime1 : C.cream3);

    label(this, 508, 128, 'COINS SENT HOME', 2, C.gold1);
    // A long list of firsts folds into one line so it always fits.
    const lines = end.lines.length > 7 ? [...end.lines.slice(0, 6), { name: 'AND OTHER FEATS', coins: end.lines.slice(6).reduce((n, l) => n + l.coins, 0) }] : end.lines;
    if (!lines.length) label(this, 508, 160, 'None this time.', 2, C.cream2, 390);
    lines.forEach((l, i) => row(508, 158 + i * 25, l.name, `+${l.coins}`, C.butter));
    pic(this, 524, 380, 'coin-0', 28);
    label(this, 550, 370, `+${end.total}`, 3, C.butter);
    label(this, 902, 372, `AT HOME: ${homeOf(r.mode).coins}`, 2, C.cream1).setOrigin(1, 0);

    const home = button(m, 230, 430, 260, 66, { label: 'GO HOME', sub: 'SPEND THE COINS', scale: 3, tone: 'main', onPress: () => go(this, 'camp', { free: true }) });
    button(m, 510, 430, 220, 66, { label: 'RETRY', sub: 'STRAIGHT BACK IN', scale: 3, onPress: () => startRun(this, r.mode === 'daily' ? { mode: 'daily' } : { ascension: r.ascension }) });
    m.onBack = () => go(this, 'title');
    m.setFocus(home.item);
    if (end.unlockedAscension) toast(this, `DIFFICULTY ${end.unlockedAscension} UNLOCKED`, ASCENSIONS[end.unlockedAscension], 'icon-trophy');
    toastAchievements(this, fresh);
  }
}
