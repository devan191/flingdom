import type { FoeKind, MonsterKind } from '../sim/defs';

/**
 * start: a stronghold comes into view. incoming: a monster is in the air and getting closer. miss: it hit nothing.
 * feeble: it hit very little. crash: it hit a lot, and they lived. loss: somebody else has been thrown out. last: nobody else is left.
 * held: in the Demon Hand. bell: ears ringing.
 */
export type Mood = 'start' | 'idle' | 'incoming' | 'miss' | 'feeble' | 'crash' | 'hurt' | 'loss' | 'last' | 'held' | 'fire' | 'bell';
type Voice = Partial<Record<Mood, string[]>>;

/** Anybody might say these. */
export const COMMON: Record<Mood, string[]> = {
  start: ['He found us. Everybody look busy.', 'Is that him? He looked taller on the poster.', 'Lock the door! What do you mean, he is not coming in by the door?'],
  idle: ['I gave up a perfectly good job in turnips for this.', 'My mother thinks I work in a bank.', 'The brochure said "quiet neighbourhood".', 'Is it me, or is the floor leaning?', 'Who keeps leaving gunpowder in the hallway?', 'The wall by my bed has gone very quiet.', 'It is much warmer over here, by this wall. I never like to ask.'],
  incoming: ['Something is coming! It has a face!', 'Is it getting bigger, or closer?', 'Duck! No, not the goose. DUCK!', 'Everyone away from the windows!', 'Not here not here not here not here...', 'Oh no, that one looks happy about it.', 'Heads down! Hold on to something!'],
  miss: ['We are over here, dear.', 'I had my eyes shut. Is it over?', 'Ha! I was never worried. I was crouching for fun.', 'Lovely throw. Wrong county.', 'Should we stand closer together for you?'],
  feeble: ['That will buff right out.', 'Was that the attack, or did somebody shut a door?', 'I have had worse from pigeons.'],
  crash: ['That wall was holding up my bedroom!', 'I am fine! The stairs are not!', 'Where did the kitchen go? We had a KITCHEN!', 'Stay calm! Stay calm! I am not calm!', 'We only finished painting that on Thursday.'],
  hurt: ['Ow! Mind the elbow!', 'Not the face!', 'I felt that in my ancestors.'],
  loss: ['They still have my good ladder!', 'Did anyone see where they landed?', 'They always said they wanted to travel.', 'Oh. I had just learned their name.'],
  last: ['Hello? Anybody? ...Anybody?', 'So. Just you and me, then.', 'You know, I was about to leave anyway.'],
  held: ['Put me down! No! Not there! Not THERE!', 'Your hand is freezing!', 'I get airsick! I get very airsick!'],
  fire: ['Hot! Hot! Hot!', 'Is something burning? Oh. It is me.', 'I just had this cleaned!'],
  bell: ['What? Who is it?', 'Is it lunch already?', 'I can hear colours.'],
};

