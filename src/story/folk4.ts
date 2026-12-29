/** Everybody on the road through the king's town, and what your friends say there. */
import type { Road } from './folk';

export const CROWN_ROAD: Road = {
  folk: [
    { key: 'bailiff', name: 'A man with a very small spoon', pitch: 240, again: `> He is polishing the spoon. It has never been full.`, text: `
      them: Tears Office. I just have to check that you've been. It'll only take a second. Look up.
      gloam: I've been crying since the sea, on and off. It's usually the frog song.
      them: Is that for the Lady?
      @wait 900
      gloam: I don't know. I think that it might be.
      @wait 900
      them (worry): There isn't a box for "might be". You wouldn't believe how many people ask me for one.` },
    { key: 'cook', name: 'A woman with a covered dish', pitch: 310, again: `them: It'll want eating today. You couldn't manage some, could you? All of you?`, text: `
      them: It's a funeral pie. You take one round when there's been a death. That's how it's done.
      gloam: Who's it for?
      them: Well, it's for the Lady. It's the law. Everybody makes one, once a week. And then we all stand about in the street, with a pie each, and there's nobody to take them round to.
      @wait 1000
      them (sad): There's him next door, who's lost his wife. But it's against the law to take one to HIM.` },
    { key: 'squire', name: 'A boy with a hoop', pitch: 540, again: `> He bowls the hoop a little way, very solemnly, and walks after it.`, text: `
      them: You mustn't run with it. You've got to go like this. As if you were following a coffin.
      fizz: That's not how you do a HOOP!
      them: I know. I did run with it, once. It was before it was light. I went all the way down Candle Street.
      @wait 800
      fizz: What was it LIKE?
      @wait 1000
      them (laugh): It nearly got AWAY!` },
    { key: 'bard', name: 'A singer with one song', pitch: 400, again: `> She is humming the twentieth verse. She has got her eyes shut, but that is only so as not to see it coming.`, text: `
      them: "Oh, weep for the Lady, so noble, so fair." That's all there is. There are ninety verses, and they are all that one.
      murmur: Couldn't you do another one?
      them: I had another one. I wrote it for my little brother. It had got his name in it. They let me know that it was in the wrong key.
      murmur: What was wrong with the key?
      @wait 1100
      them (sad): It was his.` },
    { key: 'engineer', name: 'A clock mender', pitch: 190, again: `them: You've got to leave it one tooth. If it hasn't got anything to push against, it gives up.`, text: `
      them: I'm the one who keeps them stopped. You'd think that you could just leave a clock. You can't. They will keep on trying it.
      them: I go round every night, and I hold the big hand. You can feel it. It's like holding hands with somebody who wants to get down.
      @wait 1000
      gloam: Do you ever let go?
      @wait 1300
      them (worry): I let the one on the fish market do a minute, last spring. It was my birthday. Nobody noticed. It was the best minute that I've ever had.` },
    { key: 'archer', name: 'An archer on a tea break', pitch: 370, again: `them: If you do go up there, mind the third battlement. That's my flask.`, text: `
      them: We've been told to look out for a demon, eleven feet tall, with flames.
      fizz: That's HIM! I'm the FLAMES!
      @wait 800
      them (worry): Oh. Only, I'm on my break. If I'd seen you, I'd have to do something about it.
      gloam: Haven't you seen us?
      them: No. I was looking at my bun.
      @wait 900
      them: The king's a nice man, you know. He knows all of our names. He just always looks as if somebody's called him in from the garden.` },
    { key: 'priest', name: 'A minister with a long list', pitch: 200, again: `> He is reading the list to himself, with his lips. He does it on every corner. He says that it is not a service, if he keeps walking.`, text: `
      them: I've got four hundred and six to do. I've got them all on here. "To be mourned when there is time."
      gloam: When will there be time?
      them: They've been very fair about it. I've been put down for nine minutes, in eleven years.
      @wait 1100
      them (sad): I've worked it out. I can do about forty of them, if I only say the first names.` },
  ],
  guards: [
    `them (panic): Halt! Who goes... Oh, bother. Hold on. It's noon.
     > He put his spear down, and wept, very thoroughly, for one minute. Then he blew his nose, and picked the spear up again.
     them: Who goes THERE?
     @wait 700
     gloam: Would you like to sit down for a bit first?
     them (worry): I'd LOVE to. To the WALLS!`,
    `them: You're the one who killed her.
     gloam: I'm on my way to find out.
     @wait 900
     them (worry): You're allowed to do that? You can just go and ASK?
     gloam: I'll let you know what they say.
     them: ...Would you? Ta. To the WALLS!`,
    `them (sad): I'm not crying. That's left over from this morning.
     flaps: You want to take that off the boil.
     them (panic): There's a BAT! It's giving me ADVICE! TO THE WALLS!`,
    `them: Nobody's allowed in who isn't sad.
     @wait 700
     gloam: I'm sad.
     them (worry): Oh. Well, nobody's allowed in who's going to knock it down.
     gloam: I'm that as well.
     @wait 700
     them: Could you not have just said the first one? TO THE WALLS!`,
  ],
  elites: [
    `them: This is the Hall of Likenesses. There's a hundred years of paintings in there, and all of them are of the Lady.
     gloam: Do any of them look like her?
     @wait 900
     them (worry): They all look like each other. We've been taking that as a good sign.
     @wait 1100
     gloam: Is there one with a hole in her sock?
     them (panic): In her... TO THE WALLS! He's being DISRESPECTFUL!`,
    `them (worry): We only finished re-hanging them this morning!
     @wait 700
     gloam: I'm sorry. I'd turn them round, if I were you. I think that she'd rather look at the wall.`,
  ],
  rematch: [
    `them: Back again? We'd just got you down as a tragedy.
     gloam: We only went for a sandwich.`,
    `them: There's a hole in the front. Somebody's put a wreath in it.
     @wait 700
     flaps: It suits it.`,
  ],
  freed: [
    `them (worry): Is it always this bright?
     gloam: It's quite cloudy.
     @wait 700
     them (laugh): Is this CLOUDY? I've had the blinds down since I was a corporal!`,
    `them (sad): I did the door. I was to say, "Sorry for your loss." I said it to everybody. I said it to the milkman.
     gloam: What did he say?
     @wait 1000
     them (sad): He said, "Which one?" And then he told me. And we were stood there for an hour. I was on a charge for that.`,
    `them: One of those golems said "excuse me" to me, on his way out. I'd leaned my bike on him for nine years.
     grudge: He will have liked the company.
     them (sad): I used to talk to that wall. When it was just me on nights. I told it all SORTS of things.
     @wait 900
     grudge: Then he will have a good deal to tell the others.`,
    `them: Are we allowed to go home? Only, I've got a black cat, and a black front door, and I'd like to go and paint one of them.
     @wait 700
     gloam: I should do the door.`,
    `them (laugh): I laughed when the roof came off! I couldn't HELP it! It went off like a HAT!
     @wait 900
     them (worry): That's five gold. ...Who do I give it to?
     gloam: I'd keep it.`,
    `them (sad): What if he finds out that it wasn't true? His Majesty? He's never had a day off from it in his life.
     @wait 1000
     gloam: That's what I'm worried about.`,
    `them: I was down for the choir. "Oh, weep for the Lady." I do the low bit. I've got a wife who does the high bit, and we've never been let sing it at home.
     murmur: You could do it as a round.
     @wait 900
     them (laugh): In BED!`,
  ],
  wake: [
    `flaps: I'm not going to say anything.
     @wait 1100
     flaps: I'm NOT.
     gloam: Did you say, "Don't"?
     flaps: I said, "Not from the LEFT!"`,
    `gloop: It's a good solid wall, that.
     gloam: Yes.
     gloop: You'd be proud, if you'd built it.
     @wait 900
     gloop: We'll have another go, though.`,
    `grudge: I have a dent, my lord.
     @emote gloam alarm
     gloam: WHERE? Is it BAD?
     @wait 700
     grudge: It is in the wall, my lord. I only thought that you would like to know that it had one.`,
    `murmur: They all stopped, up there, when we fell down. One of them said, "Oh, no."
     fizz: That was ME!
     murmur: No. It was one of THEM.`,
  ],
  peddler: [
    `moss: There you all are. That's five. I had a feeling that it'd come out at five.
     gloam: We're going the same way as you again.
     moss: You're going home, my love. I only go round.
     @wait 1100
     moss: I buy things from people who've gone and don't need them. And do you know what nobody has ever once sold me? A kettle.
     @wait 900
     gloam: Why not?
     moss: Well. You'd be saying that nobody was coming.`,
    `gloam: You said that you like to have the kettle on.
     moss: You never know who's going to be wet.
     @emote grudge dots
     @wait 1100
     moss: My gran used to say so. She'd got it from a lady, who'd got it from a rock.`,
  ],
  campsite: [
    `flaps: You can't put it THERE. You'll have smoke in the tent.
     gloam: Where, then?
     flaps: I don't KNOW. I'm only saying where not.
     @wait 900
     gloop: It's nice to have you back, Flaps.`,
  ],
  treasure: [
    `> There was a parcel behind the hedge, done up in black paper. Under the black paper there was some yellow paper.
     murmur: "To whoever finds this. It is only some things. They were bright, and I did not like to throw them away, and I did not like to be caught with them. Please run about with them a bit."
     @wait 900
     fizz: I'll DO it! I'll do the RUNNING!`,
  ],
};

