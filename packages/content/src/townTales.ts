import { emberjaw } from './caldera.ts';
import { onCoral } from './coralTown.ts';
import { inRoom } from './insides/index.ts';
import { QUAY_FLOOR } from './insides/quayInsides.ts';
import { JAW } from './maps/emberjawCaldera.ts';
import { at } from './maps/quayPlaces.ts';
import { LAWN, SAND } from './maps/rows.ts';
import type { GatherPart, Puzzle, Quest, Title } from './types.ts';

/**
 * The tales of three old towns (task 5.117.1): why the light of Lanternquay is dim, why
 * all of Coral Steps rolls to the left, and what ticks under Emberjaw's ear. Each cause lies
 * within its town. Each is asked of whoever has passed the trial at the reel there
 * (`trials.ts`), and gives the rod that goes with it. The Fen's is Lally's (`farTownErrands.ts`).
 *
 * And the parcel that nobody can deliver (5.117.5); the weekly round is in `round.ts`.
 */

/** Once this is done, the beam of the great light goes far out over the sea at night (`town/LongBeam.ts`). */
export const LONG_BEAM_QUEST = 'one-notch';

/** Cuthbert's window, before the hut. */
const WINDOW = at.harbourmaster(-0.5, 2.55);

/** What is scratched beside some of the eleven notches, by their number. */
const SCRATCHED: Readonly<Record<number, string>> = {
  1: 'Somebody has scratched "just the one" beside it, very small, and a date. Eleven years ago.',
  5: 'This one says "only one more". It has been filed most carefully.',
  8: 'Beside this one stands "sorry".',
};

