/**
 * Tarry, the town that is about to leave.
 *
 * Twenty-two years ago Captain Escrow went to look for somewhere without a Due in it, and found sixty days of sea. When he
 * came home the whole town was on the quay, singing, and a little girl shouted, "What's it like?" He said, "Oranges." He
 * meant to tell them in the morning.
 *
 * Since then nobody has mended a roof or had a birthday. They have paid for their berths every year, first with money and
 * then with whatever made them happy, and so has the music box that made the whole town laugh.
 *
 * Everybody here knows one small piece of it. It will turn out that most of them know what it means.
 */
import type { Villager } from './row';

export const TARRY: Record<'queue' | 'snell' | 'dot' | 'mab' | 'ned' | 'halloway' | 'posy', Villager> = {
  queue: {
    key: 'engineer', name: 'The end of the queue', pitch: 220, rest: '> He picks up all of his cases, and moves along about a foot, and puts them down again. He looks pleased.',
    says: () => [`
        them: Are you for the ship? This is the end of it. I'm the end.
        gloam: Where's the front?
        them: Oh, nobody knows that. But it moves up, now and then. We all pick everything up, and go along a bit, and put it down again. You do feel that you're getting somewhere.
        gloam: Have you been here long?
        @wait 700
        them: Me? No, I've only just got here. It was my dad, before me. He did eighteen years.
        @wait 1000
        them (sad): He did get round the corner. You can see the sea from there.`, `
        gloam: What's in all the cases?
        them: Everything. You don't want to be the one who left something behind.
        them: We'd got a nice little place, up at Nettle Cross. We let the roof go. Well, you don't mend a roof, do you, when you're off in the morning.
        grudge: And where is it that you are going, sir?
        them (laugh): The Far Side! There isn't any Due there. And there's oranges.
        fizz: What's an ORANGE?
        @wait 900
        them (worry): ...I think that it's round.`],
  },

  snell: {
    key: 'snell', name: 'Mr. Snell', pitch: 180, rest: '> He is going along the front with his pole. "Big night tonight!" he says to each of them. "Big night tonight!"',
    says: (q) => [`
        them: Mind the bucket. There! Don't they look lovely? Forty of them, all along the front.
        @wait 500
        fizz (hurt): There's PEOPLE in those! There's IMPS in those!
        them (worry): I know that there are, son. They come down from the works in a box. They're soldered in. I've not got anything that'd open one.
        @wait 800
        them (worry): They'll go for about a year, if you look after them. You've got to keep their spirits up, that's all the trick there is. They go dim on you when they're sad.
        gloam: How do you do that?
        @wait 700
        them: I tell them that it's somebody's birthday.
        @set lamps`, `
        gloam: Whose birthday is it?
        them: It's nobody's. It never is. Nobody's had one in this town for years. But you go along with your pole, and you say, "Big night tonight! It's somebody's birthday!" And up they go, the whole row. You could read a newspaper out here.
        fizz: And they BELIEVE you?
        them (sad): Every night. I think that they just like being asked.
        @wait 1100
        gloam: And what do you tell them when it's been a year?
        @wait 1700
        them (sad): I change the lamp.`, ...(q.now('orange') || q.now('oranges') ? [`
        them: I was up this very ladder, the night that he came home. The Captain. I'd got them burning like noon. There were four hundred people on that quay, all singing.
        them: And he stopped, right under here. And he'd got a look on him like a man who's come downstairs in the dark, and thought that there was one more step.
        @wait 900
        gloam: What did you think that it was?
        @wait 900
        them (worry): Then the little one shouted out, and he said, "Oranges," and everybody went mad. So I must have got it wrong. It was a bad light.
        @wait 1100
        grudge: You said that it was burning like noon, sir.
        @wait 1500
        them (sad): ...Yes. I did say that, didn't I?`] : [])],
  },

  dot: {
    key: 'dot', name: 'Dot', pitch: 650, rest: '> She is practising with a spoon. "For ME?" she says to it. "For ME?"',
    says: (q) => [`
        them: I'm six! I haven't had any of them, though.
        gloam: Any of what?
        them: My BIRTHDAYS. They're all going to be when we get there. Mum's got them written down. I'm going to have six cakes, in a row, and then I'm going to be sick.
        gloam: That sounds like a very good plan.
        them: I've been practising being surprised. Watch.
        @wait 500
        them (panic): For ME?
        @wait 600
        fizz: That was REALLY good!
        them: I know. I do it in a spoon. The mirror's packed.`, `
        them: Do you want to know a secret? There's a post on the end of the pier that SAYS things.
        gloam: What does it say?
        them: I said, "Is it going to rain?" And it said, "I expect so." And I said, "Are you a real post?" And it didn't say anything for ages and ages, and then it said, "Nearly."
        @emote grudge alarm
        @wait 700
        them: Mum says that it's the wind. The wind doesn't say "nearly".
        @set post`, ...(q.now('with-gloop') ? [`
        them (worry): You've got my POST!
        gloop: Hello, Dot.
        them: You've got a FACE!
        gloop: It was on the side with the water.
        @wait 900
        them (worry): But who's going to wait for the lady?
        @wait 900
        gloop: I don't know. I've been worrying about that.
        @wait 700
        them: I could do it. I'm REALLY good at waiting. I've done six whole years.
        @wait 1300
        gloop: You'd have to look at everybody.
        them: I'll look at EVERYBODY.
        @wait 700
        gloop: And if you get cold, you're to go in.
        @wait 900
        them: Did you?
        @wait 1500
        gloop: ...No. That's how I know.
        @keep watch`] : [])],
  },

  mab: {
    key: 'mab', name: 'Mab Carraway', pitch: 370, rest: '> She has turned the bucket round a little, so that the other side of it can have some sun.',
    says: () => [`
        them (panic): Don't touch it! ...I'm sorry. It's only that there's just the one.
        gloam: What is it?
        them: It's an orange. I know that it's not very big. I grew the tree from a pip. It's taken me twenty-two years to get one.
        fizz: Can you EAT it?
        them (worry): Oh, not HERE! It's for when we get there. I'm going to carry it down the plank, and I'm going to give it back to him.
        @set orange`, `
        gloam: Where did you get the pip from?
        them: From the Captain! I was eight. The whole town was on the quay, and nobody liked to say anything, because he looked so tired. So I got up on a barrel, and I shouted, "What's it LIKE?"
        fizz: That's what I'D have done!
        them: And he looked right at me. And he said, "Oranges." Only that. And in the morning there was one on our step.
        @wait 900
        them: He must have brought it all that way in his pocket.
        > She straightened one of the leaves. It did not need it.`, `
        gloam: Does it like it here? The tree?
        them: It oughtn't to. Everybody knows that they won't grow here. It's the wrong sort of air.
        @wait 900
        them (worry): I've never liked to point out that it has.
        @wait 1000
        gloam: Did it come in anything? The orange?
        @wait 1300
        them (worry): ...I don't remember. It was a long time ago. I expect that it's packed.`],
  },

  ned: {
    key: 'ned', name: 'Ned Halyard', pitch: 145, rest: '> He has found a place in the net that is perfectly all right. He is undoing it, so that he can mend it.',
    says: (q) => [`
        > He is mending a net. You look at it for some time. There is not a hole in it anywhere.
        them: If you want the ship, she's full. She's always full. Any day now.
        gloam: Have you got a berth?
        them: Me? No.
        @wait 700
        them: I've been.
        @wait 600
        fizz: To the FAR SIDE? What's it LIKE? Are they REALLY as big as your HEAD?
        @wait 1700
        them (worry): You'd have to ask the Captain about that.`, `
        them: Sixty days out, and sixty back. I was the youngest. I did the lookout. You go right up to the top of the mast, and you shout if there's anything there.
        gloam: And what did you shout?
        @wait 1900
        them (sad): I've not got a very loud voice.
        @set ned`, ...(q.now('orange') ? [`
        gloam: There's a lady up there who's grown an orange.
        @wait 900
        them (sad): I know she has. I walk past it every day.
        @wait 1100
        them: It was a funny thing. The night that we got in, he came down the quay after me. It was two in the morning. He wanted to know if Cawl Market was open of a Thursday.
        gloam: What did he want to buy?
        @wait 1700
        them (sad): He didn't say. I lent him a penny.
        @keep penny`] : [])],
  },

  halloway: {
    key: 'halloway', name: 'Mrs. Halloway', pitch: 280, rest: '> She is putting out the plates. She does it like somebody dealing cards.',
    says: () => [`
        them (laugh): Come in, come in! You've picked the right night for it. It's the last one!
        gloam: The last what?
        them: The last NIGHT! We're off in the morning, or as good as. So there's a big supper, and a speech, and everybody has a cry, and then we all go home and sleep in our coats.
        gloam: Did you have one yesterday as well?
        them: Oh, yes. We have it every night. You'd never forgive yourself if you missed it.
        @wait 1100
        them (worry): It does get hard to know what to put in the speech.`, `
        gloam: It's very quiet, for a party.
        them (sad): Oh, we used to SING. Some great big fellow left us a music box, in my gran's gran's time. He walked in here at midnight, all over moss, and he stood it on that shelf. He said that it would want to be with people.
        @emote grudge dots
        them: It only did half of a tune. Up it went, ever so pretty, and then it stopped, bang, in the middle of a line. So of course we all made up the rest. The whole room would come in at once, and every one of us different. I've seen grown men lying on that floor.
        gloam: Were they hurt?
        them (laugh): They were LAUGHING, my love!
        @wait 1100
        gloam: Oh. Yes. I've heard of that.
        @keep halftune`, `
        gloam: Where is it now?
        them: It's my berth. When the money ran out, he said that you could put down whatever you liked, so long as you were fond of it. That was the rule. It had to be a thing that you would miss.
        them: And it didn't seem like much. You weren't going to need it here, were you? You were going to be THERE.
        @wait 900
        murmur: Doesn't anybody sing at all?
        @wait 700
        them (sad): Somebody will start one, now and then. And then they get to the place where the gap was.`],
  },

  posy: {
    key: 'posy', name: 'Posy Quill', pitch: 420, rest: '> She has got her lips ready, as if she were going to whistle something. Then she sees you, and puts them away.',
    says: () => [`
        them: Good evening! Single, or return?
        @wait 600
        them (laugh): I'm only joking. There aren't any returns. Nobody would want one!
        gloam: What does it cost?
        them: Three hundred gold. The Crown has half, for the Due. The rest goes on the paint. She's got to be gold all over, or she won't stay up. And if you haven't got the money, you can put down something that makes you happy.
        @wait 800
        gloam: I haven't got anything like that.
        them: Everybody says that. Then they go home and have a look.
        fizz: He's got ME!
        them (worry): Oh, we can't take a person. We did have a man who tried.`, `
        > She turns back the book for you. "FIDDLE, ONE. WEDDING SHOES, ONE PAIR. SKIPPING ROPE. RECIPE FOR PLUM CAKE. SWING. DOG (RETURNED. HE HOWLED)."
        gloam: What does the Captain do with them all?
        them: That's the funny thing. He's supposed to sell them. But he has everything put down in the hold, just the way that it comes, and then he won't go in there. He says that he's lost the key.
        @wait 700
        them (worry): It's on his belt.
        @wait 900
        them: If you ask me, that's why she hangs so low. You'd think that she would go up. She's got twenty-two years in her, of everything that anybody ever loved. She can hardly get off the ground.
        @set hold`, `
        gloam: What did you put down?
        them: I used to whistle.
        gloam: How do you put that in a ship?
        them: You don't. He said that it would do nicely, and I needn't bring anything. I'd only got to stop.
        @wait 1100
        them: I was all right at it. I did it on the stairs, mostly. I did it without noticing.
        @wait 1300
        them (sad): I notice it now.
        @keep whistle`],
  },
};

