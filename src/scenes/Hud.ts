import Phaser from 'phaser';
import { C, num } from '../art/palette';
import { audio } from '../audio/audio';
import { ARENA_H, ARENA_W, FORT_X, PPM } from '../config';
import { crownsFor, type Foe } from '../sim/battle';
import { FOES, MONSTERS } from '../sim/defs';
import { RELIC_BY_ID } from '../sim/relics';
import type { Battle } from './Battle';
import { text } from './fx';
import { openSettings } from './ui';

const CARD = { w: 50, h: 62, gap: 54, x: 12, y: 578 };
/** Middle of the screen, and of the open sky on the player's side, where nothing is ever built. */
const CX = ARENA_W / 2;
const SKY = 206;

/** Everything that stays put on screen during a battle. Runs as its own scene above the battlefield. */
export class Hud extends Phaser.Scene {
  private static knowsHand = false;
  private battle!: Battle;
  private cards: { bg: Phaser.GameObjects.Graphics; img: Phaser.GameObjects.Image; label: Phaser.GameObjects.BitmapText; stars: Phaser.GameObjects.Image[] }[] = [];
  private hearts: Phaser.GameObjects.Image[] = [];
  private info!: Phaser.GameObjects.BitmapText;
  private hintText!: Phaser.GameObjects.BitmapText;
  private goldText!: Phaser.GameObjects.BitmapText;
  private foeText!: Phaser.GameObjects.BitmapText;
  private prompt!: Phaser.GameObjects.BitmapText;
  private chainText!: Phaser.GameObjects.BitmapText;
  private banner!: Phaser.GameObjects.BitmapText;
  private tipText!: Phaser.GameObjects.BitmapText;
  private tipBox!: Phaser.GameObjects.Graphics;
  private g!: Phaser.GameObjects.Graphics;
  private stageText!: Phaser.GameObjects.BitmapText;
  private soundIcon!: Phaser.GameObjects.Image;
  private bossName!: Phaser.GameObjects.BitmapText;
  private coach: Phaser.GameObjects.Container | null = null;
  private relicTip = '';
  private shownGold = 0;
  private shownDread = 0;
  private bossTrail = 1;
  private chainLife = 0;
  private thrown = 0;
  private pips!: Phaser.GameObjects.Graphics;

  constructor() {
    super('hud');
  }
  init(battle: Battle): void {
    this.battle = battle;
  }

