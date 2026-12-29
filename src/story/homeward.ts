/** The way home, and what was at the gate the whole time. These scenes are told one after another, once the last castle is down. */
import type { SetName } from './script';

/** The order that they come in. */
export const ENDING = ['homeward', 'grave', 'wet', 'forty', 'tuesday', 'letter', 'lights', 'post-0', 'post-1', 'post-2', 'post-3', 'evening', 'thursday', 'visitor'] as const;

export const HOME_SCENES: Record<string, [SetName, number, string, string?]> = {
  homeward: ['homegate', 3, `
    @party 40 l
    @fade in 1800
    > It was two days' walk from Vigil. The king did not sing. He kept to the right-hand side of the road the whole way, so as to leave room.
    @wait 900
    > It was getting dark when they came round the last bend, and all of them stopped.
    @emote gloam alarm
    gloam: It's on FIRE!
    @wait 700
    grudge: No, my lord. Those are the windows.
    @pan -330 1800
    @wait 1500
    > There were a hundred and six rooms in it. There was a light in every one.
    @wait 1500
    @pan 0 1300
    gloam: Who's in there?
    @wait 1100
    grudge: I believe that everybody is, my lord.
    @wait 900
    > You could hear it from the road. It was feet, mostly. There was somebody going up the stairs, with a rest on every landing. There was somebody else coming down, and he jumped the last two.
    @sfx stomp
    @wait 900
    fizz: They're sitting in the CANDLES! They've got their FEET up!
    murmur: That's Mrs. Penny. She's got somebody to do the low part.
    @wait 1100
    > And over the top of all of it, every so often, there was a long, high, terrible creak.
    @sfx creak
    @wait 1300
    @emote grudge tear
    grudge: That is the third stair.
    @wait 1500
    grudge: They are ALL using it.
    @wait 1700
    gloam: She wrote that down. She said that it creaked.
    grudge: One always knew when she was on her way down. She thought that it was very sporting of it. It gave a person time to hide the biscuits.
    @wait 1900
    > Fizz had started to run. He had gone about ten yards, and then he had come back again. None of them was looking at the house any more. They were looking at the two stones beside the gate.
    @wait 1700
    gloam: You can all go in, if you like. It's cold.
    @wait 1100
    flaps: We'll just stand here. We're not looking. We're looking at that HEDGE.
    @wait 900
    gloop: You go on, my lord. We're only behind you.`, 'region3'],

  grave: ['graveside', 3, `
    @at gloam 90 46 l
    @at grudge 230 40 l
    @at fizz 290 66 l
    @at murmur 330 34 l
    @at gloop 366 60 l
    @at flaps 400 24 l
    @song -
    @fade in 1200
    > He had dug the one on the right himself. It had a B on it. There was the other one next to it, and somebody had tied a scarf round that, and the wind had had most of the red.
    @wait 1500
    gloam: Good evening.
    @wait 1900
    > It was the right time of day for it. It was the first time that he had got it right.
    @wait 1500
    gloam: What does it say?
    grudge: It does not say anything, now. I have cleaned it too often.
    @wait 1100
    gloam: What did it say?
    @wait 2200
    grudge: I would rather that you told me, my lord. I have not said it out loud for a hundred years. I was afraid that you would hear.
    @wait 1900
    @walk gloam -22 38 50
    @pose gloam kneel
    > He got down on his knees, and undid the scarf. There was another scarf underneath it.
    @wait 1500
    gloam: You never took the old ones off.
    @wait 900
    grudge: She felt the cold.
    @wait 1900
    > He undid them one at a time, and folded every one. They were red, and then they were pink. After that they were grey, and then they were no colour, and so thin that you could see his hand through them. There were ninety-nine.
    @wait 1700
    > And under all of those, right up against the stone, there was one that had never been part of anybody's order. It was a very old one. It had a hole in it, and somebody had darned the hole, in the wrong colour, extremely badly.
    @wait 1100
    gloam: I did that. That's my darning.
    @wait 1900
    > There was something wrapped up in it. It was warm.
    @wait 2600
    grudge: I carried it all the way down to the sea, my lord. And then I carried it all the way back.
    @wait 1500
    grudge: There was nobody that I could have left it with. I did look. And I thought, there is only one person who ever knew what to do with it.
    @wait 1900
    @emote grudge tear
    grudge: So I gave it to her to hold.
    @wait 3400
    > He had both of his hands round it. He did not pick it up.
    @wait 1700
    gloam: If I take it, she'll be cold.
    @wait 2800
    @walk grudge 54 44 50
    > Grudge had been carrying a small flat parcel ever since Lantern Row. Nobody had liked to ask. He undid the string.
    @wait 1100
    ? scarf
      > They had seen it before. It was number one hundred.
    ? !scarf
      > It was red. Somebody had finished it on a Tuesday, and then had not known what to do with her hands.
    @wait 900
    grudge: I have brought her another one, my lord.
    @wait 1900
    > So they did that first. The king tied it himself. He did it twice, because the ends were not even, and then he tucked them in.
    @wait 2600
    > And after that there was not anything else that he could do first.
    @wait 2600
    > So he picked it up.
    @wait 3800
    gloam: Wren.
    @song grief
    @feel GRIEF
    @wait 3000
    > That was what it had said.
    @wait 1900
    gloam: Oh, no. Oh, WREN.
    @wait 2600
    > It was not like the bell. He did not shout. It was not like the mirror, either. It only kept on arriving. He put his forehead against the stone, and he held on to the scarf with both hands, and it went on, and it went on.
    @wait 2600
    gloam: I went to get the TEA.
    @wait 2200
    gloam: I was only getting the tea.
    @wait 3400
    gloam: I can't get up.
    @wait 1700
    grudge: No, my lord. You could not do it last time.
    @wait 1900
    > But last time there had only been the two of them, and one of them had been told to see that it stopped.
    @wait 1100
    @&walk fizz -66 66 70
    @&walk murmur 40 18 70
    @&walk gloop 92 66 60
    @walk flaps -122 32 90
    @wait 700
    > They came and sat down. Nobody asked them to. Fizz went round to the side where the wind was. He was not a very big fire, but he did as much of it as he could.
    @wait 2600
    fizz (hurt): Is it the bad one?
    gloop: It's the last one.
    @wait 2200
    gloam: When does it stop?
    @wait 2600
    > Grudge opened his mouth. He knew a way to make it stop. He was the only one who did. He shut it again.
    @wait 1700
    flaps: I don't think that it DOES.
    @wait 1500
    flaps: I think that you just have people round.
    @wait 3400
    @fade out 2200
    > It got dark. Some time in the night it began to rain. Nobody went in.
    @wait 1200
    @rain on
    @fade in 2000
    @wait 1500
    gloam: Where's the rest of it?
    grudge: My lord?
    gloam: There's only the end in here. There's the tea, and then there's Wednesday. There was forty years, Grudge. It can't all have been Wednesday. Where's the other piece?
    @wait 2600
    grudge: It is the same piece, my lord. I could not get them apart.
    @wait 1500
    grudge: I did try. I am afraid that the end is on the top. One has to go in through it. All of the rest is underneath.
    @wait 3000
    gloam: Is that rain?
    grudge: Yes, my lord.
    @wait 1500
    gloam: It was raining then.
    @wait 1900
    > And he shut his eyes, and went in.
    @fade out 2400
    @wait 900`],

  wet: ['door', 3, `
    @party -120
    @song tea
    @fade in 2000
    > It was a hundred and forty years ago, and it was a Tuesday, and it was raining.
    @wait 700
    fizz: Is there going to be another one TODAY?
    grudge: That was ninety-nine, on Friday. He has left his helmet.
    gloam: Did he get home all right?
    gloop: I saw him as far as the bridge. He's got a bit of an ankle.
    @wait 700
    @sfx knock
    @wait 900
    @emote gloam alarm
    gloam: They don't usually KNOCK.
    @walk gloam 220 40 130
    @sfx creak
    @prop opendoor 304 -10 2
    @at wren 350 26 l
    @wait 1100
    > There was a young woman on the step. She had a sword. She was holding on to it with both hands, and she was shivering so hard that it rattled. The rain was running down off the end of her nose.
    @wait 700
    wren: Are you Lord Gloam?
    gloam: Yes?
    wren: I've come to kill you.
    @wait 2200
    gloam: You're wet through.
    @wait 1900
    wren (worry): ...What?
    gloam: You're wet THROUGH! Have you WALKED? Grudge, she's got no HAT!
    wren (worry): That isn't the POINT! I've come all the way up here to...
    @wait 500
    grudge: I shall put the kettle on.
    wren (panic): I don't WANT a...
    @wait 700
    > And then she sneezed. It was a very big sneeze, for somebody that size. The blade came off the sword, and fell down two of the steps, and lay there.
    @sfx tink
    @wait 1700
    > Everybody looked at it.
    murmur: Bless you.
    @wait 1500
    wren (worry): I'd be very grateful if nobody mentioned that.
    gloam: No.
    @wait 900
    wren (sad): I'd got a speech. It's got the sword in it.
    @wait 1100
    gloam: You could do it in the morning. We'll lend you one. We've got ninety-nine.
    fizz: You can PICK!
    @wait 1300
    wren: I can't stop. I've told them at the inn that I'll be back by Thursday.
    gloam: What's today?
    grudge: Tuesday, my lord.
    @wait 1700
    > She looked at the rain. She looked at the fire, a long way up the hall, and at a rock who had put on an apron.
    @wait 900
    wren: Well. I'll just wait until it leaves off, then.
    @walk wren 250 46 60
    @wait 700
    > He took her coat. He could not think what you said to a person who had come to kill you. So he hummed something, and he got it wrong. He always had. Nobody had ever liked to tell him.
    @wait 1100
    wren: That's not how it goes.
    gloam: What isn't?
    wren: That. It goes UP.
    @wait 700
    gloam: It's MY song. It can go where I want it to.
    @wait 1900
    > You could see her trying not to. She sucked both of her cheeks in. She went quite pink. And then it came out down her nose.
    @wait 500
    @pose wren laugh
    @hop wren 1
    @wait 1900
    > He had been shouted at by ninety-nine heroes, and there were one or two of them who had cried. He had never been laughed at before. He stood there with a wet coat in his arms, and he thought, I had better do that again.
    @wait 2200
    @fade out 2000
    > It stopped raining on the Friday. Nobody mentioned it.
    @wait 1500`, 'tea'],

  forty: ['hearth', 3, `
    @party -20
    @gone fizz
    @gone murmur
    @gone gloop
    @gone flaps
    @gone grudge
    @at gloam 60 30 l
    @at wren -110 32 r
    @fade in 1500
    > And she stopped on for a bit.
    @wait 900
    wren (worry): Who's opened that WINDOW?
    @wait 700
    gloam: It looked lonely.
    wren (panic): It's RAIN! It's got the rug! It's got the BOOKS! It's gone all down the back of MURMUR!
    @at murmur 250 26 l
    murmur: I don't mind.
    @wait 700
    gloam: It only wanted to look in.
    wren (panic): SHUT it!
    @wait 700
    > He shut it. He was extremely happy. He opened it again on Thursday.
    @fade out 900
    @gone murmur
    @wait 500
    @at wren -40 40 r
    @fade in 900
    > She wrote a book. It was called "Biscuits, And Why You Are Wrong About Them".
    @wait 700
    gloam: You've put me in the INDEX!
    wren: Have I?
    gloam: "Gloam. See under W."
    @wait 900
    wren (laugh): For "Wrong".
    @wait 900
    gloam: I'm going to write one BACK.
    @wait 900
    > He did. It took him eight volumes. He never got as far as the biscuits. He kept on having to stop and put down something that she had said.
    @fade out 900
    @wait 500
    @at wren -260 26 l
    @at flaps -330 12 r
    @at gloam 40 44 l
    @fade in 900
    > And every year, when the leaves came down, she stood at the window.
    @wait 900
    flaps: No answer.
    @wait 1300
    wren (sad): No. Well. He'll have had a cold.
    @wait 1900
    gloam: I could write to him.
    wren: Don't you DARE. You'd do it in capitals. He'd think that I was tied to something.
    @wait 1500
    wren (sad): He'll come. He only wants asking. I'll do him another one next year.
    @wait 1500
    > She stopped there for some time after that. And the king, who never knew what to say, went and got his hat, and put it on her, because of the draught.
    @wait 1500
    @fade out 1400
    @gone flaps
    @gone wren
    @wait 700
    > Gloop said once that it does not go slowly. You just do the one that you are in.
    @wait 900
    @at wrenold -110 -14 r
    @pose wrenold sit
    @at gloam 60 8 l
    @pose gloam sit
    @song wren
    @fade in 1400
    > She had started to take Grudge's arm, on the stairs. She said that it was so he would not feel left out.
    @wait 1300
    wrenold: You're slow. You do know that?
    gloam: I'm not slow. I'm thorough.
    wrenold: It took you eleven years to ask me if I was stopping.
    gloam: I didn't want to rush you.
    @wait 1300
    wrenold: And what did I say?
    gloam: You said that it was still raining.
    wrenold: And was it?
    @wait 1100
    gloam: It was June.
    @wait 2400
    > The fire had burned down. Neither of them got up to see to it.
    @wait 1100
    wrenold: You know that it'll be me who goes first.
    gloam: You always go first. I hold the door.
    @wait 1500
    wrenold: You great lump. I mean it. What are you going to do?
    @wait 1300
    gloam: I shall be very brave.
    wrenold: You won't. You'll sit down.
    @wait 1900
    gloam: ...I might sit down for a bit.
    wrenold: How long is a bit?
    @wait 1700
    > He thought about it. He wanted to be honest with her.
    gloam: I don't know. I've never done it before.
    @wait 2800
    > She looked at him for a long time. Her lips were moving. She was doing a sum.
    @wait 1700
    wrenold: Right.
    @wait 1900
    @fade out 1600
    > That night she got her good coat out, and all of her money, and went off down the hill on Grudge's arm. She was gone until very late. She would not say where they had been. She had some red wool on her cuff.
    @wait 1500`, 'tea'],

  tuesday: ['hearth', 3, `
    @party -20
    @gone fizz
    @gone murmur
    @gone gloop
    @gone flaps
    @at gloam 60 8 l
    @pose gloam sit
    @at wrenold -110 -14 r
    @pose wrenold sit
    @at grudge 250 24 l
    @song -
    @fade in 2200
    > It was a Tuesday. It was raining.
    @wait 1900
    wrenold: Open the window.
    @wait 1500
    @emote gloam alarm
    gloam: You'll get WET.
    @wait 900
    wrenold: Yes.
    @wait 2600
    > He had opened it ten thousand times, and he had been told off for every one of them. He went across, and he opened it, and nobody said anything. It was horrible.
    @pose gloam -
    @at gloam 60 24 l
    @walk gloam -240 26 60
    @sfx creak
    @clear window
    @prop openwindow -300 -34 2
    @wait 1500
    > It got the rug, and it got the books. A little of it landed on the back of her hand. She left it there.
    @wait 1900
    wrenold: Oh, that's nice. I can see why you do it.
    @wait 2200
    gloam: You never said so.
    wrenold: Well, you'd have stopped.
    @wait 3000
    @walk gloam 20 34 60
    wrenold: Is there any tea?
    @wait 900
    grudge: I will...
    gloam: No. I'll do it.
    @wait 900
    grudge: You do not know where the kettle is, my lord.
    gloam: I'll find it.
    @wait 1300
    wrenold: He'll be HOURS.
    > She had said it to Grudge. But it was not Grudge that she was looking at.
    @wait 2600
    wrenold: Go on, then. Mind the third stair.
    @walk gloam 520 40 120
    @gone grudge
    @fade out 1200
    > It took him three goes. Nobody had ever told him that you had to put water in it.
    @wait 700
    > But he did it. He made two cups, and he put them on a tray, and he only spilled one of them. He was so proud of it that he could hardly walk. He came back up the hall singing. He got it wrong, on purpose, in the usual place.
    @wait 500
    @at gloam 440 40 l
    @pose wrenold rest
    @fade in 900
    @song box
    @walk gloam 90 34 56
    @song -
    > And he stopped, and he waited for it.
    @wait 5200
    gloam: Wren?
    @wait 4200
    > He put hers down where she could reach it.
    @wait 3000
    gloam: It's got sugar in.
    @wait 4600
    > The rain was still coming in. It was all over the rug. He stood and waited for somebody to tell him to shut the window.
    @wait 4200
    @fade out 3200
    @wait 1200
    > And then it was Wednesday. He had not known that it would do that.
    @wait 2600`],

  letter: ['ballroom', 3, `
    @party -60
    @song -
    @fade in 2000
    > In the morning the king got up. He had to ask his knees twice. But there was somebody under each of his arms, and somebody was lifting him by the collar and saying that this was a mistake.
    @wait 1100
    > He had never been to look at the ballroom. There was a path down the middle of it. The rest was letters, as far up as the windows.
    @wait 1900
    gloam: Is there one from her?
    @emote grudge alarm
    @wait 2600
    grudge: ...Yes, my lord.
    @wait 900
    gloam: You told me that you'd answered all of them.
    grudge: I answered all of them but that.
    @wait 1700
    > He did not have to look for it. It was on a shelf, all by itself, and it had been dusted.
    @item letter
    @wait 1100
    grudge: She gave it to me on the Monday. She said, "Let him have that when he gets up."
    @wait 2400
    @item none
    grudge: And you did not get up. So I brought it to you every evening, with the candles, in case that was the night. And then I took it down again.
    @wait 3400
    > He opened it. The writing went uphill. Every one of the T's had gone right through the page.
    @wait 1500
    @song wren
    wrenold: "Dear Lump."
    @wait 1500
    wrenold: "If you are reading this, then you have got up. Well done. I expect that it took you ages."
    wrenold: "I have given you a hundred years. I did think of fifty. But I know what you are like."
    @wait 1900
    wrenold: "I have paid a man to keep the lamps lit, down in the Row. So one night you will look out, and you will see that somebody's in. You never could walk past a window with a light on."
    @wait 1500
    gloam: I thought that they were stars.
    @wait 1500
    wrenold: "I dare say that you will think they are stars."
    @wait 1900
    wrenold: "And I have ordered some scarves."
    grudge: She felt the cold.
    @wait 900
    wrenold: "They are not for me, Grudge. I shall be dead. They are so that you will go OUT once a year, and have a cup of tea with somebody."
    @emote grudge tear
    @wait 2800
    wrenold: "Now, listen to me. It is going to hurt. I am sorry about that. I would have fixed it if I could. And you will want to put it down."
    @wait 3400
    wrenold: "Don't you put it down. That's ME, you great lump."
    @wait 4200
    wrenold: "That's all it is. It is only me, with me not there. You can't put down the one and not the other. I have looked at it from every side."
    @wait 2400
    wrenold: "And if you go and put me down, who is going to tell you about the window?"
    @wait 3800
    > He listened. It was coming down on the glass, quite softly. It sounded as though it only wanted to look in.
    @wait 1700
    @walk gloam -176 30 60
    @face gloam l
    > So he went across to the window, and he opened it.
    @sfx creak
    @clear window
    @prop openwindow -230 -34 2
    @song -
    @wait 2800
    > And he heard it. It was as clear as anything. It came from just behind him, and a little to the left.
    @wait 1100
    wrenold: SHUT that WINDOW!
    @wait 900
    @song home
    @feel LOVE
    @wait 2600
    > He laughed. It hurt so much that he had to hold on to the sill. He could not have told you which of the two of them he was doing. It turned out that there was only the one, and there always had been.
    @wait 2200
    gloam: No!
    @wait 900
    gloam: No, I LIKE it! It's LONELY!
    @wait 2600
    > The rain got the floor, and it got his feet. After a while he shut the window, because of the letters. She had been quite right about it all along.
    @wait 1900
    murmur: There's a bit more. It's on the back.
    @wait 900
    wrenold: "P.S. Grudge. I know that you have hidden this. I am not cross. Thank you for the kettle."
    @wait 3400
    > Grudge went and stood with his face to the wall for some time. He said that he was holding it up.
    @wait 2400`],

  lights: ['graveside', 3, `
    @at gloam 120 50 l
    @at grudge 196 40 l
    @at fizz 250 70 l
    @at murmur 296 36 l
    @at gloop 336 62 l
    @at flaps 372 28 l
    @fade in 1600
    > That evening he took Bram's lantern out to the gate.
    @item lantern
    @wait 1500
    gloam: You're supposed to take it home. That's what he said. Only, there wasn't a home, so he put them all in together, so that they wouldn't be cold.
    @wait 1500
    @item none
    gloam: Well. I've got some windows.
    @wait 1100
    > He opened the little door, and nothing happened. They all stopped where they were, and looked at it. They had been told that they could go before.
    @wait 1700
    gloam: It's all right. There's room. You can look out as much as you want.
    @wait 1900
    @sfx tink
    @release 12
    > It was Nell who went first. She took the window that was nearest to the road. She had always liked to be the one who saw who was coming.
    @wait 1100
    > Then Dilly went, and old Corm. Tam and Tansy had one between them. The two Ashes both wanted the tower, and there was some trouble about that, and then somebody moved over.
    @wait 1100
    ? ruin-1
      > Umbrage had the end one, on the west side, where there was nothing in front of it. You could see a field from there, and all of the way up.
      @wait 1100
    ? ruin-4
      > There was a very small one, who went in through the dining-room, and sat down in the middle of the table. He could see what everybody was eating.
      @wait 900
      fizz (happy): That's SPILL! That's where I'D sit!
      @wait 1100
    > Bram stopped until the last. He went along all of the windows, one after another, to see that they were in. Then he came back down.
    @wait 1500
    > He did not take a window. He went and hung in the doorway, just over the chair, where you would want a light to be, if you were coming up that hill for the first time.
    @wait 3000
    gloam: One. Two. Three. Four. Five.
    @wait 1500
    @face gloam l
    > He got to the space. He did not hurry past it, and he did not stop.
    @wait 900
    gloam: Six.
    @wait 2400
    > And then he went in to the ballroom, and sat down on the floor, and took the first one off the top of the heap. It was from a Mrs. Pardoe. It was eleven years old. He found a pen.
    @wait 900
    > "Dear Mrs. Pardoe," he wrote. "I am sorry to have been so long. I was at home."
    @wait 2200
    @fade out 1800
    > It took him until the spring. He did every one, and he did them all by hand. Flaps took them round. He said that it was no way to run a postal service, and he would not let anybody help.
    @wait 900`, 'home'],

  // --- the answers ----------------------------------------------------------------------
  'post-0': ['arrive', 0, `
    @party -900
    @gone grudge
    @gone murmur
    @gone gloop
    @at hob -60 36 r
    @at glim -14 62 l
    @at flaps 330 14 l
    @at fizz 420 60 l
    @fade in 1400
    > In Lantern Row they were taking the bars down. They were just the right length for beans.
    @fly flaps 40 24 200
    flaps: POST! Tallow! Is there a Tallow?
    hob: That's me. I've never had a letter. Who'd write to me? They'd only have to shout.
    @item letter
    @wait 900
    hob: "Dear Mr. Tallow. I was at home. I saw every one of them, every night, for a hundred years. I thought that they were stars. Thank you."
    @wait 2600
    @item none
    hob (sad): ...He saw them.
    @wait 1100
    glim: Course he did. We're EVER so good.
    @wait 1300
    hob: I've got no windows left to do. They've all come home, and they keep on lighting their own. It's thirty-one people, on the sign.
    @wait 900
    hob: I still go round. I just say good night.
    @wait 900
    @at nan 150 34 l
    @at ivy 206 40 l
    ? told
      nan: She's here all day long. She won't let me lift a THING.
      ivy (laugh): She can't lift a thing! She's got NO arm! She's never HAD an arm!
      @wait 900
      nan (laugh): I've never been so well looked after in my life. It's dreadful.
    ? kept
      ivy: She LIED to me. Three hundred nights. It was the LAMPLIGHTER. I walked right in on the pair of them.
      nan: She isn't speaking to me.
      @wait 900
      ivy: I'm NOT speaking to her. I've moved my chair in, so that she'll notice.
    ? !told
      ? !kept
        nan: That's my sister. She's two fields away. She's been two fields away for six years.
        ivy (laugh): I just WALKED here! There wasn't anything in the WAY!
    @wait 1300
    @gone nan
    @gone ivy
    @gone hob
    @gone glim
    @at pip 60 30 r
    @walk fizz 140 44 160
    ? pip
      > Pip had come out of the barn. He was up on the wall, and he was counting the lanterns.
    ? !pip
      > There was a boy up on the wall, counting lanterns. His name was Pip. He had been a cow for most of the winter. His mother had told him that she would be back by the time that he had counted every one.
    pip (worry): Nine. Ten. That's nearly all of them. That's all of them but one.
    @wait 700
    @hop fizz 2
    fizz: I'M the last one! I PROMISED! You've got to do me REALLY SLOWLY!
    @wait 1100
    pip (worry): Ten and a quarter.
    @wait 900
    pip (worry): Ten and a half.
    @wait 1300
    > He did the eighths. Then he did some that he had made up.
    @at tess 440 60 l
    @walk tess 330 56 40
    @wait 900
    pip (sad): Ten and... nearly...
    @wait 1900
    tess: Eleven.
    @wait 3400
    pip: ...MUM?
    @at mum 330 56 l
    @gone tess
    @walk pip 288 54 260
    @wait 900
    mum (sad): I'd got the ten. I'd got it in my HAND. I went to every one of those booths, and there wasn't anybody left to give it to.
    @wait 1700
    pip: You said that you'd be back when I'd counted them ALL.
    mum (sad): I did, didn't I?
    pip: I did it REALLY slowly.
    @wait 2400
    fizz (happy): I was the LAST one!
    @wait 1900
    @fade out 1600
    > Down at the old landing there was a new boat. She was quite a small one, with a green bell on her. There was a lady who had been going down there to wait for eleven years. "Single, or return?" said the captain.
    @wait 700
    > "Return," she said. She said it to him twice, because she liked it so much.
    @sfx bell
    @wait 1500`, 'home'],

  'post-1': ['arrive', 1, `
    @party -900
    @gone grudge
    @gone fizz
    @gone gloop
    @at wilf -150 30 r
    @at bea 20 56 l
    @at murmur 100 40 l
    @at flaps 360 14 l
    @fade in 1400
    > You could hear Hush from the bottom of the valley. It was mostly doors.
    @sfx slam
    @wait 700
    @fly flaps 200 24 200
    flaps: POST!
    @wait 500
    bea: Shh! I'm doing my JARS!
    @wait 700
    > She had got them all out in a row in the snow. There were nineteen of them. The whole village had come to watch.
    bea: Hold your hats on.
    @wait 900
    > She took the lids off.
    @quake 5 900
    @hop bea 3
    @hop murmur 2
    > It was most of a year's worth. It was two birthdays, and a stubbed toe, and a very good sledge. It went right up the mountain, and round the top, and came down again on the other side. And not one flake of snow fell off anything.
    @wait 1500
    > The last of them was the one that was full right up to the top. She held on to that one for a bit, and then she undid it.
    @wait 1100
    @emote bea tear
    bea (sad): I was saving it for Gran. Only, she got done on Sunday. She did the beans, and then she got done.
    @wait 1700
    murmur: Did she say anything?
    bea (sad): She said, "Night, Button."
    @wait 2600
    @gone bea
    @gone wilf
    @at amos -90 34 r
    @at dorcas 40 44 l
    amos: She's upstairs. My Hester. She's not stopping long, she says. She only wants to hear a few more nights of it.
    ? stair
      @wait 700
      amos (laugh): I've mended the seventh. And she says that it was BETTER before.
    @wait 1100
    dorcas: Is there one for the inn?
    @item letter
    @wait 700
    dorcas: "Dear Mrs. Yarrow. I am writing about the room. She will not be needing it. She was very sorry about Thursday. She only stopped here for a cup of tea."
    @item none
    @wait 2400
    dorcas (sad): Well. There we are, then. A hundred and forty years. I'd just put the clean sheets on.
    @wait 1500
    murmur: You could let somebody else have it.
    dorcas: I have. There was a gentleman came in on Monday night. He'd got no hat, and no more idea than a kitten. He said that he'd walked. I don't think that he had ever walked before.
    @wait 1300
    dorcas: He had a look in the book. And he sat there on the end stool, and he laughed until he cried. I couldn't make him out at all. And he asked me if he could have those socks.
    @wait 1500
    > The book was open on the stand. Somebody had written underneath, very neatly. He had ruled a line, and rubbed it out.
    @wait 900
    > "A. One night. Going up the hill to see my aunt. Very nice soup."
    @wait 2600
    @fade out 1600
    > And up at the big house, at about the time when folk were going to bed, somebody came out on the step in his socks. He had got the names of nine hundred and four people in his pocket, and he had written to every one of their families. He put his head on one side.
    @wait 900
    > There were children in the valley that night who ought to have been asleep, and were not. You could hear them on the stairs. They were counting.
    @wait 1500`, 'home'],

  'post-2': ['arrive', 2, `
    @party -900
    @gone grudge
    @gone fizz
    @gone murmur
    @at ned -240 30 r
    @at posy -120 44 r
    @at mab 20 36 l
    @at flaps 360 14 l
    @at gloop 420 60 l
    @fade in 1400
    > Somebody had painted Tarry. They had used whatever was left over from the ship, so all of it was gold, up to about the height of a man on a barrel.
    @fly flaps 200 24 200
    flaps: POST!
    @wait 500
    > Posy Quill was whistling. She did not know that she was doing it. Nobody was going to say anything.
    @wait 900
    mab: There's four on it this year. I've put one on every step. It's in a twist of paper.
    @wait 1100
    ned: I've caught a fish. I put the net in the water. It turns out that's how you do it.
    @wait 1500
    mab: We had to help him down off the wall.
    @wait 900
    @gone ned
    @gone posy
    @gone mab
    @prop barrel -40 40 2
    @at dot -40 0 r
    @walk gloop 80 54 80
    > Out on the end of the pier there was a barrel, and there was somebody standing on it. She had a scarf on, and a spoon in her pocket.
    @wait 700
    gloop: Evening, Dot.
    dot: I'm not looking at you! I'm looking at EVERYBODY!
    @wait 700
    gloop: Has there been anybody?
    ? watch
      dot: There was a man with a fish. And there was a dog. I wrote them down. I go in when I'm cold. You SAID.
    ? !watch
      dot: There was a man with a fish. And there was a dog. Mum told me that there used to be a post here, and that it was waiting for a lady. I thought that somebody ought to be doing it.
    @wait 1700
    gloop: You can stop now, if you like.
    dot (worry): But she hasn't COME.
    @wait 1900
    gloop: I know where she is.
    @wait 1500
    dot: Did you FIND her?
    @wait 2600
    > He thought about that for a long time. It was a good question. He looked at the sea, and then he turned round, and looked at the hills behind the town.
    gloop: She was at home. She was right there by the gate. We'd only been looking the other way.
    @wait 2600
    dot: Was she cross?
    gloop: No.
    @wait 1500
    dot: Will you have a go on my barrel?
    @wait 1700
    @hop gloop 2
    gloop: ...Go on, then.
    @walk dot -130 52 120
    @walk gloop -40 0 110
    @wait 900
    dot: You've got to put your hand up. Like THAT. Or it doesn't count.
    @wait 1900
    @fade out 1600
    > The new sign was up at the inn. It was the old sign. "THE SETTLE," it said. "Beds. Pies. Stay as long as you like." There was a music box on the shelf over the bar. It still stopped in the middle of the line.
    @wait 700
    > They would not hear of having it mended.
    @wait 1500`, 'home'],

  'post-3': ['square', 3, `
    @party -900
    @gone grudge
    @gone fizz
    @gone murmur
    @gone gloop
    @at tobit -250 34 r
    @at gil -110 28 r
    @at otty -60 62 l
    @at perpetua 160 40 l
    @at flaps 400 14 l
    @fade in 1400
    > It was twenty-five past four in Vigil. Everybody knew that, because of the noise.
    @sfx bell
    @wait 900
    tobit: I've given up the watch. I sit with her, noons. I take my sandwiches. I tell her what time it is.
    @wait 1500
    > Four hundred ladies had come down, and they had gone to mend the bank by the river. There was one that had stopped where it was, in the middle of the square.
    @wait 2600
    gil: I did the face. It took me a week. I'd never enjoyed anything so much in my life.
    @wait 900
    ? likeness
      otty: I told him what to do. She's got a HOLE in her sock!
    ? !likeness
      otty: I read him the letters. ALL of them. She's got a HOLE in her sock!
    @wait 1100
    > She was looking down at you with one side of her mouth gone up before the other. She had a kettle in one hand. It said "WREN ASHBY" on the front, and under that it said "SHE STOPPED ON FOR A BIT".
    @wait 2200
    ? chalk
      > And up behind the chapel there was a new stone, out of the same block. It had been cut by somebody who had had a lot of practice at the name.
      @wait 1500
    @fly flaps 250 24 200
    flaps: POST! It's for the KING! It's FOUR PAGES! He asked a question, thirty-one years ago, and this is the ANSWER, and I'm not leaving it on the MAT!
    @wait 900
    perpetua: I'm ever so sorry, my duck.
    @wait 1300
    perpetua: He's not at home.
    @wait 3000
    > It went very quiet. They all looked at each other.
    @wait 900
    @emote flaps anger
    flaps: He's WHAT?
    @wait 900
    perpetua (laugh): He's gone to see his aunt! He went on Sunday! He wanted to be in good time for Thursday!
    @wait 1500
    flaps: But I've just COME from there! I've been over the MOUNTAINS with it!
    @wait 1300
    > He looked at the letter. He looked at the mountains. He said several things that an umbrella would not have known.
    @wait 700
    @fly flaps 480 0 260
    @gone flaps
    @wait 1100
    perpetua: He took the biscuits with him.
    @wait 1700
    otty: Does he know that he's got to SHARE them?
    @wait 1500
    @fade out 1800
    @wait 700`, 'home'],

  // --- and then ------------------------------------------------------------------------------
  // The last evening. You can walk about in it for as long as you like; it goes on when you sit down.
  evening: ['house', 3, `
    @party 120
    @fade in 2200
    > It was a Thursday. It was raining.
    @wait 900
    fizz: Is it nearly SUPPER?
    grudge: Supper is at seven. There are a hundred and forty for soup. I have put out all of the spoons, and they are both in use.
    @wait 900
    flaps: You want to do two sittings.
    grudge: We are doing nine.
    @wait 1100
    gloop: You sit down for a bit, my lord. We'll shout.
    @wait 900
    > There was nothing that he had to do. It was the first time that he had not minded. He thought that he might go and see who was in.`, 'home'],

  thursday: ['house', 3, `
    @party -100
    @gone fizz
    @gone murmur
    @gone gloop
    @gone flaps
    @at gloam 0 8 l
    @pose gloam sit
    @at grudge 104 40 l
    @fade in 1400
    > There is a king who sits in this chair, some evenings, when it is his turn. There is another one next to it, with a red scarf over the back. Nobody has ever been told not to sit there. The cat has tried it, and got down again.
    @wait 1100
    grudge: You are writing, my lord.
    gloam: It's volume nine. I left a hundred pages. I'm on the part with the window.
    grudge: And what have you put?
    @wait 900
    gloam: I've put that I was right.
    @wait 1500
    gloam: She can't do anything about it. I've got the pen.
    @wait 1900
    gloam: ...I've crossed it out again. It didn't sound like either of us.
    @wait 1700
    grudge: Is it bad today, my lord?
    @wait 1300
    gloam: It was bad on Monday. And then yesterday I forgot, right up until tea. And then I remembered that I'd forgotten.
    @wait 1100
    grudge: Yes, my lord. I believe that is how it is done.
    @wait 1900
    grudge: Something came for you in the post. There is no name on it.
    > It was a scarf. It was red. It was not for a grave, because it was a great deal too long, and it had been made with two sorts of stitches, one at each end.
    @wait 1100
    > There was a note. "This is not on the order. He looked cold."
    @wait 2200
    grudge: I did say that I would find you one.
    @wait 1500
    gloam: Are you warm enough, Grudge?
    @wait 1900
    @emote grudge heart
    grudge: ...Yes, my lord. Thank you. I am.
    @wait 1500
    @sfx knock
    @wait 1900
    > All over the house, people stopped what they were doing.
    @wait 1100
    @sfx knock
    @wait 1100
    > It was quite a small knock. It sounded like somebody who had been practising it, all the way up the hill.
    @wait 900
    grudge: I will go, my lord. I will say...
    @wait 2600
    > He did not finish. He found that he did not know what came next. He had only ever had the one card.
    @wait 1500
    @pose gloam -
    @walk gloam 40 44 80
    @face gloam r
    gloam: No. It's all right.
    @wait 1100
    gloam: I'm at home.`, 'home'],

  visitor: ['door', 3, `
    @party 60
    @song -
    @fade in 900
    @walk gloam 220 42 80
    @wait 500
    @sfx creak
    @prop opendoor 304 -10 2
    @wait 900
    @at nephew 350 28 l
    @wait 1100
    > He had not got his crown on. He had a parcel under his coat, and he had kept all of the rain off that, and there had been none of the coat left for the rest of him. It was running down off the end of his nose.
    @wait 1500
    nephew (worry): It's Thursday.
    gloam: Yes.
    @wait 1500
    nephew (worry): I've brought her her socks. The lady at the inn thought that she'd be wanting them.
    @wait 1900
    nephew (sad): I'd got a speech. I had it all the way to the hedge.
    @wait 2800
    gloam: You're wet through.
    @wait 2600
    @song tea
    grudge: I shall put the kettle on.
    @wait 1500
    nephew (worry): I don't want to be any trouble.
    @wait 900
    gloam: You're not. She's only out there by the gate. We'll take her one.
    @wait 1500
    > Somebody unlocked a cupboard. There were two cups in it. One of them was small, and the other one was enormous. And then somebody went and found a third.
    @wait 1500
    @walk nephew 262 50 60
    > He stepped over the chair. He looked up, and up, at all of the lights, and at everybody hanging over the banisters to see who it was.
    @wait 900
    @emote nephew alarm
    fizz: Is it somebody's BIRTHDAY?
    @wait 1500
    nephew (worry): I had soup. On Monday. It was very nice soup.
    gloam: Tell her. She'll want to know about that.
    @wait 1900
    @face gloam l
    @&walk nephew -120 62 70
    @walk gloam 60 44 70
    > Behind them the door wanted to swing shut. It always had.
    @wait 1500
    @face grudge r
    grudge: Shall I see to the door, my lord?
    @wait 2600
    @face gloam r
    @wait 1500
    gloam: No. Leave it.
    @wait 2800
    gloam: In case there's anybody else.
    @wait 3400
    @fade out 3200
    @wait 1200`],
};

