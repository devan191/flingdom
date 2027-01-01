/** The fourth part: a town that weeps by the clock, a boy who once wrote a letter, and what had been in the box all along. */
import type { SetName } from './script';

export const CROWN_SCENES: Record<string, [SetName, number, string, string?]> = {
  'region-3': ['arrive', 3, `
    @party -120
    @fade in 900
    > It took them four days to come up from the sea. The king sang for most of it. He got every one of the songs wrong, and after each of them he looked round to his left, and then he went on walking.
    @wait 500
    fizz: Do the one about the FROG!
    gloam: I've done the one about the frog.
    fizz: Do it WORSE!
    @wait 900
    > And at the top of the last hill there was a lady, standing beside the road.
    @emote gloam alarm
    gloam: Good evening.
    @wait 1300
    > She did not say anything. She was made of stone. She had a sword, and a long gown, and a hood, and inside the hood, where there ought to have been a face, nobody had put one.
    @wait 700
    murmur: "The Lady. Noble. Brave. Cruelly slain."
    @wait 1100
    gloam: Is that her?
    grudge: No, my lord.
    gloam: How do you know?
    @wait 1300
    @emote grudge dots
    grudge: ...She is standing up straight.
    @wait 1300
    fizz: There's ANOTHER one! There's one round the CORNER! There's LOADS of her!
    @wait 700
    gloam: They must have been very fond of her.
    grudge: I do not believe that they ever met her, my lord. I think that may be why there are so many.
    @wait 1500
    @walk gloam 126 42 70
    @face gloam l
    > He went and stood beside the stone lady, so that she was on his left. He looked up at her, and thought about it.
    @wait 1100
    gloam: No. She only came up to about here.
    @wait 900
    > He held out his hand in the air, quite flat, to show them. And then he seemed to forget that he was doing it. He stood there for some time with his hand on nothing.
    @emote grudge tear
    @wait 2200
    gloam: Is it a long way past here? The last piece?
    @wait 1300
    grudge: Not past it, my lord. No.
    @wait 1100
    > Down below there was a town with a great many clocks. All of the flags in it were halfway up. They waited to hear one of the clocks strike, so as to know what time it was, and after a while they stopped waiting.`],

  // --- in the rubble ---------------------------------------------------------------
  'ruin-6': ['ruin', 3, `
    @party -200
    @at qualm 130 40 l
    @at left1 184 22 l
    @at left2 236 40 l
    @at left3 288 22 l
    @at left4 340 40 l
    @at left5 392 22 l
    @fade in 700
    > There had been twenty-six of them in the wall. They did not sit down, or look at the sky. They got into a line. The one at the front took off a hat that he had not got.
    @wait 700
    qualm: Good evening. We are sorry to trouble you.
    gloam: You aren't troubling us. We've come to let you out.
    qualm: That is very good of you. We shall not take up much of your time.
    @wait 700
    > He coughed. He had been keeping it ready. "My lord. We are from the river, and we would not ask, if it was not..."
    @wait 900
    > Then he saw who else was there, and he stopped.
    @wait 900
    qualm: Oh. It is you.
    @emote grudge alarm
    grudge: I do not think that we have met.
    qualm: No. You would not have seen us. We were in the hedge.
    @wait 1500
    qualm: It was sixty years ago. We had come up to see his lordship. I knocked. I had the best hand for it. And nobody came, and we thought, it is early, they will be having their breakfast.
    qualm: So we got into the hedge, to wait. And then the door opened, and you came out. You had a bucket. You saw to the step.
    @wait 1900
    grudge: ...Yes.
    @wait 900
    qualm: You did the whole of it. And then you did it again. And then you sat down on it.
    @wait 1500
    qualm: We did not like to look.
    @emote grudge tear
    @wait 1900
    qualm: So we talked it over. And we thought that we had better not bother you. We could see that you had got enough on.
    @wait 1500
    qualm: They had a cart, at the bottom of the hill.
    @wait 3000
    gloam: You went away again because HE was upset?
    qualm: It did not seem like a good time.
    @wait 2200
    grudge: I would have let you in.
    @wait 1900
    grudge: No. That is not true. I should have said that he was not at home.
    @wait 1100
    qualm: Well, he was not. Was he?
    > He said it very kindly. He had had sixty years to think it over, and that was what he had come to.
    @wait 1900
    gloam: What was the rest of it? The speech?
    qualm: Oh, it will be out of date.
    gloam: I'd like to hear it.
    @wait 1100
    > So they did it. They had a line each. Some of them had forgotten theirs, and then the next one along would whisper it. There was a bank by the river that was falling in, and there were some children who played there, and they had thought that he would want to know.
    @wait 1500
    > That was all that it was.
    @wait 1900
    gloam: Thank you for coming. I'm sorry that you were kept waiting.
    @wait 1500
    @emote qualm heart
    > You could see it go all the way down the line. Somebody at the back said, "There. I TOLD you that he was nice."
    @hop left5 1
    @wait 1700
    qualm: How is the step?
    @wait 1300
    grudge: It has never come quite clean.
    qualm: We could have a look at it. There are twenty-six of us.
    @wait 2200
    grudge: ...The door is open. It has got a chair in it.
    @wait 1300
    grudge: You need not knock.`, 'dust'],

  'ruin-7': ['ruin', 3, `
    @party -200
    @prop schooldesk 150 24 2
    @fade in 700
    > It had been a schoolroom, at the very top. It must have held a hundred. There was one desk in it. It was quite a small one, and it had a crown cut into the lid, with a penknife, not very well.
    @wait 900
    gloam: Who has a whole school to himself?
    @wait 900
    > The drawer had come open. It was full of paper, and all of the paper had been screwed up, and then somebody had thought better of it and smoothed it out again. Murmur looked at the first one.
    @item letter
    @wait 700
    murmur: "Dear Demon." And that's crossed out.
    murmur: "Dear Lord Gloam. I hate you."
    @wait 900
    gloam: Yes. That's fair.
    @wait 900
    murmur: "Dear Lord Gloam. I am sorry that I said I hated you. I am the king. I am nine."
    @wait 1300
    murmur: "Dear Lord Gloam. Please may I ask you something? I can't ask it here. They only say Noble."
    @wait 1500
    murmur: "Dear Lord Gloam. My mother has died. I am allowed to be sad about it at noon, if I do it for the Lady."
    @wait 2200
    > There were four more. He read the next one to himself. Then he read it again, and then he read it out.
    murmur: "What was she like? Was she nice? Only, my mother has gone to where she is, and she doesn't know anybody there."
    @item none
    @song -
    @wait 3600
    fizz (hurt): What does the last one say?
    @wait 900
    murmur: It's very neat. He's done lines, and rubbed them out. "Dear Lord Gloam. What was she like? Yours sincerely, Aldous. King."
    @wait 1300
    gloam: But he's left out all of it.
    murmur: Yes. I think that's the one he sent.
    @wait 2600
    @emote grudge tear
    grudge: It was in pencil.
    @wait 1700
    > Nobody had asked him. He was looking at the desk.
    grudge: I remember that one. It was a wet morning. I thought, what an odd thing to want to know.
    @wait 1900
    gloam: And what did you put?
    @wait 2600
    grudge: You know what I put, my lord.
    @wait 2400
    gloam: Would she have? Looked after somebody's mother?
    @wait 1700
    grudge: She would have had her in by the fire before she had got her hat off.
    @wait 2200
    gloam: Then why didn't you SAY so?
    @wait 2800
    > It had been said to Grudge once before, in the rain, by a man on the doorstep. He had not had an answer that time either.
    @wait 1500
    > The king picked up the papers. He put them in order, all nine of them, and he folded them once, and buttoned them inside his coat.
    gloam: I'll do it. I'm late. But it's got my name on.`, 'edie'],

  // --- the Hall of Likenesses -----------------------------------------------------------------
  'keep-3': ['ruin', 3, `
    @party -310
    @clear rubble
    @crowd pics canvas1,canvas2,canvas3 45 -190 8 440 94 l 5
    @at keeper 300 40 l
    @fade in 1300
    > The Hall of Likenesses went up like a flock of pigeons, and it came down all over the lawn. There were six hundred and four of them. Every one had landed on its face.
    @wait 1100
    keeper (sad): Nobody's to tread on one, please. That's a hundred years.
    @wait 900
    gloam: Can I look?
    keeper: It's what they're for, sir.
    @wait 700
    @walk gloam -240 30 70
    @pose pics~9 up
    @sfx creak
    @wait 1100
    > It was a lady, with her chin up. She was looking at something a long way off, and she did not think a great deal of it.
    @wait 900
    gloam: No.
    @walk gloam -214 48 70
    @pose pics~18 up
    @pose pics~19 up
    @wait 900
    gloam: No. And no.
    @wait 500
    @&walk flaps -110 90 140
    @walk fizz -140 22 200
    @pose pics~1 up
    @pose pics~2 up
    @pose pics~28 up
    @pose pics~37 up
    @wait 400
    fizz: This one's got a CROWN on!
    flaps: This one's got a SWAN! She never had a SWAN! She'd have been SICK!
    @pose pics up
    @wait 1500
    > They turned over all of them. It took most of the afternoon. She was noble in every single one.
    @wait 1100
    gloam: They all look like each other.
    @wait 700
    keeper: Well, they would do, sir. When you got your new man in he'd say, "What did she look like?" And you'd show him the last one.
    @wait 1500
    gloam: And what did they show that one?
    keeper: The one before.
    @wait 1300
    murmur: And what did they show the first one?
    @wait 2600
    @emote keeper sweat
    keeper (worry): ...Do you know, nobody's ever asked me that.
    @wait 1100
    @walk keeper 180 2 60
    @song -
    @wait 700
    > He went and looked at the back, where the end wall had been. It was very small. Somebody had hung it the wrong way round, with its face to the bricks, and it had been there for so long that it had to be peeled off.
    @wait 900
    @walk keeper -56 46 70
    keeper: There's a label. "Number one. Done from life. Not suitable. She is laughing."
    @wait 1700
    @item sketch
    @wait 1100
    > It was only pencil. A man who painted signs had done it, at a crossroads, while she was asking him the way. It had taken him about ten minutes. You could see that she had not kept still for any of them.
    @wait 3400
    @item none
    @near 1.6 -214 46 1600
    @wait 1100
    @pose gloam smirk
    @wait 900
    > The king had his head on one side. One corner of his mouth had gone up. He did not seem to know that it had.
    @wait 900
    @pose gloam smile
    @wait 900
    > And then, a bit later, the other one went up after it.
    @wait 1900
    fizz: You're DOING it!
    gloam: Doing what?
    @wait 1100
    @emote grudge tear
    grudge: Nothing, my lord.
    @wait 1700
    @near 1 1400
    @pose gloam -
    gloam: Did she talk a lot?
    @wait 1300
    grudge: ...She did, my lord. Why do you ask?
    gloam: She looks as if she's just about to.
    @wait 2200
    ? likeness
      murmur: Otty had got the sock right.
      gloam: She'd got ALL of it right. She did it off my fingers.
      @wait 1300
    keeper (worry): But that isn't a bit like her.
    @wait 1900
    keeper (worry): ...Is it?
    @wait 1300
    gloam: It's the only one with anybody in.
    @wait 2600
    keeper (sad): I've dusted that wall every morning since I was fourteen. I thought that it was a bit of damp.
    @wait 1900
    gloam: Have you got a nail?
    @wait 900
    @prop hungsketch 60 30 2
    @sfx knock
    @song tea
    @wait 1100
    > They put her up on the gatepost, the right way round, where there was some light. Out of the whole of the Hall it was the only one that was hanging up.
    @wait 1500
    keeper (worry): What about the others, sir? I can't leave them lying about.
    @wait 1100
    gloam: You could turn them round. So that they can see her.
    @wait 1900
    @fade out 1500
    > And when they looked back from the bend in the road, he was still at it. He had got six hundred noble ladies leaning up against things, all over the lawn. He was going along the rows, making sure that nobody had got anybody in front of them.
    @wait 1100`, 'region3'],

  // --- the night before ----------------------------------------------------------------
  'eve-3': ['camp', 3, `
    @party -110
    @prop tomb 78 -8 1
    @fade in 1200
    > They stopped among the willows, where you could see down to the Lady's Rest. It was as big as a church. Somebody had lit it from underneath, to make it look sadder.
    @wait 900
    @at slippers 420 -3 l
    @&walk slippers 92 -3 50
    > Late on, when the town had gone to bed, a man came along the path with a candle and a plate. He had his slippers on. He put the plate down on the step, and sat down next to it, and leaned his back against the door.
    @wait 1100
    gloam: Who's he talking to?
    murmur: Her.
    @wait 700
    gloam: Can you hear it?
    murmur: Yes, my lord. I don't think that I ought to say.
    @wait 1500
    murmur: ...He had mutton.
    @wait 1100
    murmur: It was a bit dry.
    @wait 1500
    murmur: He says that somebody's coming to knock the house down. He says that he isn't frightened. He says that he's telling her so that SHE won't be.
    @wait 1900
    murmur: And now he's stopped. He's leaving a gap.
    gloam: What for?
    @wait 1100
    murmur: For her to say something.
    @wait 2600
    gloop: That's a long gap.
    murmur: He's used to it.
    @wait 2400
    > After a time the man got up. He straightened the plate, and patted the door twice, the way that you would pat a horse.
    @walk slippers 480 -3 60
    @gone slippers
    > He had left her the biscuit.
    @wait 1900
    @song tea
    gloam: I used to do that. Didn't I? Sit there, and not get an answer.
    @wait 900
    grudge: No, my lord. You never asked anything. It was I who did that.
    @wait 1900
    flaps: Well, I SAID.
    @emote fizz alarm
    fizz: Flaps!
    flaps: I DID, though! I said, "Don't!" And HE stood there, and he said, "Very good, my lord," and he went and got a SPOON!
    @wait 1300
    grudge: He asked me nicely.
    flaps: You should have said NO!
    @wait 2200
    grudge: Yes.
    @wait 1700
    grudge: I have thought so every day. You said no, and you were right, and you left. I said yes, and I was wrong, and I stayed.
    @wait 1500
    grudge: I have had a hundred years to work out which of us was the better friend. I have not been able to do it.
    @wait 3000
    > Flaps did not say anything. After a bit he came down off the tent pole. He walked across, which he hated, and he stood next to Grudge, and looked in the other direction.
    @walk flaps -20 40 60
    @wait 1300
    flaps: You've let your moss go.
    @wait 900
    grudge: I have been busy.
    @wait 700
    flaps: I'll do the back of it for you. You can't reach the back.
    @wait 2400
    - "I'd have wanted one of each."
      gloam: I think that I'd have wanted one of each.
      @wait 1300
      flaps: One of each WHAT?
      gloam: Somebody to go, and somebody to stay. If you'd both stayed I'd have thought that I was right. And if you'd both gone there wouldn't have been any candles.
    - "It wasn't either of you."
      gloam: It wasn't either of you. I was the one who asked.
      @wait 1500
      grudge: You were not very well, my lord.
      gloam: No. I don't think that he is, either.
      > He was looking at the plate on the step.
    @wait 1900
    gloam: What if he's right?
    grudge: My lord?
    gloam: Tomorrow. What if I ask him, and I did do it?
    @wait 2200
    > Grudge looked at the fire. You could see him pick something up, and put it down again.
    grudge: Then we shall have come all this way, my lord. And you will be told. And then I shall make some tea.
    @wait 1500
    @fade out 1500
    > The candle on the step had been left alight. It burned until about two. The king knew, because he was awake, and he had been keeping it company.
    @wait 700`, 'region3'],

  // --- King Aldous ---------------------------------------------------------------------------
  'before-3': ['boss', 3, `
    @party -190
    @prop palacesteps 190 30 2
    @prop halfmast 392 -6 2
    @at sentry 330 -75 l
    @at aldous 190 -30 l
    @fade in 900
    > He was standing at the top of his steps, in front of the gates, by himself. He had a black band on his sleeve. His crown was too big for him. Somebody had put a fold of paper in it, when he was nine, to keep it up. It was still there.
    @wait 700
    aldous: We don't see people without an appointment.
    gloam: I'm Lord Gloam.
    @wait 700
    aldous: We know who you are. We've got four hundred statues of what you did.
    @wait 1100
    aldous: We used to practise what we'd say to you. In the bath. We had thirty years at it.
    gloam: What was it?
    @wait 1700
    aldous (worry): ...It's gone. It was extremely good.
    @wait 1300
    gloam: I've come to ask you who I killed.
    @emote aldous alarm
    @wait 900
    aldous (worry): You don't KNOW?
    gloam: I had my heart out, and she was in it. I've got a bit of her back. I know where she used to stand. What was her name?
    @wait 2400
    aldous (worry): Nobody wrote it down.
    @wait 1100
    gloam: But you've got four hundred of her.
    aldous (sad): Well, we ASKED. We asked everybody. We went and asked... I asked...
    @wait 1500
    > He had said "I". It seemed to have got out by itself.
    @wait 900
    aldous (sad): I asked YOU.
    @walk aldous 188 -18 24
    @wait 1900
    aldous (sad): I wrote to you. I was nine. There wasn't anybody else who'd met her. I did it in my best writing.
    @wait 900
    > He put his hand in his coat. He did not have to feel about for it. It was a small white card, and it had been held so often that it had gone soft, like cloth.
    @wait 700
    @walk aldous 186 -6 24
    aldous (sad): "His lordship is not at home."
    @emote grudge tear
    @wait 1900
    aldous: So then I knew. If you hadn't done it, you'd have said.
    @wait 2200
    gloam: I know. I'm sorry.
    @wait 1300
    gloam: I was at home.
    @song -
    @wait 3000
    aldous (worry): You were IN?
    @walk aldous 182 5 40
    gloam: I was in the next room. I was in a chair.
    @wait 1900
    grudge: It was I who wrote that, sir. He never saw your letter. He never saw any of them.
    @wait 1100
    aldous (panic): Then DID he? Or DIDN'T he?
    @wait 2600
    > Everybody looked at Grudge. He had given his word about this. He had kept it for a hundred years, and he had carried it all the way to the sea. He turned it over once more, and looked at the back of it. And then he put it down.
    @wait 1700
    grudge: No, sir. He did not.
    @emote gloam alarm
    @wait 1500
    grudge: She did come to kill him. But it was raining. So he asked her in.
    @wait 1900
    aldous (worry): And then?
    grudge: And then she stopped on for a bit.
    @wait 1100
    aldous (worry): How long?
    @near 1.8 -40 30 4200
    @wait 700
    grudge: Forty years.
    @wait 3800
    gloam: ...Forty YEARS?
    grudge: Yes, my lord. She died in the chair next to yours. She was old. It was a Tuesday.
    @wait 2200
    @near 1.8 206 -34 1900
    @face aldous r
    @wait 1500
    > The king of Vigil had not moved. He was looking up at the flags. You could see him start to add it up.
    @wait 1500
    @face aldous l
    @song king
    aldous (worry): No. No, because it's a hundred YEARS. It's every DAY. There are people in the WALLS! I signed for them! I signed for every ONE of them!
    @wait 900
    aldous (panic): If you didn't kill her, then what have I DONE?
    @wait 2200
    @near 1.8 330 -60 1500
    @pose sentry sad
    @sfx tink
    @wait 2600
    @near 1 1700
    @wait 900
    @walk aldous 172 17 24
    aldous (sad): Say that you did it.
    @wait 1500
    aldous (sad): Please.
    @wait 1900
    - "I can't."
      gloam: I can't.
      @wait 900
      gloam: I'd have said so all the way here. I thought that I had. I'd got quite used to it.
    - "I would, if it helped."
      gloam: I would, if I thought that it'd help. I know a man who tried it. He was only being kind. It took him twenty-two years to get down off it.
    @wait 1500
    gloam: I can tell you what I did do. I sat down. That's all. It hurt, and I sat down, and I had somebody say that I wasn't in.
    @wait 1500
    gloam: You don't have to do that part. It isn't any better in there.
    @wait 2400
    @walk aldous 158 30 20
    @wait 1500
    > He was on the bottom step. He had got one foot out over the grass. Then somewhere behind him a door banged, and he looked round at it, as if he had been called in.
    @sfx slam
    @face aldous r
    @wait 1300
    aldous (panic): GUARDS! Shut the GATES! We don't want to HEAR it!
    @walk aldous 190 -18 150
    @wait 700
    @face aldous l
    aldous (panic): Tell them... Tell them that we're NOT AT HOME!
    @walk aldous 190 -34 150
    @gone aldous
    @sfx slam
    @quake 8 400
    @wait 2600
    @emote grudge tear
    gloam: That's what I said. Isn't it?
    grudge: Very nearly word for word, my lord.
    @wait 1900
    gloam: Somebody should have knocked it down.
    @wait 1100
    flaps: I'd have HELPED!`, 'region3'],

  'after-3': ['boss', 3, `
    @party -190
    @prop rubble 330 -4 2
    @prop tombdoor 200 14 2
    @at aldous 200 34 l
    @pose aldous blink
    @song -
    @fade in 1600
    > It came down quite softly, for forty tons. There was nobody in it. There never had been. All over the lawn people were getting up out of the flower beds, and finding their hats, and asking each other if it was all right to go home.
    @wait 900
    > Only the door was still up. It was not holding anything, and nothing was holding it. King Aldous was sitting on the step with his back against it, the way that he always did.
    @wait 1700
    aldous: I had an egg.
    @wait 900
    gloam: What?
    aldous: For my breakfast. I tell her.
    @wait 1900
    > He looked round, one side of the door and then the other. You could see right through to the hills.
    aldous (sad): I did know that there wasn't anybody. I had a look, when I was eleven. I just thought that it would be rude to stop.
    @wait 1500
    aldous (worry): Only, somebody ate the biscuits.
    @wait 1500
    @at perpetua 340 62 l
    @walk perpetua 268 52 50
    perpetua: That was me, my duck.
    @wait 1900
    aldous (worry): You don't LIKE biscuits.
    perpetua: I can't abide them.
    @wait 1100
    aldous (sad): Every NIGHT?
    perpetua (sad): You were nine. You came running down here in the morning, and you saw that the plate was empty. And your whole face went up. I hadn't seen it do that since your mum.
    @wait 1500
    perpetua (sad): I thought, I'll just do it until he's ten.
    @wait 3000
    flaps: That's IT! That's my BOX!
    @emote grudge alarm
    @fly flaps 110 30 260
    @wait 500
    @item chest
    > It had been under the floor. The fall had taken the lid off. It was full to the top of letters, tied up with string, and every one of them had been opened, and read, and folded up again along the same folds.
    @wait 900
    @item none
    flaps: That's MY post! That's forty of them! One a year, and I did every one of them MYSELF, over the mountains, in the AUTUMN! And I'd come in at that window up there, and he'd be waiting! And he'd read it standing up! And he'd say, "No answer."
    @wait 1100
    gloam: Who would?
    flaps: The KING! The OLD one! ALDOUS!
    @wait 1300
    aldous (worry): That's me.
    flaps: The one that you're called AFTER! Her BROTHER!
    @wait 2800
    aldous (worry): ...She had a brother?
    @wait 1500
    > Flaps pulled the first one out with his teeth. He carried it over, and put it down on the king's knee.
    @item letter
    @wait 900
    > It said "ALDOUS" on the front. Whoever wrote it had crossed something in a very great hurry, and the pen had gone through.
    @wait 1100
    aldous (sad): It's got my name on it.
    @wait 1900
    @song wren
    aldous: "Dear Aldous. I am not dead. I ought to have started with that."
    @wait 2600
    aldous: "I have not killed him, either. It was raining, and they had the kettle on. I shall do it when it stops."
    @wait 1500
    > He looked up. Nobody said anything. He took the next one.
    aldous: "Dear Aldous. It has stopped. I have had a cold. He sang to me until I got up to make him leave off."
    @wait 1100
    aldous: "Dear Aldous. There is a rock here. He is the best person that I have ever met, and he irons. You are not to tell him that I said so."
    @wait 1900
    @emote grudge tear
    grudge: ...She never told me that.
    @wait 1700
    aldous (laugh): "Dear Aldous. He opens the windows when it RAINS. I have told him, and I have TOLD him. He says that it looks lonely."
    @wait 900
    gloam: It does.
    @wait 1500
    > They had all come closer. Some of the guards had sat down on the grass. It was going round behind them, in whispers. "She's RUDE," somebody said. "The Lady's RUDE." They sounded as if they had been given something.
    @wait 1300
    @item none
    aldous (laugh): She's FUNNY! Nobody said that she was FUNNY! I've got her down as...
    @wait 1100
    aldous (sad): I've got her down as Noble.
    @wait 2200
    > They all ended the same way. "I expect that you have had a cold, or you would have written. Your loving sister, W." He read that forty times.
    @wait 1900
    aldous: "Dear Aldous. My hands are not what they were, so I think that this is the last. I was never sorry. I only wished that you would come and see. The third stair creaks. I always think that it will be a Thursday."
    @wait 3400
    aldous (sad): Why didn't he TELL anybody?
    @wait 1500
    flaps: I ASKED him that. He said that she'd gone up there to be a hero. He'd told the whole town. He said that they could do with a dead one. He didn't know what they'd do with one who was having a nice TIME.
    @wait 1700
    flaps: So he said that she was still fighting. He said it every year. It was forty years! They thought that she must be REALLY good at it!
    @wait 2400
    > There was one thing left at the bottom of the box. It was not from her. It had never been opened.
    @song -
    @wait 1100
    aldous: "To Lord Gloam." It's his writing. It's been sent back.
    @wait 700
    > He broke the seal. There was only one line.
    @wait 1100
    aldous: "Kindly tell her that I have had a cold."
    @wait 4200
    flaps: That was the year that I came without one. I sat on the window sill. I hadn't got anything to give him. He looked at me, and he went and got his pen.
    @wait 2400
    aldous (sad): There's something pinned to it.
    @wait 1500
    > It was a small white card.
    @wait 2400
    aldous (sad): "His lordship is not at home."
    @emote grudge alarm
    @wait 3400
    murmur: There's a time on it. It came by the first post. It was ten past nine.
    @wait 3400
    > Everybody there looked at the clock. They had been looking at it for a hundred years.
    @wait 2600
    grudge: That is the first one.
    @wait 1900
    grudge: You can see that it is. I had not learnt to lean on the "NOT".
    @wait 2600
    grudge: There was a heap of them on the mat. I had just had the cards done. I thought that it would be less trouble for him, if he need not know that anybody had written. I did not open it. I did not look to see who it was from.
    @wait 2200
    grudge: He had got as far as saying that he was sorry. It had taken him forty years. And I told him that there was nobody in.
    @wait 2600
    @emote grudge tear
    grudge: It was me. All of it. It was that one card.
    @wait 2200
    grudge: Bram. And his Nell. It was ME, my lord.
    @wait 4000
    > He did not make a noise. He had only stopped holding himself up. It was the first time that any of them had seen that he could.
    @wait 1100
    @walk gloam -150 44 60
    @pose gloam kneel
    @wait 1500
    gloam: You haven't got the whole of it.
    @wait 2200
    grudge: I have, my lord.
    gloam: No. I've got hold of this end. I was in the next room, Grudge. You'd have needed somebody to ask, and I'd told you never to ask me.
    @wait 1700
    aldous (sad): And I've got some. I've got thirty-one years.
    @wait 1500
    flaps: ...I could have said who it was FROM. I was right there on the window sill. I was in a MOOD.
    @wait 2200
    > It was not that it got any smaller. But they had all got a hand under it. After a while Grudge found that he could stand.
    @wait 1900
    @pose gloam -
    > The king held out his hand for the card. He looked at it for some time. Then he asked if anybody had a pen.
    @wait 1500
    > He crossed out one word. He gave it to Aldous.
    @wait 1900
    aldous (sad): "His lordship is..."
    @wait 1100
    aldous (sad): "...at home."
    @wait 2600
    @song tea
    gloam: You asked me something. I'm late. She'd have looked after her. Your mother. She'd have had her in by the fire before she had got her hat off.
    @wait 3400
    ? ruin-7
      > King Aldous had not told anybody that part. He had crossed it out. He looked at the edge of the papers, sticking out of Gloam's coat, and he saw that somebody had smoothed them flat.
      @wait 1900
    ? !ruin-7
      aldous (sad): I never put that. I crossed that part out.
      grudge: It showed through, sir. In the pencil. I did see it. I have always known that I did.
      @wait 1900
    aldous (sad): Perpetua. What was she LIKE?
    perpetua: Who, my duck?
    @wait 1500
    aldous (sad): Mum.
    @wait 2600
    perpetua (sad): Oh, my love. Don't you know?
    aldous (sad): I've got Noble. I've got Brave.
    @wait 1100
    perpetua (laugh): NOBLE? She slid down the banisters! In her crown! She broke her arm on an AMBASSADOR!
    @wait 3000
    > His face went up. It stayed up there for a moment, as if it had not decided. And then it came down, all at once, like a wall.
    @pose aldous sad
    @wait 900
    > It was twenty to four in the afternoon. It was not for the Lady at all.
    @wait 3400
    @fade out 2000
    @wait 900
    @clear rubble
    @clear tombdoor
    @gone perpetua
    @party -250
    @at aldous 60 40 r
    @pose aldous -
    @at tobit 150 48 l
    @at lavender 236 34 l
    @at gil 300 62 l
    @at otty 208 80 l
    @at perpetua 6 28 r
    @prop dryfount 350 10 2
    @song region3
    @fade in 1500
    > The next day was a market day. At one minute to twelve everybody in Vigil put down what they were carrying.
    @wait 900
    aldous (worry): It's stopped. The Due. All of it. Nobody owes anybody anything. And they're to open the walls, and the lamps, and I'm going to go round and... I don't know. I'm going to go round.
    @wait 900
    aldous (worry): And it isn't for the Lady today. She'd have hated it. It's for... It's for whoever you've got.
    @wait 1900
    > Nobody knew where to look. Tobit Knell got out his watch.
    @wait 1300
    @song -
    > He put up his hand.
    @wait 3000
    > They did not do it properly, this time. They were not all together. It started over by the chapel, where the list was. Somebody said, "Oh, PETE." And then it went along the wall.
    @wait 1500
    lavender (sad): Oh. There's some. There IS some. Oh, Joss, you daft old man, there's LOADS.
    @wait 2400
    > Gil Marram had taken his cap off. He was saying a name.
    @wait 2600
    > It was a minute. Then it was a minute and a half.
    @wait 1900
    @emote tobit alarm
    > Tobit looked at the watch. He had his other hand still up in the air. He looked at the corner of the road. It was only round there.
    @wait 2200
    tobit (sad): I should have run.
    @wait 2600
    tobit (sad): Annie. I should have RUN.
    @wait 2200
    > And he sat down on the edge of the fountain, and put both hands over his face. He had to put the watch down to do it.
    @sfx tink
    @wait 3400
    > So there was nobody to say when it was over.
    @wait 3400
    > It went on for most of the afternoon. There was a good deal of laughing in it. People kept on saying, "Do you remember?" An old man was doing an impression of his wife getting out of a boat.
    @wait 1500
    otty: What was YOURS like?
    aldous (laugh): She slid down the BANISTERS!
    @wait 1900
    > And at some time or other in the middle of it, when nobody was looking, the clock over the square said "t". It thought about that. And then it said "ck".
    @sfx tink
    @wait 2200
    > It was ten past nine in Vigil. And then it was eleven minutes past.
    @wait 3000
    @fade out 1600
    @gone tobit
    @gone lavender
    @gone gil
    @gone otty
    @gone perpetua
    @clear dryfount
    @party -190
    @at aldous 120 50 l
    @wait 500
    @fade in 1400
    aldous: Where is she? Really?
    @wait 900
    gloam: I don't know. I never asked where they...
    @wait 1900
    > He stopped. He was thinking about a scarf.
    @wait 2200
    @face gloam l
    gloam: Grudge. Whose is the other one? By my gate?
    @wait 3000
    grudge: You had better come and see, my lord.
    @wait 2600
    @face gloam r
    gloam: She's by my gate. I walked right past her.
    @wait 1500
    aldous (worry): May I come? Not now. I've got to go round. I don't know what I'd say to her.
    gloam: You could tell her what you had for your dinner.
    @wait 2200
    aldous: What day should I come?
    @wait 1500
    > Nobody had to think about that.
    @wait 1500`, 'region3'],
};
