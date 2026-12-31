import { at } from '../maps/quayPlaces.ts';
import { aboard } from '../places/crews/steps.ts';
import { onShip } from '../places/lashings/at.ts';
import { wreckAngle } from '../places/lashings/ships.ts';
import { onQuarterholm } from '../places/quarterholm.ts';
import type { Say } from '../talkTypes.ts';
import type { HiddenPlace, Quest, QuestSpot, Title, Townsperson } from '../types.ts';
import { inRoom } from './index.ts';
import { BILL, CABINS, HOLD, LOCK_SPOTS, LONG_TABLE, THIRTEENTH } from './lashInsides.ts';

type Person = Omit<Townsperson, 'area' | 'x' | 'z'>;
const within = (room: string, x: number, z: number, person: Person): Townsperson => ({
  ...person,
  area: 'lanternquay',
  ...inRoom(room, x, z),
});

// ---------------------------------------------------------------- the seven locks

/**
 * The locks of the Strongroom, each made by a captain in his or her own likeness.
 * They speak, they look at what one shows them, and they never keep it. What each is
 * asked is a step of the tale; the jokes about thieves get more careful as one goes.
 */
interface Lock {
  id: string;
  name: string;
  role: string;
  greeting: string;
  /** What it asks for, and something about itself. */
  lines: readonly string[];
  says: readonly Say[];
  goal: string;
  area:
    | 'lanternquay'
    | 'near-isles'
    | 'open-sea'
    | 'coral-steps'
    | 'mistmere-fen'
    | 'emberjaw-caldera'
    | 'midway-isles';
  yes: string;
  no: string;
}