const ONE_NOTCH: Quest = {
  id: LONG_BEAM_QUEST,
  name: 'One Notch',
  kind: 'main',
  giver: 'morwen',
  needs: { level: 9, quests: ['hands-in-your-pockets'] },
  ask: [
    'Bascombe says that you can keep your hands still. Then you may look, too. Is my light dimmer than it was?',
    'Everybody has noticed something, and each of them has had their eyes seen to. So have I.',
    'Come up at night, when it is lit, and tell me how far it goes. I am afraid to look by myself.',
  ],
  replies: [
    {
      say: 'It looks bright to me.',
      answer: 'It does from here. A light always looks bright to whoever is standing under it.',
    },
    {
      say: 'Have you cleaned the glass?',
      answer: 'Twice a day for thirty years. There is less glass than there was.',
    },
  ],
  no: 'No. Then we shall both go on thinking that it is our eyes.',
  off: 'It is only 112 STEPS!',
  steps: [
    {
      goal: 'Look out from the top of the light at night',
      waiting: 'At night, from the very top. By day it goes no way at all, and nobody blames it.',
      task: {
        by: 'visit',
        ...inRoom('lamp-room', 0, 3),
        reach: 5,
        time: ['night'],
        reads: [
          'The beam goes out over the harbour and the last marks, and there it stops. Past that it is only dark.',
          '"The Arches used to wave back," says Morwen on the stairs. "I thought that they had gone off me."',
        ],
      },
    },
    {
      goal: 'Count the notches in the great brass wheel',
      waiting:
        'One floor below the lamp is the clockwork. The big wheel sets how high the flame may go.',
      task: {
        by: 'find',
        label: 'Feel for a notch',
        reach: 1.6,
        spots: Array.from({ length: 11 }, (_, i) => {
          const tells = SCRATCHED[i + 1];
          return {
            id: `notch-${i + 1}`,
            ...inRoom('clock-room', Math.round(i * 2 - 10) / 10, -1.2),
            y: QUAY_FLOOR,
            ...(tells !== undefined && { tells: [tells] }),
          };
        }),
        reads: [
          'Eleven notches, one for each year. Every one of them holds the wheel a tooth lower than the last.',
          'Under the newest is a stamp, as on a form: "APPROVED. C. PELL, HARBOURMASTER."',
        ],
      },
    },
    {
      goal: "Listen at the harbourmaster's window at night",
      waiting:
        'Cuthbert? He could not hurt a wheel. But at night he sits at his own window. Go and listen.',
      task: {
        by: 'still',
        ...WINDOW,
        reach: 2,
        seconds: 12,
        time: ['night'],
        reads: [
          'Behind the shutter somebody asks for things in a high voice, and says no to them in a low one.',
          '"A little less light, please, Mr Pell? NO. Only one notch? No. ... Oh, very well," says the low one.',
        ],
      },
    },
    {
      goal: 'Talk to Cuthbert Pell behind his hut',
      waiting:
        'Eleven? Then it is not my eyes. Go gently with him. He will say yes to anything at all.',
      task: {
        by: 'talk',
        person: 'cuthbert',
        lines: [
          'You heard. Yes. Somebody asked if the light might be one notch lower. It shone on their pillow. I said yes.',
          'The next year it was somebody else. Only one notch! They were so polite. I did the filing myself, at noon.',
          'I never told any of them about the others. Three of them live here still. I have it all in a book.',
        ],
      },
    },
    {
      goal: 'Ask three people about their one notch',
      waiting: 'Who asked for that? Not that I shall say anything. I shall only LOOK at them.',
      task: {
        by: 'gather',
        parts: [
          {
            id: 'bettany',
            goal: 'Ask Bettany Cope at the inn',
            task: {
              by: 'talk',
              person: 'bettany',
              lines: [
                'It came in at the spare room, once a minute, all night. The guests thought that it was breakfast.',
                'ONE notch. Nobody can see one notch. ... How many? Oh dear. Put it back up. I shall sew a curtain.',
              ],
            },
          },
          {
            id: 'gideon',
            goal: 'Ask Gideon Burr',
            task: {
              by: 'talk',
              person: 'gideon',
              lines: [
                'It lit up the woodpile. I took it for morning, and chopped. Three nights running. I was so tired.',
                'I do have a door. I could have shut it. Tell her that I am going to shut it.',
              ],
            },
          },
          {
            id: 'nell',
            goal: 'Ask Nell Tidewell on the beach',
            task: {
              by: 'talk',
              person: 'nell',
              lines: [
                'The crabs came up to dance in it. On my roof. In rows. I asked for one notch, and not a hair more.',
                'So did everybody? Then there is nobody to be cross with. What a pity. I had a good word ready.',
              ],
            },
          },
        ],
      },
    },
    {
      goal: 'Help Cuthbert Pell to say no',
      waiting:
        'I could turn it up tonight, and in a year somebody will ask him for a notch. See to him first.',
      task: {
        by: 'persuade',
        person: 'cuthbert',
        rounds: [
          {
            says: [
              'They want it back? All of them? Then it only wants somebody who says no to the next one. Oh dear.',
              'Ask me for something. Go on. Something that I ought not to give you. I shall try.',
            ],
            answers: [
              {
                id: 'your-chair',
                say: 'May I have your chair?',
                answer:
                  'Yes, of course, I was hardly ... Oh. That went the wrong way. Something larger?',
              },
              {
                id: 'one-goose',
                say: 'May I keep a goose in the hut?',
                answer:
                  'Only ONE? Well, then. ... You see? That is just how it began the last time.',
              },
              {
                id: 'put-it-out',
                say: 'May I put the great light out?',
                answer:
                  'OUT? With boats on the ... N. Nnn. I had it! It was in my mouth! Did you see it?',
              },
            ],
          },
          {
            says: ['Nnn. It is stuck behind my teeth. How do other people get it out?'],
            answers: [
              {
                id: 'louder',
                say: 'Louder. That is all.',
                answer: 'YES! ... No. I mean, no, that was a yes. It is so well worn in.',
              },
              {
                id: 'to-the-sea',
                say: 'Tell it to the sea.',
                answer: 'The sea? It has never asked me for anything politely. ... Stand back.',
              },
              {
                id: 'be-cross',
                say: 'Be cross with me first.',
                answer: 'With you? But you have been so kind about it. Would you like my chair?',
              },
            ],
          },
        ],
        lines: [
          'No. NO! No, you may NOT! ... Did you hear? It went right out over the berths. A gull sat down.',
          'I shall write it on a card for the window, under the other card. Tell Morwen to throw the wheel away.',
        ],
      },
    },
    {
      goal: 'Light the nine old lamps for the great light',
      waiting:
        'I have it in pieces, for the new wheel. The old lamps must do it. Amos Gutteridge has the pole.',
      task: { by: 'lamps' },
    },
    {
      goal: 'Tell Morwen that the lamps are lit',
      task: {
        by: 'talk',
        person: 'morwen',
        lines: [
          'Nine, and not one asked to be lower. The new wheel is in. I turned it up, and it went ON going up.',
          'The Arches have waved back. Bryony Fetch writes that she set her clock by it. She says that I am late.',
          'I had this rod by me for whoever came next, and never knew what they would do. It leaves a light on.',
        ],
      },
    },
  ],
  prize: { coins: 900, xp: 1_100, rod: 'latelight-rod' },
};

