/**
 * Hush, the village in the snow.
 *
 * Thirty years ago a travelling valuer stopped at the inn here with his little girl. She died that winter, and stayed on
 * for a while, the way that people up here always did, and one morning she was gone. She had finished. She went down
 * the stairs on tiptoe, because he had been awake for nine nights and she did not want to wake him.
 *
 * She met Murmur at the top of the hill and gave him a message for her father. When he brought it to the door he was
 * written down as a noise. Since then nobody in the valley has been allowed to make a sound, in case it was her on the
 * stairs, and nobody who dies here has been allowed to leave.
 *
 * Everybody in Hush knows one small piece of this. None of them knows that it is about the same person.
 */
import type { Villager } from './row';

export const HUSH: Record<'clerk' | 'wilf' | 'bea' | 'dorcas' | 'amos' | 'lamb', Villager> = {
  clerk: {
    key: 'bailiff', name: 'The clerk at the bend', pitch: 270, rest: '> He puts a finger to his lips, and points at the village, and goes back to his list.',
    says: () => [`
        them: Good evening. Anything to be valued?
        gloam: No, thank you.
        them: It wasn't really a question, sir. Everything that comes up this road gets a ticket. "Golem, one. Worn." That's eight gold.
        @wait 600
        grudge: Eight.
        them: I shouldn't take it to heart. It's mostly the gravel. "Flame, small. Will not last." Four coppers.
        fizz: I WILL SO last! I've been lasting for AGES!
        @emote them alarm
        them (panic): SHH! Shh. Please. And "Demon lord, one..."
        @wait 900
        them (worry): There's a line here for what's inside. What should I put?
        gloam: Some of it.
        @wait 800
        them: "Incomplete."
        > He looked at that for a while, and then he put the ticket in his own pocket, as if he did not like to hand it over.`, `
        them: Voices down past the bend, if you would. It's a gold for talking, and five for a shout. Sneezes go to appeal.
        gloam: How do you get on at home?
        them: We write it down. I've kept all of hers. I've got a drawer. "Pass the salt." "Mind the step, it's icy." "I am sorry about Tuesday."
        @wait 800
        them (sad): Eleven years. I'd know her writing anywhere.
        @wait 700
        them (sad): I couldn't tell you what she sounds like.`],
  },

  wilf: {
    key: 'wilf', name: 'Wilf Stannard', pitch: 165, rest: '> He has got hold of the rope again. His lips are moving. He is counting up to six.',
    says: (q) => [`
        them: Stand clear of the rope, if you don't mind. It's six o'clock.
        > He took hold of it with both hands, and pulled. High up in the dark something very heavy swung over, and swung back, and did not make a sound.
        @wait 800
        gloam: Did it work?
        them: It's got a blanket on. They came and did it thirty years ago, with a ladder. Noise, you see.
        gloam: Then why do you still ring it?
        @wait 700
        them: It's the tea bell. It's for calling the little ones in.
        @wait 700
        them (sad): There was one who didn't come. It was hide and seek, and I was "it". It came on to snow. I looked until I couldn't see my hands.
        them (sad): I was eight. I'm seventy-four. I've just always thought that he might be waiting for it.
        @keep wilf`, `
        them: They tell you it's on account of the hill. One good shout, they say, and the whole of that snow comes down on top of us.
        gloam: Has it ever?
        them: My dad rang this for weddings and funerals and fog. It never shifted so much as a snowball.
        gloam: Then what is it for?
        @wait 700
        them: I'll tell you what I've seen. From up my ladder you can see right across to the big house. And every night, about when folk are going to bed, HE comes out on the step. The Appraiser. In his socks.
        them: He doesn't do anything. He puts his head on one side, like this, and he stands there.
        gloam: What's he doing?
        @wait 900
        them: Well. If it was anybody else, I'd say that he was listening for the door.
        @set listening`, ...(q.now('with-murmur') ? [`
        @emote them alarm
        them: Is that one out of a drawer?
        murmur: Yes. Is that all right?
        them: All right? I've not seen one walking about since I was a young man. There used to be one on every staircase.
        gloam: Didn't you mind?
        them: Mind! It was only your own people. They'd stop on for a bit, if they'd gone sudden. They'd have a thing they wanted to finish. It was the washing-up, as often as not.
        them: And then you'd come down one morning, and the stairs would be quiet, and you'd know that they had got done. And you would have a good cry, and that was that.
        @wait 900
        them (sad): Nobody gets done any more. They get collected.`] : [])],
  },

  bea: {
    key: 'bea', name: 'Bea', pitch: 610, rest: '> She has got her whole face in a jar.',
    says: (q) => [`
        > She looks behind her, both ways, and then she comes up very close.
        them: Was it you that said HELLO?
        fizz: YES! That was ME!
        them (laugh): I felt it. It went right in through my hat.
        gloam: Haven't you ever heard anybody shout?
        them: Mum says that there was one when I was born. But it was me, so I don't remember. We're still paying it off.
        @wait 700
        them: What do you do with yours? When you've got one coming?
        fizz: I just let it OUT!
        @wait 700
        them (worry): ...Where does it GO?`, `
        them: I do mine in a jar. You put your whole face in, and you do it, and then you get the lid on quick. I've got nineteen. I'm saving them for when it's allowed.
        gloam: What's in this one?
        them: That's my birthday.
        gloam: And that one?
        @wait 900
        them (sad): That's when they came for Gran. That one's full right up to the top.
        @set jars`, ...(q.now('with-murmur') ? [`
        them: Did you come out of the Reading Room? My gran's in there. She's number six hundred and two.
        murmur: She's Joan. She hums through her teeth.
        @wait 1000
        them (worry): How do you know that?
        murmur: I was only three drawers down. She does it when she's thinking about you. She calls you Button.
        @wait 1400
        them (sad): ...Nobody's called me that for a whole year.
        @wait 700
        them: Can you tell her something? Can you tell her I've got nineteen jars?
        murmur: I'll tell her tonight. I'll tell her first.
        @set button`] : [])],
  },

  dorcas: {
    key: 'dorcas', name: 'Dorcas Yarrow', pitch: 290, rest: '> She is wiping down a table that nobody has sat at. She does the whole of it, and then she does the legs.',
    says: () => [`
        them: Wipe your feet, keep your voices down, and don't sit on the end one. It's got a ticket on it.
        gloam: Why is it called "The Back by Thursday"?
        them: It's the book that did it. It's there on the stand. My great-gran's gran had a young lady in, just for the one night. Soaked through, with a sword. She was on her way to kill somebody.
        @emote grudge alarm
        them: And she left her good socks over the stove to dry, and she wrote in the book, "Back by Thursday." So we said that we'd keep the room.
        gloam: And was she?
        @wait 700
        them: It's been a hundred and forty years, my love.
        gloam: But you still keep it?
        them: Every Thursday. Clean sheets. You feel silly stopping, don't you? It'd be just our luck.
        @wait 800
        gloam: Who was she going to kill?
        them: Do you know, she never said. I don't suppose that she was very good at it.
        @wait 900
        grudge: Perhaps something came up, madam.
        @keep thursday`, `
        them: You're looking at my wall. Everybody does. There was a mirror there.
        them: Some great big fellow left it, in my great-gran's day. Covered in moss. He came in out of the snow and asked who was the bravest person in the house. Well, that was her. She'd never been frightened in her life.
        @emote grudge sweat
        @wait 600
        @face gloam l
        gloam: Moss?
        grudge: It is a very common complaint, my lord.
        them: And she hung it up, and she had a look in it, and she went straight upstairs and sat by the baby until it was light.
        gloam: What was in it?
        them: The baby.
        @wait 900
        them: It didn't show you YOU, that was the trouble. People would come down for their breakfast, and have one look, and pack, and go home to somebody. It was terrible for business.
        @set mirror`, `
        gloam: Where is it now, your mirror?
        them: HE'S got it. Up at the big house. He wasn't anybody, then. He was only a travelling valuer, stopping here a night or two, with his little girl.
        them: He'd put a price on every stick in this room, just to make her laugh. And then he got to that. And he stood in front of it until his tea went cold.
        @wait 900
        gloam: What was she called?
        them: Edie. She used to count the stairs out loud, going up and coming down. You always knew where you were with Edie.
        @wait 1000
        them (sad): It was a hard winter, that one. There were a lot of little ones who didn't see the spring.
        @wait 700
        them (sad): He bought the mirror in the April. He paid me what I asked, and he never said a word.
        @keep edie`],
  },

  amos: {
    key: 'amos', name: 'Amos Fell', pitch: 150, rest: '> He is looking at the stairs. He is not looking at the top of them.',
    says: (q) => [`
        them: Don't mind the bed. I've got everything down in the kitchen now. It saves the legs.
        gloam: What's up there?
        @wait 800
        them: Nothing. That's what I can't go up and look at.
        @wait 800
        them (sad): She used to come up them every night. After, I mean. My Hester. Eleven stairs, and she'd stop just outside the door. She never knocked. And I'd lie there with the blanket over my head, holding my breath.
        gloam: Were you afraid of her?
        them: Of HESTER? We were married for fifty-two years.
        @wait 1100
        them (sad): I was afraid that I'd open it, and there wouldn't be anybody there.`, `
        them: They came round with a cart. They were ever so polite. They said that she'd be kept just exactly as she was, and I could visit whenever I liked. So I signed.
        them: It was four gold, to begin with. Then it was nine. It's forty now.
        gloam: When did you last see her?
        them: The spring before last. She was in the middle of saying something, and the bell went. It's only ten minutes, you see.
        @wait 1000
        them (sad): I've had a good long think about what it might have been.
        @set hester`, ...(q.now('with-murmur') ? [`
        @walk murmur 40 52 60
        murmur: Excuse me. Are there eleven stairs?
        @emote them alarm
        them (worry): ...Who's that?
        murmur: I was in the next drawer but one. She talks about them. She says that the seventh one wants seeing to.
        @wait 1300
        them (sad): It does. It does want seeing to.
        murmur: She isn't cross. She only used to stop outside to hear you snore. And you'd go so quiet that she thought she had better leave you be.
        @wait 1600
        them (sad): She was LISTENING? She was only...
        @wait 900
        them (sad): I was holding my breath!
        murmur: She says that you go like a kettle. She says that she's never been able to get off without it.
        @wait 1400
        - "We're going up to get her."
          gloam: We're going up to the big house. I don't know how long it'll take us. But I'd leave the light on.
          @wait 800
          them: Then I'd better mend that stair.
          > He was already looking for his hammer. He had it in his hand before he remembered that he was not allowed to use it. He looked at the hammer, and he looked at the stairs.
          @wait 700
          them: Oh, let them FINE me.
          @keep stair
        - "Will you open it, this time?"
          gloam: If she comes back. Will you open the door?
          @wait 1000
          them: I'll have it off its HINGES.
          > He said it a good deal louder than he had meant to. They both listened. Nothing fell down.
          @keep stair`] : [])],
  },

  lamb: {
    key: 'lamb', name: 'Miss Lamb', pitch: 360, rest: '> She is dusting the drawers, one at a time. She does it very gently, the way that you would dust somebody asleep.',
    says: (q) => [`
        them: Good evening. Is it a visit, or a deposit?
        gloam: What do you keep in here?
        them: Everybody. Well, the ones from the valley. Six hundred and forty. There are more of them up at the big house.
        them: They're very well looked after. It's kept cold, so that they don't change. He can't abide it when one of them goes.
        gloam: Goes where?
        @wait 700
        them: That's just it, sir. Nobody knows.
        @wait 800
        them (sad): Visiting is forty gold. It was four when I started. I do say that I'm sorry.`, `
        them (worry): You won't tell anybody? I leave them open a crack, at night. Only that much. They like to talk.
        gloam: What about?
        them: Who left the gate open. Whose turn it was. They're only people.
        @wait 700
        them: And there's one who says good night to them. All of them, one after another, by NAME. And we haven't got the names. We've only got the numbers. I don't know where he gets them from.
        gloam: Which one is he?
        them: Top row, on the left. Nobody has ever been for him.
        @set heard`, ...(q.now('with-murmur') ? [`
        them (worry): Is he all right, out here? He isn't cold? No. No, I suppose not.
        @wait 600
        them (sad): Only, who's going to say good night to them now?
        murmur: I've written them down for you. It's all of the names. I did the difficult ones how they sound.
        @wait 900
        them (worry): I shouldn't know how.
        murmur: You don't have to be good at it. You just have to get to the end.
        @wait 1400
        > She sat down on the little ladder, and found the place with her finger. "Good night, Hester," she read. She cleared her throat. "Good night, Tom Arkle."
        @wait 900
        > All along the wall, very softly, the drawers said good night.
        @keep goodnight`] : [`
        gloam: The one at the top. What did he do?
        them: He made a noise. It says so on the ticket. It was before my time. He was at the front door of the big house, very early one morning, and he wouldn't go away.
        gloam: Was he shouting?
        @wait 600
        them: They say that he only kept on saying "please". He was asking for Edie's father. Well, there isn't anybody on the staff by that name. So it went down as noise.
        @wait 900
        them (sad): The Appraiser wrote the ticket himself. You can see where the pen's gone through.`])],
  },
};