const LOCKS: readonly Lock[] = [
  {
    id: 'lock-brack',
    name: "Brack's lock",
    role: 'A lock. It shouts',
    greeting: 'WHO GOES THERE?',
    lines: [
      'SHOW ME A FISH FROM WHERE EVERYBODY BEGINS. THERE IS A LIGHTHOUSE. THERE IS AN OLD MAN ON A PIER.',
      'I GIVE IT BACK. I ONLY WANT TO SEE THAT YOU HAVE BEEN SOMEWHERE.',
    ],
    says: [
      {
        when: { weather: ['storm', 'wind'] },
        line: 'IS THAT WIND? I HEAR IT EVEN IN HERE. OR IT IS BRACK. IT IS HARD TO TELL.',
      },
      {
        when: { done: 'owing' },
        line: 'I AM OPEN. TELL EVERYBODY. NO: TELL NOBODY. I HAVE JUST DONE IT MYSELF.',
      },
    ],
    goal: 'One from where everybody begins',
    area: 'lanternquay',
    yes: 'THAT IS ONE. ONE BOLT. BEWARE OF THIEVES. THEY MADE THIS DOOR.',
    no: 'NO. WHERE YOU CAST YOUR FIRST LINE. LOUDER.',
  },
  {
    id: 'lock-maybury',
    name: "Maybury's lock",
    role: 'A lock, short-sighted',
    greeting: 'Closer. Closer than that.',
    lines: [
      'A fish from the four small islands near home: a hand, a kettle, a lamp, and one that is always wet.',
      'Hold it up. No, up. I had better hinges when I was made.',
    ],
    says: [
      {
        when: { met: 'long' },
        line: 'Do I know you? You have the outline of somebody I know. Everybody has.',
      },
      {
        when: { done: 'owing' },
        line: 'My bolt is back. I can see right into the white room. That is, I can see that it is white.',
      },
    ],
    goal: 'One from the four small isles near home',
    area: 'near-isles',
    yes: 'There. A thief would have brought a crowbar. We did think of that. We wrote it on the list.',
    no: 'Is that a fish? I shall take your word. But it is not out of any of those four.',
  },
  {
    id: 'lock-hale',
    name: "Hale's lock",
    role: 'A lock, and a widower',
    greeting: 'Is he eating properly?',
    lines: [
      'A fish of the open sea, please. Out where there is nobody to sell it to.',
      'My parrot has the spare key. He thinks that it is a toothpick. I have not corrected him.',
    ],
    says: [
      {
        when: { done: 'somebody-tells-the-parrot' },
        line: 'You told him. I felt it, in the hinge. He was a good parrot to me. I was a fair captain to him.',
      },
      {
        when: { done: 'owing' },
        line: 'Open. The Captain would have liked that. He never could bear a shut door, he only owned one.',
      },
    ],
    goal: 'One of the open sea',
    area: 'open-sea',
    yes: 'Oh, that is a fresh one. Any thief is asked to wipe his feet. It has cut the numbers down a good deal.',
    no: 'That one has seen a shore. I can tell by the look of it. From farther out.',
  },
  {
    id: 'lock-trewe',
    name: "Trewe's lock",
    role: 'A lock, gone honest',
    greeting: 'I am only a lock.',
    lines: [
      'Something from the giant stair, if it is no trouble. Coral Steps. I can wait. I have been waiting.',
      'I ought to say that I am not a very good lock. I have always said so.',
    ],
    says: [
      {
        when: { weather: ['rain', 'storm'] },
        line: 'If it is raining out there, do bring people in. I shall say that I was picked.',
      },
      {
        when: { done: 'owing' },
        line: 'I am open, and I should like to apologise to the other six for having enjoyed it.',
      },
    ],
    goal: 'One from the giant stair',
    area: 'coral-steps',
    yes: 'Thank you. I must tell you that I let a thief in, once. It was raining, and he asked so nicely.',
    no: 'It is a very nice fish. It is not from the stair. I am so sorry to have to mention it.',
  },
  {
    id: 'lock-late',
    name: 'A lock in mourning',
    role: 'Its captain is up there',
    greeting: 'You need not whisper.',
    lines: [
      'Bring one to look at from the drowned village. Mistmere. Where there is a light on under the water.',
      'He went up to the tavern and never came down. I kept shut. One does what one can.',
    ],
    says: [
      {
        when: { rank: { crew: 'overdue', least: 1 } },
        line: 'You have been up there. Did he ask after me? No. No, he would think that I was being picked.',
      },
      {
        when: { done: 'owing' },
        line: 'It is done, then. I shall still keep the hour that he used to come by. One gets used to an hour.',
      },
    ],
    goal: 'One from the drowned village',
    area: 'mistmere-fen',
    yes: 'That is one of theirs. If you are a thief, do say so. We have nothing against it. We should like to compare.',
    no: 'No. That one has never swum past a kitchen window.',
  },
  {
    id: 'lock-warm',
    name: 'A lock, once burnt',
    role: 'It touched something',
    greeting: 'Is it hot? Tell me first.',
    lines: [
      "One from under the giant's tongue. It may be warm still. Put it down slowly, and mind the paint.",
      'My captain said that he had been there. Nobody believed him. I have the marks.',
    ],
    says: [
      {
        when: { been: 'kettle-rock' },
        line: 'You have been near a boiling kettle. I can smell it on you. Kindly stand a little to the left.',
      },
      {
        when: { done: 'owing' },
        line: 'My bolt is back, and quite cool. I keep trying it. Cool. Cool. Still cool.',
      },
    ],
    goal: "One from under a giant's tongue",
    area: 'emberjaw-caldera',
    yes: 'Ow. Yes. In case of fire, leave by the way you came. In case of thieves, they will know the way.',
    no: 'That one is cold right through. I am glad of it, but no.',
  },
  {
    id: 'lock-small',
    name: 'A very small lock',
    role: 'It is trying its best',
    greeting: 'Down here!',
    lines: [
      'Something from one of the little places in between. An orchard, a wood, a village on legs. I am not grand.',
      'He was a small captain. He had a small ship. He was always asked last, so I ask last.',
    ],
    says: [
      {
        when: { been: 'long-legs' },
        line: 'You have been to the village on legs! He always said that he would go. He was afraid of the steps.',
      },
      {
        when: { done: 'owing' },
        line: 'I was the last bolt! They all had to wait for ME. I shall never get over it.',
      },
    ],
    goal: 'One from the little places between',
    area: 'midway-isles',
    yes: 'That will do! We could never agree whom to lock out, you see. So each of us locked out the other six.',
    no: 'Too grand for me. Something from a little place. One with one thing to do in it.',
  },
];

const LOCK_FOLK: readonly Townsperson[] = LOCKS.map(
  ({ id, name, role, greeting, lines, says }, i) => {
    const { x, z, turn } = LOCK_SPOTS[i] ?? LOCK_SPOTS[0];
    return within('strongroom', x, z, {
      id,
      model: i === LOCKS.length - 1 ? 'small-lock' : 'iron-lock',
      name,
      role,
      y: HOLD,
      turn,
      reach: 1.7,
      neck: i === LOCKS.length - 1 ? 0.62 : 1.02,
      greeting,
      lines,
      says,
    });
  },
);

