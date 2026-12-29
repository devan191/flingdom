/**
 * Lantern Row, the first village on the road.
 *
 * A hundred years ago Wren could see that Gloam was about to stop. In one night she paid for a
 * hundred years of lamp oil, so that he would always see that somebody was in, and a hundred red scarves for a grave
 * she had already chosen. All of it runs out this winter. Everybody in the Row has kept up one small piece of it
 * without knowing what it was for, and nobody has ever put the pieces side by side.
 *
 * What people say depends on what you know and what you did.
 */
export interface Quest { now: (flag: string) => boolean }

export interface Villager {
  key: string; name: string; pitch: number;
  /** Everything they have to say, in order. Each is said once in a journey. */
  says: (q: Quest) => string[];
  /** What you see when they have said all of it. Never a repeat. */
  rest: string;
}

export const ROW: Record<'hob' | 'nan' | 'ivy' | 'ivyIn' | 'pip' | 'crisp' | 'goose', Villager> = {
  hob: {
    key: 'hob', name: 'Hob Tallow', pitch: 170, rest: '> He is counting the windows under his breath. You leave him to it.',
    says: (q) => [`
        them: Mind the ladder. There. That's the last of them lit. Eleven.
        gloam: But there's nobody in these houses.
        them: No. Not since the tolls went up. The Pardoes left in the spring, all seven of them, and the baker went after.
        gloam: Then who are the lights for?
        @wait 700
        them (worry): Do you know, nobody's ever asked me that.
        them: My father lit them, and his mother before him. Every window that looks at the castle, every single night. It was all paid for ahead of time, you see. A hundred years of oil.
        gloam: Who buys a hundred years of oil?
        them: A lady. That's all that anybody wrote down. "So he can see that somebody's in."
        @wait 900
        gloam: So that WHO can see?
        @emote grudge sweat
        grudge: It is getting late, my lord.
        @keep hob`, `
        them: That's my last jar, on the step. There were always more, every new year, and then this year there weren't. I counted back. It's the hundred years. It's just finished.
        gloam: What will you do when it runs out?
        them: Sit in the dark with everybody else, I suppose. I've never seen it. They tell me that you get stars.
        @wait 600
        them: There's a lad in the barn who'll mind. I leave him the bread. We neither of us mention it.`, ...(q.now('with-fizz') ? [`
        them: Hold on. Is that off the orchard gate?
        @hop fizz 1
        fizz: That was ME! I was in there! You used to say goodnight to me!
        @wait 800
        them (worry): I say goodnight to all of them. It's only a habit.
        fizz: I KNOW! I always said it BACK!
        @wait 1100
        them (sad): Thirty years I've been going up that ladder. I thought that it was the good oil.`] : [])],
  },

  nan: {
    key: 'nan', name: 'Nan Tibbet', pitch: 340, rest: '> She has gone back to her knitting. There is nothing on the needles.',
    says: (q) => {
      if (q.now('told')) return [`
        them (laugh): She came straight round the bar! At her age! She says that it was you who told on me.
        gloam: I was asked a question.
        @wait 600
        them: Good. I was so tired of being well.`, ...(q.now('scarf') ? [] : [SCARF])];
      return [SCARF, `
        them: If you're going by the mill, my sister's down there. Ivy. It's four gold, there and back, so it's been six years.
        gloam: It's two fields away. I can see her window from yours.
        them: And she can see mine. That's how we do it. At nine o'clock I swing my lantern, once. That means "still here". And then she swings hers.
        @wait 600
        them (sad): Only I haven't been able to lift it since last winter. It's my hands. So Hob comes in and does it for me.
        gloam: Does she know?
        them: She thinks that it's me. Let her think so. It's not much, is it? Being let think.
        @set asked`];
    },
  },

  ivy: {
    key: 'ivy', name: 'Ivy Tibbet', pitch: 300, rest: '> She is watching a blue door, two fields away.',
    says: (q) => (q.now('asked') ? [q.now('ivy') ? `
        them: You've been in to see her, haven't you? You've got red wool on your cuff.
        @wait 500
        them (worry): How was she? How was she REALLY?
        ${TELL}` : `${BAR}
        ${TELL}`]
      : [`${BAR}
        gloam: I haven't been in.
        them: Well, if you do go in, don't tell her that I asked. She'd only worry that I was worrying.
        @set ivy`, `
        them: Is she eating? No, don't tell me. You'd only be kind about it.
        @wait 500
        them: People are always so KIND. You can't get a straight answer out of anybody.`]),
  },

  ivyIn: {
    key: 'ivy', name: 'Ivy Tibbet', pitch: 300, rest: '> She has moved her chair so that it touches the other one.',
    says: () => [`
      them: She's got my hands, and I've got her teapot. We've shared worse.
      @wait 500
      them: Can I tell you something, dear? You've the look of a man who's been lied to by somebody nice.
      them: Don't you ever go being brave at a person you love. It's only lying with your chin up.
      @wait 900
      @emote grudge dots
      gloam: Grudge? You've gone very quiet.
      grudge: I am a rock, my lord. It is what we do.`],
  },

  pip: {
    key: 'pip', name: 'A second cow', pitch: 600, rest: `> "Moo," says the boy, to be polite.`,
    says: (q) => [`
        them (worry): Moo.
        gloam: That cow is wearing boots.
        them: ...Moo?
        @wait 500
        grudge: I believe that it is a boy, my lord.
        them (panic): Don't TELL! They count everything in here! A cow's one gold, and a child's TEN!
        gloam: Where are your parents?
        them: It's just Mum. She's gone to earn the ten. She said, count the lanterns, Pip, and by the time you've counted every one I'll be back.
        gloam: But there are only eleven.
        @wait 900
        them (sad): I know. I've been counting really slowly.
        @keep pip`, `
        them: Nine and a half. Nine and three quarters. Nine and... what comes after three quarters?
        - "You have missed one."
          gloam: There's a twelfth. Up there, in the castle.
          them: There ISN'T. It's always been dark up there.
          gloam: There's a candle. You have to look for it. Somebody lights it every night, and never mentions it.
          @emote grudge heart
          @wait 700
          them: Twelve, then.
          > He looked very relieved. Twelve would take a great deal longer.
        - Say nothing.
          > You stand there for a while. It is quite restful, being counted at.
          them: ...You can be a cow too, if you want.
          gloam: Thank you. Nobody has ever asked me that.`, ...(q.now('with-fizz') ? [`
        them (worry): The one in the orchard's gone out. There's only TEN now. That isn't fair. That's QUICKER.
        @wait 600
        fizz: I'll come back, and I'll be the last one! I'll stand on the wall! You can count me REALLY slowly!
        @wait 700
        them: ...Promise?
        fizz: I PROMISE!`] : [])],
  },

  crisp: {
    key: 'crisp', name: 'Edwin Crisp, booth one', pitch: 260, rest: '> He is sharpening his pencil. It is already very short.',
    says: () => [`
        them: Toll! Two gold to go through, one gold to stop, and... oh, dear. You're him.
        gloam: I generally am.
        them: I haven't got a form for you. I've got "Livestock", "Persons" and "Weather". You'd better just go through. It comes out of my wages, but I already owe them for eleven years.
        gloam: You work here, and you owe THEM?
        them: Well, I live on that side of the bar, you see. And I work on this one.
        @wait 800
        gloam: That's the saddest sum that I've ever done.
        @keep crisp`, `
        them: You're good at sums, are you? I do the books for the whole Row, and there's a page that I can't make come out.
        them: "Lamp oil, a hundred years." "Red scarves, one a winter, a hundred years." It was all paid on the same night, and it's all signed with the same two letters. W.A.
        gloam: What's wrong with it?
        them: Nothing. It's perfect. It's just that it all runs out at once. The oil and the scarves, both of them, this winter.
        @wait 700
        them: It's as if somebody had sat down one night and said to themselves, "Right. That's how long I'll give him."
        @wait 900
        gloam: Give whom?
        @emote grudge sweat
        them: It doesn't say. People don't, do they? They think that you'll know.`],
  },

  goose: {
    key: 'goose', name: 'The orchard goose', pitch: 600, rest: '> She has decided not to see you.',
    says: () => [`
      them: HONK.
      @emote grudge alarm
      grudge: She says that the orchard is closed, my lord.
      gloam: You speak goose?
      grudge: I speak "closed", my lord.`, `
      them: Honk.
      > That was a quieter one. You may be getting somewhere.`],
  },
};