/** What your friends say here, before they go back to what they were saying before. */
export const CROWN_TALK: Partial<Record<string, string[]>> = {
  grudge: [
    `gloam: You irons, don't you? I mean, you iron.
      grudge: I have been known to, my lord.
      gloam: What with?
      @wait 900
      grudge: I sit on them.`,
    `gloam: You're quieter than you were yesterday. You were quieter yesterday than you were the day before.
      grudge: Yes, my lord.
      gloam: Is it getting nearer?
      @wait 1500
      grudge: We are, my lord. It has not moved.`,
    `? cards
        grudge: Eleven thousand, my lord.
        gloam: What is?
        @wait 900
        grudge: I had not counted them. She says that I leaned on the "NOT". I had hoped that nobody would notice.
        @wait 1300
        gloam: Did you want somebody to?
        @wait 1500
        grudge: ...I must have, my lord. I did it eleven thousand times.
      ? !cards
        grudge: They say that there is an office here, my lord, for letters that have nowhere to go.
        gloam: Shall we have a look at it?
        @wait 1500
        grudge: I would rather not, my lord. I believe that a good many of them are mine.`,
  ],
  fizz: [
    `fizz: Why does everybody have to do it at the same TIME?
      grudge: So that nobody will be the only one, I suppose.
      @wait 900
      fizz: I'd be the only one. I don't MIND.`,
    `fizz: I cried about Spill on a WEDNESDAY. It was just an ordinary one. Nobody put their hand up.
      @wait 900
      gloam: How long did it go on for?
      fizz: Until Gloop did the thing with the fish.`,
    `fizz: Somebody told me to look SAD! So I did THIS!
      > He did it. It was a truly terrible face.
      murmur: You look like you're going to sneeze.
      fizz: That's what THEY said!`,
  ],
  murmur: [
    `murmur: They only do the one minute, and then you can hear all of the rest of it go back in.
      gloam: What does that sound like?
      @wait 900
      murmur: Like somebody shutting a suitcase, when it won't.`,
    `murmur: The clocks are all still trying. If you stand in the square at night, it's like rain.`,
    `gloam: That song. Does it go back to the beginning?
      murmur: Yes, my lord.
      gloam: So if you got to the end, you'd have to hear it all over again?
      @wait 1300
      murmur: You'd GET to.`,
  ],
  gloop: [
    `gloop: It'll be the last one, then.
      gloam: Yes.
      gloop: You needn't go fast.`,
    `gloam: Is it better, knowing? You said that you'd known since the first winter.
      @wait 1100
      gloop: It's heavier. But you know where to put your feet.`,
    `gloop: I had a fish that died, once. I didn't know what you did. So I stood still for a bit.
      gloam: You were standing still anyway.
      @wait 900
      gloop: I did it on purpose, though.`,
  ],
  flaps: [
    `flaps: I'm just going to say this once. I don't like the look of it.
      gloam: The look of what?
      flaps: Any of it. I've been over it all from above. It's worse from above.`,
    `gloam: What was I like? When you left?
      @wait 900
      flaps: You were on the floor. You'd got your back against her chair. You hadn't eaten anything since the Tuesday.
      @wait 1300
      flaps: I'm not being funny, but I'd have taken it out as well. I just wouldn't have TOLD you to.`,
    `flaps: You know that you've got a space there? On your left?
      gloam: Yes.
      flaps: I'm not sitting on that side. I'm just telling you. It isn't my place.
      @wait 1300
      gloam: No. Thank you, Flaps.`,
    `gloam: How far can you see, from up there?
      flaps: I can see your house. There's something wrong with it.
      @emote gloam alarm
      gloam: What? What's WRONG with it?
      @wait 900
      flaps: I'm not going to say. You'd only run.`,
  ],
};
