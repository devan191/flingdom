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
import { backdrop, box, button, centred, enter, go, label, pic, toast, toastAchievements, type Menu } from './ui';

/** The end of a run: the ending if you won, then the bill. */
export class Summary extends Phaser.Scene {
  constructor() {
    super('summary');
  }

  create(): void {
    const r = run();
    backdrop(this, r.phase === 'won' ? 3 : r.region, r.phase === 'won' ? 0.35 : 0.65);
    const m = enter(this, 'title');
    if (r.phase === 'won') this.ending(m, r);
    else {
      audio.lose();
      this.bill(m, r);
    }
  }

  private ending(m: Menu, r: RunState): void {
    audio.win();
    const again = r.loop > 0;
    const story = again
      ? 'ALDOUS APPEALED. ALDOUS LOST. HE STAYED FOR SUPPER ANYWAY, AND LEFT HIS CROWN BY THE DOOR.'
      : r.mode === 'daily' ? 'THE SUMMONS IS ANSWERED. THE CHAIR IS YOURS UNTIL MIDNIGHT.'
      : save.wins > 0 ? 'THE KETTLE IS ON. SAME TIME NEXT YEAR? CLAUSE TEN SAYS SO, AND YOU WROTE IT YOURSELF.'
      : 'THE KETTLE IS ON. THERE ARE TWO CUPS OUT, AND A THIRD FOR WHOEVER COMES NEXT. IT STILL HURTS A LITTLE. THAT IS HOW YOU KNOW IT IS WORKING.';
    centred(this, VIEW_W / 2, 50, again ? 'EVICTED AGAIN!' : 'HOME SWEET HOME', 5, C.gold1);
    const cast = ['slime-idle', 'imp-idle', 'lord-cheer', 'keep-cup', 'king-idle', 'ghost-idle', 'golem-idle'];
    cast.forEach((k, i) => {
      const p = pic(this, VIEW_W / 2 + (i - 3) * 122, 180, k, 110);
      this.tweens.add({ targets: p, y: 164, duration: 300, yoyo: true, repeat: -1, delay: i * 70 });
    });
    centred(this, VIEW_W / 2, 262, story, 2, C.cream0, 720);
    const stay = button(m, 180, 370, 290, 92, { label: 'SETTLE IN', scale: 3, tone: 'main', sub: 'END THE RUN IN GLORY', onPress: () => { this.children.removeAll(true); m.items = []; backdrop(this, 3, 0.65); this.bill(m, r); } });
    button(m, 490, 370, 290, 92, { label: 'NEW LEASE', scale: 3, sub: 'KEEP EVERYTHING. FACE IT ALL AGAIN, HARDER.', onPress: () => { renewLease(r); route(this); } });
    m.setFocus(stay.item);
  }

  private bill(m: Menu, r: RunState): void {
    const place = REGIONS[r.region].name;
    const points = score(r);
    const end: RunEnd = endRun(r);
    const fresh = checkAchievements(r);
    setRun(null);
    const s = r.stats;
    centred(this, VIEW_W / 2, 24, end.won ? 'LEASE RECLAIMED!' : 'EVICTED. AGAIN.', 5, end.won ? C.gold1 : C.coral);
    centred(this, VIEW_W / 2, 80, end.won ? 'EVERY LAST TOWER OF IT.' : `YOU MADE IT TO ${place}.`, 2, C.cream1);

    const g = this.add.graphics().setDepth(10);
    box(g, 40, 112, 430, 300);
    box(g, 490, 112, 430, 300, { edge: C.gold2 });
    const row = (x: number, y: number, a: string, b: string, color: string = C.cream0) => {
      label(this, x, y, a, 2, C.cream2);
      label(this, x + 394, y, b, 2, color).setOrigin(1, 0);
    };
    const rows: [string, string][] = [
      ['STOPS CLEARED', String(s.floors)], ['HEROES EVICTED', String(s.kills)], ['BLOCKS BROKEN', String(s.blocks)],
      ['BEST CHAIN', String(s.bestChain)], ['THINGS FLUNG BY HAND', String(s.handFlings)], ['MONSTERS MERGED', String(s.merges)], ['GOLD EARNED', String(s.goldEarned)],
    ];
    rows.forEach(([a, b], i) => row(58, 128 + i * 27, a, b));
    row(58, 336, 'SCORE', String(points), C.gold1);
    label(this, 58, 372, end.best ? 'A NEW RECORD!' : `BEST: ${r.mode === 'daily' ? save.daily[r.date] : save.bestScore}`, 2, end.best ? C.slime1 : C.cream3);

    label(this, 508, 128, 'DEEDS FOR YOUR HOME', 2, C.gold1);
    // A long list of firsts folds into one line so it always fits.
    const lines = end.lines.length > 7 ? [...end.lines.slice(0, 6), { name: 'AND OTHER FEATS', deeds: end.lines.slice(6).reduce((n, l) => n + l.deeds, 0) }] : end.lines;
    if (!lines.length) label(this, 508, 160, 'NONE THIS TIME. EVEN THE MAILBOX IS EMPTY.', 2, C.cream2, 390);
    lines.forEach((l, i) => row(508, 158 + i * 25, l.name, `+${l.deeds}`, C.butter));
    pic(this, 524, 380, 'deed', 32);
    label(this, 550, 370, `+${end.total}`, 3, C.butter);
    label(this, 902, 372, `YOU HAVE ${save.deeds}`, 2, C.cream1).setOrigin(1, 0);

    const home = button(m, 230, 430, 260, 66, { label: 'GO HOME', sub: 'SPEND DEEDS', scale: 3, tone: 'main', onPress: () => go(this, 'camp') });
    button(m, 510, 430, 220, 66, { label: 'RETRY', sub: 'STRAIGHT BACK IN', scale: 3, onPress: () => startRun(this, r.mode === 'daily' ? { mode: 'daily' } : { ascension: r.ascension }) });
    m.onBack = () => go(this, 'title');
    m.setFocus(home.item);
    if (end.unlockedAscension) toast(this, `RENT INCREASE ${end.unlockedAscension} UNLOCKED`, ASCENSIONS[end.unlockedAscension], 'icon-trophy');
    toastAchievements(this, fresh);
  }
}