const SCARF = `
        them: Come in, come in. Wipe your... oh. There's two of you.
        them: You'll have come for the scarf.
        gloam: I've never owned a scarf.
        them: Not you, dear. HIM. The big one. He comes every winter.
        @emote grudge alarm
        @wait 600
        grudge: Madam is mistaken. One rock looks very like another.
        them: My gran had the order first, and then Mum, and then me. One red scarf a year, for a hundred years, and paid for before any of us were born. And he always says the same thing. "It is for a lady who feels the cold."
        @wait 900
        @face gloam l
        gloam: Grudge. There was a scarf on that grave by the gate.
        grudge: ...Yes, my lord.
        gloam: Does she go through one every YEAR?
        grudge: The weather does, my lord.
        @wait 800
        them (sad): Well, this is the last. Number one hundred. I finished it on Tuesday, and then I didn't know what to do with my hands.
        @set scarf
        @keep scarf`;

const BAR = `
        them: You walked round the bar! There's a fine for that. Mr. Crisp had to take my neighbour's roof for it. He cried the whole time.
        gloam: Is that why you don't walk round it?
        them: I'm eighty-one. I need the roof.
        @wait 500
        them: Did you come through the Row? There's a house with a blue door. That's Nan, my sister. She swings me her lantern at nine o'clock, every night, on the dot. I don't know where she gets the arm from.`;

