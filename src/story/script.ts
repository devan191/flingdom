/**
 * The story. A lord who hid his heart, the friend who planned his eviction, and the people who carried it out
 * thinking it was about the rent. The hidden heart is an old folk motif (see CREDITS.md); everybody in it is ours.
 * Written in the little stage language explained in parse.ts.
 */
import { parse, type Step } from './parse';

export type Speaker = 'gloam' | 'grudge' | 'fizz' | 'murmur' | 'gloop' | 'flaps' | 'bailiff' | 'reginald' | 'appraiser' | 'escrow' | 'aldous' | 'wren' | 'young' | 'moss' | 'none';
export type Keepsake = 'chest' | 'hare' | 'duck' | 'egg' | 'needle' | 'letter' | 'cup';
/** Places that exist only for the story. The number is the region they borrow their landscape from. */
export type SetName = 'hall' | 'bath' | 'gate' | 'doorstep' | 'camp' | 'arrive' | 'boss' | 'ruin' | 'throne';
export interface StoryScene { set: SetName; region: number; song?: string; steps: Step[] }

/** name on the plate, texture, and the poses used while listening and speaking. */
export const CAST: Record<Speaker, { name: string; key: string; rest: string; talk: string; pitch: number }> = {
  gloam: { name: 'Lord Gloam', key: 'lord', rest: 'idle', talk: 'talk', pitch: 160 },
  grudge: { name: 'Grudge', key: 'golem', rest: 'idle', talk: 'blink', pitch: 105 },
  fizz: { name: 'Fizz', key: 'imp', rest: 'idle', talk: 'happy', pitch: 700 },
  murmur: { name: 'Murmur', key: 'ghost', rest: 'idle', talk: 'happy', pitch: 470 },
  gloop: { name: 'Gloop', key: 'slime', rest: 'idle', talk: 'happy', pitch: 230 },
  flaps: { name: 'Flaps', key: 'bat', rest: 'idle', talk: 'happy', pitch: 620 },
  bailiff: { name: 'The Bailiff', key: 'bailiff', rest: 'idle', talk: 'talk', pitch: 240 },
  reginald: { name: 'Sir Reginald', key: 'reginald', rest: 'idle', talk: 'talk', pitch: 130 },
  appraiser: { name: 'The Appraiser', key: 'archmage', rest: 'idle', talk: 'talk', pitch: 170 },
  escrow: { name: 'Captain Escrow', key: 'captain', rest: 'idle', talk: 'talk', pitch: 120 },
  aldous: { name: 'King Aldous', key: 'king', rest: 'idle', talk: 'talk', pitch: 290 },
  wren: { name: 'Wren', key: 'wren-old', rest: '', talk: 'talk', pitch: 380 },
  young: { name: 'A hero, dripping', key: 'wren-young', rest: '', talk: 'talk', pitch: 420 },
  moss: { name: 'Moss Tuppence', key: 'peddler', rest: 'idle', talk: 'talk', pitch: 200 },
  none: { name: '', key: '', rest: '', talk: '', pitch: 0 },
};
/** The friends who follow Lord Gloam around, in marching order. */
export const PARTY = ['grudge', 'fizz', 'murmur', 'gloop', 'flaps'] as const;

