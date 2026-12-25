/** Everybody you can stop and talk to on the road, and everything you can stop and look at. "them" is whoever is being spoken to. */
import type { Scenery } from '../art/world';
import type { FoeKind } from '../sim/defs';

export interface Folk { key: string; name: string; pitch: number; text: string; /** How many feelings must be back, and the most there may be. */ needs?: number; until?: number }

export const FOLK: Folk[][] = [
  [ // the Toll Marches
    { key: 'cook', name: 'A farmer in an apron', pitch: 180, text: `
      them: Morning. If you've come about the toll, I've paid it. If you've come about the other toll, I've paid that as well.
      gloam: I am a demon lord.
      them: Is there a toll for that?
      gloam: No.
      them: Give it a week.` },
    { key: 'squire', name: 'A boy with a bucket', pitch: 520, text: `
      them: Are you the one who throws the monsters?
      gloam: I am.
      them: One of them landed in our barn. It said sorry to every cow.
      @emote fizz heart
      fizz: They were NICE cows!` },
    { key: 'bard', name: 'A travelling bard', pitch: 330, text: `
      them: I'm writing a ballad about you. What rhymes with "Gloam"?
      gloam: "Home".
      @wait 500
      them: ...Well, now it's sad.` },
    { key: 'priest', name: 'A roadside vicar', pitch: 250, text: `
      them: I'm collecting for the church roof.
      gloam: What happened to it?
      them: You did.
      - Leave a coin.
        grudge: I'll put it under "roofs", my lord. We have a page for it now.
      - Apologise.
        gloam: I'm... is it "sorry"? I haven't said it for some time.
        them: It's a good first go.` },
    { key: 'goose', name: 'A goose', pitch: 600, text: `
      them: HONK.
      gloam: I beg your pardon?
      them: Honk.
      @emote grudge alarm
      grudge: I'd let it have the road, my lord.` },
    { key: 'engineer', name: 'A tollbooth inspector', pitch: 230, text: `
      them: Booth nineteen charges you for looking at booth twenty. It's a beautiful system. You can't get out of it.
      gloam: Then how do you get home?
      @wait 600
      them: ...I've been meaning to ask somebody that.` },
    { key: 'taxman', name: 'A man with a briefcase', pitch: 210, needs: 1, text: `
      them: You're in a good mood.
      gloam (cast): I am FURIOUS.
      them: Yes. You look well on it. Last month you just looked like a coat somebody had hung up.` },
  ],
  [ // the Frozen Audit
    { key: 'priest', name: 'A snow counter', pitch: 260, text: `
      them: Four million, and six. Four million, and seven.
      fizz: What are you counting?
      them: Snowflakes. Four million, and...
      @wait 600
      them: One.` },
    { key: 'taxman', name: 'An auditor', pitch: 200, text: `
      them: We've finished counting the trees. We are now counting the trees again, in case one of them was lying.
      gloam: Has one ever lied?
      them: There was a hatstand once. It was a very difficult week.` },
    { key: 'cook', name: 'A soup seller', pitch: 170, text: `
      them: Soup! It's mostly hot!
      gloam: What's it made of?
      them: I just told you.` },
    { key: 'bombardier', name: 'A lost gunner', pitch: 280, text: `
      them: Do you know what happens to gunpowder when it's this cold? Nothing. Nothing happens to it.
      them: I've never been so relaxed in my life.` },
    { key: 'squire', name: 'A very cold squire', pitch: 500, text: `
      them: They gave us all f-f-forms to fill in if we wanted a c-c-coat.
      gloam: And did you?
      them: You need a c-c-coat to get to the office.
      - Send Fizz over.
        fizz: Hold still! I'm VERY good at this!
        @walk fizz 60 60 200
        them: Oh. Oh, that's lovely. Is my s-sleeve on fire?
        fizz: Only a BIT!
      - Wish him luck.
        gloam: Jump up and down. My staff swear by it.` },
    { key: 'mage', name: 'A junior wizard', pitch: 310, text: `
      them: The Appraiser says that everything's got a price. He put a ticket on my cat.
      gloam: How much?
      them: Nineteen gold. I told him he was wrong, and he said, "Prove it," and I just... held the cat.
      @wait 500
      them: He went rather quiet, after that.` },
    { key: 'goose', name: 'A goose in a scarf', pitch: 600, needs: 1, text: `
      them: Honk.
      gloam (cast): I am NOT in the mood!
      them: ...honk.
      @wait 500
      gloam: No. No, you're right. That was uncalled for.` },
    { key: 'bard', name: 'A bard with a cold', pitch: 320, text: `
      them: I'b writing a ballad about the sdow.
      gloam: How does it go?
      them: "Sdow, sdow, sdow." It deeds a chorus.` },
  ],
  [ // the Gilded Coast
    { key: 'cook', name: 'A fishwife', pitch: 340, text: `
      them: Fresh fish! Fell out of the sky this morning!
      gloam: Fish don't fall out of the sky.
      them: They do if there's a ship up there with a hole in it, my love.` },
    { key: 'bombardier', name: 'A happy gunner', pitch: 290, text: `
      them: WHAT?
      gloam: I didn't say anything.
      them: THURSDAY!` },
    { key: 'engineer', name: 'A dockyard engineer', pitch: 220, text: `
      them: The captain asked if I could make a ship fly. And I said, "No." And he said, "What if you had a lot of balloons?"
      them: And do you know, nobody had ever asked me it that way before.` },
    { key: 'jester', name: 'A pirate, technically', pitch: 420, text: `
      them: I was in the accounts department with him, you know. Thirty years, two desks apart. He never said a word.
      them: Then one day he comes in wearing a hat and says, "Who here's ever seen the sea?" And we all just stood up.` },
    { key: 'goose', name: 'A goose in a pirate hat', pitch: 600, text: `
      them: Hoarrrnk.
      gloam: They've got to the geese.` },
    { key: 'squire', name: 'A cabin boy', pitch: 510, text: `
      them: The captain lets everybody be a parrot on Fridays.
      fizz: My lord. My lord. MY LORD.
      gloam: No, Fizz.` },
    { key: 'priest', name: 'A lighthouse keeper', pitch: 190, needs: 1, text: `
      them: There used to be a woman who came every summer. Old red scarf. She'd sit on that wall and talk to somebody who wasn't there.
      @emote grudge dots
      them: "You'd hate this," she'd say. "Look at that gull. You'd absolutely hate it." And then she'd laugh.
      @wait 600
      gloam: What did it sound like? The laugh?
      them: Like something heavy falling downstairs.` },
    { key: 'paladin', name: 'A knight on holiday', pitch: 270, text: `
      them: I came here to get away from you.
      gloam: How is it going?
      them: Well, it WAS going very nicely.` },
  ],
  [ // your own castle
    { key: 'cook', name: 'The new cook', pitch: 180, text: `
      them: You're him! I found your recipe book. It's just the one page, and it says "nothing, thank you".
      gloam: That was a bad century.
      them: There's an older one behind it. In different writing. Somebody was VERY keen on toast.` },
    { key: 'engineer', name: 'A decorator', pitch: 230, text: `
      them: We've done the lot in a warm grey. The king said he wanted it to feel lived in.
      gloam: And does it?
      them: I'll be honest with you, sir. I don't think it was the paint.` },
    { key: 'paladin', name: 'A royal guard', pitch: 260, text: `
      them: His Majesty hasn't got up for a week. He used to do the rounds with us at night. He knew all our names.
      gloam: Does he still?
      them: He says them. It isn't the same.` },
    { key: 'jester', name: 'The royal jester', pitch: 410, text: `
      them: I told him the one about the bishop and the wheelbarrow. NOTHING. He said, "Yes, that's funny." SAID it!
      them: Do you know what that does to a person?` },
    { key: 'squire', name: 'A page boy', pitch: 530, text: `
      them: There's a ghost in the east wing that hums.
      murmur: Hm?
      them: ...It's that one. It's that one there.` },
    { key: 'goose', name: 'A royal goose', pitch: 600, text: `
      them: Honk.
      grudge: That one has a title, my lord. You ought to bow.
      @wait 400
      gloam: ...Your Grace.` },
    { key: 'bard', name: 'The bard again', pitch: 330, text: `
      them: I've finished the ballad! It's about a demon lord who doesn't feel a thing, and he goes round knocking down everybody's houses.
      gloam: How does it end?
      them: I was sort of hoping you'd know.` },
    { key: 'priest', name: 'The castle gardener', pitch: 240, needs: 2, text: `
      them: I put roses on the grave, down by the wall. I didn't know whose it was, but somebody had kept the weeds off it for a hundred years.
      @emote grudge sweat
      gloam: ...Grudge?
      grudge: I like to garden, my lord.` },
  ],
];

