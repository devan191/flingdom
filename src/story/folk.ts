/** Everybody you can stop and talk to on the road, and everything you can stop and look at. "them" is whoever is being spoken to. */
import type { Scenery } from '../art/world';
import { SNOW_ROAD, SNOW_TALK } from './folk2';
import { COAST_ROAD, COAST_TALK } from './folk3';
import { CROWN_ROAD, CROWN_TALK } from './folk4';

export interface Folk { key: string; name: string; pitch: number; text: string; /** What they say if you stop to talk again. */ again: string }

/** Everything that is said on the road through one land. */
export interface Road { folk: Folk[]; guards: string[]; elites: string[]; rematch: string[]; freed: string[]; wake: string[]; peddler: string[]; campsite: string[]; treasure: string[] }

/** People by the side of the road, each met once. */
export const FOLK: Folk[] = [
  { key: 'cook', name: 'A woman at the landing', pitch: 230, again: `> She is looking at the far bank.`, text: `
    them: There isn't a ferry any more. I just like to wait for it.
    gloam: What happened to it?
    them: They took his bell. You'd ring it, you see, and over he'd come. The middle of the night. Anybody at all.
    @wait 600
    them: And some days it would ring all on its own, and he'd look up and say, "Hello. Somebody's being done out of something."
    @emote grudge alarm
    gloam: Where is it now, the bell?
    them: Up in the big house, over Sir's bed. The one with the legs.` },
  { key: 'engineer', name: 'A plasterer', pitch: 220, again: `> He has put down his trowel. He is looking at it.`, text: `
    them: I only do the plaster. The stone used to come ready cut. Now it comes with a face on.
    them: You learn not to look.
    @wait 900
    them (worry): ...Is yours all right?
    grudge: I have been better, sir.
    @wait 700
    them (worry): They told us that you couldn't feel it.
    grudge: Who told you?
    @wait 1100
    them (sad): The people who were selling it.` },
  { key: 'squire', name: 'A soldier with no helmet', pitch: 440, again: `them: It's not far now, my mum's. I keep walking round the field.`, text: `
    them: I've left. I put down my spear, and I just left. I'm going home to tell my mum.
    gloam: Was it the pay?
    them: I was on the big one. The one that walks. You get used to it, the rocking. You sleep quite well.
    @wait 700
    them (sad): Then one night it was icy, and we slipped. And somebody down in the leg said "sorry".` },
  { key: 'squire', name: 'A boy on a gate', pitch: 560, again: `them: His name's Edmund. If you see him.`, text: `
    them: My brother's got a job in one of those. He's got a helmet and everything.
    gloam: Does he like it?
    them: He says it's warm. He says that you don't sleep much. He told Mum that it was the pipes.
    @wait 700
    them (worry): You won't hurt him, will you?
    gloam: I'll try very hard not to.
    @wait 600
    them: He's good at landing. He fell out of our loft once.` },
  { key: 'bard', name: 'A travelling bard', pitch: 330, again: `> He is trying something under his breath. He keeps stopping in the same place.`, text: `
    them: I do the one about the Lady. It's what they always ask for. She goes up the hill with a sword, and she never comes down again. There's never a dry eye.
    gloam: What happens in the middle?
    them: What middle?
    gloam: After she goes up, and before she doesn't come down.
    @wait 900
    @emote grudge sweat
    them: ...Do you know, there isn't one. I've sung it for twenty years. Nobody's ever asked.` },
  { key: 'priest', name: 'A gravedigger', pitch: 150, again: `them: They like the weather best. And anything about a horse.`, text: `
    them: Some of them get visitors. The ones that don't, I read them the newspaper. It only seems polite.
    @wait 600
    gloam: I've got eleven. I don't know what to read to them.
    them: What did they like?
    @wait 900
    gloam: One of them used to skip stones.
    them: There you are, then. Find him a nice flat one.` },
  { key: 'taxman', name: 'A toll collector, off duty', pitch: 200, again: `them: I let myself off, last night. I felt terrible.`, text: `
    them: Do you know what I do when I get in? I open my own front door, and I charge myself.
    gloam: And do you pay?
    them: I argue a bit first.
    @wait 700
    them (sad): You've got to have somebody to talk to.` },
  { key: 'cook', name: 'A farmer with a barrow', pitch: 180, again: `> She is putting a stone down in the grass, very gently, the right way up.`, text: `
    them: I'm only clearing the field. Every spring there's more stones in it. My husband says that they grow.
    grudge: They do, madam. It takes about nine thousand years.
    @wait 800
    them (worry): ...What have I been doing to them?
    grudge: They will not mind the barrow. I always rather liked it.` },
  { key: 'jester', name: "A scarecrow's assistant", pitch: 430, again: `them: He's not one for small talk. Neither of us is, really. That's why it works.`, text: `
    them: I do the shouting, and he does the standing.
    gloam: Which of you is in charge?
    @wait 700
    them: ...You know, he's never said.` },
];

