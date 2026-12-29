import { SLEEPER } from './caldera.ts';
import { BELL_MARK, HIGH, LOW, STOPP } from './insides/choirInsides.ts';
import { inRoom } from './insides/index.ts';
import { at } from './maps/quayPlaces.ts';
import { onSpire } from './places/choir/at.ts';
import { SPIRE } from './places/choir/index.ts';
import { onBoot } from './places/frostspireReach/at.ts';
import { onCrown } from './places/stormcrown/at.ts';
import { WAVE_BELL } from './places/stormcrown/harbour.ts';
import type { PaperMove, Quest, Title } from './types.ts';

const [ANVIL = { x: 0, z: 0 }] = SLEEPER.anvils;
const nave = (x: number, z: number) => ({ ...inRoom('choir-nave', x, z), y: HIGH });

/** One long note: it leans and leans back, with a catch in the breath now and then that one must not follow. */
const LONG_NOTE: readonly PaperMove[] = [
  [0.44, 1.8, 0.2],
  [0.6, 0.35, 0.15],
  [0.44, 0.4, 0.4],
  [0.28, 0.35, 0.15],
  [0.44, 0.4, 0.4],
  [0.6, 1.8, 0.2],
  [0.76, 0.35, 0.15],
  [0.6, 0.4, 0.4],
  [0.44, 0.35, 0.15],
  [0.6, 0.4, 0.4],
];

/** A sound taken home from where it is made: one stands and keeps still, and has it. */
const sound = (
  id: string,
  goal: string,
  at: { x: number; z: number },
  reads: readonly string[],
) => ({
  id,
  goal,
  task: { by: 'still' as const, x: at.x, z: at.z, reach: 3, seconds: 10, reads },
});

/**
 * The quests of the Sunken Choir (task 5.25): the ways to its two suits without a coin,
 * and its tale. Every step can be done at any time: what waits for a song waits four
 * minutes at the most.
 */
