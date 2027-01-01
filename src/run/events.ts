import { MONSTERS, type MonsterKind } from '../sim/defs';
import { RELIC_BY_ID } from '../sim/relics';
import {
  addUnit, autosave, dropUnit, gainRelic, heal, levelUp, pay, pick, rngFor, rollRelics, rollUnits, ROSTER_MIN,
  type Rng, type RunState,
} from './state';
import { proper } from './wrap';

export interface Outcome { text: string; /** Step straight into an elite battle. */ fight?: boolean }
export interface EventOption {
  label: string;
  /** What the player can expect, shown under the label. */
  hint: string;
  can?: (r: RunState) => boolean;
  act: (r: RunState, rng: Rng) => Outcome;
}
export interface GameEvent {
  id: string; title: string; text: string;
  /** Texture shown beside the story. */
  art: string;
  options: EventOption[];
  regions?: number[];
}

const gold = (n: number) => ({ can: (r: RunState) => r.gold >= n });
const spare = (r: RunState) => r.roster.length > ROSTER_MIN;
const trainable = (r: RunState) => r.roster.some((u) => u.level < 3);
const relicName = (id: string) => RELIC_BY_ID[id].name;

function giveRelic(r: RunState, rng: Rng, rarity?: 'common' | 'uncommon' | 'rare'): string {
  const [id] = rollRelics(rng, r, 1, { rarity });
  if (!id) { r.gold += 200; return '200 coins'; }
  gainRelic(r, id);
  return relicName(id);
}
function giveMonster(r: RunState, rng: Rng, kind?: MonsterKind, level: 1 | 2 = 1): string {
  const u = kind ? { kind, level } : { ...rollUnits(rng, r, 1)[0], level };
  const name = proper(MONSTERS[u.kind].name);
  const got = addUnit(r, u);
  if (!got) { r.gold += 150; return `${name} finds no room and pays 150 coins to be left alone`; }
  return got.merged ? `${name} joins and merges into something stronger` : `${name} joins you`;
}
function train(r: RunState, rng: Rng): string {
  const options = r.roster.map((_, i) => i).filter((i) => r.roster[i].level < 3);
  if (!options.length) { r.gold += 120; return 'Nobody has anything left to learn. You get 120 coins instead'; }
  const i = pick(rng, options);
  const name = proper(MONSTERS[r.roster[i].kind].name);
  levelUp(r, i);
  return `${name} gains a level`;
}
function lose(r: RunState, rng: Rng): string {
  const i = Math.floor(rng() * r.roster.length);
  const u = dropUnit(r, i);
  return u ? proper(MONSTERS[u.kind].name) : 'Nobody';
}
/** Events may sting, but never end a run on their own. */
const hurt = (r: RunState, n: number) => heal(r, -Math.min(n, r.hearts - 1));
const healthy = (n: number) => (r: RunState) => r.hearts > n;