const TELL = `- "She can't lift it any more."
          gloam: It isn't her. It's the lamplighter. Her hands are bad.
          @wait 1000
          them (sad): ...Since when?
          gloam: Since last winter.
          them: That's three hundred nights that I've gone to bed happy.
          @wait 700
          gloam: She said that it wasn't much. Being let think.
          them: It wasn't much. It was everything I had.
          @wait 700
          them: Right. Where's my coat? Four gold! He can send me a bill.
          @set told
          @keep told
          @walk them 60 -420 150
          @gone them
          @wait 700
          grudge: You could have let her go on thinking so, my lord.
          gloam: Would you have?
          @wait 1000
          grudge: Yes, my lord.
        - "She has an excellent arm."
          gloam: I've seen her do it. She hardly looks at it.
          them (laugh): She was ALWAYS like that! Seventy years, and I've never once won at anything!
          them: I'll give her two swings tonight. That'll make her wonder.
          @set kept
          @keep kept
          @wait 600
          > Behind you, Grudge lets out a breath. You think that he may have been holding it for a good deal longer than one conversation.`;

/** The first sight of the Row. */
export const ARRIVE = `
  @wait 300
  gloam: All the lights are on.
  grudge: I do not think that anybody is at home, my lord.
  @wait 700
  gloam: I know these. I can see them from my chair. Eleven of them, low down. I thought that they were stars that had given up.
  @wait 900
  gloam: Bram must have come right through here. In the rain, with all these windows lit.
  gloam: Why didn't he stop?
  @wait 1000
  @emote grudge dots
  grudge: I do not think that he was looking for just anybody, my lord.`;

