/**
 * The story. A king who had his heart taken out when it hurt too much, the servant who hid the pieces and never told
 * him where, and what was done to his people for a hundred years while nobody answered the door.
 * Written in the little stage language explained in parse.ts.
 */
import { AUDIT_SCENES } from './audit';
import { COAST_SCENES } from './coast';
import { CROWN_SCENES } from './crown';
import { ENDING, HOME_SCENES } from './homeward';
import { parse, type Step } from './parse';

export type Speaker = 'gloam' | 'grudge' | 'fizz' | 'murmur' | 'gloop' | 'flaps' | 'reginald' | 'moss' | 'bram' | 'huff' | 'umbrage' | 'pique' | 'dudgeon' | 'appraiser' | 'hider' | 'constance' | 'escrow' | 'spill' | 'glim' | 'seam' | 'seamling' | 'snell' | 'dot' | 'mab' | 'ned' | 'halloway' | 'posy' | 'qualm' | 'aldous' | 'slippers' | 'nephew' | 'mum' | 'wren' | 'wrenold' | 'tobit' | 'lavender' | 'gil' | 'otty' | 'perpetua' | 'hob' | 'nan' | 'ivy' | 'pip' | 'tess' | 'wilf' | 'bea' | 'dorcas' | 'amos' | 'left1' | 'left2' | 'left3' | 'left4' | 'left5' | 'left6' | 'left7' | 'tiff' | 'bellman' | 'marian' | 'lad' | 'twelve' | 'twentyone' | 'clerk' | 'pellow' | 'dog' | 'dogback' | 'keeper' | 'barehead' | 'sentry' | 'none';
export type Keepsake = 'chest' | 'letter' | 'cup' | 'lantern' | 'bell' | 'mirror' | 'ticket' | 'musicbox' | 'scarf' | 'card' | 'sketch' | 'tag';
/** Places that exist only for the story. The number is the region they borrow their landscape from. */
export type SetName = 'hall' | 'door' | 'gate' | 'doorstep' | 'camp' | 'arrive' | 'boss' | 'ruin' | 'throne' | 'homegate' | 'graveside' | 'hearth' | 'ballroom' | 'house' | 'square';
export interface StoryScene { set: SetName; region: number; song?: string; steps: Step[] }

