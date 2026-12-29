/**
 * Vigil, the king's town.
 *
 * A hundred years ago, by law, every clock here was stopped, and since then everybody has wept at noon for one minute
 * for the Lady. There is no minute for anybody else. So nobody in Vigil has ever had the time to be sad about the people
 * they have lost themselves, and what they would have said has been put through the door of the Dead Letter Office.
 *
 * Nobody knows what she was like, or even what she was called. The king asked once, when he was nine.
 */
import type { Villager } from './row';

export const VIGIL: Record<'tobit' | 'lavender' | 'gil' | 'otty' | 'dunnock' | 'perpetua', Villager> = {
  tobit: {
    key: 'tobit', name: 'Tobit Knell', pitch: 155, rest: '> He is looking at the watch. He holds it up to his ear, and then he holds it a little tighter.',
    says: () => [`
        them: One minute past. That's that, then. Same time tomorrow.
        gloam: But the clock says ten past nine.
        them: They all do. They were stopped, by order, the minute that the news came. It's been ten past nine in this town for a hundred years.
        fizz: Is it BREAKFAST? Or is it BEDTIME?
        them: Nobody's sure any more. That's what I'm for. I've got the one that goes.
        > He showed them. It was a very small watch, for all that it had to do.
        them: Somebody has got to say when it's noon. One minute, for the Lady, every day, and everybody together. I haven't missed one for thirty-four years.
        gloam: Don't you cry?
        @wait 1000
        them: Me? I can't, sir. I'm looking at the watch.`, `
        gloam: Do you ever want to?
        @wait 1100
        them: My Annie was taken ill, back in the autumn. I sat with her. I had her hand in this one, and I had the watch in the other.
        @wait 1100
        them (sad): She went very quiet, at about two minutes to.
        @wait 1700
        them (sad): And I thought, if I run.
        @wait 2200
        them (sad): You've got to understand, sir. There were nine hundred people standing out here. They were all waiting for me to put my hand up.
        @wait 1700
        them (sad): I was back by three minutes past. It's only round the corner.
        @keep tobit`],
  },

  lavender: {
    key: 'lavender', name: 'Lavender Pym', pitch: 310, rest: '> She is looking at the coat on the door. Her face is perfectly dry. It looks as if it hurts.',
    says: () => [`
        them: Is it for a house, dear, or a procession? It's two gold the minute, and I bring my own handkerchief.
        gloam: What do you do?
        them: I cry. For the ones who can't. They come round at noon, you see, and have a look at you, and if you're dry then it's five gold. So people have me in. I stand at the back, and I do it loud enough for six.
        gloam: Are you very sad?
        them (laugh): Goodness, no. I think about onions.
        @wait 800
        them: I did the whole of Candle Street, last Tuesday. There was a gentleman there who said that he had never been so moved. He'd got a sandwich.`, `
        > There was a man's coat on the back of the door. She saw them looking at it.
        them: That's Joss's. My husband's. He went in March.
        gloam: I'm sorry.
        them: That's all right, dear. I haven't done him yet.
        @wait 1000
        gloam: Done him?
        them (worry): I kept a whole evening for it. I'd got a candle, and I'd got his chair pulled out. And I sat down, and I thought, "Right, Lavender."
        @wait 1300
        them (worry): And there wasn't any. I'd done four houses and a procession.
        @wait 1700
        them (sad): I did get the onions out. I got as far as the knife. And then I thought, I can't do Joss with ONIONS.
        @keep joss`],
  },

  gil: {
    key: 'gil', name: 'Gil Marram', pitch: 165, rest: '> He is sharpening the small chisel. It is the only one in the whole place that is not worn.',
    says: (q) => [`
        them: Mind the arms. That's number four hundred and one. She's going outside the fishmonger's.
        gloam: They're all the same lady.
        them: It's all the one order. There's one for every street. Then they did the lanes, and now we're on to the bends in the lanes. I do the feet, and then the frock, and then the sword.
        gloam: And what about the face?
        @wait 900
        them: I leave that until last.
        fizz: None of them has GOT one!
        them: No. They come and fetch her before I've got to it. I tell them that I'm very slow.
        @wait 1200
        them (worry): Well, what was I supposed to do? I went up to the palace, and I asked. I said, "What did she look like?" And they went away for a week, and they sent me down a card. It said "NOBLE".`, `
        gloam: Do you ever do one for anybody else?
        them: There isn't the stone. It all goes on Her.
        @wait 900
        them (sad): My dad's up behind the chapel. He was a mason as well. He cut half of this town. And he's got a bit of roof slate, with his name on it in chalk. I go up and do it again, after it's rained.
        gloam: It rains quite a lot.
        @wait 1000
        them (sad): It does. You get to know a name, doing it like that. I'd never noticed that it was a nice one.
        @keep chalk`, ...(q.now('likeness') ? [`
        > There was a drawing pinned up over his bench. It had been done with a very blunt crayon. The lady in it was all teeth, and she had a hole in one of her socks.
        them: That child's been in. Otty. She says that she got it from somebody who'd know.
        @wait 1100
        them (worry): Four hundred and one of them. And I've had it wrong since the feet. I've put SHOES on her.
        @wait 1300
        them: It's a funny thing. I've been sat here, looking at that. It's the first time that she's looked as if she was going anywhere.
        > He took down the small chisel, and blew the dust off it.
        them: She wants to be just about to say something. Something rude.
        @wait 1100
        grudge: A little more on the left, sir. The one side of it always went up before the other.
        @wait 1200
        > They both looked at him.
        grudge: I should imagine.
        @keep face`] : [])],
  },

  otty: {
    key: 'otty', name: 'Otty', pitch: 610, rest: '> She has drawn a very big grin. Now she is rubbing out the shoes.',
    says: (q) => [`
        them: I'm not allowed back in until I'm sorry. I asked it again.
        gloam: Asked what?
        them: What she was LIKE. The Lady. We do her every morning. She was Noble, and she was Brave, and she was Cruelly Slain, and then it's sums.
        them: And I put my hand up, and I said, "But what was she LIKE?"
        gloam: And what did they say?
        them: "Noble."
        @wait 900
        them (worry): That isn't LIKE anything! My gran was like a cross owl, and she put salt on her apples. THAT'S what like is.
        @wait 1100
        them: You're quite old. Did you know her?
        @wait 1700
        gloam: I think that I must have. I've been trying to find out.`, `
        them: What have you got so far?
        @wait 900
        > He thought about it. He did it on his fingers.
        gloam: She came up to about here. She felt the cold. She always walked on my left.${q.now('wa') ? `
        gloam: And when she crossed a T, it went through three pages.` : ''}
        gloam: And if I sang something wrong, on purpose, she laughed. And then she told me that it wasn't funny.
        @wait 1500
        grudge: There was generally a hole in one of her socks.
        @wait 1500
        > He had said it to the wall. The king did not turn round. He held up another finger.
        gloam: And she had a hole in her sock.
        @wait 1300
        them (laugh): That's LOADS! That's really GOOD!
        gloam: Is it?
        them: That's a whole PERSON!
        @wait 2000
        them: Can I have her? I'm going to draw it. Mr. Marram does the big ones, and he hasn't got a CLUE.
        @keep likeness`],
  },

  dunnock: {
    key: 'dunnock', name: 'Mrs. Dunnock', pitch: 270, rest: '> She has found a MUM in with the uncles. She is taking it back to the others.',
    says: (q) => [`
        them: Good afternoon. If you're posting, it's through that slot. If you've come to ask after one, I'm afraid that we don't send them anywhere.
        gloam: Why not?
        them: It's the Dead Letter Office, dear. They're all to dead people.
        > They went right up to the roof. "MUM." "GRANDAD." "TO OUR PETE." There was not a street on any of them.
        them: You get your minute, at noon, and that's Hers. There isn't one for anybody else. So they write it down. And they put it through the door when they think that nobody's looking.
        gloam: What do you do with them?
        @wait 1000
        them (sad): Well, I can't deliver them. I only don't like to think of them on the mat. I put the mums together.`, `
        them: And that whole wall is the ones that were sent back. Those are all from the same gentleman.
        gloam: Sent back from where?
        them: They used to write to the demon, you see. The poor things over that way. And he'd answer, every time, by return of post. Only, by then there'd be nobody there to give it to. They'd been collected. So it all comes here.
        > She took one down. It was a small white card. "HIS LORDSHIP IS NOT AT HOME."
        @emote grudge alarm
        them: I've got eleven thousand of those. Isn't it a lovely hand? I've grown quite fond of him.
        @wait 900
        them: You wouldn't think that there was much to be got out of it. Six words. But look at the "NOT". He's leaned on it. He does it on every single one. He stops just before it, and then he leans.
        @wait 1700
        them (sad): I always think, now that's somebody who'd give anything to be writing something else.
        @wait 2400
        grudge: ...It was a poor pen, madam.
        @keep cards`, ...(q.now('with-flaps') ? [`
        @emote them alarm
        them (panic): That was an UMBRELLA!
        flaps: I was never an umbrella. I was resting.
        them (panic): But I've LENT you to people!
        flaps: Twice. The first one was very nice about it. The second one used me to point at things.
        @wait 1100
        them (worry): Then who's been doing the top shelf? I'd come in of a morning, and it'd be sorted, right up there where I can't reach. I thought that I'd done it, and forgotten.
        flaps: You will put the Petes in with the Peters.
        @wait 1300
        them (sad): And I thought that I'd got so good at it.
        @wait 1100
        flaps: You ARE good at it. I only did the top. It was your idea to put the mums together.`] : [])],
  },

  perpetua: {
    key: 'perpetua', name: 'Perpetua', pitch: 200, rest: '> She is doing the brass on the door. There is a crumb on her collar.',
    says: () => [`
        them: You'll want to take your hat off. No, leave the crown. He never takes his off, either.
        gloam: Is she in there?
        them: That's the Lady's Rest, that is. Forty tons of marble.
        @wait 1000
        them: No. There's nobody in it. They never got her back, did they? They didn't even put a name on. I did ask. It turned out that nobody had ever written it down.
        gloam: Then what is it that you look after?
        them: The brass. And I do the flowers.
        @wait 900
        them: There's a box in there, that's all. It isn't hers. It was the old king who put it in, his great-grandad. It was the week that they stopped the clocks. He brought it down here himself, in the middle of the night, before there was a roof on, and he wouldn't let anybody take the other end.
        @set box`, `
        them: He'll be down later on, if it's Aldous that you want. He comes every night, when he's had his supper.
        gloam: Who's Aldous?
        them: The king, dear. I was his nurse. He was nine when his mother died. And he'd been told that he could cry at noon, like everybody else, and that it was for the Lady.
        @wait 1100
        them (sad): So he used to come down here afterwards, and tell HER about it. He thought that they might know each other.
        @wait 2200
        them: He still does. He sits there with his back up against that door, and he tells her what he's had for his dinner. And he leaves her a biscuit.
        gloam: What happens to it?
        @wait 1000
        them (worry): It's always gone in the morning. He's always been so pleased about that.
        @wait 1700
        them (sad): I can't abide biscuits. I've had one every night for thirty-one years.
        @keep biscuit`],
  },
};

