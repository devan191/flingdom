/**
 * The story, as plain data. A lord who hid his heart, the friend who planned his eviction, and the people who carried it out
 * thinking it was about the rent. The hidden heart is an old folk motif (see CREDITS.md); everybody in it is ours.
 */
export type Speaker = 'gloam' | 'grudge' | 'fizz' | 'murmur' | 'gloop' | 'flaps' | 'bailiff' | 'reginald' | 'appraiser' | 'escrow' | 'aldous' | 'wren' | 'young' | 'none';
export type Keepsake = 'chest' | 'hare' | 'duck' | 'egg' | 'needle' | 'letter' | 'cup';
export interface Line { who: Speaker; say: string; pose?: string; item?: Keepsake; /** A feeling comes home. */ feeling?: string }
export interface StoryScene { region: number; fire?: boolean; lines: Line[] }

/** name on the plate, texture, and the pose used while speaking. */
export const CAST: Record<Speaker, { name: string; key: string; rest: string; talk: string; pitch: number }> = {
  gloam: { name: 'LORD GLOAM', key: 'lord', rest: 'idle', talk: 'talk', pitch: 160 },
  grudge: { name: 'GRUDGE, THE STEWARD', key: 'golem', rest: 'idle', talk: 'blink', pitch: 105 },
  fizz: { name: 'FIZZ', key: 'imp', rest: 'idle', talk: 'fly', pitch: 700 },
  murmur: { name: 'MURMUR', key: 'ghost', rest: 'idle', talk: 'blink', pitch: 470 },
  gloop: { name: 'GLOOP', key: 'slime', rest: 'idle', talk: 'fly', pitch: 230 },
  flaps: { name: 'FLAPS', key: 'bat', rest: 'idle', talk: 'fly', pitch: 620 },
  bailiff: { name: 'THE BAILIFF', key: 'bailiff', rest: 'idle', talk: 'talk', pitch: 240 },
  reginald: { name: 'SIR REGINALD', key: 'reginald', rest: 'idle', talk: 'talk', pitch: 130 },
  appraiser: { name: 'THE APPRAISER', key: 'archmage', rest: 'idle', talk: 'talk', pitch: 170 },
  escrow: { name: 'CAPTAIN ESCROW', key: 'captain', rest: 'idle', talk: 'talk', pitch: 120 },
  aldous: { name: 'KING ALDOUS', key: 'king', rest: 'idle', talk: 'talk', pitch: 150 },
  wren: { name: 'WREN ASHBY', key: 'wren-old', rest: '', talk: 'talk', pitch: 380 },
  young: { name: 'A HERO IN THE RAIN', key: 'wren-young', rest: '', talk: 'talk', pitch: 420 },
  none: { name: '', key: '', rest: '', talk: '', pitch: 0 },
};
const L = (who: Speaker, say: string, more: Partial<Line> = {}): Line => ({ who, say, ...more });

