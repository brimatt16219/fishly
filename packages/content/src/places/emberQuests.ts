import { emberjaw } from '../caldera.ts';
import { SAND } from '../maps/rows.ts';
import type { Bobber, HiddenPlace, Quest, Rod } from '../types.ts';
import { BEDS_GROUND, CINDERBLOOM_AT, OWN_BED_AT } from './cinderbloomBeds.ts';
import { GLASSWRACK_AT, WRACK_GROUND } from './glasswrack.ts';
import { BLUFF, KITEHOOK_AT } from './kitehookBluff.ts';

const round = (metres: number): number => Math.round(metres * 100) / 100;
const at = (middle: { x: number; z: number }, x: number, z: number) => ({
  x: round(middle.x + x),
  z: round(middle.z + z),
});

/** What is asked for on the Ember Isles, by the rules of `quests.ts`. */
export const EMBER_QUESTS: readonly Quest[] = [
  {
    // From its end on a bobber costs a third at the kiln (`glasswrackKiln.ts`).
    id: 'a-coal-that-kept',
    name: 'A Coal That Kept',
    kind: 'errand',
    giver: 'lettice',
    ask: [
      'My fire is driftwood, and it eats like a horse. That is what you pay for when you blow glass here.',
      'What it wants is a coal that has never gone out. They have a heap of those at Emberjaw, west of here.',
      'Bring me one, and it stays in for you. Your glass would cost you a third of what it does now.',
    ],
    steps: [
      {
        goal: 'Find a live coal on the shore of Emberjaw',
        waiting:
          'They tip out the forge on the beach, not far from the dock. One in the heap is still glowing.',
        task: {
          by: 'find',
          label: 'Take the coal',
          model: 'live-coal',
          reach: 1.9,
          spots: [{ id: 'heap', ...emberjaw(6, 37.4), y: SAND, turn: 30 }],
          reads: [
            'It is as warm as an egg, and it ticks. You put it in your tin, with some ash for company.',
          ],
        },
      },
      {
        goal: 'Bring the coal to Lettice Gaffer',
        task: {
          by: 'talk',
          person: 'lettice',
          lines: [
            'Oh, you beauty. Not you. Well, you as well. Look how it takes to the draught!',
            'That is your coal, and it stays in. From now on you pay for the sand and my knees, and no more.',
          ],
        },
      },
    ],
    prize: { coins: 1200, xp: 2200 },
  },
  {
    // Clears the player's own bed, for good (`cinderbloom.ts`).
    id: 'room-for-one-more',
    name: 'Room for One More',
    kind: 'errand',
    giver: 'fennimore',
    ask: [
      'There is one bed by the pool that I never got round to. It could be yours, if you do not mind your hands.',
      'It is full of clinker, that is all. Lumps that went cold. Nothing grows next to something that has given up.',
    ],
    steps: [
      {
        goal: 'Lift the clinker out of the bed by the pool',
        waiting:
          'The one with the pale kerb and the slate. Three lumps. They look worse than they are.',
        task: {
          by: 'find',
          label: 'Lift out the clinker',
          // The lumps lie in the bed from the first, so the page draws them there (`cinderbloom/OwnBed.ts`).
          reach: 2.3,
          spots: [
            {
              id: 'near',
              ...at(CINDERBLOOM_AT, OWN_BED_AT.x - 0.5, OWN_BED_AT.z + 0.45),
              y: BEDS_GROUND + 0.14,
              turn: 20,
            },
            {
              id: 'middle',
              ...at(CINDERBLOOM_AT, OWN_BED_AT.x + 0.1, OWN_BED_AT.z - 0.1),
              y: BEDS_GROUND + 0.14,
              turn: 140,
            },
            {
              id: 'far',
              ...at(CINDERBLOOM_AT, OWN_BED_AT.x + 0.55, OWN_BED_AT.z - 0.55),
              y: BEDS_GROUND + 0.14,
              turn: 260,
            },
          ],
        },
      },
      {
        goal: 'Tell Fennimore Tilth that the bed is clear',
        task: {
          by: 'talk',
          person: 'fennimore',
          lines: [
            'Well. There is a bed under there after all. I will write your name on the slate, when I find the chalk.',
            'Now give it a scale. Any fish in your bag has a loose one, and will not miss it. Then go and do other things.',
          ],
        },
      },
    ],
    prize: { coins: 500, xp: 1200 },
  },
  {
    id: 'three-callers',
    name: 'Three Callers',
    kind: 'errand',
    giver: 'fennimore',
    needs: { quests: ['room-for-one-more'] },
    ask: [
      'I know who comes for a Sootpoppy. I have only heard about the others, and I am too old to sit up.',
      'Grow me the first three, one after another, and tell me who came. There is no hurry with flowers.',
    ],
    steps: [
      {
        goal: 'Land who comes to a Sootpoppy',
        waiting:
          'A scale from any common fish, or an uncommon one. An hour and a half, and it is out.',
        task: { by: 'catch', count: 1, fish: 'pollen-dory' },
      },
      {
        goal: 'Land who comes to a Wickbell',
        waiting:
          'For a Wickbell the scale has to be a rare one. Four hours. Bring something to read.',
        task: { by: 'catch', count: 1, fish: 'cinder-petticoat' },
      },
      {
        goal: 'Land who comes to a Cinderposy',
        waiting: 'An epic one, for a Cinderposy. Eight hours. I would plant it before bed.',
        task: { by: 'catch', count: 1, fish: 'posy-axolotl' },
      },
      {
        goal: 'Tell Fennimore Tilth who came',
        task: {
          by: 'talk',
          person: 'fennimore',
          lines: [
            'With flowers IN its hair? All these years, and it brings its own. Well, I never did.',
            'Here. This one never opened for me. It might for somebody on the other end of a line.',
          ],
        },
      },
    ],
    prize: { coins: 1800, xp: 3200 },
  },
  {
    id: 'three-heights',
    name: 'Three Heights',
    kind: 'errand',
    giver: 'swithin',
    ask: [
      'Everybody wants to go straight to the top. You miss two thirds of it that way.',
      'Take one off the rack. Bring me one from low, one from the middle, and one from right up there.',
    ],
    steps: [
      {
        goal: 'Land a fish from low on the cloud',
        waiting: 'Let go early. The bait should nearly be sitting on it.',
        task: { by: 'catch', count: 1, area: 'ember-isles', habitat: 'low-cloud' },
      },
      {
        goal: 'Land a fish from over the cloud',
        waiting: 'About as high as I am, standing on a friend. That is the middle.',
        task: { by: 'catch', count: 1, area: 'ember-isles', habitat: 'open-air' },
      },
      {
        goal: 'Land a fish from high over the cloud',
        waiting: 'Nearly all the string. Let go just before she turns.',
        task: { by: 'catch', count: 1, area: 'ember-isles', habitat: 'high-air' },
      },
      {
        goal: 'Tell Swithin Spool how high it goes',
        task: {
          by: 'talk',
          person: 'swithin',
          lines: [
            'And it goes on after that. I ran out of string once, and she was still going. I let her.',
            'The one you have been flying is yours. Fen reed and good cloth. And this is what is left of the one I let go.',
          ],
        },
      },
    ],
    prize: { coins: 1500, xp: 2600 },
  },
  {
    id: 'what-the-wind-had',
    name: 'What the Wind Had',
    kind: 'errand',
    giver: 'dorcas',
    ask: [
      'Forty pegs, and it still had five things off me before breakfast.',
      'They never go far. They catch on the first stone and feel sorry. Would you look round the bottom for me?',
    ],
    steps: [
      {
        goal: 'Pick up the washing the wind has had',
        waiting: 'One up here somewhere, and the rest down on the shore. It goes a long way round.',
        task: {
          by: 'find',
          label: 'Pick up the washing',
          model: 'lost-washing',
          reach: 1.8,
          spots: [
            { id: 'top', ...at(KITEHOOK_AT, -15.4, -8.4), y: BLUFF.top, turn: 20 },
            { id: 'west', ...at(KITEHOOK_AT, -20.6, 0.4), y: SAND, turn: 80 },
            { id: 'stairs', ...at(KITEHOOK_AT, -1.6, 15.6), y: SAND, turn: 150 },
            { id: 'corner', ...at(KITEHOOK_AT, -17.4, 11), y: SAND, turn: 220 },
            { id: 'north', ...at(KITEHOOK_AT, -12.6, -19.4), y: SAND, turn: 300 },
          ],
        },
      },
      {
        goal: 'Take the washing back to Dorcas Mangle',
        task: {
          by: 'talk',
          person: 'dorcas',
          lines: [
            "One, two, three, four, and that is not mine. That is not anybody's. Never mind, it is dry.",
            'You have earned your soap, as my mother said. I have no soap to spare, so here is money.',
          ],
        },
      },
    ],
    prize: { coins: 900, xp: 1300, bait: { id: 'silver-minnow', count: 12 } },
  },
];