/** What there is to look at in the hall, now that there is somebody in it, and what they say when you go past. */
export const HOUSE = {
  chair: `> Your chair. The dent in the cushion has nearly gone. They have been taking it in turns.
    - "Sit down for a bit."
      > Just for a bit.
      @set sat
    - "Not yet."
      > Not yet. There is still somebody on the stairs that you have not said good evening to.`,
  hearth: '> It takes four of them to carry the wood up. They do not need to do it. There are twelve who have asked.',
  hers: '> Her chair. It is on the left. It has been turned a little, the way that you would turn a chair to hear somebody better.',
  portrait: `> The portrait has been cleaned. It turns out that there were two people in it. One of them is standing up very straight, and looking noble. The other one is you, and she is doing something to the back of your head with two fingers.`,
  shelf: '> "A History of Gloam, Volumes One to Eight." There is a gap for the ninth. Next to it there is a very small fat book with a great many bits of paper sticking out. "Biscuits, And Why You Are Wrong About Them." You have started to write in the margins.',
  cupboard: '> The key is in the door. It has been there since the spring. You are getting used to it.',
  window: '> It is raining. It looks lonely. Somebody has put a towel down, ready.',
  stove: '> The kettle. It has not been polished for weeks. There has not been a moment when it was cold.',
  candles: '> There is somebody sitting in every one of them. "Evening," they say. They get Sundays off.',
  door: '> The front door. It is not locked. The bolt has been taken off, and somebody has hung an umbrella on the hook, for whoever wants it.',
  huff: `them: I am not holding anything up. I only came in to see if you would like something held.
    @wait 700
    gloam: You could hold this.
    > You give him your cup. He is so pleased that he does not spill any.`,
  huffs: '> He is holding your cup. He has got it perfectly level.',
  pique: `them: The third stair has been creaking since breakfast. There is a queue.
    @wait 900
    them: I went twice.`,
  piques: '> He is listening. Somebody has just trodden on it. He nods, very slightly, like a man at a concert.',
  qualm: `them: We have done the step. It came up very well, with twenty-six.
    @wait 1100
    them: We left a bit. In the corner. We thought that you would want to be able to see where it had been.`,
  qualms: '> He has gone to have another look at the corner. He is just making sure that it is still there.',
  ghost: `them: Good evening. I'm only stopping until I've finished my jigsaw.
    gloam: How much of it is there?
    @wait 900
    them (happy): I've lost the lid. It could be ANYTHING.`,
  ghosts: '> She has found an edge. She is holding it up to the light, and humming the low part.',
  imp: `them: There's a PARCEL come for you! It's SOFT! We've SQUASHED it! Who's it FROM?
    gloam: I don't know. I haven't opened it yet.
    @wait 700
    them (happy): That's the best BIT!`,
  imps: '> They have decided that it is a cat. They have gone to tell the cat.',
  slime: `them: We've done the banisters. All the way from the top. You go off the end like a cork.
    @wait 700
    them (happy): Mind the vase. There WAS a vase.`,
  slimes: '> Somebody goes past on the banisters, very fast. A long way off, there is a noise like a cork.',
} as const;