/** Whoever is on the gate, before it starts. */
export const GUARDS: string[] = [
  `them: Halt! Who goes there?
   gloam: Good evening.
   @wait 600
   them: ...Good evening.
   gloam: There are some people in your walls. I've come to let them out.
   them: There's nobody in the walls. It's an old building. It makes noises.
   @wait 700
   gloam: What does it say?
   @wait 1000
   them (worry): I don't listen to it. TO THE WALLS!`,
  `them: Is that a golem? You can't have him walking about loose. He ought to be in something.
   @wait 1000
   @face gloam l
   gloam: Did you hear that, Grudge?
   grudge: I did, my lord.
   gloam: I think that I'm supposed to mind. Would you do it for me?
   @wait 700
   grudge: With pleasure, my lord.
   @emote them alarm`,
  `them: Two gold! It's for the Lady!
   gloam: But she's dead. What does she need it for?
   them: It isn't for HER. It's for what you did to her.
   @wait 700
   gloam: Did anybody ask what she would have wanted?
   @wait 900
   them (worry): ...TO THE WALLS!`,
  `them: You're him. You're the one on the poster.
   gloam: Would you all come outside, please? You'll want your coats. I'm going to knock it down.
   them (worry): Is that a threat?
   grudge: It is good advice, sir.
   @wait 600
   them (panic): TO THE WALLS!`,
  `them: Go home!
   gloam: I was at home. That was the trouble.
   @wait 700
   them: ...TO THE WALLS!`,
];
/** Stonekeep, which is well named. */
export const ELITES: string[] = [
  `them: Heard about this one, have you? Forty golems in it. It's golem all the way up. Strongest house on the road.
   @wait 600
   grudge: Forty.
   them: You never have to heat it, either. They're ever so slightly warm.
   @wait 1500
   gloam: Grudge?
   @wait 800
   grudge: I should like to go first, my lord.`,
  `them: You again?
   gloam: There are still forty people in there.
   @wait 900
   them (worry): ...Nobody's ever put it like that.`,
];
/** Sir Reginald, if it did not come down the first time. */
export const REMATCH: string[] = [
  `them: Back again! Marvellous! I did so hope that we could call it a draw!
   gloam: Are they still in there?
   @wait 700
   them (worry): ...Well. Yes.
   gloam: Then we can't.`,
  `them: You do keep on coming back, don't you?
   @wait 700
   gloam: Somebody ought to have. A long time ago.`,
];
/** The first time, he goes round and counts them. */
export const COUNTED = `them: Is that everybody? Is anybody missing?
   gloam: I make it all of you. I counted you in at the windows, and I counted you out on the grass.
   @wait 700
   them (worry): You COUNTED us?
   gloam: Is anybody hurt?
   them: My cousin's lost a shoe.
   @wait 900
   them: You just threw a golem through my bedroom, and now you're asking if I'm all right.
   gloam: Yes. Are you?
   @wait 900
   them (sad): ...Nobody's asked me that since I took the job.`;