  create(): void {
    this.cards = [];
    this.hearts = [];
    this.coach = null;
    this.relicTip = '';
    this.shownGold = this.chainLife = this.thrown = 0;
    this.bossTrail = 1;
    const { sim, setup } = this.battle;
    this.shownDread = sim.dread;
    this.g = this.add.graphics();

    for (let i = 0; i < Math.max(sim.maxHearts, sim.hearts); i++) this.hearts.push(this.add.image(22 + i * 20, 20, i < sim.hearts ? 'heart-on' : 'heart-off'));
    this.add.sprite(22, 44, 'coin-0').play('coin').setScale(1.5);
    this.goldText = text(this, 36, 36, '0', 2, C.gold1);
    setup.relics.forEach((id, i) => {
      const x = 24 + (i % 12) * 28;
      const y = 74 + Math.floor(i / 12) * 28;
      const def = RELIC_BY_ID[id];
      this.add.image(x, y, `relic-${id}`).setInteractive().on('pointerover', () => (this.relicTip = `${def.name}: ${def.text}`)).on('pointerout', () => (this.relicTip = '')).on('pointerdown', () => (this.relicTip = `${def.name}: ${def.text}`));
    });

    const button = (x: number, icon: string, act: () => void) => {
      const img = this.add.image(x, 24, icon).setScale(1.5).setInteractive({ useHandCursor: true });
      img.input!.hitArea = new Phaser.Geom.Rectangle(-6, -8, img.width + 12, img.height + 16);
      return img.on('pointerdown', () => { audio.unlock(); audio.click(); act(); });
    };
    button(1124, 'icon-gear', () => this.pause());
    this.soundIcon = button(1086, audio.muted ? 'icon-mute' : 'icon-sound', () => this.toggleSound());
    this.foeText = text(this, 1042, 16, '', 2).setOrigin(1, 0);
    this.stageText = text(this, 1042, 40, '', 2, C.gold1).setOrigin(1, 0).setVisible(sim.stages > 1);

    this.bossName = text(this, CX - 128, 7, '', 2, C.gold1).setOrigin(1, 0);
    this.chainText = text(this, SKY, 168, '', 4, C.gold1).setOrigin(0.5);
    this.prompt = text(this, SKY, 214, '', 2, C.gold0).setOrigin(0.5).setCenterAlign().setMaxWidth(330).setVisible(false);
    this.banner = text(this, SKY, 262, '', 2, C.cream0).setOrigin(0.5).setCenterAlign().setMaxWidth(340).setAlpha(0);
    this.info = text(this, 0, 578, '', 2, C.gold1);
    this.hintText = text(this, 0, 600, '', 2, C.cream1);
    this.pips = this.add.graphics();
    this.tipBox = this.add.graphics().setDepth(5);
    this.tipText = text(this, 0, 0, '', 2, C.cream0).setDepth(6);

    for (let i = 0; i < Math.max(sim.roster.length, 1); i++) {
      const bg = this.add.graphics();
      const img = this.add.image(0, 0, 'slime-idle');
      const label = text(this, 0, 0, String(i + 1), 1, C.cream2);
      const stars = [0, 1, 2].map(() => this.add.image(0, 0, 'star').setScale(0.75));
      this.add.zone(CARD.x + i * CARD.gap - 2, CARD.y - 8, CARD.gap, 78).setOrigin(0).setInteractive({ useHandCursor: true })
        .on('pointerdown', () => {
          audio.unlock();
          if (this.battle.sim.tappable) this.battle.sim.useAbility(this.battle.pointer());
          else this.battle.select(i);
        });
      this.cards.push({ bg, img, label, stars });
    }
    this.refreshCards();
    this.openingTitle();
  }

  // --- called by the battle -----------------------------------------------

  refreshCards(): void {
    const { sim, selected } = this.battle;
    this.cards.forEach((c, i) => {
      const out = this.battle.out(i);
      c.img.setAlpha(out ? 0.3 : 1);
      c.label.setAlpha(out ? 0.3 : 1);
      const u = sim.ammo[i] as (typeof sim.ammo)[number] | undefined;
      const on = i === selected;
      c.bg.clear();
      c.img.setVisible(!!u);
      c.label.setVisible(!!u);
      c.stars.forEach((s, k) => s.setVisible(!!u && u.level > 1 && k < u.level));
      if (!u) return;
      const x = CARD.x + i * CARD.gap;
      const y = on ? CARD.y - 6 : CARD.y;
      const rim = on ? C.gold1 : { common: C.plum, uncommon: C.blue1, rare: C.imp1 }[MONSTERS[u.kind].rarity];
      c.bg.fillStyle(num(C.ink)).fillRect(x, y, CARD.w, CARD.h);
      c.bg.fillStyle(num(rim)).fillRect(x + 2, y + 2, CARD.w - 4, CARD.h - 4);
      c.bg.fillStyle(num(on ? C.plum : C.night1)).fillRect(x + 4, y + 4, CARD.w - 8, CARD.h - 8);
      c.img.setTexture(`${u.kind}${u.level === 3 ? '3' : ''}-idle`).setPosition(x + 25, y + 29).setScale(on ? 1.5 : 1.25);
      c.label.setPosition(x + 6, y + 6);
      c.stars.forEach((s, k) => s.setPosition(x + 25 + (k - (u.level - 1) / 2) * 11, y + 52));
    });
    const u = sim.ammo[selected];
    const x = CARD.x + Math.max(1, sim.ammo.length) * CARD.gap + 10;
    // How many throws are left, whoever they belong to.
    this.pips.clear();
    if (sim.shared && u) for (let i = 0; i < sim.shared; i++) this.pips.fillStyle(num(C.ink)).fillRect(x + i * 20, 624, 15, 13).fillStyle(num(i < sim.throwsLeft ? C.gold1 : C.night1)).fillRect(x + 2 + i * 20, 626, 11, 9);
    this.info.setPosition(u ? x : 24, 578);
    this.hintText.setPosition(u ? x : 24, 600);
    if (u) {
      const def = MONSTERS[u.kind];
      this.info.setText(u.level === 3 ? def.evolved : def.name);
      this.hintText.setText(u.level === 3 ? def.evolvedHint : def.hint).setMaxWidth(Math.max(150, 940 - x));
    } else {
      this.info.setText(sim.shared ? 'NO THROWS LEFT' : 'OUT OF MONSTERS');
      this.hintText.setText('Use the Demon Hand while the dust settles.').setMaxWidth(700);
    }
  }