// ---------------------------------------------------------------- Coral Steps

/** Under the lowest tread of the first stairs, as one stands before it. */
const TREAD = onCoral(-19, 17);
/** Where everything that is dropped on the island ends up. */
const CORNER = { x: -43.5, z: 23.4 } as const;
/** Where Tobias dries what he paints. */
const DRYING = onCoral(-20.7, 23.3);

const rolled = (id: string, x: number, z: number, tells: string) => ({
  id,
  ...onCoral(CORNER.x + x, CORNER.z + z),
  y: SAND,
  stands: `rolled-${id}`,
  tells: [tells],
});

const IT_ROLLS_TO_THE_LEFT: Quest = {
  id: 'it-rolls-to-the-left',
  name: 'It Rolls to the Left',
  kind: 'main',
  giver: 'corin',
  needs: { level: 19, visited: 'coral-steps', quests: ['as-things-roll'] },
  ask: [
    'You did well with the paper fish. It was easy to teach. It is only what everything here does all day.',
    'Doors swing to the left. Soup leans. I made a level, and it rolled off the bench. To the left.',
    'I would find out why myself, but I am holding the shelf. Would you? Begin where it all ends up.',
  ],
  replies: [
    {
      say: 'You could let go of the shelf.',
      answer: 'I did, once. I have the other half of it in the back.',
    },
    {
      say: 'Is it not just the hill?',
      answer:
        'It is a STAIR. Whoever built it could build. This came on later. One day the soup was straight.',
    },
  ],
  no: 'Then mind the door as you go. It opens by itself, and shuts by itself, in that order.',
  off: 'Your OTHER left!',
  steps: [
    {
      goal: 'See what has rolled into the corner',
      waiting:
        'All the way to the left, on the sand. Whatever anybody has dropped is there. I miss a plane.',
      task: {
        by: 'find',
        label: 'Pick it up',
        reach: 1.7,
        spots: [
          rolled(
            'cup',
            0,
            0,
            'A cup of tea. It has come down one stair and along the whole beach, and it is still full.',
          ),
          rolled(
            'melon',
            1.8,
            1.4,
            'A melon, with a bite out of it. Somebody must have run beside it for a while.',
          ),
          rolled(
            'spool',
            -1.5,
            1.9,
            'A spool of thread. The other end is still up in the village, in a trouser leg.',
          ),
          rolled(
            'plane',
            0.4,
            1.9,
            "Corin's plane. It has shaved the beach quite flat for the last three metres.",
          ),
          rolled(
            'button',
            3.4,
            3,
            'A button as wide as a plate. Whoever lost it has not noticed yet, or is very large.',
          ),
        ],
        reads: [
          'Five things, and all of them in one corner. If you listen, something else is on its way.',
        ],
      },
    },
    {
      goal: 'Ask four people why it rolls',
      waiting:
        'Ask somebody who knows it all, somebody with beds, somebody with cups, and Fig. Always ask Fig.',
      task: {
        by: 'gather',
        parts: [
          {
            id: 'theodora',
            goal: 'Ask Theodora Plumb',
            task: {
              by: 'talk',
              person: 'theodora',
              lines: [
                'It is the sea, and I have said so for thirty years. The stair is straight. The SEA leans.',
                'It does lean more since the spring. I would not have thought it of a sea. I did not say that.',
              ],
            },
          },
          {
            id: 'ondine',
            goal: 'Ask Ondine Pottle',
            task: {
              by: 'talk',
              person: 'ondine',
              lines: [
                'It was a Tuesday. I had laid nine plates. I turned round, and there were nine plates in the corner.',
                'They had stacked themselves. By size. I have not been able to be cross about it.',
              ],
            },
          },
          {
            id: 'septimus',
            goal: 'Ask Septimus Rill',
            task: {
              by: 'talk',
              person: 'septimus',
              lines: [
                'My cups used to come in first, second and third. Now they all lean on the one side, and nobody bets.',
                'I think that the whole stair is a cup, and somebody is about to drink. But I often think that.',
              ],
            },
          },
          {
            id: 'fig',
            goal: 'Ask Fig',
            task: {
              by: 'talk',
              person: 'fig',
              lines: [
                'It is the bottom step. It goes DOWN when you jump on it. It never used to. I have always jumped on it.',
                'I did tell them. They said, "Not now, Fig." So I have been waiting for when it is now.',
              ],
            },
          },
        ],
      },
    },
    {
      goal: 'Look under the lowest step of the first stairs',
      waiting: 'The bottom step? I have never looked at that one. I am a joiner. I look at joints.',
      task: {
        by: 'visit',
        ...TREAD,
        reach: 1.6,
        reads: [
          'Under the lowest tread is a gap, as thin as a letterbox. The whole stair rocks on it, by a hair.',
          'The dust has kept the shape of what used to be there: square, quite flat, and as thick as a good book.',
        ],
      },
    },
    {
      goal: 'Ask Hester Scruple how thick it was',
      waiting:
        'As thick as WHAT book? Somebody has to measure that. Hester at the Weighhouse would do it for joy.',
      task: {
        by: 'talk',
        person: 'hester',
        lines: [
          'People ask me how heavy. In all my years nobody has asked me how THICK. One moment. My good coat.',
          'By your bit of dust: paper. As thick as anything folded eight times. Opened out, it is as large as a sail.',
          'Then somebody has it opened out, and is very happy with it. Whoever finds good paper always is.',
        ],
      },
    },
    {
      goal: 'Talk to Tobias Wren the painter',
      waiting: 'Who in this village would want a piece of paper as large as a ... Oh. TOBIAS.',
      task: {
        by: 'talk',
        person: 'tobias',
        lines: [
          'Under the stair, yes! In the spring. Nobody was using it. It was only lying there, holding up a stair.',
          'I have painted the sea on it. It is on the beach, drying. I do not know why it came out crooked.',
          'There is some writing on the back, very old. I did not read it. One does not like to pry.',
        ],
      },
    },
    {
      goal: 'Fold up the great sheet on the beach',
      waiting:
        'Fold it on the old creases. If the paint is still wet, so much the better. It will stick.',
      task: {
        by: 'find',
        label: 'Turn it over and fold it',
        model: 'great-sheet',
        reach: 2.8,
        spots: [{ id: 'sheet', ...DRYING, y: SAND, turn: 12 }],
        reads: [
          'On the back, as long as your arm: "HANDS. NECK. BEHIND THE EARS." Eight times over. Seven are ticked.',
          'You take one corner. Fig, Theodora and Corby take the others. You walk together, and apart, eight times.',
          'By the eighth it is the size of a doormat, and it takes all four of you to sit on it.',
        ],
      },
    },
    {
      goal: 'Bow before the lowest step, and push it under',
      waiting: 'It wants to go right in. One has to bow for that. I would, but the shelf.',
      task: {
        by: 'emote',
        emote: 'bow',
        ...TREAD,
        reach: 2.2,
        reads: [
          'It goes in as a hand goes into its own glove. Above you, step by step, the whole stair sits up straight.',
          'All over the village doors close, one after another, quite softly, and stay closed.',
        ],
      },
    },
    {
      goal: 'Keep still while Fig puts a marble down',
      waiting:
        'Fig has a way of trying it. Do not breathe on it. I have let go of the shelf. LOOK.',
      task: {
        by: 'still',
        ...onCoral(-26.4, 8.4),
        reach: 3,
        seconds: 8,
        reads: [
          'Fig puts the marble on the ground, and takes the hand away. Everybody looks at the marble.',
          'The marble does nothing at all. "Is it now NOW?" asks Fig.',
        ],
      },
    },
    {
      goal: 'Tell Corin Vask that it stays',
      task: {
        by: 'talk',
        person: 'corin',
        lines: [
          'I put my level down, and it stayed. I have been sitting here and looking at it. It is a very good level.',
          'So that was a list of things to wash. Somebody is one short. I should keep out of their way.',
          'Here is the cup that was on the shelf. Seven like it went under. Feed it, and it says thank you.',
        ],
      },
    },
  ],
  prize: { coins: 1_500, xp: 1_700, rod: 'eighth-cup-rod' },
  leaves: [{ id: 'folded-list', model: 'folded-list', ...onCoral(-19, 16.3), y: SAND, turn: 0 }],
};