/** People who lived on the inside of the walls. */
export const FREED: string[] = [
  `them (sad): There was something in the wall, next to my bed. I used to put the pillow over my head.
   @wait 900
   them (sad): It never got any louder. I think that it was trying not to disturb me.`,
  `them: One of them picked that beam up off me. He didn't say anything. He just picked it up, and put it over there, and went off up the road.
   @wait 800
   them (worry): Why would he do that?
   @wait 700
   grudge: It was on you, sir.`,
  `them: I did ask, once. I said, "What's that noise?" And the sergeant said, "What noise?" And everybody laughed. So I never asked again.
   gloam: I asked, too.
   them: What did they tell you?
   @wait 900
   gloam: That it was the wind.
   @emote grudge tear`,
  `them: I painted that corridor. Yellow. I thought that it might cheer them up a bit, in there.
   gloam: Could they see it?
   @wait 1100
   them (sad): ...No. I never thought of that.`,
  `them: I was going to say something about it. I'd quite made up my mind. I was going to say something at the end of the month.
   @wait 900
   gloam: Which month?`,
  `them: I used to sing a bit, of an evening. When I was washing up. And there was always somebody who hummed along. I thought that it was next door.
   @wait 1100
   them (sad): There wasn't a next door.`,
  `them (worry): Are you going to kill us?
   gloam: No.
   them (worry): They said that you would.
   gloam: They say a lot of things about me. I don't remember doing any of them.
   @wait 800
   them: That must be nice.
   @wait 700
   gloam: No.`,
  `them: So what do I do now?
   gloam: I don't know. I only got up on Tuesday.
   them: How are you finding it?
   @wait 800
   gloam: My feet hurt.`,
  `them (sad): What am I going to tell my mother?
   gloam: What does she think that you do?
   them (sad): She thinks I keep people safe.
   @wait 1000
   grudge: You might start tomorrow, sir.`,
];
/** By the roadside, when it did not come down and there are no more stories to tell about it. */
export const WAKE: string[] = [
  `> It takes a while to find everybody in the dark.
   grudge: Again, my lord?
   gloam: Again.`,
  `gloam: Are you chipped?
   grudge: A little, my lord. It has let some air in.`,
  `grudge: I believe that it leans to the left now, my lord.
   gloam: Does it?
   grudge: I leaned on it.`,
  `gloam: They're still in there.
   grudge: Yes, my lord. They will have heard us, though. It makes a difference, to have heard somebody.`,
];

/** Fizz, who was told that he could go, and went as far as the last lamp from which you can still see the window. */
export const FIZZ = {
  found: `
    > A lantern on the orchard gate. That makes eleven. From here you can see every one of them, and exactly what they are all looking at.
    @wait 700
    gloam: There isn't any oil in this one.
    grudge: Then what is it burning, my lord?
    @wait 900
    > Something inside it turned over, and pulled the light up round its ears.
    @emote grudge alarm
    @wait 600
    grudge: ...Fizz?
    @wait 700
    > The light went very still, like somebody who is pretending to be asleep.
    grudge: Fizz. I can see your tail.
    fizz: No you CAN'T! It's a LAMP! Lamps don't HAVE tails!
    @wait 700
    @sfx tink
    @clear lamp
    @at fizz -56 58 r
    @hop fizz 1
    @face gloam l
    @wait 700
    fizz: ...My lord?
    @wait 900
    fizz: You're OUTSIDE.
    gloam: Yes. I'm not very used to it.
    @wait 600
    gloam: How long have you been in there?
    fizz: Since you said that we could go! So I WENT! I went all the way to HERE!
    @wait 900
    gloam: It's only at the bottom of the hill.
    fizz: 'Cause you can still see your window from here. And I thought, if I go any further than that, then I'm really gone.
    @wait 1300
    @emote grudge tear
    fizz: And then some men came, to get all the little fire ones, and put them in lamps. So I had to HIDE!
    grudge: Where did you hide?
    fizz: In a LAMP! They never even LOOKED! They thought they'd already DONE that one!
    @wait 1000
    gloam: But that was years ago. They've gone. You could have stopped shining.
    @wait 700
    fizz: It was in case you looked out.
    @wait 1600
    gloam: I did look out.
    gloam: Every night. There was one that was lower down than the rest, and a bit red. I thought that you were a star.
    @wait 1100
    @emote fizz heart
    fizz: ...I was a STAR?
    @wait 1300
    gloam: Fizz. I can't feel things, at the moment. I ought to tell you that first, so that it's fair. But I told you to go, and I think that it was the wrong thing to say.
    @wait 800
    - "Would you come back?"
      gloam: Would you come back? You don't have to. It's cold, and people are going to shout at us.
      @wait 900
      fizz: Can I still LAND on things?
      grudge: I think that we are going to need you to.
      @hop fizz 3
      fizz: YES! YES YES YES!
    - "I'm sorry."
      gloam: I'm sorry.
      @wait 1400
      > He thought about it for a long time. For Fizz, it was a very long time indeed.
      fizz: Did you practise that?
      gloam: All the way from the gate.
      @wait 700
      fizz: It was really GOOD.
      @hop fizz 2
      fizz: Can I come WITH you?
      @wait 600
      gloam: Please.
    @wait 900
    > He had one last look round the inside of the lantern, in case he had left anything behind. He had never had anything. But he left the little door open, all the same.`,
  after: '> The lantern on the orchard gate has gone out. Its little door is open. That makes ten, and one who has come home.',
  late: `
    @at fizz 420 46 l
    @&walk fizz 74 50 300
    fizz: WAIT! Wait wait wait WAIT!
    @emote grudge alarm
    grudge: ...Fizz?
    fizz: You went right PAST me! I was in the LAMP! On the orchard! I was being really BRIGHT!
    @wait 800
    @face gloam r
    gloam: That was you? I can see that one from my chair. I thought that you were a star.
    @wait 1000
    @emote fizz heart
    fizz: ...I was a STAR?
    @wait 1000
    gloam: I told you that you could go. A long time ago.
    fizz: I DID go! I went as far as I could still see your window!
    @wait 1500
    @emote grudge tear
    gloam: It was the wrong thing to say to you. I'm sorry. Would you like to come back?
    @wait 700
    fizz: I just RAN here! I ran the WHOLE WAY! What did you THINK I wanted?
    @hop fizz 3
    @wait 700
    fizz: Grudge! You've gone all MOSSY!
    @wait 600
    grudge: Yes, Fizz. It is very good to see you.`,
} as const;

