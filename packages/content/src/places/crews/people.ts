import type { ParrotRules } from '../../crewTypes.ts';
import { at as quay } from '../../maps/quayPlaces.ts';
import type { Quest, QuestSpot, Townsperson } from '../../types.ts';
import { onShip, QUAY } from '../lashings/at.ts';
import { wreckAngle } from '../lashings/ships.ts';
import { aboard, at, onQuay } from './steps.ts';

type Person = Omit<Townsperson, 'area' | 'x' | 'y' | 'z' | 'turn'>;
const stands = ({ x, y, z }: QuestSpot, turn: number, person: Person): Townsperson => ({
  ...person,
  area: 'lanternquay',
  x,
  y,
  z,
  turn: (((turn % 360) + 540) % 360) - 180,
});
const square = onShip(wreckAngle('square')).turn;

/**
 * Who came to Lashings with the crews (tasks 5.67.3 and 5.116.3): one of the dead, who
 * speaks for the Overdue at the third gangway; the seller; and the customs, who is a gull.
 */
export const CREW_FOLK: readonly Townsperson[] = [
  stands(aboard('dot', 'square', -1.0, 9.4), square + 165, {
    id: 'dot',
    name: 'Dot Lately',
    role: 'Of the Overdue, late',
    reach: 2.4,
    greeting: 'Oh! You can see me. How nice.',
    lines: [
      'We are the Overdue. We died owing, all of us, and one does not like to simply leave.',
      'The gangway stays in until the Bailers and the Searchers both swear by you. We were taken in once.',
      'It is only a loan, up there. The ship. The candle. I am not sure about the ceiling.',
    ],
    says: [
      {
        when: { weather: ['wind', 'storm'] },
        greet: 'Hold on to me. Oh. No.',
        line: 'It blows right through one. I had forgotten that it is meant to be unpleasant.',
      },
      {
        when: { time: ['dawn'] },
        line: 'I go pale at this hour. Paler. If I stop in the middle of a word, it is nothing that you',
      },
      {
        when: { rank: { crew: 'bailers', least: 5 } },
        line: 'Captain Brack swears by you. We heard him swear. We could not tell that it was praise, at first.',
      },
      {
        when: { rank: { crew: 'overdue', least: 1 } },
        line: 'I told the others that you came back. There was a bet. Nobody can pay it, but we were all very excited.',
      },
      {
        when: { rank: { crew: 'overdue', least: 3 } },
        line: 'You are Long Overdue. That took Nathaniel sixty years, and he was not even trying to be nice.',
      },
      {
        when: { rank: { crew: 'overdue', least: 5 } },
        greet: 'Quits, dear. We are quits.',
        line: 'There is nothing you owe us. I had to look up what one says to somebody like that. It is "Good evening".',
      },
    ],
  }),
  stands(aboard('jethro', 'square', -0.8, -9.6), square + 90, {
    id: 'jethro',
    name: 'Jethro Knockdown',
    role: 'Sells. Suffers',
    reach: 2.2,
    greeting: 'For you? For you, I weep.',
    lines: [
      'Everything on this barrow has its price. It is a sad price, and I am a sad man. Make me an offer.',
      'I look into your purse first. I say so openly. Another man would do it behind your back.',
      'Say a little less than I do, and I come down. Say much too little, and I cover the barrow. I am made of glass.',
    ],
    says: [
      {
        when: { weather: ['rain', 'storm'] },
        greet: 'Wet goods! Same price!',
        line: 'The rain is free. I want you to notice that. Anybody else here would have mentioned it on the bill.',
      },
      {
        when: { time: ['night'] },
        line: 'At night I am cheaper. No, I am not. But I sound it, do I not? It is the lamp.',
      },
      {
        when: { done: 'somebody-tells-the-parrot' },
        line: 'You told the parrot. I had eleven crackers here for the day somebody did. Nine years I have kept them.',
      },
      {
        when: { number: { of: 'rods', least: 8 } },
        line: '{n} rods, and you stand there and tell me that you cannot stretch to the asking price.',
      },
      {
        when: { rank: { crew: 'bailers', least: 3 } },
        line: 'One of the Bailers! For you people I have a price. It is the same price, but I say it LOUDER.',
      },
    ],
  }),
  stands(onQuay('kek', -4.4, 44.5), QUAY.turn, {
    id: 'kek',
    name: 'Kek',
    role: 'Customs. A gull',
    reach: 2.4,
    neck: 1.24,
    greeting: 'Anything to declare?',
    lines: [
      'Customs. Stand on the line. That is not a line, that is a rope. Stand on the rope.',
      'Fish: declare. Bait: declare. Chips: hand over, for testing. All chips are tested here. None has passed.',
      'I have one stamp. It says NO. I turn it round for people I like, and then it says ON.',
    ],
    says: [
      {
        when: { met: 'first' },
        greet: 'YOU. Anything to declare?',
        line: 'First time? Name? Purpose of visit? Do you have, about your person, or in a warm paper bag, any CHIPS?',
        replies: [
          {
            say: 'Nothing to declare.',
            answer: 'NOTHING? Who comes here with NOTHING? Suspicious. Go through.',
          },
          {
            say: 'I had some chips.',
            answer: 'HAD. ... I see. I shall put that down as a bereavement.',
          },
          {
            say: 'You are a gull.',
            answer: 'And I am on DUTY. Off duty I am also a gull. It is a full life.',
          },
        ],
      },
      {
        when: { carrying: { special: 'shiny' } },
        line: 'What is THAT? It glitters. Is it food? Then why is it glittering at me? Move along.',
      },
      {
        when: { weather: ['fog'] },
        line: 'Fog. Undeclared. I have stamped it twice, and it is still coming in.',
      },
      {
        when: { done: 'nothing-to-declare' },
        line: 'You are in the book. Under F, for Friend. Under it, F, for Fries. It was a good page.',
      },
      {
        when: { rank: { crew: 'searchers', least: 2 } },
        line: 'A Searcher. Then you will have a hole to declare. All of you bring holes. There is no FORM for holes.',
      },
    ],
  }),
];

