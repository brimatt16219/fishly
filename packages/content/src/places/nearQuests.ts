import type { Bobber, Quest, Rod } from '../types.ts';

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
    level: 1,
    stats: { lure: 22, luck: 28, control: 9, calm: 15, strength: 850 },
    heatproof: true,
  },
];