/** What your friends say, when you stop on the road to talk to them. */
export const PARTY_TALK: Partial<Record<string, string[]>> = {
  grudge: [
    `grudge: Are you warm enough, my lord?
      gloam: I don't know. How would I tell?
      @wait 700
      grudge: ...I will find you a scarf.`,
    `gloam: Is the lantern heavy?
      grudge: No, my lord. It hardly weighs a thing.
      @wait 700
      grudge: That is what I do not care for.`,
    `grudge: I have kept your castle for six hundred years, my lord. It is very odd to see it from the front.`,
    `gloam: You could have gone too. That day.
      grudge: I did think about it, my lord. I got as far as the kitchen.
      gloam: And then what?
      @wait 800
      grudge: And then it was time to do the candles.`,
    `grudge: You are walking on the left, my lord.
      gloam: Shouldn't I?
      grudge: No, no. You always did.
      @wait 900
      grudge: You are leaving room for somebody. That is all.`,
  ],
  fizz: [
    `fizz: Your window went out sometimes!
      gloam: I expect that a candle blew out.
      fizz: I used to hold my BREATH! Till it came back ON!`,
    `fizz: When I'm right at the top, before I come down, it all goes quiet, and I can see EVERYTHING.
      gloam: What do you see?
      fizz: Mostly the thing that I'm going to HIT!`,
    `fizz: Grudge used to come past! Every winter! With a SCARF!
      @emote grudge sweat
      grudge: I did not know that you were in there.
      fizz: You said good evening to the LAMP!
      @wait 700
      grudge: ...One ought to be civil to a lamp.`,
    `fizz: Are they cold? The ones in the lantern?
      gloam: I don't think so.
      @wait 600
      fizz: Can I sleep next to them? Just in CASE?`,
  ],
};

