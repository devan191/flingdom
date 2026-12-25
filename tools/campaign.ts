/**
 * Bots play complete runs: map, battles, rewards, shops, events, bosses.
 * Usage: node campaign.js [first seed] [runs] [aim error in degrees]
 */
import { makeSiege } from '../src/levels/index';
import { chooseOption, openEvent } from '../src/run/events';
import { applyBattle, nextStage, openPending } from '../src/run/progress';
import { buyHeal, openShop, takeReward } from '../src/run/rewards';
import { addUnit, canAdd, choices, enterNode, gainRelic, heal, here, leaveNode, levelUp, mergeIndex, newRun, pay, restHeal, setRun, type RunState } from '../src/run/state';
import { battleSetup } from '../src/run/setup';
import { makeRng } from '../src/sim/rng';
import { play } from './bot';

const [first = 1, runs = 2, error = 2.5] = process.argv.slice(2).map(Number);

function visit(r: RunState, rand: () => number, log: string[]): void {
  const node = here(r)!;
  const { kind } = node;
  if (kind === 'treasure') openPending(r, null);
  else if (kind === 'rest') {
    if (r.hearts <= r.maxHearts - 2) heal(r, restHeal(r));
    else levelUp(r, Math.max(0, r.roster.findIndex((u) => u.level < 3)));
    leaveNode(r);
  } else if (kind === 'event') {
    openEvent(r);
    for (let i = 0; i < 4; i++) if (chooseOption(r, (Math.floor(rand() * 3) + i) % 3)) break;
    if (r.phase === 'node') leaveNode(r);
  } else if (kind === 'shop') {
    const shop = (r.shop = openShop(r));
    while (r.hearts < 3 && buyHeal(r)) shop.healed = false;
    for (const it of shop.units) if (!it.sold && canAdd(r, it.unit) && (mergeIndex(r, it.unit) >= 0 || r.roster.length < 7) && pay(r, it.price)) { addUnit(r, it.unit); it.sold = true; }
    for (const it of shop.relics) if (!it.sold && pay(r, it.price)) { gainRelic(r, it.id); it.sold = true; }
    leaveNode(r);
  } else {
    const setup = battleSetup(r, makeSiege);
    const b = play({ ...setup, error });
    log.push(`${kind === 'battle' ? 'b' : kind === 'elite' ? 'E' : 'BOSS'}${r.region + 1}.${node.row} ${b.outcome === 'won' ? '' : 'LOST '}h${r.hearts}>${b.hearts} w${b.wave} t${b.throwsUsed} g${b.gold}`);
    if (b.outcome === 'playing') throw new Error(`stuck battle: ${setup.blueprint.id}`);
    applyBattle(r, { won: b.outcome === 'won', hearts: Math.max(0, b.hearts), gold: b.gold, waves: b.wave, throws: b.throwsUsed, bestChain: b.bestChain, blocks: b.broken, kills: b.kills, handFlings: b.handFlings });
    for (const { id } of [setup.blueprint, ...setup.further]) if (!r.seenPlaces.includes(id)) r.seenPlaces.push(id);
  }
  for (let i = 0; r.phase === 'reward' && i < 5; i++) {
    const stage = r.pending!.stages[0];
    if (stage) {
      const merge = stage.find((w) => w.type === 'monster' && mergeIndex(r, w.unit) >= 0);
      const fits = stage.filter((w) => w.type !== 'monster' || canAdd(r, w.unit));
      const w = merge ?? fits[Math.floor(rand() * fits.length)];
      if (w) takeReward(r, w);
    }
    nextStage(r);
  }
}

for (let i = 0; i < runs; i++) {
  const r = newRun({ seed: first + i * 101 });
  setRun(r);
  const rand = makeRng(first + i * 77);
  const log: string[] = [];
  const t0 = performance.now();
  for (let guard = 0; (r.phase === 'map' || r.phase === 'node') && guard < 60; guard++) {
    const open = choices(r);
    enterNode(r, open[Math.floor(rand() * open.length)]);
    visit(r, rand, log);
  }
  console.log(`seed ${r.seed}: ${r.phase.toUpperCase()} in region ${r.region + 1} | gold earned ${r.stats.goldEarned}, left ${r.gold} | relics ${r.relics.length} | team ${r.roster.map((u) => u.kind + u.level).join(' ')} | ${((performance.now() - t0) / 1000).toFixed(0)}s\n   ${log.join(', ')}`);
}