/** Bobbers that the Ember Isles give, by the rules of `bobbers.ts`. Those blown at the kiln are in `glasswrackKiln.ts`. */
export const EMBER_BOBBERS: readonly Bobber[] = [
  {
    id: 'late-bloom',
    name: 'Late Bloom',
    description: 'Shut tight. It opens for a bite, and only for a bite, and all at once.',
    soldIn: null,
    price: 0,
    earn: { by: 'quest', quest: 'three-callers' },
    effect: { kind: 'embers', colors: [0xffe9c0, 0xffb347, 0xff6a3c], rate: 0.4, burst: 9 },
  },
  {
    id: 'runaway-kite',
    name: 'Runaway Kite',
    description: 'It got away once, string and all. It has come back to see what you are doing.',
    soldIn: null,
    price: 0,
    earn: { by: 'quest', quest: 'three-heights' },
  },
];

/** Rods that the Ember Isles sell. The Highflier lives by a run of clean catches: each brings the next bite sooner. */
export const EMBER_RODS: readonly Rod[] = [
  {
    id: 'highflier-rod',
    name: 'Highflier Rod',
    description:
      'Split reed and kite string. Keep it in the air and it goes from strength to strength.',
    path: 'sidegrade',
    soldIn: 'ember-isles',
    price: 90_000,
    level: 44,
    stats: { lure: 40, luck: 104, control: 20, calm: 18, strength: 3500 },
    gives: { streak: { lure: 3.5, most: 8, back: 4 } },
    effect: { kind: 'petals', colors: [0xffffff, 0xd3dff2, 0xf2c14e], rate: 1.2, burst: 8 },
  },
];