export const LOOKS: Partial<Record<Scenery, string[]>> = {
  oak: ['> It is an oak. Somebody has carved a heart in it, and then crossed it out, and then carved it again.', `gloam: How old is this tree?
    grudge: You planted it, my lord. For a bet.`],
  maple: ['> The leaves are red. They are not going anywhere in particular.'],
  bush: ['> There is a bird in it, pretending there isn\'t.', '> A bush. It has seen things, and it has kept them to itself.'],
  hay: ['> Hay. There is a dent in it, about the size of somebody who had nowhere else to sleep.'],
  fence: ['> It is a fence. It keeps the field in.'],
  cottage: ['> There is a sign on the door. "Leaving: 1 gold. Coming home: 1 gold. Just looking out of the window: ask."', '> There is nobody in. They have left the key under the pot, where anybody could find it.'],
  windmill: ['> It goes round and round. The miller says that it is not for anything. He just likes to know that something is.', '> There is a note on the windmill: "PLEASE DO NOT THROW THINGS AT THIS."'],
  waterfall: [`gloam: Who left that on?
    grudge: It's a waterfall, my lord.
    gloam: Well, somebody should turn it off.`, '> The water has been falling all this time, and it has never once hurt itself.'],
  scarecrow: [`gloam: You there! Stand up straight!
    > It does not. You have to admire that.`, '> It has your old hat on.'],
  booth: ['> "TOLL. Two gold. No change given. No excuses. No geese."', '> The window is shut. A sign says: "Back in five minutes. Waiting: 1 gold."'],
  well: ['> A well. The bucket has been tied up out of reach, with a price on it.'],
  cart: ['> Turnips. Most of them have been stamped "PAID".'],
  pine: ['> A pine tree. There is a tag on it: "TREE, 1 (ONE)."', '> It is wearing more snow than it needs.'],
  snowman: ['> The snowman has a ticket on it. "Two gold. Will not keep."', '> Somebody has given it their own gloves.'],
  icicle: ['> You can see somebody in the ice, pulling a face. It takes you a moment to realise.'],
  frozenfall: ['> A waterfall, stopped halfway through a sentence.', `gloam: It just stopped?
    grudge: One very cold night, my lord. It'll start again. They do.`],
  cabinet: ['> Drawer one: "Snow, by weight." Drawer two: "Snow, by feeling." Drawer three is locked.', '> A folder marked "GLOAM, LORD". It says: "Assets: one chair. Dependants: none known. (See cupboard.)"'],
  igloo: ['> Somebody has put a doormat outside. It says "OH, IT\'S YOU".'],
  penguin: ['> It is a penguin. It is dressed better than you are, and it knows.'],
  crates: ['> "THIS WAY UP." It is not.', '> The label reads "PLUNDER (misc.)", in very tidy handwriting.'],
  barrel: ['> It says "NOT GUNPOWDER". The "NOT" is in different paint.'],
  lamp: ['> A street lamp. A moth is telling it all its problems.'],
  boat: ['> The boat is called "PETTY CASH".', '> "SEA VIEWS," says a sign on the mast. "Weather permitting. Sea permitting."'],
  lighthouse: ['> The light goes round. For a moment it lights up everybody\'s face, and then it goes on to somebody else.'],
  cannon: ['> There is a nest in it. The gunners have been told to use the other one.'],
  stall: ['> Fish. They look as if they were about to say something.'],
  anchor: ['> An anchor. It has been put here to stop the town from floating off.'],
  // The king's town.
  stonelady: ['> The Lady. This one has been put up to mark where one of the others is being cleaned.', '> The Lady. She is number two hundred and six. You can tell, because it is on the bottom of her foot.', '> The Lady again. Somebody has knitted her a pair of gloves, and somebody else has written to the paper about it.', `> The Lady. There is a snail on her.
    @wait 700
    gloam: I think that she'd have liked that.`],
  yew: ['> A yew tree, clipped so that it will not wave.', '> There is a bird\'s nest in it. You can hear the bird, keeping its voice down.'],
  halfmast: ['> A flag, halfway up. The rope has rusted to the pole. It could not go up now if it wanted to.', '> Another flag. The moths have been at it. They have eaten a very small smile in one corner.'],
  railing: ['> Black railings. They were green. You can see it where people\'s hands go.', '> Somebody has threaded a daisy through the railings, low down, about as high as you could reach if you were six.'],
  urn: ['> An urn. There is nothing in it but rain, and one frog, who has not heard.', '> It is an urn. A label on it says "REPRESENTING".'],
  topiary: [`gloam: What's that supposed to be?
    grudge: You, my lord.
    gloam: I'm not that round.
    grudge: It was cut from memory.`, '> The bush has been trimmed into the shape of a slightly tidier bush.'],
  fountain: ['> There are coins at the bottom. One of them is very old, and somebody has scratched a W in it.', `gloam: I had this turned off.
    grudge: Yes, my lord. In the year that you sat down.`],
  statue: [`> "LORD GLOAM," says the plate. "HE MEANT WELL, PROBABLY."
    gloam: Who wrote that?
    grudge: It was put to a vote, my lord.`],
  hedge: ['> Roses. Somebody has been looking after them for a very long time.'],
  banner: ['> The king\'s colours. Underneath, you can still see where yours used to hang.'],
  grave: [`> It is a small, plain stone, with a red scarf tied round it. The moss has been cleaned out of the letters, over and over, until they are almost smooth.
    gloam: I can't read it.
    grudge: No, my lord. It's got something in its eye.`],
  mailbox: ['> It is full of letters. Nobody has been to collect them.'],
  luggage: ['> A suitcase. Whoever packed it did it in the dark.'],
  sign: ['> The road goes on.'],
  tent: ['> A tent. It has been folded by somebody who hates tents.'],
  rubble: ['> This used to be something. It is a lot easier to see the hills now.'],
  wagon: ['> "MOSS TUPPENCE. Purveyor of Things. No Questions, No Refunds, No Tuesdays."'],
  // The hall, in the beginning.
  throne: [`> The chair. The cushion has a dent in it exactly the shape of a hundred years.
    gloam: It's still warm.`],
  column: ['> It holds up the roof. Nobody has ever thanked it.'],
  window: ['> It is dark outside. You can see your own reflection, and then you can see through it.', `> There is one small light, right down at the bottom of the steps. It is blue, and it is not moving.
    gloam: Are we expecting anybody?
    grudge: Not for a hundred years, my lord.`],
  portrait: [`> It is a portrait of you, looking almost cheerful. Somebody has painted over the space beside you, in a hurry.
    gloam: What was there?
    grudge: More background, my lord.`],
  candles: ['> Grudge lights them every night. You have never asked him who they are for.'],
  cupboard: [`> The cupboard is locked. You can see two cups through the keyhole.
    gloam: What do I keep in here?
    grudge: You have never liked me to say, my lord.`],
  shelf: ['> "A History of Gloam, Volumes One to Nine." Volume Nine is a hundred blank pages.', '> There is a gap on the shelf. A label says: "Biscuits, And Why You Are Wrong About Them. By W. A."'],
  stove: ['> The kettle has not been used for a hundred years. It has been polished every day.'],
  table: ['> Two cups. One of them is worn smooth, just where a thumb would go.'],
  door: ['> The front door. There are eleven bolts on it, and somebody has oiled every one.'],
};

