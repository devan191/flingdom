import Phaser from 'phaser';
import { C } from '../art/palette';
import { audio } from '../audio/audio';
import { VIEW_W } from '../config';
import { route, startRun } from '../run/flow';
import { ASCENSIONS } from '../run/meta';
import { checkAchievements, endRun, score, type RunEnd } from '../run/progress';
import { renewLease, run, setRun, type RunState } from '../run/state';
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
    const m = enter(this, 'title');
    if (r.phase === 'won') this.ending(m, r);
    else {
      audio.lose();
      this.bill(m, r);
    }
  }

  /** As far as the road goes. The journey is kept, so that it can go on from here. */
  private chapter(): void {
    backdrop(this, 0, 0.78);
    const m = enter(this, 'tea');
    centred(this, VIEW_W / 2, 62, 'THE END OF THE FIRST PART', 4, C.gold1);
    const bell = pic(this, VIEW_W / 2 - 74, 196, 'keep-bell', 104);
    const lamp = pic(this, VIEW_W / 2 + 74, 196, 'keep-lantern', 112);
    for (const [p, ms] of [[bell, 1500], [lamp, 1900]] as const) if (!reducedMotion()) this.tweens.add({ targets: p, y: 189, duration: ms, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    centred(this, VIEW_W / 2, 284, `One piece of his heart, out of a ferryman's bell. ${save.story.includes('ruin-1') ? 'Twelve' : 'Eleven'} names in a lantern.`, 2, C.cream0, 700);
    centred(this, VIEW_W / 2, 340, 'The road goes on north from here, into the snow. That part of it is still being built.', 2, C.cream2, 620);
    const home = button(m, VIEW_W / 2 - 280, 420, 270, 56, { label: 'BACK TO THE TITLE', tone: 'main', onPress: () => go(this, 'title') });
    button(m, VIEW_W / 2 + 10, 420, 270, 56, { label: 'LOOK BACK OVER IT', onPress: () => go(this, 'codex', { tab: 4 }) });
    m.onBack = () => go(this, 'title');
    m.setFocus(home.item);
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
      ['BEST CHAIN', String(s.bestChain)], ['THINGS FLUNG BY HAND', String(s.handFlings)], ['MONSTERS MERGED', String(s.merges)], ['GOLD EARNED', String(s.goldEarned)],
    ];
    rows.forEach(([a, b], i) => row(58, 128 + i * 27, a, b));
    row(58, 336, 'SCORE', String(points), C.gold1);
    label(this, 58, 372, end.best ? 'A NEW RECORD!' : `BEST: ${r.mode === 'daily' ? save.daily[r.date] : save.bestScore}`, 2, end.best ? C.slime1 : C.cream3);

    label(this, 508, 128, 'DEEDS FOR YOUR HOME', 2, C.gold1);
    // A long list of firsts folds into one line so it always fits.
    const lines = end.lines.length > 7 ? [...end.lines.slice(0, 6), { name: 'AND OTHER FEATS', deeds: end.lines.slice(6).reduce((n, l) => n + l.deeds, 0) }] : end.lines;
    if (!lines.length) label(this, 508, 160, 'None this time.', 2, C.cream2, 390);
    lines.forEach((l, i) => row(508, 158 + i * 25, l.name, `+${l.deeds}`, C.butter));
    pic(this, 524, 380, 'deed', 32);
    label(this, 550, 370, `+${end.total}`, 3, C.butter);
    label(this, 902, 372, `YOU HAVE ${save.deeds}`, 2, C.cream1).setOrigin(1, 0);

    const home = button(m, 230, 430, 260, 66, { label: 'GO HOME', sub: 'SPEND DEEDS', scale: 3, tone: 'main', onPress: () => go(this, 'camp') });
    button(m, 510, 430, 220, 66, { label: 'RETRY', sub: 'STRAIGHT BACK IN', scale: 3, onPress: () => startRun(this, r.mode === 'daily' ? { mode: 'daily' } : { ascension: r.ascension }) });
    m.onBack = () => go(this, 'title');
    m.setFocus(home.item);
    if (end.unlockedAscension) toast(this, `DIFFICULTY ${end.unlockedAscension} UNLOCKED`, ASCENSIONS[end.unlockedAscension], 'icon-trophy');
    toastAchievements(this, fresh);
  }
}
