import type { CrewJobPlan, CrewRank } from '../../crewTypes.ts';
import type { GatherPart, QuestSpot } from '../../types.ts';
import { LEVEL as SIMMER } from '../simmerdown/at.ts';
import { aboard, at, land, onQuay, parts, see, some, spot, tell, word } from './steps.ts';

/** Crosses, on islands that everybody knows. None is a buried chest: those are somebody else's. */
const GULLWING = [
  spot('west', -170.8, 225),
  spot('far-west', -175.1, 221.9),
  spot('dip', -138.1, 221.3),
  spot('east', -132.6, 224.6),
];
const REEF = [
  spot('wreck', -235.4, 143),
  spot('stern', -230.2, 130),
  spot('rib', -227.5, 140.4),
  spot('lee', -214.8, 143),
];
const PEDLARS = [spot('rock', -38.8, 346), spot('steps', -26.1, 337.5), spot('back', -25.4, 328.4)];
const KNOLL = [
  spot('hem', 168.7, -278, SIMMER.knoll),
  spot('crown', 164.6, -286.6, SIMMER.garden),
  spot('lee', 183, -291, SIMMER.knoll),
];

/** Chests about the town that somebody has looked in before. */
const CHESTS = [
  aboard('own', 'maps', -1.3, 4.4),
  aboard('second', 'maps', -1.2, 6),
  aboard('small', 'maps', 1.5, -3.2),
  aboard('mercys', 'cranes', -0.1, -7),
  aboard('trunk', 'soup', -1.6, -7),
  onQuay('stall', -5.8, 37.4),
];
/** Where one stands for the four corners of a map that is held upside down. */
const CORNERS = [
  onQuay('south', 0, 19.4),
  onQuay('east', 5.4, 31.5),
  onQuay('north', 0.8, 43.4),
  onQuay('west', -5.4, 34.6),
];

/** The four mates carry one map, and each holds another side of it. */
const MATES: readonly { id: string; goal: string; spot: QuestSpot }[] = [
  { id: 'up', goal: 'Point from the bow of the square', spot: aboard('up', 'square', 0.6, 8.4) },
  { id: 'down', goal: 'Point from the garden', spot: aboard('down', 'garden', 0.4, 1.4) },
  { id: 'left', goal: "Point from Mercy's ship", spot: aboard('left', 'cranes', 0.6, 1.4) },
  { id: 'right', goal: 'Point from among the sleepers', spot: aboard('right', 'sleepers', 0.8, 2) },
];
const pointing = (rank: CrewRank): GatherPart[] =>
  MATES.slice(0, Math.min(4, 1 + rank)).map(({ id, goal, spot: where }) => ({
    id,
    goal,
    task: { by: 'emote', emote: 'point', ...at(where), reach: 3.2 },
  }));

/** Marks out on the open sea, where one map says that there is an island. */
const MARKS: readonly { id: string; goal: string; x: number; z: number }[] = [
  { id: 'first', goal: 'Sail to the first mark', x: -560, z: 330 },
  { id: 'second', goal: 'Sail to the second mark', x: -560, z: 460 },
  { id: 'third', goal: 'Sail to the third mark', x: -440, z: 500 },
];

/**
 * What the Searchers ask for: a strong line, a spade, other islands, and patience with
 * whoever holds the map.
 */