export const SCENES = {
  prologue: { region: 3, lines: [
    L('none', 'LAST TUESDAY. YOUR CASTLE. YOUR BATH.'),
    L('bailiff', 'LORD GLOAM? I HAVE HERE A NOTICE OF EVICTION. AND A TOWEL.'),
    L('gloam', 'ON WHAT GROUNDS?'),
    L('bailiff', 'CLAUSE ONE: UNPAID RENT. CLAUSE NINE: "IF HE IS STILL SITTING THERE..." HM. THAT IS NOT STANDARD WORDING.'),
    L('none', 'THE DOOR CLOSED. YOU HAD NEVER HEARD IT FROM THIS SIDE.'),
    L('grudge', 'WE STILL HAVE THE CATAPULT, MY LORD.'),
    L('gloam', 'AND WHAT WOULD WE PUT IN IT?'),
    L('fizz', 'ME! ME! ME! OH, PLEASE, ME!'),
    L('gloam', 'I WANT MY CHAIR BACK. FLING THEM ALL.', { pose: 'point' }),
  ] },

  // --- arriving ----------------------------------------------------------------
  'region-0': { region: 0, lines: [
    L('flaps', 'THE TOLL MARCHES, MY LORD! FARMS, TOLLBOOTHS, AND A FORTRESS THAT WALKS!'),
    L('gloam', 'FORTRESSES DO NOT WALK.'),
    L('flaps', 'SIR REGINALD\'S DOES. HE KEEPS HIS SANDWICHES IN YOUR OLD IRON CHEST.'),
    L('gloam', 'WHAT OLD IRON CHEST?'),
    L('grudge', '...NEVER MIND, MY LORD. MIND THE STEP.'),
  ] },
  'region-1': { region: 1, lines: [
    L('flaps', 'THE FROZEN AUDIT! THEY COUNT EVERYTHING HERE. THEY COUNTED ME TWICE.'),
    L('gloam', 'I AM STILL ANGRY. IS THAT NORMAL? IT HAS BEEN DAYS.'),
    L('grudge', 'IT WEARS OFF, MY LORD. MOST PEOPLE TAKE TURNS WITH IT.'),
    L('flaps', 'THE APPRAISER HAS A HARE IN A GLASS CASE. IT WAS INSIDE THE CHEST. IT TICKS.'),
    L('gloam', 'HARES DO NOT TICK.'),
    L('grudge', 'NO, MY LORD. THEY DO NOT.'),
  ] },
  'region-2': { region: 2, lines: [
    L('flaps', 'THE GILDED COAST! SEA AIR! GUNPOWDER! A SHIP, UP THERE, WHERE SHIPS ARE NOT!'),
    L('gloam', 'FIZZ, HOLD ON TO SOMETHING. ALL OF YOU, HOLD ON TO SOMETHING.', { pose: 'sulk' }),
    L('fizz', 'YOU NEVER USED TO SAY THAT!'),
    L('gloam', 'I NEVER USED TO THINK ABOUT THE LANDING.'),
    L('flaps', 'THEIR CAPTAIN HAS A PARROT, MY LORD. IT IS NOT A PARROT.'),
  ] },
  'region-3': { region: 3, lines: [
    L('none', 'YOUR OWN CASTLE. THEY HAVE CHANGED THE CURTAINS.'),
    L('gloam', 'I USED TO LAUGH IN THERE. I REMEMBER IT NOW. WHO WAS I LAUGHING WITH?'),
    L('murmur', 'HMM HM HMMM, HM HM...'),
    L('grudge', 'THERE IS A KING IN YOUR CHAIR, MY LORD. HE HAS FOUND AN EGG. HE IS BOILING WATER.'),
    L('gloam', 'THEN WHY ARE WE STANDING HERE?', { pose: 'point' }),
  ] },

  // --- landlords ---------------------------------------------------------------
  'before-0': { region: 0, lines: [
    L('reginald', 'HALT! YOU ARE TRESPASSING ON A FORTRESS! WELL. IT IS ABOUT TO TRESPASS ON YOU!'),
    L('gloam', 'THAT CHEST. WHERE DID YOU GET IT?'),
    L('reginald', 'MY LUNCHBOX? CAME WITH THE CASTLE! KEEPS A HAM SANDWICH COLD FOR A CENTURY!', { item: 'chest' }),
    L('gloam', 'I THINK I WANT IT BACK. I DO NOT KNOW WHY.'),
    L('reginald', 'THEN COME AND GET IT, SIR! DRIVER! OH. THAT IS ME.'),
  ] },
  'after-0': { region: 0, lines: [
    L('reginald', 'KEEP THE BOX! I NEVER LIKED HOW IT THUMPED!', { item: 'chest', pose: 'panic' }),
    L('none', 'THE LID CREAKS OPEN. SOMETHING BOLTS OUT, ALL EARS AND ELBOWS, AND IS GONE OVER THE HILL.', { item: 'hare' }),
    L('gloam', 'I...', { feeling: 'ANGER' }),
    L('gloam', 'THEY THREW ME OUT! OF MY OWN BATH! I AM FURIOUS!', { pose: 'cast' }),
    L('grudge', 'YES, MY LORD.'),
    L('gloam', 'I HAVE NOT BEEN FURIOUS IN A HUNDRED YEARS, GRUDGE.'),
    L('grudge', 'IT SUITS YOU, MY LORD.'),
  ] },
  'before-1': { region: 1, lines: [
    L('appraiser', 'ONE DEMON LORD. SCUFFED. HOLLOW, BY THE SOUND OF IT. I SHALL SAY FOUR GOLD.'),
    L('gloam', 'GIVE ME THE HARE.', { item: 'hare' }),
    L('appraiser', 'LOT FORTY? RAN IN FROM THE MARCHES. IT IS TERRIFIED, POOR THING, AND IT TICKS. PRICELESS.'),
    L('gloam', 'THEN IT IS NOT YOURS TO PRICE.'),
    L('appraiser', 'HOW TOUCHING. LET US SEE WHAT YOU ARE WORTH WHEN I TURN OFF THE GROUND.'),
  ] },
  'after-1': { region: 1, lines: [
    L('none', 'THE GLASS CASE FALLS OPEN. THE HARE SITS UP, LOOKS AT YOU, AND COMES APART LIKE A CONJURING TRICK.', { item: 'hare' }),
    L('none', 'A DUCK FLIES OUT. IT SEEMS IN A HURRY.', { item: 'duck' }),
    L('gloam', 'OH. OH NO.', { feeling: 'FEAR', pose: 'sulk' }),
    L('gloam', 'GRUDGE. WHEN WE THROW THEM. DO THEY... ARE THEY ALL RIGHT?'),
    L('fizz', 'AGAIN! AGAIN! AGAIN!'),
    L('grudge', 'THEY APPEAR TO BE ALL RIGHT, MY LORD.'),
    L('gloam', 'I WAS FRIGHTENED ONCE BEFORE. SOMEBODY WAS ILL. WHO WAS ILL, GRUDGE?'),
    L('grudge', 'THE DUCK WENT SOUTH, MY LORD.'),
  ] },
  'before-2': { region: 2, lines: [
    L('escrow', 'AHOY! YE BE BEHIND ON YER PAYMENTS, AND I BE ABOVE YER HEAD!'),
    L('gloam', 'WHAT IS THAT ON YOUR SHOULDER?', { item: 'duck' }),
    L('escrow', 'THAT BE A PARROT.'),
    L('gloam', 'IT IS A DUCK.'),
    L('escrow', 'SHE IS SHY ABOUT IT. FLEW IN LAST WEEK, GLOWING LIKE A LAMP. BEST MORALE WE EVER HAD.'),
    L('gloam', 'IT JUST SAID QUACK.'),
    L('escrow', 'SHE BE BILINGUAL! GUNNERS!'),
  ] },
  'after-2': { region: 2, lines: [
    L('escrow', 'GO ON THEN, POLLY. BE FREE. BE A DUCK, IF YE MUST.', { item: 'duck', pose: 'panic' }),
    L('none', 'THE DUCK LAYS ONE WARM, GLOWING EGG, LOOKS ENORMOUSLY PLEASED WITH ITSELF, AND LEAVES.', { item: 'egg' }),
    L('gloam', 'HA! IT IS A... HA HA! SHE THOUGHT... HA HA HA!', { feeling: 'JOY', pose: 'cheer' }),
    L('fizz', 'IS HE BROKEN?'),
    L('grudge', 'NO. THAT IS WHAT IT SOUNDS LIKE.'),
    L('gloam', 'THERE WAS SOMEBODY WHO LAUGHED LIKE A DOOR FALLING OFF. I USED TO FALL OFF THE CHAIR. WHERE IS THE EGG?'),
    L('flaps', 'A KING\'S MESSENGER TOOK IT, MY LORD! FOR HIS BREAKFAST!'),
    L('gloam', 'FOR HIS WHAT?', { pose: 'cast' }),
  ] },
  'before-3': { region: 3, lines: [
    L('aldous', 'OH. HELLO. YOU ARE HIM. YOU ARE MUCH SMALLER THAN SHE SAID.'),
    L('gloam', 'THAT IS MY CHAIR.'),
    L('aldous', 'IT IS A VERY GOOD CHAIR. WE HAVE BEEN SITTING IN IT FOR DAYS. WE DO NOT SEEM TO WANT TO GET UP.'),
    L('gloam', 'NO. YOU DO NOT, IN THAT CHAIR. PUT DOWN THE SPOON.', { item: 'egg' }),
    L('aldous', 'WE HAVE HAD A DIFFICULT WEEK, AND WE ARE HAVING OUR EGG.'),
    L('gloam', 'PUT. DOWN. THE SPOON.', { pose: 'cast' }),
  ] },
  'after-3': { region: 3, lines: [
    L('none', 'THE EGG ROLLS ACROSS THE FLOOR AND CRACKS AGAINST YOUR FOOT. INSIDE IS A NEEDLE, WRAPPED IN A LETTER.', { item: 'needle' }),
    L('gloam', 'I KNOW THAT HANDWRITING.', { item: 'letter' }),
    L('wren', 'GLOAM, YOU RIDICULOUS CREATURE. IF YOU ARE READING THIS, SOMEBODY FINALLY GOT YOU OUT OF THAT CHAIR.', { item: 'letter' }),
    L('wren', 'GOOD. I HAD TO PUT IT IN THE WILL. CLAUSE NINE. THE LAWYERS WERE VERY CONFUSED.'),
    L('wren', 'I KNOW WHERE YOU PUT IT. I WATCHED YOU DO IT. YOU THOUGHT I WAS ASLEEP.'),
    L('gloam', 'WREN.', { feeling: 'GRIEF', pose: 'sulk' }),
    L('wren', 'YOU SAID IT HURT TOO MUCH TO KEEP. IT DOES. THAT IS HOW YOU KNOW IT IS WORKING.', { item: 'needle' }),
    L('wren', 'PUT IT BACK. THEN PUT THE KETTLE ON. SOMEBODY WILL COME. SOMEBODY ALWAYS DOES.'),
    L('none', 'IT GOES IN LIKE A SPLINTER COMING OUT.', { feeling: 'LOVE' }),
    L('aldous', 'SHE USED TO TELL US ABOUT YOU. OUR GREAT-GRANDMOTHER. WE THOUGHT SHE MADE YOU UP.'),
    L('gloam', 'YOU HAVE HER EYEBROWS.'),
    L('aldous', 'WE ARE SORRY ABOUT THE CASTLE. IT IS VERY BIG, WITH ONLY ONE PERSON IN IT.'),
    L('gloam', '...DO YOU TAKE SUGAR?', { item: 'cup' }),
  ] },

  // --- by the fire, after a defeat ---------------------------------------------
  'fire-1': { region: 0, fire: true, lines: [
    L('gloam', 'WE LOST.', { pose: 'sulk' }),
    L('grudge', 'WE ARE BETWEEN VICTORIES, MY LORD.'),
    L('fizz', 'CAN WE BE THROWN AGAIN TOMORROW?'),
    L('gloam', 'WHY DO I WANT THAT CHAIR SO MUCH, GRUDGE?'),
    L('grudge', 'YOU HAVE NOT GOT OUT OF IT IN A CENTURY, MY LORD. HABIT, PERHAPS.'),
  ] },
  'fire-2': { region: 0, fire: true, lines: [
    L('murmur', 'HMM HM HMMM, HM HM.'),
    L('gloam', 'WHAT IS IT ALWAYS HUMMING?'),
    L('grudge', 'AN OLD TEA SONG, MY LORD.'),
    L('gloam', 'I DO NOT DRINK TEA.'),
    L('grudge', 'NO, MY LORD. NOT ANY MORE.'),
  ] },
  'fire-3': { region: 1, fire: true, lines: [
    L('flaps', 'THE HEROES SAY A GIANT WITH NO HEART CAN NEVER BE BEATEN!'),
    L('gloam', 'I AM NOT A GIANT.'),
    L('flaps', 'THEY WERE VERY KIND ABOUT THAT.'),
    L('gloam', 'AND I LOSE CONSTANTLY.'),
    L('grudge', 'PERHAPS IT DEPENDS WHAT YOU COUNT, MY LORD.'),
  ] },
  'fire-4': { region: 0, fire: true, lines: [
    L('gloop', 'GLOOP.'),
    L('grudge', 'GLOOP ASKS WHY THERE ARE TWO CUPS IN THE LOCKED CUPBOARD.', { item: 'cup' }),
    L('gloam', 'ONE IS SPARE.'),
    L('gloop', 'GLOOP.'),
    L('grudge', 'GLOOP SAYS THE SPARE ONE IS WORN SMOOTH WHERE A THUMB GOES.'),
  ] },
  'fire-5': { region: 2, fire: true, lines: [
    L('grudge', 'THE FIRST HERO WHO EVER CAME TO SLAY YOU HAD A VERY LARGE SWORD, MY LORD.'),
    L('young', 'IT IS POURING OUT HERE. ARE YOU THE MONSTER? CAN I COME IN?'),
    L('gloam', 'AND I ATE HER?'),
    L('grudge', 'SHE ASKED IF THERE WAS TEA. YOU ASKED HER WHAT TEA WAS.'),
    L('gloam', 'AND THEN?'),
    L('grudge', 'AND THEN SHE STAYED FORTY YEARS, MY LORD.'),
  ] },
  'fire-6': { region: 1, fire: true, lines: [
    L('gloam', 'WHAT WAS HER NAME?'),
    L('grudge', 'YOU MADE ME PROMISE NEVER TO SAY IT.'),
    L('gloam', 'WHY WOULD I DO THAT?'),
    L('grudge', 'YOU SAID IT HURT. THE NEXT MORNING YOU SAID NOTHING HURT. THEN YOU SAT DOWN, MY LORD, AND THAT WAS THAT.'),
  ] },
  'fire-7': { region: 2, fire: true, lines: [
    L('fizz', 'WHERE WOULD YOU PUT A HEART, IF YOU DID NOT WANT IT?'),
    L('grudge', 'IN THE OLD STORIES? IN A NEEDLE, IN AN EGG, IN A DUCK, IN A HARE, IN AN IRON CHEST.'),
    L('fizz', 'THAT IS SO SILLY! WHO WOULD DO THAT?'),
    L('none', 'NOBODY LOOKS AT LORD GLOAM. IT TAKES SOME EFFORT.'),
  ] },
  'fire-8': { region: 3, fire: true, lines: [
    L('gloam', 'SUPPOSE I GET IT ALL BACK, GRUDGE. AND IT STILL HURTS.'),
    L('grudge', 'THEN WE WILL BE HERE, MY LORD. WE ARE VERY THROWABLE. WE ARE ALSO QUITE LOYAL.'),
    L('gloop', 'GLOOP.'),
    L('grudge', 'GLOOP SAYS HE WOULD LIKE THAT IN WRITING.'),
  ] },
  'late-1': { region: 0, fire: true, lines: [
    L('aldous', 'WE BROUGHT BLANKETS. ARE WE ALLOWED TO SIT ON THIS SIDE?'),
    L('gloam', 'YOU EVICTED ME FOUR HOURS AGO.'),
    L('aldous', 'YES, IT WENT VERY WELL. SAME AGAIN TOMORROW?'),
  ] },
  'late-2': { region: 1, fire: true, lines: [
    L('gloam', 'I WAS SAD TODAY, GRUDGE. ONLY FOR A BIT. AROUND FOUR.'),
    L('grudge', 'AND NOW, MY LORD?'),
    L('gloam', 'NOW IT IS ABOUT SEVEN.', { pose: 'cheer' }),
  ] },
  'late-3': { region: 2, fire: true, lines: [
    L('murmur', 'HMM HM HMMM, HM HM.'),
    L('gloam', 'YOU HAVE THE THIRD NOTE WRONG. SHE ALWAYS WENT UP.'),
    L('murmur', 'HMM HM HMMM, HMMM!'),
    L('gloam', 'THERE SHE IS.'),
  ] },

  // --- coming home again -------------------------------------------------------
  'win-2': { region: 3, lines: [
    L('aldous', 'YOU LET YOURSELF BE EVICTED AGAIN. ON PURPOSE.'),
    L('gloam', 'NOBODY CAME ROUND ALL WINTER. AND THE BAILIFF HAD ALREADY ORDERED THE HATS.'),
    L('aldous', 'EVERYONE ASKED TO COME BACK. SIR REGINALD HAS A NEW LUNCHBOX. IT DOES NOT THUMP.'),
    L('gloam', 'THEN WE SHALL DO IT EVERY YEAR. CLAUSE TEN. WRITE THAT DOWN.', { pose: 'point' }),
  ] },
  'win-3': { region: 3, lines: [
    L('bailiff', 'I HAVE BEEN THROUGH THE ARCHIVES. THERE IS A NOTE ON CLAUSE NINE. IT SAYS "HE WILL PRETEND TO MIND".'),
    L('gloam', 'I DID MIND.'),
    L('bailiff', 'THERE IS A SECOND NOTE. IT SAYS "HE WILL SAY THAT TOO".'),
  ] },
  'win-4': { region: 3, lines: [
    L('aldous', 'WHAT WAS SHE LIKE? WHEN SHE WAS NOT ANYBODY\'S GREAT-GRANDMOTHER?'),
    L('gloam', 'LOUD. WRONG ABOUT BISCUITS. SHE CAME TO KILL ME AND ASKED IF I HAD EATEN.', { item: 'cup' }),
    L('aldous', 'AND HAD YOU?'),
    L('gloam', 'NOT WITH ANYBODY. NO.'),
  ] },
} satisfies Record<string, StoryScene>;
export type SceneId = keyof typeof SCENES;