/** Everything in the Row that you can stop and look at. */
export const SEE = {
  castle: '> The road goes back up to the castle. The door is still open. You can see the light in it from here.',
  slipper: '> One slipper. Somebody has set it down very neatly at the side of the road, where anybody who came back for it would be sure to see.',
  candle: '> A candlestick, left in the grass. You can see that somebody was carrying it, and then needed the hand for something else.',
  portrait: '> A painting of you, face down in the mud. It has a great many more teeth than you do. "THIS IS WHO YOU ARE PAYING FOR," it says.',
  sign: '> "LANTERN ROW. PEOPLE: 31." The 31 has been crossed out, and so has the 12. Underneath it says "3, AND 2 COWS".',
  handcart: `> This cart lost a wheel, and they left it. It has seven chairs on it, and one of them is very small.
    gloam: Why would you take the chairs?
    @wait 600
    grudge: So that everybody would know where to sit, my lord. When they got there.`,
  shut: `> The curtains are drawn. Through the gap you can see a coat on a hook, and a second hook with nothing on it.`,
  baker: '> There is a card in the baker\'s door. "BACK WHEN IT\'S OVER." Nobody has written down what.',
  hob: '> Hob Tallow\'s house. It is the only one in the Row without a light in the window. He says that he knows where he is.',
  small: '> It is a very small house. There is a very small chair outside it, and somebody has sat in it every evening until there was a dip in the step for their feet.',
  jars: '> Five oil jars, washed and put out in a line. Four of them are empty.',
  well: `> You drop in a pebble, and listen.
    @wait 1200
    gloam: I didn't hear it land.
    grudge: Some things just take a while, my lord.`,
  table: '> Seven cups. Seven plates. They washed up before they left, and then they laid it all out again for breakfast.',
  marks: '> Seven names on the door frame, and how tall each of them was. The last marks are very close together. They must have measured every day, that last week.',
  stove: '> It is cold. There is a note on it. "HOB, PLEASE DON\'T LET OURS GO OUT. WE CAN SEE IT FROM THE TOP ROAD."',
  bed: '> You can see where four children slept in it. The dent by the wall is the smallest, and the other three have left it the most room.',
  wool: '> Red wool. Only red wool. There is a mark on the edge of the shelf for every winter, and no room left for another.',
  window: '> From here you can see the mill, and beside it one small light.',
  nanlamp: '> Her lantern. Somebody has wound wool round the handle, to make it kinder.',
  nanstove: '> It is lit, but only just. She is burning one log at a time, and she has given the best chair the warm side.',
  cow: '> There is a ticket on her ear. "SEIZED: COW (1). COLLATERAL." Somebody has crossed out "Collateral" and written "Margaret".',
  crusts: '> A plate, with nothing on it but crumbs. It has been wiped clean, and put back by the door for whoever keeps leaving it.',
  bar: '> A striped bar, right across the road. On both sides of it there is nothing but grass. It is not really the bar that stops people.',
  mill: '> The mill door has been nailed up. Behind it the stones are still going round. Nobody has told them.',
  booth1: '> "BOOTH ONE. TWO GOLD." There is a lantern in the window. "Not on my watch," somebody has written on the sill, very small.',
  booth2: '> Booth two charges you for having passed booth one. There is nobody in it. A coat is hanging up, and beside it a child\'s drawing of a man in a box. "DADDY AT WORK."',
  booth3: '> Booth three was never finished. It already owes money.',
  stump: `> A tree stump, worn as flat as a table. There are two rings in the wood, where two cups have been put down, over and over, for years.
    > One of the rings is small. The other one is enormous.
    @wait 700
    gloam: I have a cup that size.
    grudge: A good many people have large cups, my lord.
    @wait 600
    gloam: No, Grudge. They don't.`,
  swing: '> A swing. One of the ropes is nearly worn through and the other is as good as new. Whoever it was always leaned the same way, to talk to somebody.',
  scarecrow: `> It is wearing your old hat.
    @wait 500
    gloam: I didn't lose that. I lent it to somebody. It was raining.
    @wait 700
    gloam: I can remember the rain.`,
  orchard: '> A lantern on the orchard gate. That makes eleven. From here you can see every one of them, and exactly what they are all looking at.',
} as const;
export type Seen = keyof typeof SEE;