export const VOICES: Record<FoeKind, Voice> = {
  squire: {
    start: ['Is that the Demon Lord, sir? He waved at me!', 'First day on the job. Nobody mentioned HIM.'],
    idle: ['They gave me a spear. Nobody has said which end.', 'If I last the week, I get a chair.', 'Is it true he has no heart? That is the saddest thing I ever heard.', 'I wrote home about you, sir! Only nice things!', 'Do we get paid extra for falling?'],
    incoming: ['Sir? Sir! It is coming this way, sir!', 'Do I catch it? Am I meant to catch it?'],
    miss: ['Good effort, sir! I mean, boo!', 'You nearly had us! Aim a bit to the, um. Never mind.', 'I was so scared, and then I was so bored.'],
    crash: ['Is it always like this? Is this a normal Tuesday?'],
    hurt: ['Nobody mentioned this bit at the interview!'],
    loss: ['Do I get their helmet now?'], held: ['Oh! I can see my house from here!', 'MUM!'],
    last: ['Am I in charge now? I would rather not be in charge.'],
  },
  knight: {
    start: ['Have at you, fiend! From here, if that is all right.'],
    idle: ['I am not hiding. I am guarding the back of this wall.', 'It takes two hours to get this armour off. Please do not ask why I bring it up.', 'I once fought a dragon. By letter.', 'Honour! Glory! A modest pension!', 'I do all my own stunts. Downward ones, mostly.'],
    incoming: ['Steady, men! I shall be behind that wardrobe!', 'A true knight never runs. A true knight strolls. QUICKLY.'],
    miss: ['Ha! My shield arm did not even wake up.', 'I dodged that. In my mind.', 'My grandmother throws harder. She throws Grandad.'],
    feeble: ['It got inside the armour. It tickles. I cannot scratch it. This is torture.'],
    crash: ['The tower has fallen! I meant it to do that! A tactical... falling!'],
    hurt: ['Merely a dent. A deep, personal dent.'], held: ['Unhand me, sir! Literally!'],
    last: ['A glorious last stand! May I do it sitting down?'],
  },
  archer: {
    start: ['See that little crown? I could hit it from here. I just want you to know that.'],
    idle: ['I never miss. I sometimes hit other things.', 'I name all my arrows. This one is called Sorry.', 'Wind from the west. Excuses from the hill.', 'It is all in the eyebrows, you know.', 'You are meant to close one eye. Not both.'],
    incoming: ['I see it. I have it. I do NOT have it!', 'Big target, slow arc... why are my hands shaking?'],
    miss: ['I would offer you lessons, but I am enjoying this.', 'Technically, you hit the horizon.', 'Aim for the building. The large thing. With all of us in it.'],
    feeble: ['Close! In the sense that we are both outdoors.'],
    hurt: ['Lucky. That was lucky!'], held: ['Hands are cheating! You cannot just use HANDS!'],
    last: ['One archer, one demon, and nobody to see me win. Typical.'],
  },
  priest: {
    start: ['Bless this house. Quickly, if you would.'],
    idle: ['I forgave you this morning. It saves time.', 'I prayed for a quiet posting. I believe this is a test.', 'You are always welcome on Sundays, my son. Leave the rock outside.', 'The roof fund has never looked so urgent.', 'Let us have a moment of silence. Starting with that goose.'],
    incoming: ['Lead us not into the path of that thing!', 'Now would be a wonderful time for a miracle!'],
    miss: ['A miracle! A small, funny one.', 'Somebody up there likes us. I would not say the same for you.', 'Let us all pray for his aim. No, on second thoughts, do not.'],
    crash: ['And the walls came tumbling... yes, thank you, we have all read it.'],
    hurt: ['I am turning the other cheek. That one hurts too.'],
    loss: ['They have gone to a better place. I believe it was a haystack.'], held: ['Heavens! No! Lower! LOWER!'],
    last: ['My flock has, quite literally, flown.'],
  },
  engineer: {
    start: ['Right. Who signed off on these foundations?'],
    idle: ['If nobody breathes, it is perfectly safe.', 'Who puts a piano on the third floor? Who SIGNS for that?', 'That pillar is decorative. So is that one. ...Oh dear.', 'It will take two weeks. It is always two weeks.', 'Measure twice, run once.'],
    incoming: ['The wall is rated for wind! That is not WIND!', 'Hard hats on! Hard hats ON!'],
    miss: ['I built it to survive exactly that. So did whoever built the field.', 'Structurally, I feel wonderful.', 'Your angle is off. I am not going to tell you which way.'],
    crash: ['That was holding up the thing that holds up the other thing!', 'I can fix it. I can fix it. I cannot fix it.', 'Eleven months. Eleven months, that staircase.'],
    hurt: ['But I am wearing the hat!'], held: ['Check your load limit! CHECK YOUR LOAD LIMIT!'],
    last: ['Nobody left to hold the ladder.'],
  },
  mage: {
    start: ['I foresaw this. I just did not like to mention it.'],
    idle: ['Seven years of study, and I mostly do parking spells.', 'This hat is a qualification.', 'I could turn him into a newt. I am on my break.', 'The stars say: move house.', 'I have read about demons. You are doing it wrong.'],
    incoming: ['Ah. This is the part I saw in the dream.', 'Now, was it "abra" first, or "cadabra"?'],
    miss: ['As the prophecy foretold: hopeless.', 'Was that a spell? It was certainly a mistake.', 'He aimed at the grass, and he still looks surprised. Fascinating.'],
    crash: ['I foresaw the first bit! Not the second bit!'],
    hurt: ['My concentration! Also my knee!'], held: ['Put me down! I have a DEGREE!'],
    last: ['I predicted this as well. I was so hoping to be wrong.'],
  },
  bombardier: {
    start: ['WHAT? IS HE HERE? WHAT?'],
    idle: ['WHAT?', 'I USED TO HAVE EYEBROWS! AND HEARING!', 'WHO CAN SMELL TOAST?', 'IF IT IS NOT SMOKING, IT IS NOT FINISHED!', 'LOVELY AND QUIET TODAY!'],
    incoming: ['OOH! IS THAT ONE OF OURS?', 'WHY IS EVERYBODY RUNNING? IS IT LUNCH?'],
    miss: ['WHAT? HAS HE THROWN IT YET?', 'MORE POWDER! THAT IS MY ADVICE FOR EVERYTHING!', 'A DUD! NO SHAME IN A DUD!'],
    crash: ['NOW THAT ONE I HEARD!'],
    hurt: ['WHO TAPPED ME ON THE SHOULDER?'], held: ['HIGHER! AND LOUDER!'],
    last: ['EVERYONE HAS GONE VERY QUIET! SAME AS ALWAYS!'],
  },
  bailiff: {
    start: ['I have a form here for everything but this.'],
    idle: ['There is a form for screaming. It is the pink one.', 'All breakages will be itemised.', 'I filed a report about the noise in the walls. It came back stamped "PIPES".', 'Two copies, please. One for us, and one for the damp.', 'I only write it down. I do not have to think about it.'],
    incoming: ['I object! I object! I OBJECT!', 'Is that thing INSURED?'],
    miss: ['Let the record show that nothing happened.', 'I shall file that one under "weather".', 'I shall put it with all the others.'],
    crash: ['My filing! Thirty years! It was in ORDER!'],
    hurt: ['Assault! And battery! And stationery!'], held: ['I will need this in writing!'],
    last: ['There is nobody left to sign for me.'],
  },
  goose: {
    start: ['Honk.'], idle: ['Honk.', 'Honk?', '(It is staring at you.)', 'Honk. Honk honk.', 'Hisssss.'],
    incoming: ['HONK! HONK! HONK!', '(It is staring at the thing in the sky. The thing in the sky looks nervous.)'],
    miss: ['Honk honk honk! (It is laughing.)', 'Honk. (Disappointed.)', 'Honk-a-honk!'], feeble: ['Honk?'], crash: ['HONK!'], hurt: ['HONK!!!'],
    loss: ['Honk... (It is already wearing their hat.)'], last: ['Honk. (It was always going to end with you and the goose.)'],
    held: ['HOOOOONK!'], fire: ['Honk! (Roast? HONK!)'], bell: ['Honk honk. (On the beat.)'],
  },
  cook: {
    start: ['Wipe your feet before you break in!'],
    idle: ['Soup in an hour. If there is still a kitchen in an hour.', 'Who has been nibbling the cheese wall?', 'You look thin, Horns. Is anybody feeding you?', 'The secret ingredient is gunpowder. Do not tell the others.', 'An army marches on its stomach. Mine rolls.'],
    incoming: ['Not the soup! Anything but the soup!', 'Get away from my kitchen, you flying dumpling!'],
    miss: ['Underdone! Send it back!', 'I have seen pancakes flipped with more menace.', 'Needs salt. And practice.'],
    crash: ['MY SOUFFLE!', 'Forty plates! We had FORTY PLATES!'],
    hurt: ['Right in the apron!'], loss: ['They never even had their pudding!'], held: ['Not without oven gloves!'],
    last: ['Twenty portions of stew, and only me to eat them.'],
  },
  jester: {
    start: ['Oh, a full house tonight! Not for long!'],
    idle: ['Is anybody laughing? No? Just the wall, then.', 'I used to collect taxes. The jokes were crueller.', 'What has two horns and no shoes? Take your time.', 'I do birthdays, weddings and sieges.', 'Tough crowd. Small, purple crowd.'],
    incoming: ['Ooh, a volunteer from the audience!', 'I did ask for a bigger entrance. This is on me.'],
    miss: ['Two stars. Lovely arc, no plot.', 'And they call ME the fool!', 'Encore! No, honestly, do exactly that again.'],
    feeble: ['A light touch. Too light. I am almost insulted.'],
    crash: ['And that is what we call bringing the house down!'],
    hurt: ['Everyone is a critic!'], held: ['Look, no strings! Oh. One hand.'],
    last: ['A one-man show! It is all I ever wanted! I hate it!'],
  },
  bard: {
    start: ['Oh, gather round and hear my song / of how this should not take us long!'],
    idle: ['What rhymes with "demon lord"? Oh: "bored". Perfect.', 'There once was a lord with a crown, / whose castle kept on falling down...', 'This next one is about a lady, and a hill.', 'I know an old tea song. Funny thing, nobody remembers who wrote it.', 'Any requests? No? Then here are nine more verses.'],
    incoming: ['It rises! It wheels! It is heading for ME! / And nothing whatever will rhyme with... oh, flee!'],
    miss: ['He flung it with all of his might, / and it landed in Tuesday. Good night!', 'Oh, woe! Oh, grief! Oh, what a shame! / He has the arm. He lacks the aim.', 'It soared! It sang! It missed the lot! / A lovely view is all he got.'],
    crash: ['That was a very percussive middle section!'],
    hurt: ['That was in the wrong KEY!'], loss: ['A sad verse! Quick, what rhymes with "haystack"?'], held: ['A high note! A VERY high note!'],
    last: ['A solo, then.'],
  },
  alchemist: {
    start: ['Oh, good! Something to test this on!'],
    idle: ['Do not drink the green one. Do not look at the green one, either.', 'It is supposed to smoke. I am fairly sure it is supposed to smoke.', 'Science is just cooking that you must not eat.', 'I had an assistant. Now I have a very clever puddle.', 'When I go, I plan to go in several colours.'],
    incoming: ['Fascinating! Nobody move! I want to see where it lands!', 'Has anyone got a jar? A BIG jar?'],
    miss: ['Hypothesis confirmed. You are bad at this.', 'Result: nothing. We shall have to repeat the experiment!', 'I will put that one down as the control.'],
    crash: ['Ooh! Do that again, but purple!'],
    hurt: ['Careful! I am mostly flammable!'], held: ['Do not shake me! I contain LIQUIDS!'],
    last: ['No witnesses. At last, the big bottle.'],
  },
  taxman: {
    start: ['Anything to declare? The golem, for instance?'],
    idle: ['There is a levy on horns now. It is per horn.', 'I take only a little each turn. You will hardly notice. You will notice.', 'Is that crown a business expense?', 'You declared four monsters. I have counted more.', 'Death and me, friend. Death and me.'],
    incoming: ['That had better be deductible.', 'Is it too late to declare it an act of God?'],
    miss: ['That grass was listed. I am adding it to your bill.', 'Monsters wasted: one. Dignity: also one.', 'A total loss. I shall allow it.'],
    crash: ['Have you any idea what this does to the property tax?'],
    hurt: ['That is tax evasion! With VIOLENCE!'], loss: ['But they owed me eleven gold!'], held: ['I am keeping the receipt for this!'],
    last: ['Let us discuss a payment plan.'],
  },
  paladin: {
    start: ['I am armoured in virtue! And also in armour!'],
    idle: ['Evil never sleeps. Nor do I. I am so very tired.', 'I polish this shield every night. It is not lonely. It is not lonely at all.', 'Repent! I have pamphlets!', 'Stand up straight, fiend. Good posture is free.', 'I do not find any of this funny.'],
    incoming: ['Behind me, everyone! Not that close behind me!', 'The light shall protect us! Any moment now!'],
    miss: ['Justice ducked! I mean, I ducked, justly!', 'Virtue has a force field. It is called distance.', 'I was ready for it! I was SO ready!'],
    feeble: ['My shield thanks you for the pat.'],
    crash: ['Be brave! It is only the floor! It is only... all of the floor!'],
    hurt: ['A scratch! On the SHIELD! No!'], held: ['I shall smite you the moment I land!'],
    last: ['The light is with me. Is anybody else?'],
  },
  reginald: {
    start: ['Behold! A fortress with legs! Do mind the legs!'],
    idle: ['Left a bit! No, the fortress, not you!', 'This bell came with the river, you know. Not a peep out of it now!', 'I shall be upon you by teatime! Do you have a teatime?', 'Funny thing. The bell has started to swing. There is no wind.', 'Nobody told me it does not have brakes.'],
    incoming: ['Full steam ahead! Wait. Backwards! Full steam BACKWARDS!', 'I say, is that chap going to stop?'],
    miss: ['You missed a castle! A moving one, I grant you, but still!', 'We are getting closer, and you are still missing! Marvellous!', 'Try shutting the other eye, old thing!'],
    feeble: ['You chipped the paint! That is going on the form!'],
    crash: ['That was the gearbox! I think! What does a gearbox look like?'],
    hurt: ['The moustache took the worst of it!'],
    last: ['Alone at the wheel! Is there a wheel? Has there ever been a wheel?'],
  },
  archmage: {
    start: ['Quietly, if you please. There are people asleep in here.'],
    idle: ['How much a thing weighs is up to me, in here.', 'Nine hundred and four. Nine hundred and four. They are all still here.', 'Everything has a price. It is a great comfort.', 'Did you hear that? On the stairs? ...No. No, it was nothing.', 'I could tell you where every one of them is. Can you say that?'],
    incoming: ['Mind the cabinets. MIND THE CABINETS!', 'Not that side! That is where the small ones are!'],
    miss: ['Thank you. Now, if everybody could be quiet again.', 'I moved the ground a little. You will find that it helps.', 'Nothing broken. Nothing lost. Good.'],
    feeble: ['One pane of glass. I shall write it down.'],
    crash: ['I had them in ORDER! They will get MUDDLED!', 'I cannot hear! I cannot hear anything over this!'],
    hurt: ['My eyeglass! No, no, leave it. See to the drawers!'],
    last: ['Everybody else has gone. That is all right. I am used to that.'],
  },
  captain: {
    start: ['You will not have her! Not the night before we SAIL!'],
    idle: ['She is a parrot.', 'All right, she said "coo" once. She is bilingual.', 'A ship in the sky! No rocks, no barnacles, and no way down!', 'Any day now! ANY day now!', 'It is REAL gold! There is just not very much of it!'],
    incoming: ['Hard to port! HARD TO... which one is port?', 'Hide the parrot! Never mind me! HIDE THE PARROT!'],
    miss: ['You missed the broadest boat in the sky!', 'Even Polly could hit that, and Polly has no arms!', 'Wide! Thank goodness. I mean, HA!'],
    feeble: ['She barely rocked!'],
    crash: ['Man overboard! Most of the BOARD overboard!'],
    hurt: ['That was me good leg! They were both me good leg!'],
    last: ['A captain goes down with his ship. There must be some other tradition.'],
  },
  king: {
    start: ['We are not at HOME!'],
    idle: ['It is a very good chair. It creaks like somebody sighing.', 'We have forty bedrooms. We have tried all of them.', 'It is an awfully big castle, for one.', 'Nobody has ever come to see us without an appointment before.', 'Is it true that you sat in a chair for a hundred years? What was the chair like?'],
    incoming: ['Guards! Oh. Yes. You threw them out.', 'Is that one yours? It is waving at us.'],
    miss: ['Oh, hard luck! Sorry. We are supposed to laugh. Ha. Ha.', 'We felt a breeze. It was rather nice.', 'Is this what you do all day? It does look fun.'],
    feeble: ['Careful. That was a wedding present. Not to us.'],
    crash: ['That was the east wing! We had plans for the east wing!'],
    hurt: ['We are not amused! We are BRUISED!'],
    loss: ['Come back! There is toast!'],
    last: ['Just us, then. It usually is.'],
  },
};