/** The first sight of the town. */
export const ARRIVE_TARRY = `
  @wait 300
  gloam: They've all got their coats on.
  grudge: I believe that they are leaving, my lord.
  @wait 800
  > All the way along the front they were sitting on their suitcases, in rows, with their faces turned up. There was washing on some of the suitcases. One of them had a small garden.
  @wait 800
  > "Is it today?" said somebody's little boy.
  > "Any day now, lovey," said the whole street, all together. Nobody had looked round.
  @wait 1100
  murmur: How long have they been doing that?
  @wait 700
  gloam: I don't know. It looked like that when they did it.`;

/** Gloop, who was told to wait, and has been a post for a hundred years. */
export const GLOOP = {
  found: `
    > It is the last post on the pier. It is green, and it is fatter than the others, and there are three boats tied to it. Somebody has painted the top of it white.
    @wait 900
    grudge: ...Oh.
    @wait 900
    gloam: What is it?
    @wait 900
    > A small voice came from round the other side, where the sea was. It did not sound at all surprised.
    gloop: Evening.
    @emote fizz alarm
    fizz: GLOOP! It's GLOOP! He's a POST!
    gloop: Hello, Fizz. Mind the ropes.
    @wait 900
    > He came round to the front of himself, very slowly, like something that has got a good way into the habit of not moving. There was a limpet on him, and a good deal of weed.
    @sfx tink
    @clear post
    @at gloop 72 52 l
    @wait 1100
    gloop: Hello, my lord. You look better than you did.
    gloam: Do I? How did I look?
    @wait 800
    gloop: From behind, mostly.
    @wait 1100
    gloam: What are you doing out here?
    gloop: You told me to. You said, "Wait here, and tell me when she comes back."
    @emote grudge alarm
    @wait 1500
    gloam: When who comes back?
    @wait 2200
    > He looked at Grudge for a long time. Then he looked at the sea.
    gloop: ...I'd know her if I saw her.
    @wait 1100
    gloam: And did she?
    gloop: Nobody yet, my lord.
    @wait 1400
    murmur: But that was a hundred years ago.
    gloop: It doesn't go slowly. You don't think of it as a hundred. You just do the one that you're in.
    @wait 900
    gloop: They built all this round me. I used to be on a beach. One day a man came along with a boat, and he'd got nothing to tie it to. So I said that he could.
    fizz: And you just STAYED there?
    gloop: He'd done a knot.
    @wait 1500
    gloam: I'm sorry. I don't know who I meant. I don't think that you have to wait any more.
    @wait 900
    gloop: I haven't got an answer for you, though. I'd be coming home with nothing.
    @wait 1100
    - "You could wait with us."
      gloam: You could wait with us. It would be just the same, only we'd be there.
      @wait 1500
      gloop: Would I still be doing it?
      gloam: Yes. You'd just be doing it along the road.
      @wait 1100
      gloop: ...I'd like that. I've often thought that it wanted some people in it.
    - "I'd rather have you than an answer."
      gloam: I'd rather have you than an answer.
      @wait 2200
      > He did not say anything. He went a slightly different green.
      gloop: I'll come, then. But I had better keep a bit of an eye out.
    @wait 1100
    > It took some time to get him off. He had been there for so long that he came up with a noise like a boot, and there was a dry patch underneath him, exactly round. It was the only dry place in the whole of the harbour.
    @hop gloop 1
    @wait 700
    > Behind them three boats drifted quietly out to sea.
    @wait 700
    gloop: They'll be all right. They only wanted something to hold on to.`,
  after: '> There is a round place at the end of the pier, where a post was. Somebody has chalked a line all round it, so that nobody will put anything there.',
  late: `
    > There was a wet sort of noise behind them. It went flop, and then it rested for a bit, and then it went flop.
    @at gloop 430 50 l
    @walk gloop 84 50 60
    @emote grudge alarm
    grudge: ...Gloop?
    @wait 900
    > It was a large green slime, with a limpet on it. Somebody had painted the top of its head white. It had a rope round its middle, and on the other end of the rope there was a rowing boat.
    gloop: Evening. I'd have been here sooner. I didn't like to undo it. It isn't my boat.
    @wait 900
    fizz: GLOOP! Were you THERE? Were you on the PIER?
    gloop: I was the last post on the end. You came along the front, and you had a look at the water, and you went off again. I did say "Evening".
    @wait 1100
    gloam: Why were you being a post?
    gloop: You told me to, my lord. You said, "Wait here, and tell me when she comes back."
    @wait 1700
    gloam: When who comes back?
    @wait 2200
    @emote grudge sweat
    > He looked at Grudge for a long time.
    gloop: ...Nobody yet, my lord.
    @wait 1100
    gloop: I've left word. There's a little girl who's going to keep a look out. Only, I saw you going off up the road, and I thought, I could wait for her, or I could go with him.
    @wait 900
    gloop: And I'd already done the one of them for a hundred years.
    @wait 1500
    gloam: I don't know who I meant. I'm sorry. You could wait with us, if you like. It'd be just the same, only we would be there.
    @wait 1300
    gloop: I'd like that. I've often thought that it wanted some people in it.
    @hop gloop 1`,
} as const;