/** The first sight of the town, at noon. */
export const ARRIVE_VIGIL = `
  @wait 300
  @hide mourners
  @crowd street black2,black3 6 -450 92 -310 148 r 2
  @crowd street black4,black2,black3 8 90 96 350 150 l 2
  @crowd cabbage black1 1 -74 146 -74 146 r
  @crowd cabbage black3 1 -18 150 -18 150 l
  @pose cabbage chatter
  @pan 0 1900
  @wait 500
  > It was market day in Vigil. Everybody had a basket, and everything that they had on was black.
  @wait 700
  > Two ladies were having an argument about a cabbage. In the middle of the square there was a man, looking at a watch.
  gloam: It's quite cheerful, isn't it?
  @wait 1100
  @pose tobit panic
  @wait 700
  > He put up his hand.
  @song -
  @wait 900
  @face street l
  @pose street weep
  @pose cabbage weep
  @noise weep
  @wait 3600
  @emote fizz alarm
  fizz: What's HAPPENED? Who's HURT?
  @wait 900
  > They did it with their whole faces. One lady had to hold on to the cabbage.
  @wait 3400
  @pose tobit -
  @noise off
  @pose street -
  @pose cabbage -
  @wait 2600
  > He had put his hand down. And they had stopped, all of them together, as if somebody had shut a door on it.
  @song region3
  @wait 700
  @pose cabbage chatter
  > "And I say that it's got a slug in it," said the lady with the cabbage.
  @wait 1100
  @scatter street 70
  @wait 1500
  @pan home 1700
  murmur: That was one minute. It was exactly one minute.
  gloam: Is that what it is? Being sad?
  @wait 1300
  grudge: No, my lord.
  gloam: It looked as if it hurt.
  @wait 900
  grudge: I dare say that it did. But I have never known it to keep time.
  @gone street
  @gone cabbage
  @unhide mourners`;