/** In the hall, before any of it started. */
export const HALL: Record<'grudge', string> = {
  grudge: `grudge: The door is at the far end, my lord. Past the cupboard.
    @wait 500
    grudge: There is no need to look at the cupboard.`,
};

/** Moss Tuppence, whose cart is always just round the corner. */
export const PEDDLER: string[] = [
  `moss: Psst. You look like somebody who's been indoors.
    gloam: For a hundred years.
    moss: I thought so. It's the blinking. Come and have a look, my love. Everything on this cart belonged to somebody who had to leave in a hurry.
    @wait 700
    gloam: Shouldn't you give it back?
    moss: I'm trying to. It's all got the name on, look. But I've got to eat while I'm waiting.`,
  `gloam: Do you ever go home?
    moss: This is it, my love. I put it on wheels, so that nobody could throw me out of it.`,
];
export const CAMPSITE: string[] = [
  `grudge: We ought to stop here, my lord. It is only over the hill now.
    fizz: I'll do the fire! I'm GOOD at the fire!`,
];
export const TREASURE: string[] = [
  `> There is a suitcase in the middle of the ferry road. Somebody had put it down, to get a better hold of something else.
    gloam: Ought we to take it?
    grudge: There is a label, my lord. "If I'm not back, please use."
    @wait 1000
    gloam: That was kind of them.`,
];

/** The road through each land that has been written so far. */
export const ROADS: Road[] = [
  { folk: FOLK, guards: GUARDS, elites: ELITES, rematch: REMATCH, freed: FREED, wake: WAKE, peddler: PEDDLER, campsite: CAMPSITE, treasure: TREASURE },
  SNOW_ROAD,
  COAST_ROAD,
  CROWN_ROAD,
];
/** What each land gives them to talk about. The first has nothing of its own: it is all in the pool below. */
const TALK: Partial<Record<string, string[]>>[] = [{}, SNOW_TALK, COAST_TALK, CROWN_TALK];
/** What a friend might say in this land, newest first. */
export const talkOf = (who: string, region: number): string[] => [...(TALK[region]?.[who] ?? []), ...(PARTY_TALK[who] ?? [])];
