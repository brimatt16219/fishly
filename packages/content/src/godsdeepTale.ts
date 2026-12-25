import { HIGH, LOW, TRAY } from './insides/godsdeepInsides.ts';
import { inRoom } from './insides/index.ts';
import { onSoundings } from './places/godsdeep/at.ts';
import { PLUMB, SOUNDINGS } from './places/godsdeep/index.ts';
import type { GatherPart, Quest, Title } from './types.ts';

const spot = (id: string, room: string, x: number, z: number, y: number = LOW) => ({
  id,
  ...inRoom(room, x, z),
  y,
  stands: `deep-isle-${id}`,
});

const depth = (id: string, goal: string, habitat: string): GatherPart => ({
  id,
  goal,
  task: { by: 'catch', count: 1, area: 'godsdeep', habitat },
});

/** The tale of the Godsdeep (task 5.27). Nobody is ever woken, and nothing in it is an end. */
export const GODSDEEP_QUESTS: readonly Quest[] = [
  {
    id: 'how-deep-is-it',
    name: 'How Deep Is It',
    kind: 'main',
    giver: 'nought',
    needs: { level: 235, visited: 'godsdeep' },
    soon: 'I should like to ask you something, but not yet. It is a deep question. Come back heavier.',
    ask: [
      'I have been clerk of depths for nineteen years, and I have one question, and I have never answered it.',
      'How deep is it? Every line comes up with the end still on it, and every number is wrong by lunch.',
      'You have a rod, and you do not seem to hurry. Would you go down and measure it, bit by bit, properly?',
    ],
    replies: [
      {
        say: 'How do I get down?',
        answer:
          'In the cage. Dorothea will want to put a suit on you first. Let her. She counts well.',
      },
      {
        say: 'What if there is no bottom?',
        answer: '(He puts his pencil down.) Then I shall need a wider column.',
      },
    ],
    no: 'No. Well. It will still be there. That is rather the trouble with it.',
    off: 'A question mark, then. Pencil.',
    steps: [
      {
        goal: 'Go down to the Lamp Ledge',
        waiting:
          'The cage hangs at the edge of the hole. In a pressure suit, or it will be a short visit.',
        task: {
          by: 'visit',
          ...inRoom('deep-ledge', -20, -12),
          reach: 12,
          reads: [
            'Glass sponges stand about like a garden of lamps. Each of them has kept a little of the day.',
            'The rope hums as the cage goes up again. Below the ledge it is blue, and then it is not.',
          ],
        },
      },
      {
        goal: 'Land a fish from each of the five depths',
        waiting:
          'By the edge, hold, and let go at the mark you want. The last hangs under the Ink, at its brink.',
        task: {
          by: 'gather',
          parts: [
            depth('day', 'One from forty metres', 'first-rope'),
            depth('dusk', 'One from the last of the day', 'last-daylight'),
            depth('table', 'One from beside the Long Table', 'table-water'),
            depth('ink', 'One out of the Ink', 'the-ink'),
            depth('his', 'One from two thousand metres', 'his-water'),
          ],
        },
      },
      {
        goal: 'Take the five numbers to Clement Nought',
        task: {
          by: 'talk',
          person: 'nought',
          lines: [
            '(He writes them down, and looks at them, and rubs out the last. Then he rubs it out again.)',
            'Your line from this morning is still running out. It is not sinking. It is being HELD.',
            'Abner Weir says that he has been at the bottom. He says it every night. I never wrote it down.',
          ],
        },
      },
      {
        goal: 'Ask Abner Weir what is at the bottom',
        waiting: 'He sits where one can buy him a drink.',
        task: {
          by: 'talk',
          person: 'weir',
          lines: [
            'A bed, I told them, and they laughed. So I told it funnier. It is still a bed. Somebody is in it.',
            'He is no monster. He went fishing. It was a long evening, and he thought: I shall just close my eyes.',
            'He put his tackle box down beside the table, tidy as anything. Somebody minds it. He has manners.',
          ],
          replies: [
            { say: 'I believe you.', answer: '(He looks into his cup for quite a while.)' },
            { say: 'Who is he?', answer: 'I did not like to ask. He was asleep.' },
          ],
        },
      },
      {
        goal: 'Find who minds the tackle box',
        waiting: 'North of the Long Table, behind the head end. It has a lid.',
        task: {
          by: 'talk',
          person: 'nip',
          lines: [
            'Whose is it? I have never been told. One does not ask. One keeps the hooks apart.',
            'But there is a tray with eight places, and they are EMPTY. He took them out to look at, and nodded off.',
            'Eight little islands. They rolled down the ledges. I am too old for stairs. Would you bring them?',
          ],
        },
      },
      {
        goal: 'Pick up eight small islands on the ledges',
        waiting: 'Two on the Lamp Ledge, three by the table, and three in the Ink.',
        task: {
          by: 'find',
          label: 'Pick up the island',
          reach: 2,
          spots: [
            spot('crown', 'deep-ledge', 31, -12, HIGH),
            spot('coral', 'deep-ledge', -34, 4),
            spot('fen', 'deep-table', -20, -12, HIGH),
            spot('swelter', 'deep-table', 0, 8),
            spot('ember', 'deep-table', 35, 17),
            spot('frost', 'deep-ink', 8, 6),
            spot('choir', 'deep-ink', -29, 11),
            spot('quay', 'deep-ink', 28, -9),
          ],
          reads: [
            'One is hot, one is cold, one hums. The last is the smallest of them, and has a lighthouse like a pin.',
            'You look very closely. On the quay there is room for one person to stand, and fish.',
          ],
        },
      },
      {
        goal: 'Put them back into their tray',
        waiting:
          'It is at the back of the box. Each has a place of its own shape. Do not mix them up.',
        task: {
          by: 'find',
          label: 'Put the islands back',
          leaves: 'deep-islands',
          reach: 2.4,
          spots: [{ id: 'the-tray', ...inRoom('deep-box', TRAY.x, TRAY.z), y: LOW + 1.02 }],
          reads: [
            'They fit. Each clicks as it goes in, and the whole box gives a small sigh, as a drawer does.',
            '(Old Nip looks for a long time.) So THAT is what they are for. They are what he fishes with.',
          ],
        },
      },
      {
        goal: 'Go to the Bedside, softly',
        waiting:
          'Beyond the Ink. It lets in whoever has stood through one fight with the Weatherback, won or lost.',
        task: {
          by: 'visit',
          ...inRoom('deep-bed', 0, 18),
          reach: 9,
          reads: [
            'You had thought of a wall, and it is a cheek. You had thought of wind. It goes in, and it goes out.',
            'In one great hand he holds a rod, as gently as one holds a cup. It has not slipped in all this time.',
          ],
        },
      },
      {
        goal: 'Wave him good night, before the pillow',
        waiting: 'Do not wake him. Nobody ever needs to. It is only polite to say good night.',
        task: {
          by: 'emote',
          emote: 'wave',
          ...inRoom('deep-bed', 0, -6.4),
          reach: 8,
          reads: [
            'For a while nothing happens. Then, very slowly, he yawns. Your ears pop. Every tide comes in.',
            'He settles down, and smiles, and says one word in his sleep. It is: "...biting?" And he sleeps on.',
          ],
        },
      },
      {
        goal: 'Tell Old Nip whose box it is',
        waiting: 'He minds the box, and nobody has ever told him for whom.',
        task: {
          by: 'talk',
          person: 'nip',
          lines: [
            'A person? With a hat? And he went FISHING? (He sits down.) Then I minded it right, all along.',
            'This is the spare one. He lends it to anybody who asks. Nobody ever has. It does not like to break.',
            'Tell your clerk that it is as deep as he is tired. And come again. The evening is long, down here.',
          ],
        },
      },
    ],
    prize: { coins: 190_000, xp: 150_000, rod: 'not-today-rod' },
  },
];