/** Flaps, who said that if the king did it he was going, and then had to go. */
export const FLAPS = {
  found: `
    > An umbrella stand. There are six black umbrellas in it, and there is a seventh one, which has been hung up on the hook at the end. It has got feet.
    @wait 900
    gloam: Umbrellas don't have feet.
    > The umbrella went on being an umbrella. You could see that it was doing it as hard as it could.
    @wait 1100
    @emote grudge alarm
    grudge: ...Flaps?
    @wait 800
    > "No," said the umbrella.
    fizz: It IS! It's FLAPS! FLAPS! It's US!
    @wait 700
    > "I am an umbrella," it said. "I am minding my own business. It isn't even raining."
    @wait 1200
    gloop: Evening, Flaps.
    @wait 1500
    > There was a very long sigh. The umbrella folded itself down, and turned the right way up.
    @sfx tink
    @clear umbrellas
    @at flaps 70 34 l
    @wait 700
    flaps: I was going to go. I'd got one wing out of the window.
    gloam: You were on the mast. At Tarry. I saw something fly off.
    flaps: I've been behind you ever since you let the ghosts out! I thought, "He'll look up." I sat on the chimneys. I sat on the MAST. Nobody ever looks UP!
    @wait 1200
    flaps: And then you laughed. I hadn't heard that for a hundred years. So I thought, "Well, he's all right, then. He won't want to hear it from me."
    gloam: Hear what?
    @wait 1500
    @emote grudge sweat
    grudge: Flaps was against it, my lord. On the day. He was the only one of us who said so.
    @wait 900
    flaps: I said, "DON'T!" I said, "Don't you do it, you'll never get it back in the right way up!" I said it eleven times! I said, "If you do this, then I'm GOING!"
    @wait 1700
    flaps: And you did it.
    @wait 1500
    flaps: So I had to GO. I'd SAID.
    @wait 2200
    flaps: I only said it so that you'd STOP.
    @wait 2400
    gloam: I don't remember.
    flaps: No. Well. That was one of the things that I was against.
    @wait 1900
    gloam: Were you right?
    @wait 1700
    flaps: ...What?
    gloam: You told me not to. And I did it, and nobody answered the door, and they put people into the walls. I think that you were right. I think that you were the only one who was.
    @wait 2800
    > Nobody had ever seen Flaps without anything to say. He opened his mouth, and he shut it again. Then he put both of his wings over his face.
    @wait 1700
    flaps: I've been waiting for somebody to say that for a HUNDRED YEARS.
    @wait 1500
    flaps: It's HORRIBLE. I'd so much rather have been WRONG.
    @wait 2200
    gloam: Why did you come here? Out of everywhere?
    @wait 1100
    flaps: There's something here that I was supposed to look after. It's been put in a box. I can't get it out. I haven't got THUMBS.
    gloam: What is it?
    flaps: It's POST. It was delivered. It isn't my fault what people do with it after that.
    @wait 900
    > He would not say any more about it. He said that it was private, and that he was a professional.
    @wait 900
    - "Will you come with us?"
      gloam: Will you come with us? You could say it as often as you liked.
      @wait 1100
      flaps: Say what?
      gloam: "Don't."
      @wait 1500
      flaps: ...You'd LISTEN?
      gloam: I'd stop. And then I'd listen.
    - "I could do with somebody who's against things."
      gloam: I could do with somebody who's against things. They're all very kind to me. I never know when I'm being an idiot.
      @wait 1300
      flaps: Your crown's on crooked. It's been on crooked since the snow.
      @wait 900
      grudge: I did not like to mention it.
      flaps: You SEE?
    @wait 1300
    > He flew up to the king's left shoulder, where he always used to sit. Then he looked at it. He went round, and sat down on the other one.`,
  after: '> Six black umbrellas. There is a card on the seventh hook, in very neat writing. "OUT. BACK WHEN I HAVE BEEN PROVED RIGHT." The last part has been crossed off.',
  late: `
    > Something hit the king on the back of the head. It was not very heavy. It had fur on it.
    @at flaps 60 20 l
    @emote gloam alarm
    @emote grudge alarm
    grudge: ...Flaps?
    @wait 700
    flaps: You walked right PAST me! I was in the umbrella stand! I was hanging there with my FEET showing! I've been behind you since you let the ghosts out, and not one of you has ever looked UP!
    fizz: FLAPS!
    gloop: Evening, Flaps.
    @wait 900
    gloam: Why didn't you say something?
    @wait 1200
    flaps: I DID say something! I said, "Don't you do it, you'll never get it back in the right way up!" I said it eleven times! I said, "If you do this, then I'm GOING!"
    @wait 1700
    flaps: And you did it. So I had to GO. I'd SAID.
    @wait 2200
    flaps: I only said it so that you'd STOP.
    @wait 2400
    gloam: I think that you were right.
    @wait 1700
    flaps: ...What?
    gloam: You told me not to, and I did it, and nobody answered the door. You were right. You were the only one of us who was.
    @wait 2800
    > Nobody had ever seen Flaps without anything to say. He put both of his wings over his face.
    @wait 1500
    flaps: I've been waiting for somebody to say that for a HUNDRED YEARS. It's HORRIBLE. I'd so much rather have been WRONG.
    @wait 2000
    gloam: Will you come with us? I never know when I'm being an idiot. They're all very kind to me.
    @wait 1100
    flaps: Your crown's on crooked. It's been on crooked since the snow.
    @wait 1100
    > He flew up to the king's left shoulder, where he always used to sit. Then he looked at it. He went round, and sat down on the other one.`,
} as const;