/** The sentry at the gate. The last word is always a fight. */
export const GUARDS: string[][] = [
  [
    `them: Halt! Who goes there?
     gloam: The previous owner.
     them: Of what?
     gloam: All of it.
     them: ...I'll have to ask somebody.`,
    `them: You can't park that catapult there!
     gloam: I'm not parking it.
     them: Oh, good. Then what are you...
     @emote them alarm
     them: Oh.`,
    `them: State your business!
     gloam: Demolition.
     them: Have you got an appointment?
     - "Yes."
       them: It isn't in the book! I'm not falling for that again! TO THE WALLS!
     - "No."
       them: Then you can jolly well go away and make one! TO THE WALLS!`,
    `fizz: Hello! We're going to knock your house down!
     them: Do you mind? We've only just got the shelves up.
     gloam: Were they my shelves?
     @wait 500
     them: ...TO THE WALLS!`,
    `them: We've been told about you. We're not to talk to you, look at you, or stand downwind.
     gloop: Gloop.
     them: What did it say?
     grudge: He says you have a kind face. He's going to try to miss it.`,
    `them: There's a toll to attack this fortress. It's two gold.
     gloam: And what if I don't pay?
     them: Then I'm afraid you can't attack it.
     @wait 700
     gloam: Fizz, get in the catapult.`,
  ],
  [
    `them: Name?
     gloam: Gloam.
     them: Purpose of visit?
     gloam: Rage.
     them: Is that business, or pleasure?
     gloam (cast): I am STARTING to find OUT!`,
    `them: Before you attack, could you sign here, here, and here?
     gloam: What is it?
     them: It says that you were never here.
     gloam: And what happens if I don't sign it?
     them: Then I shall have to start the form again. TO THE BATTLEMENTS!`,
    `them: Mind the floor! It's just been counted!
     fizz: What if we count it from the SKY?
     them: You'd need a permit to...
     @emote them alarm
     them: Oh, no. You're THEM.`,
    `them: It says here that you've been written off.
     gloam: Then this should come as a nice surprise.`,
    `them: Those are our rugs! We've got receipts!
     gloam (cast): I have FOOTPRINTS in those rugs!
     them: Yes. We took eight gold off for that.`,
    `them: H-halt. It's t-too cold for this. C-couldn't you come back in s-spring?
     gloam: I'm told that being thrown about keeps you warm.
     them: By wh-who?
     gloam: Them.
     @hop fizz 2`,
  ],
  [
    `them: Ahoy! Ye'll never take us... hang on. I had this.
     them: ...alive?
     gloam: You're doing very well.
     them: Thank ye. It's me first week.`,
    `them: Stay back! This whole place is full of gunpowder!
     gloam: Isn't that dangerous?
     them: It's EXTREMELY... why's the little red one smiling?`,
    `gloam: I want everybody inside to put on a hat. And hold on to a railing. And bend at the knees.
     them: Are you... attacking us?
     gloam (sulk): I'm trying to do it SAFELY.`,
    `them: That be far enough! We have the high ground!
     gloam: You do for now.`,
    `them: Do ye have any idea how long this took to build?
     gloam: Is anybody in there afraid of heights?
     them: Only Nigel.
     gloam: Tell Nigel to come down first. I'll wait.
     @wait 700
     them: He says thank ye very much. TO THE GUNS!`,
    `them: Captain says I'm to say "arrr" to anybody who comes up the road.
     gloam: Go on, then.
     them: ...I feel silly now.`,
  ],
  [
    `them: You can't come in. It's a castle. There's a dress code.
     gloam: I wrote the dress code.
     them: Then you'll know about the cape.
     @wait 500
     gloam: ...What's wrong with the cape?`,
    `gloam: That's my door knocker. That's my DOOR.
     them: It sticks a bit, in wet weather.
     gloam: I know. You have to lift it.
     @wait 600
     them: ...Oh, that's much better. Sorry about this. TO THE TOWERS!`,
    `them: We heard you laughing, from up on the wall.
     gloam: Yes. I'm told it carries.
     them: It was nice. The king doesn't, any more. Um. TO THE TOWERS, I suppose.`,
    `them: Halt, in the name of the king!
     gloam: How is he?
     @wait 500
     them: Not very well, to be honest. He just sits there.
     gloam: I know. That's why I'm coming in.`,
    `them: Nine hundred years, and you never once repainted that tower.
     gloam: Are you going to say you like it?
     them: I was, actually.
     gloam: Then I'm sorry about what happens next.`,
  ],
];
/** Outside the bigger, nastier places. */
export const ELITES: string[] = [
  `them: This is the good fortress. The one they put on the postcards.
   gloam: Then I hope that you've sold plenty of postcards.`,
  `flaps: This is a big one, my lord. They've got a relic in there. I saw it through the window. And then somebody drew the curtain, and then somebody SHOT the curtain.
   them: You there! Clear off! We don't want any!
   gloam: Nobody ever does. That's what makes it a siege.`,
  `them: You've knocked over some sheds, and you think you're ready for US?
   gloop: Gloop.
   grudge: Gloop says that he was in one of those sheds, and he'll thank you to be civil.`,
  `them: Our walls are twice as thick as anybody else's.
   gloam: And your heads?
   @wait 500
   them: ...Also twice as thick. We're very well protected.`,
];
/** When you already know the landlord. */
export const REMATCH: string[] = [
  `them: You again! Splendid! I've oiled the knees!
   gloam: You're looking well, Reginald.
   them: New lunchbox! Doesn't thump at all! Shall we?`,
  `them: Ah. It's you. I've revised my estimate.
   gloam: Upwards?
   them: Considerably. It's been most upsetting. En garde.`,
  `them: Arrr! And good mornin' to ye!
   gloam: Where's Polly?
   them: She visits. Weekends, mostly. MAN THE GUNS! Lovely to see ye!`,
  `them: We've had the chair re-stuffed. With gravel, like you said.
   gloam: And how is it?
   them: We can hardly sit in it for ten minutes. It's wonderful. Shall we do the fight?`,
];