/** Little scenes for two. The first hero opens, the second answers, and so on. */
/** land: only said in that part of the world. */
export const EXCHANGES: { a?: FoeKind; b?: FoeKind; land?: number; lines: string[] }[] = [
  { a: 'squire', b: 'bailiff', land: 0, lines: ['Sir? What is in the walls?', 'Form nine.', 'What does form nine say?', 'It says "do not ask".'] },
  { a: 'squire', b: 'knight', lines: ['Have you ever won one of these, sir?', 'Define "won".'] },
  { a: 'squire', b: 'mage', lines: ['Can you really see the future?', 'Yes.', 'Am I in it?', 'Briefly.'] },
  { a: 'knight', b: 'archer', lines: ['Real warriors fight up close.', 'Real warriors keep all their teeth.'] },
  { a: 'engineer', b: 'cook', lines: ['Why is this wall made of cheese?', 'Because you ate the last one.'] },
  { a: 'engineer', b: 'alchemist', lines: ['Is that flask safe?', 'It is safe from me.', 'That is not what I asked.'] },
  { a: 'bard', b: 'knight', lines: ['I wrote a ballad about you!', 'Is it heroic?', 'It is short.'] },
  { a: 'bard', b: 'jester', lines: ['We should do a double act.', 'We are. He is throwing things at it.'] },
  { a: 'jester', b: 'taxman', lines: ['Why did the tax man cross the road?', 'To charge the toll.', '...Yes. That is the actual answer.'] },
  { a: 'taxman', b: 'cook', lines: ['Has this soup been declared?', 'This soup is about to be worn.'] },
  { a: 'priest', b: 'alchemist', lines: ['Have you ever considered faith?', 'I tried it. It would not dissolve.'] },
  { a: 'priest', b: 'knight', lines: ['Shall I bless your armour?', 'Could you bless the hinges?'] },
  { a: 'paladin', b: 'jester', lines: ['Evil is no laughing matter.', 'Have you seen his little cape?', '...It is a very small cape.'] },
  { a: 'paladin', b: 'squire', lines: ['Stay behind me, child.', 'I am forty-three.'] },
  { a: 'bombardier', b: 'bailiff', lines: ['FIRE!', 'You need a permit for that.', 'WHAT?', 'A PERMIT!', 'WHAT?'] },
  { a: 'bombardier', b: 'bard', lines: ['LOVELY TUNE!', 'I have not started yet.'] },
  { a: 'archer', b: 'mage', lines: ['I bet I could hit his crown from here.', 'I already know how this bet ends.'] },
  { b: 'goose', lines: ['Who let the goose up here?', 'Honk.', 'I am so sorry. Madam.'] },
  { a: 'goose', lines: ['Honk?', 'I am not emotionally ready for this goose.'] },
  { land: 0, lines: ['Do you ever hear it? In the wall?', 'No.', 'I have not said what.'] },
  { lines: ['What did the Lady do, exactly?', 'She died.', 'Before that.', '...Nobody ever says.'] },
  { land: 0, lines: ['He has brought a golem.', 'We have plenty of golems.', 'Yes. I think that is why he has brought it.'] },
  { lines: ['They say that he feels nothing at all.', 'He looks sorry to me.', 'Do not tell me that. I have to shoot at him.'] },
  { lines: ['I miss my bed.', 'Your bed went past the window a minute ago.'] },
  { lines: ['Whose turn is it to be brave?', 'I did Tuesday.'] },
  { lines: ['Do the ones he throws out get hurt?', 'They all got up again. I counted.', 'So why is everybody so frightened of him?', '...I do not know. I was told to be.'] },
  { land: 1, lines: ['Shh! There is a fine!', 'The roof has just come off.', 'QUIETLY!'] },
  { land: 1, lines: ['My nan is in one of these drawers.', 'Which one?', 'They would not tell me. I only work here.'] },
  { land: 1, lines: ['Number forty is crying again.', 'Did you write it down?', 'I sang to her a bit.', '...I did not hear that.'] },
  { land: 1, lines: ['Why is it kept so cold?', 'So that nothing changes.', 'I have changed. I have changed a LOT.'] },
  { a: 'bailiff', land: 1, lines: ['One hundred and nine. One hundred and ten.', 'What are you counting?', 'People.', 'Oh. I thought it was sheep.'] },
  { land: 3, lines: ['What time is it?', 'Ten past nine.', 'It was ten past nine when I got here.', 'Yes. It is a very long shift.'] },
  { land: 3, lines: ['Are you crying?', 'It is left over from noon.', 'What about the other eye?', '...That one is mine.'] },
  { land: 3, lines: ['My brother is on the chapel list.', 'What number is he?', 'Two hundred and twelve.', 'Mine is two hundred and thirteen.'] },
  { land: 3, lines: ['He asked me if I was cold.', 'Who did?', 'Him. The demon.', '...ARE you cold?'] },
  { land: 3, lines: ['His Majesty said good morning to me.', 'He says it to everybody.', 'He asked after my knee.'] },
  { lines: ['Do you smell slime?', 'I was hoping that was slime.'] },
];