/** Step from which the Purser sits on one's shoulder, and the one at which he is home. */
const [COMES, HOME] = [4, 6];

export const CREW_QUESTS: readonly Quest[] = [
  {
    id: 'nothing-to-declare',
    name: 'Nothing to Declare',
    kind: 'errand',
    giver: 'kek',
    needs: { visited: 'lashings' },
    ask: [
      'You have been through here with nothing to declare. That is not allowed. There is a FORM. It has a box.',
      'Bring me something to put in the box. A fish. I look at it, I write it down, you keep it. I am not an animal.',
    ],
    off: 'You are leaving a box EMPTY!',
    steps: [
      {
        goal: 'Show Kek any fish of yours',
        waiting:
          'The box is still empty. I have drawn a small fish in it, but it did not feel legal.',
        task: {
          by: 'show',
          person: 'kek',
          wants: { rarity: 'common' },
          lines: [
            'Fish, one. Wet, yes. Reason for travelling: "caught". There. Now it wants a stamp, and mine was eaten.',
            'Not by me. By somebody very like me. The Captain of the Searchers has one. It is a potato.',
          ],
          wrong: 'That is not a fish. I know fish. I have known a great many, briefly.',
        },
      },
      {
        goal: 'Borrow a stamp from Captain Maybury',
        waiting:
          'Potato. Ship with the maps. Do not let her read the form. She will hang it upside down.',
        task: {
          by: 'talk',
          person: 'maybury',
          lines: [
            'A stamp? Here. It says "TREASURE". I had it made for when we find some. It has never been used.',
          ],
        },
      },
      {
        goal: 'Bring the stamp back to Kek',
        task: {
          by: 'talk',
          person: 'kek',
          lines: [
            '"Fish, one. TREASURE." ... Nobody has ever filled in a form of mine to the end. I need to look at the sea.',
            'Take these. Confiscated. They were chips when I got them. Now they are more of a crumb.',
          ],
        },
      },
    ],
    prize: { coins: 180, xp: 200, bait: { id: 'bread-crust', count: 25 } },
  },
  {
    id: 'somebody-tells-the-parrot',
    name: 'Someone Tells the Parrot',
    kind: 'chain',
    giver: 'wren',
    needs: { quests: ['three-corks'], visited: 'lashings' },
    ask: [
      'You know the Purser. His Captain died, nine years ago. I was one. Nobody has told him. I mean, NOBODY.',
      'It is always somebody else who ought to. I would, but I am ten. Could you find out who else it is?',
    ],
    replies: [
      {
        say: 'Why has nobody?',
        answer:
          'They say that it would break his heart. But he has been waiting. That is also a thing to do to a heart.',
      },
      {
        say: 'Why me?',
        answer: 'You stand still. People tell things better when they stand still, I think.',
      },
    ],
    no: 'All right. He has waited nine years. He is quite good at it by now.',
    steps: [
      {
        goal: 'Ask who was going to tell the Purser',
        waiting:
          'Ask the grown-ups. Mercy, Nettie, and the Captain. Mind, he hears everything that the Captain whispers.',
        task: {
          by: 'gather',
          parts: [
            {
              id: 'mercy',
              goal: 'Ask Mercy Windlass',
              task: {
                by: 'talk',
                person: 'mercy',
                lines: [
                  'I was going to. I went up with it, one evening. He asked how my husband was. So I went home again.',
                ],
              },
            },
            {
              id: 'nettie',
              goal: 'Ask Nettie Broadbowl',
              task: {
                by: 'talk',
                person: 'nettie',
                lines: [
                  'Me? I cook for the man. He sends the bowl down with a note. How do you put that to a bird?',
                ],
              },
            },
            {
              id: 'brack',
              goal: 'Ask Captain Brack',
              task: {
                by: 'talk',
                person: 'brack',
                lines: [
                  'DEAD? YES. NINE YEARS. NOT A WORD TO THE PARROT. ... WHY IS EVERYBODY LOOKING AT ME LIKE THAT?',
                ],
              },
            },
          ],
        },
      },
      {
        goal: "Look in at the Captain's cabin",
        waiting:
          'The cabin is behind his stall, at the stern. He dusts it himself. I have seen him, with a feather. His own.',
        task: {
          by: 'find',
          label: 'Look in',
          reach: 1.9,
          spots: [aboard('cabin-door', 'buyer', 0.2, -7.0)],
          reads: [
            'It is very clean. A bed, made. A hat, brushed. A chair by the window, turned so that it has the sea.',
            'On the pillow lies one green feather. It has been laid there. It has been laid quite straight.',
          ],
        },
      },
      {
        goal: 'Stand by the Purser and say nothing',
        waiting: 'Did you say it? You have the face of somebody who has not said it.',
        task: {
          by: 'still',
          ...at(aboard('by-him', 'buyer', -0.4, -5.0)),
          reach: 2.4,
          seconds: 12,
        },
      },
      {
        goal: 'Tell the Purser',
        waiting:
          'He looked at you, did he not? He tidies when he is afraid. He tidied the scales twice.',
        task: {
          by: 'talk',
          person: 'purser',
          lines: [
            'You need not. I have known for nine years. I sat by him. I said the last thing. It was "Pieces of eight".',
            'They were all so careful of me. Tiptoeing. I thought: they cannot bear it. So I never let on.',
            'There were four places he was fond of. ... I could shut for an hour. Is there room up there, on that side?',
          ],
          replies: [
            {
              say: 'There is room.',
              answer: 'Then hold still. I am heavier than I look. It is all dignity.',
            },
            { say: 'Mind my ear.', answer: 'It is a very ordinary ear. I shall not be tempted.' },
          ],
        },
      },
      {
        goal: 'Take the Purser where his Captain liked to be',
        waiting: 'He is on your SHOULDER. He is outside! Does he know that it does not rock?',
        task: {
          by: 'gather',
          parts: [
            {
              id: 'bar',
              goal: 'Gullwing Bar, the whole length of the sand',
              task: {
                by: 'visit',
                x: -275.1,
                z: 398.3,
                reach: 9,
                reads: [
                  'The Purser: "He walked up and down here in his socks. For exercise, he said. It was the socks he liked."',
                ],
              },
            },
            {
              id: 'light',
              goal: 'The Snuffed Light',
              task: {
                by: 'visit',
                x: -77.5,
                z: 206.9,
                reach: 9,
                reads: [
                  'The Purser: "We came in too fast. He bowed to the lamp afterwards. He always bowed to what had missed him."',
                ],
              },
            },
            {
              id: 'knoll',
              goal: 'Tidelight Knoll',
              task: {
                by: 'visit',
                x: 176.1,
                z: -164.4,
                reach: 9,
                reads: [
                  'The Purser: "He asked me here what I would like to be, if not a parrot. I said: purser. He said: done."',
                ],
              },
            },
            {
              id: 'quay',
              goal: 'The end of the pier, Lanternquay',
              task: {
                by: 'visit',
                ...quay.pier(0, 17),
                reach: 6,
                reads: [
                  'The Purser: "Here he bought me. For a hat. He said, to the end, that he had got the better of the man."',
                ],
              },
            },
          ],
        },
      },
      {
        goal: 'Take the Purser home to his stall',
        waiting:
          'Is he coming back? Everybody is standing about at the stall. They have dusted it. Badly.',
        task: {
          by: 'talk',
          person: 'purser',
          lines: [
            'Home. I shall leave the cabin as it is. But I think that I may open the window.',
            'Do not tell the others that I know. It is the kindest thing that they have ever done. I would not spoil it.',
            'And if you should have a shoulder to spare again, some afternoon: you need only ask.',
          ],
        },
      },
    ],
    prize: { coins: 1_200, xp: 1_100, bait: { id: 'peeler-crab', count: 30 } },
  },
];