/** People who have just been evicted, standing about with their bags. */
export const EVICTED: Record<'any' | 0 | 1 | 2 | 3, string[]> = {
  any: [
    `them: Well. That was my house.
     gloam: It was very well made.
     them: Do you think so? That's nice. Nobody ever says.`,
    `them: I was in the bath!
     @emote gloam dots
     gloam: ...Yes. I'm familiar with that one.`,
    `them: My mother told me. "Get a nice job in a castle," she said. "It's indoors."`,
    `them: I flew! Did you see? I went right over the wall!
     fizz: Isn't it GOOD?
     them: It's quite good!`,
    `them: Is it all right if I just sit here for a bit?
     gloam: Take as long as you need. I'm told that a hundred years is too long.`,
    `them: Nine years I've been afraid of that chandelier. Nine years. And it was the FLOOR that went.`,
    `them: Honestly? I never liked the wallpaper.`,
  ],
  0: [`them: I suppose I'll go home, then. Do I have to pay the toll?
     gloam: I knocked the booth down.
     them: ...All forty-one?
     gloam: I'm getting to it.`],
  1: [`them: Forty years of paperwork, all over that field.
     gloam: I'm sorry.
     them: Don't be. Look at it go. It's like snow.`],
  2: [`them: Arrr. I mean, ow. I mean... can I stop doing the voice now?
     gloam: Do you want to?
     @wait 500
     them: ...Not really. Arrr!`],
  3: [`them: Are you going to help him? The king?
     gloam: I'm going to throw five monsters at him.
     them: Yes. But apart from that.
     @wait 600
     gloam: Yes.`],
};

