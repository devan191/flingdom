/** The second part: the snow, the man who keeps everybody, and what he has been listening for. */
import type { SetName } from './script';

export const AUDIT_SCENES: Record<string, [SetName, number, string, string?]> = {
  'region-1': ['arrive', 1, `
    @party -120
    @fade in 900
    > They walked for three days. On the second one it began to snow, very softly, as if it were trying not to wake anybody.
    @wait 500
    fizz: It's EATING me! It's eating me from the FEET!
    grudge: That is snow, Fizz. It is only rain that has stopped to think.
    @wait 600
    fizz: It goes "tss"! Every time it lands on me it goes "tss", and it doesn't even say SORRY!
    @wait 900
    grudge: You have not said anything since the milestone, my lord.
    gloam: I was being angry.
    @wait 600
    grudge: With me, my lord?
    gloam: It was with you to begin with. Then it was a gate. After that there was a hill that I didn't care for.
    @wait 800
    gloam: It doesn't go out when you've finished with it. Is it supposed to do that?
    grudge: You used to chop wood, my lord. We had a great deal of wood.
    @wait 1000
    gloam: I'm still angry with you as well.
    grudge: Yes, my lord.
    gloam: I'll tell you when I've stopped.
    @wait 700
    grudge: Thank you, my lord. I should like to know.
    @wait 1200
    @walk gloam 60 50 90
    gloam: What are all the tickets for?
    > There was one on every tree. There was one on the waterfall, which had frozen, and there was one on a penguin.
    grudge: These are the Audit lands, my lord. There is a man here who puts a price on things, for the Crown. He has done the trees. I believe that he is halfway through the weather.
    fizz: What's it FOR?
    @wait 700
    grudge: I could not tell you. Some people sleep better when a thing has been written down.
    @wait 1000
    gloam: Listen.
    @wait 1800
    fizz: I can't hear ANYTHING!
    gloam: No. There were birds, until that last bend.
    @wait 900
    @emote grudge dots
    grudge: It always was a quiet valley. It was why I...
    @wait 700
    gloam: Why you what?
    @wait 900
    grudge: It was why I remembered it, my lord.
    gloam: You came this way as well, then. With the heavy thing.
    @wait 800
    grudge: I had a little less of it to carry by the time that I got here.`],

  // --- in the rubble ---------------------------------------------------------------
  'ruin-2': ['ruin', 1, `
    @party -200
    @prop shutfiling 160 20 2
    @fade in 700
    > Most of the drawers had come open when the roof fell in, and whoever was inside them had gone off down the hill to see who was still at home. There was one that had stayed shut.
    @wait 600
    fizz: There's somebody IN there! I can hear them not LAUGHING!
    @wait 700
    murmur: That's number eighty-eight. He never talks to us. He only says "shh".
    gloam: Hello?
    @wait 900
    hider: SHH!
    @wait 600
    hider: You'll give me away!
    @wait 900
    gloam: Who's looking for you?
    hider: EVERYBODY! Wilf, and Joan, and both the Arkles. I've been here for AGES. I'm winning.
    @wait 1100
    gloam: How long is ages?
    hider: Well, it was getting dark. And it started to snow, and they'd stopped shouting, and I thought, I bet they think that I'll come out. So I DIDN'T.
    hider: And then I was a bit cold. And then I wasn't.
    @wait 1700
    @emote grudge tear
    hider: Wilf's dad rings the bell when they can't find you, so that you'll come in for your tea. I'm not falling for THAT.
    hider: And then it stopped. So I reckon that he must be getting close.
    @wait 1200
    murmur: They put a blanket on it. But Wilf still rings it. You can hear the rope.
    @wait 900
    hider: STILL?
    @wait 900
    hider: ...He must REALLY want to win.
    @wait 1500
    > Nobody said anything. The king looked at the drawer for a while. Then he got down on his knees in the snow, and put his eye to the crack.
    @wait 1400
    gloam: Found you.
    @wait 1900
    hider: ...AWW.
    @sfx tink
    @clear shutfiling
    @prop outfiling 160 20 2
    @at hider 108 40 l
    @hop hider 1
    hider: That took you AGES!
    gloam: Yes. I'm sorry. It was a very good place.
    @wait 700
    hider: Is it tea-time?
    @wait 1200
    gloam: Yes. It is.
    @wait 700
    hider: Tell Wilf that I won!
    @walk hider 440 60 260
    @gone hider
    @wait 900
    > He ran off towards the lights as hard as he could go. He was nearly at the first wall when there was only the snow, coming down where he had been. There were no footprints.
    @wait 1500
    fizz (hurt): Where did he GO?
    murmur: He got done. They do, if you let them. It isn't anything bad.
    @wait 1100
    gloam: How old was he?
    murmur: Seven and three quarters. He told me once. It's the only thing he ever did tell me.
    @wait 1200
    > The king stayed where he was for a little while, with his knees getting wet, in case there was anybody else.`, 'tea'],
  'ruin-3': ['ruin', 1, `
    @party -200
    @prop drawers 170 18 2
    @at constance 96 34 l
    @fade in 700
    > There was an old lady standing in what used to be the doorway. She had her hat on, and her good gloves, and she was looking at the snow as though it were a very cold bath.
    constance: Don't mind me, dear. You go on ahead.
    @wait 700
    gloam: Are you waiting for somebody?
    constance: No, no. I'm quite ready. I've had my hat on since the wall came down.
    @wait 800
    constance: I only don't like to go first.
    @wait 900
    gloam: I'd go with you, but I'm not dead.
    constance: No, dear. I can see that you've not been well, though.
    @wait 900
    constance: Is it far, do you know? Does it hurt? One of you must have some idea.
    murmur: I don't know. I never went. I'm sorry.
    @wait 900
    constance: Well, I'm frightened to death. Isn't that silly? You'd think I would have got it over with.
    @wait 1100
    gloam: What's it like?
    constance: Being dead?
    gloam: Being frightened. I haven't got mine. I think that it must be in with the rest of it, somewhere.
    @wait 1000
    constance: Haven't you? You poor lamb.
    @wait 700
    constance: I was sick with it the night before my wedding. I was sick the night before each of the children. I sat on the edge of the bath with a bucket, every time. Four of them, and the wedding.
    gloam: That sounds dreadful.
    constance: Oh, it was. They were the five best things I ever did.
    @wait 1400
    constance: It isn't a thing that's gone wrong with you, dear. It's only what it weighs.
    @wait 1300
    gloam: What what weighs?
    constance: Whatever you've got hold of.
    @wait 1500
    @emote grudge dots
    > She did up the top button of her coat. She put one foot out over the step, and looked at it, and took it back.
    @wait 1000
    constance: Do you know, I never got my beans in.
    @wait 700
    constance: I think that I'll go down home first, and see to them. It'll do in the spring, won't it? They can't want me in a hurry. They've waited all this time.
    gloam: I don't think that anybody's going to make you.
    @wait 800
    constance: No. That's just what was so horrid about the drawer.
    @walk constance 0 62 60
    constance: Give me your arm as far as the gate, dear. It's icy.
    @wait 600
    > He could not feel her hand at all. It was like being held on to by a draught. But he walked very slowly, and he told her where the bad places were.
    @wait 900
    @fade out 1400
    > She weighed nothing whatever. He was surprised to find how careful he was being.
    @wait 700`, 'tea'],

  // --- the night before ----------------------------------------------------------------
  'eve-1': ['camp', 1, `
    @party -110
    @fade in 1200
    > They stopped where they could see the house. It was all glass and ice, one floor on top of another, and it had one light on, near the top.
    @wait 900
    gloam: There's somebody on the front step.
    grudge: He has come out in his socks, my lord.
    @wait 1000
    > He stood there for a long time, with his head on one side. Then he went back in, and closed the door with both hands.
    @wait 700
    fizz: What's he DOING?
    murmur: Listening. He does it every night. He never says what for.
    @wait 900
    murmur: He's the one that I've got to tell.
    @wait 700
    gloam: Are you frightened of him?
    murmur: Yes, my lord.
    gloam: But you're still going to go.
    @wait 1000
    murmur: It's a very good message.
    @wait 1500
    gloam: Murmur. That song.
    @emote grudge alarm
    gloam: Could you do it now? Quietly. There's only us.
    @wait 1100
    murmur: You'd have to ask me twice, my lord. It was such a big order.
    @wait 900
    gloam: Please.
    @wait 1300
    > So he hummed it. He did it so quietly that it was hardly there at all. It went up, and thought better of it, and came down somewhere else.
    @song tea
    @wait 3800
    > And in the middle of it the king came in with the next line.
    @wait 1600
    gloam: ...How did I know that?
    @wait 1500
    > Nobody answered him. Grudge had got up, and gone to see about some more wood. There was plenty of wood.
    @wait 1000
    murmur: That isn't how it goes, my lord. But it's how you always sang it.
    @wait 900
    murmur: You used to do it on purpose. It made somebody laugh.
    @wait 1100
    gloam: Who?
    @wait 1500
    murmur: ...I only look after the song.
    @wait 1200
    @fade out 1500
    > He lay awake, and tried to hum it to himself, and got it wrong in the same place every time. After a while he began to listen for something just after the mistake. He did not know what he expected to hear.
    @wait 700`, 'region1'],

  // --- the Appraiser ---------------------------------------------------------------------
  'before-1': ['boss', 1, `
    @party -190
    @at appraiser 190 44 l
    @fade in 900
    > There was a ticket on the door, and there was another one on the handle.
    @wait 500
    appraiser: Quiet, please.
    gloam: We haven't said anything.
    appraiser: You were about to.
    @wait 800
    > He looked along the line of them, the way that you would look along a shelf.
    appraiser: Golem, eight gold. Fire imp, four coppers. And that one is mine. That one has been filed.
    @emote murmur sweat
    @wait 600
    @walk murmur -60 50 60
    murmur: Please. I've got something that I have to...
    appraiser: There is a fine for that.
    murmur: It's only short. It's from...
    appraiser (panic): I said QUIET!
    @quake 3 260
    @wait 1500
    > It was the first loud thing that anybody had said in that valley for thirty years. He seemed to be more frightened of it than they were. He stood quite still until it had finished.
    @wait 1100
    appraiser (worry): You must excuse me. It's only that one can't HEAR, if people are...
    gloam: Hear what?
    @wait 1200
    appraiser: That isn't for sale.
    @wait 800
    gloam: You've got people in your drawers.
    appraiser: I have nine hundred and four, and I could tell you where every one of them is. How many did you have, my lord? When you sat down?
    @wait 1500
    gloam: I don't know.
    appraiser: And where are they now?
    @wait 1700
    @emote grudge tear
    gloam: I don't know that, either.
    @wait 800
    appraiser: Then you'll allow that one of us has been careful.
    @wait 1100
    gloam: They want to go home. Some of them want to go further than that.
    appraiser (worry): Well, they can't. That's what it's FOR! You take your eyes off a thing for one minute. You come down in the morning, and there's nothing on the stairs, and nobody has so much as left a NOTE!
    @wait 1500
    appraiser: I have never lost one. Not one. Not since I started.
    @wait 1200
    grudge: And the price of a visit, sir?
    appraiser: That's the Crown. That's all the Crown. His Majesty sent for me, when he was new. He wanted a figure for the Lady. He wanted to know what she'd been worth.
    @emote grudge alarm
    @wait 900
    appraiser: I told him that there wasn't one. I said that it couldn't be done. I'd only just found that out myself.
    @wait 900
    appraiser: And he said, "Then they can never finish paying it, can they?"
    @wait 1500
    appraiser: That's the Lady's Due. That's all that it is. It's a sum that I couldn't do.
    @wait 1500
    @emote gloam anger
    gloam: What have you put me down as?
    > He turned back a good many pages.
    appraiser: One chair. And one hundred years. It's the most expensive thing in the whole book. Nobody else has ever managed to waste so much.
    @wait 1500
    gloam: Yes. I'm quite angry about it.
    @wait 1000
    @face gloam r
    gloam: Murmur. How loud can you be?
    @wait 1100
    murmur: I don't know, my lord. I've never looked.
    gloam: Would you like to find out?
    @emote appraiser alarm
    @wait 1200
    murmur: ...There's a fine.
    @wait 700
    gloam: I'll pay it.`, 'boss'],

  'after-1': ['boss', 1, `
    @party -190
    @prop rubble 300 14 2
    @at appraiser 170 46 l
    @pose appraiser sad
    @song edie
    @fade in 1600
    > It was a long way down, and it took its time. When the last of it had landed there was a sound that nobody in the valley had heard for thirty years. It was only the wind.
    @wait 900
    > The clerks picked themselves up, and shook the snow off, and ran for home. One of them had gone back for the cat.
    > And then, out of all the drawers, one at a time, came nine hundred and four people who had been told to stay exactly as they were.
    @wait 900
    appraiser (panic): Don't! Don't move! Stay where you ARE! I haven't got you written DOWN!
    @wait 900
    > They did not go far. They stood about in the snow, like people outside a theatre, finding out who they had come with.
    @wait 900
    appraiser (sad): You don't know what you've done. I had them all safe. You shut your eyes for ONE MINUTE...
    @wait 900
    @walk murmur 66 50 60
    murmur: Please.
    @wait 1300
    murmur: Are you Edie's father?
    @wait 2200
    @song -
    @emote appraiser alarm
    appraiser (worry): ...What did you say?
    @wait 900
    murmur: I've got a message for you. I'm sorry that it's late. I did come. I came to your door with it that same morning. I said "please", and you wrote down that I was a noise.
    @wait 1900
    appraiser (sad): It was very early. I'd come down, and there was nobody on the stairs. I was trying to listen for her. And there was something at the door, and I couldn't HEAR...
    @wait 1100
    murmur: Yes. That was me.
    @wait 1700
    murmur: She came up the hill. There was only me up there. She had her nightdress on, and she was counting her steps out loud.
    @wait 1300
    appraiser (sad): ...She always did that.
    murmur: She said that she was all done. She'd only been stopping on to see that you ate something.
    @wait 1500
    murmur: I asked her if she'd said goodbye to you. She said, "He's asleep. He sat up with me for nine nights, and he's only just dropped off, and I'm not going to WAKE him."
    @song edie
    @wait 2400
    appraiser (sad): I only closed my eyes for a minute.
    @wait 1100
    murmur: She said that you'd say that. She said, "Tell him that it was a lovely long sleep, and he had his mouth open."
    @wait 2200
    appraiser (sad): But I'd have HEARD her. I hear everything. I would have heard her on the stairs!
    @wait 1500
    murmur: She went down them on tiptoe.
    @wait 2800
    murmur: So that you wouldn't.
    @wait 3200
    > He stood there in the snow, in the middle of what had been his office, holding his little ticket. He did not make a sound. He had had a great deal of practice.
    @wait 1800
    @walk fizz 110 60 80
    fizz (hurt): You can be LOUD. If you want to. It's allowed now.
    @wait 2600
    > So he was.
    @wait 1600
    @fade out 1800
    > It went on for a long time. All down the valley people came out on to their steps, and stood and listened, and nobody asked him to stop.
    @wait 1600
    @party -160
    @at appraiser 180 48 l
    @pose appraiser sad
    @fade in 1800
    > When it was over it was nearly morning. There was one thing left in all that rubble without a ticket on it.
    @item mirror
    @wait 900
    gloam: What's that?
    appraiser: That's the only thing I never could put a price to. I've shown it to forty buyers, and every one of them handed it back and went home early.
    appraiser: It isn't a looking-glass, you see. It shows you whoever you're most afraid to lose.
    @wait 1100
    gloam: What does it show you?
    @wait 1500
    appraiser (sad): A little bed. Somebody's made it.
    @wait 1300
    appraiser (sad): For a long time I thought that it was broken.
    @item none
    @wait 1200
    @emote grudge sweat
    grudge: My lord. I wonder if we might leave that one where it is.
    @wait 900
    gloam: It's mine. Isn't it?
    @wait 1200
    grudge: It was the worst of them to carry. I kept on looking behind me.
    @wait 1400
    - "I want it."
      gloam: I want it back.
      @wait 900
      grudge: You will not like it, my lord.
      gloam: No. But I'd like to know what I've got hold of.
    - "I don't want it."
      gloam: I don't think that I want it.
      grudge: No, my lord. Nobody ever does. You need not.
      @wait 1500
      gloam: But Murmur was frightened. And he went and knocked.
    @wait 1100
    > It was so cold that it burned. He held it up in front of his face, and looked.
    @item mirror
    @wait 1600
    > There was Fizz, asleep in a lamp. There was Murmur, in a drawer that was not quite shut.
    > There was Grudge, and he was a great deal smaller than he ought to have been, and all the way down one side of him there was a crack.
    @wait 1400
    > And behind them there was a chair, with a red scarf over the back of it. There was nobody sitting in it.
    @wait 2200
    @item none
    @song -
    @feel FEAR
    @wait 900
    gloam: Grudge.
    grudge: I am here, my lord.
    gloam: You've got a CRACK in you.
    @wait 700
    grudge: I have had it for years, my lord.
    gloam: What if it gets BIGGER? You're older than the CASTLE! You've been going up LADDERS! You did all those CANDLES, and I never once said to be CAREFUL!
    @wait 800
    gloam: Where's Fizz? He was right THERE! Where IS he?
    fizz: I'm HERE! I'm on your FOOT!
    gloam: Well, STAY there! It's snowing! You could go OUT!
    @wait 1000
    gloam: I THREW you at that! I picked you up, and I threw you at a CASTLE! All of you! Why did you LET me?
    @wait 900
    grudge: We are really quite good at it, my lord.
    @song tea
    @wait 1600
    gloam: I can't count you. I keep getting to three, and then I have to start again in case I did it wrong.
    grudge: Yes, my lord. That is what it is like.
    gloam: All the TIME?
    @wait 900
    grudge: One finds something to do with one's hands. I polish things.
    @wait 2000
    gloam: ...Is that what you were DOING?
    @wait 1900
    @emote grudge tear
    grudge: I came and stood by your chair every night, my lord, after you had gone off. Only until I had seen you breathe.
    @wait 2600
    gloam: I wasn't only sad. When I had it out. Was I?
    grudge: No, my lord. You were frightened that it would never stop.
    @wait 1500
    gloam: Who's the chair?
    @wait 2000
    grudge: ...That is not in this piece, my lord.
    @wait 1200
    gloam: No. All right. Don't tell me. I don't think that I could, just now.
    @wait 1600
    gloam: I've stopped being angry with you. I said that I'd let you know.
    @wait 900
    grudge: When was it, my lord?
    gloam: A while ago. I think that it was the ladders. I ought to have said so STRAIGHT AWAY. What if I hadn't SAID it?
    @wait 1500
    @walk grudge -196 52 50
    > Grudge came and stood where the king could reach him. After that he did not move for some time.
    @wait 1800
    @fade out 1600
    > The people from the drawers went home. All down the valley, one after another, somebody got up and opened a door.
    > There was an old man at the top of some stairs, with the door off its hinges, snoring as loud as he possibly could.
    @wait 900
    > And at six o'clock somebody went up a ladder, and took three blankets off a bell.
    @wait 900
    @sfx bell
    @wait 2200
    @sfx bell
    @wait 2200
    > The snow stayed exactly where it was. It always had.
    @wait 1200
    @fade in 1500
    murmur: Some of them haven't got a house to go to. They've been in there for longer than the houses have.
    @wait 700
    gloam: There's mine. There are some golems in it already. They wanted company.
    grudge: Would you ask them to use the third stair?
    @wait 700
    gloam: And tell them to walk about a bit, upstairs. At night. I'd like somebody to be able to hear it.
    @wait 1400
    appraiser: I shall need to write to all the families. I've only got the numbers. I never asked what they were called.
    @wait 900
    murmur: I know them. I could say them slowly.
    @wait 1500
    appraiser: ...What do I owe you? For the thirty years?
    @wait 1300
    murmur: It was only ever a message.
    @wait 2000
    @fade out 1200
    @clear rubble
    @gone appraiser
    @party -80
    @wait 500
    @fade in 1200
    gloam: Is the next one as bad as that?
    @wait 900
    grudge: No, my lord. The next one is a nice one. I remember thinking so when I put it down.
    @wait 1300
    gloam: Then why have you got that look?
    @wait 1100
    grudge: I am a rock, my lord. I have only the one look.
    @wait 1600
    > They went down towards the sea. He walked in the middle, that day, and every time the road turned a corner he counted them.
    > One. Two. Three. And then he left a space, and said, "Four."
    @wait 1500
    > He could not have told you why. But Grudge, who was in front, had to stop for a moment and look at the view.
    @wait 1500`, 'edie'],
};
