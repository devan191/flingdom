import Phaser from 'phaser';
import { C, num } from '../art/palette';
import { audio } from '../audio/audio';
import { FORT_X, HORIZON, PPM, VIEW_H, VIEW_W } from '../config';
import { crownsFor, type Foe } from '../sim/battle';
import { FOES, MONSTERS } from '../sim/defs';
import { RELIC_BY_ID } from '../sim/relics';
import type { Battle } from './Battle';
import { text } from './fx';
import { openSettings } from './ui';

const CARD = { w: 50, h: 62, gap: 54, x: 12, y: 470 };
const MAP = { x: 700, y: 48, w: 248, h: 46 };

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
  private map!: Phaser.GameObjects.Graphics;
  private soundIcon!: Phaser.GameObjects.Image;
  private bossName!: Phaser.GameObjects.BitmapText;
  private coach: Phaser.GameObjects.Container | null = null;
  private relicTip = '';
  private shownGold = 0;
  private shownDread = 0;
  private bossTrail = 1;
  private chainLife = 0;
  private frame = 0;
  private thrown = 0;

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
    this.shownGold = this.chainLife = this.frame = this.thrown = 0;
    this.bossTrail = 1;
    const { sim, setup } = this.battle;
    this.shownDread = sim.dread;
    this.g = this.add.graphics();
    this.map = this.add.graphics();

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
    button(932, 'icon-gear', () => this.pause());
    this.soundIcon = button(894, audio.muted ? 'icon-mute' : 'icon-sound', () => this.toggleSound());
    this.foeText = text(this, 850, 16, '', 2).setOrigin(1, 0);
    this.add.zone(MAP.x, MAP.y, MAP.w, MAP.h).setOrigin(0).setInteractive({ useHandCursor: true })
      .on('pointerdown', (p: Phaser.Input.Pointer) => this.lookTo(p))
      .on('pointermove', (p: Phaser.Input.Pointer) => p.isDown && this.lookTo(p));

    this.bossName = text(this, 480, 12, '', 2, C.gold1).setOrigin(0.5, 0);
    this.chainText = text(this, 480, 92, '', 4, C.gold1).setOrigin(0.5);
    this.prompt = text(this, 480, 438, '', 3, C.gold0).setOrigin(0.5).setVisible(false);
    this.banner = text(this, 480, 158, '', 3, C.cream0).setOrigin(0.5).setAlpha(0);
    this.info = text(this, 0, 472, '', 2, C.gold1);
    this.hintText = text(this, 0, 492, '', 2, C.cream1);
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
    this.info.setPosition(u ? x : 24, 470);
    this.hintText.setPosition(u ? x : 24, 492);
    if (u) {
      const def = MONSTERS[u.kind];
      this.info.setText(u.level === 3 ? def.evolved : def.name);
      this.hintText.setText(u.level === 3 ? def.evolvedHint : def.hint).setMaxWidth(Math.max(150, 752 - x));
    } else {
      this.info.setText('OUT OF MONSTERS');
      this.hintText.setText('USE THE DEMON HAND WHILE THE DUST SETTLES.').setMaxWidth(700);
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
    const boss = battle.sim.boss;
    const a = text(this, 480, 150, battle.title, 5, C.cream0).setOrigin(0.5);
    if (a.width > 900) a.setFontSize(27);
    const n = battle.sim.foes.size;
    const b = text(this, 480, 196, boss ? `${FOES[boss.kind].name} - ${FOES[boss.kind].hint}` : `${n} HERO${n === 1 ? '' : 'ES'} INSIDE. NONE OF THEM PAY RENT.`, 2, C.butter).setOrigin(0.5);
    for (const [o, from] of [[a, -500], [b, 1500]] as const) {
      o.x = from;
      this.tweens.chain({ targets: o, tweens: [{ x: 480, duration: 420, ease: 'Back.Out' }, { alpha: 0, duration: 300, delay: 1900 }] });
    }
    if (battle.setup.tutorial) this.time.delayedCall(2300, () => { if (this.thrown === 0) this.teach('DRAG BACK, THEN LET GO', true); });
  }
  private teach(line: string, gesture: boolean): void {
    this.dropCoach();
    const label = text(this, 330, 250, line, 3, C.gold0).setOrigin(0.5);
    const g = this.add.graphics();
    this.coach = this.add.container(0, 0, [g, label]);
    if (!gesture) {
      label.setX(480);
      this.tweens.add({ targets: label, y: 242, duration: 500, yoyo: true, repeat: -1 });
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
        dot.setPosition(390 - 110 * k, 290 + 60 * k).setAlpha(v > 1.15 ? 0 : 1);
        g.clear().lineStyle(2, num(C.gold0), 0.8).lineBetween(390, 290, dot.x, dot.y);
      },
    });
  }
  private dropCoach(): void {
    this.coach?.destroy();
    this.coach = null;
  }

  private lookTo(p: Phaser.Input.Pointer): void {
    const { battle } = this;
    const world = ((p.x - MAP.x) / MAP.w) * (battle.sim.width + 130);
    battle.pan(world - VIEW_W / 2 - battle.cameras.main.scrollX);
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
  results(won: boolean, done: () => void): void {
    this.dropCoach();
    const { sim } = this.battle;
    const crowns = won ? crownsFor(sim.wave, sim.ammo.length) : 0;
    const shade = this.add.rectangle(480, 270, 1000, 580, num(C.ink), 0.5).setAlpha(0).setInteractive().setDepth(40);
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
      text(this, 0, -108, won ? 'LEASE RECLAIMED!' : 'STILL HOMELESS', 4, won ? C.gold1 : C.coral).setOrigin(0.5),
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
    } else parts.push(text(this, 0, -60, `${sim.foes.size} HERO${sim.foes.size === 1 ? '' : 'ES'} STILL INSIDE`, 2, C.cream1).setOrigin(0.5));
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
    const panel = this.add.container(480, -200, parts).setDepth(41);
    this.tweens.add({ targets: panel, y: 262, duration: 420, ease: 'Back.Out' });
    this.time.delayedCall(350, () => {
      this.input.keyboard?.once('keydown-ENTER', go);
      this.input.keyboard?.once('keydown-SPACE', go);
    });
  }

  // --- every frame --------------------------------------------------------

  override update(_t: number, ms: number): void {
    const dt = Math.min(ms, 50) / 1000;
    this.frame++;
    const { battle } = this;
    const { sim } = battle;
    if (this.shownGold !== sim.gold) {
      this.shownGold += Math.ceil((sim.gold - this.shownGold) * Math.min(1, dt * 10));
      this.goldText.setText(String(this.shownGold));
    }
    this.foeText.setText(`${sim.foes.size} LEFT`);
    this.chainLife = Math.max(0, this.chainLife - dt);
    this.chainText.setAlpha(Math.min(1, this.chainLife * 3)).setScale(1 + Math.max(0, this.chainLife - 1.15) * 3);

    const shot = battle.over ? undefined : sim.tappable;
    const pulse = Math.floor(this.time.now / 130) % 4 !== 0;
    if (shot) this.prompt.setVisible(pulse).setText(`CLICK TO ${MONSTERS[shot.kind].ability}!`);
    else if (sim.waveTimer !== null && !battle.over) this.prompt.setVisible(true).setText(`NEXT WAVE IN ${Math.max(1, Math.ceil(sim.waveTimer))} (-1 HEART)`);
    else this.prompt.setVisible(false);

    if (battle.setup.tutorial && !Hud.knowsHand && this.thrown >= 1 && !this.coach && !battle.over && sim.shots.size === 0 && sim.dread >= sim.grabCost) {
      this.teach('GRAB ANY BLOCK OR HERO AND FLING IT!', false);
    }
    this.drawMeters(dt);
    if (this.frame % 5 === 1) this.drawMap();
    this.drawTip();
  }

  private drawMeters(dt: number): void {
    const { sim } = this.battle;
    const g = this.g.clear();
    // When the view tilts up, the HUD loses its patch of ground, so give it a backing.
    const lift = Math.min(1, -(this.battle.cameras.main.scrollY + HORIZON) / 60);
    if (lift > 0) g.fillStyle(num(C.ink), lift * 0.75).fillRect(0, 456, VIEW_W, VIEW_H - 456);
    // Dread.
    this.shownDread += (sim.dread - this.shownDread) * Math.min(1, dt * 12);
    const [x, y, w, h] = [772, 492, 172, 20];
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
      const [bx, by, bw] = [320, 34, 320];
      g.fillStyle(num(C.ink)).fillRect(bx - 4, by - 4, bw + 8, 20).fillStyle(num(C.gold1)).fillRect(bx - 2, by - 2, bw + 4, 16).fillStyle(num(C.night0)).fillRect(bx, by, bw, 12);
      g.fillStyle(num(C.cream0)).fillRect(bx, by, bw * this.bossTrail, 12);
      const warded = sim.wards > 0;
      g.fillStyle(num(warded ? C.glass2 : C.imp1)).fillRect(bx, by, bw * share, 12).fillStyle(num(warded ? C.glass1 : C.imp0)).fillRect(bx, by + 1, bw * share, 3);
      for (let i = 0; i < sim.wards; i++) g.fillStyle(num(C.ink)).fillRect(bx + i * 16, by + 18, 12, 12).fillStyle(num(C.glass1)).fillRect(bx + 2 + i * 16, by + 20, 8, 8);
    }
  }

  private drawMap(): void {
    const { sim } = this.battle;
    const g = this.map.clear();
    const span = sim.width + 130;
    const k = MAP.w / span;
    const tall = Math.max(300, sim.blueprint.height + 60);
    const ky = (MAP.h - 6) / tall;
    const at = (x: number, y: number) => [MAP.x + x * k, MAP.y + MAP.h - 4 + y * ky] as const;
    g.fillStyle(num(C.ink), 0.75).fillRect(MAP.x - 2, MAP.y - 2, MAP.w + 4, MAP.h + 4);
    g.fillStyle(num(C.night1), 0.8).fillRect(MAP.x, MAP.y, MAP.w, MAP.h);
    for (const b of sim.blocks.values()) {
      const q = b.body.getPosition();
      const [x, y] = at(q.x * PPM, q.y * PPM);
      g.fillStyle(num(b.mat === 'ward' ? C.glass1 : b.mat === 'keg' ? C.imp1 : b.mat === 'gold' ? C.gold1 : C.cream2));
      g.fillRect(Math.round(x - (b.w * k) / 2), Math.round(y - (b.h * ky) / 2), Math.max(1, Math.round(b.w * k)), Math.max(1, Math.round(b.h * ky)));
    }
    for (const f of sim.foes.values()) {
      const [x, y] = at(f.body.getPosition().x * PPM, f.body.getPosition().y * PPM);
      const r = FOES[f.kind].boss ? 6 : 4;
      g.fillStyle(num(C.ink)).fillRect(x - r / 2 - 1, y - r / 2 - 1, r + 2, r + 2).fillStyle(num(C.blue0)).fillRect(x - r / 2, y - r / 2, r, r);
    }
    for (const s of [...sim.shots.values(), ...sim.balls.values()]) {
      const [x, y] = at(s.body.getPosition().x * PPM, s.body.getPosition().y * PPM);
      if (y > MAP.y) g.fillStyle(num(s.type === 'ball' ? C.imp0 : C.slime0)).fillRect(x - 1, y - 1, 3, 3);
    }
    const cam = this.battle.cameras.main.scrollX;
    g.lineStyle(1, num(C.gold1)).strokeRect(MAP.x + cam * k, MAP.y, Math.min(MAP.w - cam * k, VIEW_W * k), MAP.h);
  }

  private drawTip(): void {
    const { battle } = this;
    let line = this.relicTip;
    let [x, y] = [24, 104];
    if (!line && !battle.over && !battle.aim && !battle.sim.held) {
      const at = battle.pointer();
      let best: Foe | null = null;
      if (at.x > FORT_X - 40) for (const f of battle.sim.foes.values()) {
        const q = f.body.getPosition();
        if (Math.hypot(q.x * PPM - at.x, q.y * PPM - at.y) < 20) best = f;
      }
      if (best) {
        line = `${FOES[best.kind].name}: ${FOES[best.kind].hint}`;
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
    x = Math.min(x, VIEW_W - w - 8);
    y = Math.min(y, VIEW_H - h - 8);
    this.tipText.setPosition(x + 8, y + 6);
    this.tipBox.fillStyle(num(C.ink)).fillRect(x, y, w, h).fillStyle(num(C.plum)).fillRect(x + 2, y + 2, w - 4, h - 4).fillStyle(num(C.night0)).fillRect(x + 4, y + 4, w - 8, h - 8);
  }
}
