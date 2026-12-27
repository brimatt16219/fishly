import { THAW } from './frostFolk.ts';
import { FROST_BEDS, FROST_CELLS, FROST_FLOOR, FROST_LISTEN } from './insides/frostInsides.ts';
import { inRoom } from './insides/index.ts';
import { byRibs, LEVEL, onBoot, onHand, onReach } from './places/frostspireReach/at.ts';
import type { HiddenPlace, Passage, Puzzle, Quest, QuestSpot, Requester, Title } from './types.ts';

const { vamp: VAMP, top: TOP, welt: WELT, arm1: ONE, arm3: THREE, palm: PALM } = LEVEL;
const ICE = TOP + 0.1;

const spot = (
  at: { x: number; z: number },
  more: Pick<QuestSpot, 'id' | 'y'>,
  turn = 45,
): QuestSpot => ({ ...more, ...at, turn });

/** Where the old climber's rod lies in the ice, and the four sides one saws along. */
const ROD = byRibs(-6.6, -16.6);
const ROUND_ROD = [
  { id: 'near-side', ...byRibs(-6.6, -15.2) },
  { id: 'left-side', ...byRibs(-8.3, -16.6) },
  { id: 'far-side', ...byRibs(-6.6, -17.9) },
  { id: 'right-side', ...byRibs(-4.9, -16.6) },
].map((side) => ({ ...side, y: ICE }));
/** The marks that a boy has made, where the ice has his giant by the ankle. */
const CHALK = onBoot(-4.6, -11.4);
const LACES = [
  { id: 'left-holes', ...onBoot(-7, 5.8) },
  { id: 'right-holes', ...onBoot(7, 5.8) },
];
const SITTING_STONE = onReach(-41, -4.4);