/** What people shout once they are outside, on their feet, and on their way home. */
export const FLEE: string[] = [
  'I am fine! I am going HOME!', 'Not a scratch! Not staying, either!', 'My mother was RIGHT about this job!', 'I resign! Does that count? I RESIGN!',
  'Wait for me! WAIT FOR ME!', 'Everybody out? Is that everybody?', 'My soup is still in there!', 'All in one piece! All of me is leaving!',
  'He said to bring a coat! Why did I not bring a COAT?', 'I landed on my feet! Eventually!', 'Which way is the village? ANY village!', 'I am telling EVERYBODY about this!',
];
/** And when they come back with the rest of it. */
export const SECOND: Partial<Record<FoeKind, string>> = {
  reginald: 'It is a good deal TALLER now! I am not at all sure that I like it!',
  archmage: 'There. Everything back where it goes. Now will you please be QUIET?',
  captain: 'She is NOT a wreck! She is only having a rest! We sail in the MORNING!',
  king: 'Go AWAY! You will wake her UP!',
};
/** Half beaten, on the way to fetch the other half. */
export const ENCORE: Partial<Record<FoeKind, string[]>> = {
  reginald: ['UP! Everybody UP! We are not finished!', 'It is only the TOP that fell off! Pick it up! Pick it UP!'],
  captain: ['She is only LEANING! Pass me up those trestles!', 'Nobody look at the paint! The paint is SUPPOSED to do that!'],
  archmage: ['No. No, no. Put it BACK. Put them all BACK!', 'Nobody leaves! I have not finished counting!'],
  king: ['We are going to go and tell HER about you!', 'Leave us ALONE! We have got to go and TELL her!'],
};