  earned(chain: number): void {
    if (chain < 5) return;
    this.chainText.setText(`CHAIN ${chain}`).setTint(num(chain >= 40 ? C.imp0 : chain >= 20 ? C.coral : C.gold1));
    this.chainLife = 1.3;
  }
  heart(delta: number): void {
    const { hearts } = this.battle.sim;
    this.hearts.forEach((h, i) => h.setTexture(i < hearts ? 'heart-on' : 'heart-off'));
    const h = this.hearts[delta < 0 ? hearts : hearts - 1];
    if (h) this.tweens.add({ targets: h, scale: { from: 2.6, to: 1 }, duration: 420, ease: 'Back.Out' });
  }
  shout(line: string, color: string): void {
    this.tweens.killTweensOf(this.banner);
    this.banner.setText(line).setTint(num(color)).setAlpha(1).setScale(1.3);
    this.tweens.add({ targets: this.banner, scale: 1, duration: 200, ease: 'Back.Out' });
    this.tweens.add({ targets: this.banner, alpha: 0, delay: 1700, duration: 300 });
  }
  threw(): void {
    this.thrown++;
    if (this.thrown === 1) this.dropCoach();
  }
  grabbed(): void {
    this.dropCoach();
    Hud.knowsHand = true;
  }
  toggleSound(): void {
    this.soundIcon.setTexture(audio.toggleMute() ? 'icon-mute' : 'icon-sound');
  }

  // --- pieces -------------------------------------------------------------

  private openingTitle(): void {
    const { battle } = this;
    const { stages, boss } = battle.sim;
    this.announce(!boss && stages > 1 ? `${stages} strongholds, one behind the other. ` : '');
    if (battle.setup.tutorial) this.time.delayedCall(2300, () => { if (this.thrown === 0) this.teach('Drag back,\nthen let go', true); });
  }
  /** Called when the next stronghold has rolled into place. */
  arrive(): void {
    audio.wave();
    if (this.battle.sim.boss) audio.boss();
    this.bossTrail = 1;
    this.announce('');
  }
  private announce(extra: string): void {
    const { battle } = this;
    const { boss } = battle.sim;
    const a = text(this, CX, 190, battle.title, 5, C.cream0).setOrigin(0.5);
    if (a.width > ARENA_W - 60) a.setFontSize(27);
    const n = battle.sim.foes.size;
    const b = text(this, CX, 236, boss ? FOES[boss.kind].hint : `${extra}${n} hero${n === 1 ? '' : 'es'} inside.`, 2, C.butter).setOrigin(0.5);
    for (const [o, from] of [[a, -500], [b, ARENA_W + 540]] as const) {
      o.x = from;
      this.tweens.chain({ targets: o, tweens: [{ x: CX, duration: 420, ease: 'Back.Out' }, { alpha: 0, duration: 300, delay: 1900 }], onComplete: () => o.destroy() });
    }
  }
  private teach(line: string, gesture: boolean): void {
    this.dropCoach();
    // Well to the left, where nobody's speech bubble can cover it.
    const label = text(this, 190, 330, line, 3, C.gold0).setOrigin(0.5);
    const g = this.add.graphics();
    this.coach = this.add.container(0, 0, [g, label]);
    if (!gesture) {
      label.setPosition(CX, 350);
      this.tweens.add({ targets: label, y: 342, duration: 500, yoyo: true, repeat: -1 });
      return;
    }
    const dot = this.add.graphics().fillStyle(num(C.ink)).fillCircle(0, 0, 11).fillStyle(num(C.cream0)).fillCircle(0, 0, 8);
    this.coach.add(dot);
    this.tweens.addCounter({
      from: 0, to: 1.35, duration: 1700, repeat: -1,
      onUpdate: (tw) => {
        if (!g.active) return void tw.stop();
        const v = tw.getValue() ?? 0;
        const k = Math.min(1, v);
        dot.setPosition(390 - 110 * k, 390 + 60 * k).setAlpha(v > 1.15 ? 0 : 1);
        g.clear().lineStyle(2, num(C.gold0), 0.8).lineBetween(390, 390, dot.x, dot.y);
      },
    });
  }
  private dropCoach(): void {
    this.coach?.destroy();
    this.coach = null;
  }