export const FROST_QUESTS: readonly Quest[] = [
  {
    // Teaches the cold, by somebody who knows it.
    id: 'as-far-as-your-breath',
    name: 'As Far as Your Breath',
    kind: 'errand',
    giver: 'wenke',
    needs: { visited: 'frostspire-reach' },
    ask: [
      'You have no idea, have you? Nobody has. I will show you, and it will not hurt. Not much.',
      'Walk out on the bone until you see your own breath, and then a bit. Count to five. Then come straight back.',
      'It closes in from the edges. That is how you know. Turn round, and it lets go of you in three steps.',
    ],
    steps: [
      {
        goal: 'Walk out on the bone and look down',
        waiting: 'Not yet. Out there, to where the bone is worn. I can see you from here.',
        task: {
          by: 'visit',
          ...onReach(47, 25),
          reach: 3,
          reads: [
            'The cold takes hold of your sleeves and looks into them. Far below, the water is as green as glass.',
            'You have about a quarter of a minute out here. Half of it is for the way back.',
          ],
        },
      },
      {
        goal: 'Go back to Wenke and her kettle',
        task: {
          by: 'talk',
          person: 'wenke',
          lines: [
            'There. Now you know where it is, and it knows you. That is manners, up here.',
            'If you stay too long you wake up at the shrine with a blanket on, and everything still in your bag.',
            'Sunniva has coats, down in the Boot. The felt one is for here. Take this. It is hot.',
          ],
        },
      },
    ],
    prize: { coins: 2_500, xp: 3_000, bait: { id: 'hot-crumb', count: 20 } },
  },
  {
    id: 'the-last-forty-steps',
    name: 'The Last Forty Steps',
    kind: 'main',
    giver: 'ottmar',
    // As the rod at its end asks for.
    needs: { level: 88, visited: 'frostspire-reach' },
    soon: 'There is something I would ask of somebody. Not yet of you. Fish a while longer first.',
    ask: [
      'Five of them went up to light his lamp. They stopped here for soles. I did all five pairs myself.',
      'That was twenty years ago, and not one of those pairs has come back to be mended. So they are not walking.',
      'Would you go up and see what is keeping them? Begin with Wenke. She is only just over the edge.',
    ],
    steps: [
      {
        goal: 'Ask Wenke Strand what is keeping her',
        waiting: 'The first hut, where the bones begin. She will offer you tea. Take it.',
        task: {
          by: 'talk',
          person: 'wenke',
          lines: [
            'Keeping me? Nothing is keeping me. I am waiting for Anselm to come back and say how it is.',
            'He went over to the pillar to look. If you are going that way, tell him that the tea is still warm.',
          ],
        },
      },
      {
        goal: 'Find Anselm Crook on the pillar',
        waiting: 'Out on the bone, half way over. There is a hut with flowers.',
        task: {
          by: 'talk',
          person: 'anselm',
          lines: [
            'Wenke is waiting for ME? But I am waiting for Tove. She was going to shout if it was all right.',
            'It is windy. She may well have shouted. Would you ask her?',
          ],
        },
      },
      {
        goal: 'Ask Tove Latch whether she shouted',
        waiting: 'The hut on the far bank, with the skis on it.',
        task: {
          by: 'talk',
          person: 'tove',
          lines: [
            'I was going to shout as soon as Perrin waved. He took the good brazier up to the first shelf of the arm.',
            'You turn left at his ribs, and up. You will want the warmer coat. He did not have one, now that I think of it.',
          ],
        },
      },
      {
        goal: "Light Perrin's brazier for him",
        waiting: 'Up the first stairs on the arm, by the great bone. Take the coat of down.',
        task: {
          by: 'find',
          label: 'Light the brazier',
          leaves: 'perrin-fire',
          model: 'perrin-pan',
          reach: 1.8,
          spots: [spot(onReach(-62.8, -30.4), { id: 'good-brazier', y: ONE })],
        },
      },
      {
        goal: 'Stand quite still by him until he thaws',
        waiting: 'Is he talking yet? He used to talk a great deal.',
        task: {
          by: 'still',
          ...onReach(-64, -30.6),
          reach: 3,
          seconds: THAW.seconds,
          reads: [
            'Tick, says the ice. Tick, tick. It runs down his collar, and his eyes follow it, and then they follow you.',
            'As far as his belt it lets him go. He breathes in, for what must be the first time in some years.',
          ],
        },
      },
      {
        goal: 'Hear what Perrin Thole has to say',
        waiting: 'Out of the ice? Then he will be talking. Let him. It is the quickest way.',
        task: {
          by: 'talk',
          person: 'perrin',
          lines: [
            '... and THAT is why I never trust a brazier. Oh. Hello. Have I been long?',
            'I was going to wave. Then I thought I would wait until Hjalmar was up, and wave for both of us.',
            'He went on by himself. He was always the one who would really do it. He will be up there by now.',
          ],
        },
      },
      {
        goal: 'Find Old Hjalmar Vane below the hand',
        waiting: 'As high as one can go. He was the oldest of them, and that was then.',
        task: {
          by: 'talk',
          person: 'hjalmar',
          lines: [
            'They sent you? All of them? They were waiting for me. I see. And I was waiting for...',
            'I dropped my rod on the lake. I had meant to catch one fish out of his palm, before I lit it. One.',
            'Without the rod it did not seem right to go on. So I sat down, to think how to say it to the others.',
          ],
        },
      },
      {
        goal: "Saw Hjalmar's rod out of the lake",
        waiting:
          'By the doors of the Rib Hall, a little way out. You can see it as you go by. I never do go by.',
        task: {
          by: 'find',
          label: 'Saw along the edge',
          leaves: 'saw-cut',
          reach: 1.4,
          spots: ROUND_ROD,
          reads: [
            'The block comes up like a drawer, with the rod in it, and turns over once in the light.',
            'There is still a hook on the line, and still a crumb on the hook. It would not have done for bait.',
          ],
        },
      },
      {
        goal: 'Take the rod up to Old Hjalmar',
        waiting: 'Is that his? He made it himself. I did the grip. Go on, take it up to him.',
        task: {
          by: 'talk',
          person: 'hjalmar',
          lines: [
            'There you are. Look at you. You have not a scratch. It is I who have the scratches.',
            'I will go now. No. You go. You walk ahead, and I shall walk where you have walked. Then it is only following.',
          ],
        },
      },
      {
        goal: 'Go up the last forty steps, slowly',
        waiting: 'I am right behind you. Do not look round, or I shall have to stop.',
        task: {
          by: 'find',
          label: 'Hang up the small lamp',
          leaves: 'hjalmar-lamp',
          reach: 1.8,
          spots: [spot(onHand(-1.2, 8.4), { id: 'last-step', y: PALM })],
          reads: [
            'Thirty-eight. Thirty-nine. Forty. There is one more step than he had counted, and he takes it.',
            'He does not say anything. Below you, one after another, four small lights come on along the way that you came.',
            'They have seen it. Somebody is waving. It is very hard to see somebody wave in the snow.',
          ],
        },
      },
      {
        goal: 'Speak with Old Hjalmar Vane',
        waiting: 'We saw it, from down here. I had something in my eye. Is he all right?',
        task: {
          by: 'talk',
          person: 'hjalmar',
          lines: [
            'He was going to hang it up there, you know. For everybody. And he got cold, and thought he would rest his arm.',
            'Forty steps. That is all it ever is. I might have told him so, if I had come up.',
            'Keep the rod. It was made for one fish out of that pool. You had better see to it.',
          ],
        },
      },
    ],
    prize: { coins: 45_000, xp: 40_000, rod: 'fortieth-step-rod' },
    leaves: [
      { ...spot(ROD, { id: 'rod-gone', y: ICE }), model: 'rod-hollow' },
      { ...spot(onHand(-3.4, 9.6), { id: 'chair', y: PALM }, 20), model: 'hjalmar-chair' },
    ],
  },
  {
    id: 'three-kettles',
    name: 'Three Kettles',
    kind: 'chain',
    giver: 'anselm',
    needs: { quests: ['as-far-as-your-breath'] },
    ask: [
      'We each have a kettle, and none of us has had soup since we stopped. One gets shy of asking.',
      'Wenke likes eel. I like char, off the lake. Tove likes anything with more bone in it than is sensible.',
      'If you took them round, I believe that we might all eat at the same time. That would nearly be together.',
    ],
    steps: [
      {
        goal: 'Bring Wenke Strand two Splint Eels',
        waiting: 'Over the rope, either side of the bridge. They come up already bandaged.',
        task: {
          by: 'bring',
          person: 'wenke',
          fish: 'splint-eel',
          count: 2,
          lines: [
            'From Anselm? He remembered. I am going to put the big pot on.',
            'Tell him that I shall take the lid off at seven, and he is to take his off at seven as well.',
          ],
        },
      },
      {
        goal: 'Bring Anselm Crook two Breath Chars',
        waiting:
          'From under the lake. A window with one shape in it, that is a char, as often as not.',
        task: {
          by: 'bring',
          person: 'anselm',
          fish: 'breath-char',
          count: 2,
          lines: [
            'At seven. Yes. I can smell hers from here if the wind drops. It has not dropped since we came.',
            'One more, for Tove, and then it is all three.',
          ],
        },
      },
      {
        goal: 'Bring Tove Latch two Marrowbone Gobies',
        waiting: 'In the warm water inside his arm. They look like what they taste of.',
        task: {
          by: 'bring',
          person: 'tove',
          fish: 'marrowbone-goby',
          count: 2,
          lines: [
            'Oh, that is clever of him. That is very nearly dinner.',
            'We had a sledge between us, and dogs. They are at the Boot, getting fat. They know the way in the dark.',
            'Say that Tove says so. They will pull you up to the lake, and the sledge will take you down.',
          ],
        },
      },
    ],
    prize: { coins: 16_000, xp: 12_000 },
    leaves: [
      { ...spot(onReach(62.2, 20.4), { id: 'kettle-one', y: TOP }), model: 'hut-kettle' },
      { ...spot(onReach(30, 31.4), { id: 'kettle-two', y: TOP }), model: 'hut-kettle' },
      { ...spot(onReach(-7, 20), { id: 'kettle-three', y: TOP }), model: 'hut-kettle' },
    ],
  },
  {
    id: 'a-lace-for-the-boot',
    name: 'A Lace for the Boot',
    kind: 'chain',
    giver: 'ottmar',
    needs: { level: 40 },
    soon: 'The third lace is going. I shall ask you about that when you have been about a little more.',
    ask: [
      'The third lace from the top has forty years in it, and it has begun to talk. I need a new one.',
      'There is one place where they still lay rope that thick, and it stands on legs. Ask Juno Truck.',
      'And it wants to be red. He had red ones. I have found the threads, down in the welt.',
    ],
    steps: [
      {
        goal: 'Ask Juno Truck at Long Legs for rope',
        waiting: 'At Long Legs, the village on stilts, far down the sea to the south.',
        task: {
          by: 'talk',
          person: 'juno',
          lines: [
            'How thick? HOW thick? What is it for? A boot. No, do not tell me any more. I want to think about it.',
            'I will lay it from the top winch, and let it hang to the water. Here is the end of it. Mind, it goes on.',
          ],
        },
      },
      {
        goal: 'Ask Linnet Kilner in the Fen for red',
        waiting:
          'Red that stays red in snow. There is a potter in Mistmere Fen who mixes such things.',
        task: {
          by: 'talk',
          person: 'linnet',
          lines: [
            'For snow it wants to be a warmer red than you think, or it looks like an accident.',
            'Leave it in the slip until it has forgotten what colour it was. There. That is a red one could follow home.',
          ],
        },
      },
      {
        goal: 'Thread the new lace on the Boot',
        waiting: 'Between the two rows of holes. It goes over, not under. He was left-handed.',
        task: {
          by: 'find',
          label: 'Pull the lace through',
          leaves: 'lace-knot',
          reach: 1.9,
          spots: LACES.map(({ id, x, z }) => spot({ x, z }, { id, y: VAMP })),
        },
      },
      {
        goal: 'Tell Ottmar Lasting that it holds',
        task: {
          by: 'talk',
          person: 'ottmar',
          lines: [
            'Over, not under. Good. Nobody will ever see the difference, but him.',
            'When he does get up, he will put his foot in this, and it will fit. That is all I have ever wanted of a boot.',
          ],
        },
      },
    ],
    prize: { coins: 14_000, xp: 11_000 },
    leaves: [{ ...spot(onBoot(0, 5.8), { id: 'new-lace', y: VAMP }), model: 'red-lace' }],
  },
  {
    id: 'chalk-marks',
    name: 'Chalk Marks',
    kind: 'errand',
    giver: 'eskil',
    ask: [
      'You are a grown-up. You can be a witness. Witnesses have to look three times.',
      'Read the line for me when it is just light, and at noon or so, and when it is properly dark. Write it down.',
    ],
    steps: [
      {
        goal: 'Read the chalk line at dawn',
        waiting: 'At DAWN. I am not allowed out then. That is why I need you.',
        task: {
          by: 'find',
          label: 'Read the line',
          reach: 1.7,
          time: ['dawn'],
          spots: [spot(CHALK, { id: 'line-at-dawn', y: TOP })],
          reads: ['The ice stands at the line that says ME. It is exactly on it.'],
        },
      },
      {
        goal: 'Read the chalk line by day',
        waiting:
          'Now the middle one. In the day. It is always boring things in the day, but we have to.',
        task: {
          by: 'find',
          label: 'Read the line',
          reach: 1.7,
          time: ['day'],
          spots: [spot(CHALK, { id: 'line-by-day', y: TOP })],
          reads: ['It stands a finger lower. You wait a while. It is a finger higher again.'],
        },
      },
      {
        goal: 'Read the chalk line at night',
        waiting: 'And at night. Take somebody with you if you are scared. I would not be.',
        task: {
          by: 'find',
          label: 'Read the line',
          reach: 1.7,
          time: ['night'],
          spots: [spot(CHALK, { id: 'line-at-night', y: TOP })],
          reads: [
            'Up a finger, and down a finger, and up. It takes about as long as it takes to say so.',
            'You find that you have been breathing along with it.',
          ],
        },
      },
      {
        goal: 'Tell Eskil what you have seen',
        task: {
          by: 'talk',
          person: 'eskil',
          lines: [
            'Up AND down? So he did not move. He is... Oh.',
            'Oh, that is much better. I do not have to be a witness any more. I can just be here.',
            'You can have this. I got it for being good, and I was not, really.',
          ],
        },
      },
    ],
    prize: { coins: 6_500, xp: 7_000, bait: { id: 'goldleaf-minnow', count: 10 } },
    leaves: [{ ...spot(CHALK, { id: 'chalk-done', y: TOP }), model: 'chalk-smile' }],
  },
  {
    id: 'how-old-is-your-ice',
    name: 'How Old Is Your Ice',
    kind: 'chain',
    giver: 'dagny',
    needs: { quests: ['as-far-as-your-breath'] },
    ask: [
      'Every winter has a note, and the lake has all of them, one on another. I am missing the lowest.',
      'It is under a stone that came down the Arm, and there it sits. I have asked it. I have pushed it.',
      'First fish me three out of a pane that has gone dark. I want to know that you can hear what is large.',
    ],
    steps: [
      {
        goal: 'Land three fish out of dark panes',
        waiting:
          'A window with something long and slow in it. Saw close by, and let it come to the light.',
        task: { by: 'catch', count: 3, area: 'frostspire-reach', habitat: 'dark-pane' },
      },
      {
        goal: 'Move the stone while the snow slides',
        waiting:
          'It sits at the foot of the slide. At five and eleven, morning and evening, the whole hill lets go.',
        task: {
          by: 'find',
          label: 'Push the stone',
          model: 'sitting-stone',
          leaves: 'moved-stone',
          reach: 2.2,
          sliding: true,
          spots: [spot(SITTING_STONE, { id: 'stone', y: TOP }, 20)],
          reads: [
            'The ground hums. The stone hums with it, and for as long as it does it weighs nothing at all.',
            'Where it sat, the ice is as blue as the inside of an eye. You knock on it, and it answers.',
          ],
        },
      },
      {
        goal: 'Tell Dagny Ringe what the ice said',
        task: {
          by: 'talk',
          person: 'dagny',
          lines: [
            'That low? Then it is older than the lake. Then it is as old as he is.',
            'It is the note that he was humming when he came. Now I have the whole tune. It is a very ordinary one.',
          ],
        },
      },
    ],
    prize: { coins: 18_000, xp: 15_000, bait: { id: 'marrow-dab', count: 40 } },
  },
  {
    // The other way to the Down Suit (`hazards.ts`).
    id: 'three-warm-things',
    name: 'Three Warm Things',
    kind: 'chain',
    giver: 'ivar',
    needs: { level: 60 },
    soon: 'You are cold. I could do something about that, for somebody who had been about a bit more.',
    ask: [
      'I can make you a suit that he himself would call warm. The down I have. What I lack is reasons for it.',
      'It wants three warm things sewn into the lining, and none of them can come from here.',
      'Something from a kettle, something from a bed, and something from a fire that was kept for somebody.',
    ],
    steps: [
      {
        goal: 'Ask Berrin Hobday for something warm',
        waiting:
          'From a kettle. There is a rock not far from Lanternquay that boils, and a smith on it.',
        task: {
          by: 'talk',
          person: 'berrin',
          lines: [
            'Warm? I have nothing else. Here is the lid of the first pot I ever made. It has not cooled yet.',
            'Do not put it in with anything you are fond of.',
          ],
        },
      },
      {
        goal: 'Show Ivar Combe a Footwarmer',
        waiting: 'From a bed. In the mouth of the giant in the north-east, on the shore. It swims.',
        task: {
          by: 'show',
          person: 'ivar',
          wants: { fish: 'footwarmer' },
          lines: [
            'That is disgraceful. It is still hot. Hold it up, I need both hands to draw.',
            'I have the pattern. You keep the fish. I should only sit on it. One more. The fire is the hard one.',
          ],
          wrong:
            'I have felt it, and it is as cold as I am. It must be one that somebody has slept on.',
        },
      },
      {
        goal: 'Ask Morwen Hale about a kept fire',
        waiting:
          'A fire that was kept for somebody. You will know who. Everybody who sails knows one.',
        task: {
          by: 'talk',
          person: 'morwen',
          lines: [
            'Thirty-one years, and I have never let it go out. There is always somebody who is late.',
            'Take the end of the old wick. It will not light again, but it has not forgotten how.',
          ],
        },
      },
      {
        goal: 'Take the old wick to Ivar Combe',
        task: {
          by: 'talk',
          person: 'ivar',
          lines: [
            'That is the one. That goes over the heart. The lid goes in the back, and the pattern of the fish in the seat.',
            'There. You could sleep in his hand in that. People have, he says, but he does not say who.',
          ],
        },
      },
    ],
    prize: { coins: 2_000, xp: 14_000, gear: 'down-suit' },
  },
  {
    id: 'something-green',
    name: 'Something Green',
    kind: 'errand',
    giver: 'solveig',
    ask: [
      'Three of my beds have never come up. It is warm enough for oranges in here, and not for them.',
      'They want the water from the bath, inside his arm. But the water will not come without its fish.',
    ],
    steps: [
      {
        goal: 'Land three fish in the warm spring',
        waiting: 'Through the mouth of the bone on the second shelf, and left at the market.',
        task: { by: 'catch', count: 3, area: 'frostspire-reach', habitat: 'warm-spring' },
      },
      {
        goal: 'Pour it over the three bare beds',
        waiting: 'The three bare ones. Slowly. They have waited longer than you have.',
        task: {
          by: 'find',
          label: 'Pour it out',
          model: 'bare-bed',
          leaves: 'heart-bed',
          reach: 1.7,
          spots: FROST_BEDS.map(({ id, x, z }) => ({
            id,
            ...inRoom('greenheart', x, z),
            y: FROST_FLOOR,
          })),
          reads: [
            'Nothing happens. Then the heart beats, once, and all three of them come up at the same time.',
          ],
        },
      },
      {
        goal: 'Show Solveig Tansy her flowers',
        task: {
          by: 'talk',
          person: 'solveig',
          lines: [
            'They have his colour. I did not know he had one.',
            'Ten a minute, now. Do not tell anybody. They would only start expecting something of him.',
          ],
        },
      },
    ],
    prize: { coins: 12_000, xp: 11_000 },
  },
  {
    id: 'what-the-marrow-hums',
    name: 'What the Marrow Hums',
    kind: 'errand',
    giver: 'ivar',
    ask: [
      'There is a lift at the well. It goes up to his hand, and I have never got it to go for me.',
      'It hums a note, and waits for the tune. The cells hum that all day, too fast for anybody to follow.',
      'Stand at the stone, and they do it slowly. It is never the same for two people. Do not ask your friends.',
    ],
    steps: [
      {
        goal: 'Hear the tune, and play it on the cells',
        waiting:
          'At the stone with the hollow in it. Then the six cells along the back, one after another.',
        task: { by: 'solve', puzzle: 'marrow-cells' },
      },
      {
        goal: 'Tell Ivar Combe that it answered',
        task: {
          by: 'talk',
          person: 'ivar',
          lines: [
            'I heard it. I heard it GO. Nine winters I have been humming at that basket.',
            'What was yours? No, do not. It is like asking somebody what they wished.',
          ],
        },
      },
    ],
    prize: { coins: 15_000, xp: 13_000 },
  },
];

