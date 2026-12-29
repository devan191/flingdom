/** The third part: a town that is about to leave, the man who told it something kind, and what was left out of a tune. */
import type { SetName } from './script';

export const COAST_SCENES: Record<string, [SetName, number, string, string?]> = {
  'region-2': ['arrive', 2, `
    @party -120
    @fade in 900
    > They came down out of the snow by a road that had been going downhill for two days. The air began to smell of salt, and tar, and somebody frying something.
    @wait 500
    fizz: Who SPILLED it?
    grudge: That is the sea, Fizz.
    fizz: ALL of it?
    grudge: I believe that there is more round the corner.
    @wait 800
    @emote gloam alarm
    gloam: Nobody's to go near the edge.
    murmur: Which edge, my lord?
    gloam: Any of them. It's all edge. Fizz, come and stand on this side. Grudge, can you swim?
    @wait 700
    grudge: I can walk, my lord. It takes me longer to come up again.
    gloam: Then you're to hold on to somebody.
    @wait 1000
    > He had been like this ever since the snow. He had looked under every bridge before he would let them cross it. They had all been very good about it.
    @wait 900
    @walk gloam 40 50 90
    gloam: You said that this one was nice.
    grudge: Yes, my lord. It was the only one that did not weigh anything. I had to keep it buttoned up. I was not afraid that I would drop it. I was afraid that it would go up.
    @wait 900
    gloam: What does it do?
    grudge: Only that. It goes up.
    @wait 1100
    grudge: I had not meant to stop here at all. It was very late, and I was nearly empty, and I heard some people singing. It did not seem right to put this one down a hole. So I left it where there was somebody in.
    @wait 900
    gloam: Then why do you keep on having that look?
    @wait 1000
    @emote grudge dots
    grudge: It is only the wind, my lord. It gets in my cracks.
    @wait 900
    murmur: Nobody's singing now.
    @wait 1100
    > They listened. There was the water. There were a great many gulls. And there was something else, very high up, that creaked.
    @wait 700
    @prop skyship 300 0 2
    fizz: Look! LOOK! There's a BOAT! It's fallen UP!
    @pan 230 1800
    @wait 2600
    > It hung in the sky over the harbour, on more ropes than you could count. It was gold from one end to the other. It was the most beautiful thing that any of them had ever seen, and it was not going anywhere at all.
    @pan 0 1300
    gloam: What if it comes down?
    @wait 800
    grudge: Yes, my lord. I expect that they lie awake over that.`],

  // --- in the rubble ---------------------------------------------------------------
  'ruin-4': ['ruin', 2, `
    @party -200
    @prop strawbox 170 26 2
    @fade in 700
    > When the wall fell in they had all gone up through the hole at once, like sparks up a chimney. There were hundreds of them. You could still see the last few, a long way off, chasing each other round the lighthouse.
    @wait 700
    > There was one who had not gone. He was sitting in the straw at the bottom of a box. He had burned down so low that he was mostly a colour.
    @at spill 166 -7 l
    @wait 800
    spill: Is somebody there? Have I gone out?
    @wait 700
    @walk fizz 72 40 90
    fizz: No! You're ON! You're... yes. You're on.
    spill: Oh, good. I can't always tell, now. I used to be able to see my own feet.
    @wait 900
    spill: Have I missed it?
    fizz: Missed WHAT?
    spill: The birthday. It's somebody's birthday tonight. Mr. Snell came round and said.
    @emote grudge dots
    @wait 900
    spill: It's ALWAYS somebody's. Isn't that nice? I've done three hundred and sixty-one. I've never actually seen one. You can't, from up a pole. But I thought about them all down there, with the cake, and being able to see what they were eating. And I'd think, that's me. I'm doing that.
    @wait 1500
    > Fizz opened his mouth. He looked at the king. The king shook his head, just a very little.
    @wait 1200
    spill: Whose is it tonight?
    @wait 2400
    fizz: ...It's YOURS.
    @wait 1100
    spill: Mine?
    fizz: It's YOUR birthday! It's yours! That's why we CAME!
    @wait 700
    spill: But I haven't got anything ready!
    fizz: You don't HAVE to! It's all the OTHER people who get it ready! That's how it WORKS!
    @wait 900
    @walk gloam 34 58 80
    @pose gloam kneel
    gloam: Many happy returns. What do they call you?
    spill: Spill.
    gloam: Happy birthday, Spill.
    murmur: Happy birthday, Spill.
    grudge: Many happy returns of the day, sir.
    @wait 900
    > He looked round at all of them. He had gone quite pink.
    spill: Is there a cake?
    @wait 800
    gloam: Grudge. Is there a cake?
    @wait 900
    grudge: There is half a biscuit, my lord.
    @wait 700
    > It was put on a stone in front of him. Everybody agreed that it was a very good one.
    fizz: And you have a CANDLE! And you blow it OUT, and you get a WISH, and it's...
    @wait 1500
    > He stopped. You could see it arrive.
    @emote fizz tear
    @wait 1900
    spill: Where's the candle?
    @wait 2400
    spill: Oh! Is it ME?
    @hop spill 1
    spill: It IS me! I'm the candle!
    @wait 1100
    spill: I've never had a wish. I shall have to do a good one.
    @wait 700
    fizz (hurt): You don't have to do it NOW. You can SAVE them. You can save them for AGES.
    @wait 1300
    spill: I don't think that I'd better. I might miss it.
    @wait 1100
    spill: You've all got to look the other way. Or it doesn't work.
    @face gloam l
    @face grudge l
    @face murmur l
    @face fizz l
    @wait 1100
    > So they looked the other way. Behind them somebody very small took the biggest breath that he had got.
    @wait 2300
    @gone spill
    @sfx tink
    @wait 3000
    > When they turned round there was a bit of smoke, and the biscuit. It had one very small bite out of it.
    @wait 2000
    fizz (hurt): What did he WISH?
    @wait 900
    grudge: I do not think that one is ever told, Fizz.
    @wait 1500
    fizz (hurt): I told him a LIE. It isn't anybody's birthday. It's just TODAY.
    @wait 1300
    gloam: When was it really?
    murmur: Nobody will have written it down. They came in a box.
    @wait 1000
    gloam: Then I'll write it down. It's today. It can be today every year.
    @wait 1500
    > There was one spark left in the straw, about the size of the head of a pin. He put his hand round it, and opened the little door of Bram's lantern, and let it go in with the others.
    @item lantern
    @wait 1900
    @item none
    > Fizz did not shout for the rest of that day. It was extremely quiet. Nobody liked it at all.`, 'tea'],

  'ruin-5': ['ruin', 2, `
    @party -200
    @prop crates 190 16 2
    @at seam 90 46 l
    @at seamling 134 58 l
    @fade in 700
    > It had been a dry dock, with half a ship in it. The planks had come down all over the quay. And in between the planks, where anybody else would have put tar, there were slimes. They were very long and very thin, and not one of them had moved.
    @wait 700
    gloop: Hello. You can come out now. It's fallen down.
    @wait 700
    seam: Is she leaking?
    gloop: No. There isn't a she.
    seam: Only, if one of us moves, she leaks. They were very clear about it. They said that there would be people on board.
    @wait 900
    gloam: How long have you been holding that together?
    seam: What year is it?
    @wait 1100
    > Nobody liked to say.
    seam: You get used to it. You think about being flat. We had a little one who used to giggle, but you can't, you see, in a seam. It lets the water in. He's got ever so good. He hasn't done it for years.
    @wait 700
    seamling: Twelve.
    @wait 1500
    gloop: Can you still bounce?
    @wait 700
    seam: I don't think that we do bounce. I think that was some other people.
    gloop: You do. It's only falling over. You just don't mind it as much.
    @wait 600
    @hop gloop 1
    @wait 900
    > It was not a very big one. But all along the quay a great many eyes had come open.
    @hop gloop 2
    @wait 700
    @hop seam 1
    seam: Oh! Oh, that's... No, I'm sure that I shouldn't.
    @hop seam 1
    @wait 500
    seamling: Me!
    @wait 400
    @hop seamling 3
    > He went up much farther than he had expected. He came down on the top of Grudge's head, which was very hard. And he went off it, in a long curve, over the wall, and into the sea.
    @sfx bell
    @quake 3 200
    @gone seamling
    @wait 900
    grudge: I beg your pardon.
    @wait 1500
    @emote gloam alarm
    gloam: Is he all RIGHT? Can he SWIM? Somebody get him OUT!
    @wait 1500
    > And from a long way down there came a noise. He had been keeping it for twelve years, and it all came up at once.
    @wait 1100
    > It set off the next one. It went along the quay like a fire along a fence. In about a minute there were sixty slimes in the air, and every one of them was aiming for Grudge.
    @shower slime grudge 9000
    @hop seam 9
    @hop fizz 6
    @hop murmur 5
    @wait 1800
    fizz (happy): Do it AGAIN! Do ME! Do it off ME!
    grudge: I am quite all right, my lord. I believe that I am being useful.
    @wait 1300
    > Even Murmur was laughing. It made him go in and out, like a curtain. The king stood in the middle of it all, with both his hands held out, ready to catch somebody.
    @song -
    @wait 1700
    gloam: I can see that it's funny.
    @wait 900
    gloop: Can you, my lord?
    gloam: He went off your head, Grudge. I know that it was a funny thing to happen. I can see it quite well. It's like looking in at somebody else's window, when they're having their dinner.
    @wait 1400
    gloam: And I keep thinking, don't lean back on that chair.
    @wait 1900
    gloop: You used to laugh so much that you had to sit down.
    gloam: Did I? What at?
    gloop: Nothing, mostly. It was never very good. There was somebody who could always set you off. She'd only got to NOT laugh.
    @emote grudge alarm
    @wait 1300
    gloam: Who had?
    @wait 1600
    gloop: ...I'd better go and see about the ones in the water.
    @walk gloop 420 60 70
    @wait 700
    > He went off along the quay. He did not bounce. The king noticed that he was the only one there who was not.`, 'party'],

  // --- the Custom House ---------------------------------------------------------------------
  'keep-2': ['ruin', 2, `
    @party -300
    @hide giltrubble
    @hide anchor
    @prop giftshelves 60 0 2
    @prop customfront 60 0 2
    @at dog 60 26 l
    @pose dog sit
    @at clerk 270 44 l
    @fade in 1200
    > There was only the front of the Custom House left. Nothing was holding it up. It had just not thought of falling down yet.
    @wait 900
    fizz: There's a DOG!
    @wait 700
    clerk: Oh, he's always there. He was put down as a payment, and he howled, so we gave him back. That's four years ago. He won't go home.
    @wait 700
    gloam: What's he waiting for?
    clerk: I couldn't tell you, sir. There isn't a place for it on the form.
    @wait 900
    @sfx creak
    @quake 3 500
    gloop: I should come away from there, if I were you.
    @emote clerk alarm
    @walk clerk 340 70 200
    @topple customfront 1100
    @wait 1700
    > It came down flat, all in one piece. The dog was sitting exactly where the door was.
    @wait 1300
    fizz (happy): He didn't even LOOK!
    @wait 1500
    @song -
    > And behind it there were the shelves. They went all the way along, and all the way up, and there was a ticket on everything.
    @wait 1900
    @walk clerk 206 84 90
    @face clerk l
    gloam: What is it all?
    @wait 900
    clerk (worry): It's what makes them happy, sir. It comes in here to be weighed. I've done it for eleven years. It doesn't weigh anything. You put it on the scales, and the needle doesn't move.
    @wait 1100
    clerk (worry): And then they get on, to go home. And they've gone down by half a stone.
    @wait 1500
    @crowd town folk5,folk6,folk7,folk8 8 500 46 640 96 l 2
    @drift town -180 0 110
    > The people had come along the front with their suitcases. They stopped a good way back. "That's my teapot," said somebody.
    @wait 900
    > Nobody went and got anything. They had been given a ticket for it.
    @wait 1900
    @pose dog -
    @wait 700
    > It was the dog who went.
    @walk dog 130 2 70
    @walk dog -60 2 60
    @wait 700
    > He went along the bottom shelf with his nose down. He went past a good many things that anybody would have been glad to have.
    @walk dog -170 2 60
    @wait 500
    @gone dog
    @at dogback -170 2 l
    @hop dogback 1
    @item tag
    > "STICK, ONE. WEIGHT, NIL."
    @wait 1300
    @item none
    clerk (worry): That's Mr. Pellow's. He asked me if I was sure.
    @wait 1100
    @at pellow 320 60 l
    @walk pellow 142 60 80
    @walk dogback 90 58 130
    @pose dogback sit
    @wait 700
    > He sat down in front of a man with a suitcase, and he waited.
    @wait 1500
    pellow (worry): Not now, boy. We're off in the morning.
    @wait 1900
    pellow (worry): You can't take a dog, you see. So there didn't seem to be a lot of sense in going on with it.
    @wait 1100
    @walk gloam -30 66 80
    @near 1.4 70 40 1300
    gloam: What does he want you to do?
    pellow: Throw it.
    gloam: Why?
    @wait 700
    pellow: So that he can bring it back.
    gloam: And then what do you do?
    pellow: You throw it again.
    @wait 1100
    gloam: How many times?
    @wait 2400
    pellow (sad): I don't know. We never got to the end of it.
    @wait 2600
    > He put down his suitcase. He had to undo his fingers to do it.
    @wait 900
    @near 1 900
    @gone dogback
    @at dog 90 58 l
    @hop pellow 1
    @sfx bark
    @&throw stick 140 60 -226 92 900
    @wait 200
    @walk dog -212 92 430
    @clear stick
    @gone dog
    @at dogback -212 92 r
    @song party
    @walk dogback 92 60 400
    @hop town 1
    @wait 500
    pellow (laugh): He's still GOT it!
    @gone dogback
    @at dog 92 60 r
    @hop pellow 1
    @sfx bark
    @&throw stick 150 60 278 96 800
    @wait 150
    @walk dog 270 96 430
    @clear stick
    @gone dog
    @at dogback 270 96 l
    @walk dogback 190 62 400
    @wait 500
    @hop fizz 4
    fizz (happy): Do it in the SEA! Throw it in the SEA!
    @emote gloam sweat
    gloam: Not in the sea. What if he can't...
    @gone dogback
    @at dog 190 62 l
    @hop pellow 1
    @sfx fling
    @&throw stick 150 60 -330 -44 1100
    @wait 200
    @walk dog -300 -8 460
    @gone dog
    @clear stick
    @wait 2600
    > It went quiet, all along the front. The king had both of his hands over his eyes.
    @wait 2600
    @at dogback -300 -8 r
    @walk dogback -190 44 200
    @hop dogback 3
    @wait 500
    fizz: I'm all WET!
    @hop fizz 2
    @wait 900
    > He had brought it back. He shook himself over everybody, one at a time, so as to be fair.
    @walk dogback 100 60 240
    @pose dogback sit
    @wait 1300
    @prop bigscales 256 26 2
    @song tea
    clerk (worry): Mr. Pellow? Would you mind, sir? It's only for my own satisfaction.
    @walk pellow 236 30 70
    @wait 900
    > He got up on the scales with the stick in his hand. The needle went round, and it kept on going round, and it stopped.
    @wait 1100
    clerk: Up by half a stone.
    @wait 1500
    > He looked at the stick. He looked at the dog. He got out his pencil, and then he stood there, because there was not a column for it.
    @wait 1900
    gloam: You'll have lost your place in the queue.
    @wait 900
    pellow: I expect that I have.
    @wait 1300
    pellow: Do you mind if I just...?
    @wait 700
    @gone dogback
    @at dog 100 60 l
    @hop pellow 1
    @&throw stick 230 36 -420 70 1000
    @sfx bark
    @walk dog -480 70 430
    @gone dog
    @clear stick
    @wait 700
    @walk town~1 120 6 60
    @wait 500
    > Then the lady went and got her teapot. She looked round, to see if anybody minded. And when nobody did, she wrapped it up in a vest, and put it into her suitcase.
    @walk town~1 300 50 60
    @drift town -130 -34 60
    @wait 1100
    > By the time it was dark there was nothing on the shelves but the tickets.
    @wait 900
    @fade out 1500
    > And they all went back, and sat down on their cases, and looked up. But that night there was something running up and down in front of them. It would not let them alone. It wanted somebody to throw it something.
    @wait 900`, 'region2'],

  // --- the night before ----------------------------------------------------------------
  'eve-2': ['camp', 2, `
    @party -110
    @hide crates
    @prop farpier -190 0 2
    @prop skyship -300 -44 1
    @fade in 1200
    > They made their fire on the breakwater. The golden ship hung over the harbour with every one of her lamps lit, and underneath her it was the last night again. You could hear somebody making the speech.
    @wait 900
    > People clapped. Then it went quiet, for about as long as a song would have been.
    @wait 1400
    murmur: That's where it goes. They've left a gap for it.
    @wait 1200
    @song -
    @wait 900
    > Very late, when all the windows were dark, a rope came down out of the ship.
    @near 1.7 -170 -30 1600
    @prop rope -300 -40 1.3
    @sfx creak
    @wait 900
    @at barehead -300 -80 r
    @fly barehead -300 -40 22
    @wait 700
    fizz: Who's THAT?
    gloop: Sh.
    @walk barehead 22 -40 46
    @wait 900
    @face barehead l
    > He turned round at the end of the pier, and pulled his coat down straight, and faced the town. He had left his hat behind.
    @wait 1300
    barehead: Ladies and gentlemen.
    @wait 1500
    barehead: Friends.
    @wait 1900
    barehead (worry): There is something that I ought to have...
    @wait 3400
    @pose barehead sad
    @wait 2600
    > There was nobody there. There was only the water, going up and down under the boards.
    @wait 1100
    @pose barehead -
    @walk barehead -300 -40 34
    @fly barehead -300 -80 16
    @gone barehead
    @sfx creak
    @clear rope
    @near 1 1500
    @wait 1500
    fizz: He ought to have WHAT?
    gloop: He doesn't know. That's as far as he gets.
    @wait 900
    gloop: He does that every night. He used to do it right next to me. He'd put his hand on my head. He thought that I was a post.
    @wait 900
    gloam: What is it that he wants to say?
    gloop: I don't think that I ought to tell you. He never told me. He only told the post.
    @wait 1500
    @song tea
    gloam: Why doesn't he just say it?
    @wait 900
    gloop: I expect that it was only little, to start with. If you say it the same night, it's little. But everybody had gone home so happy. So you think, I'll do it in the morning.
    gloop: And then it's the morning, and it's got a whole night on it.
    @wait 1100
    gloop: You'd think it would wear off. It goes the other way. It's like when something grows on you, in the sea. You're the same as you were, underneath. But nobody's going to pick you up.
    @wait 1500
    fizz (hurt): I told one. I told one to SPILL.
    gloop: Did it do any good?
    @wait 1100
    fizz (hurt): ...Yes.
    gloop: That's the trouble with them.
    @wait 1900
    gloam: You know a lot about it, Gloop.
    @emote gloop sweat
    @wait 1300
    gloop: I've got one as well, my lord.
    @emote grudge alarm
    @wait 900
    gloam: Is it for me?
    gloop: It's always been for you. I've got as far as "My lord".
    @wait 1500
    - "You can tell me now."
      gloam: You could tell me now. There's only us.
      @wait 1400
      gloop: I don't think that I'd better. You've got the frightened one, and you haven't got the other one yet. I think that you'd want them the other way round.
      gloam: Is it as bad as that?
      gloop: It isn't bad, my lord. It's just true.
    - "It can wait until you're ready."
      gloam: It can wait. You tell me when you're ready.
      @wait 1500
      gloop: That's what HE says.
      @wait 1100
      gloam: ...Yes. I suppose that it is. Then you tell me tomorrow.
      gloop: Yes, my lord. If there's one left over.
    @wait 1500
    @fade out 1500
    > Nobody slept much. Every so often somebody turned over, and began to say something, and then said that it was nothing, and good night.
    @wait 700`, 'region2'],

  // --- Captain Escrow ---------------------------------------------------------------------
  'before-2': ['boss', 2, `
    @party -190
    @at escrow 190 44 l
    @fade in 900
    > He came down the rope hand over hand. He had his hat on, and a parrot on his shoulder, and he had started talking before he got to the bottom.
    @wait 400
    escrow (laugh): Step up, step UP! Berths for the Far Side! Last few! No Due, no winter, and oranges as big as your HEAD!
    gloam: I'm Lord Gloam.
    escrow (laugh): Then you'll be wanting a CABIN!
    gloam: No, thank you. I've come to bring it down.
    @wait 900
    > He turned round to the quay. He had the biggest voice that they had ever heard. It went right along to the lighthouse.
    escrow (talk): D'YOU HEAR THAT, MY FRIENDS? HE MEANS TO SINK HER! THE VERY NIGHT BEFORE WE SAIL!
    @quake 2 200
    @wait 900
    > All along the front, people stood up with their suitcases.
    @wait 700
    @walk escrow 110 52 70
    > Then he came a step closer. It was as if somebody had put a hand over a lamp.
    escrow (worry): When?
    @wait 700
    gloam: What?
    escrow (worry): When were you thinking of? Only, I'd be very much obliged to you if it was today.
    @emote grudge alarm
    @wait 1100
    escrow (worry): You'd be doing me a kindness. They'd be ANGRY, d'you see. It's good and clean, is angry. They'd say, "We'd have been there by now, if it hadn't been for him." And they could all go home.
    @wait 900
    gloam: And what would you say?
    escrow: That it was beautiful. I'd tell them every night. For just as long as they liked.
    @wait 1500
    gloam: Is there a Far Side?
    @wait 1100
    escrow (laugh): IS THERE A FAR SIDE, HE SAYS!
    @wait 1900
    escrow (sad): ...Sixty days. And then we were down to the biscuit, and I turned her round.
    @wait 1500
    escrow (sad): I'd got it all ready. I'd practised it the whole way back. "There's nothing there, my friends. There's only more of it." And we came round the light, and they'd got every lamp in the town lit. They were SINGING.
    @wait 900
    escrow (sad): And there was a little girl stood up on a barrel. She'd got no front teeth. She shouted, "What's it LIKE?"
    @wait 2200
    escrow (sad): I only meant it for the one night.
    @wait 1900
    gloam: I know somebody who did that.
    @face gloam l
    @emote grudge tear
    @wait 900
    gloam: He had something to tell me, and he didn't, for a hundred years. He was being kind.
    @face gloam r
    escrow (worry): And was it?
    @wait 900
    gloam: Yes. It was horrible.
    @wait 1100
    gloam: I shouted at him. And then I was angry for about a week. And then I'd got him back. I hadn't known that he was gone. I'd only had somebody who went quiet when I came in.
    @wait 1700
    grudge: ...Yes, my lord. It was a great deal quieter than I had realised.
    @wait 1300
    gloam: So I'll knock it down. But I won't say that it was me who spoiled it.
    escrow (panic): But you've GOT to! You're the DEMON! What ELSE are you FOR?
    @wait 1700
    @emote gloam sweat
    gloam: They do say that I killed somebody. It's why everybody has to pay. I don't remember it. I can't tell if I did, or if somebody just meant to tell the truth in the morning.
    @emote grudge alarm
    @wait 1500
    gloam: I'd like it if somebody had SAID. I'd like it whichever way it was.
    @wait 1900
    escrow (sad): They'll hate me.
    gloop: Some of them will. It isn't as bad as the night before.
    @wait 800
    escrow (worry): Who said that?
    gloop: Me. I'm the post.
    @emote escrow alarm
    @wait 1300
    gloop: You got as far as "ought to have".
    @wait 2300
    > He looked at Gloop, and he looked at the quay. He had nothing on his face at all. Then he put his hat straight, and the big voice came back. He did not seem to have another one.
    @wait 900
    @walk escrow 200 44 110
    escrow (panic): ALL HANDS! ALL HANDS ON DECK! HE SHAN'T HAVE HER! NOT WHILE I'M CAPTAIN!
    @wait 700
    > But it was running down into his beard, and he could not very well wipe it, with everybody looking.`, 'boss'],

  'after-2': ['boss', 2, `
    @party -190
    @prop rubble 300 14 2
    @at escrow 160 46 l
    @pose escrow sad
    @song -
    @fade in 1600
    > She came down slowly, for a ship. The gold came off her all the way, in flakes, like leaves. It had only ever been on the outside. Under it she was a brown boat with a patch on.
    @wait 900
    > Then the bottom fell out of her, and twenty-two years came down on the quay. There were fiddles, and skipping ropes, and somebody's wedding shoes. There was a swing. There was a rocking horse, and it went on rocking.
    @wait 900
    > And the whole town stood there, with their suitcases in their hands, and looked at him.
    @wait 1800
    escrow (worry): Ladies and gentlemen.
    @wait 1100
    escrow (worry): Friends. There is something that I ought to have...
    @wait 3000
    gloop: You're doing very well.
    @wait 2200
    escrow (sad): ...told you.
    @wait 1800
    escrow (sad): There isn't anything there. We went for sixty days. It's only sea. There's no Far Side, and there never was. I made it up. I made it up on that step, with my hat in my hand.
    @wait 1100
    escrow (sad): I'm sorry. That's all of it. I'm sorry. I thought that it'd be longer.
    @wait 2600
    > Nobody moved. A gull walked along the wall, and looked at everybody, and thought better of it.
    @wait 1500
    @at ned 330 60 l
    ned (sad): I knew. I was up the mast. I never said, either.
    @wait 1700
    @at mab 250 72 l
    @walk mab 214 68 50
    mab (worry): It had a bit of paper round it.
    @wait 900
    escrow (sad): What did, my love?
    mab (worry): The orange. That you left on our step. It was in a twist of paper. It said, "Cawl Market. One penny."
    @wait 3000
    escrow (panic): You KNEW?
    @wait 900
    mab (sad): Since I was eight.
    escrow (panic): But you grew a TREE! You've paid me every YEAR! You gave me your DANCING SHOES!
    @wait 1100
    escrow (sad): Why didn't you SAY?
    @wait 2200
    mab (sad): You'd gone all that way. And you'd come home so tired. And then you'd gone out in the dark, and got me one.
    @wait 1700
    mab (sad): I couldn't be the one to spoil it.
    @wait 2600
    > Somebody at the back coughed.
    @at halloway 390 50 l
    halloway (worry): I did think that it was funny. You never once came back brown.
    @wait 900
    @at snell 420 76 l
    snell (sad): I saw your face. I'd got them burning like noon.
    @wait 900
    @at posy 356 84 l
    posy (worry): There's a door that says "ENGINE". I looked. There's a mop in it.
    @wait 1500
    > It went all the way along the quay like that, one after another. It turned out that very nearly everybody had known. They had each of them kept it to themselves for twenty-two years, so as not to upset the others.
    @wait 2600
    @at dot 276 88 l
    dot: So is it TODAY? Or ISN'T it?
    @wait 2400
    > Mrs. Halloway made a noise. She put both hands over her mouth, but it got out round the edges.
    @wait 500
    halloway (laugh): Every NIGHT! I've done that speech every single NIGHT! I've CRIED at it!
    ned (laugh): I've been mending that net since before she was BORN! There's nothing WRONG with it!
    @quake 2 300
    @wait 700
    > They had to hold on to each other. They sat down on their suitcases, and some of the suitcases broke.
    @wait 900
    @emote gloam sweat
    gloam: Are they all right? Is it their stomachs?
    gloop: No, my lord. That's the thing itself. That's what it's like when it gets out.
    @wait 1600
    > And in the middle of the wreck, where it had been shaken about a good deal, something began to play.
    @song box
    @item musicbox
    @wait 6500
    > It was a very small tune. It went up, and thought better of it, and came down somewhere else. And then it stopped, right in the middle of a line.
    @song -
    @wait 900
    @item none
    > And everybody in Tarry who had ever leaned on that bar opened their mouths, all together, and came in with whatever they thought came next. No two of them were the same.
    @wait 1300
    > One of them was the king.
    @wait 2000
    > He had come in wrong. He had come in so wrong that all the others stopped. He had done it on purpose. He did not know why he had done it on purpose. He was standing there with his head on one side, waiting for somebody to notice.
    @wait 2400
    @feel JOY
    @song party
    @wait 700
    gloam: Oh.
    @wait 900
    gloam: Oh, it goes UP! Grudge! It's going UP!
    grudge: Yes, my lord. I did try to warn you.
    @pose gloam cheer
    @hop gloam 2
    > He laughed. It was not a good laugh. It had been folded up for a hundred years, and it came out with all the creases in it.
    gloam: He went off your HEAD! That slime! He went BONK, off your HEAD, and you said, "I beg your PARDON"!
    @wait 500
    grudge: It was very sudden, my lord.
    gloam: And there's a MOP in it!
    fizz (happy): There's a MOP in it!
    @hop fizz 3
    @pose gloam sit
    > He had to sit down.
    @wait 1500
    @rain on
    > And it had begun to rain. It came in off the sea, quite softly, and it ran down his neck.
    @wait 900
    @pose gloam -
    gloam: Is that rain?
    @wait 900
    grudge: Yes, my lord. It is Tuesday. It is raining.
    @wait 1900
    gloam: I LIKE it!
    @wait 700
    gloam: Grudge! I LIKE it! THAT'S what it was like!
    @wait 1500
    @emote grudge tear
    grudge: Yes, my lord. That is what it was like.
    @wait 2200
    @fade out 1200
    > They had all of the birthdays that night. Nobody could work out how many that was. So they had one cake, and everybody blew.
    > And Mab went and got the orange. It came out at one very small piece each. It was the sourest thing that any of them had ever put in their mouths, and they all agreed that it had been worth the wait.
    @clear rubble
    @gone ned
    @gone snell
    @gone posy
    @gone halloway
    @gone escrow
    @gone mab
    @party -150
    @at dot 40 70 r
    @prop cake 110 44 2
    @prop bunting 110 4 2
    @at glim 176 58 l
    @wait 500
    @fade in 1200
    dot (panic): For ME?
    @wait 700
    dot (laugh): I did it RIGHT! Did you SEE?
    @wait 800
    > The imps had come down from the lighthouse. They sat all round the edge of the table with their chins on their hands, and looked at the cake.
    @walk fizz 134 66 90
    glim: Are you Fizz? You were with Spill.
    @wait 900
    fizz (hurt): ...Yes.
    glim: He'd got it all worked out, what he'd have. If he ever got a wish. He used to go on about it all night long.
    fizz (hurt): WHAT? What was it?
    @wait 900
    glim: A real one. For everybody. All on the same night, so that nobody would have to be up a pole.
    @wait 2800
    > Fizz looked at the cake. He looked all the way along the quay, at the bunting, and the people, and the rain coming down through the light.
    @wait 1500
    fizz: ...It WORKED.
    @wait 900
    @hop fizz 1
    fizz (happy): GRUDGE! It WORKED!
    @wait 2000
    > It went on until very late. Somebody told the king something. It does not matter what it was. It was only funny if you had been there.
    @pose gloam cheer
    > He threw back his head, and laughed, and turned to his left, to see if she had heard.
    @wait 900
    @song -
    @pose gloam -
    @face gloam l
    @wait 3400
    > There was nobody there.
    @wait 1900
    > He went on looking for a while. He had moved over a little, on the bench. He had left room.
    @wait 1700
    gloam: Grudge. Who do I look at?
    @wait 2600
    @emote grudge tear
    gloop: My lord.
    @wait 1300
    gloop: It's tomorrow.
    @wait 1500
    @fade out 1600
    @clear cake
    @clear bunting
    @gone dot
    @gone glim
    @gone fizz
    @gone murmur
    @gone grudge
    @at gloam -40 60 r
    @at gloop 40 58 l
    @wait 700
    @song wren
    > They walked out along the pier, the two of them, as far as it went. There was a place at the end where a post had been.
    @fade in 1600
    @wait 1200
    gloop: My lord.
    @wait 2600
    gloop: That's as far as I've got.
    @wait 1100
    gloam: You're doing very well.
    @wait 2200
    gloop: You said, "Wait here, and tell me when she comes back."
    gloam: Yes.
    @wait 2400
    gloop: She isn't coming back.
    @wait 3600
    gloam: No.
    @wait 2000
    gloop: I've known since the first winter. A boat came in, with everybody's people on it, and I looked at every one of them. And I thought, oh, I see. It isn't that sort of going away.
    @wait 1700
    gloam: Why didn't you come home?
    @wait 1300
    gloop: You'd only have had to look at me. And while I was still out here, you could think that I was waiting.
    @wait 2600
    gloam: You stood in the sea for a hundred years, so that I wouldn't have to know.
    gloop: It wasn't bad. People tied things to me.
    @wait 2200
    > The rain made rings on the water. The king put out his hand, and let some of it land on that.
    gloam: I don't know who she is. I know where she stood. I know that she would have laughed at that, and said that it wasn't funny. That's all there is in this one. It's only got the nice part in.
    @wait 1900
    gloam: It goes up. And then you turn round, and there's nobody to show it to.
    @wait 2400
    @at grudge -200 56 r
    @walk grudge -104 56 50
    @wait 700
    gloam: You said that it was a nice one.
    @wait 1500
    grudge: It is a nice one, my lord. That is what is the matter with it.
    @wait 2800
    gloam: Is there much more?
    grudge: There is one. It is the biggest. I could not get it any smaller.
    gloam: And she's in it.
    @wait 1500
    grudge: She is all that is in it.
    @wait 2600
    gloam: I'm still glad that I had this one first.
    @wait 1500
    @fade out 1800
    > He sat out there for most of the night, with his feet over the edge, getting wet. Every so often he laughed at something, and then he stopped. Nobody told him to come in.
    @wait 1500
    @rain off
    @song region2
    @party -160
    @at fizz -268 66 r
    @at murmur -320 24 r
    @at escrow 170 48 l
    @prop crates 330 10 2
    @fade in 1600
    > And in the morning Tarry unpacked. You could hear it from one end of the front to the other. It was mostly drawers. Somebody was putting up a shelf, and knocking the nails in all the way.
    @wait 700
    > Somebody else was whistling. She stopped, and remembered, and started again, a good deal louder.
    @wait 900
    escrow (sad): I've been round to every door. That's a hundred and twelve times I've said it. It doesn't get any shorter.
    gloam: What did they say?
    escrow (worry): Some of them shut it. And then nine of them asked me in to supper. I don't know what to do about that. I'd got nothing ready.
    @wait 900
    grudge: I believe that one takes a pudding, sir.
    @wait 1100
    escrow: She'll do for the roofs. There's good timber in her, for all her sins. There'll be a bit left over. About enough for a small one.
    @wait 1100
    gloam: There's a landing, back up on the toll road. It hasn't got a ferry any more. There's a lady who goes down there and waits for it.
    @wait 900
    escrow (worry): How far across is it?
    grudge: I should say about forty yards, sir.
    @wait 1100
    escrow (worry): And what's on the other side?
    murmur: You can see it. It's a field. There are some cows.
    @wait 2200
    escrow (worry): You can SEE it?
    @wait 1500
    escrow (sad): ...I could do that. I could do that all DAY.
    @wait 1300
    > The king felt about in his coat. He took out something green and battered, and looked at it for a bit, and held it out.
    @item bell
    @wait 700
    gloam: You'll need this, then. It belonged to a man called Bram. It hasn't got a tongue in it. It rings anyway, sometimes, if somebody's being done out of something.
    @item none
    escrow (worry): And what do I do if it rings?
    @wait 1100
    gloam: You go.
    @wait 2200
    @gone escrow
    @at glim 90 58 l
    glim: Are there any jobs going? We don't want to go back up a pole. But some of us quite LIKE the dark.
    @wait 600
    fizz: There's a MAN! He's got eleven lamps, and he's got no more OIL, and he won't let them go OUT! He's called HOB!
    glim: Do we get Sundays off?
    fizz: You can ASK him! And he's not to tell you that it's a birthday! Unless it IS one!
    @wait 900
    gloam: And there's a house with about four hundred candlesticks in it. I don't know who's been lighting them.
    @wait 700
    @emote grudge dots
    grudge: It was me, my lord.
    gloam: I know that it was. I was being funny.
    @wait 1500
    @emote grudge heart
    grudge: So you were, my lord. I had forgotten what it looked like.
    @wait 1500
    @gone glim
    gloam: They've all unpacked.
    murmur: Yes, my lord.
    gloam: And on Friday somebody will come round for the Due. And they'll have to pack it all up again.
    @wait 1300
    gloam: Where's the last one, Grudge?
    @wait 1500
    grudge: It is not very far from home, my lord. But the road goes through the king's town. There is not a way round. I have looked.
    gloam: Good. I want to ask him who I killed.
    @wait 2200
    @flyby bat 330
    @wait 900
    > Nobody said anything to that. Something small and dark let go of the broken mast, where it had been hanging, and flew off north. It looked as if it were late for something.
    @wait 1300
    > They went up the hill. He made them all walk on the inside, away from the edge, but he jumped in two of the puddles.
    > One. Two. Three. Four. He got to the space. He looked at it, this time.
    @wait 1500
    > And then he said, "Five," but not very loud.
    @wait 1500`, 'region2'],
};