const STONE = { name: 'A golem', key: 'golem', rest: 'idle', talk: 'blink', pitch: 104 };
/** name on the plate, texture, and the poses used while listening and speaking. */
export const CAST: Record<Speaker, { name: string; key: string; rest: string; talk: string; pitch: number; tint?: number; /** How big, next to anybody else. */ size?: [number, number] }> = {
  gloam: { name: 'Lord Gloam', key: 'lord', rest: 'idle', talk: 'talk', pitch: 160 },
  grudge: { name: 'Grudge', key: 'golem', rest: 'idle', talk: 'blink', pitch: 105 },
  fizz: { name: 'Fizz', key: 'imp', rest: 'idle', talk: 'happy', pitch: 700 },
  murmur: { name: 'Murmur', key: 'ghost', rest: 'idle', talk: 'happy', pitch: 470 },
  gloop: { name: 'Gloop', key: 'slime', rest: 'idle', talk: 'happy', pitch: 230 },
  flaps: { name: 'Flaps', key: 'bat', rest: 'idle', talk: 'happy', pitch: 620 },
  reginald: { name: 'Sir Reginald', key: 'reginald', rest: 'idle', talk: 'talk', pitch: 130 },
  moss: { name: 'Moss Tuppence', key: 'peddler', rest: 'idle', talk: 'talk', pitch: 200 },
  bram: { name: 'Bram', key: 'bram', rest: 'idle', talk: 'talk', pitch: 190 },
  // Four who were built into things. Stone takes the colour of wherever it has been kept.
  huff: { name: 'A golem', key: 'golem', rest: 'idle', talk: 'blink', pitch: 125, tint: 0xd8c4b0 },
  umbrage: { name: 'A piece of wall', key: 'golem', rest: 'idle', talk: 'blink', pitch: 88, tint: 0xe8e0c8 },
  pique: { name: 'A golem', key: 'golem', rest: 'idle', talk: 'blink', pitch: 118, tint: 0xb0c0b8 },
  dudgeon: { name: 'Another golem', key: 'golem', rest: 'idle', talk: 'blink', pitch: 96, tint: 0xb8a8b0 },
  appraiser: { name: 'The Appraiser', key: 'archmage', rest: 'idle', talk: 'talk', pitch: 170 },
  // Two who were kept in drawers.
  hider: { name: 'Number eighty-eight', key: 'ghost', rest: 'idle', talk: 'happy', pitch: 640, tint: 0xfff0c8 },
  constance: { name: 'A lady in her good gloves', key: 'ghost', rest: 'idle', talk: 'blink', pitch: 330, tint: 0xffd8e8 },
  // The strongholds, and who was in them, and who came to see.
  tiff: { name: 'A very small golem', key: 'golem', rest: 'idle', talk: 'blink', pitch: 210, tint: 0xe8d8c0, size: [0.66, 0.66] },
  bellman: { name: 'The man with the bell', key: 'bellman', rest: 'idle', talk: 'talk', pitch: 175 },
  marian: { name: 'Marian', key: 'folk1', rest: 'idle', talk: 'talk', pitch: 320 },
  lad: { name: 'Her boy', key: 'folk4', rest: 'idle', talk: 'talk', pitch: 600, size: [0.7, 0.7] },
  twelve: { name: 'Two hundred and twelve', key: 'ghost', rest: 'idle', talk: 'happy', pitch: 360, tint: 0xffd8e8 },
  twentyone: { name: 'Two hundred and twenty-one', key: 'ghost', rest: 'idle', talk: 'happy', pitch: 190, tint: 0xd0e8ff },
  clerk: { name: 'The man who does the weighing', key: 'taxman', rest: 'idle', talk: 'talk', pitch: 185 },
  pellow: { name: 'Mr. Pellow', key: 'folk5', rest: 'idle', talk: 'talk', pitch: 165 },
  dog: { name: 'A dog', key: 'dog', rest: 'idle', talk: 'idle', pitch: 300 },
  dogback: { name: 'A dog', key: 'dogstick', rest: 'idle', talk: 'idle', pitch: 300 },
  keeper: { name: 'The keeper', key: 'black4', rest: 'idle', talk: 'talk', pitch: 170 },
  barehead: { name: 'Somebody without his hat', key: 'barehead', rest: 'idle', talk: 'talk', pitch: 120, size: [0.6, 0.6] },
  sentry: { name: 'A guard', key: 'sentry', rest: 'idle', talk: 'talk', pitch: 210, size: [0.6, 0.6] },
  escrow: { name: 'Captain Escrow', key: 'captain', rest: 'idle', talk: 'talk', pitch: 120 },
  // Tarry, all of whom knew.
  snell: { name: 'Mr. Snell', key: 'snell', rest: 'idle', talk: 'talk', pitch: 180 },
  dot: { name: 'Dot', key: 'dot', rest: 'idle', talk: 'talk', pitch: 650 },
  mab: { name: 'Mab Carraway', key: 'mab', rest: 'idle', talk: 'talk', pitch: 370 },
  ned: { name: 'Ned Halyard', key: 'ned', rest: 'idle', talk: 'talk', pitch: 145 },
  halloway: { name: 'Mrs. Halloway', key: 'halloway', rest: 'idle', talk: 'talk', pitch: 280 },
  posy: { name: 'Posy Quill', key: 'posy', rest: 'idle', talk: 'talk', pitch: 420 },
  // Two who were soldered into lamps, and two who were pushed into the cracks of a boat.
  spill: { name: 'A very small imp', key: 'imp', rest: 'idle', talk: 'happy', pitch: 760, tint: 0xb08a9c, size: [0.7, 0.7] },
  glim: { name: 'An imp', key: 'imp', rest: 'idle', talk: 'happy', pitch: 720, tint: 0xfff0b0 },
  seam: { name: 'A very flat slime', key: 'slime', rest: 'idle', talk: 'happy', pitch: 250, tint: 0xc8e0ff, size: [1.5, 0.5] },
  seamling: { name: 'A small flat slime', key: 'slime', rest: 'idle', talk: 'happy', pitch: 560, tint: 0xe0f8ff, size: [1, 0.4] },
  // Vigil, and the front of a queue that was once too polite to knock twice.
  qualm: { name: 'A golem', key: 'golem', rest: 'idle', talk: 'blink', pitch: 112, tint: 0xc8d0b8 },
  aldous: { name: 'King Aldous', key: 'aldous', rest: 'idle', talk: 'talk', pitch: 240 },
  nephew: { name: 'Aldous', key: 'nephew', rest: 'idle', talk: 'talk', pitch: 240 },
  mum: { name: 'Pip\'s mum', key: 'tess', rest: 'idle', talk: 'talk', pitch: 330 },
  slippers: { name: 'A man in his slippers', key: 'aldous', rest: 'idle', talk: 'talk', pitch: 240, size: [0.5, 0.5] },
  tobit: { name: 'Tobit Knell', key: 'tobit', rest: 'idle', talk: 'talk', pitch: 155 },
  lavender: { name: 'Lavender Pym', key: 'lavender', rest: 'idle', talk: 'talk', pitch: 310 },
  gil: { name: 'Gil Marram', key: 'gil', rest: 'idle', talk: 'talk', pitch: 165 },
  otty: { name: 'Otty', key: 'otty', rest: 'idle', talk: 'talk', pitch: 610 },
  perpetua: { name: 'Perpetua', key: 'perpetua', rest: 'idle', talk: 'talk', pitch: 200 },
  // Who stopped on for a bit.
  wren: { name: 'Wren', key: 'wren-young', rest: 'idle', talk: 'talk', pitch: 390 },
  wrenold: { name: 'Wren', key: 'wren-old', rest: 'idle', talk: 'talk', pitch: 350 },
  // Everybody who gets a letter back.
  hob: { name: 'Hob Tallow', key: 'hob', rest: 'idle', talk: 'talk', pitch: 170 },
  nan: { name: 'Nan Tibbet', key: 'nan', rest: 'idle', talk: 'talk', pitch: 340 },
  ivy: { name: 'Ivy Tibbet', key: 'ivy', rest: 'idle', talk: 'talk', pitch: 300 },
  pip: { name: 'Pip', key: 'pip', rest: 'idle', talk: 'talk', pitch: 600 },
  tess: { name: 'Somebody on the road', key: 'tess', rest: 'idle', talk: 'talk', pitch: 330 },
  wilf: { name: 'Wilf Stannard', key: 'wilf', rest: 'idle', talk: 'talk', pitch: 165 },
  bea: { name: 'Bea', key: 'bea', rest: 'idle', talk: 'talk', pitch: 610 },
  dorcas: { name: 'Dorcas Yarrow', key: 'dorcas', rest: 'idle', talk: 'talk', pitch: 290 },
  amos: { name: 'Amos Fell', key: 'amos', rest: 'idle', talk: 'talk', pitch: 150 },
  // The other seven, who do not say anything.
  left1: { ...STONE, tint: 0xc8c0b0 }, left2: { ...STONE, tint: 0xa8b0c0 }, left3: { ...STONE, tint: 0xc0a898 }, left4: { ...STONE, tint: 0xb0b8a0 }, left5: { ...STONE, tint: 0xd0c8c8 }, left6: { ...STONE, tint: 0xa8a0a8 }, left7: { ...STONE, tint: 0xc8b8a0 },
  none: { name: '', key: '', rest: '', talk: '', pitch: 0 },
};
/** The friends who follow Lord Gloam around, in marching order. Only Grudge is there at the start. */
export const PARTY = ['grudge', 'fizz', 'murmur', 'gloop', 'flaps'] as const;
/** Those who have been found so far. */
export const company = (seen: string[]): (typeof PARTY)[number][] => PARTY.filter((p) => p === 'grudge' || seen.includes(`q/with-${p}`));

