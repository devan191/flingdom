/** A stand-in player: picks a hero, aims at them, misses by a bit, and uses the Demon Hand. */
import { GRAVITY, PPM, RELEASE, STEP } from '../src/config';
import { Battle, launchSpeed, type BattleOptions, type SimEvent } from '../src/sim/battle';
import { ENGINES } from '../src/sim/defs';
import { makeRng } from '../src/sim/rng';

const gauss = (r: () => number) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
const REACH: Record<string, number> = { slime: 150, imp: 34, ghost: 110, golem: 0, bat: 260, cinder: 40, frost: 50, zapp: 60, gulp: 50, mole: 200, bones: 110, mimic: 40 };

export interface BotOptions extends BattleOptions { error?: number; useHand?: boolean; /** Watch each throw to the end before the next, as people do. */ patient?: boolean; onEvent?: (e: SimEvent, b: Battle) => void; onStep?: (ms: number) => void }

export function play(o: BotOptions): Battle {
  const r = makeRng((o.seed ?? 1) * 7919 + 11);
  const error = o.error ?? 2.5;
  const b = new Battle(o);
  let settled = false;
  const tick = () => {
    const t0 = performance.now();
    b.step();
    o.onStep?.(performance.now() - t0);
    const ev = b.drainEvents();
    if (ev.some((e) => e.t === 'settled' || e.t === 'won')) settled = true;
    if (o.onEvent) for (const e of ev) o.onEvent(e, b);
  };
  const aim = (tx: number, ty: number, v: number, lob: boolean): number | null => {
    const g = GRAVITY * b.gravityFactor;
    const x = (tx - RELEASE.x) / PPM;
    const y = (RELEASE.y - ty) / PPM;
    const root = v ** 4 - g * (g * x * x + 2 * y * v * v);
    return root < 0 ? null : -Math.atan((v * v + (lob ? 1 : -1) * Math.sqrt(root)) / (g * x));
  };
  const handTurn = () => {
    const ball = [...b.balls.values()].find((q) => !q.returned);
    const foes = [...b.foes.values()];
    const e = ball && r() < 0.6 ? ball : foes[Math.floor(r() * foes.length)];
    if (!e || b.dread < b.grabCost + 14) return;
    const q = e.body.getPosition();
    let [x, y] = [q.x * PPM, q.y * PPM];
    if (!b.grab({ x, y })) return;
    for (let i = 0; i < 26 && b.held; i++) { y -= 6; x -= 2; b.moveHand({ x, y }); tick(); }
    for (let i = 0; i < 9 && b.held; i++) { y += 26; x += 8; b.moveHand({ x, y }); tick(); }
    b.release();
  };
  for (let guard = 0; b.outcome === 'playing' && guard < 60 * 700; guard++) {
    if (o.useHand !== false && guard % 45 === 0 && !b.held && r() < 0.5) handTurn();
    if (b.canThrow && b.foes.size) {
      const wards = [...b.blocks.values()].filter((k) => k.mat === 'ward');
      const foes = [...b.foes.values()];
      const target = wards.length && r() < 0.7 ? wards[Math.floor(r() * wards.length)] : foes[Math.floor(r() * foes.length)];
      const q = target.body.getPosition();
      const [tx, ty] = [q.x * PPM, q.y * PPM];
      const power = 0.8 + r() * 0.2;
      const angle = aim(tx, ty, launchSpeed(power, b.mods.launch * ENGINES[b.engine].speed), r() < 0.25) ?? -0.7;
      const slot = Math.floor(r() * b.ammo.length);
      const reach = REACH[b.ammo[slot].kind] + gauss(r) * 14;
      b.throwMonster(slot, angle + (gauss(r) * error * Math.PI) / 180, power);
      for (let t = 0; t < 5 && b.outcome === 'playing' && (b.tappable || t < 0.05); t += STEP) {
        const s = b.tappable?.body.getPosition();
        if (s && Math.hypot(s.x * PPM - tx, s.y * PPM - ty) < reach) b.useAbility({ x: tx, y: ty });
        tick();
      }
      for (let t = 0, n = o.patient ? 60 * 8 : 0; t < n && !settled; t++) tick();
      settled = false;
    }
    tick();
  }
  return b;
}