/** The first sight of the village. */
export const ARRIVE_HUSH = `
  @wait 300
  gloam: There are people in this one. I can smell somebody's supper.
  grudge: Yes, my lord. They all seem to be at home.
  @wait 800
  gloam: Then why can't I hear anything?
  > A door opened. Somebody put out a cat, and shut the door again with both hands, the way that you do when there is a baby asleep.
  @wait 800
  fizz: HELLO!
  @wait 500
  > Every curtain in the village moved.
  @wait 900
  > Somebody slid a card out from under a door, across the snow. It said: "SHH. 5 GOLD."
  @wait 900
  fizz (hurt): ...hello.`;

/** Murmur, who was told that he must never be heard, and was too polite to ask which part. */
export const MURMUR = {
  found: `
    > A drawer, right at the top, on the left. The ticket has gone yellow. "NOISE, ONE. UNCLAIMED." Where the price ought to be, somebody has pressed so hard that the pen has gone through.
    @item ticket
    @wait 900
    gloam: Grudge. How do you put a noise in a drawer?
    @item none
    @wait 600
    > It was open by about the width of a finger. Something inside it was whispering, very fast, as if there were a long way to go. "...and good night, Hester. And good night, Tom Arkle. And good night, both of the Miss Pennys..."
    @wait 700
    > Then it heard them, and it stopped.
    @emote grudge alarm
    @wait 900
    grudge: ...Murmur?
    @wait 900
    fizz: MURMUR? Is it MURMUR? Can he BREATHE in there?
    @prop shutfiling 0 0 2
    @sfx slam
    > The drawer slid shut.
    @wait 900
    gloam: I don't think that he wants us.
    grudge: It is not that, my lord. He can hear that it is you.
    @wait 1000
    gloam: What did I do?
    grudge: You gave him an order. It was the last day. He has always been very careful with orders.
    @wait 900
    gloam: Murmur? It's Gloam. I don't know what I said to you. I can't remember it. I would like to know.
    @wait 1500
    > For a long time there was nothing. Then a scrap of paper came out through the gap. It was the back of an old ticket.
    > "YOU SAID, NEVER LET ME HEAR THAT SONG AGAIN."
    @wait 900
    gloam: What song?
    > There was another piece of paper.
    > "THAT ONE."
    @wait 1100
    gloam: And did I? Did I ever hear it?
    > "NOT ONCE," it said. That one had been underlined.
    @wait 1100
    gloam: But it was only a song. You could have TALKED. You could have told somebody that you were in a drawer!
    @wait 1500
    @prop filing 0 0 2
    > The drawer opened, about an inch.
    murmur: ...I didn't know which part of me it was in.
    @wait 1800
    @emote grudge tear
    @sfx tink
    @clear drawer
    @at murmur 78 50 l
    murmur: So I stopped using any of it.
    @wait 1100
    murmur: Is this too loud?
    gloam: No.
    @wait 800
    grudge: Where did you go?
    murmur: Up. I went on going up until there wasn't anybody. It was very good, up there. It was like not being anywhere.
    gloam: Then how did you get into a DRAWER?
    @wait 900
    murmur: Somebody gave me something to tell somebody. It was important. So I came down, and I knocked, and I said "please". And they wrote it down as a noise.
    gloam: What was it?
    murmur: It isn't for you, my lord. I'm sorry. I promised that I would only tell him.
    @wait 1200
    gloam: I think I'd better have that order back. I don't know what it was for, but it's made a terrible mess.
    - "You can sing it, if you like."
      gloam: You could sing it now. If you like.
      @wait 1000
      murmur: Not yet, please. I've kept it so carefully.
      gloam: Is it a good song?
      murmur: You used to think so. You used to get the words wrong.
    - "You needn't ever be quiet for me."
      gloam: You needn't ever be quiet for me. Not ever again.
      @wait 1000
      murmur: ...I've only just got good at it.
      fizz: You can have some of MINE! I've got LOADS!
      murmur: Hello, Fizz. I could hear you all the way from the bottom of the valley.
      fizz (happy): I KNOW!
    @wait 1000
    > It turned out that there was a form. Under "RELATION TO ITEM", somebody had to put something.
    > The king wrote "HIS". He looked at it for a time. Then he crossed it out, and wrote "FRIEND, IF HE WILL HAVE ME".
    @wait 1200
    murmur: May I say good night to them first?
    > There were six hundred and forty of them. It took until it was dark. Nobody minded at all.`,
  after: '> The top drawer, on the left. It is open, and there is nobody in it. Miss Lamb has put a sprig of something green inside.',
  late: `
    > Something was coming along the road behind them. It was being so quiet that it had nearly caught up before anybody noticed.
    @at murmur 430 46 l
    @walk murmur 84 50 110
    @emote grudge alarm
    grudge: ...Murmur?
    @wait 900
    > It held up a ticket, so that they could read it. "NOISE, ONE. UNCLAIMED." Somebody had crossed that out and put: "Let out. Sorry. M. Lamb."
    @wait 800
    fizz: MURMUR! You were in a DRAWER? We walked right PAST you!
    murmur: Yes. I heard you go. You were very clear.
    @wait 900
    gloam: Why didn't you call out?
    @wait 1000
    murmur: You said, "Never let me hear that song again." My lord.
    gloam: But that was only a song. You could have TALKED!
    @wait 1500
    murmur: I didn't know which part of me it was in. So I stopped using any of it.
    @wait 1700
    @emote grudge tear
    murmur: Is this too loud?
    @wait 900
    gloam: No. No, it isn't. I should like that order back, please. It's made a terrible mess.
    @wait 1000
    murmur: The lady with the keys said that you had gone by. She said that she hadn't known what to do about it for years and years, and then it turned out to be quite easy.
    murmur: May I come up to the big house with you? I've got something that I have to tell somebody. I've had it for thirty years.
    @wait 700
    fizz: What IS it?
    murmur: It isn't for you, Fizz. I'm sorry. It isn't for me, either.`,
} as const;