const SOURCE: Record<string, [SetName, number, string, string?]> = {
  ...AUDIT_SCENES,
  ...COAST_SCENES,
  ...CROWN_SCENES,
  ...HOME_SCENES,
  // --- the beginning, which you can walk around in ------------------------------
  home: ['hall', 3, `
    @at gloam 0 8 r
    @pose gloam doze
    @fade in 2200
    @wait 700
    > There is a king who has sat in this chair for a hundred years.
    > Nobody put him there. Nobody has asked him to stay.
    > Every night the candles burn down, and every night somebody lights them again, and he has never once wondered who.
    @wait 600
    @at grudge -380 40 r
    @walk grudge -90 40 110
    grudge: Good evening, my lord. It is Tuesday. It is raining.
    @wait 700
    @pose gloam sit
    gloam: Is it?
    grudge: Yes, my lord. You used to like that.
    gloam: Did I. What was it like, liking it?
    @wait 800
    grudge: You used to open the window, my lord, and get everything wet. And then you would be told off.
    gloam: By whom?
    @wait 900
    @emote grudge dots
    grudge: Is there anything that you need tonight, my lord?
    gloam: No. What do people need?
    @wait 500
    @sfx knock
    @wait 1000
    gloam: What was that?
    grudge: That was the wind, my lord.
    @sfx knock
    @wait 800
    gloam: It's knocking.
    grudge: It is a very polite wind.
    gloam: How long has it been doing that?
    @wait 700
    grudge: A hundred years, my lord. On and off.
    gloam: And then what does it do?
    grudge: It stops. It always stops.
    @wait 900
    gloam: And then?
    @wait 1000
    @emote grudge tear
    grudge: And then in the morning I go down, my lord, and I see to the step.
    @wait 1000
    @sfx knock
    @wait 600
    > It was quieter, that time. It sounded like somebody who did not expect very much.
    @pose gloam -
    @walk gloam 40 50 70
    > The king stood up. He could not have told you why. He had to ask his knees twice.
    gloam: I think that I should like to see the wind.`, 'hall'],

  prologue: ['door', 3, `
    @party -60
    @fade in 1200
    > Nobody had opened the door for so long that the house had begun to grow over it.
    @wait 600
    grudge: My lord. If there is nobody standing up out there, I would rather that you let me go first.
    gloam: Why wouldn't they be standing up?
    @wait 1000
    @emote grudge dots
    @walk gloam 220 40 80
    @sfx creak
    @prop opendoor 304 -10 2
    @quake 3 300
    @wait 900
    @at bram 344 24 l
    @wait 800
    bram: ...Oh.
    bram: It opened.
    @wait 700
    @walk bram 330 40 40
    @sfx stomp
    @pose bram down
    @prop bluelamp 344 66 1
    @wait 700
    > He was old, and very small, and he had come a long way with nothing on his feet. He had fallen on his back, so as not to land on the lantern.
    @walk grudge 408 34 200
    @face grudge l
    grudge: He is hurt, my lord. He is hurt very badly. Come and hold his head. I have not got the hands for it.
    gloam: What do I do?
    grudge: You hold it, my lord. That is all. You just hold it.
    @walk gloam 266 40 60
    @face gloam r
    @pose gloam kneel
    @wait 800
    bram: You're him. You're really in here. They told us it was only a light that somebody had forgotten to put out.
    gloam: I've been here the whole time.
    @wait 1100
    bram: ...Have you.
    @wait 900
    bram: You don't know me, do you, my lord?
    gloam: Should I?
    bram: I'm Bram. From the ferry. When I was six, you showed me how to skip a stone. You said that I had the wrist for it.
    bram: You knew all of us, then. Every name. My mother said that you never once got one wrong.
    - "I remember the stone."
      gloam: I remember the stone. It went seven times.
      @wait 900
      bram: It sank, my lord. They always sank.
      bram: But that was kind of you.
    - "I'm sorry. I don't."
      gloam: I'm sorry. I don't remember it.
      @wait 900
      bram: No. Well. It's been a hundred years. I haven't kept my looks.
    gloam: Who did this to you?
    bram: Nobody did, not specially. This is just what it's like now.
    @wait 700
    bram: They say that there was a lady. She went up this hill with a sword, and she never came down again. They say that you killed her.
    @emote grudge alarm
    bram: So we owe for her. All of your people, for as long as there are any. The Lady's Due, they call it. It used to be money. Then we ran out of money.
    gloam: And then?
    bram: Then they took the stone ones, for the walls. You stand them up in a row, you see, and you plaster over them. It saves on stone.
    @wait 800
    bram: And they put the little fire ones in the lamps. They last about a year, if you don't ever let them out.
    @wait 600
    bram: If you put your ear to one of those castles at night you can hear them. In the walls. They knock.
    @wait 1300
    gloam: Grudge. Did I kill a lady?
    @wait 1000
    grudge: No, my lord.
    gloam: Are you sure?
    grudge: I have never been so sure of anything.
    @wait 700
    bram: Then why didn't you SAY so?
    @wait 1600
    > Nobody had an answer for him. The rain came in.
    @wait 700
    bram: There were eleven of us. We thought, if somebody could only get up there and tell him. He'd be down that hill before we'd finished the sentence.
    @clear bluelamp
    @item lantern
    bram: That's the others. In there. There's always a bit of light left over, when one of us goes. You're meant to take it home. Only there wasn't a home, so I put them all in together.
    bram: I didn't want them to be cold.
    @wait 1100
    gloam: Tell me their names.
    bram: What for?
    @wait 500
    gloam: I used to know everybody.
    @wait 900
    bram: Dilly. And old Corm. Tam and Tansy, they were twins. Hodge. Wick. Big Ash, and Little Ash. Marl.
    @wait 900
    bram: And my Nell. She got as far as your gate. She said, "Look, Dad. There's a light on."
    @wait 1500
    @item none
    @prop bluelamp 344 66 1
    bram: I knocked for two hours. I wasn't cross. I only kept on thinking, I'll just do one more.
    @wait 900
    @emote grudge tear
    grudge: I heard you. I thought that it would stop.
    bram: That's all right. You weren't to know that it was us.
    @wait 1200
    grudge: I did know.
    @wait 1600
    bram: Is it getting light?
    gloam: Nearly.
    bram: Would you do something for me? Would you leave the door open? Only in case there's anybody else.
    @wait 900
    gloam: Yes.
    bram: There, then. That's all I came for.
    @wait 1600
    @fade out 1800
    @pose bram rest
    @wait 1200
    @fade in 1800
    > He died a little before the morning. It was very quiet. He went on holding the king's sleeve for some time afterwards.
    @wait 900
    @clear bluelamp
    @item lantern
    @sfx tink
    > In the lantern there was one more light than there had been.
    @wait 1200
    @item none
    @prop bluelamp 344 66 1
    @wait 700
    gloam: Something is supposed to happen to me now. Isn't it?
    grudge: Yes, my lord.
    gloam: I keep waiting for it. It's like going up one more stair than there is.
    @wait 700
    gloam: It's happening to you. Your face is wet.
    @emote grudge tear
    grudge: Yes, my lord.
    gloam: Come here, and listen. Just there. What can you hear?
    @walk grudge 330 88 90
    @walk grudge 216 62 90
    @face grudge r
    @wait 1400
    grudge: Nothing, my lord.
    gloam: I had it taken out, didn't I? I remember asking you. I don't remember what it was for.
    @wait 700
    grudge: It hurt, my lord. You could not get up. You told me to hide it where you would never find it, and I have never told you where.
    gloam: And is that better?
    @wait 1200
    grudge: It is quieter.
    @wait 1100
    gloam: He wasn't the first. To come all the way up here.
    grudge: No, my lord.
    gloam: Did they write to me?
    grudge: Every week. The letters are in the ballroom. I am afraid that it is quite full.
    gloam: And nobody ever answered them.
    @wait 700
    grudge: I answered them, my lord. Every one. I said that you were not at home.
    @wait 1600
    gloam: No.
    gloam: I don't suppose that I was.
    @wait 1200
    @fade out 900
    @gone bram
    @clear bluelamp
    @pose gloam -
    @walk gloam 236 44 900
    @walk grudge 176 56 900
    @face grudge r
    @prop throne 300 8 2
    @sfx stomp
    @wait 700
    @fade in 1200
    > The door wanted to swing shut. It always had. So he went back down the hall, and he fetched his chair, and he stood it in the way.
    @wait 1500
    @fade out 1600
    @wait 900`, 'omen'],

  gate: ['gate', 3, `
    @rain on
    @party 10
    @fade in 1800
    > They buried him by the gate, next to the only other grave there was. It took all morning. The king dug it himself.
    @wait 800
    gloam: My hands hurt.
    grudge: Yes, my lord. That will be the spade.
    gloam: It's something, though. Isn't it?
    @wait 1000
    gloam: Dilly. Old Corm. Tam and Tansy. Hodge, and Wick. The two Ashes. Marl. Nell. Bram.
    grudge: You have all of them, my lord.
    gloam: I said them over while I was digging. I thought that if I couldn't be sad about them, I could at least get them right.
    @wait 1000
    @emote grudge tear
    @wait 500
    gloam: Whose is the other one?
    @wait 900
    @emote grudge dots
    grudge: It has been there for a hundred years, my lord.
    gloam: Somebody's put a scarf on it.
    grudge: She felt the cold.
    @wait 1100
    gloam: Did I know her?
    @wait 1200
    @item lantern
    grudge: You had better take his lantern, my lord. They were on their way somewhere.
    @wait 700
    @item none
    @face gloam r
    @wait 600
    gloam: The ones in the walls, Grudge. How do you get them out again?
    grudge: I am a rock, my lord. If somebody had put me in a wall, I should want the wall knocked down.
    gloam: There'll be people living in there. On the inside of it.
    grudge: Then they may leave by the door. It is more than they offered us.
    gloam: And if they won't?
    grudge: Then they will leave by the wall, my lord, and land in the grass, and be extremely cross about it. They always were.
    @wait 600
    grudge: Ninety-nine heroes, and not one of them hurt worse than an ankle. You were very strict with us. You used to go out afterwards and count them.
    gloam: Did I? Then I'd like to count them this time.
    @wait 800
    gloam: You used to fall on things for me. I'd say the word, and there you'd be. Do you still do it?
    @hop grudge 1
    @wait 320
    @quake 5 260
    @sfx stomp
    @wait 500
    grudge: I have kept in practice, my lord. On Sundays, in the cellar. So as not to wake you.
    gloam: There were more of you.
    grudge: There were five of us. Fizz, and Murmur, and Gloop, and Flaps.
    grudge: On the day that you closed the door, you told the rest of them that they could go.
    gloam: And did they?
    @wait 700
    grudge: Not very far, I should think. They were never any good at it.
    - "Would they come back?"
      @wait 700
      grudge: I do not know, my lord. I would ask them. I would not ask them the way that you told them to go.
      gloam: How did I tell them?
      @wait 900
      grudge: Through the door.
    - "Why did you stay?"
      @wait 900
      grudge: Somebody had to light the candles, my lord.
      gloam: That was you?
      @wait 700
      grudge: ...Every night. I was always so afraid that you would ask me why.
    @wait 1000
    gloam: I haven't spoken to anybody for a hundred years. What do I do, when we get there? How does one start?
    @wait 700
    grudge: "Good evening" used to do it, my lord.
    @wait 600
    gloam: Good evening.
    @wait 900
    grudge: ...That will come back with practice.
    @wait 800
    gloam: Which way did they walk?
    grudge: Up from the river, my lord. You can still see where he put his feet. The rain has not had all of them yet.
    @wait 1100
    @face gloam l
    @wait 700
    > Behind them the door stood open. You could see the light in it from a long way down the road.
    @wait 700
    @face gloam r
    @wait 700
    gloam: Then we'll go back the way that he came.`, 'saga'],

  // --- the first land ----------------------------------------------------------------
  'region-0': ['arrive', 0, `
    @party -120
    @fade in 700
    > The road went down through fields that had been left to go over. Nobody was working in any of them.
    gloam: I remember this being louder.
    grudge: These are the Toll Marches, my lord. It was in the letters. Sir Reginald has them now.
    gloam: What are all the striped gates for?
    grudge: People pay to go out of their houses, and they pay again to go home. Forty-one gates. He says that it is for the Lady.
    gloam: And if they can't pay?
    @wait 700
    grudge: Then he keeps something of theirs until they can. Or he keeps them.
    @wait 900
    gloam: Somebody ought to be angry about that.
    grudge: Yes, my lord. Somebody ought.
    @emote grudge anger
    @wait 700
    grudge: He has a fortress, at the far end. They say that it walks.
    gloam: Fortresses don't walk. That's what makes them fortresses.
    @wait 900
    grudge: There are golems in the legs, my lord.
    @wait 1300
    gloam: Can they feel it?
    grudge: I can feel it from here. Every time that it takes a step.
    @wait 1200
    @walk gloam 60 50 90
    @wait 500
    gloam: You've stopped.
    @emote grudge sweat
    grudge: I came this way once before, my lord. It was raining then as well. I was carrying something.
    gloam: Was it heavy?
    @wait 1000
    grudge: You have no idea, my lord.
    @wait 500
    > He would not say any more about it. But he looked at every hill they came to as if one of them might recognise him.`],
  // --- in the rubble -----------------------------------------------------------
  'ruin-0': ['ruin', 0, `
    @rain on
    @party -200
    @at huff 150 30 l
    @pose huff blink
    @fade in 700
    > The stairs had come down. The golem who had been underneath them had not noticed. He was standing very straight, with his eyes tight shut, and nothing on top of him at all.
    @wait 700
    grudge: Good evening.
    huff: Shh. I am holding up the stairs.
    @wait 800
    gloam: There aren't any stairs.
    huff: That is what it always sounds like, just before somebody comes down them.
    @wait 700
    grudge: What is your name?
    huff: Third from the left.
    @wait 900
    grudge: Before that.
    @wait 1200
    huff: ...Huff. I was Huff. I used to go for walks.
    gloam: How long have you been under there?
    huff: I do not know. I counted the people. Up at night, and down in the morning. There was a little girl who always jumped the last two steps. I used to wait for it.
    huff: And then one day she stopped jumping them. And after that she walked like somebody's mother. And after that she held on to the rail.
    @wait 1200
    @emote grudge tear
    gloam: You can put it down now.
    huff: If I put it down, they will fall.
    gloam: There's nobody on it. I've looked.
    huff: You are not the one who would have to hear it.
    @wait 1100
    > Nobody could think what to say to him. So Grudge went and stood beside him, very close, until they were touching.
    @walk grudge 96 30 70
    @face grudge r
    @wait 700
    grudge: I have got it.
    @wait 800
    huff: You have not got the whole of it.
    grudge: I have got the whole of it. I have held a good deal heavier, for a good deal longer. You may let go.
    @wait 1500
    huff: ...Have you really got it?
    grudge: Yes.
    @wait 1300
    @pose huff -
    > He let go a little at a time. It took him most of an hour. And when he had finished he opened his eyes and looked up, and there was only the sky.
    @wait 900
    huff: Oh. It is raining.
    @wait 600
    huff: I had forgotten that it came from somewhere.
    @wait 900
    gloam: There's a castle, up at the top of the road. The door won't shut. I've put a chair in it.
    huff: Whose castle?
    gloam: It's mine. But I'm not using it. Nobody will come up there to fetch you back. They're all too frightened of me.
    @wait 800
    @&walk huff -480 62 70
    > He went up the road very slowly. Every so often he stopped, and gathered himself, and jumped down off nothing at all, like somebody coming to the last two steps.
    @gone huff
    @wait 900
    gloam: Grudge. You can stop now. He's gone.
    @wait 1000
    grudge: In a moment, my lord.`, 'dust'],
  'ruin-1': ['ruin', 0, `
    @party -200
    @prop paperwall 150 22 2
    @at umbrage 184 26 l
    @fade in 700
    > The whole wall had come down, except in one place. Somebody had plastered that part, and papered it, and hung a picture there. The picture was still straight.
    @wait 900
    umbrage: You have missed a bit.
    @emote fizz alarm
    fizz: The WALL talked!
    umbrage: I do beg your pardon. I try not to. It used to upset the children.
    @wait 700
    grudge: Umbrage?
    @wait 900
    umbrage: Now, that is a voice that I know. You were taller, I think. Or I was.
    gloam: We've come to let you out.
    umbrage: That is very good of you. I am afraid that there is no out, my lord. They put the plaster on wet, and it went in at the cracks. I have often tried to find where I stop. I do not believe that I do.
    @wait 1100
    gloam: Does it hurt?
    umbrage: It did. And then it was Thursday, for about thirty years.
    @wait 900
    umbrage: They hung a picture on me, you know. I was very touched. Only I have never seen it. I have the back of it.
    @wait 700
    gloam: It's a boat.
    umbrage: Is it a good one?
    @wait 800
    gloam: It's got a red sail. There's somebody in it, waving.
    @wait 1000
    umbrage: Ah. I had hoped that it was a boat.
    @wait 1000
    umbrage: I wonder if I might ask you for something. They built me facing in. I have had my back to the weather for sixty years, and I can hear that there is a field.
    @wait 900
    @fade out 900
    @quake 4 600
    @sfx creak
    @clear paperwall
    @prop wallback 150 22 2
    @at umbrage 184 26 r
    @wait 900
    @fade in 900
    > It took all of them. They dug round him with the spade, and they turned him, an inch at a time, until he was looking the other way.
    @wait 1300
    umbrage: Oh.
    @wait 1500
    umbrage: Nobody ever told me that it went up so far.
    @wait 1200
    gloam: We could stay for a bit.
    umbrage: I should like that. You need not talk.
    @wait 900
    @fade out 1800
    @wait 1000
    @pose umbrage blink
    @fade in 1800
    > They sat with him until after it was dark. He told them the names of some birds. In the middle of one of them, he stopped.
    @wait 1600
    @item lantern
    @sfx tink
    > There was one more light in the lantern.
    @wait 1200
    @item none
    grudge: He and I came out of the same hill, my lord.
    @wait 1100
    gloam: Umbrage. That's twelve.
    @wait 800
    fizz (hurt): I don't like it when they stop.
    @wait 900
    gloam: No. I don't think that I do, either.`, 'dust'],

  // --- the strongholds: each of them has something in it that has been waiting ------------
  'keep-0': ['ruin', 0, `
    @party -300
    @hide cottage
    @crowd forty golem 37 -190 0 430 78 l 4
    @at tiff 330 82 r
    @pose tiff shut
    @at left1 -196 58 l
    @at left2 -150 84 l
    @pose forty shut
    @pose left1 shut
    @pose left2 shut
    @song -
    @fade in 1400
    > There had never been anything in Stonekeep but golems. So when the house came off, they were what was left. They were standing four deep in the grass, in the shape of a house.
    @wait 1100
    > None of them had moved. They had their heads down, and their eyes screwed up. They were holding up the roof.
    @wait 900
    fizz (hurt): But it's GONE! There isn't any ROOF!
    @wait 700
    grudge: No. I do not suppose that anybody has told them.
    @wait 1100
    @walk gloam -256 50 60
    gloam: You can put it down now.
    @wait 1500
    left1: Put what down, sir?
    gloam: The house.
    @wait 1500
    @pose left1 -
    > One of them looked up. Then the one next to him did. It went all the way along the row, and came back along the next one.
    @pose left2 -
    @wait 500
    @pose forty -
    @emote forty alarm
    @wait 1700
    left1: It was there this morning.
    @wait 1500
    left2: We have talked about this, sir.
    gloam: What about?
    left2: What we would do. You can talk, in a wall. You tell the one next to you, and he tells the one next to him. It takes about a week to go all the way round.
    @wait 700
    left2: We thought that there would be forty different answers. We were looking forward to it.
    @wait 900
    gloam: And were there?
    @wait 1100
    left2: No, sir. There was only the one.
    @wait 1700
    > Nobody gave the word. They had had sixty years to get it right.
    @wait 1500
    @pose left1 sit
    @pose left2 sit
    @pose forty sit
    @sfx slam
    @quake 14 900
    @wait 2600
    > It was heard in the next valley. A man came out of his house, and looked up at the sky, and took his washing in.
    @song tea
    @wait 1500
    left1: Oh, that is VERY good.
    @wait 1900
    > The king was counting them. He counted along the rows, with his finger, and then he went back and did it again.
    gloam: Thirty-nine.
    @wait 900
    left2: There are forty of us, sir. We have been over it a good many times.
    @wait 900
    gloam: Then there's one that hasn't sat down.
    @wait 1100
    @near 1.5 300 50 1500
    > He was right at the end of the front row. He was a good deal smaller than the others, and he was facing the wrong way. He still had his eyes shut.
    @wait 1100
    @emote grudge alarm
    grudge: ...Tiff?
    @wait 700
    @walk grudge -230 98 110
    @walk grudge 264 94 130
    tiff: I can't talk now. I'm holding it up.
    @wait 1300
    grudge: Who told you to do that?
    tiff: The man who put me in. I go over the door. He said that I was the only one who'd fit. He said, "Don't you move, little one, or you'll drop the whole lot on your friends."
    @wait 1900
    tiff: So I haven't.
    @wait 2600
    > It was some time before Grudge could say anything.
    grudge: You used to follow me about the yard. You told everybody that you were going to be a mountain.
    @wait 1100
    tiff: ...Grudge?
    @wait 900
    grudge: Open your eyes, Tiff.
    tiff: Will it fall on them?
    @wait 1300
    grudge: Turn round, and see.
    @wait 1900
    @face tiff l
    @wait 700
    @pose tiff -
    @near 1 1500
    @wait 1500
    > He looked at the field. It was a warm sort of evening. There were thirty-nine golems sitting in the long grass with their feet out in front of them, looking at their feet.
    @wait 1500
    tiff: I dropped it.
    grudge: Yes.
    @wait 900
    tiff: Is anybody hurt?
    @wait 1100
    grudge: No. You held it until they were all out from under.
    @wait 2200
    @hop tiff 1
    tiff: Can I stop, then?
    @wait 900
    @walk tiff 306 90 40
    @pose tiff sit
    @sfx stomp
    @wait 900
    > He sat down next to Grudge, and leaned on him. Grudge stayed exactly where he was. He is good at it.
    @wait 1900
    left1: What comes after this, sir? After sitting?
    @wait 1100
    gloam: I don't know. I did it for a hundred years, and I never found out. I've only just got up.
    @wait 900
    left2: Is it any good? Being up?
    @wait 1500
    gloam: It hurts your hands. But you meet people.
    @wait 1700
    left2: We might come along later, sir. When we have finished.
    gloam: There's a castle, at the end of this road. You can come in. It's a bit draughty.
    @wait 1500
    @crowd flock sheep 7 560 14 700 86 l 2
    @&drift flock -190 0 60
    > And when it began to get dark, the sheep came over to have a look at them. They went all the way round the outside. And then one of them found out that a golem is ever so slightly warm.
    @wait 1500
    @pose flock sit
    @pose forty doze
    @pose tiff doze
    @wait 2200
    @fade out 1700
    > When the king looked back from the top of the hill there were forty golems in that field, and a hundred and six sheep, and nobody was holding anything up.
    @wait 900`, 'dust'],

  // --- the night before --------------------------------------------------------
  'eve-0': ['camp', 0, `
    @party -110
    @fade in 1200
    > From under the hill they could feel it in the ground. One step. And then, after a long while, another.
    @quake 3 300
    @sfx stomp
    @wait 900
    fizz: Is that its FEET?
    grudge: That is some people, walking very carefully.
    @wait 1000
    gloam: How many of them?
    grudge: Nine, my lord. I have been listening. There are two in every leg, and there is one who does not say anything.
    @quake 3 300
    @sfx stomp
    @wait 1100
    gloam: You're not saying very much yourself.
    @emote grudge dots
    @wait 700
    grudge: I put something down near here once, my lord. I was carrying it for somebody. It was so heavy that a piece of it broke off, and I could not carry all of the pieces, so I left that one with a man who had a kind face.
    fizz: What WAS it?
    @wait 1000
    grudge: I would rather not say. I gave my word.
    gloam: Who to?
    @wait 1200
    grudge: To you, my lord.
    @wait 1200
    gloam: What did I say?
    grudge: You said, "Don't ever let me have it back. Not even if I ask you nicely." And then you thanked me. You thanked me three times.
    @wait 900
    gloam: I don't remember.
    grudge: No, my lord. That was the idea.
    @quake 3 300
    @sfx stomp
    @wait 1200
    gloam: Do they walk all night?
    grudge: I do not think that anybody has ever told them they could stop.
    @wait 1000
    gloam: Then we'll go early.
    @wait 700
    @fade out 1500
    > He did not sleep. He lay and counted between one step and the next, the way that you do with thunder. It never got any further away.
    @wait 600`, 'camp'],

  // --- Sir Reginald --------------------------------------------------------------
  'before-0': ['boss', 0, `
    @party -230
    @fade in 400
    > In the morning, the hill stood up.
    @rise 2600
    @quake 6 400
    @sfx stomp
    @wait 1100
    @quake 6 400
    @sfx stomp
    @wait 1100
    @quake 9 400
    @sfx stomp
    @at reginald 300 40 l
    @walk reginald 90 50 200
    reginald: Good morning! Splendid morning! Do mind the feet, they don't always look where they're going!
    fizz: It's got FEET!
    @wait 500
    gloam: Good evening.
    @wait 600
    grudge: Very nearly, my lord.
    reginald: You've come about the tolls. People do. It's two gold a head, and I'm afraid that I can't let anybody off. It's for the Lady, you see.
    gloam: Who was she?
    reginald (sad): The hundredth hero, sir. She went up to that awful castle all on her own, with a sword, and the demon killed her. My nurse used to tell it to me. I cried every single time.
    @wait 800
    gloam: I'm the demon.
    @wait 900
    @emote reginald alarm
    reginald (worry): ...I say. You're a good deal shorter than the picture.
    @wait 700
    reginald: Then you killed her, sir.
    gloam: I don't remember it.
    @wait 700
    reginald: No. Well. I think that's rather what makes us all so cross.
    @emote grudge dots
    @wait 900
    gloam: There are people underneath you. Holding it up.
    reginald (laugh): Golems, sir! Wonderful things! And I did ask them, you know, if they minded. I took a lamp, and I went all the way down there myself. They didn't say anything.
    @wait 800
    grudge: What did you ask them, sir?
    reginald: I said, "Everybody happy?"
    @wait 1300
    gloam: I'd like you to let them out, please.
    reginald (worry): Out? But if they stopped, the whole thing would come down!
    gloam: Yes.
    reginald (worry): With me in it!
    gloam: There's a door. I'd use it, if I were you. All of you.
    @wait 900
    reginald: ...A knight doesn't leave his post, sir. And you'd have to come through the gate first. Everybody does. That's what it's for.
    @wait 700
    gloam: I'm not angry with you. I'd like you to know that. I've been trying to be, all the way down the road. I can't find where it goes.
    @wait 1000
    @emote reginald sweat
    reginald (worry): I think that may be the most frightening thing that anybody has ever said to me.
    @walk reginald 420 30 260
    reginald: To the GATE, everybody! And if the first one falls down, we shall jolly well stand up another!
    @quake 10 500
    @sfx stomp
    @wait 600
    gloam: Grudge. Would you mind?
    @wait 500
    grudge: Very much, my lord. I have minded for years.`, 'omen'],
  'after-0': ['ruin', 0, `
    @party -200
    @at reginald 300 66 l
    @pose reginald dizzy
    @at pique 90 20 l
    @at dudgeon 180 14 l
    @at left1 30 4 l
    @at left2 62 34 l
    @at left3 128 44 l
    @at left4 150 2 l
    @at left5 212 30 l
    @at left6 240 6 l
    @at left7 36 64 l
    @fade in 1000
    > The second time, it did not get up again. The soldiers came up out of the grass, felt their arms and legs, and ran for home. The king stood and counted them.
    @wait 500
    gloam: Fourteen. That's all of them.
    grudge: And one shoe, my lord.
    @wait 700
    > Only one of them stayed. He could not have gone very far. The whole of the front staircase had been about to land on him, and somebody had caught it.
    @wait 900
    reginald (dizzy): I say. There was a staircase.
    dudgeon: Yes.
    reginald (dizzy): You were holding it up. Over me. I looked straight at you.
    @wait 900
    dudgeon: It is what I do.
    @wait 1200
    reginald (worry): But you'd been let out! You could simply have... put it DOWN!
    @wait 1000
    dudgeon: You were under it.
    @wait 1500
    > He sat down in the grass, with nobody guarding him, and he did not seem to want to be anywhere else until he had understood that.
    @wait 1000
    > There were nine golems. They stood where they had been let go, looking at their own feet.
    @wait 800
    pique: Is this the stop?
    grudge: Yes. This is the stop.
    pique: The whole of it?
    grudge: The whole of it. You may sit down.
    @wait 800
    pique: ...How does that go?
    @wait 900
    > One of them tried it, and fell over, and stayed there. It looked so nice that the others did it too.
    @wait 1000
    dudgeon: There is a bell. Up where he sits. All night we could feel it swing, and it never rang.
    @pose reginald -
    @item bell
    reginald: What, this? It's only the old ferry bell. I had to have the tongue taken out. It wouldn't behave.
    gloam: What did it do?
    reginald (worry): It rang, sir. By itself. Every time that anybody paid. The ferryman said it had always been like that. He said that it couldn't bear to see somebody cheated.
    reginald: One couldn't THINK for it. So I had it brought up here, and I had him moved on. Funny old chap. He'd got a daughter.
    @wait 1300
    gloam: What was his name?
    reginald: The ferryman? Goodness. Do you know, I don't believe I ever asked.
    @wait 1500
    gloam: Bram.
    @wait 800
    @emote grudge alarm
    grudge: My lord. Give that to me, please. I had no idea that it was still...
    @wait 700
    @item none
    > But he was already holding it up to his ear, to hear if there was anything in it. It had no tongue. It could not possibly have rung.
    @wait 900
    @sfx bell
    @flash
    @quake 8 700
    @feel ANGER
    @wait 900
    gloam: He stood there for two HOURS.
    gloam (cast): In the RAIN! With no SHOES on! And we HEARD him! I asked you what it was, Grudge, and you told me that it was the WIND!
    grudge: Yes, my lord.
    gloam (cast): They wrote to me every WEEK! They put them in WALLS! He took away a man's BELL, because it told the TRUTH! And I sat there! I sat in a CHAIR, and I asked you what RAIN was like!
    @wait 1100
    gloam (cast): Why didn't you MAKE me get up?
    @wait 1600
    @emote grudge tear
    grudge: Because you had stopped crying, my lord.
    @wait 1500
    grudge: It had gone on for such a long time. And then it was quiet, and I thought, I will let him have a little peace first. I thought so again the next day. I went on thinking it for a hundred years.
    @wait 900
    grudge: I have never done anything so stupid in my life.
    @wait 1800
    gloam: ...My hands are shaking.
    grudge: They used to do that, my lord.
    @wait 900
    gloam: That was mine. In the bell. That was a piece of it.
    grudge: Yes, my lord. I left it with a ferryman who had a little boy. I thought that it would be safe, with somebody kind.
    @wait 1100
    gloam: Where are the others?
    @wait 900
    grudge: I promised you.
    @wait 1200
    gloam: I'm very angry with you, Grudge.
    grudge: Yes, my lord.
    @wait 1000
    gloam: Don't go anywhere.
    @wait 900
    grudge: No, my lord.
    @wait 1200
    reginald (sad): I did ask them, you know. If they were happy.
    @face gloam r
    @wait 600
    - "Ask them again."
      gloam: Then ask them again. And this time, wait for the answer.
      @wait 1300
      reginald (worry): I say. You fellows. Were you... unhappy?
      @wait 1300
      pique: Yes.
      @wait 900
      reginald (sad): Oh. All of the time?
      dudgeon: Only when it moved.
      @wait 1400
      > He looked at them for a long time. It may have been the first time that he had.
    - "His name was Bram."
      gloam: His name was Bram. His daughter was called Nell. They walked to my door from here, and it killed them, and you had his bell over your BED.
      @wait 1200
      reginald (sad): Bram. Was it Bram?
      gloam: Say it again.
      reginald (sad): Bram.
      gloam: Every morning. Before you have your breakfast.
      @wait 900
      reginald (sad): Yes, sir. I think that I had better.
    @wait 1100
    gloam: Where will you go?
    @wait 900
    pique: We were from under the hill. All of us. Where it is quiet.
    grudge: What is there now?
    @wait 800
    pique: It is a quarry.
    @wait 1200
    reginald (worry): They'll only be collected again, you know. There's a man who comes round with a cart. They'd be in somebody's bathroom by the spring.
    @wait 900
    gloam: Not if they're with me.
    @wait 700
    gloam: I've got a house. It has a hundred and six rooms, and I've only ever used the chair. Nobody dares to go up there. They've all heard about me.
    @wait 800
    gloam: I left the door open, for anybody else who came. I didn't have anybody in mind. I think that it was you.
    @wait 1100
    pique: Is there something there that wants holding up?
    @wait 900
    grudge: No. It has stood up by itself for years. It would only like the company. There is a stove in the kitchen, and the third stair creaks. Please do not mend it.
    @wait 900
    dudgeon: ...Whose is the third stair?
    @emote grudge tear
    grudge: Just walk on it now and then. That is all.
    @wait 1000
    reginald (worry): I might walk with them, sir. As far as the turning. If the man with the cart should come along, he'd have to stop for a knight.
    @wait 800
    gloam: Why would you do that?
    @wait 900
    reginald (sad): I don't know. I've got rather a lot of stairs to think about.
    @wait 900
    @fade out 900
    @at reginald -30 92 r
    @pose reginald -
    @at pique 40 78 r
    @at dudgeon 90 78 r
    @at left1 140 78 r
    @at left2 190 78 r
    @at left3 240 78 r
    @at left4 290 78 r
    @at left5 340 78 r
    @at left6 390 78 r
    @at left7 440 78 r
    @wait 500
    @fade in 1200
    @&walk pique 760 70 52
    @&walk dudgeon 810 78 52
    @&walk left1 860 70 52
    @&walk left2 910 78 52
    @&walk left3 960 70 52
    @&walk left4 1010 78 52
    @&walk left5 1060 70 52
    @&walk left6 1110 78 52
    @&walk left7 1160 70 52
    @&walk reginald 690 92 52
    > They went up the road in a line, all in step, because that was the only way they knew. The knight came last, and carried his own hat. After a while the line began to go wrong. By the top of the hill it was only some people, walking home.
    @gone reginald
    @gone pique
    @gone dudgeon
    @gone left1
    @gone left2
    @gone left3
    @gone left4
    @gone left5
    @gone left6
    @gone left7
    @wait 1500
    fizz: Where do WE go?
    @wait 700
    @face gloam l
    gloam: Grudge?
    @wait 1100
    grudge: I cannot tell you, my lord. I gave my word.
    @wait 1000
    grudge: But if it were me, I should wrap up warm.
    @wait 1300
    @fade out 1800
    > It was hot, and it hurt, and he could not lie still. He was so angry that he shook. And it was nearly light before he noticed that he had not once had to ask anybody what it was called.
    @wait 900`],

  // --- after a bad day -----------------------------------------------------------
  'fire-1': ['camp', 0, `
    @party -110
    @fade in 900
    > They were put out on the road again, not very gently. Grudge made a fire, and sat on the side that the wind was coming from.
    gloam: It's still standing.
    grudge: Yes, my lord. So are we.
    @wait 700
    gloam: What do we do now?
    grudge: In the old days, my lord, you would say a very bad word. And then we would have something to eat, and then we would go back.
    gloam: What was the word?
    @wait 800
    grudge: I could not possibly.
    @wait 900
    gloam: Was it "bother"?
    @wait 600
    grudge: It was not "bother", my lord.`, 'camp'],
  'fire-2': ['camp', 0, `
    @party -110
    @fade in 900
    @item lantern
    gloam: I've been trying to tell which is which. I think that one's Nell. She keeps on going to the side that's nearest the road.
    grudge: And Bram, my lord?
    gloam: He stays in the middle. I think he's got hold of the rest of them.
    @wait 1200
    @item none
    gloam: Do they know that we lost?
    @wait 800
    grudge: I should think that they know we are going back in the morning.`, 'camp'],
  'fire-3': ['camp', 0, `
    @party -110
    @fade in 900
    gloam: Did I ever lose before? In the old days?
    @wait 700
    grudge: Once, my lord.
    gloam: Who to?
    @wait 1300
    @emote grudge dots
    grudge: She was about so high. It was raining, and she had walked all the way, and her sword had gone rusty. She said that she had come to kill you. And you said, "You're wet through."
    @wait 1100
    gloam: And then what?
    @wait 1200
    grudge: And then I put the kettle on, my lord.
    @wait 1000
    > He looked as though he had not meant to say it. But when he turned round, the king had gone to sleep.`, 'tea'],
};