/** Passing remarks from the party, when you stop to talk to one of them. */
export const PARTY_TALK: Record<'grudge' | 'fizz' | 'murmur' | 'gloop' | 'flaps', { needs: number; until: number; text: string }[]> = {
  grudge: [
    { needs: 0, until: 0, text: `grudge: Are you warm enough, my lord?
      gloam: I don't know. How would I tell?
      grudge: ...I'll fetch the scarf.` },
    { needs: 0, until: 0, text: `grudge: I have kept your castle for six hundred years, my lord. It is very odd to see it from the front.` },
    { needs: 1, until: 1, text: `gloam (cast): Why is everything so UPHILL?
      grudge: I've often wondered, my lord. Do go on. It's a pleasure to hear you complain.` },
    { needs: 1, until: 2, text: `gloam: You're hiding something from me.
      grudge: Several things, my lord. One of them is a cake.` },
    { needs: 2, until: 2, text: `gloam: You'd tell me if you were chipped, wouldn't you?
      grudge: I'm made of rock, my lord. I'm mostly chips.
      gloam: That isn't a no.` },
    { needs: 3, until: 3, text: `grudge: You were whistling just now, my lord.
      gloam: Was I? What was it?
      @wait 500
      grudge: I couldn't say. But it was in tune, and it used not to be.` },
    { needs: 4, until: 9, text: `gloam: Did you mind it? All those years, with only me?
      grudge: You were never very much trouble, my lord. That was what I minded.` },
  ],
  fizz: [
    { needs: 0, until: 0, text: `fizz: I landed in a chimney! It was the BEST chimney!
      gloam: What was good about it?
      fizz: I was IN it!` },
    { needs: 0, until: 9, text: `fizz: If I explode POLITELY, does it still count?
      grudge: We've discussed this.` },
    { needs: 1, until: 9, text: `fizz: When I'm at the very top, before I come down, it all goes quiet, and I can see EVERYTHING. That's my favourite.
      gloam: What do you see?
      fizz: Mostly the thing I'm going to hit!` },
    { needs: 2, until: 9, text: `fizz: You put a CUSHION in the catapult!
      gloam: It's for the lumbar support.
      fizz: I haven't GOT a lumbar!
      gloam: Well, you're not going to lose it on my watch.` },
    { needs: 3, until: 9, text: `fizz: Do the laugh! Do the laugh again!
      gloam: I can't do it on purpose, Fizz.
      fizz: "It's a PARROT."
      @hop gloam 1
      gloam (cheer): HA! Oh, that isn't fair.` },
  ],
  murmur: [
    { needs: 0, until: 9, text: `@emote murmur note
      murmur: Hmm hm hmmm, hm hm...
      gloam: You're always stopping there.
      murmur: Hm?` },
    { needs: 0, until: 1, text: `murmur: Hm.
      gloam: Quite.` },
    { needs: 2, until: 9, text: `murmur: Hm hm?
      gloam: I'm all right. Are you all right? You went straight through a wall yesterday.
      murmur: Hmmm!
      gloam: I know that's what you do. I still don't like watching it.` },
    { needs: 4, until: 9, text: `murmur: Hmm hm hmmm, hm hm...
      gloam: ...hmmm, hm.
      @emote murmur heart
      @emote gloam note` },
  ],
  gloop: [
    { needs: 0, until: 9, text: `gloop: Gloop.
      grudge: Gloop wishes it to be known that he isn't "missing a bit".
      gloam: Who said that he was?
      gloop: Gloop.
      grudge: He'd rather not name names, my lord. But he's looking at Flaps.` },
    { needs: 0, until: 9, text: `gloop: Gloop, gloop. Gloop.
      @wait 500
      grudge: ...I'm not going to translate that one, my lord.` },
    { needs: 1, until: 9, text: `gloop: Gloop.
      grudge: He asks whether you have ever really looked at a puddle.
      gloam: I can't say that I have.
      gloop: Gloop.
      grudge: He says they're generally somebody's cousin.` },
    { needs: 3, until: 9, text: `gloam: Gloop.
      @emote gloop alarm
      gloop: Gloop?
      gloam: Gloop gloop.
      @hop gloop 2
      grudge: Your accent's coming along beautifully, my lord. You've just proposed to him.` },
  ],
  flaps: [
    { needs: 0, until: 9, text: `flaps: They've got a goose up ahead, my lord. A PROFESSIONAL one.` },
    { needs: 0, until: 9, text: `flaps: I've had a look at the next one. It's big, it's pointy, and there's somebody on the roof having a sandwich.
      gloam: What sort of sandwich?
      flaps: I'll go back.` },
    { needs: 1, until: 9, text: `flaps: They're singing about you in the taverns now.
      gloam: Is it flattering?
      flaps: It's got a lot of verses about the cape.` },
    { needs: 2, until: 9, text: `flaps: You asked me yesterday if I'd eaten.
      gloam: And had you?
      flaps: I'd had a moth. But I kept thinking about it. Nobody's ever asked.` },
  ],
};