// ---------------------------------------------------------------- people

export const LASH_WITHIN_FOLK: readonly Townsperson[] = [
  within('lash-hold', -10.7, -2.4, {
    // He gave everything back, and has been left alone ever since.
    id: 'trewe',
    name: 'Josiah Trewe',
    role: 'Captain, gone honest',
    y: HOLD,
    turn: 45,
    reach: 2.6,
    neck: 1.02,
    pose: 'sits',
    greeting: 'Good day. It was I.',
    lines: [
      'Trewe. I had a ship and a crew. Then I gave it all back, and I have not been asked to a party since.',
      'I sit by this door. Not one of them has ever asked me why. They are so careful round an honest man.',
      'Should you want to accuse somebody of something, I am here all day.',
    ],
    says: [
      {
        when: { weather: ['storm', 'rain'] },
        line: 'It is raining into eleven ships. I feel that I ought to have done something about it.',
      },
      {
        when: { done: 'thirteen-plates' },
        line: 'So it was not I, with the plates. I was so sure. I had got as far as the pudding.',
      },
      {
        when: { done: 'owing' },
        greet: 'I am quite dreadful. Sit.',
        line: 'They had me to supper. All three of us, at one table. Brack told everybody what I did. It was lovely.',
      },
      {
        when: { number: { of: 'lost', least: 20 } },
        line: '{n} fish got away from you. I dare say that was my fault. I should be glad if you thought so.',
      },
    ],
  }),
  within('unpaid-bill', -8.45, -1.2, {
    // He kept the bar's accounts before he was in them.
    id: 'tabb',
    name: 'Nathaniel Tabb',
    role: 'Landlord, of the Overdue',
    y: BILL,
    turn: 90,
    reach: 3,
    greeting: 'What will you not have?',
    lines: [
      'The Unpaid Bill. I keep the slate. I kept it before I was on it. It goes up by itself, these days.',
      'Take the tray, if you like. They call, you bring, in the order they called. They know whose turn it is.',
      'Once they have theirs they go quiet, and the fish come up under the window. Fish do not care for shouting.',
    ],
    says: [
      {
        when: { time: ['dawn'] },
        line: 'We close at dawn. That is, we go thin at dawn. You may stay. Mind that nobody sits down on you.',
      },
      {
        when: { weather: ['wind', 'storm'] },
        greet: 'Hold on to the glasses.',
        line: 'She swings. Nobody up here is sick. It is one of the few things that one can say for it.',
      },
      {
        when: { rank: { crew: 'overdue', least: 4 } },
        line: 'Your mug is the third from the left. No, do not look for the handle. It had one when we began.',
      },
      {
        when: { done: 'owing' },
        line: 'You have seen the windows. I lit them myself. We only allowed ourselves the one, while we still owed.',
      },
    ],
  }),
  within('unpaid-bill', 6.8, -3.4, {
    // Will not go anywhere until a certain man has had his fourpence.
    id: 'simeon',
    name: 'Simeon Owens',
    role: 'Owes a man fourpence',
    y: BILL,
    turn: -35,
    reach: 2.4,
    greeting: 'Are you him? No.',
    lines: [
      'I owe a man fourpence. I said that I would wait for him here. I said it firmly, and then I died.',
      'I should know him anywhere. He had a hat. And he will be the one who is fourpence short.',
    ],
    says: [
      {
        when: { weather: ['fog'] },
        line: 'In fog I put the four pennies out on the sill. In case he cannot find the door.',
      },
      {
        when: { number: { of: 'places', least: 12 } },
        line: 'You have been to {n} islands. Did nobody on any of them say anything about fourpence?',
        replies: [
          {
            say: 'Not one of them.',
            answer: 'He would not mention it. He was very decent about money.',
          },
          {
            say: 'I could take it to him.',
            answer:
              'That is kind. But I said that I would be here. He might come while you are out.',
          },
        ],
      },
      {
        when: { done: 'owing' },
        line: 'Six debts, all paid. I am very happy for them. Mine is a small one. It does not mind waiting.',
      },
    ],
  }),
  ...LOCK_FOLK,
];

// ---------------------------------------------------------------- quests