  /** Opens the shared settings menu over the frozen battle. */
  pause(): void {
    const { battle } = this;
    if (battle.over || battle.scene.isPaused()) return;
    battle.events.once('resume', () => this.scene.isPaused() && this.scene.resume());
    this.scene.pause();
    openSettings(battle);
  }
  private frameBox(x: number, y: number, w: number, h: number, rim: string): Phaser.GameObjects.Graphics {
    const g = this.add.graphics();
    g.fillStyle(num(C.ink)).fillRect(x - 6, y - 6, w + 12, h + 12).fillStyle(num(rim)).fillRect(x - 4, y - 4, w + 8, h + 8);
    return g.fillStyle(num(C.ink)).fillRect(x - 1, y - 1, w + 2, h + 2).fillStyle(num(C.night0)).fillRect(x, y, w, h);
  }
  /** Everything on the glass fades with the picture behind it. */
  leave(ms: number): void {
    this.dropCoach();
    this.tweens.add({ targets: this.cameras.main, alpha: 0, duration: ms });
  }
  results(won: boolean, done: () => void): void {
    this.dropCoach();
    const { sim } = this.battle;
    const crowns = won ? crownsFor(sim.wave, sim.throwsLeft) : 0;
    const shade = this.add.rectangle(CX, ARENA_H / 2, ARENA_W + 40, ARENA_H + 40, num(C.ink), 0.5).setAlpha(0).setInteractive().setDepth(40);
    this.tweens.add({ targets: shade, alpha: 1, duration: 200 });
    // Rubble keeps falling (and paying) behind the panel, so the numbers stay live.
    const live: (() => void)[] = [];
    const row = (y: number, label: string, value: () => number, color: string) => {
      const t = text(this, 150, y, '', 2, color).setOrigin(1, 0);
      live.push(() => t.setText(String(value())));
      return [text(this, -150, y, label, 2, C.cream2), t];
    };
    const parts: Phaser.GameObjects.GameObject[] = [
      this.frameBox(-190, -140, 380, 280, won ? C.gold1 : C.plum),
      text(this, 0, -108, won ? 'IT CAME DOWN!' : 'IT IS STILL STANDING', 4, won ? C.gold1 : C.coral).setOrigin(0.5),
      ...row(-16, 'GOLD', () => sim.gold, C.gold1), ...row(8, 'BEST CHAIN', () => sim.bestChain, C.cream0),
      ...row(32, 'BLOCKS WRECKED', () => sim.broken, C.cream0), ...row(56, 'HAND FLINGS', () => sim.handFlings, C.lord0),
    ];
    const tick = () => live.forEach((f) => f());
    tick();
    this.time.addEvent({ delay: 100, loop: true, callback: tick });
    if (won) {
      [-60, 0, 60].forEach((x, i) => {
        const c = this.add.image(x, -58, 'crown-off').setScale(2);
        parts.push(c);
        if (i < crowns) this.time.delayedCall(380 + i * 230, () => {
          c.setTexture('crown-on').setScale(3.4);
          audio.crown(i);
          this.tweens.add({ targets: c, scale: 2, duration: 180, ease: 'Back.Out' });
        });
      });
    } else parts.push(text(this, 0, -60, sim.stages - sim.stage > 1 ? `${sim.stages - sim.stage} STRONGHOLDS STILL STANDING` : `${sim.foes.size} HERO${sim.foes.size === 1 ? '' : 'ES'} STILL INSIDE`, 2, C.cream1).setOrigin(0.5));
    let gone = false;
    const go = () => {
      if (gone) return;
      gone = true;
      audio.click();
      done();
    };
    const btn = this.add.rectangle(0, 110, 200, 40, num(C.imp2)).setStrokeStyle(2, num(C.imp0)).setInteractive({ useHandCursor: true });
    btn.on('pointerover', () => btn.setFillStyle(num(C.imp1))).on('pointerout', () => btn.setFillStyle(num(C.imp2))).on('pointerup', go);
    parts.push(btn, text(this, 0, 110, 'CONTINUE', 2, C.cream0).setOrigin(0.5));
    const panel = this.add.container(CX, -200, parts).setDepth(41);
    this.tweens.add({ targets: panel, y: 310, duration: 420, ease: 'Back.Out' });
    this.time.delayedCall(350, () => {
      this.input.keyboard?.once('keydown-ENTER', go);
      this.input.keyboard?.once('keydown-SPACE', go);
    });
  }