export const FROST_PUZZLES: readonly Puzzle[] = [
  {
    id: 'marrow-cells',
    kind: 'order',
    label: 'Touch the cell',
    reach: 1.3,
    model: 'marrow-cell',
    lift: 0.5,
    pieces: FROST_CELLS.map(({ id, x, z }) => ({
      id,
      ...inRoom('marrow-market', x, z),
      y: FROST_FLOOR,
    })),
    sings: {
      label: 'Put your ear to it',
      ...inRoom('marrow-market', FROST_LISTEN.x, FROST_LISTEN.z + 0.9),
      reach: 1.4,
    },
  },
];

export const FROST_PASSAGES: readonly Passage[] = [
  {
    id: 'dogs-up',
    label: 'Up, with the dogs',
    quest: 'three-kettles',
    ...onReach(101, 74.8),
    reach: 1.9,
    to: byRibs(12.6, 26.4),
  },
  {
    id: 'sledge-down',
    label: 'Down, by sledge',
    quest: 'three-kettles',
    ...byRibs(14.8, 27.6),
    reach: 1.9,
    to: onReach(103.4, 76.6),
  },
  {
    id: 'slide-down',
    label: 'Slide down to the lake',
    quest: 'the-last-forty-steps',
    ...onHand(26, 6.4),
    reach: 1.8,
    to: byRibs(13.4, -22),
  },
];