export const CHOIR_QUESTS: readonly Quest[] = [
  {
    id: 'five-parts',
    name: 'Five Parts of a Suit',
    kind: 'errand',
    giver: 'brasse',
    needs: { visited: 'sunken-choir' },
    ask: [
      'Somebody before you owned a suit, and lent it out. In parts. One does not lend a whole suit.',
      'A hat, a glove, a boot, a hose and a belt. Each is in a harbour, being used for something else.',
      'Bring them, and I sew them up. It will be a canvas suit, and it will not cost you one coin.',
    ],
    replies: [
      {
        say: 'Where should I look?',
        answer:
          'Where one gets off a boat. Lanternquay, Coral Steps, Lashings, the Stormcrown Isles. And here, I sat on it.',
      },
      {
        say: 'Will it hold?',
        answer: 'I have never had a complaint. (He thinks about this for a while.) No.',
      },
    ],
    no: 'Then it is the shelf. It is a very good shelf.',
    steps: [
      {
        goal: 'Find the five parts, one in each harbour',
        waiting:
          'Near the water, all of them. People put a thing down where they get off, and then it is a flowerpot.',
        task: {
          by: 'find',
          label: 'Take the part',
          model: 'choir-suit-part',
          reach: 2.2,
          spots: [
            { id: 'the-hat', ...at.guests(-1.4, 2), y: 0.95 },
            { id: 'the-glove', x: 105.2, z: 405, y: 1 },
            { id: 'the-hose', x: -678.6, z: 345, y: 1 },
            { id: 'the-boot', ...onCrown(9.4, 156.2), y: 0.75 },
            { id: 'the-belt', ...onSpire(-3.4, 12.6), y: SPIRE.quay },
          ],
          reads: [
            'A brass hat with a geranium in it, a glove full of pegs, a boot with a cat, a hose, and a belt.',
            'The cat would like the boot back at some time.',
          ],
        },
      },
      {
        goal: 'Bring the five parts to Leopold Brasse',
        task: {
          by: 'talk',
          person: 'brasse',
          lines: [
            '(He sews without looking.) They say that when the song changes, one feels it in the knees. The KNEES!',
            'There. Tarred twice. Sail into the dark of the water, and do not steer. And look at everything for me.',
          ],
        },
      },
    ],
    prize: { coins: 8_000, xp: 12_000, gear: 'canvas-suit' },
  },
  {
    id: 'a-bell-that-walks',
    name: 'A Bell That Walks',
    kind: 'errand',
    giver: 'gervase',
    needs: { visited: 'sunken-choir', level: 180 },
    soon: 'You are not tuned yet. It is nothing to be ashamed of. Come back when you ring a bit.',
    ask: [
      'A brass suit is a bell with a person for a clapper. I can cast one. But I cast nothing out of tune.',
      'I need the four voices, one after another, from low to high. Not sung. LANDED. Fish keep a note better.',
      'Four from the high side, four from the low side. By then I shall have it in my ear.',
    ],
    replies: [
      {
        say: 'How do I get at both sides?',
        answer: 'You wait. Every four hours the water goes across. One side is always full.',
      },
      {
        say: 'Must they be good ones?',
        answer: 'They must be in TUNE. All fish are. It is people.',
      },
    ],
    no: 'Hm, hm, HM. Then I shall go on with the hole.',
    steps: [
      {
        goal: 'Land fish of the four voices in the Nave',
        waiting: 'One stroke is the treble, two the alto, three the tenor, four the bass.',
        task: {
          by: 'gather',
          parts: [
            {
              id: 'treble',
              goal: 'Land 2 in the pool of one stroke',
              task: { by: 'catch', count: 2, area: 'sunken-choir', habitat: 'treble-pool' },
            },
            {
              id: 'alto',
              goal: 'Land 2 in the pool of two strokes',
              task: { by: 'catch', count: 2, area: 'sunken-choir', habitat: 'alto-pool' },
            },
            {
              id: 'tenor',
              goal: 'Land 2 in the pool of three strokes',
              task: { by: 'catch', count: 2, area: 'sunken-choir', habitat: 'tenor-pool' },
            },
            {
              id: 'bass',
              goal: 'Land 2 in the pool of four strokes',
              task: { by: 'catch', count: 2, area: 'sunken-choir', habitat: 'bass-pool' },
            },
          ],
        },
      },
      {
        goal: 'Tell Gervase that all four are in',
        task: {
          by: 'talk',
          person: 'gervase',
          lines: [
            '(He knocks on your chest, listens, and pours.) Hold still. Now walk. Clang. Clang. That is an A.',
            'It goes where canvas does not: the Streets, and the Rose Room. Mind your head. No, mind the arches.',
          ],
        },
      },
    ],
    prize: { coins: 12_000, xp: 18_000, gear: 'brass-suit' },
  },
  {
    id: 'the-missing-note',
    name: 'The Missing Note',
    kind: 'main',
    giver: 'compline',
    needs: { level: 180, visited: 'sunken-choir' },
    soon: 'It sings better for those who have been about. Come back a little later. I shall keep a pillow.',
    ask: [
      'May I tell you something? It is going flat. A hair each year. I have a string that I hold against it.',
      'A thing that sings, and goes flat, stops one day. And we are standing on it. Nobody down there says a word.',
      'Would you go and find out whose fault it is? I would go myself, but somebody has to be awake up here.',
    ],
    replies: [
      {
        say: 'How do I get down?',
        answer:
          'In a suit, by the water that goes round. Afterwards the bell takes you, as often as you like.',
      },
      {
        say: 'Who is singing?',
        answer:
          'Everybody. They were in the middle of something when it happened, and did not like to stop.',
      },
    ],
    no: 'Of course. Then sit a while. The next one has a nice bit for the left foot.',
    off: 'I shall hold the string, then.',
    steps: [
      {
        goal: 'Go down to the Nave of the Sunken Choir',
        waiting: 'Past the ring of bells, and then right into the dark of it. In a suit, please.',
        task: {
          by: 'visit',
          ...inRoom('choir-nave', 0, 8),
          reach: 9,
          reads: [
            'It is white, and blue, and as long as a street. On both sides stand singers of stone with open mouths.',
            'Then the sound comes down like a warm coat. Far off somebody winds a winch: the bell knows you now.',
          ],
        },
      },
      {
        goal: 'Listen at the four doors of the Nave',
        waiting: 'Two of them lie past the water. Wait for the song to change, and walk across.',
        task: {
          by: 'find',
          label: 'Hold an ear to the door',
          reach: 2,
          spots: [
            { id: 'south', ...nave(2, 16) },
            { id: 'north', ...nave(2, -16) },
            { id: 'west', ...nave(-41.6, 2) },
            { id: 'east', ...nave(41.6, 2) },
          ],
          reads: [
            'Behind one they hammer in tune. Behind one is a street with nobody in it. Behind one it is Tuesday.',
            'And at every door, underneath, the same: a gap in the sound, as wide as one voice.',
          ],
        },
      },
      {
        goal: 'Find where the greatest bell stood',
        hidden: true,
        waiting:
          'It was so heavy that the floor will remember. It would be in the middle of things.',
        task: {
          by: 'find',
          label: 'Feel the floor',
          reach: 2.2,
          spots: [{ id: 'the-ring', ...nave(BELL_MARK.x, BELL_MARK.z) }],
          reads: [
            'A ring, worn into the stone, as wide as a house door is high. Inside it the floor is still warm.',
            'Somebody has scratched a line of music into it. Four notes, a gap, and in the gap a very small question mark.',
          ],
        },
      },
      {
        goal: 'Ask Gervase Clapp about the ring',
        waiting:
          'If it was a bell, then the one who makes them will know. West of the Nave, past the water.',
        task: {
          by: 'talk',
          person: 'gervase',
          lines: [
            'She gave the note. Everybody else took it from her. We went down, and she went on down, through the floor.',
            'I have had the mould ready for eleven years. But a bell is poured with a sound in it. I have none.',
            'Five, from five islands. Stand still by each until it is yours. One carries it in the chest.',
          ],
        },
      },
      {
        goal: 'Fetch five sounds from five islands',
        waiting: 'Stand still beside each, and do nothing at all. It is harder than it looks.',
        task: {
          by: 'gather',
          parts: [
            sound('cup', 'Stand still by the cup house on Coral Steps', { x: 112, z: 390 }, [
              'Somebody inside sets a cup on a saucer. Clink. You have it.',
            ]),
            sound(
              'reed',
              'Stand still by the reed hall in Mistmere Fen',
              { x: -299.8, z: -190.2 },
              ['The wind goes through all of the reeds, and one of them means it. You have it.'],
            ),
            sound('anvil', 'Stand still by an anvil on Emberjaw', ANVIL, [
              'It has cooled down since it was last struck, and ticks. Tick. You have it.',
            ]),
            sound('ice', 'Stand still by the hand of ice at Frostspire', onBoot(-10.4, 43.4), [
              'Far under your feet something very long and very cold says one word. You have it.',
            ]),
            sound(
              'crown',
              'Stand still by the bell of Lee Harbour',
              onCrown(WAVE_BELL.x, WAVE_BELL.z - 1.8),
              ['Nobody rings it. It thinks of the last time. You have it.'],
            ),
          ],
        },
      },
      {
        goal: 'Be in the Foundry as the song changes',
        waiting:
          'It has to be poured as the water moves. Come and stand by the mould. Breathe OUT.',
        task: { by: 'song', room: 'choir-foundry', count: 1 },
      },
      {
        goal: 'Hold one long note with Cecily',
        waiting:
          'It is a fine bell. But a bell wants to be told. They hold a note all day long, up in the Nave.',
        task: {
          by: 'trial',
          person: 'cecily',
          rule: { by: 'gentle', speed: 0.27 },
          lands: 16,
          path: LONG_NOTE,
          says: [
            'Take the note from me. Softly! Do not grab at it. Lean, and lean back, and never, ever jerk. Aaaaah.',
          ],
          lost: 'It broke. They do. Breathe in, and take it from me once more.',
          lines: [
            'You had it all by yourself! He and I both had soup. At the same TIME.',
            'Did you hear, though? Underneath? Somebody was holding it with you, and stopped as soon as we looked.',
          ],
        },
      },
      {
        goal: 'Find who stopped, and tell them something kind',
        waiting:
          'It was one of the stone ones. On the east side of the aisle. All the others were still going.',
        hidden: true,
        task: {
          by: 'talk',
          person: 'third-voice',
          lines: [
            '(You tell it that you heard it. It looks at the floor. Somebody told it once that it was LOUD, long ago.)',
            '(You tell it that it is not loud. That it never was. That it is the one that the others lean on.)',
            '(It takes a long time to open a mouth of stone. Dust comes out, and then a small, round, perfect note.)',
            '(Then it says: "There is an eighth verse. I have kept it. Behind the wall, when they breathe in.")',
          ],
          replies: [
            { say: 'You are not loud.', answer: '(It looks up.)' },
            {
              say: 'I came down here because of you.',
              answer: '(It looks up. It did not know that.)',
            },
          ],
        },
      },
      {
        goal: 'Find the eighth verse between two songs',
        hidden: true,
        waiting:
          'Between two songs a wall gives way, up by the north door. You have only as long as a breath.',
        task: {
          by: 'find',
          label: 'Take the page',
          model: 'choir-page',
          reach: 1.8,
          spots: [{ id: 'the-page', ...inRoom('choir-breath', 0, -0.7), y: LOW + 0.62 }],
          reads: [
            'Seven verses have been sung until the paper wore through. This page is clean. Nobody has ever dared.',
            'You hum it as you go out. Behind you four hundred voices breathe in, and wait for the third one to begin.',
          ],
        },
      },
      {
        goal: 'Take the page up to Keeper Compline',
        waiting:
          'Somebody up there has been holding a string against it for years. The bell goes up as well.',
        task: {
          by: 'talk',
          person: 'compline',
          lines: [
            '(You hold out the page. They read it twice, and hum it, and hold up the string. It does not move at all.)',
            'It was told that it was loud? For so long? Oh, the poor thing. And all the time we were leaning on it.',
            'This is a verse to spare. It is wound round something that you can use. Off you go, dear. Shh. Listen.',
          ],
        },
      },
    ],
    prize: { coins: 140_000, xp: 110_000, rod: 'spare-verse-rod' },
  },
];