/** Everything in Hush that you can stop and look at. */
export const SNOW = {
  shh: '> "YOU ARE NOW ENTERING HUSH." Underneath, much smaller: "Thank you for not." It does not say what.',
  pines: '> Every tree on this road has got a ticket on it. "TREE, ONE." "TREE, ONE." "TREE, ONE." They have been very fair about it.',
  sledge: '> A sledge. Somebody has wound wool all the way along the runners, so that it will not make a noise when it goes fast. It does not look as though it has ever gone fast.',
  penguin: `> The penguin has a ticket. "NINE GOLD."
    @wait 600
    grudge: Nine.
    @wait 700
    gloam: It's got a very nice waistcoat, Grudge.`,
  bell: '> The bell. They have wrapped it in three blankets and tied it up with string. It looks like something that somebody means to post.',
  pump: '> The handle of the pump has been bandaged. It is the best-looked-after thing in the square.',
  chapel: '> There is a notice on the chapel door. "SERVICES AS USUAL. PLEASE THINK THE HYMNS."',
  cat: '> A saucer, by the step. The cat has a very small felt slipper on each foot. She has not forgiven anybody.',
  curtain: '> Through the gap you can see a family having tea. All of them are using wooden spoons. One of the children has dropped his, and they are all looking at it.',
  snowman: '> A snowman. The children have given him a mouth, and then somebody has come along and drawn a finger across it.',
  board: '> "LOST: ONE GRANDMOTHER." It has been stamped "NOT LOST. FILED. SEE READING ROOM."',
  view: `> From the end of the lane you can see the big house, up across the lake. It is all glass, and there is only one light on.
    @wait 700
    fizz: Is that where he LIVES?
    grudge: That is where he sits up.`,
  // The Back by Thursday.
  book: `> The visitors' book. You turn back, and back, until the pages are brown.
    > "W.A. One night. Going up the hill to kill somebody. Very nice soup. BACK BY THURSDAY."
    @wait 900
    > The T has been crossed so hard that it has gone through three pages. She must have been terrified.
    @wait 800
    gloam: W.A. Do I know a W.A.?
    @wait 900
    @emote grudge dots
    grudge: They are very common letters, my lord.
    @keep wa`,
  socks: '> A pair of socks, pegged up over the stove. They have been dry for a hundred and forty years. There is a hole in one of the toes, and somebody has darned it for her, in case.',
  patch: '> A pale square on the wall, with a nail above it. The wallpaper round it is quite brown. You find that you are standing up straighter.',
  stool: '> There is a ticket on the end stool. "SEAT. ONE. PREVIOUSLY SAT ON."',
  // Amos Fell's kitchen.
  stairs: '> Eleven stairs, going up into the dark. There is dust on every one of them except the first. Somebody has been standing on the first.',
  bedding: '> He has made up a bed beside the stove. It is a very narrow one. He has still left room.',
  cups: '> Two cups, on two hooks. One of them has a skin of dust on it. He has written on the shelf underneath, in pencil: "LEAVE".',
  // The Reading Room.
  drawers: '> Drawers, all the way up to the ceiling. If you stand quite still you can hear it. It is not talking, exactly. It is the noise that a house makes when there are people in it.',
  drawers2: '> "17." "18." "19 AND 20 (SISTERS)." Somebody has gone along with a pencil, very faintly, and put a kiss after each of the small ones.',
  desk: '> A ledger. "NO. 602. ONE GRANDMOTHER. CONDITION: GOOD. HUMS." The last word has been put in by a different hand.',
  chair: '> One chair, in front of a wall of drawers, and an egg timer. That is all that there is for visitors.',
} as const;
export type Snow = keyof typeof SNOW;
