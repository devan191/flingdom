import { LEVEL_POWER, MONSTERS, type Rarity } from '../sim/defs';
import { RELIC_BY_ID } from '../sim/relics';
import { homeOf, rank } from './meta';
import {
  addUnit, gainRelic, has, heal, levelUp, pay, pick, rngFor, rollRelics, rollUnits, swapUnit, canAdd,
  type Pending, type Reward, type Rng, type RunState, type ShopStock,
} from './state';
import type { BattleResult, NodeKind } from './types';

/** Every price in one place. */
export const PRICES = {
  relic: { common: 260, uncommon: 380, rare: 560 } as Record<Rarity, number>,
  unit: { common: 150, uncommon: 230, rare: 360 } as Record<Rarity, number>,
  heal: 120, train: 240, remove: 80, reroll: 60,
};

export const choiceCount = (r: RunState): number => 3 + has(r, 'extraChoice') + (r.mode === 'daily' ? 0 : rank('gallery', homeOf(r.mode)));

function relicStage(rng: Rng, r: RunState, rarity?: Rarity): Reward[] {
  const ids = rollRelics(rng, r, choiceCount(r), { rarity, bonus: 0.12 });
  // Someone who owns every relic gets monsters instead.
  return ids.length ? ids.map((id) => ({ type: 'relic', id })) : mixedStage(rng, r);
}
function mixedStage(rng: Rng, r: RunState): Reward[] {
  const n = choiceCount(r);
  const out: Reward[] = [];
  const units = rollUnits(rng, r, n);
  const relics = rollRelics(rng, r, n);
  const trainable = r.roster.map((_, i) => i).filter((i) => r.roster[i].level < 3);
  out.push({ type: 'monster', unit: units.shift()! });
  let leveled = false;
  while (out.length < n) {
    const roll = rng();
    if (roll < 0.22 && !leveled && trainable.length) { out.push({ type: 'level', index: pick(rng, trainable) }); leveled = true; }
    else if (roll < 0.52 && relics.length) out.push({ type: 'relic', id: relics.shift()! });
    else if (units.length) out.push({ type: 'monster', unit: units.shift()! });
    else break;
  }
  return out;
}

/** What a finished battle or an opened chest pays out. Gold and hearts are applied by the caller. */
export function makePending(r: RunState, kind: NodeKind, result: BattleResult | null): Pending {
  const rng = rngFor(r, 'reward');
  const earned = Math.round((result?.gold ?? 0) * (r.ascension >= 7 ? 0.8 : 1));
  const interest = result ? Math.min(60, Math.floor(r.gold * has(r, 'interest'))) : 0;
  if (kind === 'treasure') return { title: 'UNATTENDED LUGGAGE', gold: 60 + Math.floor(rng() * 8) * 10, interest: 0, hearts: 0, stages: [relicStage(rng, r)] };
  if (kind === 'elite') return { title: 'STRONGHOLD DOWN!', gold: earned, interest, hearts: 0, stages: [relicStage(rng, r), mixedStage(rng, r)] };
  if (kind === 'boss') return { title: 'IT IS OVER!', gold: earned, interest, hearts: 2, stages: [relicStage(rng, r, 'rare'), mixedStage(rng, r)] };
  return { title: 'IT CAME DOWN!', gold: earned, interest, hearts: 0, stages: [mixedStage(rng, r)] };
}

export const SKIP_GOLD = 60;
/** Declining a choice is worth a little something. */
export function skipReward(r: RunState): void {
  r.gold += SKIP_GOLD;
}

export type Taken = { ok: true; index: number; merged: boolean } | { ok: false; full: true };
/** Takes a reward. A monster that finds no room needs a roster slot to replace. */
export function takeReward(r: RunState, w: Reward, replace?: number): Taken {
  if (w.type === 'relic') { gainRelic(r, w.id); return { ok: true, index: -1, merged: false }; }
  if (w.type === 'level') { levelUp(r, w.index); return { ok: true, index: w.index, merged: true }; }
  if (!canAdd(r, w.unit)) {
    if (replace === undefined) return { ok: false, full: true };
    swapUnit(r, replace, w.unit);
    return { ok: true, index: replace, merged: false };
  }
  const got = addUnit(r, w.unit)!;
  return { ok: true, ...got };
}

export interface Blurb { title: string; body: string; rarity: Rarity; icon: string }
export const unitName = (u: { kind: keyof typeof MONSTERS; level: number }): string => (u.level === 3 ? MONSTERS[u.kind].evolved : MONSTERS[u.kind].name);
export const unitIcon = (u: { kind: string; level: number }): string => (u.level === 3 ? `${u.kind}3-idle` : `${u.kind}-idle`);
export function describe(r: RunState, w: Reward): Blurb {
  if (w.type === 'relic') {
    const d = RELIC_BY_ID[w.id];
    return { title: d.name, body: d.text, rarity: d.rarity, icon: `relic-${d.id}` };
  }
  const u = w.type === 'monster' ? w.unit : r.roster[w.index];
  const d = MONSTERS[u.kind];
  if (w.type === 'level') {
    const level = (u.level + 1) as 2 | 3;
    const up = Math.round((LEVEL_POWER[level] / LEVEL_POWER[u.level] - 1) * 100);
    return { title: `TRAIN ${d.name}`, body: level === 3 ? `EVOLVES INTO ${d.evolved}: ${d.evolvedHint}` : `Level 2: +${up}% damage and a stronger ability`, rarity: d.rarity, icon: unitIcon({ kind: u.kind, level }) };
  }
  return { title: unitName(u), body: u.level === 3 ? d.evolvedHint : d.hint, rarity: d.rarity, icon: unitIcon(u) };
}

// --- shop -----------------------------------------------------------------

export const priceOf = (r: RunState, base: number): number =>
  Math.round((base * (1 - Math.min(0.6, has(r, 'discount'))) * (r.ascension >= 3 ? 1.2 : 1) * (1 + r.region * 0.12)) / 5) * 5;

function stock(r: RunState): Pick<ShopStock, 'relics' | 'units'> {
  const rng = rngFor(r, 'shop');
  const jitter = () => 0.9 + rng() * 0.2;
  const story = r.mode === 'story';
  return {
    relics: rollRelics(rng, r, 3 + (story ? rank('gallery', homeOf(r.mode)) : 0), { bonus: 0.06 }).map((id) => ({ id, price: priceOf(r, PRICES.relic[RELIC_BY_ID[id].rarity] * jitter()), sold: false })),
    // Friends are not for sale.
    units: (story ? [] : rollUnits(rng, r, 3, 0.05)).map((unit) => ({ unit, price: priceOf(r, PRICES.unit[MONSTERS[unit.kind].rarity] * (unit.level === 2 ? 1.8 : 1) * jitter()), sold: false })),
  };
}
export function openShop(r: RunState): ShopStock {
  r.shop ??= { ...stock(r), rerolls: 0, healed: false, trained: false, removed: false };
  return r.shop;
}
export const rerollPrice = (r: RunState): number => priceOf(r, PRICES.reroll * (1 + (r.shop?.rerolls ?? 0)));
export function rerollShop(r: RunState): boolean {
  if (!r.shop || !pay(r, rerollPrice(r))) return false;
  r.nonce++;
  Object.assign(r.shop, stock(r));
  r.shop.rerolls++;
  return true;
}
export function buyHeal(r: RunState): boolean {
  if (!r.shop || r.shop.healed || r.hearts >= r.maxHearts || !pay(r, priceOf(r, PRICES.heal))) return false;
  r.shop.healed = true;
  heal(r, 1);
  return true;
}
