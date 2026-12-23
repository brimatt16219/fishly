import type { Bobber, HiddenPlace, Quest } from '../types.ts';
import { REEF_HATCH } from './reefHatch.ts';
import { FLATS, SKYGLASS_FLATS } from './skyglassFlats.ts';

const flats = SKYGLASS_FLATS.sea;

/** What is asked for on the Far Isles, by the rules of `quests.ts`. */
export const FAR_QUESTS: readonly Quest[] = [
  {
    id: 'three-shadows',
    name: 'Three Shadows',
    kind: 'errand',
    giver: 'sorrel',
    ask: [
      'You came up that walk like a dropped tray. Every fish on the flat heard it.',
      'Go softly, and they forget you. Then put your bobber down a little ahead of one, and never on top of it.',
      'Bring one in of each shadow. The small quick one first.',
    ],
    steps: [
      {
        goal: 'Land a fish that was a small, quick shadow',
        waiting: 'Thin as a pin and never still. Cast to where it is going, not to where it is.',
        task: { by: 'catch', count: 1, area: 'far-isles', habitat: 'dart-shadow' },
      },
      {
        goal: 'Land a fish that was a broad, slow shadow',
        waiting: 'Like a leaf on a pond. It stops to think. That is your moment.',
        task: { by: 'catch', count: 1, area: 'far-isles', habitat: 'leaf-shadow' },
      },
      {
        goal: 'Land a fish that was a shadow like a kite',
        waiting:
          'Wide as a table, and shy with it. Stand quite still, and let it come round to you.',
        task: { by: 'catch', count: 1, area: 'far-isles', habitat: 'kite-shadow' },
      },
      {
        goal: 'Tell Sorrel Panning what the shadows were',
        task: {
          by: 'talk',
          person: 'sorrel',
          lines: [
            'And did you know what any of them was, before it was in your hand? No. Nor do I, after thirty years.',
            'Take this. It is a drop of the flat. It has the sky in it, whichever sky there is.',
          ],
        },
      },
    ],
    prize: { coins: 900, xp: 1500 },
  },
];

/** Bobbers that the Far Isles give, by the rules of `bobbers.ts`. */
export const FAR_BOBBERS: readonly Bobber[] = [
  {
    id: 'drop-of-sky',
    name: 'Drop of Sky',
    description: 'There is a small cloud in it. At a bite it comes on to rain.',
    soldIn: null,
    price: 0,
    earn: { by: 'quest', quest: 'three-shadows' },
  },
];

/** What nobody points to on the Far Isles, by the rules of `hidden.ts`. */
export const FAR_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'edge-of-the-sky',
    island: 'skyglass-flats',
    name: 'The edge of the sky',
    hint: 'Somebody carried a chair a long way out, to see nothing.',
    label: 'Stand on the chair',
    x: flats.x - 14.2,
    y: FLATS.water,
    z: flats.z - 14.8,
    reach: 2,
    lines: [
      'From up here there is no line where the water stops. There is sky, and a chair, and you.',
      'Scratched into the back of it: "I came out to see how far it goes. It goes."',
      'Somebody has tied a small bag under the seat, for whoever came out this far as well.',
    ],
    prize: { coins: 600, xp: 700, bait: { id: 'goldleaf-minnow', count: 6 } },
  },
  {
    // The hatch itself. Its button goes down it, for whoever has the key (`hold.ts`).
    id: 'low-hold',
    island: 'brokenback-reef',
    name: 'The Low Hold',
    hint: 'The wreck is not empty. It is only locked.',
    label: 'Try the hatch',
    x: REEF_HATCH.x,
    y: REEF_HATCH.y,
    z: REEF_HATCH.z,
    reach: 1.9,
    lines: [
      'The key turns as if it had been oiled this morning. A ladder goes down into the dark.',
      'Barrels, ribs, and black water that moves when nobody touched it.',
      'You have a lamp. Some things down here will come to it, and some will only come once it is out.',
    ],
    prize: { coins: 400, xp: 600 },
  },
];
