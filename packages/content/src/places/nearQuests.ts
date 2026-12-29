import { ROCK } from '../maps/rows.ts';
import type { Bobber, HiddenPlace, Quest, Rod } from '../types.ts';
import { STACK_AT } from './crookgable/at.ts';
import { SNUFFED_LIGHT_AT } from './hollowkeel/at.ts';
import { OPEN_PALM, PALM } from './openPalm.ts';

const light = SNUFFED_LIGHT_AT;

/** What is asked for on the Near Isles, by the rules of `quests.ts`. */
export const NEAR_QUESTS: readonly Quest[] = [
  {
    id: 'about-to-stop',
    name: 'About to Stop',
    kind: 'errand',
    giver: 'win',
    ask: [
      'It is about to stop, and Alder will not hear of it.',
      'Go and ask him to put a date on it. He will have to listen to somebody new.',
    ],
    steps: [
      {
        goal: 'Ask Alder Gamp when the rain will stop',
        waiting: 'He is just there. Under all of that.',
        task: {
          by: 'talk',
          person: 'alder',
          lines: [
            'Never. That is not a date, I know. It is worse than a date.',
            'I can prove it. Land three fish from the water round here. If one comes up dry, I will fold this up.',
          ],
        },
      },
      {
        goal: 'Land fish at Drizzle End',
        waiting: 'Take your time. It may well have stopped by then.',
        task: { by: 'catch', count: 3, area: 'near-isles', habitat: 'drizzle-water' },
      },
      {
        goal: 'Tell Win Puddock how the fish came up',
        task: {
          by: 'talk',
          person: 'win',
          lines: [
            'Wet? All three? Well, of course. It HAS been raining. That is what about to stop means.',
            'Here, take this. I shall not be needing it now.',
          ],
        },
      },
    ],
    prize: { coins: 120, xp: 180, bait: { id: 'lugworm', count: 10 } },
  },
  {
    // The first heat-proof rod, free (decided by the owner, 2026-12-23).
    id: 'out-of-the-boil',
    name: 'Out of the Boil',
    kind: 'errand',
    giver: 'berrin',
    needs: { level: 20 },
    soon: 'There is a rod on my wall for somebody of level 20 or so. It would only get you into trouble before that.',
    ask: [
      'I made one last rod before I let the fire out. It is forged from the hook my kettle hung on.',
      'Nothing burns it. Not steam, not coals, not lava. It is yours, for one Whistlespout out of the boil.',
      'The kettle whistles first. Then it boils for forty seconds, and that is when to cast.',
    ],
    steps: [
      {
        goal: 'Bring Berrin a Whistlespout from the boil',
        waiting:
          'It boils at three, six, nine and twelve, by day and by night. Stand on the rim and listen for the whistle.',
        task: {
          by: 'bring',
          person: 'berrin',
          fish: 'whistlespout',
          count: 1,
          lines: [
            'Hark at it. Still holding the note. My wife used to tune the fiddle by them.',
            'The Pothook is yours. For water you will find better. For anything hotter, you will not find another so cheap.',
          ],
        },
      },
    ],
    prize: { coins: 250, xp: 900, rod: 'pothook-rod' },
  },
  {
    // Fills the lamp of the Snuffed Light, for this player for good (`isles.ts`).
    id: 'a-can-of-oil',
    name: 'A Can of Oil',
    kind: 'errand',
    giver: 'morwen',
    // Whoever has lit the lamp may light it on any evening.
    keepsFrom: 2,
    // From when the first boat can be bought.
    needs: { level: 5 },
    ask: [
      'There was a second light once, on rocks off Hollowkeel. One night it went out, all at once, like a candle.',
      'Nothing wrong with the lamp. It is only dry. Take it a can of my oil, when next you have a boat.',
      'Light it after dusk, and follow the beam round. Fish have missed it as much as I have.',
    ],
    steps: [
      {
        goal: 'Fill the lamp of the Snuffed Light',
        waiting:
          'West of here, off Hollowkeel: a stub of a tower in a ring of rocks. The can is heavier than it looks.',
        task: {
          by: 'find',
          label: 'Fill the lamp',
          reach: 2,
          spots: [{ id: 'dry-lamp', x: light.x + 0.6, y: ROCK, z: light.z + 3.6, turn: 30 }],
          reads: [
            'The oil goes up the pipe with a glug. Somewhere above, something drips, and is ready.',
          ],
        },
      },
      {
        goal: 'Light the lamp after dusk, from 18:00',
        waiting: 'After dusk. A light nobody needs is only a fire.',
        task: {
          by: 'find',
          label: 'Light the lamp',
          reach: 2,
          time: ['dusk', 'night'],
          spots: [{ id: 'lit-lamp', x: light.x + 0.6, y: ROCK, z: light.z + 3.6 }],
          reads: [
            'It catches, and the beam swings out over the water. Whoever is here can follow it from rock to rock.',
            'From now on you can light it on any evening.',
          ],
        },
      },
      {
        goal: 'Tell Morwen Hale that it burns',
        task: {
          by: 'talk',
          person: 'morwen',
          lines: [
            'I saw it from my own window. I blinked, and it blinked. I have not been so pleased in years.',
            'This is off my bedside table. You will want it, out there.',
          ],
        },
      },
    ],
    prize: { coins: 200, xp: 350 },
  },
];

