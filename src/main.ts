import Phaser from 'phaser';
import { C, num } from './art/palette';
import { audio } from './audio/audio';
import { VIEW_H, VIEW_W } from './config';
import { Battle } from './scenes/Battle';
import { Camp } from './scenes/Camp';
import { Codex } from './scenes/Codex';
import { Event, Rest } from './scenes/Event';
import { Reward } from './scenes/Reward';
import { Settings } from './scenes/Settings';
import { Shop } from './scenes/Shop';
import { Summary } from './scenes/Summary';
import { Help } from './scenes/Help';
import { Hud } from './scenes/Hud';
import { Title } from './scenes/Title';
import { Field } from './scenes/Field';
import { March } from './scenes/March';
import { Opening } from './scenes/Opening';
import { World } from './scenes/World';
import { save } from './store';

audio.musicVolume = save.settings.music;
audio.fxVolume = save.settings.fx;
// Some browsers allow sound straight away. The rest want a press first, and any press anywhere will do:
// a mouse counts when it goes down, a finger only when it lifts.
audio.unlock();
for (const type of ['pointerdown', 'pointerup', 'touchend', 'keydown']) window.addEventListener(type, () => audio.unlock(), { capture: true, passive: true });

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: VIEW_W,
  height: VIEW_H,
  backgroundColor: num(C.ink),
  pixelArt: true,
  roundPixels: true,
  disableContextMenu: true,
  banner: false,
  audio: { noAudio: true }, // sound is synthesised in src/audio
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [Title, Opening, World, Field, March, Battle, Hud, Reward, Shop, Event, Rest, Summary, Camp, Codex, Settings, Help],
});
game.canvas?.setAttribute('aria-label', 'The Knock, the game');

// Handles for poking at the game from the console while developing.
if (import.meta.env.DEV) void import('./dev').then(({ devTools }) => Object.assign(window, { game, save, dev: devTools(game) }));
