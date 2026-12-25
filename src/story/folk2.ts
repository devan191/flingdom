/** Everybody on the road through the snow, and what your friends say there. */
import type { Road } from './folk';

export const SNOW_ROAD: Road = {
  folk: [
    { key: 'squire', name: 'A boy with a parcel', pitch: 520, again: `> He is stamping his feet, one at a time, without making a sound.`, text: `
      them: I've come to send my grandad a pie.
      gloam: Is he in the big house?
      them: Drawer three hundred and twelve. They say that he can't eat it. I know that he can't EAT it.
      @wait 900
      them (sad): It's so he'll know that it was Sunday.` },
    { key: 'engineer', name: 'A man who oils hinges', pitch: 200, again: `them: Listen to that. ...Exactly.`, text: `
      them: I do every door in the valley. Twice a week. If one of them squeaks, I lose my job.
      gloam: I had a gate that squeaked. You always knew who was coming in.
      @wait 800
      them (worry): Did you like it?
      @wait 700
      gloam: I think I must have. I never had it mended.` },
    { key: 'cook', name: 'A woman with an empty pram', pitch: 310, again: `> She is rocking it, with one foot, out of habit.`, text: `
      them: Oh, there's nobody in it. She's thirty-one. She's got a pram of her own.
      them: I only bring it out because it's got the good wheels. It doesn't make a sound, you see. You could push it past anybody.
      @wait 900
      them (sad): She hardly ever cried. We were so PROUD of that.` },
    { key: 'priest', name: 'A minister, out for a walk', pitch: 180, again: `> His lips are moving. You think that he may have got to the second verse.`, text: `
      them: I've not given a sermon in thirty years. I hold it up on a card.
      gloam: What does it say?
      them: "BE NOT AFRAID." I've only got the one card. It seemed to cover most things.
      @wait 900
      grudge: And does it help, sir?
      @wait 900
      them (worry): Nobody has ever said.` },
    { key: 'knight', name: 'A knight, sitting in a drift', pitch: 160, again: `them: I'll get up in a minute. I'm just giving it a minute.`, text: `
      them: I was on the night watch, up at the Gallery. You walk up and down, with a lamp, and you count them.
      gloam: What's it like?
      them: One of them said to me, "You look tired." In the middle of the night. She was only being kind.
      @wait 900
      them (sad): I put down my lamp. I'd been tired for about six years, and it was the first time that anybody had brought it up.` },
    { key: 'taxman', name: 'A valuer of small things', pitch: 240, again: `them: You could hum it, if you liked. I shan't write it down.`, text: `
      them: I do buttons, and string, and the last bit of the soap. The Appraiser does the big things. He taught me.
      gloam: What's he like?
      them: He's very fair. He never once raised his voice. He'd stop in the middle of a word, sometimes, and hold up a finger, and we'd all have to stand there.
      gloam: What for?
      @wait 900
      them (worry): I thought that he was going to tell us something. But he'd only say, "No. Carry on."` },
    { key: 'bard', name: 'A bard with nothing to do', pitch: 330, again: `> He is playing his lute with the strings off. He looks quite carried away.`, text: `
      them: It's five gold a verse. So I do them in my head, and I put my hat out.
      gloam: Does anybody give you anything?
      them: You'd be surprised. You see them stop, and they tap a foot. I don't know what they think I'm playing.
      @wait 900
      them (sad): There's one old boy who cries every time. I've never dared to ask him which one it was.` },
  ],
  guards: [
    `them: Shh!
     gloam: I'm sorry. I've come to knock this down.
     @wait 600
     them: Could you do it QUIETLY?
     @wait 900
     gloam: ...No. I don't think so.
     them (panic): ...to the walls.`,
    `them: Have you got a visitor's card?
     gloam: No.
     them: Are you a relative?
     @wait 900
     gloam: I might be. I haven't looked after any of them very well. Is that the same thing?
     @wait 900
     them (worry): ...It does come up. To the walls, everybody. Shh. To the WALLS.`,
    `them: You're him. You did the one that walks. My cousin was in that.
     gloam: Is he all right?
     them: He's lost a shoe. He says that you ASKED.
     @wait 800
     them (worry): You aren't supposed to ask. It makes it a lot harder. ...TO THE WALLS!`,
    `them: They're only ghosts, you know. They don't feel anything.
     murmur: Excuse me.
     @emote them alarm
     murmur: We do, a bit.
     @wait 1100
     them (worry): ...To the walls. Please. Everybody.`,
  ],
  elites: [
    `them: The Long Gallery. Three hundred drawers, and you can visit any one of them between two and ten past.
     gloam: What happens at ten past?
     them: There's a bell. Well, there's a man who holds up a picture of a bell.
     @wait 900
     murmur: They all start to talk at once, just before he does it. You can never hear what any of them says.
     @wait 1100
     gloam: Grudge. I should like this one to be loud.`,
    `them: Back again? It's not even two o'clock.
     @wait 700
     gloam: No. We thought that we'd come early.`,
  ],
  rematch: [
    `them: You broke nine panes, and you woke up the second floor. I've been round all of them. They've only just settled.
     @wait 900
     gloam: They weren't asleep. They were being polite.`,
    `them (worry): Every time that you do this I have to start counting again from ONE.
     @wait 900
     gloam: I'm sorry. I know what that's like.`,
  ],
  freed: [
    `them: I used to hold the door open for them, on my shift. Just for a second. I said that it was stuck.
     @wait 800
     them (sad): None of them ever ran. They only wanted to look at the weather.`,
    `them (sad): There was one who asked me the time, every hour, all night long. I told him that I wasn't allowed to say.
     gloam: What did he want it for?
     @wait 900
     them (sad): I don't think he did want it. I think that he wanted somebody to say something.`,
    `them: They told us it was for their own good. So that they'd be looked after.
     gloam: And were they?
     them: Oh, yes. We dusted them.
     @wait 1100
     them (sad): We dusted them.`,
    `them (worry): Can I shout something? I've been wanting to for four years.
     gloam: Go on.
     @wait 700
     them (panic): I DON'T LIKE PORRIDGE!
     @wait 1100
     them (laugh): Oh, that's MUCH better.`,
    `them: Is it over? Can I go and ring my mother's doorbell?
     gloam: Isn't there a fine?
     @wait 700
     them (laugh): I'm going to ring it TWICE.`,
    `them (sad): My dad was in there. I took the job so that I could walk past him. I never told them. I'd say, "Everything all right?" to the whole row, so that nobody would notice.
     murmur: He knew. He used to say, "That's my boy, asking."
     @wait 1700
     them (sad): ...He never SAID!
     murmur: He didn't want to get you into trouble.`,
    `them: You've got a kind face, for somebody who does that to buildings.
     @wait 700
     gloam: It's the only one I've got. I've not been using it.`,
  ],
  wake: [
    `gloam: Is everybody here?
     murmur: Three, my lord. And you.
     gloam: How long have you been counting?
     murmur: It's a habit. You have to, or somebody gets missed out.`,
    `fizz: I went all the way THROUGH! I was in a DRAWER! There was a man's HAT in it!
     grudge: Did you put it back?
     @wait 600
     fizz: ...I set it on fire a BIT.`,
    `grudge: They have stopped to sweep up, my lord. One has to admire it.
     gloam: Then they'll be tired.
     grudge: So are we.
     @wait 700
     gloam: Yes. But they've got to go back to bed in it.`,
    `murmur: I could have been louder.
     gloam: You could. You don't have to be.
     @wait 700
     murmur: No. I think that I'd like to be.`,
  ],
  peddler: [
    `moss: Fancy meeting you up here, my love. You've put on some company.
     gloam: How did you get the cart through the snow?
     moss: I don't get it through. I just go on ahead, and hope that it's fond of me.
     @wait 900
     moss: You want to watch yourself in this valley. I sold a man a squeaky toy here, once. He wept.`,
    `gloam: Do you sell anything that isn't somebody's?
     @wait 700
     moss: No, my love. There isn't anything that isn't somebody's.`,
  ],
  campsite: [
    `grudge: This will do, my lord. We can see the house from here.
     fizz: I'll do the FIRE!
     murmur: Could you do it quietly?
     @wait 600
     fizz: ...I'll do it a bit LESS.`,
  ],
  treasure: [
    `> There is a suitcase on a sledge, in the middle of the road. The strap has been done up with great care by somebody with cold hands.
     grudge: There is a label again, my lord. "We could not take it up the hill. Somebody might as well be warm."
     @wait 900
     gloam: I wonder if they are.`,
  ],
};