export const SEARCHER_JOBS: readonly CrewJobPlan[] = [
  {
    id: 'swallowed',
    ranks: [1, 5],
    name: 'It Was Swallowed',
    by: 'maybury',
    ask: 'I have a theory. A fish has it. A big one, a rare one. Land some, and look as though you were not looking.',
    steps: (rank) => [land('Land Rare fish or rarer, anywhere', 1 + rank, { rarity: 'rare' })],
    away: 0,
  },
  {
    id: 'gullwing',
    ranks: [1, 5],
    name: 'Under the Tree',
    by: 'maybury',
    ask: 'Dig on Gullwing Bar. There was a tree. If there is no tree, then I must have dug it up as well.',
    steps: (rank) => [
      see('Dig on Gullwing Bar', 'Dig here', some(GULLWING, 1, rank)),
      tell(
        'Tell Captain Maybury what was there',
        'maybury',
        'Sand. Yes. I remember that there was sand. We are getting warmer, would you not say?',
      ),
    ],
    away: 6,
    needs: { boat: true },
  },
  {
    id: 'reef',
    ranks: [1, 5],
    name: 'Eleven Paces',
    by: 'maybury',
    ask: 'Brokenback Reef. Eleven paces from something. Dig after each eleven, until it is the right something.',
    steps: (rank) => [
      see('Dig on Brokenback Reef', 'Dig here', some(REEF, 1, rank)),
      tell(
        'Tell Captain Maybury what was there',
        'maybury',
        'A button! That is mine. That is off the coat I wore when I hid it. No, do not go back. It is cold there.',
      ),
    ],
    away: 7,
    needs: { boat: true },
  },
  {
    id: 'chests',
    ranks: [1, 3],
    name: 'Have We Looked at Home?',
    by: 'maybury',
    ask: 'We have looked everywhere but here. Go through the chests of the town. Knock first. People sleep in some.',
    steps: (rank) => [
      see('Look into the chests of the town', 'Look inside', some(CHESTS, 3, rank)),
    ],
    away: 3,
  },
  {
    id: 'corners',
    ranks: [1, 4],
    name: 'Which Way Is Up?',
    by: 'maybury',
    ask: 'Stand on the quay at the four corners of my map, in its order. South, east, north, west. I shall wave.',
    steps: () => [
      see('On the quay: south, east, north, west', 'Stand here', CORNERS, { inOrder: true }),
      tell(
        'Ask Captain Maybury what she saw',
        'maybury',
        'I saw somebody going in a circle. That is just what it says here. In a circle, it says. Or it is a mug stain.',
      ),
    ],
    away: 3.5,
  },
  {
    id: 'marks',
    ranks: [1, 5],
    name: 'Here Be Nothing',
    by: 'maybury',
    ask: 'The map has islands where I have never seen one. Sail over them. If you do not hit anything, make a note.',
    steps: (rank) => [
      parts(
        'Sail over the marks on the map',
        MARKS.slice(0, rank < 3 ? 2 : 3).map(({ id, goal, x, z }) => ({
          id,
          goal,
          task: { by: 'visit', x, z, reach: 16, afloat: true },
        })),
      ),
    ],
    away: 6,
    needs: { boat: true },
  },
  {
    id: 'deep',
    ranks: [1, 5],
    name: 'What the Deep Has',
    by: 'maybury',
    ask: 'Some of it may have rolled. Fish out on the open sea. If the hook comes up polished, that is it.',
    steps: (rank) => [land('Land fish of the open sea', 10 + rank * 5, { area: 'open-sea' })],
    away: 3,
    needs: { boat: true },
  },
  {
    id: 'witness',
    ranks: [1, 5],
    name: 'A Reliable Witness',
    by: 'maybury',
    ask: 'Two people on Lanternquay saw me that night. Ask what I was carrying. Do not say that I asked.',
    steps: () => [
      parts('Ask two people on Lanternquay', [
        word(
          'bascombe',
          'Ask Old Bascombe',
          'That night? She came in, asked me where she was, and said that I was wrong. She had a spade.',
        ),
        word(
          'amos',
          'Ask Amos Gutteridge',
          'I lit the lamps for her. All of them. She held the map to every one, and thanked the lamp.',
        ),
      ]),
      tell(
        'Tell Captain Maybury',
        'maybury',
        'A spade! So I did not hide the spade. That is one thing we can cross off. Boatswain, cross off the spade.',
      ),
    ],
    away: 7,
    needs: { boat: true },
  },
  {
    id: 'four-ways',
    ranks: [1, 5],
    name: 'One Map, Four Mates',
    by: 'maybury',
    ask: 'My mates each point another way. Go and stand where they stood, and point. One of you will be right.',
    steps: (rank) => [parts('Point where the four mates pointed', pointing(rank))],
    away: 3.5,
  },
  {
    id: 'show-me',
    ranks: [2, 5],
    name: 'Close Up',
    by: 'maybury',
    ask: 'Show me a Rare fish. Close. Closer. I want to see whether it has been anywhere near a treasure.',
    steps: () => [
      {
        goal: 'Show Captain Maybury a Rare fish or rarer',
        task: {
          by: 'show',
          person: 'maybury',
          wants: { rarity: 'rare' },
          lines: [
            'Yes. YES. Look at that eye. It knows. It will not say, of course. They are like that where it comes from.',
          ],
          wrong:
            'That is a very ordinary fish. I can tell even from here, and I am not sure where here is.',
        },
      },
    ],
    away: 1,
  },
  {
    id: 'pedlar',
    ranks: [1, 5],
    name: 'It May Have Been Sold',
    by: 'maybury',
    ask: 'If somebody found it, they sold it. Ask Tamsin, on her rock. And dig a little while she is not looking.',
    steps: (rank) => [
      tell(
        "Ask Tamsin Rook, on Pedlar's Stack",
        'tamsin',
        'A treasure? Four this week. Three of them were spoons. Tell her that I kept nothing back for her but the bill.',
      ),
      see("Dig on Pedlar's Stack", 'Dig here', some(PEDLARS, 1, rank)),
    ],
    away: 8,
    needs: { boat: true },
  },
  {
    id: 'coral-deep',
    ranks: [2, 5],
    name: 'Colourful, It Said',
    by: 'maybury',
    ask: 'It says here: "where it is all colours". That is Coral Steps, or I have spilt something. Fish there.',
    steps: (rank) => [land('Land fish at Coral Steps', 10 + rank * 5, { area: 'coral-steps' })],
    away: 7,
    needs: { boat: true, visited: 'coral-steps' },
  },
  {
    id: 'knoll',
    ranks: [3, 5],
    name: 'Do Not Dig There',
    by: 'maybury',
    ask: 'Somebody wrote DO NOT DIG on Tidelight Knoll. So I shall not. I shall send you. Be nice about the grass.',
    steps: (rank) => [
      see('Dig on Tidelight Knoll', 'Dig here', KNOLL.slice(0, rank < 5 ? 2 : 3)),
      tell(
        'Tell Captain Maybury what was there',
        'maybury',
        'Another sign? "TOLD YOU"? ... That is my own hand. What a very clever person I must have been up against.',
      ),
    ],
    away: 9,
    needs: { boat: true },
  },
  {
    id: 'dressed-up',
    ranks: [3, 5],
    name: 'Something Glitters',
    by: 'maybury',
    ask: 'I am told that some fish wear a coat. Show me one. If it is gold, I want to know which tailor.',
    steps: () => [
      {
        goal: 'Show Captain Maybury a fish in a coat',
        task: {
          by: 'show',
          person: 'maybury',
          wants: { special: 'any' },
          lines: [
            'Lovely stuff. And it fits. I had a coat like that, with something in the lining. ... Oh.',
          ],
          wrong: 'This one has come as it is. I admire that, but it does not help us.',
        },
      },
    ],
    away: 1,
  },
  {
    id: 'epic',
    ranks: [4, 5],
    name: 'The Weight of It',
    by: 'maybury',
    ask: 'Something out there is heavier than it ought to be. An Epic one, or rarer. Lift with your knees.',
    steps: () => [land('Land an Epic fish or rarer', 1, { rarity: 'epic' })],
    away: 0,
  },
  {
    id: 'clean-rare',
    ranks: [3, 5],
    name: 'Do Not Shake It',
    by: 'maybury',
    ask: 'If it has swallowed the thing, nobody must shake it. Bring some up cleanly. Uncommon ones will do.',
    steps: (rank) => [
      land('Land Uncommon or rarer cleanly', 1 + rank * 2, { rarity: 'uncommon', clean: true }),
    ],
    away: 0,
  },
  {
    id: 'spyglass',
    ranks: [1, 5],
    name: 'I Can See It From Here',
    by: 'maybury',
    ask: 'Go up to the lookout and wave. If I can see you, I can see an island. If not, wave with both arms.',
    steps: () => [
      {
        goal: 'Wave from the lookout of Lashings',
        task: {
          by: 'emote',
          emote: 'wave',
          ...at(aboard('lookout', 'square', 0, -25.2)),
          reach: 3,
          reads: ['Far below, Captain Maybury waves back, with great warmth, at the figurehead.'],
        },
      },
    ],
    away: 3,
  },
];