  // --- every frame --------------------------------------------------------

  override update(_t: number, ms: number): void {
    const dt = Math.min(ms, 50) / 1000;
    const { battle } = this;
    const { sim } = battle;
    if (this.shownGold !== sim.gold) {
      // Always at least one coin at a time, in either direction: the tax man takes it back.
      const owed = sim.gold - this.shownGold;
      this.shownGold += Math.sign(owed) * Math.ceil(Math.abs(owed) * Math.min(1, dt * 10));
      this.goldText.setText(String(this.shownGold));
    }
    this.foeText.setText(`${sim.foes.size} LEFT`);
    this.stageText.setText(`STRONGHOLD ${sim.stage + 1}/${sim.stages}`);
    this.chainLife = Math.max(0, this.chainLife - dt);
    this.chainText.setAlpha(Math.min(1, this.chainLife * 3)).setScale(1 + Math.max(0, this.chainLife - 1.15) * 3);

    const shot = battle.over ? undefined : sim.tappable;
    const pulse = Math.floor(this.time.now / 130) % 4 !== 0;
    if (shot) this.prompt.setVisible(pulse).setText(`CLICK TO ${MONSTERS[shot.kind].ability}!`);
    else if (sim.waveTimer !== null && !battle.over) this.prompt.setVisible(true).setText(`NEXT WAVE IN ${Math.max(1, Math.ceil(sim.waveTimer))} (-1 HEART)`);
    else this.prompt.setVisible(false);

    if (battle.setup.tutorial && !Hud.knowsHand && this.thrown >= 1 && !this.coach && !battle.over && sim.shots.size === 0 && sim.dread >= sim.grabCost) {
      this.teach('Grab any block or hero and fling it!', false);
    }
    this.drawMeters(dt);
    this.drawTip();
  }