// ---------------------------------------------------------------- Emberjaw Caldera

const wrongClock = (id: string, at: { x: number; z: number }, y: number, tells: string) => ({
  id,
  ...at,
  y,
  turn: 45,
  stands: 'wrong-clock',
  leaves: 'wrong-clock',
  tells: [tells],
});

const THE_TICK: Quest = {
  id: 'the-tick',
  name: 'The Tick',
  kind: 'main',
  giver: 'barnaby',
  needs: { level: 80, visited: 'emberjaw-caldera', quests: ['when-the-hammer-falls'] },
  ask: [
    'He sleeps more lightly every night. My mother got him off with one verse. I need three, and a biscuit.',
    'Everybody here has a bag packed. Just in case, they say. I have looked in mine. It is all biscuits.',
    'Something keeps at him. Help to play him down. Then stay, and tell me IF it is quiet.',
  ],
  replies: [
    {
      say: 'Perhaps he has slept enough.',
      answer: 'Sssh! ... People have been put off this chin for less.',
    },
    {
      say: 'What if he wakes?',
      answer:
        'Then we are all late for something. There is a plan. I believe that the plan is a clock.',
    },
  ],
  no: 'No. Quite right. Keep your bag by the door.',
  off: 'And walk SOFTLY!',
  steps: [
    {
      goal: 'Help to sing him to sleep, and listen',
      waiting:
        'At four, at noon and at eight. Strike the one that glows, and then the next, to the end.',
      task: { by: 'lull' },
    },
    {
      goal: 'Ask Ignatius Shale what goes on ticking',
      waiting:
        'You hear it too? Tick, tick. I thought that it was my teeth. Ask Ignatius. He explains noises.',
      task: {
        by: 'talk',
        person: 'ignatius',
        lines: [
          'Afterwards, when the hill is quiet? Tick. Tick. Tick. Rocks do that. They cool, and then they tick.',
          'Once a second, to the hair, for nine years. A VERY regular sort of cooling. I have written to people.',
          'It is loudest at the side, under the overhang. You would call that an ear. Go by water, at night.',
        ],
      },
    },
    {
      goal: 'Go by boat and listen under his ear, at night',
      waiting: 'Round the side of his head, by water. I would come, but I would want to hum.',
      task: {
        by: 'visit',
        ...emberjaw(-41, -22),
        reach: 7,
        afloat: true,
        time: ['night'],
        reads: [
          'Under the corner of his pillow stands an alarm clock as big as a cottage. Its two bells look like ears.',
          'A label hangs from it. "In case he wakes. So that we hear of it in good time. With love, the town."',
          'It is set for the morning. It has been set for every morning for nine years. He has only just slept through.',
        ],
      },
    },
    {
      goal: 'Ask Ottilie Tarry on Stopclock how to stop it',
      waiting:
        'OUR clock? We all put money in for that! It was to warn us when ... Oh. Oh, no. Ask Ottilie Tarry.',
      task: {
        by: 'talk',
        person: 'ottilie',
        lines: [
          'So it rings to tell you that he is awake, and he is awake because it rings. I do sell a lot of those.',
          'You must not stop it with your hand. It would ring at once, out of spite. One asks it the wrong time.',
          'Three clocks in that town are wrong. Turn each of its hands on by as much as one of them is out.',
          'The short hand by the one at the forge, the long hand by the smokehouse, the red one by the inn.',
        ],
      },
    },
    {
      goal: 'Read the three wrong clocks of the town',
      waiting:
        'At the forge, by the smokehouse, and down at the inn. We go by whichever is kindest.',
      task: {
        by: 'find',
        label: 'Read the clock',
        reach: 1.8,
        spots: [
          wrongClock(
            'forge',
            emberjaw(-6.4, 8.9),
            JAW.tongue,
            'The clock at the forge is TWO hours fast. "So that they come on time," says a card. "They do not."',
          ),
          wrongClock(
            'smokehouse',
            emberjaw(7.4, 8.2),
            JAW.tongue,
            'The clock by the smokehouse is FIVE hours fast. It has been smoked. It thinks that it is supper.',
          ),
          wrongClock(
            'inn',
            emberjaw(-3, 35.7),
            SAND,
            'The clock at the inn is THREE hours fast. "Then they feel that they have slept," says a card.',
          ),
        ],
        reads: ['Two for the short hand, five for the long hand, three for the red one.'],
      },
    },
    {
      goal: 'Turn the three hands on by as many marks',
      waiting:
        'They come up through his cheek, by the ear. Two for the short, five for the long, three for the red.',
      task: { by: 'solve', puzzle: 'wrong-time' },
    },
    {
      goal: 'Hold your breath by his ear',
      waiting: 'Everybody has stopped. The forge, the tooth, the soup. Go up and be still. Go on!',
      task: {
        by: 'still',
        ...emberjaw(-22, -25),
        reach: 4,
        seconds: 20,
        reads: [
          'Tick, it says. Tick. Then it looks at one hand, and at another, and begins to doubt itself. Ti',
          'Nothing comes after it. Under you the whole pillow goes down, a long way, and he sighs right out to sea.',
        ],
      },
    },
    {
      goal: 'Tell Barnaby Thrum that it is quiet',
      task: {
        by: 'talk',
        person: 'barnaby',
        lines: [
          'It stopped at a minute to. I heard it NOT go. I have never heard anything so good, and I play the anvil.',
          'We have pulled it out from under him, up to where all can see it. It is right twice a day.',
          'That is more than any other clock we have. Ysolt says that this is yours now, off her wall. Mind the hammer.',
        ],
      },
    },
  ],
  prize: { coins: 12_000, xp: 12_000, rod: 'snooze-rod' },
  leaves: [
    { id: 'town-clock', model: 'town-clock', ...emberjaw(-24.6, -28), y: JAW.face, turn: 45 },
  ],
};

