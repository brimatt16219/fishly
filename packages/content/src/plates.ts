import type { CaseRules } from './persuadeTypes.ts';

/**
 * The case of the thirteen plates (task 5.117.7), whose steps are the quest
 * `thirteen-plates` in `insides/lashTale.ts`. Four of the town have small feet or
 * large ones and eat with the left hand or the right, no two alike, so what lies at
 * the thirteenth place leaves one of them. And each says where they were at
 * midnight: whoever it was is the only one whose door does not bear them out.
 *
 * Two trails are false, and the same for everybody: a feather, and an honest man
 * who would like to have done it.
 */
export const CASES: readonly CaseRules[] = [
  {
    id: 'thirteen-plates',
    clues: [
      {
        spot: 'plate-prints',
        name: 'Footprints',
        reads: {
          small: [
            'Flour on the boards, and footprints in it. Small ones. They come to the chair, and go away more slowly.',
          ],
          large: [
            'Flour on the boards, and footprints in it. Large ones. They come to the chair, and go away more slowly.',
          ],
        },
        models: { small: 'clue-prints-small', large: 'clue-prints-large' },
      },
      {
        spot: 'plate-spoon',
        name: 'The spoon',
        reads: {
          left: [
            'The plate is wiped clean. The spoon has been laid down to the left of it, neatly.',
          ],
          right: [
            'The plate is wiped clean. The spoon has been laid down to the right of it, neatly.',
          ],
        },
        models: { left: 'clue-spoon-left', right: 'clue-spoon-right' },
      },
      {
        spot: 'plate-feather',
        name: 'A feather',
        reads: {
          same: [
            'A white feather, under the chair. A gull has been here. But no gull uses a spoon.',
          ],
        },
        models: { same: 'clue-feather' },
      },
      {
        spot: 'rope-locker',
        name: 'The rope locker',
        reads: {
          holds: [
            'It creaks in there, slowly, like a ship that is thinking. Then it creaks again.',
          ],
          fails: ['Not a sound. It smells of rope in there, and all of the rope is at its ease.'],
        },
      },
      {
        spot: 'clock-cabin',
        name: 'The cabin with the clock',
        reads: {
          holds: ['Tick. Tick. A good loud clock, and in no hurry.'],
          fails: [
            'You wait for a tick. None comes. You can hear a clock two ships away, but not this one.',
          ],
        },
      },
      {
        spot: 'treacle-store',
        name: 'The treacle store',
        reads: {
          holds: ['It is quiet in there, and dry, and it smells sweet.'],
          fails: [
            'Glop. ... Glop. Something thick is dripping in there, and has been at it for hours.',
          ],
        },
      },
      {
        spot: 'chart-room',
        name: 'The chart room',
        reads: {
          holds: ['Plink. Plink. Drops, falling into a bucket that has very little in it.'],
          fails: [
            'Drops, falling into a bucket that is full. It runs over, and out under the door.',
          ],
        },
      },
    ],
    suspects: [
      {
        person: 'tully',
        marks: { 'plate-prints': 'large', 'plate-spoon': 'left' },
        alibi: 'rope-locker',
        truth: [
          'Tully. He came and stood there with his cap. That table is pegged, he says. There is no nail in it.',
          'There is one in every other table in the town. He cannot eat with that in the room. He did not like to say.',
        ],
        thanks:
          'I asked him. He was so relieved. He has a NAIL, it turns out. In a drawer. But the plate was not he.',
      },
      {
        person: 'mercy',
        marks: { 'plate-prints': 'small', 'plate-spoon': 'left' },
        alibi: 'clock-cabin',
        truth: [
          'Mercy. She thinks of it as his, that place. And in the morning it is still full, and that is the worst of it.',
          'So she eats it herself, and wipes the plate. Then it looks as if he had been.',
        ],
        thanks:
          'I asked her. She thanked you for it. It was she who broke my blue bowl, in the spring. But not the plate.',
      },
      {
        person: 'jethro',
        marks: { 'plate-prints': 'large', 'plate-spoon': 'right' },
        alibi: 'treacle-store',
        truth: [
          'Jethro. He wanted to have something for nothing, just once in his life. He could not do it, he says.',
          'Lift the plate. There. A coin under it, every morning. He begs you not to let that get about.',
        ],
        thanks:
          'I asked him. He gave me back fourpence, and wept, and sends his thanks. It was not about the plate at all.',
      },
      {
        person: 'maybury',
        marks: { 'plate-prints': 'small', 'plate-spoon': 'right' },
        alibi: 'chart-room',
        truth: [
          'The Captain. She thought that it was her own cabin. She has been dining at home for nine years.',
          'She did think that there were a great many chairs. She put it down to her eyes.',
        ],
        thanks:
          'I asked her. She owned up at once: she has had the lid of my pot since May. She reads it. But not the plate.',
      },
    ],
    others: {
      trewe:
        'He told you so himself, did he? With a FORK? It was soup. He does that to everybody, poor man. Look again.',
      kek: 'I asked him. He declared it. He declares everything. But he eats off the floor, and he never wipes a plate.',
    },
  },
];