const cross = (
  id: string,
  ship: 'garden' | 'washing' | 'soup',
  u: number,
  v: number,
  tells: string,
): QuestSpot => ({
  ...aboard(id, ship, u, v, (onShip(wreckAngle(ship)).turn + 20) % 360),
  tells: [tells],
});

/**
 * The six places that something was borrowed from. What was brought back stands
 * there from then on, for whoever brought it.
 */
const DEBTS: readonly QuestSpot[] = [
  {
    id: 'debt-clapper',
    x: 104.8,
    y: 0.5,
    z: 408.4,
    turn: -20,
    leaves: 'debt-clapper',
    tells: [
      'Coral Steps. The bell at the landing has said "dunk" for sixty years. People had got used to it.',
      'You hang the clapper back in. It says DONG, and somebody three steps up drops a jug.',
    ],
  },
  {
    id: 'debt-lamp',
    x: -283.6,
    y: 0.6,
    z: -210.2,
    turn: 40,
    leaves: 'debt-lamp',
    tells: [
      'Mistmere Fen. "I bring it straight back," he said, and he meant it, and then there was the mist.',
      'You set the lamp down where there is a pale ring on the stone. It fits. After a moment it lights.',
    ],
  },
  {
    id: 'debt-spoon',
    x: 533.6,
    y: 1.7,
    z: -468.6,
    turn: 45,
    leaves: 'debt-spoon',
    tells: [
      'Emberjaw. One spoon, borrowed to try the soup. It is the length of an oar. He must have been hungry.',
      'You lean it where it hung. Under your feet something very large smacks its lips in its sleep.',
    ],
  },
  {
    id: 'debt-cock',
    ...at.netYard(3.2, 9.6),
    y: 0.95,
    turn: 0,
    leaves: 'debt-cock',
    tells: [
      'Lanternquay. A weathercock. The wind here has had nobody to ask since, and has blown as it liked.',
      'It turns twice, creaks, and points out to sea with great firmness. It is wrong. It is home.',
    ],
  },
  {
    id: 'debt-wheel',
    ...onQuarterholm(1.2, 4.4),
    y: 0.95,
    turn: 40,
    leaves: 'debt-wheel',
    tells: [
      'Quarterholm. A small brass wheel, "to see how it goes". Nothing has quite gone without it.',
      'You put it back on its pin. Somewhere under the grass a thing that was always a little late says: tick.',
    ],
  },
  {
    id: 'debt-boots',
    x: -679.6,
    y: 0.8,
    z: 341.8,
    turn: 50,
    leaves: 'debt-boots',
    tells: [
      'Lashings. A pair of small boots, never worn. "For the child, for when she goes ashore." It was a promise.',
      'You stand them by the pier, with the toes to the land. Wren looks at them for a long time, and says nothing.',
    ],
  },
];

/** Where each clue of the case lies at the end of the long table, and the doors to listen at. */
const table = (id: string, dx: number, dy: number, dz: number, turn = 0): QuestSpot => ({
  id,
  ...inRoom('lash-hold', THIRTEENTH.x + dx, THIRTEENTH.z + dz),
  y: HOLD + dy,
  turn,
});
const DOORS: readonly QuestSpot[] = CABINS.map(({ id, x }) => ({
  id,
  ...inRoom('lash-hold', x, -4),
  y: HOLD,
}));

const ask = (person: string, goal: string, ...lines: string[]) => ({
  id: person,
  goal,
  task: { by: 'talk' as const, person, lines },
});
const HOW = 'And how would you know that?';

