import type { Say } from './talkTypes.ts';
import type { Townsperson } from './types.ts';

/**
 * What people of the twelve large towns say of a player's name, title, purse
 * and boat, and of what is held up beside them (task 5.104). It joins what each
 * of them says already (`says`), and is written by the same rules
 * (`packages/content/README.md`, "Writing for people").
 */

/** A purse with next to nothing in it, and some that one notices from outside. */
const EMPTY = { number: { of: 'coins', least: 0, most: 40 } } as const;
const full = (least: number) => ({ number: { of: 'coins', least } }) as const;
const COLD_PURSE = 200_000;
const DEEP_PURSE = 1_000_000;

export const NOTICED: Readonly<Record<string, readonly Say[]>> = {
  // ------------------------------------------------------------ Lanternquay
  hattie: [
    {
      when: { boat: 'rowboat' },
      line: 'That is my rowboat you came in. She tells me everything. You apologised to a buoy.',
    },
    {
      when: { boat: 'garden-shed' },
      line: 'You came in a shed. I have looked for the word for what I feel. There is none. It floats, though.',
    },
    {
      when: full(DEEP_PURSE),
      line: 'I can hear that purse from here. It creaks. It wants a good oak knee in it, and so will you.',
    },
  ],
  petra: [
    {
      when: { holding: { rarity: 'legendary' } },
      greet: 'Put that DOWN. Gently.',
      line: 'I have a price for that, and I do not want to say it out loud. My sister has ears like a bat.',
    },
    {
      when: EMPTY,
      line: 'That purse has nothing in it but the lining. Fish are free, you know. I am the one who pays.',
    },
  ],
  ambrose: [
    {
      when: { holding: { special: 'any' } },
      greet: 'Do not move. Either of you.',
      line: 'Turn it to the window. A little more. I have no pencil on me. I ALWAYS have a pencil on me.',
    },
  ],
  cuthbert: [
    {
      when: { name: { least: 10 } },
      line: '{name}. It took two lines in the harbour book. They asked for a third, and I said yes.',
    },
    {
      when: { name: { least: 1, most: 9 } },
      line: '{name}. That fits in the harbour book with room to spare. I put a small anchor after it.',
    },
    {
      when: { title: 'any' },
      line: 'I read your title as you came round the corner. I would have stood up, only I was standing.',
    },
  ],
  bascombe: [
    {
      when: { title: 'old-stick' },
      line: 'You wear it, then. Old Stick. My father was called worse, and he had earned that too.',
    },
    {
      when: { holding: { rarity: 'epic' } },
      greet: 'Hm. That is a fish.',
      line: 'I have seen one of those before, in sixty years. It was going the other way.',
    },
  ],
  pip: [
    {
      when: { holding: { fish: 'dock-sprat' } },
      greet: 'That one is MY size!',
      line: 'Nobody ever holds up a sprat. Look at it. It has gone all tall.',
    },
  ],
  morwen: [
    {
      when: { number: { of: 'level', least: 200 } },
      line: 'I have seen you come home more often than anybody. I stopped counting. I did not stop looking.',
    },
  ],
  // ------------------------------------------------------------ Coral Steps
  marisol: [
    {
      when: { holding: { special: 'shiny' } },
      greet: 'Is it meant to do that?',
      line: 'I can weigh it, or I can look at it. Not both. Give me a moment. I am still looking.',
    },
    {
      when: full(COLD_PURSE),
      line: 'With that purse you lean to the left. Swap hands now and then. My scale has the same trouble.',
    },
  ],
  corin: [
    {
      when: { holding: { special: 'coat' } },
      greet: 'Who did your fish?',
      line: 'Whoever painted that has not signed it. I looked on the other side. Quite right. Nor do I.',
    },
  ],
  tobias: [
    {
      when: { title: 'any' },
      line: 'A title! I sign with a small bird, for Wren. People ask whether it is a duck.',
    },
  ],
  fig: [
    {
      when: { holding: { rarity: 'common' } },
      greet: 'Can I measure it?',
      line: 'It would fit in the little toe, lying down. Do not worry. I only thought it. It is still yours.',
    },
  ],
  theodora: [
    {
      when: { name: { least: 7 } },
      line: '{name}. I held the line against it. It leans a little towards the end. Most of them do.',
    },
    {
      when: { name: { least: 1, most: 6 } },
      line: '{name}. I held the line against it. Quite straight. It is too short to do anything else.',
    },
  ],
  // ------------------------------------------------------------ Mistmere Fen
  philomena: [
    {
      when: { name: { least: 1 } },
      line: '{name}. I knew one of that name, in the east lane. Drowned. A lovely voice. It is not you, is it?',
    },
  ],
  posset: [
    {
      when: { holding: { rarity: 'common' } },
      greet: 'Is that one for the pot?',
      line: 'No. I can see that you have only just met. Sit down, the both of you.',
    },
    {
      when: EMPTY,
      line: 'You have the look of somebody who bought bait and not lunch. There is soup. There is always soup.',
    },
  ],
  jory: [
    {
      when: { rod: 'ferrypole-rod' },
      line: 'You hold it as my father did. He always looked as though it had just said something, too.',
    },
  ],
  wick: [
    {
      when: { title: 'still-up' },
      line: 'Still Up. So am I. There ought to be a word for two of us. I think that the word is "late".',
    },
  ],
  osbert: [
    {
      when: { name: { least: 1 } },
      line: '{name}. I practised it on the way here. It is a good one to shout from a punt.',
    },
  ],
  linnet: [
    {
      when: { holding: { rarity: 'rare' } },
      greet: 'Hold it to the light.',
      line: 'There is a crack, just there. I could mend that. Oh. That is its mouth. I beg its pardon.',
    },
  ],
  // ------------------------------------------------------------ Emberjaw Caldera
  tam: [
    {
      when: { boat: 'bathtub' },
      line: 'You came in a BATH? In a sea as warm as soup? So which side of it is the bath?',
    },
  ],
  maud: [
    {
      when: { holding: { rarity: 'epic' } },
      greet: 'I will not smoke THAT.',
      line: 'One breath, and it would be supper, and I should never forgive either of us. Put it away.',
    },
  ],
  barnaby: [
    {
      when: { number: { of: 'level', least: 100 } },
      line: 'You walk like somebody who has put a great many things to sleep. Softly, and a bit sorry about it.',
    },
  ],
  fergus: [
    {
      when: { name: { least: 1 } },
      line: "{name}. I had it on an envelope. I still have most of it. The end went with somebody's toast.",
    },
  ],
  posy: [
    {
      when: { holding: { rarity: 'uncommon' } },
      greet: 'How many teeth has it?',
      line: 'Nobody ever knows. They hold it up, they tell me the weight, and they have never once looked.',
    },
  ],
  ysolt: [
    {
      when: full(COLD_PURSE),
      line: 'All that gold, in cloth. Gold wants a box, and a box wants a good hinge. I am only saying.',
    },
  ],
  // ------------------------------------------------------------ Frostspire Reach
  ulla: [
    {
      when: { holding: { area: 'emberjaw-caldera' } },
      greet: 'Is that thing WARM?',
      line: 'Not one step nearer. It comes from the fire, and it is proud of it. I can tell by the eyes.',
    },
  ],
  torvald: [
    {
      when: { name: { least: 1 } },
      line: '{name}. The dogs know it. They have had it on a parcel. They liked the middle of it best.',
    },
  ],
  halvard: [
    {
      when: full(COLD_PURSE),
      line: 'Keep a purse like that inside your coat. Not for thieves. The coins get so cold that they ring.',
    },
  ],
  dagny: [
    {
      when: { holding: { rarity: 'rare' } },
      greet: 'I have heard that one.',
      line: 'It went by on Tuesday. It sounded lower then. It must have been further down.',
    },
  ],
  bolt: [
    {
      when: { title: 'any' },
      line: 'You have a title. I have mine from my father, who was a shovel. One has to live up to it.',
    },
  ],
  // ------------------------------------------------------------ Lashings
  jethro: [
    {
      when: full(COLD_PURSE),
      greet: 'Oh. I saw that purse.',
      line: 'I looked in, and I had to sit down. I have never felt so poor, or so hopeful. Make me an offer.',
    },
    {
      when: EMPTY,
      line: 'I looked into your purse. It is as empty as I am. We should sit down together somewhere.',
    },
  ],
  wren: [
    {
      when: { boat: 'rowboat' },
      line: 'You came in ONE ship? We have eleven. What do you stand on when it sinks?',
    },
  ],
  nettie: [
    {
      when: { holding: { rarity: 'legendary' } },
      greet: 'Not in my pot.',
      line: 'That is too good for soup. I never thought that I would say it. The pot heard me, too.',
    },
  ],
  dot: [
    {
      when: { title: 'overdue-1' },
      line: 'Late. It suits you. It took me a whole life to get that one, and I had to finish it first.',
    },
  ],
  tully: [
    {
      when: { boat: 'barrel-raft' },
      line: 'Four barrels and a shirt, and I cannot see one nail. I could weep. I have been to look twice.',
    },
  ],
  // ------------------------------------------------------------ Swelter
  henna: [
    {
      when: { boat: 'blown-umbrella' },
      line: 'You came in an umbrella, upside down. All my life I have waited for somebody to get it that wrong.',
    },
  ],
  leopold: [
    {
      when: full(COLD_PURSE),
      line: 'Coins do not take up any water. I tried. That purse is the driest thing in the whole town.',
    },
  ],
  tuppence: [
    {
      when: { name: { least: 1 } },
      line: '{name}. Is it {name}? {name}. (The town writes it down, all three times.)',
    },
  ],
  calliope: [
    {
      when: { holding: { special: 'shiny' } },
      greet: 'Shake it. Gently.',
      line: 'Nothing. I had my ear right against it. No, wait. There. It was only embarrassed.',
    },
  ],
  // ------------------------------------------------------------ Stormcrown Isles
  hepzibah: [
    {
      when: { title: 'counted-to-seven' },
      line: 'You wear it. People will ask you what comes after seven. Look at the wall, and say nothing.',
    },
  ],
  ferdinand: [
    {
      when: { name: { least: 1 } },
      line: '{name}. I knew that you would come. I shall know it all day, and put it down for yesterday.',
    },
  ],
  tabitha: [
    {
      when: { holding: { special: 'any' } },
      greet: 'Look at that COLOUR.',
      line: 'And nobody made it wear yellow. I am going to think about that fish tonight.',
    },
  ],
  magnus: [
    {
      when: { holding: { rarity: 'rare' } },
      greet: 'THAT IS A GOOD ONE!',
      line: 'I SAID, THAT IS A GOOD ONE! I did whisper it first. Nobody ever knows that I whispered it first.',
    },
  ],
  hugh: [
    {
      when: { title: 'any' },
      line: 'I should screw that title down, if I were you. The wind had a hat today, and it was tied on.',
    },
  ],
  // ------------------------------------------------------------ the Sunken Choir
  percival: [
    {
      when: { name: { least: 1 } },
      line: '{name}. I shall remember that. If it comes while you are out, I will say that you were here.',
    },
  ],
  compline: [
    {
      when: { number: { of: 'level', least: 120 } },
      line: 'You hardly drip any more when you come in. One learns it. I still put the pillow out.',
    },
  ],
  honora: [
    {
      when: full(COLD_PURSE),
      line: 'Under the bed with that purse, dear, not under the pillow. You would get up quite crooked.',
    },
  ],
  lambert: [
    {
      when: { boat: 'pipe-organ' },
      line: 'You came in the organ. I heard you from up here, and I had a cork in each ear. I always have.',
    },
  ],
  keel: [
    {
      when: { holding: { rarity: 'common' } },
      greet: 'Oh, do not hold it up.',
      line: 'Now I have seen its face. I shall have to weigh it with my eyes shut, and I am sorry already.',
    },
  ],
  // ------------------------------------------------------------ the Godsdeep
  nought: [
    {
      when: { number: { of: 'level', least: 100 } },
      line: 'Level {n}. A number that only goes one way. May I have it for my page? It will not last, I know.',
    },
  ],
  plumb: [
    {
      when: { holding: { rarity: 'uncommon' } },
      greet: 'Hold it by the tail.',
      line: 'Let it hang. There. Dead straight. That is more than I can say for you, or for this deck.',
    },
  ],
  weir: [
    {
      when: full(COLD_PURSE),
      line: 'With that you could buy me a drink every night until I am dead. I only mention it. I was down there.',
    },
  ],
  wilhelmina: [
    {
      when: { name: { least: 1 } },
      line: '{name}. I say the names out loud as I let the post down. Yours will sound well, going under.',
    },
  ],
  thomasina: [
    {
      when: { title: 'any' },
      line: 'A title wants hanging up at night, or it creases. There is a hook by the door. I ironed the hook.',
    },
  ],
  // ------------------------------------------------------------ Old Daylight
  hannibal: [
    {
      when: { boat: 'rib-boat' },
      line: 'You came in THAT? Past all of these? They have said nothing. They only looked at it for a long time.',
    },
  ],
  osgood: [
    {
      when: { title: 'any' },
      line: 'A title is a hat that one says. I could hold it for you. No? People are like that about hats, too.',
    },
  ],
  faith: [
    {
      when: { holding: { area: 'old-daylight' } },
      greet: 'That one again, dear?',
      line: 'It has been caught since before there was a word for it. Look at its face. It had hoped for a change.',
    },
  ],
  lavinia: [
    {
      when: { holding: { rarity: 'common' } },
      greet: 'It has no legs.',
      line: 'How restful. I could do that one in an afternoon. I should never forgive myself.',
    },
  ],
  greatness: [
    {
      when: { name: { least: 8 } },
      line: '{name}? That is longer than I am. You must get very tired, carrying it about.',
    },
    {
      when: { name: { least: 1, most: 7 } },
      line: '{name}. Short. I like that in a person. I like it best in the whole of a person.',
    },
  ],
  // ------------------------------------------------------------ the Dangles
  prudence: [
    {
      when: full(COLD_PURSE),
      line: 'A heavy purse! At last, somebody who listens. Put it in your left boot when you cross over.',
    },
    {
      when: EMPTY,
      line: 'There is nothing in that purse at all. How do you stay DOWN? Do not laugh. I am asking.',
    },
  ],
  evander: [
    {
      when: { name: { least: 1 } },
      line: '{name}. I shout the name, and then I let go. Yours will carry. It has a good edge to it.',
    },
  ],
  gethin: [
    {
      when: { boat: 'lost-cloud' },
      line: 'You have the cloud out. It follows you like a thing that has been called by its name. That is good.',
    },
  ],
  stopover: [
    {
      when: { boat: 'swan-pedalo' },
      line: 'There is a swan by your landing. I have said good morning to it four times. That is swans for you.',
    },
  ],
};

/** A person with what they notice of whoever comes, besides what they say anyway. */
export function withNoticed(person: Townsperson): Townsperson {
  const own = NOTICED[person.id];
  return own ? { ...person, says: [...(person.says ?? []), ...own] } : person;
}