/** The scenes in the order they are kept in the codex. */
export const MEMORIES: { id: SceneId; icon: string; name: string }[] = [
  { id: 'prologue', icon: 'bailiff-idle', name: 'LAST TUESDAY' },
  { id: 'region-0', icon: 'bat-idle', name: 'A FORTRESS THAT WALKS' }, { id: 'before-0', icon: 'reginald-idle', name: 'THE LUNCHBOX' }, { id: 'after-0', icon: 'keep-chest', name: 'ANGER' },
  { id: 'region-1', icon: 'bat-idle', name: 'THEY COUNTED ME TWICE' }, { id: 'before-1', icon: 'archmage-idle', name: 'LOT FORTY' }, { id: 'after-1', icon: 'keep-hare', name: 'FEAR' },
  { id: 'region-2', icon: 'bat-idle', name: 'HOLD ON TO SOMETHING' }, { id: 'before-2', icon: 'captain-idle', name: 'IT IS A PARROT' }, { id: 'after-2', icon: 'keep-duck', name: 'JOY' },
  { id: 'region-3', icon: 'ghost-idle', name: 'NEW CURTAINS' }, { id: 'before-3', icon: 'king-idle', name: 'PUT DOWN THE SPOON' }, { id: 'after-3', icon: 'keep-needle', name: 'CLAUSE NINE' },
  { id: 'fire-1', icon: 'golem-idle', name: 'BETWEEN VICTORIES' }, { id: 'fire-2', icon: 'ghost-idle', name: 'AN OLD TEA SONG' }, { id: 'fire-3', icon: 'bat-idle', name: 'NOT A GIANT' },
  { id: 'fire-4', icon: 'keep-cup', name: 'TWO CUPS' }, { id: 'fire-5', icon: 'wren-young', name: 'POURING OUT HERE' }, { id: 'fire-6', icon: 'golem-blink', name: 'A PROMISE' },
  { id: 'fire-7', icon: 'imp-idle', name: 'WHERE WOULD YOU PUT IT?' }, { id: 'fire-8', icon: 'slime-idle', name: 'IN WRITING' },
  { id: 'win-2', icon: 'lord-point', name: 'CLAUSE TEN' }, { id: 'win-3', icon: 'bailiff-blink', name: 'THE SECOND NOTE' }, { id: 'win-4', icon: 'keep-letter', name: 'WRONG ABOUT BISCUITS' },
  { id: 'late-1', icon: 'king-blink', name: 'BLANKETS' }, { id: 'late-2', icon: 'lord-sulk', name: 'AROUND FOUR' }, { id: 'late-3', icon: 'ghost-blink', name: 'THE THIRD NOTE' },
];