export const LASH_TALES: readonly Quest[] = [
  {
    id: 'thirteen-plates',
    name: 'Thirteen Plates',
    kind: 'chain',
    giver: 'nettie',
    needs: { quests: ['three-corks'], visited: 'lashings' },
    ask: [
      'I lay twelve plates, down in the hold. One for each ship, and one for her that hangs. For whoever is late.',
      'And every morning THIRTEEN have been eaten from. It is not the dead. They leave notes. Will you find out who?',
    ],
    replies: [
      {
        say: 'Somebody is hungry.',
        answer:
          'Hunger asks for more. This one wipes the plate, and puts the chair back. That is not hunger.',
      },
      {
        say: 'Why does it matter?',
        answer: 'It does not. It is only that I would like to say good night to them.',
      },
    ],
    no: 'Then I go on wondering. I stir more slowly when I wonder. It sticks.',
    steps: [
      {
        goal: 'Look at the thirteenth place, in the hold',
        waiting:
          'Go down behind my stall. The place at the end of the long table. Look, and do not tidy.',
        task: {
          by: 'find',
          label: 'Look closely',
          reach: 2,
          spots: [
            table('plate-prints', 0.9, 0.01, 1.5, -30),
            table('plate-spoon', -1.15, 0.84, 0, -90),
            table('plate-feather', 0.6, 0.01, -1.1, 40),
          ],
        },
      },
      {
        goal: 'Ask where they were at midnight',
        waiting:
          'Four go down there late: Tully, Mercy, Jethro and the Captain with the maps. And Trewe, who never leaves.',
        task: {
          by: 'gather',
          parts: [
            ask(
              'tully',
              'Ask Tully Splice',
              'At midnight? In the rope locker. I put a new splice on the stretch. It creaks from then on, until noon.',
              'Large boots, yes. I stand all day. And I do it all with the left hand: rope, spoon, everything.',
            ),
            ask(
              'mercy',
              'Ask Mercy Windlass',
              "In my husband's old cabin. I wind his clock at midnight, every night. Then it goes until noon.",
              'He used to say that I had the smallest feet afloat. And that I held a spoon in the wrong hand. The left.',
            ),
            ask(
              'jethro',
              'Ask Jethro Knockdown',
              'In the store, my friend. I had drawn myself a little treacle. At midnight I knocked the bung in. TIGHT.',
              'My feet? Large, for standing firm in. I eat with the right. The left stays on the purse.',
            ),
            ask(
              'maybury',
              'Ask Captain Maybury',
              'In the chart room. The roof drips, so there is a bucket. At midnight I emptied it. I always do.',
              'I have small feet. I fall over them all the same. And I eat with my right hand. I looked, once.',
            ),
            ask(
              'trewe',
              'Ask Captain Trewe',
              'It was I! I ate it. I ate all thirteen. With a fork. ... The roast was excellent.',
              'You will want to write that down. Shall I say it again, more slowly?',
            ),
          ],
        },
      },
      {
        goal: 'Listen at the four doors in the hold',
        waiting:
          'Everybody has told you where they were. Now go and ask the doors. A door cannot keep a thing in.',
        task: { by: 'find', label: 'Listen', reach: 1.3, spots: DOORS },
      },
      {
        goal: 'Tell Nettie who it was',
        task: {
          by: 'persuade',
          person: 'nettie',
          rounds: [
            {
              says: [
                'Well? Who was it? I shall not be angry. I only want to know whom I am cooking for.',
              ],
              answers: [
                { id: 'tully', say: 'Tully Splice', answer: HOW },
                { id: 'mercy', say: 'Mercy Windlass', answer: HOW },
                { id: 'jethro', say: 'Jethro Knockdown', answer: HOW },
                { id: 'maybury', say: 'Captain Maybury', answer: HOW },
                { id: 'trewe', say: 'Captain Trewe', answer: HOW },
                { id: 'kek', say: 'Kek, the gull', answer: HOW },
              ],
            },
            {
              says: [HOW],
              answers: [
                { id: 'rope-locker', say: 'No rope was creaking', answer: '' },
                { id: 'clock-cabin', say: 'The clock had stopped', answer: '' },
                { id: 'treacle-store', say: 'The treacle was dripping', answer: '' },
                { id: 'chart-room', say: 'The bucket was full', answer: '' },
                { id: 'told', say: 'They told me so', answer: '' },
              ],
            },
          ],
          lines: [
            'I lay thirteen from now on. You found it out by LISTENING. In this town nobody has ever tried that.',
          ],
        },
      },
    ],
    prize: { coins: 800, xp: 850, bait: { id: 'shore-shrimp', count: 20 } },
  },
  {
    id: 'owing',
    name: 'Owing',
    kind: 'main',
    giver: 'brack',
    needs: { level: 50, quests: ['three-corks'], visited: 'lashings' },
    soon: 'THERE IS SOMETHING I HAVE TO WHISPER TO YOU. NOT YET. COME BACK WHEN YOU HAVE SEEN MORE OF THE SEA.',
    ask: [
      'COME CLOSER. THIS IS SECRET. WE HID SOMETHING, ALL OF US TOGETHER, AND I HAVE FORGOTTEN WHERE.',
      'MAYBURY HAS THE MAP. ASK HER, BUT QUIETLY. SAY THAT IT DOES NOT COME FROM ME.',
    ],
    replies: [
      {
        say: 'What did you hide?',
        answer: 'I DO NOT KNOW. I REMEMBER THAT WE WERE ALL VERY RELIEVED.',
      },
      {
        say: 'Everybody can hear you.',
        answer: 'GOOD. THEN I NEED NOT SAY IT TWICE.',
      },
    ],
    no: 'GOOD. TELL NOBODY. I HAVE TOLD NOBODY MYSELF.',
    steps: [
      {
        goal: 'Ask Captain Maybury for the map',
        waiting: 'MAYBURY. THE SHIP WITH ALL THE CHESTS OPEN. IT WAS NOT I WHO SENT YOU.',
        task: {
          by: 'talk',
          person: 'maybury',
          lines: [
            'From Brack? I heard. I should think that they heard on Coral Steps. Yes, I have it. I read it every night.',
            'Three crosses. In nine years I have not got past the second. Here. ... What do you mean, the right way UP?',
          ],
        },
      },
      {
        goal: 'Find the three crosses on the map',
        waiting:
          'ONE IS AMONG FLOWERS. ONE IS UNDER WASHING. THE THIRD SMELLS OF ONIONS. I HAVE SAID TOO MUCH.',
        task: {
          by: 'find',
          label: 'Look at the cross',
          model: 'map-cross',
          reach: 1.6,
          spots: [
            cross(
              'cross-garden',
              'garden',
              -0.6,
              -1.4,
              'A cross in white chalk, nearly walked away. Somebody has stood a flowerpot on it, to be on the safe side.',
            ),
            cross(
              'cross-washing',
              'washing',
              -0.9,
              -1.6,
              'The second. The children have made it part of a game. One must not stand on it. It is not said why.',
            ),
            cross(
              'cross-soup',
              'soup',
              -0.6,
              -7.6,
              'The third is before the wall behind the soup. It is no wall. It is a door, and was never locked.',
            ),
          ],
        },
      },
      {
        goal: 'Get the key out of Captain Trewe',
        waiting:
          'TREWE? HE WENT HONEST. IT CAME ON OVERNIGHT. HE SITS DOWN THERE, BEHIND THE SOUP, AND WAITS.',
        task: {
          by: 'persuade',
          person: 'trewe',
          rounds: [
            {
              says: [
                'The key? I have it. But I could not simply hand it over. Somebody would have to think badly of me first.',
              ],
              answers: [
                {
                  id: 'please',
                  say: 'Please.',
                  answer: 'How very civil. No. You see how difficult it is. Everybody is so civil.',
                },
                {
                  id: 'pay',
                  say: 'I could pay you for it.',
                  answer: 'I have gone honest. You cannot imagine what that costs. But no.',
                },
                {
                  id: 'it-was-you',
                  say: 'I think that it was you.',
                  answer:
                    'You do? ... You are not only saying that? Go on. What was it that I did?',
                },
              ],
            },
            {
              says: ['What was it that I did? Take your time. I have waited nine years for this.'],
              answers: [
                {
                  id: 'gold',
                  say: 'You took the gold.',
                  answer:
                    'I wish that I had. There was never enough of it to be worth running with.',
                },
                {
                  id: 'nothing',
                  say: 'Nothing. You are honest.',
                  answer: 'That is what they all say. You have no idea how lonely it is.',
                },
                {
                  id: 'read-it',
                  say: 'You read the book. Every night.',
                  answer: 'Oh.',
                  opens: { found: 'trewes-glasses' },
                  hint: 'You have nothing to accuse him of yet. Look about the hold.',
                },
              ],
            },
          ],
          lines: [
            'I did. By the light of that pool. I know what each of us owes, and I said nothing, and I let them look.',
            'Nobody has ever said it to my face. Thank you. I feel quite dreadful. Here: the key.',
          ],
        },
      },
      {
        goal: 'Show the seven locks what they ask',
        waiting:
          'SEVEN CAPTAINS, SEVEN LOCKS. EACH WANTED TO SEE SOMETHING THAT THE OTHERS COULD NOT GET.',
        task: {
          by: 'gather',
          parts: LOCKS.map(({ id, goal, area, yes, no }) => ({
            id,
            goal,
            task: { by: 'show', person: id, wants: { area }, lines: [yes], wrong: no },
          })),
        },
      },
      {
        goal: 'See what they locked up',
        waiting: 'IS IT GOLD? WHISPER IT TO ME. ... I SAID, WHISPER.',
        task: {
          by: 'find',
          label: 'Open the book',
          reach: 1.7,
          spots: [{ id: 'the-book', ...inRoom('white-room', 0, -0.1), y: HOLD }],
          reads: [
            'A saucer with thirteen coins in it, and a card: FOR THE THIEF. YOU HAVE COME FAR. HAVE SOMETHING HOT.',
            'And a book. All that they ever borrowed, from whom, and when they meant to bring it back.',
            'Six lines are not crossed out. The six things lie on the shelf, wrapped, with names. Nobody dared to go.',
          ],
        },
      },
      {
        goal: 'Take home what was borrowed',
        waiting:
          'THE WHEEL WAS MINE. I ONLY WANTED TO SEE HOW IT WENT. TELL THEM THAT IT WENT VERY WELL.',
        task: { by: 'find', label: 'Bring it back', reach: 2, spots: DEBTS },
      },
      {
        goal: 'Tell Dot Lately',
        waiting: 'TELL THE DEAD. TELL THEM GENTLY. I WOULD, BUT I AM TOLD THAT I MUMBLE.',
        task: {
          by: 'talk',
          person: 'dot',
          lines: [
            'All six? ... Listen. No, listen. She has stopped dripping. I never knew that that was us.',
            'And look up. They have lit the windows. We only ever allowed ourselves the one, while we still owed.',
            'I believe I can hear the kettle. ... You had better go. I shall be a while. I mean to enjoy it.',
          ],
        },
      },
    ],
    prize: { coins: 13_013, xp: 11_000, rod: 'long-splice-rod' },
    leaves: [
      {
        id: 'captains-supper',
        model: 'captains-supper',
        ...inRoom('lash-hold', LONG_TABLE.x - 2.6, LONG_TABLE.z),
        y: HOLD + 0.84,
        turn: 0,
      },
    ],
  },
];

