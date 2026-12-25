import { MONSTERS, type MonsterKind } from '../sim/defs';
import { RELIC_BY_ID } from '../sim/relics';
import {
  addUnit, autosave, dropUnit, gainRelic, heal, levelUp, pay, pick, rngFor, rollRelics, rollUnits, ROSTER_MIN,
  type Rng, type RunState,
} from './state';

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
  if (!id) { r.gold += 200; return '200 GOLD'; }
  gainRelic(r, id);
  return relicName(id);
}
function giveMonster(r: RunState, rng: Rng, kind?: MonsterKind, level: 1 | 2 = 1): string {
  const u = kind ? { kind, level } : { ...rollUnits(rng, r, 1)[0], level };
  const name = MONSTERS[u.kind].name;
  const got = addUnit(r, u);
  if (!got) { r.gold += 150; return `${name} FINDS NO ROOM AND PAYS 150 GOLD TO BE LEFT ALONE`; }
  return got.merged ? `${name} JOINS AND MERGES INTO SOMETHING STRONGER` : `${name} JOINS YOU`;
}
function train(r: RunState, rng: Rng): string {
  const options = r.roster.map((_, i) => i).filter((i) => r.roster[i].level < 3);
  if (!options.length) { r.gold += 120; return 'NOBODY HAS ANYTHING LEFT TO LEARN. YOU GET 120 GOLD INSTEAD'; }
  const i = pick(rng, options);
  const name = MONSTERS[r.roster[i].kind].name;
  levelUp(r, i);
  return `${name} GAINS A LEVEL`;
}
function lose(r: RunState, rng: Rng): string {
  const i = Math.floor(rng() * r.roster.length);
  const u = dropUnit(r, i);
  return u ? MONSTERS[u.kind].name : 'NOBODY';
}
/** Events may sting, but never end a run on their own. */
const hurt = (r: RunState, n: number) => heal(r, -Math.min(n, r.hearts - 1));
const healthy = (n: number) => (r: RunState) => r.hearts > n;

