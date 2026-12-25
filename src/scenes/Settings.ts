import Phaser from 'phaser';
import { C, num } from '../art/palette';
import { audio } from '../audio/audio';
import { VIEW_H, VIEW_W } from '../config';
import { hasRun } from '../run/state';
import { persist, resetSave, save } from '../store';
import { setRun } from '../run/state';
import { box, button, centred, confirm, go, label, Menu } from './ui';

/** Opens on top of another scene, which stays paused underneath. */
export class Settings extends Phaser.Scene {
  constructor() {
    super('settings');
  }

  create(data: { from: string }): void {
    const { settings } = save;
    // Battles use a bigger picture; keep the menu in the middle of it.
    this.cameras.main.setScroll((VIEW_W - this.scale.width) / 2, (VIEW_H - this.scale.height) / 2);
    this.add.rectangle(VIEW_W / 2, VIEW_H / 2, VIEW_W * 1.3, VIEW_H * 1.3, num(C.ink), 0.78).setInteractive();
    const m = new Menu(this);
    box(this.add.graphics(), 190, 20, 580, 500, { edge: C.gold1 });
    centred(this, VIEW_W / 2, 36, 'SETTINGS', 4, C.gold1);
    const close = () => {
      persist();
      this.scene.resume(data.from);
      this.scene.stop();
    };
    m.onBack = close;

    const slider = (y: number, name: string, get: () => number, set: (v: number) => void) => {
      label(this, 220, y + 13, name, 2, C.cream1);
      const g = this.add.graphics().setDepth(12);
      const draw = () => {
        g.clear();
        for (let i = 0; i < 10; i++) {
          g.fillStyle(num(C.ink)).fillRect(476 + i * 18, y + 10, 14, 24);
          g.fillStyle(num(i < Math.round(get() * 10) ? C.gold1 : C.night1)).fillRect(477 + i * 18, y + 11, 12, 22);
        }
      };
      const nudge = (d: number) => {
        set(Math.min(1, Math.max(0, Math.round((get() + d) * 10) / 10)));
        if (save.muted) audio.toggleMute();
        persist();
        draw();
        audio.click();
      };
      button(m, 422, y, 46, 44, { label: '-', scale: 3, onPress: () => nudge(-0.1) });
      button(m, 664, y, 46, 44, { label: '+', scale: 3, onPress: () => nudge(0.1) });
      draw();
    };
    slider(82, 'MUSIC', () => settings.music, (v) => { settings.music = v; audio.musicVolume = v; });
    slider(132, 'SOUND EFFECTS', () => settings.fx, (v) => { settings.fx = v; audio.fxVolume = v; });

    const choice = (y: number, name: string, value: () => string, press: () => void) => {
      label(this, 220, y + 13, name, 2, C.cream1);
      const b = button(m, 540, y, 170, 44, { label: value(), onPress: () => { press(); persist(); b.set({ label: value() }); } });
    };
    choice(182, 'SCREEN SHAKE', () => (settings.shake ? 'ON' : 'OFF'), () => { settings.shake = !settings.shake; });
    choice(232, 'BRIGHT FLASHES', () => (settings.flash ? 'ON' : 'OFF'), () => { settings.flash = !settings.flash; });
    choice(282, 'BATTLE SPEED', () => `${settings.speed}X`, () => { settings.speed = settings.speed === 1 ? 1.5 : settings.speed === 1.5 ? 2 : 1; });
    if (this.scale.fullscreen.available) choice(332, 'FULL SCREEN', () => (this.scale.isFullscreen ? 'ON' : 'OFF'), () => {
      // The browser answers a moment later, so redraw when it does.
      if (this.scale.isFullscreen) this.scale.stopFullscreen(); else this.scale.startFullscreen({ navigationUI: 'hide' });
      this.time.delayedCall(300, () => this.scene.isActive() && this.scene.restart(data));
    });

    const leave = (then: () => void) => {
      const under = this.scene.get(data.from);
      this.scene.resume(data.from);
      this.scene.stop();
      then();
      go(under, 'title');
    };
    const playing = hasRun() && data.from !== 'title';
    if (playing) {
      button(m, 220, 392, 240, 44, { label: 'SAVE AND QUIT', onPress: () => leave(() => persist()) });
      button(m, 470, 392, 240, 44, { label: 'ABANDON RUN', tone: 'quiet', onPress: () => confirm(m, 'GIVE UP?', 'THIS RUN WILL BE LOST, ALONG WITH ITS DEEDS.', 'ABANDON', () => leave(() => setRun(null))) });
    } else button(m, 220, 392, 490, 44, { label: 'ERASE ALL PROGRESS', tone: 'quiet', onPress: () => confirm(m, 'ERASE EVERYTHING?', 'DEEDS, UNLOCKS, RECORDS AND ALL RUNS. THIS CANNOT BE UNDONE.', 'ERASE', () => leave(() => { setRun(null); resetSave(); })) });
    const done = button(m, VIEW_W / 2 - 120, 452, 240, 52, { label: 'DONE', scale: 3, tone: 'main', onPress: close });
    m.setFocus(done.item);
  }
}
