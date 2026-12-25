import type { Townsperson } from '../types.ts';
import { CREW_FOLK } from './crews/people.ts';
import { inSea, LEVEL, onShip, QUAY } from './lashings/at.ts';
import { type WreckId, wreckAngle } from './lashings/ships.ts';

type Person = Omit<Townsperson, 'area' | 'x' | 'z' | 'turn'> & { turn: number };

/** Somebody on a ship of the ring, at a spot of her deck. A turn of nothing looks down her to the lagoon. */
const aboard = (id: WreckId, u: number, v: number, person: Person): Townsperson => {
  const ship = onShip(wreckAngle(id));
  return {
    ...person,
    area: 'lanternquay',
    ...inSea(ship.at(u, v)),
    turn: (person.turn + ship.turn) % 360,
  };
};
const onQuay = (x: number, z: number, person: Person): Townsperson => ({
  ...person,
  area: 'lanternquay',
  ...inSea(QUAY.at(x, z)),
  turn: person.turn + QUAY.turn,
});

const { deck: DECK, quay: Q } = LEVEL;

/**
 * The people of Lashings (task 5.67.1). They are old, polite and sorry, and
 * each is quite sure of one thing. Two of the three captains are here; the
 * third, who belongs to no crew, comes with the tale (5.67.4), and what a crew
 * asks for with the crews (5.67.3).
 */