// ---------------------------------------------------------------- hidden places

export const LASH_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'trewes-glasses',
    island: 'lashings',
    name: 'Reading glasses',
    hint: 'There is a pool behind the soup that one could read by.',
    label: 'Look at them',
    ...inRoom('lash-hold', -8.6, 2.6),
    y: HOLD,
    reach: 1.4,
    lines: [
      'Reading glasses, on a trunk by the black pool, folded. They are still warm. So is the cushion.',
      'In the dust beside them is the shape of a large book, laid down there every night, and taken away again.',
      'An honest man might have mentioned it.',
    ],
    prize: { coins: 160, xp: 240 },
  },
  {
    id: 'dots-kettle',
    island: 'lashings',
    name: "Dot's kettle",
    hint: 'She left the kettle on. She has not liked to ask.',
    label: 'Take it off',
    ...inRoom('unpaid-bill', -5.4, -3.2),
    y: BILL,
    reach: 1.3,
    lines: [
      'Behind the end of the bar stands a small stove, and on it a kettle. It has been on since the day she died.',
      'You reach for it. Just now, after all these years, it has come to the boil.',
      'You make the tea. Nobody drinks it. Everybody in the room comes a little nearer, and is warm.',
    ],
    prize: { coins: 1_300, xp: 1_500 },
  },
  {
    id: 'what-it-plays',
    island: 'lashings',
    name: 'What the piano plays',
    hint: 'The piano over the town always stops at the same note.',
    label: 'Play the next one',
    ...inRoom('unpaid-bill', 6.6, -0.4),
    y: BILL,
    reach: 1.3,
    lines: [
      'It plays by itself, and it always stops at the same place, one note before the end. You know the tune by now.',
      'You press the key. It is the lowest but one, and sticks a little. The whole room breathes out.',
      'It has been one note short for sixty-one years. Somebody at the back says: So THAT is how it goes.',
    ],
    prize: { coins: 1_200, xp: 1_400 },
  },
];

export const LASH_TITLES: readonly Title[] = [
  { id: 'good-listener', name: 'Good Listener', earn: { by: 'quest', quest: 'thirteen-plates' } },
  { id: 'paid-up', name: 'Paid Up', earn: { by: 'quest', quest: 'owing' } },
  { id: 'steady-hand', name: 'Steady Hand', earn: { by: 'quest', quest: 'four-corners' } },
  { id: 'on-the-house', name: 'On the House', earn: { by: 'rounds', count: 15 } },
];