export const EVENTS: GameEvent[] = [
  { id: 'bridge', title: 'THE TOLL TROLL', art: 'golem-idle',
    text: 'A TROLL BLOCKS THE BRIDGE. "TOLL," HE SAYS. "I USED TO WORK FOR YOU. NOW I AM SELF-EMPLOYED."',
    options: [
      { label: 'PAY THE TOLL', hint: 'LOSE 80 GOLD, HEAL 1 HEART', ...gold(80), act: (r) => { pay(r, 80); heal(r, 1); return { text: 'HE LETS YOU PASS AND SHARES HIS SOUP. IT IS MOSTLY SHOE.' }; } },
      { label: 'OFFER HIM HIS OLD JOB', hint: 'GAIN GRUDGE, LOSE 1 HEART', can: healthy(1), act: (r, g) => { hurt(r, 1); return { text: `HE HUGS YOU. SOMETHING CRACKS. ${giveMonster(r, g, 'golem')}.` }; } },
      { label: 'SWIM', hint: 'FREE, BUT DAMP', act: (r, g) => { if (g() < 0.5) { r.gold += 90; return { text: 'YOU FIND 90 GOLD ON THE RIVERBED. PEOPLE THROW COINS AT THIS TROLL?' }; } return { text: 'YOU ARRIVE WET, COLD AND WITH YOUR PRINCIPLES INTACT.' }; } },
    ] },
  { id: 'inspector', title: 'HEALTH AND SAFETY', art: 'bailiff-idle',
    text: 'AN INSPECTOR WAVES A CLIPBOARD AT YOUR CATAPULT. "WHERE ARE THE SEATBELTS?"',
    options: [
      { label: 'BRIBE THE INSPECTOR', hint: 'LOSE 120 GOLD, GAIN A RELIC', ...gold(120), act: (r, g) => { pay(r, 120); return { text: `THE CLIPBOARD CLOSES. A "CONFISCATED ITEM" CHANGES HANDS: ${giveRelic(r, g)}.` }; } },
      { label: 'DEMONSTRATE THE CATAPULT', hint: 'ELITE BATTLE, ELITE REWARD', act: () => ({ text: 'THE INSPECTOR LANDS ON A NEARBY FORTRESS. ITS OWNERS ARE FURIOUS.', fight: true }) },
      { label: 'FILL IN THE FORMS', hint: 'NOTHING HAPPENS. SLOWLY.', act: () => ({ text: 'FORTY PAGES LATER YOU ARE A CERTIFIED PROJECTILE OPERATOR.' }) },
    ] },
  { id: 'well', title: 'THE WISHING WELL', art: 'coin-0',
    text: 'A MOSSY WELL. A SIGN READS: "WISHES 100 GOLD. NO REFUNDS. MANAGEMENT IS A FROG."',
    options: [
      { label: 'MAKE A WISH', hint: 'LOSE 100 GOLD, ANYTHING MAY HAPPEN', ...gold(100), act: (r, g) => {
        pay(r, 100);
        const roll = g();
        if (roll < 0.3) return { text: `THE WATER GLOWS. YOU RECEIVE ${giveRelic(r, g, 'uncommon')}.` };
        if (roll < 0.6) return { text: `A RIPPLE, A FLASH, A LESSON: ${train(r, g)}.` };
        if (roll < 0.8) { r.gold += 300; return { text: 'THE FROG WINKS. THE WELL SPITS OUT 300 GOLD.' }; }
        return { text: 'THE FROG THANKS YOU FOR YOUR DONATION.' };
      } },
      { label: 'ROB THE WELL', hint: 'GAIN 160 GOLD, LOSE 1 HEART', can: healthy(1), act: (r) => { r.gold += 160; hurt(r, 1); return { text: 'YOU ESCAPE WITH 160 GOLD AND A FROG ATTACHED TO YOUR NOSE.' }; } },
      { label: 'LEAVE IT ALONE', hint: 'FROGS HAVE FEELINGS TOO', act: () => ({ text: 'THE FROG NODS WITH QUIET RESPECT.' }) },
    ] },
  { id: 'exam', title: 'NIGHT SCHOOL', art: 'ghost-idle',
    text: 'A CANDLELIT CLASSROOM IN A BARN. TONIGHT: "APPLIED MENACE, PART ONE."',
    options: [
      { label: 'ENROL A MONSTER', hint: 'LOSE 110 GOLD, TRAIN A RANDOM MONSTER', can: (r) => r.gold >= 110 && trainable(r), act: (r, g) => { pay(r, 110); return { text: `${train(r, g)} AND A SMALL CERTIFICATE.` }; } },
      { label: 'COPY FROM THE NEXT DESK', hint: '50% TO TRAIN, 50% TO LOSE A HEART', can: (r) => healthy(1)(r) && trainable(r), act: (r, g) => { if (g() < 0.5) return { text: `FULL MARKS. ${train(r, g)}.` }; hurt(r, 1); return { text: 'CAUGHT. THE TEACHER THROWS CHALK WITH TERRIBLE ACCURACY.' }; } },
      { label: 'SLEEP AT THE BACK', hint: 'HEAL 1 HEART', act: (r) => { heal(r, 1); return { text: 'BEST LECTURE YOU HAVE EVER ATTENDED.' }; } },
    ] },
  { id: 'yardsale', title: 'YOUR OWN YARD SALE', art: 'sign',
    text: 'THE HEROES ARE SELLING YOUR FURNITURE ON THE LAWN. THAT IS YOUR FAVOURITE LAMP.',
    options: [
      { label: 'BUY BACK A BOX OF YOUR THINGS', hint: 'LOSE 150 GOLD, GAIN AN UNCOMMON RELIC', ...gold(150), act: (r, g) => { pay(r, 150); return { text: `UNDER THE BATHROBES YOU FIND ${giveRelic(r, g, 'uncommon')}.` }; } },
      { label: 'STEAL THE CASH BOX', hint: 'GAIN 220 GOLD, LOSE 1 HEART', can: healthy(1), act: (r) => { r.gold += 220; hurt(r, 1); return { text: 'YOU RUN. A TOASTER HITS YOU BETWEEN THE HORNS. WORTH IT.' }; } },
      { label: 'HAGGLE OVER THE LAMP', hint: 'GAIN 40 GOLD SOMEHOW', act: (r) => { r.gold += 40; return { text: 'AFTER AN HOUR THEY PAY YOU 40 GOLD TO GO AWAY.' }; } },
    ] },
  { id: 'egg', title: 'AN ABANDONED EGG', art: 'mole-idle',
    text: 'A WARM, SPOTTED EGG SITS IN THE ROAD. IT IS HUMMING.',
    options: [
      { label: 'HATCH IT', hint: 'A RANDOM MONSTER JOINS YOU', act: (r, g) => ({ text: `CRACK! ${giveMonster(r, g)}.` }) },
      { label: 'MAKE AN OMELETTE', hint: 'HEAL 2 HEARTS', act: (r) => { heal(r, 2); return { text: 'DELICIOUS. YOUR MONSTERS WILL NOT LOOK AT YOU.' }; } },
      { label: 'SELL IT', hint: 'GAIN 130 GOLD', act: (r) => { r.gold += 130; return { text: 'A PASSING CHEF PAYS 130 GOLD AND ASKS NO QUESTIONS.' }; } },
    ] },
  { id: 'union', title: 'THE UNION REP', art: 'bones-idle',
    text: '"YOUR MONSTERS ARE THROWN AT WALLS," SAYS RATTLES FROM THE UNION. "WE HAVE NOTES."',
    options: [
      { label: 'SIGN THE AGREEMENT', hint: 'LOSE 100 GOLD, +1 MAX HEART', ...gold(100), act: (r) => { pay(r, 100); r.maxHearts++; heal(r, 1); return { text: 'MORALE SOARS. THERE IS NOW A TEA BREAK.' }; } },
      { label: 'HIRE THE REP', hint: 'RATTLES JOINS YOU', act: (r, g) => ({ text: `"I CAN CHANGE THINGS FROM THE INSIDE." ${giveMonster(r, g, 'bones')}.` }) },
      { label: 'REFUSE', hint: 'LOSE A RANDOM MONSTER, GAIN 260 GOLD', can: spare, act: (r, g) => { const name = lose(r, g); r.gold += 260; return { text: `${name} WALKS OUT ON STRIKE. YOU SAVE 260 GOLD IN WAGES.` }; } },
    ] },
  { id: 'merchant', title: 'A DEAL IN AN ALLEY', art: 'mimic-idle',
    text: '"PSST. WANT TO TRADE? I HAVE A THING. YOU HAVE A THING. NOBODY NEEDS A RECEIPT."',
    options: [
      { label: 'TRADE A RELIC', hint: 'SWAP A RANDOM RELIC FOR A RARE ONE', can: (r) => r.relics.length > 0, act: (r, g) => {
        const old = r.relics.splice(Math.floor(g() * r.relics.length), 1)[0];
        const [id] = rollRelics(g, r, 1, { rarity: 'rare' });
        if (id) gainRelic(r, id); else r.gold += 400;
        return { text: `GONE: ${relicName(old)}. RECEIVED: ${id ? relicName(id) : '400 GOLD'}. THE ALLEY IS SUDDENLY EMPTY.` };
      } },
      { label: 'TRADE A MONSTER', hint: 'LOSE A RANDOM MONSTER, GAIN A RELIC', can: spare, act: (r, g) => { const name = lose(r, g); return { text: `${name} WAVES GOODBYE. YOU GET ${giveRelic(r, g, 'uncommon')}.` }; } },
      { label: 'KEEP WALKING', hint: 'WISE', act: () => ({ text: '"YOUR LOSS," SAYS THE ALLEY.' }) },
    ] },
  { id: 'statue', title: 'YOUR STATUE', art: 'lord-idle',
    text: 'THE HEROES REPLACED YOUR FACE ON THE TOWN STATUE. THE NEW NOSE IS INSULTING.',
    options: [
      { label: 'SMASH THE NOSE', hint: 'ELITE BATTLE, ELITE REWARD', act: () => ({ text: 'THE ALARM IS A MAN WITH A BELL. THE BELL IS VERY LOUD.', fight: true }) },
      { label: 'CARVE IT BACK', hint: 'LOSE 1 HEART, TRAIN 2 MONSTERS', can: (r) => healthy(1)(r) && trainable(r), act: (r, g) => { hurt(r, 1); return { text: `IT TAKES ALL NIGHT. YOUR MONSTERS ARE INSPIRED: ${train(r, g)}, THEN ${train(r, g)}.` }; } },
      { label: 'CHARGE TOURISTS', hint: 'GAIN 110 GOLD', act: (r) => { r.gold += 110; return { text: '"SEE THE NOSE! ONE COIN!" YOU MAKE 110 GOLD.' }; } },
    ] },
  { id: 'fortune', title: 'MADAME SMALLPRINT', art: 'gulp-idle',
    text: 'A FORTUNE TELLER STUDIES YOUR PALM. "I SEE... CLAUSES."',
    options: [
      { label: 'HEAR THE GOOD NEWS', hint: 'LOSE 60 GOLD, HEAL 2 HEARTS', ...gold(60), act: (r) => { pay(r, 60); heal(r, 2); return { text: '"YOU WILL FEEL BETTER SHORTLY." YOU DO!' }; } },
      { label: 'HEAR THE BAD NEWS', hint: 'LOSE 2 HEARTS, GAIN A RARE RELIC', can: healthy(2), act: (r, g) => { hurt(r, 2); return { text: `"YOU ARE ABOUT TO BE BITTEN." OW. UNDER THE TABLE: ${giveRelic(r, g, 'rare')}.` }; } },
      { label: 'READ HER PALM INSTEAD', hint: 'GAIN 50 GOLD', act: (r) => { r.gold += 50; return { text: 'IT IS HOLDING 50 GOLD. HOW CONVENIENT.' }; } },
    ] },
  { id: 'camp', title: 'A FRIENDLY CAMPFIRE', art: 'cinder-idle',
    text: 'A SMALL FLAME SITS IN A FIRE PIT, LOOKING LONELY. "EVERYONE LEAVES WHEN IT GETS LIGHT."',
    options: [
      { label: 'INVITE IT ALONG', hint: 'CINDER JOINS YOU', act: (r, g) => ({ text: `IT GLOWS WITH JOY AND SETS YOUR CAPE ON FIRE. ${giveMonster(r, g, 'cinder')}.` }) },
      { label: 'TELL IT A STORY', hint: 'HEAL 1 HEART, GAIN 40 GOLD', act: (r) => { heal(r, 1); r.gold += 40; return { text: 'IT CRIES A LITTLE. SOMEHOW THE TEARS ARE WORTH 40 GOLD.' }; } },
    ] },
  { id: 'snowman', title: 'A SUSPICIOUS SNOWMAN', art: 'frost-idle', regions: [1, 2, 3],
    text: 'THE SNOWMAN IS BREATHING. IT IS ALSO WEARING YOUR SCARF.',
    options: [
      { label: 'ASK FOR THE SCARF', hint: 'BRR JOINS YOU', act: (r, g) => ({ text: `"BRR," IT SAYS. THAT IS ITS NAME. ${giveMonster(r, g, 'frost')}.` }) },
      { label: 'TAKE THE CARROT', hint: 'HEAL 1 HEART', act: (r) => { heal(r, 1); return { text: 'CRUNCHY. THE SNOWMAN IS DEEPLY OFFENDED.' }; } },
      { label: 'SEARCH THE SNOW', hint: '60% FOR 200 GOLD, 40% TO LOSE A HEART', can: healthy(1), act: (r, g) => { if (g() < 0.6) { r.gold += 200; return { text: 'A FROZEN PURSE: 200 GOLD!' }; } hurt(r, 1); return { text: 'A FROZEN BEAR TRAP.' }; } },
    ] },
  { id: 'lawyer', title: 'A LAWYER IN A SWAMP', art: 'slime-idle',
    text: 'WAIST-DEEP IN MUD, A LAWYER RAISES A FINGER. "TECHNICALLY, YOU STILL OWN THE MOAT."',
    options: [
      { label: 'SUE THE HEROES', hint: 'LOSE 140 GOLD. 55% TO WIN 420', ...gold(140), act: (r, g) => { pay(r, 140); if (g() < 0.55) { r.gold += 420; return { text: 'THE JUDGE IS A FORMER HENCHMAN. YOU WIN 420 GOLD!' }; } return { text: 'CASE DISMISSED. THE JUDGE WAS A SHEEP. LITERALLY.' }; } },
      { label: 'SETTLE OUT OF COURT', hint: 'GAIN 100 GOLD', act: (r) => { r.gold += 100; return { text: 'THE MOAT IS NOW A CAR PARK. YOU GET 100 GOLD.' }; } },
      { label: 'PULL THE LAWYER OUT', hint: 'GAIN A COMMON RELIC', act: (r, g) => ({ text: `"I SHALL BILL YOU." HE LEAVES A BRIEFCASE BEHIND: ${giveRelic(r, g, 'common')}.` }) },
    ] },
  { id: 'twins', title: 'THE CLONING BOOTH', art: 'eng-cannon-base',
    text: 'A STRIPED BOOTH HUMS. "TWO FOR ONE! MOSTLY SAFE!" READS THE SIGN. "MOSTLY" IS UNDERLINED.',
    options: [
      { label: 'PUSH SOMEONE IN', hint: 'LOSE 160 GOLD, A RANDOM MONSTER GAINS A LEVEL OR A TWIN', ...gold(160), act: (r, g) => {
        pay(r, 160);
        const u = pick(g, r.roster);
        if (u.level === 3) { r.gold += 200; return { text: 'THE MACHINE TAKES ONE LOOK AT THEM AND REFUNDS YOU, WITH INTEREST.' }; }
        addUnit(r, { ...u });
        return { text: `TWO OF ${MONSTERS[u.kind].name} STEP OUT, HUG, AND BECOME ONE BIGGER ONE.` };
      } },
      { label: 'CLIMB IN YOURSELF', hint: '50% +1 MAX HEART, 50% LOSE A HEART', can: healthy(1), act: (r, g) => { if (g() < 0.5) { r.maxHearts++; heal(r, 1); return { text: 'YOU FEEL TWICE AS MUCH LIKE YOURSELF.' }; } hurt(r, 1); return { text: 'YOUR CLONE KICKS YOU IN THE SHIN AND LEAVES TO START A BAKERY.' }; } },
      { label: 'UNPLUG IT', hint: 'GAIN 70 GOLD OF COPPER WIRE', act: (r) => { r.gold += 70; return { text: 'THE HUMMING STOPS. SO DOES THE HUMMING IN YOUR TEETH.' }; } },
    ] },
  { id: 'storm', title: 'STORM OVER THE HILL', art: 'zapp-idle',
    text: 'LIGHTNING CIRCLES A LONELY TREE. SOMETHING UP THERE IS GIGGLING.',
    options: [
      { label: 'HOLD UP YOUR CROWN', hint: 'LOSE 1 HEART, ALL LEVEL 1 MONSTERS HAVE A 40% CHANCE TO TRAIN', can: (r) => healthy(1)(r) && r.roster.some((u) => u.level === 1), act: (r, g) => {
        hurt(r, 1);
        const kinds = r.roster.filter((u) => u.level === 1).map((u) => u.kind);
        let n = 0;
        for (const k of kinds) {
          const i = r.roster.findIndex((u) => u.kind === k && u.level === 1);
          if (i >= 0 && g() < 0.4) { levelUp(r, i); n++; }
        }
        return { text: n ? `ZAP! ${n} OF YOUR MONSTERS CRACKLE WITH NEW POWER.` : 'ZAP! EVERYONE IS FINE. YOUR CROWN IS NOT.' };
      } },
      { label: 'WAIT IT OUT', hint: 'HEAL 1 HEART', act: (r) => { heal(r, 1); return { text: 'YOU ALL HIDE UNDER THE CATAPULT AND PLAY CARDS.' }; } },
    ] },
  { id: 'recruit', title: 'A HERO WITH DOUBTS', art: 'squire-idle',
    text: 'A YOUNG SQUIRE SITS ON A ROCK. "IS IT ALWAYS THIS MUCH PAPERWORK?"',
    options: [
      { label: 'ENCOURAGE HIM TO QUIT', hint: 'GAIN 90 GOLD', act: (r) => { r.gold += 90; return { text: 'HE HANDS OVER HIS WAGES, 90 GOLD, AND LEAVES TO KEEP BEES.' }; } },
      { label: 'ASK ABOUT THE CASTLE', hint: 'LOSE 40 GOLD, GAIN A RELIC', ...gold(40), act: (r, g) => { pay(r, 40); return { text: `HE DRAWS A MAP TO A HIDDEN CUPBOARD. INSIDE: ${giveRelic(r, g)}.` }; } },
      { label: 'GIVE HIM A SCARE', hint: 'TRAIN A RANDOM MONSTER', can: trainable, act: (r, g) => ({ text: `GOOD PRACTICE. ${train(r, g)}. THE SQUIRE IS STILL RUNNING.` }) },
    ] },
  { id: 'taxman', title: 'BACK TAXES', art: 'icon-codex', regions: [1, 2, 3],
    text: 'A PIGEON DELIVERS A BILL FOR 900 YEARS OF UNPAID TAXES. THE PIGEON EXPECTS A TIP.',
    options: [
      { label: 'PAY SOME OF IT', hint: 'LOSE A THIRD OF YOUR GOLD, +1 MAX HEART', can: (r) => r.gold >= 90, act: (r) => { pay(r, Math.floor(r.gold / 3)); r.maxHearts++; heal(r, 1); return { text: 'A CLEAR CONSCIENCE. IT FEELS UNUSUAL.' }; } },
      { label: 'EAT THE BILL', hint: '50% NOTHING, 50% LOSE A HEART', act: (r, g) => { if (g() < 0.5) return { text: 'WHAT BILL?' }; hurt(r, 1); return { text: 'PAPER CUT. ON THE INSIDE.' }; } },
      { label: 'HIRE THE PIGEON', hint: 'FLAPS JOINS YOU, LOSE 50 GOLD', ...gold(50), act: (r, g) => { pay(r, 50); return { text: `IT WAS A BAT IN A PIGEON COSTUME. ${giveMonster(r, g, 'bat')}.` }; } },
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