/** The deed of the main rod (`deeds.ts`): it wants every pane of its glass sung to. */
export const ROSE_DEED: Quest = {
  id: 'pane-by-pane',
  name: 'Pane by Pane',
  kind: 'deed',
  opens: 'rose-window-rod',
  stands: { ...inRoom('choir-dock', STOPP.x + 3, STOPP.z + 0.8), y: LOW, turn: -30 },
  giver: 'stopp',
  needs: { level: 190, visited: 'sunken-choir' },
  ask: [
    'That one is not a rod yet. It is a window with a handle. Glass only sings once it has been sung to.',
    'Take it where the water goes across, and stand there as it does. Low to high, and high to low again.',
    'All the panes hear all the voices, and then they agree. It takes twice. Do not hum. It is easily led.',
  ],
  replies: [
    {
      say: 'Where do I stand?',
      answer: 'In the Nave. On the step, not in the pool, or it hears only water.',
    },
    { say: 'How long does it take?', answer: 'Eight hours of theirs. It is quicker than wood.' },
  ],
  no: 'Then leave it in its cloth. It dreams, I think. It ticks.',
  steps: [
    {
      goal: 'Stand in the Nave as the song changes, twice',
      waiting: 'Every fourth hour. The second time it will be ahead of you.',
      task: { by: 'song', room: 'choir-nave', count: 2 },
    },
    {
      goal: 'Bring it back to Ludovic Stopp',
      task: {
        by: 'talk',
        person: 'stopp',
        lines: [
          '(He flicks it with one nail. It answers in four voices, and one of them giggles.) Oh. OH.',
          'I do not tune this. This tunes me. Take it away, before I put the others in the fire.',
        ],
      },
    },
  ],
  prize: { coins: 20_000, xp: 25_000 },
};

export const CHOIR_TITLES: readonly Title[] = [
  {
    id: 'the-fourth-wall',
    name: 'Not Loud at All',
    earn: { by: 'quest', quest: 'the-missing-note' },
  },
  {
    id: 'walks-and-rings',
    name: 'Walks and Rings',
    earn: { by: 'quest', quest: 'a-bell-that-walks' },
  },
  { id: 'in-tune', name: 'In Tune', earn: { by: 'page', area: 'sunken-choir' } },
];