export type SceneId = string;
export const SCENES: Record<SceneId, StoryScene> = Object.fromEntries(Object.entries(SOURCE).map(([id, [set, region, text, song]]) => [id, { set, region, song, steps: parse(text) }]));
/** Who had been found by the time of a scene. Looking back at it later does not put anybody in it who was not there. */
export function foundBy(id: SceneId): (typeof PARTY)[number][] {
  if ((ENDING as readonly string[]).includes(id)) return [...PARTY];
  const alone = ['home', 'prologue', 'gate', 'region-0'].includes(id);
  if (alone) return ['grudge'];
  const land = SCENES[id].region;
  /** Whether whoever is found in this land had been found by then: everywhere but on the way in. */
  const met = (region: number): boolean => land > region || (land === region && id !== `region-${region}`);
  return ['grudge', 'fizz', ...(met(1) ? ['murmur'] as const : []), ...(met(2) ? ['gloop'] as const : []), ...(met(3) ? ['flaps'] as const : [])];
}

/** The scenes in the order they are kept in the codex. */
export const MEMORIES: { id: SceneId; icon: string; name: string }[] = [
  { id: 'home', icon: 'lord-doze', name: 'A HUNDRED YEARS OF TUESDAYS' }, { id: 'prologue', icon: 'keep-lantern', name: 'BRAM' }, { id: 'gate', icon: 'lord-idle', name: 'ELEVEN NAMES' },
  { id: 'region-0', icon: 'golem-hurt', name: 'EVERY STEP' }, { id: 'ruin-0', icon: 'golem-blink', name: 'THE LAST TWO STAIRS' }, { id: 'ruin-1', icon: 'golem-idle', name: 'THE BACK OF A BOAT' },
  { id: 'keep-0', icon: 'golem-sit', name: 'THIRTY-NINE' }, { id: 'eve-0', icon: 'imp-idle', name: 'THREE TIMES' }, { id: 'before-0', icon: 'reginald-idle', name: 'EVERYBODY HAPPY?' }, { id: 'after-0', icon: 'keep-bell', name: 'ANGER' },
  { id: 'fire-1', icon: 'golem-ready', name: 'NOT "BOTHER"' }, { id: 'fire-2', icon: 'keep-lantern', name: 'WHICH IS WHICH' }, { id: 'fire-3', icon: 'keep-cup', name: 'WET THROUGH' },
  { id: 'region-1', icon: 'imp-hurt', name: 'NO MORE BIRDS' }, { id: 'ruin-2', icon: 'ghost-happy', name: 'FOUND YOU' }, { id: 'ruin-3', icon: 'ghost-blink', name: 'WHAT IT WEIGHS' },
  { id: 'keep-1', icon: 'drawerout', name: 'TWO HUNDRED AND TWELVE' }, { id: 'eve-1', icon: 'ghost-idle', name: 'THE WRONG LINE' }, { id: 'before-1', icon: 'archmage-idle', name: 'QUIET, PLEASE' }, { id: 'after-1', icon: 'keep-mirror', name: 'FEAR' },
  { id: 'region-2', icon: 'imp-fly', name: 'WHO SPILLED IT?' }, { id: 'ruin-4', icon: 'imp-mini', name: 'THE CANDLE' }, { id: 'ruin-5', icon: 'slime-happy', name: 'SOMEBODY ELSE\'S WINDOW' },
  { id: 'keep-2', icon: 'dog-sit', name: 'STICK, ONE' }, { id: 'eve-2', icon: 'slime-idle', name: 'AS FAR AS "OUGHT TO HAVE"' }, { id: 'before-2', icon: 'captain-idle', name: 'ORANGES' }, { id: 'after-2', icon: 'keep-musicbox', name: 'JOY' },
  { id: 'region-3', icon: 'lord-calm', name: 'ABOUT THIS HIGH' }, { id: 'ruin-6', icon: 'golem-idle', name: 'NOT A GOOD TIME' }, { id: 'ruin-7', icon: 'keep-letter', name: 'NINE DRAFTS' },
  { id: 'keep-3', icon: 'keep-sketch', name: 'NUMBER ONE' }, { id: 'eve-3', icon: 'bat-idle', name: 'ONE OF EACH' }, { id: 'before-3', icon: 'aldous-idle', name: 'NOT AT HOME' }, { id: 'after-3', icon: 'keep-card', name: 'ELEVEN MINUTES PAST' },
  { id: 'homeward', icon: 'imp-idle', name: 'EVERYBODY IS IN' }, { id: 'grave', icon: 'keep-scarf', name: 'GRIEF' }, { id: 'wet', icon: 'wren-young', name: 'JUST UNTIL IT LEAVES OFF' },
  { id: 'forty', icon: 'wren-old', name: 'FORTY YEARS' }, { id: 'tuesday', icon: 'keep-cup', name: 'THE TEA' }, { id: 'letter', icon: 'keep-letter', name: 'LOVE' },
  { id: 'lights', icon: 'keep-lantern', name: 'SIX' }, { id: 'post-0', icon: 'pip-idle', name: 'ELEVEN' }, { id: 'post-1', icon: 'bea-idle', name: 'NINETEEN JARS' },
  { id: 'post-2', icon: 'dot-idle', name: 'THE OTHER WAY' }, { id: 'post-3', icon: 'otty-idle', name: 'WHAT SHE WAS LIKE' }, { id: 'evening', icon: 'imp-happy', name: 'SOUP FOR A HUNDRED AND FORTY' }, { id: 'thursday', icon: 'golem-happy', name: 'THURSDAY' }, { id: 'visitor', icon: 'aldous-worry', name: 'IN CASE THERE\'S ANYBODY ELSE' },
];

/** The pieces of his heart, in the order that they turn up. */
export const FEELINGS: { scene: SceneId; item: Keepsake; name: string }[] = [{ scene: 'after-0', item: 'bell', name: 'ANGER' }, { scene: 'after-1', item: 'mirror', name: 'FEAR' }, { scene: 'after-2', item: 'musicbox', name: 'JOY' }, { scene: 'grave', item: 'scarf', name: 'GRIEF' }, { scene: 'letter', item: 'letter', name: 'LOVE' }];