/** What there is to say about things. The first line that fits the place is used. */
export const LOOKS: Partial<Record<Scenery, string[]>> = {
  oak: ['> It is an oak. Somebody has carved a heart in it, and then crossed it out, and then carved it again.', `gloam: How old is this tree?
    grudge: You planted it, my lord. For a bet.`],
  maple: ['> The leaves are red. They are not going anywhere in particular.'],
  bush: ['> There is a bird in it, pretending there isn\'t.', '> A bush. It has seen things, and it has kept them to itself.'],
  hay: [`fizz: Can I LAND in it?
    gloam: You aren't in the air.
    fizz: Not YET!`],
  fence: ['> It is a fence. It keeps the field in.'],
  cottage: ['> There is a sign on the door. "Leaving: 1 gold. Coming home: 1 gold. Just looking out of the window: ask."', `gloam: It's a very small house.
    grudge: There are seven people living in it, my lord. You can hear them all laughing.
    @wait 500
    gloam: ...It's still a very small house.`],
  windmill: ['> It goes round and round. The miller says that it is not for anything. He just likes to know that something is.', '> There is a note on the windmill: "PLEASE DO NOT THROW THINGS AT THIS."'],
  waterfall: [`gloam: Who left that on?
    grudge: It's a waterfall, my lord.
    gloam: Well, somebody should turn it off.`, '> The water has been falling all this time, and it has never once hurt itself.'],
  scarecrow: [`gloam: You there! Stand up straight!
    > It does not. You have to admire that.`, '> It has your old hat on.'],
  booth: ['> "TOLL. Two gold. No change given. No excuses. No geese."', '> The window is shut. A sign says: "Back in five minutes. Waiting: 1 gold."'],
  well: ['> You drop in a pebble. After a while, somebody says "ow".'],
  cart: ['> Turnips. Most of them have been stamped "PAID".'],
  pine: ['> A pine tree. There is a tag on it: "TREE, 1 (ONE)."', '> It is wearing more snow than it needs.'],
  snowman: [`> The snowman has a ticket on it. "Two gold. Will not keep."
    @emote gloam anger
    gloam: Everything does not need a TICKET.`, '> Its smile is made of buttons. They are from your good coat.'],
  icicle: ['> You can see somebody in the ice, pulling a face. It takes you a moment to realise.'],
  frozenfall: ['> A waterfall, stopped halfway through a sentence.', `gloam: It just stopped?
    grudge: One very cold night, my lord. It'll start again. They do.`],
  cabinet: ['> Drawer one: "Snow, by weight." Drawer two: "Snow, by feeling." Drawer three is locked.', '> A folder marked "GLOAM, LORD". It says: "Assets: one chair. Dependants: none known. (See cupboard.)"'],
  igloo: ['> Somebody has put a doormat outside. It says "OH, IT\'S YOU".'],
  penguin: ['> It is a penguin. It is dressed better than you are, and it knows.', `> The penguin looks at Gloop. Gloop looks at the penguin.
    gloop: Gloop.
    > The penguin nods.`],
  crates: ['> "THIS WAY UP." It is not.', '> The label reads "PLUNDER (misc.)", in very tidy handwriting.'],
  barrel: ['> It says "NOT GUNPOWDER". The "NOT" is in different paint.', `fizz: Can I sniff it?
    gloam: No.
    fizz: Can I sniff it from FURTHER AWAY?`],
  lamp: ['> A street lamp. A moth is telling it all its problems.'],
  boat: ['> The boat is called "PETTY CASH".', '> "SEA VIEWS," says a sign on the mast. "Weather permitting. Sea permitting."'],
  lighthouse: ['> The light goes round. For a moment it lights up everybody\'s face, and then it goes on to somebody else.'],
  cannon: ['> There is a nest in it. The gunners have been told to use the other one.'],
  stall: ['> Fish. They look as if they were about to say something.'],
  anchor: ['> An anchor. It has been put here to stop the town from floating off.'],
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
  mailbox: ['> There is a letter inside, addressed to "Whoever Is Knocking Everything Down". It is an invitation to supper.'],
  luggage: ['> Your suitcase. Grudge has packed it with nine cravats and a kettle.'],
  sign: ['> The road goes on.'],
  tent: ['> A tent. It has been folded by somebody who hates tents.'],
  rubble: ['> This used to be something. It is a lot easier to see the hills now.'],
  wagon: ['> "MOSS TUPPENCE. Purveyor of Things. No Questions, No Refunds, No Tuesdays."'],
  // The hall, in the beginning.
  throne: [`> The chair. The cushion has a dent in it exactly the shape of a hundred years.
    gloam: It's still warm.`],
  column: ['> It holds up the roof. Nobody has ever thanked it.'],
  window: ['> It is dark outside. You can see your own reflection, and then you can see through it.', `> Far away, there are lights coming up the road.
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
  door: ['> The bathroom.'],
};

/** In the hall, before any of it started. */
export const HALL: Record<'grudge' | 'fizz' | 'murmur' | 'gloop' | 'flaps', string> = {
  grudge: `grudge: Straight on to the end, my lord. Past the cupboard.
    @wait 500
    grudge: There is no need to look at the cupboard.`,
  fizz: `fizz: You're up! You walked over HERE! To ME!
    gloam: You were in the way.
    fizz: I know! I've stood here every day in case!`,
  murmur: `@emote murmur note
    murmur: Hmm hm hmmm, hm hm...
    > It always stops at the same place, like somebody leaving a room.`,
  gloop: `gloop: Gloop.
    gloam: Yes. I expect so.
    > You have no idea what he said. You have never asked. He says it to you every night, all the same.`,
  flaps: `flaps: My lord, there's people on the road. With lanterns. They're coming here.
    gloam: Nobody comes here.
    flaps: No, my lord. That's what I thought. Shall I shut the gate?
    gloam: If you like.
    flaps: ...You're supposed to say yes.`,
};

/** Moss Tuppence, whose cart is always just round the corner. */
export const PEDDLER: string[] = [
  `moss: Psst. You look like somebody who's lost a castle.
    gloam: Is it that obvious?
    moss: You keep reaching for a door that isn't there. Come and have a look. I've got just the thing.`,
  `moss: Well, well. Still walking, are we?
    gloam: How did you get here before us?
    moss: I didn't. You're just very slow. Now, what'll it be?`,
  `moss: Everything on this cart fell off the back of another cart.
    grudge: I recognise that lamp.
    moss: No, you don't.`,
  `moss: My customers include four knights, a bishop, and a duck.
    gloam: What did the duck want?
    moss: Same as you do, my love. Somewhere safe.`,
];
export const CAMPSITE: string[] = [
  `grudge: We could stop here, my lord. The fire's nearly lit, and the landlord's just over the hill.
    fizz: I'll do the fire! I'm GOOD at the fire!`,
  `gloam: Is this the last stop before the big one?
    grudge: It is, my lord. I should sit down, if I were you. Only for the evening, mind.`,
];
export const TREASURE: string[] = [
  `> There is a suitcase in the middle of the road. It has your crest on it.
    flaps: They must've dropped it when they were running off with everything!`,
  `fizz: LUGGAGE!
    gloam: It could be a trap.
    fizz: It could be TREASURE!
    > It is a bit of both. Mostly treasure.`,
];
export const STRANGER: string[] = [
  `flaps: Something odd up ahead, my lord.
    gloam: How odd?
    flaps: Medium.`,
  `grudge: I'd advise against it, my lord.
    gloam: Against what?
    grudge: I haven't decided. But it has the look of a thing I'd advise against.`,
];
export type FoeName = FoeKind;
