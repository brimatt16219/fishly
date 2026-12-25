import { HIGH, KEEL, LOW, SHUT_MOUTH, STOPP } from './insides/choirInsides.ts';
import { inRoom } from './insides/index.ts';
import { onSpire } from './places/choir/at.ts';
import { SPIRE } from './places/choir/index.ts';
import type { HiddenPlace, Townsperson } from './types.ts';

const { quay: QUAY, step: STEP } = SPIRE;

/**
 * The first eleven people of the Sunken Choir (task 5.25): four up on the Spire and seven
 * below. Every line must be true of the game, as in `townsfolk.ts`. One of them is of stone.
 */
export const CHOIR_FOLK: readonly Townsperson[] = [
  {
    id: 'compline',
    name: 'Keeper Compline',
    role: 'Keeps the shrine',
    area: 'lanternquay',
    ...onSpire(11.4, 0.2),
    y: STEP,
    turn: -30,
    reach: 2.6,
    greeting: 'Shh. This is the second verse.',
    lines: [
      'There are two whirlpools, one on either hand. They only take a boat that sails right into the dark of them.',
      'Without a suit you wake here, with everything you had. I put a pillow out. It is no trouble.',
      'In a suit, let it have you. It is quite gentle, once one stops steering.',
    ],
    says: [
      {
        when: { done: 'the-missing-note', days: 1 },
        greet: 'Do you hear? No, exactly.',
        line: 'It used to go flat, a hair each year. I sat up last night to hear it do it, and it did not.',
      },
      {
        when: { met: 'long' },
        line: 'I aired your pillow every morning. One never knows, and I like to do it.',
      },
    ],
    after: {
      quest: 'the-missing-note',
      line: 'Seven verses I knew. I sing the eighth now as I sweep. It turns out that it is about sweeping.',
    },
  },
  {
    id: 'brasse',
    name: 'Leopold Brasse',
    role: 'Sells suits',
    area: 'lanternquay',
    ...onSpire(-11.8, -0.6),
    y: STEP,
    turn: 50,
    reach: 2.6,
    greeting: 'You have shoulders for brass.',
    lines: [
      'Canvas for the Dock, the Nave and the Foundry. Brass for the Streets and the Rose Room. Never the other way.',
      'White arches, and gold coming down through them like honey. I could weep. I have never been, of course.',
      'I get sick on a footstool. But I read everything that comes up on a slate, and I write most of it down.',
    ],
    says: [
      {
        when: { done: 'five-parts' },
        line: 'You wear the one that I sewed! Turn round. No, the other way. I should like to see the seam from behind.',
      },
      {
        when: { rod: 'driftwood-rod' },
        line: 'A stick from a beach, in a sea like this? I sold a man a cork suit once. You are braver.',
      },
    ],
    after: {
      quest: 'five-parts',
      line: 'It fits you as if you had grown it. Tell me about the arches again. Slowly.',
    },
  },
  {
    id: 'gasp',
    name: 'Augustin Gasp',
    role: 'Ferryman of the air',
    area: 'lanternquay',
    ...onSpire(10.8, 9.6),
    y: QUAY,
    turn: -10,
    reach: 2.6,
    greeting: 'Breathe in. That one was free.',
    lines: [
      'Air, by the jar. Spring is nice. Autumn is nearly out, somebody down there will drink nothing else.',
      'I let the bell down, and I wind it up. The first time down you go by water. I do not make the rules, it does.',
      'Every fourth hour they change the song, and all the water goes across to the other side. You will hear it.',
    ],
    says: [
      {
        when: { weather: ['wind'] },
        line: 'Free air today, all over the place. It is ruin. I hold a jar up now and then, to be polite.',
      },
      {
        when: { weather: ['fog'] },
        greet: 'Do not breathe that.',
        line: 'Fog. It is air that somebody has had already. I would not put it in a jar.',
      },
    ],
  },
  {
    id: 'margery',
    name: 'Margery Thwaite',
    role: 'Just leaving',
    area: 'lanternquay',
    ...onSpire(-0.6, 13.6),
    y: QUAY,
    turn: 10,
    reach: 2.4,
    greeting: 'I shall not stop. I am just off.',
    lines: [
      "I came for my son's boat. It went down, and he came up. He is a baker now. It has been eleven years.",
      'I have packed. I only want to hear how the verse ends, and then they begin the next one.',
    ],
    says: [
      {
        when: { weather: ['fog'] },
        line: 'In fog nobody finds the quay. I ring a spoon in a cup, and they come in after that. It works on geese too.',
      },
      {
        when: { page: { area: 'sunken-choir', share: 0.5 } },
        line: 'Half of all that swims down there, and in your own handwriting! I shall want to see that with my glasses on.',
      },
    ],
    after: {
      quest: 'the-missing-note',
      line: 'So that is how it ends. Well. I have written to him that I am coming. I may just hear it once more.',
    },
  },
  {
    id: 'keel',
    name: 'Drusilla Keel',
    role: 'Buys fish',
    area: 'lanternquay',
    ...inRoom('choir-dock', KEEL.x, KEEL.z - 1.3),
    y: LOW,
    turn: 0,
    // As far as the other side of her scales, from where one sells.
    reach: 5,
    greeting: 'Put it down. Gently! Oh, look.',
    lines: [
      'I do not WANT to weigh it. It has a face. But if you must, it is four pounds, and I am very sorry.',
      'Boats come down here every day, and they stand and drip, and then somebody whistles and they are gone.',
    ],
    says: [
      {
        when: { rod: 'upbeat-rod' },
        line: 'You have the one that begins too early. A keel begins too early as well: it is there before the ship.',
      },
      {
        when: { time: ['night'] },
        line: 'At night I hear them settle on their cradles. A boat sighs, you know, when nobody is looking.',
      },
    ],
  },
  {
    id: 'stopp',
    name: 'Ludovic Stopp',
    role: 'Tunes rods',
    area: 'lanternquay',
    ...inRoom('choir-dock', STOPP.x - 3.6, STOPP.z + 0.4),
    y: LOW,
    turn: 0,
    reach: 2.4,
    greeting: 'Flat. Not you. Well. A little.',
    lines: [
      'A rod is a string that somebody has made up its mind for. I only ask it which note it had in mind.',
      'Over each pool in the Nave are strokes. One is high, four is deep. The one that glows is singing loudest.',
      'Fish in the loud one bite sooner. Every hour it is somebody else, or they would sulk.',
    ],
    says: [
      {
        when: { rod: 'rose-window-rod' },
        line: 'Do not stand still with it so near my rack. The others go quiet. They have never done that for me.',
      },
      {
        when: { rod: 'spare-verse-rod' },
        line: 'That one is in tune with something that has not been sung yet. I have a headache. A nice one.',
      },
    ],
    after: {
      quest: 'pane-by-pane',
      line: 'It hums before you do now. That is manners. One cannot teach it to wood.',
    },
  },
  {
    // Why the city went down is said here, once, by the way.
    id: 'mopp',
    name: 'Eustace Mopp',
    role: 'Verger',
    area: 'lanternquay',
    ...inRoom('choir-nave', 4.2, 10.4),
    y: HIGH,
    turn: -20,
    reach: 2.6,
    greeting: 'Mind, that step is wet.',
    lines: [
      'I have swept the sea off these steps since it came. I am down to one more step than when I began.',
      'Why it went down? Somebody under us was trying to sleep, and it is a lullaby. So we came nearer. Mind.',
      'Low song, the west side fills. High song, the east. It comes slowly, and sets you on the step.',
    ],
    says: [
      {
        when: { done: 'the-missing-note' },
        line: 'Eight verses! That is one more between me and the end of the shift. I do not mind. I have a good mop.',
      },
      {
        when: { time: ['dawn'] },
        line: 'It goes to the left, I mop the left. It goes right, I mop the right. I have never seen this floor dry.',
      },
    ],
  },
  {
    id: 'cecily',
    name: 'Cecily Round',
    role: 'Chorister',
    area: 'lanternquay',
    ...inRoom('choir-nave', -3.6, -11.4),
    y: HIGH,
    turn: 30,
    reach: 2.4,
    greeting: 'Aaaaaah. Quick, he has it.',
    lines: [
      'We hold one note between us, my brother and I. While he has it I can talk. Two sentences, as a rule.',
      'Aaaaaaaah. Excuse me. It was my turn.',
    ],
    says: [
      {
        when: { done: 'the-missing-note' },
        line: 'I heard it! The new one, from the back! I came in a beat late, for joy, and nobody has said a word about it.',
      },
      {
        when: { time: ['night'] },
        line: 'At night we hum. It is not sleeping if one hums. Cyril snores, but he snores in thirds.',
      },
    ],
  },
  {
    id: 'cyril',
    name: 'Cyril Round',
    role: 'Chorister',
    area: 'lanternquay',
    ...inRoom('choir-nave', 3.6, -11.4),
    y: HIGH,
    turn: -30,
    reach: 2.4,
    greeting: '... aaaaaah. There. Hers.',
    lines: [
      'We have not had supper at the same time since we were six. I am told that she likes soup.',
      'Between two songs everybody breathes in. It is the only quiet we get, and I always spend it listening.',
    ],
    says: [
      {
        when: { done: 'the-missing-note' },
        line: 'She came in late, on the eighth. I noticed, and I said nothing. That is what I call a friend.',
      },
      {
        when: { weather: ['storm'] },
        line: 'There is weather up there today, I hear. We only get what is left of it: a very long, very low hum.',
      },
    ],
  },
  {
    // The singer with its mouth shut. It is of stone, and has been told that it is loud.
    id: 'third-voice',
    name: 'The Third Voice',
    role: 'Stone singer',
    area: 'lanternquay',
    ...inRoom('choir-nave', SHUT_MOUTH.x, SHUT_MOUTH.z),
    y: HIGH,
    turn: -90,
    reach: 2.4,
    greeting: '(Its mouth is shut.)',
    lines: [
      '(Twenty-three of them have their mouths open. This one looks at the floor.)',
      '(If you hold your ear to it, there is something. It is very small, and exactly in tune.)',
    ],
    says: [
      {
        when: { done: 'the-missing-note' },
        line: '(It is singing. It does not stop for you. But it leans over a little, so that you may stand nearer.)',
      },
      {
        when: { time: ['dawn', 'dusk'] },
        line: '(A drop runs down its cheek. It is only the water that came up here an hour ago. Probably.)',
      },
    ],
    after: {
      quest: 'the-missing-note',
      line: '(Its mouth is open. It is not loud at all. It is what the others were standing on.)',
    },
  },
  {
    id: 'gervase',
    name: 'Gervase Clapp',
    role: 'Bell-founder',
    area: 'lanternquay',
    ...inRoom('choir-foundry', 4.4, -5.4),
    y: LOW,
    turn: 40,
    reach: 2.6,
    greeting: 'Hm, hm, HM, and then... no.',
    lines: [
      'There is a note missing. I hum up to it on this side, and I hum up to it on that side. In between is a hole.',
      'Bells want cooling slowly. The carp in that water have been cooled so slowly that they ring.',
      'From here to the Streets there is a back door. Not in canvas, please. It is a long way down from there.',
    ],
    says: [
      {
        when: { done: 'a-bell-that-walks' },
        line: 'Walk up and down. Yes. A little flat at the left knee. That will go once it has seen something of the world.',
      },
      {
        when: { weather: ['rain'] },
        line: 'It rains up there? I can tell by the ring of the metal. Rain is an A. It has always been an A.',
      },
    ],
    after: {
      quest: 'the-missing-note',
      line: 'Hm, hm, HM, hm. THERE it is. It was in the building the whole time. It only wanted asking.',
    },
  },
];