/** Everything in Vigil that you can stop and look at. */
export const TOWN = {
  // The Lady's Mile.
  lady1: '> A stone lady, with a sword. "THE LADY. NOBLE. BRAVE. CRUELLY SLAIN." There is nothing under her hood but stone.',
  lady2: '> The same lady. A bird has started to build on the sword. Somebody has put up a notice, to tell it that it must not.',
  wreaths: '> Wreaths, tied up in dozens. They are made of tin. It saves having to be sad again next week.',
  notice: '> "YOU ARE NOW ENTERING VIGIL. PLEASE LOOK AS IF YOU KNEW HER."',
  ribbons: '> A bin, for used ribbons. The children have been tying them together. You could get most of the way round the town with it.',
  // The square.
  clock: `> The town clock. The hands have been tied together with black ribbon. It says ten past nine.
    @wait 900
    murmur: It's still trying. If you put your ear on it, it goes "t".`,
  hanky: '> A stall. "HANDKERCHIEFS, BLACK. HANDKERCHIEFS, BLACK, LARGE. PRE-DAMPENED, 2 GOLD EXTRA."',
  washing: '> A washing line, with nothing on it but black. Right down at the end somebody has pegged up one yellow sock, on the inside, where you would have to know about it.',
  toyshop: '> A toyshop. In the window there is a black hoop, and a black ball, and a bear with an armband.',
  chapel: '> The list on the chapel door has got four hundred names on it. "TO BE MOURNED WHEN THERE IS TIME."',
  schooldoor: '> You can hear them all saying it together. "She was NO-ble. She was BRAVE. She was CRU-elly SLAIN. Twice one is two."',
  dryfount: '> The fountain has been turned off. There is a card on it. "WEEPING IS DONE BY HAND."',
  bench: '> A bench. "IN LOVING MEMORY OF," it says, and then somebody has come along with a chisel, and stopped them.',
  cabbage: '> They are having an argument about a cabbage. They keep on stopping to look at the man with the watch, in case it is nearly time.',
  oldmen: '> Two old men, with one newspaper between them. "NO CHANGE," it says. They are on the crossword. "Six letters," says one of them. "Feeling." He has put "PERMIT".',
  sisters: `> They were laughing at something. One of them has seen you, and has stopped, and has nudged the other one.
    @wait 900
    > They wait until you have gone past. You can hear them start again.`,
  // The Dead Letter Office.
  letters: '> "TO MUM. I got the job. I wore your blue scarf. They said that I would have to take it off."',
  petes: '> "TO OUR PETE. It is your turn to do the bins." There is one for every week. They go back for nineteen years.',
  slot: '> There is a mat under the letter slot, and somebody has put a cushion on the mat.',
  // Marram's yard.
  row: '> Eleven ladies, waiting for their faces. Somebody has hung his cap on one of them, and his dinner on the next.',
  feet: '> A shelf, with nothing on it but feet. He has got very good at feet.',
  slate: '> A piece of slate, leaning behind the door, where it will keep dry. He has been practising. "GARRETT MARRAM. GARRETT MARRAM." It is much the best work in the room.',
  // Pym's.
  chair: '> His chair. It has been pulled out from the table, as if he had only gone to see about something.',
  onions: '> Onions. There is a very big bag of them. There is one on the table that has been taken out, and put down, and not cut.',
  // The Lady's Rest.
  tomb: `> "THE LADY'S REST." It is as big as a church. There is a step in front of the door, and it has been worn down in the middle, in the shape of somebody sitting.
    @wait 900
    gloam: There isn't a name on it.
    @emote grudge dots`,
  plate: '> There is a plate on the bottom step, with nothing on it. It has a picture of a rabbit on it. It is a child\'s plate.',
  flowers: '> "FROM ALL AT THE PALACE." "FROM ALL AT THE PALACE." It is all one handwriting.',
  // The Weeping Walk.
  willow: '> They have trained the trees to droop. You can see the wires.',
  exam: '> "TEARS OFFICE. HAVE YOUR HANDKERCHIEF READY FOR INSPECTION." The shutter is down. Behind it, you can hear somebody laughing, and then remembering.',
  view: `> From here you can see the palace, and all of its flags are halfway down.
    @wait 800
    fizz: Is it STUCK?
    grudge: It has been like that for a hundred years, Fizz. I should think that by now it is.`,
} as const;
export type Town = keyof typeof TOWN;