/** What each landlord was sitting on, in the order it comes back. */
export const FEELINGS: { scene: SceneId; item: Keepsake; name: string }[] = [
  { scene: 'after-0', item: 'chest', name: 'ANGER' }, { scene: 'after-1', item: 'hare', name: 'FEAR' },
  { scene: 'after-2', item: 'duck', name: 'JOY' }, { scene: 'after-3', item: 'needle', name: 'LOVE' },
];

/** Overheard on the road. needs: how many feelings must be back; until: the most there may be. */
export const BANTER: { who: Speaker; say: string; needs?: number; until?: number }[] = [
  { who: 'fizz', say: 'I LANDED IN A CHIMNEY! IT WAS THE BEST CHIMNEY!' },
  { who: 'gloop', say: 'GLOOP.' },
  { who: 'grudge', say: 'GLOOP WISHES IT KNOWN THAT HE IS NOT "MISSING A BIT".' },
  { who: 'flaps', say: 'I HEARD THEY HAVE A GOOSE UP THERE. A PROFESSIONAL ONE.' },
  { who: 'grudge', say: 'THAT IS FOUR KITCHENS NOW, MY LORD. I HAVE OPINIONS.' },
  { who: 'murmur', say: 'HMM HM HMMM...' },
  { who: 'fizz', say: 'IF I EXPLODE POLITELY, DOES IT STILL COUNT?' },
  { who: 'flaps', say: 'THEY HAVE A CAKE FORT, MY LORD. IGNORE THE ICING ON ME.' },
  { who: 'gloam', say: 'I FEEL NOTHING. IT IS VERY RESTFUL.', until: 0 },
  { who: 'grudge', say: 'YOU HAVE STARED AT THAT TEAPOT FOR AN HOUR, MY LORD.', until: 2 },
  { who: 'gloam', say: 'WHO PAINTED THAT ORANGE? I WILL NOT CALM DOWN!', needs: 1, until: 2 },
  { who: 'gloam', say: 'ARE YOU WARM ENOUGH, FIZZ? YOU ARE ON FIRE. STILL. ARE YOU?', needs: 2 },
  { who: 'fizz', say: 'HE PUT A CUSHION IN THE CATAPULT. A CUSHION!', needs: 2 },
  { who: 'gloam', say: 'A PARROT! HA! HE SAID IT WAS A PARROT!', needs: 3 },
  { who: 'grudge', say: 'YOU ARE WHISTLING, MY LORD. I SHALL PRETEND I DID NOT HEAR.', needs: 3 },
  { who: 'gloam', say: 'WREN WOULD HAVE CLIMBED THIS HILL JUST TO COMPLAIN ABOUT IT.', needs: 4 },
  { who: 'flaps', say: 'ALDOUS SAYS THE KETTLE IS ON, SO HURRY UP AND WIN.', needs: 4 },
];