export const TALE_PUZZLES: readonly Puzzle[] = [
  {
    id: 'wrong-time',
    kind: 'turn',
    label: 'Turn the hand on by one',
    reach: 1.9,
    model: 'spindle-hand',
    lift: 0.62,
    together: true,
    pieces: [
      { id: 'short', ...emberjaw(-24, -23), y: JAW.face, turn: 0, scale: 0.8 },
      { id: 'long', ...emberjaw(-22, -25), y: JAW.face, turn: 0, scale: 1.15 },
      { id: 'red', ...emberjaw(-20, -23), y: JAW.face, turn: 0 },
    ],
  },
];

// ---------------------------------------------------------------- the parcel

const stamp = (id: string, goal: string, person: string, line: string): GatherPart => ({
  id,
  goal,
  task: { by: 'talk', person, lines: [line] },
});

/** It goes no farther than eight stamps until there is somebody at the bottom of the sea to send it down to. */
const STILL_UP: Quest = {
  id: 'to-whoever-is-still-up',
  name: 'To Whoever Is Still Up',
  kind: 'chain',
  giver: 'linus',
  needs: { level: 20 },
  ask: [
    'This has come back again. It has been sent back so often that nobody knows any more who sent it.',
    'The address has worn off. "To whoever is still up," it says, and that is all. I have tried. I was asleep.',
    'With enough stamps on it a parcel goes ANYWHERE. That is the rule. Would you take it round? No hurry.',
  ],
  replies: [
    {
      say: 'What is in it?',
      answer: 'It is about as heavy as a cup. I have not shaken it. I have not shaken it twice.',
    },
    {
      say: 'How many stamps?',
      answer: 'Eight. After eight there is no form for sending it back.',
    },
  ],
  no: 'Then it goes back on the shelf. It is used to the shelf.',
  off: 'It has waited LONGER!',
  steps: [
    {
      goal: 'Have the parcel stamped in eight places',
      waiting:
        'Each large town has somebody with a stamp. The eighth, I hear, is a small person on a small island.',
      task: {
        by: 'gather',
        parts: [
          stamp(
            'lanternquay',
            'Linus Dockett, Lanternquay',
            'linus',
            'The first one. There. I have pressed quite hard, so that it knows we mean it.',
          ),
          stamp(
            'coral-steps',
            'Hilarion Stagg, Coral Steps',
            'hilarion',
            'For the top of the stairs? No? It may go anywhere, and need not go UP? What a very good parcel.',
          ),
          stamp(
            'mistmere-fen',
            'Osbert Quagg, Mistmere Fen',
            'osbert',
            'I have had this one before. Four times. The stamp may run a little. Here they all do.',
          ),
          stamp(
            'emberjaw-caldera',
            'Fergus Flint, Emberjaw Caldera',
            'fergus',
            'It is not even BROWN. Take it, quickly, before I grow fond of it. There is your stamp. Go!',
          ),
          stamp(
            'frostspire-reach',
            'Torvald Skein, Frostspire Reach',
            'torvald',
            'I breathed on the stamp first. Do not put it down here, or it will stay. We have a wall of those.',
          ),
          stamp(
            'lashings',
            'Kek, the gull at Lashings',
            'kek',
            'Kek. (He stands on the parcel, and thinks. It now has a stamp, in the shape of a foot.)',
          ),
          stamp(
            'swelter',
            'Mayor Tuppence, Swelter',
            'tuppence',
            'Is it still up? Still up. Up. (The town has written that down. By law nobody sleeps before nine.)',
          ),
          stamp(
            'seven-alone',
            'Nib, on Seven Alone',
            'nib',
            'Post? HERE? I have a stamp. I made it out of a potato, and nobody ever came. HOLD STILL.',
          ),
        ],
      },
    },
    {
      goal: 'Take the parcel back to Linus Dockett',
      task: {
        by: 'talk',
        person: 'linus',
        lines: [
          'Eight! Look, by the foot, the ink has brought up some more of the address. "As far down as there is."',
          'Nobody carries post down there. Not yet. But now it may not be sent BACK, either. So it waits.',
          'I have stood it by the box, and I leave a lamp on. Somebody ought to be up. Here, for your boots.',
        ],
      },
    },
  ],
  prize: { coins: 6_000, xp: 6_500 },
  leaves: [
    {
      id: 'stamped-parcel',
      model: 'stamped-parcel',
      ...at.postOffice(-1.2, 2.8),
      y: LAWN,
      turn: 100,
    },
  ],
};

export const TOWN_TALES: readonly Quest[] = [ONE_NOTCH, IT_ROLLS_TO_THE_LEFT, THE_TICK, STILL_UP];

const forQuest = (id: string, name: string, quest: Quest): Title => ({
  id,
  name,
  earn: { by: 'quest', quest: quest.id },
});

export const TALE_TITLES: readonly Title[] = [
  forQuest('turned-it-up', 'Turned It Up', ONE_NOTCH),
  forQuest('the-eighth-fold', 'The Eighth Fold', IT_ROLLS_TO_THE_LEFT),
  forQuest('a-minute-to', 'A Minute To', THE_TICK),
  forQuest('still-up', 'Still Up', STILL_UP),
];