/** The deed of the main rod (`deeds.ts`): it is a light, and wants to be left on. */
export const NIGHT_DEED: Quest = {
  id: 'a-light-left-on',
  name: 'A Light Left On',
  kind: 'deed',
  opens: 'night-light-rod',
  stands: { ...onSoundings(PLUMB.x + 3.2, PLUMB.z - 2.4), y: SOUNDINGS.deck, turn: 30 },
  giver: 'plumb',
  needs: { level: 245, visited: 'godsdeep' },
  ask: [
    'It is straight, it is finished, and it does not light. I have tried oil. I have tried asking.',
    'It is a night light, you see. It will not come on for itself. There has to be somebody who is glad of it.',
    'Take it where it is darkest, and stand there with it, and do nothing. Nothing at all. For somebody else.',
  ],
  replies: [
    { say: 'Who would be glad of it?', answer: 'I have no idea. I only make them straight.' },
    {
      say: 'How long?',
      answer: 'As long as it takes to fall asleep again. It is not so very long.',
    },
  ],
  no: 'Then it stays dark. It is still perfectly straight.',
  steps: [
    {
      goal: 'Stand still in the Ink, and leave the light on',
      waiting: 'Between the two waters, where neither of the walls is to be seen.',
      task: {
        by: 'still',
        ...inRoom('deep-ink', 9, 4),
        reach: 5,
        seconds: 40,
        reads: [
          'Nothing comes. The snow falls. After a while the breathing far below has grown slower.',
          'Something had been a little afraid of the dark, and is not any more. The tip of the rod is warm.',
        ],
      },
    },
    {
      goal: 'Land a fish out of the Ink by night',
      waiting: 'Softly. It is on now. It would be a pity to wave it about.',
      task: { by: 'catch', count: 1, area: 'godsdeep', habitat: 'the-ink', time: ['night'] },
    },
    {
      goal: 'Show Selwyn Plumb that it is lit',
      task: {
        by: 'talk',
        person: 'plumb',
        lines: [
          'It leans! Towards the hole. (He holds a plumb line against it, for a long time.) No. It is right.',
          'It is the only thing up here that hangs as it should. The rest of us are crooked. I always said so.',
        ],
      },
    },
  ],
  prize: { coins: 26_000, xp: 32_000 },
};

export const GODSDEEP_TITLES: readonly Title[] = [
  {
    id: 'five-more-minutes',
    name: 'Five More Minutes',
    earn: { by: 'quest', quest: 'how-deep-is-it' },
  },
  { id: 'out-of-line', name: 'Out of Line', earn: { by: 'page', area: 'godsdeep' } },
];