const { x, y, z } = aboard('sign', 'buyer', -1.35, -5.85);
const SIGN = { x, y, z };

export const PARROT: ParrotRules = {
  person: 'purser',
  quest: 'somebody-tells-the-parrot',
  from: COMES,
  to: HOME,
  stays: 20,
  sign: { model: 'lash-back-soon', ...SIGN, turn: wreckAngle('buyer') + 180 },
  says: {
    idle: [
      'I am not looking at the sea. I am looking at the prices. They swim.',
      'You walk like him. He also had two legs, at one time.',
      'Left. No, your other left. No, as you were.',
      'If anybody asks, I am on business.',
      'I have counted your hairs. I am a purser. It passes the time.',
      'He would have said something here. He would have been wrong, but he would have said it.',
    ],
    common: [
      'Common. We do not say so in front of them.',
      'I would give you a fair price. I would sigh, but it would be fair.',
      'That one I have bought before. I know the face.',
    ],
    rare: [
      'Oh, NOW we are talking. I am always talking, but now it is worth it.',
      'Hold it up. Higher. He liked to see them against the light.',
      'I should like to weigh that. Not for the money. For the pleasure.',
    ],
    lost: [
      'Written off. It happens. I have a column for it.',
      'He used to say that it had looked tired anyway.',
    ],
    storm: [
      'In your collar. I am going into your collar. We shall not speak of it.',
      'In weather like this he came out on deck. ... I like it out here. I see why.',
    ],
    night: [
      'It is past closing time everywhere. I have never been out past closing time.',
      'That star is the one he steered by. It is a lamp, on a buoy. I never told him.',
    ],
    home: [
      'There they are. Look at them, pretending to coil rope.',
      'Do not hurry. They like to think that I do not know they are waiting.',
    ],
  },
};