/** What nobody points to on the Ember Isles, by the rules of `hidden.ts`. */
export const EMBER_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'a-flask-in-the-sand',
    island: 'glasswrack',
    name: 'A flask in the sand',
    hint: 'Not all the glass there came down out of the sky.',
    label: 'Read what is in it',
    ...at(GLASSWRACK_AT, -7.6, -8.4),
    y: WRACK_GROUND,
    reach: 1.8,
    lines: [
      'A strip of sailcloth, very neat: "Struck at noon. Struck again at five past. I begin to think it is me."',
      'Under it, in another: "It is. Move over a bit. L.G."',
    ],
    prize: { coins: 900, xp: 900, bait: { id: 'glow-grub', count: 12 } },
  },
  {
    id: 'behind-the-vines',
    island: 'cinderbloom-beds',
    name: 'Behind the vines',
    hint: 'One flower in that garden is the wrong colour.',
    label: 'Look behind the vines',
    ...at(CINDERBLOOM_AT, -1.6, -7.4),
    y: BEDS_GROUND,
    reach: 1.7,
    lines: [
      'A hollow in the wall, and one small blue flower, quite cold. Somebody has watered it every day.',
      'Pressed into the clay with a thumb: "FOR HER, WHO DID NOT LIKE ORANGE."',
    ],
    prize: { coins: 900, xp: 900, bait: { id: 'sugared-fly', count: 12 } },
  },
  {
    id: 'the-other-end',
    island: 'kitehook-bluff',
    name: 'The other end',
    hint: 'One string up there has no kite, and is tight all the same.',
    label: 'Take hold of the string',
    ...at(KITEHOOK_AT, -7.2, -15.8),
    y: BLUFF.top,
    reach: 1.8,
    lines: [
      'You give it a small tug. After a while, from very far up, something gives a small tug back.',
      'A label is tied to the reel: "Not mine. Was here when I came. Please do not let go. S. Spool."',
    ],
    prize: { coins: 1000, xp: 1100, bait: { id: 'silver-minnow', count: 10 } },
  },
];