  private drawMeters(dt: number): void {
    const { sim } = this.battle;
    const g = this.g.clear();
    // Dread.
    this.shownDread += (sim.dread - this.shownDread) * Math.min(1, dt * 12);
    const [x, y, w, h] = [964, 600, 172, 20];
    const ready = sim.dread >= sim.grabCost;
    g.fillStyle(num(C.ink)).fillRect(x - 4, y - 4, w + 8, h + 8).fillStyle(num(ready ? C.lord1 : C.plum)).fillRect(x - 2, y - 2, w + 4, h + 4).fillStyle(num(C.night0)).fillRect(x, y, w, h);
    const fill = Math.round((w * this.shownDread) / sim.mods.dreadMax);
    g.fillStyle(num(C.lord2)).fillRect(x, y, fill, h).fillStyle(num(C.lord1)).fillRect(x, y, fill, h - 7).fillStyle(num(C.lord0)).fillRect(x, y + 2, fill, 3);
    g.fillStyle(num(C.cream0), 0.7).fillRect(x + Math.round((w * sim.grabCost) / sim.mods.dreadMax), y, 2, h);
    if (!this.children.getByName('dread')) {
      text(this, x, y - 23, 'DREAD', 2, C.lord0).setName('dread');
      this.add.image(x + w - 14, y - 16, 'hand-open').setScale(0.7).setName('dreadhand');
    }
    (this.children.getByName('dreadhand') as Phaser.GameObjects.Image).setAlpha(ready ? 1 : 0.3);

    // Boss.
    const { boss } = sim;
    this.bossName.setVisible(!!boss);
    if (boss) {
      const share = Math.max(0, boss.hp / boss.maxHp);
      this.bossTrail = Math.max(share, this.bossTrail - dt * 0.35);
      this.bossName.setText(FOES[boss.kind].name);
      const [bx, by, bw] = [CX - 116, 9, 300];
      g.fillStyle(num(C.ink)).fillRect(bx - 4, by - 4, bw + 8, 20).fillStyle(num(C.gold1)).fillRect(bx - 2, by - 2, bw + 4, 16).fillStyle(num(C.night0)).fillRect(bx, by, bw, 12);
      g.fillStyle(num(C.cream0)).fillRect(bx, by, bw * this.bossTrail, 12);
      const warded = sim.wards > 0;
      g.fillStyle(num(warded ? C.glass2 : C.imp1)).fillRect(bx, by, bw * share, 12).fillStyle(num(warded ? C.glass1 : C.imp0)).fillRect(bx, by + 1, bw * share, 3);
      for (let i = 0; i < sim.wards; i++) g.fillStyle(num(C.ink)).fillRect(bx + bw + 12 + i * 16, by, 12, 12).fillStyle(num(C.glass1)).fillRect(bx + bw + 14 + i * 16, by + 2, 8, 8);
    }
  }

  private drawTip(): void {
    const { battle } = this;
    let line = this.relicTip;
    let [x, y] = [24, 104];
    if (!line && !battle.over && !battle.moving && !battle.aim && !battle.sim.held) {
      const at = battle.pointer();
      let best: Foe | null = null;
      if (at.x > FORT_X - 40) for (const f of battle.sim.foes.values()) {
        const q = f.body.getPosition();
        if (Math.abs(q.x * PPM - at.x) < f.w / 2 + 6 && Math.abs(q.y * PPM - at.y) < f.h / 2 + 8) best = f;
      }
      if (best) {
        const def = FOES[best.kind];
        line = `${def.boss ? def.name : `${battle.chatter.name(best).full}, ${def.name}`}: ${def.hint}`;
        x = this.input.activePointer.x + 18;
        y = this.input.activePointer.y + 16;
      }
    }
    this.tipBox.clear();
    this.tipText.setVisible(!!line);
    if (!line) return;
    this.tipText.setMaxWidth(330).setText(line);
    const w = this.tipText.width + 16;
    const h = this.tipText.height + 12;
    x = Math.min(x, ARENA_W - w - 8);
    y = Math.min(y, ARENA_H - h - 8);
    this.tipText.setPosition(x + 8, y + 6);
    this.tipBox.fillStyle(num(C.ink)).fillRect(x, y, w, h).fillStyle(num(C.plum)).fillRect(x + 2, y + 2, w - 4, h - 4).fillStyle(num(C.night0)).fillRect(x + 4, y + 4, w - 8, h - 8);
  }
}
