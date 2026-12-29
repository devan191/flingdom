/** Everybody on the road along the coast, and what your friends say there. */
import type { Road } from './folk';

export const COAST_ROAD: Road = {
  folk: [
    { key: 'bard', name: 'A man with no fiddle', pitch: 320, again: `> His left hand is still doing it. He has put it in his pocket.`, text: `
      them: I put it down for my berth. It was my grandad's. He used to play it at people until they danced.
      gloam: Couldn't you have put down something else?
      them: It's got to be what you'd miss. I did try. I brought him a clock. He just looked at me.
      @wait 900
      them (sad): He looked at the clock as well. He said, "Go home, son. Keep hold of it." And then he saw that there was somebody behind me, listening, and he took it.` },
    { key: 'cook', name: 'A woman with a list', pitch: 300, again: `them: Is it "goodbye, chimney", or do you just sort of nod?`, text: `
      them: I'm saying goodbye to things. I do it once a week, to keep it fresh. I've done the pump, and the wall, and Mr. Aske.
      gloam: Is Mr. Aske a person?
      them: He lives next door to me. I've said goodbye to him so many times that I don't know how to say hello.
      @wait 1000
      them (sad): I think that he'd have liked it if I had.` },
    { key: 'squire', name: 'A boy who has outgrown his coat', pitch: 500, again: `> He pulls his sleeves down. They come up again on their own.`, text: `
      them: It's my travelling coat. Mum bought it a bit big, so that it'd do for the ship.
      gloam: It only comes down to your elbows.
      them: I know. I've had it since I was four. She won't get another one. She says that if you buy another one, you're as good as saying it.
      gloam: Saying what?
      @wait 1100
      them (worry): She won't tell me that, either.` },
    { key: 'priest', name: 'A minister in a sun hat', pitch: 190, again: `them: I did one funeral on the quay last year. Everybody kept their hats on, in case it left.`, text: `
      them: I haven't christened a baby here for ten years. They want to wait, and have it done there. They say, "It'll be so much nicer."
      gloam: What do you call them, in the meantime?
      them: "Baby". There's one who's got a moustache.
      @wait 1100
      them (worry): I tell them that God is on this side as well. They're very polite about it.` },
    { key: 'engineer', name: 'A man with a bucket of gold paint', pitch: 210, again: `> He is painting his own shoe. He has not noticed.`, text: `
      them: I do the hull. You start at the front, and by the time that you've got to the back, the front's come off.
      gloam: Is it real gold?
      them: Oh, it's real. It's just thin. You wouldn't believe how thin it is. You could breathe on it.
      @wait 900
      them (worry): I was told not to breathe on it.` },
    { key: 'archer', name: 'A sentry facing the wrong way', pitch: 380, again: `them: There's somebody at number nine who's got a cake in. I'm not going to say anything.`, text: `
      gloam: Shouldn't you be looking out to sea?
      them: There's nothing coming from there. I'm to watch the town. I've got to say if I see anybody unpacking.
      gloam: What happens if they do?
      them: It goes round. One of them puts a rug down, and then they've all got rugs down, and then where would we be?
      @wait 1100
      them (sad): ...We'd be here, I suppose.` },
    { key: 'jester', name: 'A clown between jobs', pitch: 430, again: `> He has fallen over the same bucket again. He looks at you, to see if it worked.`, text: `
      them: I can't make them out. I've been up and down this coast for thirty years. They used to fall about. Now you do the bit with the ladder, and they all say, "Very good. Save it for when we get there."
      gloam: I didn't laugh, either.
      them: No, I saw that. You did look worried about the ladder, though. I liked that.
      @wait 900
      gloam: It was very high up.` },
  ],
  guards: [
    `them (laugh): You can't come in! We're closed! We're off in the morning!
     gloam: Then you won't be needing it.
     @wait 1100
     them (worry): ...That's a point. I'd have to ask somebody. TO THE WALLS, while I ask somebody!`,
    `them: Have you got something to put down?
     gloam: Yes.
     them: What is it?
     @wait 900
     gloam: This building.
     @wait 700
     them (panic): ...To the WALLS!`,
    `them: You're the one who let all the ghosts out. My auntie's come home. She's re-done the kitchen.
     gloam: Is that all right?
     them: She's been dead for six years, and she's got better taste than me.
     @wait 900
     them (worry): I've got to say it, though. It's my job. To the walls. Sorry. TO THE WALLS!`,
    `them: Is this going to take long? Only, I'm all packed.
     gloop: It never does, once you've let go.
     @wait 900
     them (worry): That post just TALKED. TO THE WALLS!`,
  ],
  elites: [
    `them: This is the Custom House. It's where they bring everything that makes anybody happy. We weigh it.
     gloam: What does it come to?
     them (worry): It's the oddest thing. You weigh it on its own, and there's nothing there. And then you put in the person who's giving it to you, and they've gone down by half a stone.
     @wait 1300
     gloam: Fizz. I'd like this one to go a very long way up.`,
    `them (worry): Not you again! We've only just got it all back on the shelves!
     @wait 900
     gloam: I know. I'm sorry about the shelves. It isn't yours, though.`,
  ],
  rematch: [
    `them: You've put a hole in the front of us. There's a draught. It smells of sea.
     gloam: You're next to the sea.
     @wait 900
     them (sad): I know. I'd forgotten.`,
    `them: I looked it up. You can't sink a building.
     @wait 700
     gloam: It isn't very far to the edge.`,
  ],
  freed: [
    `them (laugh): I've been standing on that wall for nine years, thinking, "I'll have a paddle when I get there."
     @wait 700
     them (laugh): It's RIGHT THERE! It's been right there the whole TIME!`,
    `them (sad): I was in the sorting room. You'd get a doll, or somebody's fishing rod. You were supposed to write down what it was worth.
     gloam: What did you put?
     @wait 1100
     them (sad): I put, "Give it back." On every one. Nobody ever read it.`,
    `them: They told me that my wages would be waiting for me on the Far Side.
     murmur: How much was it?
     them: Eleven years. ...It's a funny thing. I feel richer than I did this morning.`,
    `them (worry): Is she still up? The ship?
     gloam: Yes.
     them (worry): Oh, good. I don't want to go on her. I've been sick every time that I look up. I just don't want her to come down on my mum.`,
    `them: Those imps went right past my nose, and one of them shouted, "THANKS FOR HAVING US!"
     @wait 1100
     them (sad): I was the one with the soldering iron.`,
    `them: I had a trumpet, for blowing when we sail. I've never been allowed to blow it.
     gloam: What does it sound like?
     @wait 900
     > He thought about it. He put it to his lips, and shut his eyes, and it made a noise like a cow going down a slide.
     them (laugh): It's AWFUL! It's absolutely AWFUL!`,
    `them: What are they all going to do, if there isn't any ship?
     gloam: I don't know. What did they do before?
     @wait 1100
     them: ...Tuesdays, mostly.`,
  ],
  wake: [
    `gloop: You all right, my lord?
     gloam: It didn't come down.
     gloop: No. It'll still be there. That's the good thing about walls.`,
    `fizz: I went in the SEA! I went "TSSS"! I thought that I was OUT!
     gloam: You're not to go near it! None of you is to go NEAR it!
     fizz: It was EASIER than SNOW! It's all in one GO!`,
    `murmur: One, two, three, four. And you, my lord.
     @wait 700
     gloam: Do it again. Do it slowly.`,
    `grudge: We have been put out by better buildings than that one, my lord.
     gloam: Have we?
     @wait 700
     grudge: No, my lord. But I should not like it to hear us.`,
  ],
  peddler: [
    `moss: Well, if it isn't you, my love. You're collecting them.
     gloam: Are you going on the ship?
     moss: Me? No. I've been to the edge of a good many things. It's the same people.
     @wait 900
     moss: I did sell him a parrot once. The Captain. He asked me if it could keep a secret. I said, "It's a pigeon, dear. It can't even keep the paint on."`,
    `gloam: Where do you go, when you're not here?
     @wait 700
     moss: Somewhere you haven't got to yet. I like to have the kettle on.`,
  ],
  campsite: [
    `gloam: Not there. That's too near the edge. Not there, either.
     grudge: We might sit in the road, my lord.
     @wait 900
     gloam: Somebody could come ALONG it.
     gloop: I'll sit on the outside. I'm used to it.`,
  ],
  treasure: [
    `> A suitcase, on the end of a wall, all on its own. There is a label tied to the handle.
     grudge: "We are not going. We have had a look at it, and we think that we would rather stop here. Somebody else had better have the good torch."
     @wait 1100
     murmur: They've drawn a little house.`,
  ],
};