/** What is hidden there. Each is found at the end of a way that only one of the songs lays open, or by looking up. */
export const CHOIR_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'the-first-boots',
    island: 'sunken-choir',
    name: 'The first boots',
    hint: 'Under a lid, under the tenors, while they are resting.',
    label: 'Look at the boots',
    ...inRoom('choir-crypt', 0, -0.9),
    y: LOW,
    reach: 1.8,
    lines: [
      'A pair of diving boots, soled with lead, side by side on a cushion. The laces have been ironed.',
      'On a card: HE CAME DOWN TO TELL US TO STOP. HE STAYED FOR THE SECOND VERSE. BASS.',
    ],
    prize: { coins: 8_000, xp: 9_000 },
  },
  {
    id: 'the-held-breath',
    island: 'sunken-choir',
    name: 'The held breath',
    hint: 'It is there for as long as nobody sings.',
    label: 'Sit down for a moment',
    ...inRoom('choir-breath', 1.8, -0.4),
    y: LOW,
    reach: 1.4,
    lines: [
      'Nothing sings in here. You had forgotten that there was such a thing. The chair is still warm.',
      'Somebody has cut lines into the wall, one for each time they came in here. It goes round the room twice.',
    ],
    prize: { coins: 8_000, xp: 9_000 },
  },
  {
    id: 'three-peg-washing',
    island: 'sunken-choir',
    name: 'Washing, nearly dry',
    hint: 'It has hung in the east of the Streets since the water came.',
    label: 'Feel whether it is dry',
    ...inRoom('choir-streets', 32.4, 12.6),
    y: LOW,
    reach: 2,
    lines: [
      'A shirt, a very small shirt, and a tablecloth. Still damp. Give it until Thursday.',
      'In the pocket of the small shirt is a note, folded eight times. It says: BACK FOR TEA.',
    ],
    prize: { coins: 8_000, xp: 9_000 },
  },
  {
    id: 'your-own-keel',
    island: 'sunken-choir',
    name: 'Your own keel',
    hint: 'Find a window in the Dry Dock, and look up instead of out.',
    label: 'Look up by the glass',
    ...inRoom('choir-dock', -16, -18.6),
    y: LOW,
    reach: 2,
    lines: [
      'Far up is a bright skin with small dark leaves on it. Every one is a boat, seen from below.',
      'One of them has a rope hanging down, and somebody leaning over the side. They are looking at the lit windows.',
    ],
    prize: { coins: 8_000, xp: 9_000 },
  },
];