export const LASHINGS_FOLK: readonly Townsperson[] = [
  onQuay(1.9, 41.9, {
    // Whom one meets first. She has never stood on anything that keeps still.
    id: 'wren',
    travels: true,
    name: 'Wren Orlop',
    role: 'Was born here',
    y: Q,
    turn: 8,
    reach: 2.4,
    neck: 0.92,
    greeting: 'You are standing very still.',
    lines: [
      'This is Lashings. Eleven ships, and none of them floats. So they tied them together, and that does.',
      'Up a ramp and once round, and you come back to me. Or along the Low Row, if you would like to see in.',
      'Fish off any edge. It is all the Dregs out here, and the Dregs are not particular. Most of it takes a stick.',
      'This was her berth, the twelfth. She kept sinking, so they hung her up. She leaks upwards now, Tully says.',
    ],
    says: [
      {
        when: { weather: ['storm', 'wind'] },
        greet: 'Look at them all holding on!',
        line: 'They all hold on to things today. I have never seen what for. It is only moving a bit more.',
      },
      {
        when: { time: ['night'] },
        line: 'The lamps down in the Drop are lit. I asked who does it. Everybody said that it was somebody else.',
      },
      {
        when: { weather: ['fog'] },
        line: 'In fog I stand here and count the ships by their creaking. Eleven, and her. And then one more.',
      },
      {
        when: { number: { of: 'places', least: 5 } },
        line: 'You have been on islands. Is it true that a cup stays where you put it? All day?',
        replies: [
          {
            say: 'It is true.',
            answer:
              'And nobody is sick? I would be sick. I think I would lie down and hold on to the grass.',
          },
          {
            say: 'Mostly.',
            answer: 'Mostly. I knew there was something.',
          },
        ],
      },
      {
        when: { done: 'three-corks' },
        line: 'You did the three leaks. The Captain says that nobody is to know. He has said it to everybody.',
      },
    ],
  }),
  aboard('pumps', 0.9, 6.0, {
    id: 'brack',
    name: 'Orlo Brack',
    role: 'Captain of the Bailers',
    y: DECK,
    turn: -140,
    reach: 2.6,
    greeting: 'WHAT?',
    lines: [
      'COME CLOSER. WE ARE THE BAILERS. WE KEEP HER UP. THAT IS BETWEEN US, SO I AM WHISPERING.',
      'THE SEARCHERS ARE LOOKING FOR IT. I SAY, LOOK FOR A BUCKET. AND THE OTHERS ARE LATE, AND NO HELP AT ALL.',
      'HM? YES. JUST WHAT I THINK MYSELF.',
    ],
    says: [
      {
        when: { weather: ['rain', 'storm'] },
        greet: 'NOW FROM ABOVE AS WELL',
        line: 'WE TAKE IT OUT AT THE BOTTOM, AND LOOK. SOMEBODY IS PUTTING IT BACK AT THE TOP.',
      },
      {
        when: { time: ['night'] },
        line: 'QUIET NIGHT. I HEAR EVERY DROP. THERE. THAT WAS ONE. OR IT WAS YOU. SAY SOMETHING. NO, NOTHING.',
      },
      {
        when: { number: { of: 'landed', least: 200 } },
        line: 'THEY TELL ME YOU HAVE TAKEN {n} FISH OUT OF THE SEA. GOOD. AND HOW MUCH OF THE SEA?',
      },
      {
        when: { done: 'three-corks', days: 2 },
        line: 'TWO DAYS DRY IN THREE PLACES. I HAVE HAD NOTHING TO SHOUT AT. I STOOD HERE AND SHOUTED ANYWAY.',
      },
    ],
  }),
  aboard('cranes', 1.0, -3.4, {
    id: 'mercy',
    name: 'Mercy Windlass',
    role: 'Has the four cranes',
    y: DECK,
    turn: 20,
    reach: 2.4,
    greeting: 'Mind the hook.',
    pose: 'leans',
    lines: [
      'What went down in the Drop was ours, mostly. I grease the cranes every morning, for when we want it back.',
      'There are three crews. Those who bail, those who search, and those who died owing. We say the Overdue.',
      'The third gangway goes up to them. It is hauled in, at the bow of the long ship. Not for you. Not for me yet.',
    ],
    says: [
      {
        when: { time: ['dusk'] },
        line: 'I pour two cups at this hour. No, sit, but not there. The other is always empty in the morning.',
      },
      {
        when: { weather: ['fog'] },
        line: 'In fog a rope goes tight that is tied to nothing. I have stopped looking what is on it. I say good evening.',
      },
      {
        when: { been: 'mistmere-fen' },
        line: 'You smell of the Fen. They have theirs for two minutes at a time, I hear, and it is very moving. Two minutes.',
      },
      {
        when: { number: { of: 'lost', least: 10 } },
        line: '{n} have come off your hook. It only means that you know where they are.',
      },
    ],
  }),
  aboard('rope', -0.4, -4.2, {
    id: 'tully',
    name: 'Tully Splice',
    role: 'Shipwright, no nails',
    y: DECK,
    turn: 40,
    reach: 2.4,
    greeting: 'Do not say the word.',
    pose: 'works',
    lines: [
      'A nail holds its breath. A rope is only sitting down. That is all there is to know about ships.',
      'Four miles of it, and I have been along every yard. You can cut one. You may not cut two in the same week.',
      'There are nails in the old hulls, yes. I have talked most of them out. The rest know that I am here.',
    ],
    says: [
      {
        when: { weather: ['storm', 'wind'] },
        greet: 'Hear that? That is rope.',
        line: 'If it creaks, it is thinking about it. It is when they go quiet that you want to have learnt to swim.',
      },
      {
        when: { been: 'raftmarket' },
        line: 'Osric Lash ties a decent knot. He ties the same one four hundred times, but it is a decent one.',
      },
      {
        when: { weather: ['rain'] },
        line: 'Rain is good. It pulls everything a hand tighter. This morning the whole town was a foot smaller.',
      },
      {
        when: { done: 'three-corks' },
        line: 'You used corks, and a BOW. I went round to look. I have looked at them twice since.',
      },
    ],
  }),
  aboard('soup', -0.4, -5.6, {
    id: 'nettie',
    name: 'Nettie Broadbowl',
    role: 'Cook to both sides',
    y: DECK,
    turn: -30,
    reach: 2.6,
    greeting: 'Sit. You look alive.',
    lines: [
      'I cook for the living and I cook for the dead. It is one pot. Only the dead complain.',
      'Up it goes on a rope, and down comes the bowl, with a note. Too hot, it says. It goes THROUGH them.',
      'The little table in the bow is laid for whoever still owes me for the last one. It could be anybody, up there.',
    ],
    says: [
      {
        when: { carrying: { fish: 'scupper-goby' } },
        line: 'Is that a goby? Four of those and an onion. No, keep it. You do not know where it has been. I do.',
      },
      {
        when: { time: ['dawn'] },
        greet: 'It is nearly soup.',
        line: 'The pot was here before the town was. They tied the first ship to it, so as not to carry it about.',
      },
      {
        when: { weather: ['rain', 'storm'] },
        line: 'I leave the lid off in the rain. People say that there is more of it on a wet day. There is.',
      },
      {
        when: { met: 'long' },
        line: 'A week, and you have not eaten once. Do not tell me. I can see where the light comes through.',
      },
    ],
  }),
  aboard('buyer', -1.35, -5.85, {
    // Nobody has told him about his captain. It is always somebody else's turn.
    id: 'purser',
    name: 'The Purser',
    role: 'Buys fish',
    y: DECK,
    turn: 0,
    reach: 3,
    neck: 1.52,
    greeting: 'Pieces of what? Show me.',
    lines: [
      'I buy for the Captain. He is having a lie-down. I pay what everybody pays, he is very firm about that.',
      'The cabin is not to be disturbed. Nine years is not long, for somebody who was as tired as he was.',
      'His chair is dusted, his hat is aired. He need only put his feet on the floor and we can sail.',
    ],
    says: [
      {
        when: { time: ['night'] },
        line: 'He used to snore. He has quite given it up. I consider it a great improvement in him.',
      },
      {
        when: { weather: ['storm'] },
        greet: 'Any moment now.',
        line: 'In weather like this he always comes out on deck. I have his coat ready. I have had it ready since noon.',
      },
      {
        when: { carrying: { special: 'shiny' } },
        line: 'Oh, he will like THAT. I shall hold it up at the door. He never says so, but he likes to be shown.',
      },
      {
        when: { done: 'three-corks' },
        line: 'You have been stopping leaks. The Captain will want to thank you himself. You would have to wait a little.',
      },
    ],
  }),
  aboard('maps', 1.5, -4.6, {
    id: 'maybury',
    name: 'Isolde Maybury',
    role: 'Captain, the Searchers',
    y: DECK,
    turn: 30,
    reach: 2.4,
    neck: 1.02,
    greeting: 'Who is it? Say something.',
    pose: 'sits',
    lines: [
      'We hid it so well that we have been looking for it ever since. I must say that I am rather proud of that.',
      'Brack and his Bailers keep the place up. We know where it is. We shall, once this is the right way round.',
      'I had better eyes when I buried it. I remember a tree. If you see one, do not tell the Bailers.',
    ],
    says: [
      {
        when: { weather: ['fog'] },
        greet: 'Nobody sees a thing. Good.',
        line: 'At last. Everybody else sees what I see, and they are all walking about with their hands out. Welcome.',
      },
      {
        when: { been: 'windfall-orchard' },
        line: 'You have been where there are TREES? Several? No. No, it was one tree. I would have remembered several.',
      },
      {
        when: { number: { of: 'places', least: 10 } },
        line: '{n} islands, and you have not looked under one of them, have you. I can hear it in how you stand.',
      },
      {
        when: { done: 'three-corks' },
        line: 'They say you found three holes in one morning. I have dug four hundred. Would you say that you have a method?',
      },
    ],
  }),
  ...CREW_FOLK,
];