export const EVENTS: GameEvent[] = [
  { id: 'bridge', title: 'THE TOLL TROLL', art: 'golem-idle',
    text: 'A troll blocks the bridge. "Toll," he says. "I used to work for you. Now I am self-employed."',
    options: [
      { label: 'PAY THE TOLL', hint: 'Lose 80 coins, heal 1 heart', ...gold(80), act: (r) => { pay(r, 80); heal(r, 1); return { text: 'He lets you pass and shares his soup. It is mostly shoe.' }; } },
      { label: 'OFFER HIM HIS OLD JOB', hint: 'Gain Grudge, lose 1 heart', can: healthy(1), act: (r, g) => { hurt(r, 1); return { text: `He hugs you. Something cracks. ${giveMonster(r, g, 'golem')}.` }; } },
      { label: 'SWIM', hint: 'Free, but damp', act: (r, g) => { if (g() < 0.5) { r.gold += 90; return { text: 'You find 90 coins on the riverbed. People throw coins at this troll?' }; } return { text: 'You arrive wet, cold and with your principles intact.' }; } },
    ] },
  { id: 'inspector', title: 'HEALTH AND SAFETY', art: 'bailiff-idle',
    text: 'An inspector waves a clipboard at your monsters. "Where are the seatbelts?"',
    options: [
      { label: 'BRIBE THE INSPECTOR', hint: 'Lose 120 coins, gain a relic', ...gold(120), act: (r, g) => { pay(r, 120); return { text: `The clipboard closes. A "confiscated item" changes hands: ${giveRelic(r, g)}.` }; } },
      { label: 'GIVE A DEMONSTRATION', hint: 'Elite battle, elite reward', act: () => ({ text: 'The inspector lands on a nearby fortress. Its owners are furious.', fight: true }) },
      { label: 'FILL IN THE FORMS', hint: 'Nothing happens. Slowly.', act: () => ({ text: 'Forty pages later you are a certified projectile operator.' }) },
    ] },
  { id: 'well', title: 'THE WISHING WELL', art: 'coin-0',
    text: 'A mossy well. A sign reads: "Wishes 100 coins. No refunds. Management is a frog."',
    options: [
      { label: 'MAKE A WISH', hint: 'Lose 100 coins, anything may happen', ...gold(100), act: (r, g) => {
        pay(r, 100);
        const roll = g();
        if (roll < 0.3) return { text: `The water glows. You receive ${giveRelic(r, g, 'uncommon')}.` };
        if (roll < 0.6) return { text: `A ripple, a flash, a lesson: ${train(r, g)}.` };
        if (roll < 0.8) { r.gold += 300; return { text: 'The frog winks. The well spits out 300 coins.' }; }
        return { text: 'The frog thanks you for your donation.' };
      } },
      { label: 'ROB THE WELL', hint: 'Gain 160 coins, lose 1 heart', can: healthy(1), act: (r) => { r.gold += 160; hurt(r, 1); return { text: 'You escape with 160 coins and a frog attached to your nose.' }; } },
      { label: 'LEAVE IT ALONE', hint: 'Frogs have feelings too', act: () => ({ text: 'The frog nods with quiet respect.' }) },
    ] },
  { id: 'exam', title: 'NIGHT SCHOOL', art: 'ghost-idle',
    text: 'A candlelit classroom in a barn. Tonight: "Applied Menace, part one."',
    options: [
      { label: 'ENROL A MONSTER', hint: 'Lose 110 coins, train a random monster', can: (r) => r.gold >= 110 && trainable(r), act: (r, g) => { pay(r, 110); return { text: `${train(r, g)} and a small certificate.` }; } },
      { label: 'COPY FROM THE NEXT DESK', hint: '50% to train, 50% to lose a heart', can: (r) => healthy(1)(r) && trainable(r), act: (r, g) => { if (g() < 0.5) return { text: `Full marks. ${train(r, g)}.` }; hurt(r, 1); return { text: 'Caught. The teacher throws chalk with terrible accuracy.' }; } },
      { label: 'SLEEP AT THE BACK', hint: 'Heal 1 heart', act: (r) => { heal(r, 1); return { text: 'Best lecture you have ever attended.' }; } },
    ] },
  { id: 'yardsale', title: 'A YARD SALE', art: 'sign',
    text: 'The toll keepers are selling whatever people could not pay with. One of the lamps is yours. You lent it to somebody.',
    options: [
      { label: 'BUY A WHOLE BOX', hint: 'Lose 150 coins, gain an uncommon relic', ...gold(150), act: (r, g) => { pay(r, 150); return { text: `Under the bathrobes you find ${giveRelic(r, g, 'uncommon')}.` }; } },
      { label: 'STEAL THE CASH BOX', hint: 'Gain 220 coins, lose 1 heart', can: healthy(1), act: (r) => { r.gold += 220; hurt(r, 1); return { text: 'You run. A toaster hits you between the horns. Worth it.' }; } },
      { label: 'HAGGLE OVER THE LAMP', hint: 'Gain 40 coins somehow', act: (r) => { r.gold += 40; return { text: 'After an hour they pay you 40 coins to go away.' }; } },
    ] },
  { id: 'egg', title: 'AN ABANDONED EGG', art: 'keep-egg',
    text: 'A warm, spotted egg sits in the road. It is humming.',
    options: [
      { label: 'HATCH IT', hint: 'A random monster joins you', act: (r, g) => ({ text: `Crack! ${giveMonster(r, g)}.` }) },
      { label: 'MAKE AN OMELETTE', hint: 'Heal 2 hearts', act: (r) => { heal(r, 2); return { text: 'Delicious. Your monsters will not look at you.' }; } },
      { label: 'SELL IT', hint: 'Gain 130 coins', act: (r) => { r.gold += 130; return { text: 'A passing chef pays 130 coins and asks no questions.' }; } },
    ] },
  { id: 'union', title: 'THE UNION REP', art: 'bones-idle',
    text: '"Your monsters are thrown at walls," says Rattles from the union. "We have notes."',
    options: [
      { label: 'SIGN THE AGREEMENT', hint: 'Lose 100 coins, +1 max heart', ...gold(100), act: (r) => { pay(r, 100); r.maxHearts++; heal(r, 1); return { text: 'Morale soars. There is now a tea break.' }; } },
      { label: 'HIRE THE REP', hint: 'Rattles joins you', act: (r, g) => ({ text: `"I can change things from the inside." ${giveMonster(r, g, 'bones')}.` }) },
      { label: 'REFUSE', hint: 'Lose a random monster, gain 260 coins', can: spare, act: (r, g) => { const name = lose(r, g); r.gold += 260; return { text: `${name} walks out on strike. You save 260 coins in wages.` }; } },
    ] },
  { id: 'merchant', title: 'A DEAL IN AN ALLEY', art: 'mimic-idle',
    text: '"Psst. Want to trade? I have a thing. You have a thing. Nobody needs a receipt."',
    options: [
      { label: 'TRADE A RELIC', hint: 'Swap a random relic for a rare one', can: (r) => r.relics.length > 0, act: (r, g) => {
        const old = r.relics.splice(Math.floor(g() * r.relics.length), 1)[0];
        const [id] = rollRelics(g, r, 1, { rarity: 'rare' });
        if (id) gainRelic(r, id); else r.gold += 400;
        return { text: `Gone: ${relicName(old)}. Received: ${id ? relicName(id) : '400 coins'}. The alley is suddenly empty.` };
      } },
      { label: 'TRADE A MONSTER', hint: 'Lose a random monster, gain a relic', can: spare, act: (r, g) => { const name = lose(r, g); return { text: `${name} waves goodbye. You get ${giveRelic(r, g, 'uncommon')}.` }; } },
      { label: 'KEEP WALKING', hint: 'Wise', act: () => ({ text: '"Your loss," says the alley.' }) },
    ] },
  { id: 'statue', title: 'YOUR STATUE', art: 'lord-idle',
    text: 'Somebody has given the old statue of you a new nose. The new nose is insulting.',
    options: [
      { label: 'SMASH THE NOSE', hint: 'Elite battle, elite reward', act: () => ({ text: 'The alarm is a man with a bell. The bell is very loud.', fight: true }) },
      { label: 'CARVE IT BACK', hint: 'Lose 1 heart, train 2 monsters', can: (r) => healthy(1)(r) && trainable(r), act: (r, g) => { hurt(r, 1); return { text: `It takes all night. Your monsters are inspired: ${train(r, g)}, then ${train(r, g)}.` }; } },
      { label: 'CHARGE TOURISTS', hint: 'Gain 110 coins', act: (r) => { r.gold += 110; return { text: '"See the nose! One coin!" You make 110 coins.' }; } },
    ] },
  { id: 'fortune', title: 'MADAME SMALLPRINT', art: 'gulp-idle',
    text: 'A fortune teller studies your palm. "I see... clauses."',
    options: [
      { label: 'HEAR THE GOOD NEWS', hint: 'Lose 60 coins, heal 2 hearts', ...gold(60), act: (r) => { pay(r, 60); heal(r, 2); return { text: '"You will feel better shortly." You do!' }; } },
      { label: 'HEAR THE BAD NEWS', hint: 'Lose 2 hearts, gain a rare relic', can: healthy(2), act: (r, g) => { hurt(r, 2); return { text: `"You are about to be bitten." Ow. Under the table: ${giveRelic(r, g, 'rare')}.` }; } },
      { label: 'READ HER PALM INSTEAD', hint: 'Gain 50 coins', act: (r) => { r.gold += 50; return { text: 'It is holding 50 coins. How convenient.' }; } },
    ] },
  { id: 'camp', title: 'A FRIENDLY CAMPFIRE', art: 'cinder-idle',
    text: 'A small flame sits in a fire pit, looking lonely. "Everyone leaves when it gets light."',
    options: [
      { label: 'INVITE IT ALONG', hint: 'Cinder joins you', act: (r, g) => ({ text: `It glows with joy and sets your cape on fire. ${giveMonster(r, g, 'cinder')}.` }) },
      { label: 'TELL IT A STORY', hint: 'Heal 1 heart, gain 40 coins', act: (r) => { heal(r, 1); r.gold += 40; return { text: 'It cries a little. Somehow the tears are worth 40 coins.' }; } },
    ] },
  { id: 'snowman', title: 'A SUSPICIOUS SNOWMAN', art: 'frost-idle', regions: [1, 2, 3],
    text: 'The snowman is breathing. It is also wearing your scarf.',
    options: [
      { label: 'ASK FOR THE SCARF', hint: 'Brr joins you', act: (r, g) => ({ text: `"Brr," it says. That is its name. ${giveMonster(r, g, 'frost')}.` }) },
      { label: 'TAKE THE CARROT', hint: 'Heal 1 heart', act: (r) => { heal(r, 1); return { text: 'Crunchy. The snowman is deeply offended.' }; } },
      { label: 'SEARCH THE SNOW', hint: '60% for 200 coins, 40% to lose a heart', can: healthy(1), act: (r, g) => { if (g() < 0.6) { r.gold += 200; return { text: 'A frozen purse: 200 coins!' }; } hurt(r, 1); return { text: 'A frozen bear trap.' }; } },
    ] },
  { id: 'lawyer', title: 'A LAWYER IN A SWAMP', art: 'slime-idle',
    text: 'Waist-deep in mud, a lawyer raises a finger. "Technically, this is YOUR swamp."',
    options: [
      { label: 'SUE THE HEROES', hint: 'Lose 140 coins. 55% to win 420', ...gold(140), act: (r, g) => { pay(r, 140); if (g() < 0.55) { r.gold += 420; return { text: 'The judge is a former henchman. You win 420 coins!' }; } return { text: 'Case dismissed. The judge was a sheep. Literally.' }; } },
      { label: 'SETTLE OUT OF COURT', hint: 'Gain 100 coins', act: (r) => { r.gold += 100; return { text: 'The swamp is now a cart park. You get 100 coins.' }; } },
      { label: 'PULL THE LAWYER OUT', hint: 'Gain a common relic', act: (r, g) => ({ text: `"I shall bill you." He leaves a briefcase behind: ${giveRelic(r, g, 'common')}.` }) },
    ] },
  { id: 'twins', title: 'THE CLONING BOOTH', art: 'eng-cannon-base',
    text: 'A striped booth hums. "Two for one! Mostly safe!" reads the sign. "Mostly" is underlined.',
    options: [
      { label: 'PUSH SOMEONE IN', hint: 'Lose 160 coins, a random monster gains a level or a twin', ...gold(160), act: (r, g) => {
        pay(r, 160);
        const u = pick(g, r.roster);
        if (u.level === 3) { r.gold += 200; return { text: 'The machine takes one look at them and refunds you, with interest.' }; }
        addUnit(r, { ...u });
        return { text: `Two of ${proper(MONSTERS[u.kind].name)} step out, hug, and become one bigger one.` };
      } },
      { label: 'CLIMB IN YOURSELF', hint: '50% +1 max heart, 50% lose a heart', can: healthy(1), act: (r, g) => { if (g() < 0.5) { r.maxHearts++; heal(r, 1); return { text: 'You feel twice as much like yourself.' }; } hurt(r, 1); return { text: 'Your clone kicks you in the shin and leaves to start a bakery.' }; } },
      { label: 'UNPLUG IT', hint: 'Gain 70 coins of copper wire', act: (r) => { r.gold += 70; return { text: 'The humming stops. So does the humming in your teeth.' }; } },
    ] },
  { id: 'storm', title: 'STORM OVER THE HILL', art: 'zapp-idle',
    text: 'Lightning circles a lonely tree. Something up there is giggling.',
    options: [
      { label: 'HOLD UP YOUR CROWN', hint: 'Lose 1 heart, all level 1 monsters have a 40% chance to train', can: (r) => healthy(1)(r) && r.roster.some((u) => u.level === 1), act: (r, g) => {
        hurt(r, 1);
        const kinds = r.roster.filter((u) => u.level === 1).map((u) => u.kind);
        let n = 0;
        for (const k of kinds) {
          const i = r.roster.findIndex((u) => u.kind === k && u.level === 1);
          if (i >= 0 && g() < 0.4) { levelUp(r, i); n++; }
        }
        return { text: n ? `Zap! ${n} of your monsters crackle with new power.` : 'Zap! Everyone is fine. Your crown is not.' };
      } },
      { label: 'WAIT IT OUT', hint: 'Heal 1 heart', act: (r) => { heal(r, 1); return { text: 'You all hide under Grudge and play cards.' }; } },
    ] },
  { id: 'recruit', title: 'A HERO WITH DOUBTS', art: 'squire-idle',
    text: 'A young squire sits on a rock. "Is it always this much paperwork?"',
    options: [
      { label: 'ENCOURAGE HIM TO QUIT', hint: 'Gain 90 coins', act: (r) => { r.gold += 90; return { text: 'He hands over his wages, 90 coins, and leaves to keep bees.' }; } },
      { label: 'ASK ABOUT THE CASTLE', hint: 'Lose 40 coins, gain a relic', ...gold(40), act: (r, g) => { pay(r, 40); return { text: `He draws a map to a hidden cupboard. Inside: ${giveRelic(r, g)}.` }; } },
      { label: 'GIVE HIM A SCARE', hint: 'Train a random monster', can: trainable, act: (r, g) => ({ text: `Good practice. ${train(r, g)}. The squire is still running.` }) },
    ] },
  { id: 'taxman', title: 'BACK TAXES', art: 'icon-codex', regions: [1, 2, 3],
    text: 'A pigeon delivers a bill for a hundred years of unpaid taxes. The pigeon expects a tip.',
    options: [
      { label: 'PAY SOME OF IT', hint: 'Lose a third of your coins, +1 max heart', can: (r) => r.gold >= 90, act: (r) => { pay(r, Math.floor(r.gold / 3)); r.maxHearts++; heal(r, 1); return { text: 'A clear conscience. It feels unusual.' }; } },
      { label: 'EAT THE BILL', hint: '50% nothing, 50% lose a heart', act: (r, g) => { if (g() < 0.5) return { text: 'What bill?' }; hurt(r, 1); return { text: 'Paper cut. On the inside.' }; } },
      { label: 'HIRE THE PIGEON', hint: 'Flaps joins you, lose 50 coins', ...gold(50), act: (r, g) => { pay(r, 50); return { text: `It was a bat in a pigeon costume. ${giveMonster(r, g, 'bat')}.` }; } },
    ] },
];
export const EVENT_BY_ID: Record<string, GameEvent> = Object.fromEntries(EVENTS.map((e) => [e.id, e]));

/** The event at the current node. Events don't repeat until all have been seen. */
export function openEvent(r: RunState): GameEvent {
  if (r.event && EVENT_BY_ID[r.event]) return EVENT_BY_ID[r.event];
  const rng = rngFor(r, 'event');
  const fits = EVENTS.filter((e) => !e.regions || e.regions.includes(r.region));
  let pool = fits.filter((e) => !r.seenEvents.includes(e.id));
  if (!pool.length) { r.seenEvents = []; pool = fits; }
  const e = pick(rng, pool);
  r.event = e.id;
  r.seenEvents.push(e.id);
  return e;
}
export function chooseOption(r: RunState, index: number): Outcome | null {
  const o = r.event ? EVENT_BY_ID[r.event]?.options[index] : undefined;
  if (!o || (o.can && !o.can(r))) return null;
  const out = o.act(r, rngFor(r, `event-${index}`));
  r.event = null;
  if (out.fight) r.map[r.path[r.path.length - 1]].kind = 'elite';
  autosave();
  return out;
}