/** Everything in Tarry that you can stop and look at. */
export const SHORE = {
  // The cliff road.
  garden: '> There is a suitcase with the lid open. Somebody has filled it with earth, and grown a row of beans in it.',
  poster: '> "THE FAR SIDE! No Due! No Winter! ORANGES!" It has been painted by hand. Whoever did it has never seen an orange. It has got legs.',
  shelter: '> Somebody has built a small roof over their place in the queue. It has a letter box. There are three letters in it.',
  view: `> You can see the whole town from here. It is all made of planks, and it has been put up on legs, out over the water. Nothing in it has been painted for years.
    @wait 700
    gloam: It looks as if somebody's just stopped here for a minute.
    grudge: Yes, my lord. I think that they had meant to.`,
  wait1: '> There is a number pinned to her coat. It is four hundred and six. She says that it was four hundred and nine when she started.',
  wait2: '> "You have not missed it," he says, very kindly. "Nobody has missed it yet."',
  wait3: '> He has been sent to keep somebody\'s place for them. He has forgotten whose.',
  wait4: '> "After you," he says. "No, no. After you," says the woman next to him. They have been at it since the spring.',
  // The front.
  wait5: '> "Is it today?" says the one on the left. "Any day now," says the one on the right. They change over at teatime.',
  wait6: '> He does not look down. "Don\'t stand there," he says. "That is where the gangplank goes."',
  wait7: '> His coat is done up to the top. It is a boy\'s coat. It must have fitted him very well, when he first sat down.',
  wait8: '> They met on this suitcase. It is his. She was only going to sit down for a minute.',
  wait9: '> "We were going to have a dog," says the man, to nobody in particular. "But you can\'t take a dog."',
  wait10: '> "It is not the waiting," she says. "I am good at waiting. It is that I had just got the kettle on."',
  wait11: '> There is a ticket in his hat. It has been there for so long that he has got a square on his forehead, where the sun has not been.',
  steps: '> The step where the Captain stopped. The town has put a little rail round it, and a plate. "ORANGES," it says. That is all that it says.',
  boat: '> She is called "WON\'T BE LONG". There is a bird living in the rudder.',
  sheet: '> Through the window you can see a front room, with sheets over all the chairs. The family are having their tea on the floor, so as not to have to unpack a table.',
  shutters: '> "GONE AWAY," says the card on the door. You can hear somebody inside, coughing, and trying to do it as if they had.',
  nails: '> A shelf, outside a shop. Every nail in it has been knocked only halfway in. It saves time, for when they come to take it down.',
  clock: '> The town clock has got its hat on. It has been wrapped up ready to go for so long that it has had to be told the time by a boy with a watch.',
  lampimp: `> There is somebody very small inside the glass, burning as hard as he can. He sees you looking, and waves.
    @wait 700
    > You cannot hear what he is saying. You think that it is "Is it a good one?"`,
  barrel: '> A barrel, with a ring of chalk round it. Children take turns to stand on it and shout "What\'s it LIKE?" Nobody has to be anybody who answers.',
  // The Night Before.
  table: '> The table is laid for forty. In front of every place there is a card with a name on it, and under the name it says "GOODBYE".',
  shelfgap: '> There is a shelf over the bar with nothing on it. It has been dusted all round a small square. You find that you have stopped, as if somebody had been in the middle of telling you something.',
  oldsign: '> The old sign is behind the door. You can just read it. "THE SETTLE. Beds. Pies. Stay as long as you like."',
  speech: '> The speech. It is on nine sheets of paper. At the top of the last one, somebody has written "PAUSE HERE FOR SINGING", and crossed it out.',
  // The Passage Office.
  model: '> A model of the ship, in a bottle. If you look at it for long enough, you can see that it is the bottle that is well made.',
  chart: `> A chart of the whole sea. It is very fine work. There is a line on it, going out, and out, and it stops. Next to where it stops somebody has drawn a small tree.
    @wait 900
    grudge: That is a different ink, my lord.`,
  coats: '> A row of hooks. "LEAVE YOUR WINTER THINGS HERE. YOU WILL NOT BE NEEDING THEM." Every hook is empty. They have all come back for them.',
  // Mab's house.
  tree: '> A small tree, in a bucket, on a chair. It is the only thing in the room that has not been packed. There is one orange on it. It is about the size of an egg.',
  boxes: '> "KITCHEN." "BEDROOM." "MAB, SCHOOL." "MAB, DANCING." That last one has been opened, and there is nothing in it.',
  bedroll: '> She sleeps on a bedroll. The bed has been taken to bits, and tied up with string. There is dust on the knots.',
  // The pier, and the ways out.
  pierview: '> From here there is nothing but sea. It is quite hard to look at. Your eye keeps going along it, looking for somewhere to put itself down.',
  rope: '> A great many ropes go up from here, and they are all tight. If you put a hand on one of them you can feel her pulling. She is not pulling up. She is only leaning.',
  dolls: '> There is a heap of toys behind the wall. It has been covered with a cloth, and there is a note. "NOT FOR THE SHIP. Please do not tell him. He was crying."',
  net: '> The net goes on and on. It has got to be a hundred yards long. You could catch almost anything in it, if you ever put it in the water.',
} as const;
export type Shore = keyof typeof SHORE;