/** What the monsters shout as they go. */
export const CRIES: Record<MonsterKind, string[]> = {
  slime: ['Gloop!', 'GLOOOOOP!', 'Gloop? ...Gloop.'],
  imp: ['Best! Day! EVER!', 'Tell my pillow I love iiiit!', 'I am going to be a CRATER!', 'Watch me! Are you watching? WATCH ME!'],
  ghost: ['Hmm hm HMMMM!', '(It is humming. Quite fast.)'],
  golem: ['Stand away from the wall, please.', 'For you, my lord.', 'I beg your pardon, sirs.', 'Mind your heads.'],
  bat: ['I can see EVERYTHING! It is all getting CLOSER!', 'Eyes shut, ears open, here we goooo!'],
  cinder: ['Is anybody cold? You will not be!', 'Warm regards!'],
  frost: ['Chill out!', 'Brr. Brrr! BRRRRR!'],
  zapp: ['Bzzt! Hello! BZZT!', 'Does anyone need a jump start?'],
  gulp: ['I had such a small breakfast.', 'Is all of that for me?'],
  mole: ['Wrong way! The ground is DOWN there!', 'Hard hat? Check. Regrets? Several.'],
  bones: ['I have got a bad feeling in my... all of me.', 'No body, no worries!'],
  mimic: ['Ooh! A snack! A big, SHINY snack!', 'I am only a harmless chest! With a run-up!'],
};