const SOURCE: Record<string, [SetName, number, string, string?]> = {
  // --- the beginning, which you can walk around in ------------------------------
  home: ['hall', 3, `
    @at gloam 0 8 r
    @pose gloam blink
    @fade in 2200
    @wait 700
    > There is a lord who has sat in this chair for a hundred years.
    > Nobody put him there. Nobody has asked him to stay.
    > Every night the candles burn down, and every night somebody lights them again, and he has never once wondered who.
    @wait 600
    @at grudge -380 40 r
    @walk grudge -90 40 110
    grudge: Good evening, my lord. It is Tuesday.
    @wait 500
    grudge: It is raining, my lord.
    @wait 700
    @pose gloam -
    gloam: Is it?
    grudge: Yes, my lord. You used to like that.
    gloam: Did I. What was it like, liking it?
    @wait 800
    grudge: You used to open the window, my lord, and get everything wet. And then you would be told off.
    gloam: By whom?
    @wait 900
    @emote grudge dots
    grudge: Your bath is ready, my lord.
    @walk gloam 40 50 90
    grudge: It is through the door at the far end. If you should pass the others, say something to them. Anything. They have kept every word you ever said.
    > Arrow keys or WASD to walk. You can also click where you want to go.
    > Press Z or Enter beside somebody to talk, or click on them. Most things here can be looked at, too.`, 'tea'],

  prologue: ['bath', 3, `
    @at gloam 0 30 r
    @pose gloam blink
    @prop bath 0 46 2
    @fade in 1200
    > The water was hot. He knew, because it was steaming.
    > There were two hooks on the wall, and one towel.
    @wait 700
    @sfx knock
    @wait 600
    @sfx knock
    @at bailiff 420 60 l
    @walk bailiff 170 60 110
    bailiff: Lord Gloam? I'm sorry. I did knock. I don't think anybody has, here, for a while. It came away in my hand.
    @pose gloam -
    gloam: Have you come to kill me?
    bailiff: No, my lord. I've come about the house.
    @wait 500
    gloam: Oh.
    @wait 500
    bailiff: It's a notice of eviction. Clause one, unpaid rent. Clause four, looming. Clause seven, no visitors in one hundred years.
    bailiff (blink): And clause nine. "If he is still just sitting there..." It stops. There's a sort of blot. As if something had dripped on it.
    gloam: Who wrote it?
    bailiff: It only says "the previous tenant".
    gloam: There was no previous tenant. There has only ever been me.
    @wait 700
    bailiff: I've done this for thirty years, my lord. People shout. They cry, or they hold on to the door. You haven't even asked me why.
    gloam: Should I?
    @wait 600
    @emote bailiff tear
    bailiff: I think I'd sleep better if you did.
    @sfx stomp
    @quake 8 500
    @at reginald 440 30 l
    @&walk reginald 260 30 200
    reginald: Is he out yet? Good heavens. He's just... letting us.
    @pose gloam sulk
    gloam: You may as well. I wasn't using it.
    @fade out 900
    @sfx slam
    @wait 1200`, 'tea'],

  gate: ['gate', 3, `
    @rain on
    @party -40
    @pose gloam sulk
    @prop luggage 90 70 2
    @fade in 1600
    > The door closed. In nine hundred years he had never heard it from this side.
    @wait 900
    > They stood in the rain for some time. Nobody liked to be the first to move.
    @wait 500
    fizz: ...Are we going back in, my lord?
    grudge: No, Fizz.
    fizz: But who's going to light the candles?
    @wait 900
    @emote grudge tear
    gloam: So that was you.
    @wait 600
    @emote murmur note
    murmur: Hmm hm hmmm, hm hm...
    gloam: They have my chair, Grudge.
    grudge: Yes, my lord.
    gloam: I ought to mind. I keep feeling about for it, like a stair that isn't there.
    @face gloam l
    gloam: There's a grave by the gate. Has that always been there?
    @wait 900
    grudge: For a hundred years, my lord.
    gloam: Somebody's put a scarf on it.
    grudge: She felt the cold, my lord.
    @wait 1000
    @face gloam r
    gloam: Did I know her?
    @wait 1100
    @emote grudge dots
    @at flaps 420 0 l
    @walk flaps 110 20 300
    flaps: My lord! They've split it all up! Everything we own! It's all gone down the road on carts!
    flaps: The knight's got a chest, the wizard's got the rugs, a pirate's got the silver, and there's a king in your chair. He hasn't got up once. He's just... sitting there. Staring.
    @emote gloam alarm
    @wait 700
    gloam: Get him out of it.
    grudge: My lord?
    gloam: I don't know. I don't know why. Nobody should sit in that chair, Grudge. What do we have left?
    grudge: One suitcase. Five of us. And the old garden catapult, which nobody thought was worth taking.
    @prop eng 250 62 2
    @sfx creak
    gloam: And what would we put in it?
    @wait 900
    @hop fizz 1
    fizz: ...Me. You can put me in it.
    @wait 500
    gloop: Gloop.
    grudge: Gloop says all of us, my lord. He says we have been waiting a hundred years for you to need something.
    @face gloam r
    - "It will hurt."
      grudge: We are monsters, my lord. We bounce. But you have not asked us that in a hundred years.
      grudge: Would you mind asking it again?
    - "Why would you do that for me?"
      @wait 500
      grudge: You were kind once, my lord. It lasted forty years. You would be surprised how far one can go on that.
    @wait 700
    @pose gloam point
    gloam: Then I want my house back. Fling them all.
    @sfx fling
    @hop fizz 3
    @pose gloam -
    > The road leads east. Follow it.`, 'tea'],

  // --- arriving ----------------------------------------------------------------
  'region-0': ['arrive', 0, `
    @party -120
    @fade in 500
    @at flaps 380 10 l
    @walk flaps 60 20 320
    > The fields had been left to go over. Somebody had hung a lantern in every window, and nobody was home.
    flaps: The Toll Marches, my lord. Farms, mostly. They were. And forty-one tollbooths.
    gloam: We are four miles from the castle. Who needs forty-one tollbooths?
    flaps: Sir Reginald. He charges the farmers to leave their houses, and then he charges them to go back in.
    flaps: There's an old woman back there who hasn't seen her sister in six years. She's two fields away. It's four gold, there and back.
    @wait 700
    gloam: Somebody ought to be angry about that.
    grudge: Yes, my lord. Somebody ought.
    @emote grudge anger
    flaps: He's got a fortress at the far end, and my lord, it WALKS. On legs! Big iron ones!
    gloam: Fortresses do not walk. That is what makes them fortresses.
    flaps: This one does. He rides about in it and eats sandwiches out of your old iron chest.
    @face gloam r
    gloam: What old iron chest?
    @wait 800
    @emote grudge sweat
    grudge: I couldn't say, my lord.
    gloam: You couldn't, or you won't?
    @wait 600
    grudge: I gave my word to somebody, my lord. He was in a dreadful state at the time.
    > Walk on to choose your road. Signs show what is waiting at the end of each one.`],
  'region-1': ['arrive', 1, `
    @party -120
    @fade in 500
    > It had been snowing for so long here that the graves had been given numbers.
    @emote fizz sweat
    fizz: My tail's gone out. It's never gone out before.
    grudge: Stand close to me, all of you. I hold the heat.
    gloop: G-g-gloop.
    @at flaps 380 10 l
    @walk flaps 60 20 320
    flaps: The Frozen Audit. They count everything here, my lord. The trees. The snow. They counted me TWICE.
    gloam: Why twice?
    flaps: I moved.
    @pose gloam cast
    gloam: They have our rugs in there. OUR rugs. With labels on. I could spit!
    @emote grudge alarm
    gloam (sulk): Is it always like this, being angry? It has been days. I keep having arguments with people who aren't there.
    - "Does it stop?"
      grudge: It takes turns with other things, my lord. You just happen to have only the one.
    - "I rather like it."
      grudge: Most people do, my lord. That is the trouble with it.
    flaps: There's something else. That hare, the one that jumped out of the chest? The Appraiser caught it. He's got it in a glass case.
    flaps: It ticks.
    gloam: Hares do not tick.
    @wait 400
    grudge: No, my lord. They do not.
    gloam: That is the voice you used about the chest.
    grudge: It is the only voice I have, my lord.`],
  'region-2': ['arrive', 2, `
    @party -120
    @fade in 500
    @at flaps 380 10 l
    @walk flaps 60 20 320
    flaps: The Gilded Coast! Sea air! Gunpowder! Ship! There's a SHIP, my lord, up THERE, where ships AREN'T!
    @emote gloam sweat
    gloam: Fizz, come away from the edge.
    fizz: What edge?
    gloam: Any edge. All of you. Hold on to something. Hold on to each other.
    @hop fizz 1
    fizz: You never used to say that!
    gloam: I never used to think about the landing.
    @wait 400
    gloam (sulk): I lay awake last night. I listened to you all breathing. Gloop stopped for a bit and I nearly died.
    gloop: Gloop.
    grudge: Gloop says he doesn't breathe, my lord. He was being polite.
    @emote murmur heart
    flaps: Anyway! The one in the ship is Captain Escrow. Used to be an accountant. Bought a hat, and it went to his head.
    flaps: And he's got a parrot on his shoulder, only, my lord... it's not a parrot.
    gloam: What is it?
    flaps: I don't want to spoil it.`],
  'region-3': ['arrive', 3, `
    @party -120
    @fade in 700
    > His own castle. There was one light on, high up, in a room he did not remember having.
    @wait 1000
    gloam: I laughed in there. That window. I leaned out of it and laughed until I got the hiccups.
    gloam: You don't do that by yourself. Who was in there with me?
    @emote murmur note
    murmur: Hmm hm hmmm, hm hm...
    @face gloam l
    gloam: You know. You all know. You have been looking at your feet since the Marches.
    @emote grudge dots
    fizz: I haven't GOT feet, my lord.
    gloam: You have, Fizz. They're very nice ones.
    grudge: You made me promise, my lord. A hundred years ago, on a Tuesday. You said that if you ever asked me, I was to change the subject.
    gloam: And if I ask you now?
    @wait 1000
    @emote grudge tear
    grudge: Then I should say that the topiary has come on, my lord. And I should very much hope that you would not believe me.
    @wait 900
    @at flaps 380 10 l
    @walk flaps 60 20 320
    flaps: The king's found an egg! The duck's egg! He's got it in your chair, and he's boiling WATER!
    @emote gloam alarm
    gloam: Why does that frighten me? It's an egg. Why does that frighten me so much?
    @emote grudge alarm
    grudge: I think we should hurry, my lord. I think, this once, we should actually run.`],

  // --- the four landlords ------------------------------------------------------
  'before-0': ['boss', 0, `
    @party -230
    @fade in 400
    @quake 6 400
    @sfx stomp
    @wait 400
    @quake 9 400
    @sfx stomp
    fizz: The hill's got LEGS!
    @at reginald 300 40 l
    @walk reginald 90 50 200
    reginald: Halt! You are trespassing on a fortress! Or you will be, in about a minute, when it gets here!
    gloam: You put your horse in my bath.
    reginald (laugh): Loved it! Won't use a trough now! What can I do for you, sir? Toll's two gold. Six with luggage.
    gloam: My chest. The iron one. Where did you get it?
    @item chest
    reginald: What, my lunchbox? Came with the castle! Marvellous thing. A ham sandwich goes in on Monday, and it's still Monday in there on Friday.
    reginald (worry): Only it... thumps, sometimes. In the night. I put a blanket over it.
    @wait 500
    gloam: I would like it back.
    reginald: Sentimental value?
    @emote gloam dots
    gloam: I don't know. That's the odd part. I don't remember it at all, and I would walk through you to get it.
    @item none
    @emote reginald sweat
    reginald: ...I say. You do that very quietly.
    reginald: Can't be done, sir! A knight doesn't give up his lunch! Driver! Full speed!
    @wait 500
    reginald (sad): Oh. No. That's me, isn't it? I'm the driver. It's quite a big fortress for one chap.
    @walk reginald 420 30 260
    @quake 10 500
    @sfx stomp
    @pose gloam point
    gloam: Places, everybody.`, 'boss'],
  'after-0': ['ruin', 0, `
    @party -200
    @at reginald 120 50 l
    @pose reginald dizzy
    @item chest
    @fade in 600
    reginald: Take it! Take the box! I never slept a wink with it in the room!
    @walk gloam -20 50 90
    @wait 400
    > It weighed nothing at all. The lid was already lifting.
    @sfx creak
    @item hare
    @flash
    @wait 700
    > Something bolted out, all ears and elbows, and was over the hill before anybody had said "hare".
    @item none
    @emote fizz what
    fizz: There was a RABBIT in the LUNCHBOX!
    reginald (panic): There was a rabbit in with my SANDWICHES?
    @wait 500
    gloam: I...
    @feel ANGER
    gloam (cast): They threw me out! Of my own bath! With a TOWEL!
    @hop grudge 1
    gloam (cast): There's a king with his feet on my chair, and I said "is that rain"! I have been sitting in there for a HUNDRED YEARS, Grudge! Why didn't you SHOUT at me?
    grudge: I did, my lord. Every Tuesday, for the first thirty.
    @wait 600
    @pose gloam -
    gloam: Oh.
    gloam: I'm furious. I haven't been furious since... it's hot, isn't it? It's like soup.
    grudge: It suits you, my lord. You have gone a much better colour.
    @face gloam r
    @pose reginald sad
    reginald: I say. If you're not using me for anything... I don't suppose I could have a sandwich?
    - Give him a sandwich.
      gloam: ...Grudge, give the man a sandwich. I'm furious with him. Give him the one with pickle.
      @pose reginald talk
      reginald: That is the nicest thing anybody's done since I got the fortress.
    - Do not.
      gloam: You may have the crusts, and think about what you've done.
      @pose reginald talk
      reginald: I like the crusts!
    flaps: It went north, my lord! The rabbit! Straight into the snow!
    gloam (point): Then so do we.
    > ANGER came back. It burned all night, and he lay awake inside it, and could not think who it was for.`],

  'before-1': ['boss', 1, `
    @party -230
    @fade in 400
    @at appraiser 130 40 l
    appraiser: One demon lord. Nine centuries old. Scuffed at the corners. Hollow, by the sound of it.
    appraiser: Four gold.
    @emote fizz anger
    fizz: He's worth at least TEN!
    gloam: Thank you, Fizz. Where is the hare?
    @item hare
    appraiser: Lot forty. It ran in from the Marches and has not stopped shaking since. It ticks sixty times a minute. It is quite unique, and I am going to sell it to a museum.
    gloam (cast): It is FRIGHTENED. You put it in a GLASS BOX.
    appraiser: One keeps valuable things in glass, my lord. Where nobody can touch them. I should have thought you'd understand that better than anybody.
    @wait 700
    @emote gloam dots
    gloam: What does that mean?
    appraiser: I valued your castle, room by room. One bed. One chair. Four hundred spoons. And two cups, in a locked cupboard, wrapped in a scarf.
    appraiser: One of them was worn quite smooth. I could not put a price on it. Do you know how ANNOYING that is?
    @emote grudge alarm
    @item none
    grudge: That will do, sir.
    appraiser (laugh): Oh, he doesn't KNOW. How perfectly marvellous. Your butler's been cooking the books!
    @face gloam l
    @wait 500
    @face gloam r
    gloam: I'll be angry about that later. I have a list. You're at the top of it.
    appraiser: How touching. Let us find out what you weigh when I turn off the ground.
    @quake 6 700
    @sfx gravity`, 'boss'],
  'after-1': ['ruin', 1, `
    @party -200
    @at appraiser 200 40 l
    @pose appraiser sad
    @item hare
    @fade in 600
    > The glass had cracked from top to bottom. The hare sat up among the pieces and looked straight at him.
    @walk gloam -30 50 70
    gloam: There, now. Nobody's going to put you in anything. Hop it.
    @wait 500
    > And it came apart, quite gently, like a conjuring trick. There was a duck inside.
    @item duck
    @flash
    @sfx quack
    @wait 600
    @item none
    fizz: There was a DUCK in the RABBIT!
    @wait 500
    gloam: Oh.
    @feel FEAR
    @pose gloam sulk
    gloam: Oh, no. Oh, Grudge. We've been THROWING them.
    @hop fizz 2
    fizz: Again! Again! Again!
    gloam: At WALLS. Fizz, how many fingers am I holding up?
    fizz: Purple!
    grudge: He has always counted like that, my lord. They are all quite well. Look at them. They have never had such a nice month.
    @wait 600
    gloam: I've been frightened before. Properly. There was a bed, and somebody small in it, and the doctor was putting his hat on.
    gloam: He wasn't in a hurry any more, Grudge. That's how I knew. Who was in the bed?
    @wait 900
    @emote grudge tear
    grudge: The duck went south, my lord.
    gloam: That is not an answer.
    grudge: No, my lord. It is a direction. It's the best I can do.
    @pose appraiser sad
    appraiser: I would like it noted that I never touched the cups. I had them put back. In the scarf.
    @face gloam r
    gloam: ...Thank you.
    appraiser: Don't. I've no idea what to enter it under.
    > FEAR came back. He counted his monsters twice that night. He kept getting one too few, and all of them were there.`],

  'before-2': ['boss', 2, `
    @party -230
    @fade in 400
    @at escrow 380 0 l
    @walk escrow 110 40 160
    escrow: ARRR! Ye be ninety days behind on yer payments, and I be directly above yer HEAD!
    gloam: You're standing in front of me.
    escrow: I came down to say it! It's rude to shout from a ship!
    @wait 400
    gloam: What is that on your shoulder?
    @item duck
    escrow: That be me parrot.
    gloam: It's a duck.
    escrow: She be a PARROT. She be shy about it.
    @sfx quack
    @wait 500
    gloam: It just said "quack".
    escrow: She be BILINGUAL!
    @emote fizz ha
    @item none
    @wait 400
    escrow (worry): Look. Between us. I was an accountant for thirty years. Do you know what an accountant's office sounds like? It doesn't.
    escrow: So I bought a hat, and a ship, and I said "arrr" to a room full of strangers, and they said it BACK.
    escrow: And last week she flew in through the porthole, glowing like a lamp, and sat on me. As if I was the sort of person things land on.
    - "She's still a duck."
      escrow (sad): I know she's a duck. I've got a certificate in counting. Let a man have his parrot.
    - "I had a chair. I understand."
      escrow (sad): Aye. I heard about the chair. I'm sorry, for what it's worth. I'd have put it at about nine gold.
    gloam: I need her. I can't tell you why. When I look at her I can nearly hear something.
    escrow: Then ye'll have to come and get her, ye LANDLUBBER! Sorry. It's nothing personal. It's the hat.
    @walk escrow 420 0 260
    @quake 6 500
    @sfx cannon`, 'boss'],
  'after-2': ['ruin', 2, `
    @party -200
    @at escrow 110 45 l
    @pose escrow sad
    @item duck
    @fade in 600
    escrow: Go on, then, Polly. Ye be free. Be a duck, if ye must.
    @sfx quack
    @wait 500
    > The duck looked at him for a while. Then she laid one warm, glowing egg in his hat, looked enormously pleased with herself, and left.
    @item egg
    @wait 700
    escrow (talk): In me HAT!
    @emote gloam dots
    @wait 600
    gloam: She... in his... you said she was a PARROT.
    @feel JOY
    @pose gloam cheer
    @hop gloam 3
    gloam (cheer): HA! He wore it! On his SHOULDER! It said QUACK, and he said, ha ha, he said it was BILINGUAL! HA HA HA HA!
    @emote fizz sweat
    fizz: Is he broken?
    @wait 500
    grudge: No. That is what it sounds like.
    @emote grudge tear
    @emote murmur note
    murmur: HMMM hm hmmm, hm HMMM!
    @hop gloop 2
    @wait 500
    @pose gloam -
    @item none
    gloam: Oh, dear. Oh, my ribs. There was somebody who laughed like a door coming off. She'd start, and I'd start because she had, and then we'd both be on the floor.
    gloam: She. It was a she.
    @face gloam l
    gloam: You're not going to say anything, are you?
    grudge: I am going to stand here, my lord, and be very happy, and say nothing whatever.
    @face gloam r
    gloam: Where's the egg?
    @at flaps 380 10 l
    @walk flaps 60 20 380
    flaps: The king's man took it! Just now! Snatched it right out of the hat! It's for his BREAKFAST!
    @emote gloam alarm
    gloam: For his WHAT?
    > JOY came back. And at the end of it, when the laughing stopped, he turned round to see whether she was laughing too.`],

  'before-3': ['throne', 3, `
    @prop throne 230 16 2
    @at aldous 230 22 l
    @party -240
    @item egg
    @fade in 600
    aldous: Oh. Hello. You're him. You're a great deal shorter than she said.
    gloam: That is my chair.
    aldous: It's a very good chair. We only sat down for a minute. That was... what day is it?
    gloam: Thursday.
    aldous (worry): Then it was nine days ago.
    @wait 400
    aldous: We've got a country. We think it's still out there. People come in and ask us things, and we can hear them perfectly well, and we just... don't mind.
    aldous: It's not unpleasant. It's like being a picture of somebody.
    @walk gloam 30 50 80
    gloam: Yes. That's what it's like.
    gloam: I know what that chair is, now. It isn't magic. It's only extremely comfortable, and nobody can come up behind you. Get out of it.
    aldous: We're waiting for our egg.
    @emote gloam alarm
    gloam: Not that egg.
    aldous: It's glowing. It'll be good for us. We've had a difficult week.
    gloam: Put down the spoon.
    aldous: You don't even know what's in it.
    gloam: No. But I've been hearing it since the Marches. It thumps, and ticks, and it laughs like a door coming off, and I've been so ANGRY, and so FRIGHTENED, and so...
    @pose gloam cast
    gloam (cast): Aldous. Please. Put. Down. The spoon.
    @wait 500
    aldous: ...She said you'd say please. Eventually.
    @emote gloam what
    aldous: Guards! Oh, dear. Sorry about this. We don't think we can get up.
    @item none
    @quake 8 500`, 'king'],
  'after-3': ['throne', 3, `
    @prop throne 230 16 2
    @party -210
    @at aldous 260 60 l
    @pose aldous dizzy
    @fade in 800
    > It was very quiet, the way a room is when it has just stopped being a fight.
    > The egg rolled across the floor, all by itself, and cracked against his foot.
    @item egg
    @wait 700
    @item needle
    @sfx tink
    > There was a needle in it, wrapped in a letter.
    @item letter
    gloam: I know that handwriting.
    @wait 700
    @song tea
    @fade out 700
    @gone aldous
    @clear throne
    @prop table 0 22 2
    @at wren -80 34 r
    @walk gloam 70 40 900
    @face gloam l
    @item none
    @fade in 900
    wren: Gloam, you ridiculous creature. If you're reading this, then somebody finally got you out of that chair.
    wren: Good. It took some arranging. I had to put it in the will. Clause nine! The lawyers were beside themselves.
    wren: I know where you put it. I watched you do it. You thought I was asleep.
    @wait 600
    wren: The needle in the egg, and the egg in the duck, and the duck in that poor hare. You were so careful. You had your tongue sticking out.
    wren: You said, "If it's going to do that every time I look at her, then I don't want it."
    @wait 900
    gloam: Wren.
    @feel GRIEF
    @pose gloam sulk
    @wait 900
    gloam: You came to kill me. You had that enormous sword. It was raining, and you said, "Have you got any tea?"
    gloam: And I said, "What's tea?"
    @wait 700
    gloam: You got old. I didn't know you were going to do that. Nobody told me. I kept thinking you'd stop.
    wren: Forty years, you great lump. Best mistake I ever made.
    wren: I'm not cross. I'd have given mine away too, if I'd had to be the one who stayed.
    wren: But I've been thinking about it, and I'm ninety, so I'm right. It isn't broken because it hurts. That's the noise it makes when it's working.
    @wait 700
    gloam: I left you out there. By the gate. I walked past you, Wren. I asked them who you WERE.
    @wait 1200
    wren: I expect you'll be blaming yourself by now. Stop it. I had the good half. I got to go first.
    @wait 900
    wren: So put it back, love. And then put the kettle on. Somebody will come. Somebody always does, you know. I did.
    @wait 800
    gloam: Don't go. There's only a bit of the letter left. I can see the bottom of the page.
    @wait 1000
    wren: Mind the step. Yours, for as long as it was, and all of what comes after. Wren.
    @wait 1200
    @item needle
    @wait 900
    > It went in like a splinter coming out.
    @feel LOVE
    @item none
    @fade out 1600
    @gone wren
    @wait 900
    @clear table
    @prop throne 230 16 2
    @at aldous 160 55 l
    @party -120
    @pose gloam sulk
    @fade in 1600
    > He wept then, for a hundred years, all at once. Nobody said anything. They sat down on the floor, as close as they could get.
    @wait 1200
    > And somewhere towards morning, he found that he had run out.
    @wait 700
    @pose gloam -
    @emote grudge tear
    grudge: Welcome home, my lord.
    gloam: You kept it to yourself for a hundred years.
    grudge: I'm a golem, my lord. We're very good at carrying things.
    @wait 500
    @hop fizz 1
    fizz: Why's everybody's face leaking? Mine's doing it too.
    gloam: It's all right, Fizz. It's supposed to.
    aldous: She was our great-grandmother. She used to tell us about you at bedtime. We thought she'd made you up.
    @walk gloam 70 55 80
    gloam: You've got her eyebrows.
    @emote aldous tear
    aldous: We're sorry about the castle. It's just that it's so big, and there was only one person in it.
    @wait 900
    @face gloam l
    @wait 500
    @face gloam r
    @item cup
    gloam: ...Do you take sugar?
    @wait 1200
    @item none
    > That evening he went down to the gate, in the rain, with two cups. He was gone for a long time.
    > He had a great deal to tell her.
    @wait 1200
    @fade out 2200`, 'tea'],

  // --- what the ruins remember ------------------------------------------------
  'ruin-0': ['ruin', 0, `
    @item cup
    fizz: My lord! There's a teaspoon in the wreckage! It's got a letter on it!
    gloam: They have looted our cutlery. What letter?
    fizz: It's a W!
    @emote grudge alarm
    gloam: There is no W in "Gloam".
    @item none
    grudge: It stands for "washing up", my lord.
    @wait 400
    gloam: ...That seems a very small spoon for washing up.`],
  'ruin-1': ['ruin', 0, `
    @item letter
    flaps: Here's a page out of the rent book! With your name on it, my lord!
    gloam: Then we shall see how much I owe.
    flaps: That's the funny thing. It says it's PAID. Ninety-nine years, all at once, up front.
    gloam: By whom?
    flaps: Just initials. W.A. And then it says, "That ought to be long enough. If it isn't, see clause nine."
    @wait 500
    @item none
    @face gloam l
    gloam: Grudge. Do we know a W.A.?
    @emote grudge sweat
    grudge: One meets so many people, my lord.
    gloam: I don't.`],
  'ruin-2': ['ruin', 1, `
    @item letter
    grudge: Nothing here, my lord. Only old paper. We should be getting on.
    gloam: You're standing on it.
    @emote grudge sweat
    @hop grudge 1
    gloam: "Received, one iron chest, with lock. For the keeping of one item, unspecified. The customer was crying and said it was the wind."
    gloam: It's signed.
    @wait 500
    gloam: That's my signature. That's my G.
    @pose gloam cast
    gloam (cast): I bought it MYSELF? What did I put in it?
    grudge: You asked me not to say, my lord. You were very clear, and very wet.
    @item none`],
  'ruin-3': ['ruin', 1, `
    @item cup
    flaps: This is the Appraiser's list! It's got our whole castle on it! "Rugs, nine. Spoons, four hundred. Demon lords, one, sitting."
    flaps: "Cups, two."
    flaps: And he's gone back and underlined it. "Cups, TWO. Occupants, ONE. Query this."
    @wait 500
    gloam: One of them is a spare.
    gloop: Gloop.
    grudge: Gloop says that the spare one is worn smooth, my lord. Where a thumb would go.
    @item none
    @wait 600
    gloam: Has it ever struck you that Gloop is rather observant?
    grudge: He has very little else to do with his face, my lord.`],
  'ruin-4': ['ruin', 2, `
    @item letter
    fizz: There's a bottle! With paper in it! Can I drink it?
    gloam: No. Give it here. It's a postcard. It has a picture of a donkey.
    > "Weather filthy. Sea enormous. You would hate it. There are gulls that steal your lunch, and I laughed so much I dropped the lot. Come NEXT year. Bring Grudge. W."
    @wait 700
    gloam: It's addressed to me.
    @item none
    grudge: You had it on the mantelpiece, my lord. For a long while.
    gloam: Did we go? The next year?
    @wait 700
    @emote grudge heart
    grudge: You were sick on the boat, my lord. She held your horns.`],
  'ruin-5': ['ruin', 2, `
    @item cup
    murmur: Hmm hm hmmm, hm hm. Hm?
    gloam: It always stops there. Why does it always stop there?
    murmur: Hm?
    @wait 500
    gloam: ...hmmm, hm.
    @emote murmur heart
    @hop murmur 2
    fizz: You KNOW it! He knows the END!
    gloam: I don't. I don't know it. It was just there, in my mouth.
    @item none
    grudge: It's what one hums while the kettle boils, my lord. It is exactly the right length.
    gloam: How would you know that?
    @wait 500
    grudge: I was generally holding the kettle.`],
  'ruin-6': ['ruin', 3, `
    @item letter
    flaps: They were using your portrait as a dartboard, my lord. The big one from the hall.
    gloam: The one with the scratched bit.
    flaps: It isn't scratched. Somebody painted over it. And the darts have knocked the paint off.
    @wait 700
    gloam: There's a hand. On my shoulder. There's a person in my picture, and she's pulling a face.
    gloam: I look...
    @wait 500
    @item none
    gloam: Grudge, who painted over it?
    grudge: You did, my lord. You did it with your eyes shut.`],
  'ruin-7': ['ruin', 3, `
    @item cup
    grudge: They found the cupboard, my lord. They got the lock off. But they've left everything in it.
    > Two cups. A red scarf. A sword far too big for whoever had carried it, used, from the look of it, mostly for toast.
    @wait 700
    gloam: She'd have been about so high.
    @emote grudge alarm
    grudge: My lord?
    gloam: I don't know. I just know where to put my hand.
    @wait 700
    @item none
    gloam: I'm nearly there, aren't I? I'm nearly at something. And I don't think I'm going to like it.
    grudge: No, my lord. But I think you're going to be glad.`],

  // --- by the fire, after a defeat ---------------------------------------------
  'fire-1': ['camp', 0, `
    @party -120
    @fade in 700
    gloam (sulk): We lost.
    grudge: We are between victories, my lord.
    fizz: I landed in a DUCKPOND! Can we do it again tomorrow?
    gloam: I don't see why I want that chair so much. I'm not enjoying wanting it. I just can't seem to put it down.
    grudge: You haven't got out of it in a century, my lord. It may be habit.
    gloam: What did I do before the chair?
    @wait 700
    @emote grudge dots
    grudge: You stood about more, my lord.`, 'tea'],
  'fire-2': ['camp', 0, `
    @party -120
    @fade in 700
    @emote murmur note
    murmur: Hmm hm hmmm, hm hm.
    gloam: What IS that? It's been humming it for as long as I can remember.
    grudge: An old tea song, my lord.
    gloam: I don't drink tea.
    grudge: No, my lord.
    @wait 600
    grudge: Not any more.
    @emote gloam what`, 'tea'],
  'fire-3': ['camp', 0, `
    @party -120
    @fade in 700
    flaps: D'you know what they say about you in the taverns? "You can't beat a giant who's got no heart in him."
    gloam: I'm not a giant.
    flaps: They were very kind about that.
    gloam: And I lose constantly.
    flaps: They were less kind about that.
    @wait 500
    gloam: Why would they say I've no heart?
    @emote grudge sweat
    grudge: Figure of speech, my lord. Is anybody else's log a bit damp?`, 'tea'],
  'fire-4': ['camp', 0, `
    @party -120
    @fade in 700
    gloop: Gloop?
    grudge: Gloop would like to know why there are two cups in the locked cupboard.
    gloam: One is spare.
    gloop: Gloop.
    grudge: He says you've got four hundred spoons, and you never locked those up.
    @wait 700
    gloam: ...Tell Gloop it is past his bedtime.
    gloop: Gloop.
    grudge: He says that it's past yours too, my lord. By about a hundred years.`, 'tea'],
  'fire-5': ['camp', 0, `
    @party -120
    @fade in 700
    grudge: The first hero who ever came to slay you had a very big sword, my lord. She could hardly lift it.
    @fade out 500
    @at young 200 50 l
    @fade in 500
    young: Hello? It's absolutely POURING out here. Are you the monster? Can I come in?
    @fade out 500
    @gone young
    @fade in 500
    gloam: And I ate her.
    grudge: She asked if there was any tea. And you said, "What is tea?" And she put down the sword, and showed you.
    gloam: And then what?
    @wait 600
    grudge: And then she stayed for forty years, my lord.
    @emote gloam dots`, 'tea'],
  'fire-6': ['camp', 1, `
    @party -120
    @fade in 700
    gloam: What was her name?
    grudge: You made me promise never to say it.
    gloam: Why would I do a thing like that?
    grudge: You said that it hurt. And then in the morning you said nothing hurt at all, and you sat down.
    @wait 700
    grudge: I have hated that chair for a hundred years, my lord. I polished it every day, and I have never liked it once.
    @wait 500
    gloam: ...You might have said.
    grudge: I'm saying it now, my lord. It has taken me a while to work up to.`, 'tea'],
  'fire-7': ['camp', 2, `
    @party -120
    @fade in 700
    fizz: If you had a heart, and you didn't want it any more, where would you PUT it?
    grudge: In the old stories? In a needle. In an egg. In a duck. In a hare. In an iron chest.
    @hop fizz 2
    fizz: That's so SILLY! Who'd do THAT?
    @wait 900
    > Nobody looked at Lord Gloam. It took them some effort.
    @wait 500
    gloam: ...It would keep it very safe.
    grudge: Yes, my lord. It did.`, 'tea'],
  'fire-8': ['camp', 3, `
    @party -120
    @fade in 700
    gloam: Suppose I get it all back, Grudge. Every bit. And it's awful.
    grudge: Then it will be awful, my lord, and we will be there. We're very throwable. We are also quite loyal.
    gloop: Gloop.
    grudge: Gloop says that he'd like that in writing.
    @wait 500
    fizz: Can I be thrown FIRST tomorrow?
    gloam: Yes, Fizz. You can be thrown first.
    @emote fizz heart`, 'tea'],
  'late-1': ['camp', 0, `
    @party -120
    @at aldous 170 50 l
    @fade in 700
    aldous: We brought blankets. Are we allowed to sit on this side?
    gloam: You evicted me four hours ago.
    aldous: Yes, we thought it went very well. Same again tomorrow?
    @wait 400
    gloam: Budge up, Gloop. The king wants to sit down.`, 'tea'],
  'late-2': ['camp', 1, `
    @party -120
    @fade in 700
    gloam: I was sad today, Grudge. Only for a bit. At about four o'clock.
    grudge: I'm sorry to hear it, my lord. And now?
    gloam: Now it's about seven.
    @pose gloam cheer
    grudge: So it is, my lord.`, 'tea'],
  'late-3': ['camp', 2, `
    @party -120
    @fade in 700
    murmur: Hmm hm hmmm, hm hm.
    gloam: You've got the third note wrong. She always went UP. She thought it was the tune.
    murmur: Hmm hm HMMM, hm hm!
    @emote gloam heart
    gloam: There she is.`, 'tea'],

  // --- coming home again -------------------------------------------------------
  'win-2': ['throne', 3, `
    @prop throne 230 16 2
    @party -120
    @at aldous 150 55 l
    @fade in 700
    aldous: You let yourself be evicted again. On purpose. We saw you hold the door open.
    gloam: Nobody came round all winter. And the bailiff had already ordered the hats.
    aldous: Everybody wanted to come back. Sir Reginald's bought a new lunchbox. He checked it for rabbits.
    gloam (cheer): Then we'll do it every year. Clause ten. Write that down.`, 'tea'],
  'win-3': ['throne', 3, `
    @prop throne 230 16 2
    @party -120
    @at bailiff 160 55 l
    @fade in 700
    bailiff: I've been through the archives, my lord. There's a note pinned to clause nine. It says, "He'll pretend he doesn't mind."
    gloam: I did mind.
    bailiff: There's a second note. It says, "He'll say that, too. Give him a biscuit."
    @item cup
    @wait 500
    bailiff: ...So I've brought a biscuit.`, 'tea'],
  'win-4': ['throne', 3, `
    @prop throne 230 16 2
    @party -120
    @at aldous 150 55 l
    @fade in 700
    aldous: What was she like? When she wasn't anybody's great-grandmother?
    gloam: Loud. Wrong about biscuits. She cheated at cards, and she always told you afterwards, because she couldn't stand it.
    @wait 500
    gloam: She came all that way to kill me, and the first thing she did was ask if I'd eaten.
    aldous: And had you?
    @wait 900
    gloam: Not with anybody. No.`, 'tea'],
};