/** Bobbers that the Near Isles give, by the rules of `bobbers.ts`. */
export const NEAR_BOBBERS: readonly Bobber[] = [
  {
    id: 'little-brolly',
    name: 'Little Brolly',
    description: 'Never once dry, and never once put away. It shuts at a bite, to be polite.',
    soldIn: null,
    price: 0,
    earn: { by: 'quest', quest: 'about-to-stop' },
  },
  {
    id: 'candle-stub',
    name: 'Candle Stub',
    description: 'Burns quite well on the water. A bite puts it out, every time.',
    soldIn: null,
    price: 0,
    earn: { by: 'quest', quest: 'a-can-of-oil' },
  },
];

/**
 * Rods that the Near Isles give. The Pothook is the first that is born
 * heat-proof: in water it stays behind what coins buy at its level, and in
 * lava there is nothing else so early.
 */
export const NEAR_RODS: readonly Rod[] = [
  {
    id: 'pothook-rod',
    name: 'Pothook Rod',
    description: 'The hook a kettle hung on for forty years. It has forgotten how to burn.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 6_000,
    level: 20,
    stats: { lure: 22, luck: 28, control: 9, calm: 15, strength: 850 },
    heatproof: true,
  },
];

/** What nobody points to on the Near Isles, by the rules of `hidden.ts`. */
export const NEAR_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'under-the-great-kettle',
    island: 'pedlars-stack',
    name: 'Under the great kettle',
    hint: 'A kettle that size has never been filled with tea.',
    label: 'Knock on the kettle',
    x: STACK_AT.x + 3.4,
    y: 0.95,
    z: STACK_AT.z - 3.9,
    reach: 1.6,
    lines: [
      'It rings for a long while, and then something inside it slides.',
      'A tin falls out of the spout. FLOAT, says the lid. FOR EMERGENCIES, AND NOT FOR BISCUITS.',
    ],
    prize: { coins: 80, xp: 90, bait: { id: 'lugworm', count: 10 } },
  },
  {
    id: 'life-line',
    island: 'open-palm',
    name: 'The life line',
    hint: 'A hand that size must have a long life written in it.',
    label: 'Read the palm',
    x: OPEN_PALM.sea.x + 5.9,
    y: PALM.top,
    z: OPEN_PALM.sea.z + 5.6,
    reach: 1.6,
    lines: [
      'The heart line is short, and deep. The head line wanders about, and comes back.',
      'The life line runs right round the thumb, off the edge of the wrist and into the sea.',
      'It has not stopped. It has only gone under.',
      'Something was tucked into the end of it, for whoever read that far.',
    ],
    prize: { coins: 200, xp: 250, bait: { id: 'glow-grub', count: 8 } },
  },
];