/** What your own friends say in the hall, on the last evening. */
export const HOME_TALK: Record<string, string> = {
  grudge: `gloam: You're not polishing anything.
    grudge: No, my lord. I keep on finding that I have sat down.
    @wait 900
    grudge: Nobody has said anything about it.`,
  fizz: `fizz: I was keeping a place for Spill, on the end. And then somebody SAT in it.
    gloam: Did you mind?
    @wait 900
    fizz (happy): No! It was somebody SMALL!`,
  murmur: `murmur: You can't hear the wind any more. I went to see if it had stopped. It hasn't. It's just that there's somebody in all of the gaps.`,
  gloop: `gloop: I keep on looking behind me.
    gloam: What for?
    gloop: To see if there's anybody else.
    @wait 1100
    gloop: There always is, now. I'll never get used to it.`,
  flaps: `flaps: You've left that window on the latch. It'll come open in the night, and it'll get the rug.
    gloam: Yes.
    @wait 900
    flaps: I'm only SAYING.
    gloam: She'd have said it louder.
    @wait 900
    flaps: I can do it LOUDER.`,
};
/** And after that. */
export const HOME_REST: Record<string, string> = {
  grudge: '> He is sitting down. He is doing it on purpose, now, to see what it is like.',
  fizz: '> He has got a spoon. He is not supposed to have it yet. He has seen you see it.',
  murmur: '> He is listening to the whole house at once. You have never seen anybody look so full.',
  gloop: '> He has gone round to stand in front of you, for a change. He does not think much of it. He comes back.',
  flaps: '> He is looking at the window. You can see that he is going to give it another minute.',
};