export type SceneId = string;
export const SCENES: Record<SceneId, StoryScene> = Object.fromEntries(Object.entries(SOURCE).map(([id, [set, region, text, song]]) => [id, { set, region, song, steps: parse(text) }]));

/** The scenes in the order they are kept in the codex. */
export const MEMORIES: { id: SceneId; icon: string; name: string }[] = [
  { id: 'home', icon: 'lord-blink', name: 'A HUNDRED YEARS OF TUESDAYS' }, { id: 'prologue', icon: 'bailiff-idle', name: 'TWO HOOKS, ONE TOWEL' }, { id: 'gate', icon: 'lord-sulk', name: 'FROM THIS SIDE' },
  { id: 'region-0', icon: 'bat-idle', name: 'FORTY-ONE TOLLBOOTHS' }, { id: 'ruin-0', icon: 'imp-idle', name: 'WASHING UP' }, { id: 'ruin-1', icon: 'keep-letter', name: 'PAID IN FULL' }, { id: 'before-0', icon: 'reginald-idle', name: 'THE LUNCHBOX' }, { id: 'after-0', icon: 'keep-chest', name: 'ANGER' },
  { id: 'region-1', icon: 'bat-fly', name: 'THEY COUNTED ME TWICE' }, { id: 'ruin-2', icon: 'golem-hurt', name: 'THAT IS MY G' }, { id: 'ruin-3', icon: 'keep-cup', name: 'CUPS, TWO' }, { id: 'before-1', icon: 'archmage-idle', name: 'LOT FORTY' }, { id: 'after-1', icon: 'keep-hare', name: 'FEAR' },
  { id: 'region-2', icon: 'bat-happy', name: 'HOLD ON TO SOMETHING' }, { id: 'ruin-4', icon: 'keep-letter', name: 'A PICTURE OF A DONKEY' }, { id: 'ruin-5', icon: 'ghost-happy', name: 'WHILE THE KETTLE BOILS' }, { id: 'before-2', icon: 'captain-idle', name: 'BILINGUAL' }, { id: 'after-2', icon: 'keep-duck', name: 'JOY' },
  { id: 'region-3', icon: 'ghost-idle', name: 'NEW CURTAINS' }, { id: 'ruin-6', icon: 'lord-idle', name: 'WITH YOUR EYES SHUT' }, { id: 'ruin-7', icon: 'keep-cup', name: 'ABOUT SO HIGH' }, { id: 'before-3', icon: 'king-idle', name: 'PUT DOWN THE SPOON' }, { id: 'after-3', icon: 'keep-needle', name: 'CLAUSE NINE' },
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