/** What your friends say here, before they go back to what they were saying before. */
export const SNOW_TALK: Partial<Record<string, string[]>> = {
  grudge: [
    `gloam: Aren't you cold?
      grudge: I am always cold, my lord. I find that one only notices if somebody asks.
      @wait 900
      gloam: ...Do you want half of my cape?
      @wait 900
      grudge: It would not go round, my lord. But it was very well meant.`,
    `gloam: Eight gold.
      grudge: I had rather hoped that we would not bring it up, my lord.
      gloam: I'd have said nine.
      @emote grudge heart
      @wait 600
      grudge: The same as a penguin. Thank you, my lord.`,
    `grudge: He sang all the time, when he was small. You could not get him to stop. He did it in the pipes.
      gloam: Murmur did?
      grudge: You had the pipes taken out, afterwards. I never knew whether he had been told.`,
  ],
  fizz: [
    `fizz: If I go quiet, does that cost anything?
      grudge: No, Fizz. It is free.
      @wait 900
      fizz: ...
      @wait 1100
      fizz: It doesn't FEEL free!`,
    `fizz: I melted a SNOWMAN! By ACCIDENT! I only wanted to say HELLO!
      gloam: What did you do?
      fizz: I said SORRY to the HAT!`,
    `fizz: Murmur says good night to me now. Last of all. He says that he saves me up.`,
  ],
  murmur: [
    `murmur: I like walking behind. You can hear everybody.
      gloam: What do we sound like?
      murmur: Grudge goes like a door. Fizz goes like a pan. And you go like somebody who's trying not to step on anything.`,
    `gloam: Were you lonely, up there?
      murmur: I don't think so. You need somebody to be lonely at.
      @wait 900
      murmur: It started when I heard you coming up the road.`,
    `murmur: There was a lady in drawer nine who'd forgotten her name. So I used to give her one. I gave her a different one every night, so that she could see if any of them fitted.
      gloam: Did one?
      murmur: "Marigold." She said, "Oh! Is that for me?"
      @wait 800
      murmur: I don't think that it was hers. But she wanted it. So it's hers now.`,
    `gloam: What were you, before you were a ghost?
      @wait 900
      murmur: I don't know, my lord. I think that I was somebody who'd left a tap on.
      @wait 700
      murmur: That's how it feels, anyway.`,
  ],
};