/** What your friends say here, before they go back to what they were saying before. */
export const COAST_TALK: Partial<Record<string, string[]>> = {
  grudge: [
    `gloam: Did you really carry it all this way in your pocket? The nice one?
      grudge: Buttoned, my lord. It hummed. I found that I was walking in time.
      @wait 1100
      grudge: It was the only part of that journey that I should do again.`,
    `gloam: Do you ever laugh, Grudge?
      grudge: I have, my lord. It took a piece off the gatehouse.
      @wait 900
      gloam: When was that?
      @wait 1100
      grudge: ...It was at something that somebody had said to you about a biscuit.`,
    `grudge: I have sand in me, my lord.
      gloam: Where?
      grudge: I am a rock. It is more a question of how much of me is not sand yet.`,
  ],
  fizz: [
    `fizz: It goes IN! And then it goes OUT! And then it goes IN! Who's DOING it?
      grudge: The moon, Fizz.
      @wait 900
      fizz: ...Does the moon KNOW?`,
    `fizz: If I went in a lamp again, would you tell me that it was somebody's birthday?
      @wait 900
      gloam: No. I'd get you out of the lamp.
      @wait 700
      fizz: ...That's BETTER.`,
    `fizz: I was only ever in ONE lamp. It was a GOOD one. The man used to say good night to me and he didn't even know I was THERE!
      grudge: That will have been Mr. Tallow.
      fizz: I did my BEST for him.`,
  ],
  murmur: [
    `murmur: Everybody here goes quiet at the same time. About nine o'clock.
      gloam: Like Hush?
      murmur: No. In Hush they were holding it in. Here it's just fallen out.`,
    `murmur: I like the sea. It says "shh", and it doesn't mean it.`,
    `gloam: Do you know how the rest of it goes? That song?
      @wait 900
      murmur: Yes, my lord. All of it.
      gloam: Does it end well?
      @wait 1500
      murmur: It goes back to the beginning. I always thought that was good.`,
  ],
  gloop: [
    `gloam: Didn't you get lonely?
      gloop: There were fish. They don't say a lot. But they come back.
      @wait 900
      gloop: I had a crab for eleven years. I never knew what he wanted. He just used to come and stand next to me.
      gloam: Perhaps that was what he wanted.
      @wait 900
      gloop: ...That's a nice thought. I hope that I did it right.`,
    `gloop: You walk on the left, my lord. You always did. There's room for another one, on that side.
      gloam: Is there?
      @wait 900
      gloop: I expect that it's only a habit.`,
    `gloam: What did you think about? For a hundred years?
      gloop: I thought, "There's a boat." And then I thought, "It isn't on that one."
      @wait 900
      gloop: You can do that for a surprisingly long time.`,
    `gloop: I don't mind the walking. It's like standing still, only it's a different place every time.`,
    `gloop: Grudge has got quieter.
      gloam: He said that it was the wind.
      @wait 900
      gloop: It'll be that, then.`,
  ],
};
