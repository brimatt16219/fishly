import type { HaggleRules } from '../../crewTypes.ts';
import { aboard, at } from './steps.ts';

/**
 * Jethro Knockdown's barrow (task 5.116.3), on the square of Lashings. Everything has
 * a worth, near what it costs elsewhere. His first price goes by one's purse, the least
 * he takes does not, and what he can stand is drawn once for each barrow and saved, so
 * that going away and coming back changes nothing (`packages/shared/src/haggle.ts`).
 */
export const HAGGLE: HaggleRules = {
  seller: 'jethro',
  place: { ...at(aboard('barrow', 'square', -0.8, -9.6)), reach: 2, label: 'Haggle' },
  wares: 3,
  hours: 8,
  goods: [
    {
      id: 'crusts',
      name: 'Bread, Pre-Owned',
      pitch: 'One owner. He only ever looked at it.',
      gives: { kind: 'bait', id: 'bread-crust', count: 60 },
      worth: 60,
    },
    {
      id: 'shrimps',
      name: 'A Family of Shrimps',
      pitch: 'They have asked to stay together. I could not split them. I could split them.',
      gives: { kind: 'bait', id: 'shore-shrimp', count: 50 },
      worth: 150,
    },
    {
      id: 'crabs',
      name: 'Crabs Without Coats',
      pitch: 'Peeled by hand. Theirs, mostly.',
      gives: { kind: 'bait', id: 'peeler-crab', count: 40 },
      worth: 200,
      level: 3,
    },
    {
      id: 'grubs',
      name: 'Candles That Crawl',
      pitch: 'You will never be in the dark. You will be in the damp. That I cannot help.',
      gives: { kind: 'bait', id: 'glow-grub', count: 40 },
      worth: 280,
      level: 5,
    },
    {
      id: 'minnows',
      name: "Queen's Silver",
      pitch: 'From a very good house. They were in the pond of it.',
      gives: { kind: 'bait', id: 'silver-minnow', count: 40 },
      worth: 360,
      level: 7,
    },
    {
      id: 'roe',
      name: 'Pearls, Salted',
      pitch: 'You may call it roe. I call it pearls, and I charge you for roe.',
      gives: { kind: 'bait', id: 'salted-roe', count: 50 },
      worth: 400,
      level: 8,
    },
    {
      id: 'twine',
      name: 'Rope, Slightly Short',
      pitch: 'It was one rope. Now it is three, and every one of them is a bargain.',
      gives: { kind: 'stock', id: 'tarred-twine', count: 3 },
      worth: 1_080,
      level: 7,
    },
    {
      id: 'oak',
      name: 'Half a Warship',
      pitch: 'The other half is still in the water. You could go and fetch it. It is included.',
      gives: { kind: 'stock', id: 'sea-oak', count: 3 },
      worth: 1_080,
      level: 7,
    },
    {
      id: 'nails',
      name: 'What Tully Must Not See',
      pitch: 'Keep your voice down. Copper. Two of them. I never sold you these.',
      gives: { kind: 'stock', id: 'copper-nail', count: 3 },
      worth: 1_320,
      level: 10,
    },
    {
      id: 'sail',
      name: 'A Sail, Well Aired',
      pitch: 'Those are not holes. That is where the wind has been.',
      gives: { kind: 'stock', id: 'torn-sailcloth', count: 3 },
      worth: 1_320,
      level: 10,
    },
    {
      id: 'goldleaf',
      name: 'Gold, by the Bucket',
      pitch: 'Gold on the outside. What do you want with the inside of gold?',
      gives: { kind: 'bait', id: 'goldleaf-minnow', count: 40 },
      worth: 720,
      level: 15,
    },
    {
      id: 'leeches',
      name: 'A Doctor, in Pieces',
      pitch: 'They will see you now. Do not put your hand in until you have paid.',
      gives: { kind: 'bait', id: 'bloodmoon-leech', count: 40 },
      worth: 1_000,
      level: 18,
    },
    {
      id: 'amber',
      name: "My Grandmother's Eye",
      pitch: 'Glass? It is AMBER. She had it from the harbour. She sees you from in there.',
      gives: { kind: 'stock', id: 'harbour-amber', count: 1 },
      worth: 3_000,
      level: 12,
    },
    {
      id: 'reeds',
      name: 'Musical Instruments',
      pitch: 'They sing in the wind. They do not know any songs. It is only fair to say so.',
      gives: { kind: 'stock', id: 'singing-reed', count: 3 },
      worth: 3_840,
      level: 45,
    },
    {
      id: 'iron',
      name: 'A Piece of the Sky',
      pitch:
        'It fell on my cousin. He has been very good about it, and he would like it to go to somebody nice.',
      gives: { kind: 'stock', id: 'star-iron', count: 1 },
      worth: 3_600,
      level: 25,
    },
    {
      id: 'silver',
      name: 'Spoons of the Drowned',
      pitch: 'They want them back, so I would not stir near water.',
      gives: { kind: 'stock', id: 'drowned-silver', count: 1 },
      worth: 10_800,
      level: 50,
    },
    {
      id: 'bones',
      name: "Giant's Toothpicks",
      pitch: 'Used. But think by whom.',
      gives: { kind: 'stock', id: 'bone-splinter', count: 3 },
      worth: 5_040,
      level: 95,
    },
    {
      id: 'ice',
      name: 'Water, Guaranteed Dry',
      pitch:
        'Ninety thousand years without melting. If it melts now, that will be your warm hands.',
      gives: { kind: 'stock', id: 'old-ice', count: 3 },
      worth: 5_040,
      level: 95,
    },
  ],
  opens: { first: 1.4, full: 2.2, purse: 40 },
  floor: [0.8, 0.95],
  patience: [5, 8],
  near: 0.95,
  offers: [
    {
      id: 'polite',
      label: 'Would you take {n}?',
      share: 0.88,
      gives: 0.65,
      hurts: 1,
      answers: [
        'That I can laugh at. Look, I am laughing. I will come to meet you. Not all the way. My foot.',
        'You have a kind face, and it is robbing me. A little less, then, for the face.',
        'My wife will ask what I got for it. I shall have to say it loudly from another room.',
        'I paid more for it myself. I did not, but I like to think that I would have.',
      ],
    },
    {
      id: 'cheeky',
      label: 'What about {n}?',
      share: 0.7,
      gives: 0.55,
      hurts: 2,
      answers: [
        'Ow. No, go on. I was going to sit down anyway.',
        'I have five children. I have three children. I have a cat, and she is LOOKING at me.',
        'At that price I would have to be you, and you would have to be ashamed.',
        'Say it again, but slower, and turn away while you say it.',
      ],
    },
    {
      id: 'rude',
      label: 'It is worth {n}.',
      share: 0.45,
      gives: 0.42,
      hurts: 4,
      answers: [
        'You have said that in front of the GOODS.',
        'I am not angry. I am putting my hat on, and taking it off again. That is how not angry I am.',
        'My mother sold off this barrow. Give me a moment. She is well. I only wanted you to think of her.',
      ],
    },
  ],
  leaves: {
    share: 0.1,
    calls: [
      'Wait! Wait. Come back. I like you. I have always liked you. Look what I am doing to the price.',
      'And you would leave me here with it? Alone? With the price like THIS?',
      'Not that way, it is slippery. This way it is cheaper.',
    ],
    lets: 'Then go. Go! I shall watch you as far as the bridge, and I shall not wave.',
  },
  looks: [
    {
      least: 40,
      words: 'What a purse. No, I was looking at the stitching. For you I have a special price.',
    },
    {
      least: 12,
      words: 'Somebody has been doing well. I say it without any bitterness whatsoever.',
    },
    { least: 3, words: 'An honest purse. Neither fat nor thin. We shall both suffer equally.' },
    { least: 1, words: 'It is light, but you carry it nicely. I shall be gentle.' },
    {
      least: 0,
      words: 'I can see right through to the other side of that purse. Hold on to it. It is windy.',
    },
  ],
  offended: [
    'That is IT. I am covering the barrow. You may look at the cloth. The cloth is free.',
    'We are strangers. I shall sell to the gull before I sell to you. Come back when I have forgotten.',
  ],
  sold: {
    dear: [
      'Sold! A pleasure. You did not say one word against it. Are you quite well?',
      'Sold! I have been ready to shout at you for an hour. Now I do not know what to do with my hands.',
    ],
    fair: [
      'Sold. We have both been robbed, and that is what I call an honest trade.',
      'Sold! Shake hands. Count your fingers. I shall count mine.',
    ],
    steal: [
      'Take it. Take it! You are godparent to the youngest. He bites. He has it from me.',
      'Sold, and I am ruined. Where did you learn that? Come to supper. Bring your own chair, I have sold ours.',
    ],
  },
  bargain: 0.06,
};