/** Lord Gloam, on the ground. The more of his heart he has back, the more there is to hear in it. */
export const LORD = {
  kill: [
    ['Mind the step, {NAME}.', 'That is one more outside.', 'I hope that you brought your coat, {NAME}.', 'Good evening, {NAME}.', 'Ought I to have felt something, just then?'],
    ['OUT! All of you, OUT!', 'You could HEAR them, {NAME}!', 'Go HOME, {NAME}! Go home and TELL somebody!'],
    ['Are you all right, {NAME}? Is anything broken?', 'Mind the edge, {NAME}! Mind the EDGE!', 'Did somebody catch {NAME}?', 'Go home, {NAME}. Hold on to the rail.'],
    ['Oh, WELL bounced, {NAME}!', 'Sorry, {NAME}! It WAS funny, though!', 'Go home and tell them, {NAME}! Do the voices!'],
  ],
  miss: [
    ['That was a field. I am sorry, field.', 'I used to be better at this.', 'Grudge? Are you all right over there?'],
    ['Stop LAUGHING! There are people in there!', 'AGAIN!', 'I will do it ONE STONE AT A TIME, then!'],
    ['Come back! All of you, where I can see you!', 'What if we never hit it? What if it hits US?', 'Is everybody still here? One. Two.'],
    ['Ha! That was TERRIBLE!', 'Did you see that? Nobody saw that. Good.', 'I meant to do that. I did not mean to do that.'],
  ],
  crash: [
    ['Can you hear them? They have stopped.', 'There. They will have some air now.', 'It looked a good deal more solid than it was.'],
    ['And the NEXT one!', 'That was somebody\'s BACK you were leaning on!'],
    ['Stand BACK! All of you, stand well back!', 'It is a good deal louder than it was. Has it always been that loud?'],
    ['Grudge! Grudge, did you SEE that?', 'It goes all the way DOWN! Do it again!'],
  ],
  boss: {
    reginald: ['There are nine of them in there. I counted, last night.'],
    captain: ['You can still tell them. You only have to finish the sentence.'],
    king: ['I know that you are in. I always was.'],
  } as Partial<Record<FoeKind, string[]>>,
};

export const linesFor = (kind: FoeKind, mood: Mood): string[] => VOICES[kind][mood] ?? COMMON[mood];
/** How each hero sounds: the pitch of their babble in hertz. */
export const PITCH: Record<FoeKind, number> = {
  squire: 520, knight: 210, archer: 400, priest: 330, engineer: 280, mage: 300, bombardier: 180, bailiff: 240, goose: 640, cook: 260, jester: 580, bard: 440,
  alchemist: 480, taxman: 230, paladin: 250, reginald: 130, archmage: 170, captain: 120, king: 150,
};