/** What nobody points to on the Reach, by the rules of `hidden.ts`. */
export const FROST_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'mouse-at-home',
    island: 'frostspire-reach',
    name: 'Somebody at home',
    hint: "In the cobbler's shop lies a doormat the size of a stamp.",
    label: 'Sit down for a moment',
    ...inRoom('mouse-parlour', 1.2, 0.4),
    y: FROST_FLOOR,
    reach: 1.5,
    lines: [
      'The table is a spool, and it is laid for two. Under the bed stands one good boot, and a place for the other.',
      'A note, in handwriting you have to hold up to the light: GONE TO LOOK. HE WOULD HAVE DONE IT FOR ME.',
      'It would be rude to take the crumb. You leave one of yours beside it. Somebody has made up the stove.',
    ],
    prize: { coins: 5_000, xp: 5_000, bait: { id: 'hot-crumb', count: 10 } },
  },
  {
    id: 'name-in-the-cuff',
    island: 'frostspire-reach',
    name: 'The name in his cuff',
    hint: 'His sleeve lies on the arm. It will have a name sewn in it.',
    label: 'Turn back the cuff',
    ...onReach(-88.4, -80.6),
    y: THREE,
    reach: 2,
    lines: [
      'A label as wide as a bed, in careful cross-stitch: ALGERE. IF FOUND, SEND HIM BACK TO THE BOAT.',
      'Under it, in another thread: He said it got dark too early here. He said that he would only be a moment.',
      'And smaller: Supper is under a plate.',
    ],
    prize: { coins: 6_000, xp: 8_000 },
  },
  {
    id: 'not-his-tooth',
    island: 'frostspire-reach',
    name: 'A tooth that is not his',
    hint: 'Among the small bones of his wrist stands one with a root.',
    label: 'Look at it closely',
    ...onHand(20.8, 28.2),
    y: THREE,
    reach: 1.8,
    lines: [
      'This is no knuckle. It is a tooth, a front one, lower, as large as a hut, and it is warm.',
      'It has been carried here, a long way, and set down out of the wind, where he would see it.',
      'Somewhere there is a sleeper with a gap. Somebody meant these two to have something of each other.',
    ],
    prize: { coins: 5_500, xp: 7_000 },
  },
  {
    id: 'shadow-that-waves',
    island: 'frostspire-reach',
    name: 'The one who waves back',
    hint: 'Look for yourself in the lake, behind the boat in the ice.',
    label: 'Look into the ice',
    ...byRibs(-21.8, 11.8),
    y: ICE,
    reach: 1.7,
    lines: [
      'There you are, the wrong way up, as in any ice. You wave. You wave back.',
      'You put your hand down. It waves for a little while longer, as one does to somebody on a boat.',
    ],
    prize: { coins: 3_500, xp: 5_000, bait: { id: 'marrow-dab', count: 20 } },
  },
  {
    id: 'one-ski',
    island: 'frostspire-reach',
    name: 'The right one',
    hint: 'Everybody has a left one. The top fence knows more.',
    label: 'Pull it out of the drift',
    ...onReach(-43.4, -79),
    y: THREE,
    reach: 1.7,
    lines: [
      'A ski. You turn it over twice to be sure. It is the RIGHT one.',
      'You stand there for some time. There is nobody about. You put it back, for whoever has been looking longer.',
    ],
    prize: { coins: 8_000, xp: 3_000 },
  },
  {
    id: 'other-boot',
    island: 'frostspire-reach',
    name: 'The smallest boot',
    hint: 'Beside the largest boot there is stands its opposite.',
    label: 'Crouch down',
    ...onBoot(-12.6, 25.6),
    y: WELT,
    reach: 1.5,
    lines: [
      'A boot as long as your finger, with a window in it, and a light in the window.',
      'On the sole somebody has written, in ink: PAID. O. LASTING. So he does know.',
    ],
    prize: { coins: 2_500, xp: 3_000 },
  },
  {
    id: 'kettle-for-nobody',
    island: 'frostspire-reach',
    name: 'The third bunk',
    hint: 'One hut is always warm, and nobody has seen who lives there.',
    label: 'Try the door',
    ...onReach(-63.6, -69.4),
    y: THREE,
    reach: 1.7,
    lines: [
      'It is not locked. Three bunks, two of them made. The stove is hot, and the kettle has just been taken off.',
      'On the table lies a glass ball with snow in it, and a price. Behind the hatch somebody holds very still.',
      'They only sell when nobody would be out.',
    ],
    prize: { coins: 3_000, xp: 5_000, bait: { id: 'hot-crumb', count: 15 } },
  },
];

export const FROST_REQUESTS: readonly Requester[] = [
  {
    person: 'runa',
    area: 'frostspire-reach',
    ask: [
      'There are three I would like, and I will not say why. One is enough. Do not look so interested.',
      'New out of the ice, mind. I have a customer who writes in capitals.',
    ],
    thanks: [
      'That is the one. That is EXACTLY the one. Do not look so pleased, I have to haggle now.',
    ],
  },
];

export const FROST_PLACE_TITLES: readonly Title[] = [
  {
    id: 'back-before-supper',
    name: 'Back Before Supper',
    earn: { by: 'places', ids: FROST_HIDDEN.map(({ id }) => id) },
  },
];
