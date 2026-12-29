/** Development only: jump straight into any battle from the browser console. Not part of the build. */
import type Phaser from 'phaser';
import { makeSiege, type FortKind } from './levels/index';
import type { BattleSetup } from './run/types';
import type { Battle } from './scenes/Battle';
import type { World } from './scenes/World';
import type { MonsterKind, Unit } from './sim/defs';
import { modsFrom } from './sim/relics';
import { route, visit } from './run/flow';
import { hasRun, here, newRun, run, setRun } from './run/state';
import type { NodeKind } from './run/types';

export function devTools(game: Phaser.Game) {
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
  return {
    wait,
    /** dev.visit('shop') turns the current map stop into any kind and goes there. */
    async visit(kind: NodeKind, change: (r: ReturnType<typeof run>) => void = () => {}) {
      const s = game.scene.getScenes(true)[0];
      const r = run();
      if (!here(r)) r.path.push(r.map[0].id);
      here(r)!.kind = kind;
      r.phase = 'node';
      r.shop = r.event = r.pending = null;
      change(r);
      if (r.mode !== 'story' || ['battle', 'elite', 'boss'].includes(kind)) route(s); else visit(s);
      await wait(1300);
    },
    /** Plays through the real screens, fast, pressing keys at random. Resolves with where it got to. */
    async soak(seconds: number, hearts = 0) {
      const seen: Record<string, number> = {};
      let clock = performance.now();
      const until = clock + seconds * 1000;
      const press = (key: string, code: number) => {
        for (const type of ['keydown', 'keyup']) {
          const e = new KeyboardEvent(type, { key, code: key, bubbles: true });
          Object.defineProperty(e, 'keyCode', { value: code });
          window.dispatchEvent(e);
        }
      };
      game.loop.sleep();
      while (performance.now() < until) {
        // Only one frame in forty is drawn; the rest only have to happen.
        for (let i = 0; i < 39; i++) game.headlessStep((clock += 1000 / 60), 1000 / 60);
        game.step((clock += 1000 / 60), 1000 / 60);
        const top = game.scene.getScenes(true).map((s) => s.scene.key).filter((k) => k !== 'hud').pop()!;
        seen[top] = (seen[top] ?? 0) + 1;
        const b = game.scene.getScene('battle') as Battle;
        if (hearts && hasRun()) run().hearts = run().maxHearts = hearts;
        if (top === 'battle' && !b.over && !b.moving) {
          const { sim } = b;
          if (sim.tappable && Math.random() < 0.4) sim.useAbility({ x: 450 + Math.random() * 600, y: -80 });
          else if (sim.dread > 40 && Math.random() < 0.3) {
            const e = [...sim.foes.values(), ...sim.blocks.values()][Math.floor(Math.random() * 12)];
            const q = e?.body.getPosition();
            if (q && sim.grab({ x: q.x * 16, y: q.y * 16 })) for (let i = 0; i < 30; i++) { sim.moveHand({ x: q.x * 16, y: q.y * 16 - 8 }); sim.step(); }
            sim.release();
          } else if (sim.canThrow) (b as unknown as { fire(a: object): void }).fire({ angle: -Math.random() * 0.7, power: 0.75 + Math.random() * 0.25 });
          else if (sim.waveTimer !== null) sim.skipWait();
        } else {
          const r = Math.random();
          if (top === 'settings' || top === 'help') press('Escape', 27);
          else if ((top === 'world' || top === 'field') && r < 0.9) (game.scene.getScene(top) as World).march();
          else if (r < 0.55 || top === 'opening') press('Enter', 13);
          else press(...([['ArrowDown', 40], ['ArrowUp', 38], ['ArrowLeft', 37], ['ArrowRight', 39]] as [string, number][])[Math.floor(Math.random() * 4)]);
        }
        await wait(0);
      }
      game.loop.wake();
      if (!hasRun()) return { seen };
      const r = run();
      return { seen, region: r.region, phase: r.phase, battles: r.stats.battles, hearts: r.hearts, gold: r.gold };
    },
    /** dev.story('after-3') plays one scene. */
    story: (id: string) => { const s = game.scene.getScenes(true)[0]; s.scene.start('world', { scene: id, codex: true }); },
    fresh: (mode: 'story' | 'normal' | 'daily' = 'story') => setRun(newRun({ mode, seed: 7 })),
    run,
    scene: () => game.scene.getScene('battle'),
    /** dev.battle(2, 'boss', 7, 5, 'slime2 imp3 ghost') */
    async battle(region: number, kind: FortKind, depth: number, seed: number, monsters: string, relics: string[] = [], extra: Partial<BattleSetup> = {}) {
      const difficulty = 1 + 0.12 * (region * 8 + depth);
      const roster = monsters.split(' ').map((m): Unit => ({ kind: m.replace(/\d/, '') as MonsterKind, level: Number(m.match(/\d/)?.[0] ?? 1) as Unit['level'] }));
      const [blueprint, ...further] = makeSiege({ region, kind, depth, difficulty, seed });
      const setup: BattleSetup = {
        blueprint, further, region, difficulty, kind, roster, engine: 'catapult',
        mods: modsFrom(relics), relics, hearts: 5, maxHearts: 6, seed, tutorial: false, ...extra,
      };
      for (const s of game.scene.getScenes(true)) if (s.scene.key !== 'title') s.scene.stop();
      await wait(120);
      game.scene.start('title');
      await wait(200);
      game.scene.getScene('title').scene.start('battle', setup);
      await wait(200);
      return [setup.blueprint, ...setup.further].map((b) => b.name);
    },
  };
}
