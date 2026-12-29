import { emberjaw } from './caldera.ts';
import { ROSE_DEED } from './choirTale.ts';
import { SKYHOOK_DEED } from './danglesTale.ts';
import { AMBERLINE_DEED } from './daylightTale.ts';
import { placeNamed } from './districts.ts';
import { NIGHT_DEED } from './godsdeepTale.ts';
import { JURY_RIG_DEED } from './lashingsGear.ts';
import { STEPS } from './maps/coralSteps.ts';
import { JAW } from './maps/emberjawCaldera.ts';
import { at } from './maps/quayPlaces.ts';
import { DECK, LAWN, SAND } from './maps/rows.ts';
import { byRibs, LEVEL as REACH } from './places/frostspireReach/at.ts';
import { KETTLE, KETTLE_ROCK } from './places/kettleRock.ts';
import { QUARTERHOLM_AT } from './places/quarterholm.ts';
import { SEA } from './sea.ts';
import { PRONG_DEED } from './stormTale.ts';
import { RAINSTICK_DEED } from './swelterTale.ts';
import type { Quest } from './types.ts';

const fen = placeNamed(SEA, 'mistmere-fen') ?? { x: 0, z: 0 };
const round = (metres: number): number => Math.round(metres * 100) / 100;
/** A spot in Mistmere Fen, by its place round the island's own middle. */
const inFen = (x: number, z: number) => ({ x: round(fen.x + x), z: round(fen.z + z) });
/** Where the mist lets a player by. */
const LET_IN = 'a-light-that-answers';

/** Under the little roof on Crook Bridge, and where the bell of the Fen is rung from. */
const CROOK_BRIDGE = inFen(19.66, 28.71);
const BELL_STAGE = inFen(17.96, 10.47);
/** Where the ferryman's wife waits while the bell rings, at the end of the pier (`GHOSTS` in past.ts). */
export const FERRY_WAIT = { x: 41.9, z: 36.6 } as const;

/** Beside the lowest fall of Coral Steps, on the way to the cove, where the tip of the Reefheart is planted. */
const PLANTED = { x: 142.3, y: SAND, z: 395.8 } as const;

/** The spire of old ice on the bank of the lake of Frostspire Reach (`frostspireReach/ribs.ts`). */
const SPIRE = byRibs(28.6, 18.4);

/**
 * A deed for every main rod: what its shop asks beside the coins (`Quest.opens`).
 * Each is a small adventure that suits its rod, of five to twenty-five
 * minutes, and another thing to do each time: lamps hung by hand, a stair
 * asked about, something planted and waited for, a last passenger sailed out,
 * a riddle by night, a sleep and a fish to show, a voyage, and something
 * held on to. None is a list of fish or a matter of luck.
 *
 * How to write one is told in the README, under "Adding a rod".
 */
export const DEEDS: readonly Quest[] = [
  {
    id: 'a-lamp-for-the-late',
    name: 'A Lamp for the Late',
    kind: 'deed',
    opens: 'lamplighter-rod',
    stands: { ...at.barrow(1.9, 1.4), y: LAWN, turn: 30 },
    giver: 'amos',
    needs: { level: 6 },
    soon: 'You have your eye on my old pole, in the tackle shop. Come by when you have a few more fish behind you.',
    ask: [
      'That long rod was my pole for forty years. Then somebody put a reel on it, and said that it had retired.',
      'It is strong, and it goes with nobody who has not lit a lamp for somebody else. That is its one rule.',
      'So. Three small lamps: the quay, the pond, the long beach. Somebody always comes home late to each of them.',
    ],
    replies: [
      {
        say: 'Who comes home late?',
        answer: 'I have never asked. It would only make them come home early.',
      },
      {
        say: 'It is only a rod.',
        answer: 'It has heard that before. It has heard it from the harbourmaster.',
      },
    ],
    no: 'It can wait. It has stood in the rain with me for forty years. It is good at that.',
    off: 'Three! And mind the oil!',
    steps: [
      {
        goal: 'Hang three lamps for whoever is late',
        waiting:
          'The end of the old quay, the pond, and the long beach. Any hour will do. You are not lighting them for now.',
        task: {
          by: 'find',
          label: 'Hang a lamp',
          leaves: 'late-lamp',
          reach: 2.2,
          spots: [
            { id: 'quay', ...at.pier(0.4, 20.1), y: DECK, turn: 20 },
            { id: 'pond', x: -28.6, y: LAWN, z: -13, turn: 200 },
            { id: 'beach', ...at.beach(3.4, -47.2), y: SAND, turn: 90 },
          ],
          reads: [
            'Three small lights, and nobody under any of them yet.',
            'You find that you have looked back twice, to see if they are all right.',
          ],
        },
      },
      {
        goal: 'Tell Amos Gutteridge they are hung',
        task: {
          by: 'talk',
          person: 'amos',
          lines: [
            'Did you look back? Everybody looks back. That is all there is to learn, and it took me a year.',
            'I have had a word with the shop. The pole is yours to buy. Carry it upright. It is used to that.',
          ],
        },
      },
    ],
    prize: { coins: 60, xp: 200 },
  },
  {
    id: 'how-the-stair-is',
    name: 'How the Stair Is',
    kind: 'deed',
    opens: 'stairwright-rod',
    stands: { x: 126.4, y: STEPS.step1, z: 389.3, turn: 45 },
    giver: 'corin',
    needs: { level: 15, visited: 'coral-steps' },
    soon: 'The Stairwright? I have not got it to stand up yet. Fish a little longer, and then come and help me.',
    ask: [
      'I make one of these a month, and this one will not go together. Every joint is cut after a step of this stair.',
      'I have measured them. The numbers are right and the rod is wrong. So I have stopped asking the stair.',
      'Ask the people who live on it how each step IS. Nobody lives on the third. There you will have to do.',
    ],
    replies: [
      {
        say: 'A step is a step.',
        answer:
          'That is what I said, for three weeks. Look at it. It is a very expensive walking stick.',
      },
      {
        say: 'Can you not use glue?',
        answer: 'You may leave my stall. ... You may come back. But I want you to have left it.',
      },
    ],
    no: 'Then it lies here in four pieces, and each of them blames the others.',
    off: 'It is only stairs!',
    steps: [
      {
        goal: 'Ask how each step of the stair is',
        waiting:
          'Not how HIGH. I know how high. How it is. Do not say that it is for a rod, or they will try to be helpful.',
        task: {
          by: 'gather',
          parts: [
            {
              id: 'beach',
              goal: 'Ask Odalys Fenn, on the beach',
              task: {
                by: 'talk',
                person: 'odalys',
                lines: [
                  'The first one up? That is a wet-basket step. You never notice it until you have a wet basket.',
                  'Going down it is quite different. Going down it is a friend.',
                ],
              },
            },
            {
              id: 'first',
              goal: 'Ask Fig, on the first step',
              task: {
                by: 'talk',
                person: 'fig',
                lines: [
                  'It is as high as ME and a BIT! I drew a line. Last year there was more bit.',
                  'So the step is going down. Or something. I am keeping an eye on it.',
                ],
              },
            },
            {
              id: 'second',
              goal: 'Ask Tobias Wren, on the second',
              task: {
                by: 'talk',
                person: 'tobias',
                lines: [
                  'Half a thought too high. You lift your foot, and when you have put it down there is some lift left over.',
                  'I use it for the sky.',
                ],
              },
            },
            {
              id: 'third',
              goal: 'Stand still on the third step',
              task: {
                by: 'still',
                x: 124.5,
                z: 369,
                reach: 3.5,
                seconds: 10,
                reads: [
                  'Nobody lives here to ask, so you stand on it, and wait until you have an opinion.',
                  'This is the one where people stop, and turn round, and say that it was only for the view.',
                ],
              },
            },
            {
              id: 'top',
              goal: 'Ask Keeper Ilo, at the top',
              task: {
                by: 'talk',
                person: 'ilo',
                lines: [
                  'The last is a little lower than the rest. Whoever cut it was very tired by then, and thought of us.',
                ],
              },
            },
          ],
        },
      },
      {
        goal: 'Tell Corin Vask about the five steps',
        task: {
          by: 'talk',
          person: 'corin',
          lines: [
            'A wet basket. A bit of last year. Half a thought. An excuse. And the last one kind. Wait. Hold this end.',
            'There! It went by itself. They were never meant to match. A stair that agrees with itself is a wall.',
            'That is the one for this month, and it is as good as yours. I say as good as. There is the price.',
          ],
        },
      },
    ],
    prize: { coins: 150, xp: 450 },
  },
  {
    id: 'its-face-to-the-wall',
    name: 'Its Face to the Wall',
    kind: 'deed',
    opens: 'reefheart-rod',
    stands: { x: 127.9, y: STEPS.step1, z: 389, turn: 45 },
    giver: 'corin',
    needs: { level: 24, visited: 'coral-steps' },
    ask: [
      'That one I never made. It came up in a net, holding on to a stone, and it has been growing here since.',
      'Eleven years I have dusted it, and it has kept its face to the wall. I cannot sell a thing that sulks.',
      'Odalys knows coral. Ask her what it wants. I have asked it myself, and it only grows at me.',
    ],
    replies: [
      {
        say: 'Which side is its face?',
        answer: 'The other one. It is always the other one. That is my whole point.',
      },
      {
        say: 'Perhaps it is shy.',
        answer: 'It has bitten two customers. ... Yes. I suppose that could be shy.',
      },
    ],
    no: 'I shall go on dusting, then. It is a sort of friendship.',
    off: 'It heard you say that!',
    steps: [
      {
        goal: 'Ask Odalys Fenn what the Reefheart wants',
        waiting:
          'On the beach, among her racks. She will ask if I dust it with a brush. Say no. Say it firmly.',
        task: {
          by: 'talk',
          person: 'odalys',
          lines: [
            'What would YOU want, if you were dusted for eleven years? A bit of sea, and somebody your own size.',
            'This is a tip of it. It came off in his duster, and he never dared to say. Plant it by the lowest fall.',
            'Then leave it for a day, and do not hover. When it has taken, the big one will know. They talk.',
          ],
        },
      },
      {
        goal: 'Plant the tip beside the lowest fall',
        waiting:
          'In the DUSTER? I did look for that. I thought that it had left me. A piece at a time.',
        task: {
          by: 'find',
          label: 'Plant the tip',
          model: 'coral-bed',
          leaves: 'coral-cutting',
          reach: 1.8,
          spots: [{ id: 'planted', ...PLANTED, turn: 60 }],
          reads: [
            'It is no longer than your thumb. You press the sand down round it, and tell it nothing in particular.',
          ],
        },
      },
      {
        goal: 'Leave it alone for a day',
        waiting:
          'She said not to hover. I have not hovered. I have walked past it four times, with a basket.',
        task: { by: 'wait', days: 1 },
      },
      {
        goal: 'See how the little one is doing',
        waiting: 'Go and look, would you? I am not allowed. Odalys said that I breathe on things.',
        task: {
          by: 'find',
          label: 'Look closely',
          reach: 1.8,
          spots: [{ id: 'taken', ...PLANTED }],
          reads: [
            'Where there was one tip there are three. The middle one has turned away from the light, to look at you.',
            'You take a step to the left. After a while, so does it.',
          ],
        },
      },
      {
        goal: 'Tell Corin Vask that it has taken',
        task: {
          by: 'talk',
          person: 'corin',
          lines: [
            'I know. This morning the Reefheart had turned round. Eleven years of its back, and now it looks at the door.',
            'I said good morning. To a ROD. It means to go with you, once you know the half of its sea.',
            'Pay me for it, all the same. I have to eat. And I shall have the whole wall to dust, and nobody on it.',
          ],
        },
      },
    ],
    prize: { coins: 300, xp: 800 },
  },
  {
    id: 'the-last-crossing',
    name: 'The Last Crossing',
    kind: 'deed',
    opens: 'ferrypole-rod',
    stands: { x: -298, y: 0.6, z: -190, turn: 120, lean: 14 },
    giver: 'jory',
    needs: { level: 38, quests: [LET_IN] },
    ask: [
      'This was a ferry pole. The night the water came, the ferryman took the whole village over. Twenty times.',
      'It leans. Always towards the water. My father cut it down, and it went on leaning. I hang my coat on it.',
      'I think that it has one crossing left in it. Ring the bell, and see if anybody is still waiting on the pier.',
    ],
    replies: [
      {
        say: 'After all this time?',
        answer: 'We are a patient village. Some of us queued for the flood.',
      },
      { say: 'Why do you not go?', answer: 'I grow reeds. I would only stand there and listen.' },
    ],
    no: 'It will lean until you come back. I have had to move the coat twice.',
    off: 'Ring the bell first!',
    steps: [
      {
        goal: 'Ring the bell: who waits on the pier?',
        waiting:
          'At the end of the pier, while the bell rings. They will not call out. We are not people who call out.',
        task: {
          by: 'find',
          label: 'Offer her your hand',
          reach: 1.8,
          bell: 0,
          spots: [{ id: 'pier', ...inFen(FERRY_WAIT.x, FERRY_WAIT.z), y: 0.7 }],
          reads: [
            'Her hand weighs nothing. "You are not him," she says. "He did always leave me till last. It was a compliment."',
            '"I shall sit in your boat. Out between the lamps, and then straight on. He will be asleep by now."',
          ],
        },
      },
      {
        goal: 'Take her out between the lamp pillars',
        waiting:
          'By boat, the way you came in. The lamps stand in pairs. He put them there, so that nobody need ask him.',
        task: {
          by: 'visit',
          ...inFen(74, 56),
          reach: 10,
          afloat: true,
          reads: [
            'There is nobody to be seen on the seat. But the boat sits a little lower on that side than it did.',
            '"Twenty times," says nobody. "There and back, and he would not hear of sitting down."',
          ],
        },
      },
      {
        goal: 'Stop by the old punt, outside the mist',
        waiting:
          'An old punt lies out there, where the lamps end. It has been tied up as long as there has been mist.',
        task: {
          by: 'visit',
          ...inFen(104, 70),
          reach: 9,
          afloat: true,
          reads: [
            'An old punt with nobody in it. "There he is," she says. "Fast asleep. Would you look at him."',
            'The punt rocks, as one does when somebody gets in, and yours comes up level. On the seat is the right fare.',
          ],
        },
      },
      {
        goal: 'Tell Jory Withy who was waiting',
        task: {
          by: 'talk',
          person: 'jory',
          lines: [
            'His WIFE. He fetched every one of us, and then there was the mist. And she stood there, and never said.',
            'Look at the pole. It has stopped leaning. My coat is on the floor.',
            'It is free to go with somebody now. That is you, and I shall want paying for it. You have the right money.',
          ],
        },
      },
    ],
    prize: { coins: 700, xp: 2_000 },
  },
  {
    id: 'raking-for-the-moon',
    name: 'Raking for the Moon',
    kind: 'deed',
    opens: 'moonrake-rod',
    stands: { x: -296.6, y: 0.6, z: -193.6, turn: 45 },
    giver: 'jory',
    needs: { level: 60, quests: [LET_IN] },
    ask: [
      'Everybody laughed at the ones who raked the mere for the moon. It is an old joke. It is the only one we have.',
      'Nobody ever asks if they GOT it. They wrote down where it lies. People who are laughed at are very exact.',
      'I have the last of the rakes. Go by night. You will have to work out the places. My father never could.',
    ],
    replies: [
      {
        say: 'It is only a reflection.',
        answer: "So is Emlyn's second bell, and we have all heard that one.",
      },
      {
        say: 'I shall look ridiculous.',
        answer: 'Oh, you will. I would not leave that out. I think that it matters.',
      },
    ],
    no: 'It will be up there tomorrow. It has nowhere else to go.',
    off: 'Mind the tines!',
    steps: [
      {
        goal: 'Rake by night, under a roof with no house',
        hidden: true,
        waiting:
          'A roof that nobody has ever lived beneath. One only goes under it to get over something.',
        task: {
          by: 'find',
          label: 'Rake the water',
          reach: 2.4,
          time: ['night'],
          spots: [{ id: 'roof', ...CROOK_BRIDGE, y: 0.78 }],
          reads: [
            'You lean out and pull. It comes in, white and round, right up to the boards, and goes out through the tines.',
            'Somebody laughs. It is a heron. You would not have thought that they could.',
          ],
        },
      },
      {
        goal: 'Rake by night where one counts two bells',
        hidden: true,
        waiting: 'Emlyn counts them every evening: one going up, and the other going down.',
        task: {
          by: 'find',
          label: 'Rake the water',
          reach: 2.4,
          time: ['night'],
          spots: [{ id: 'bells', ...BELL_STAGE, y: 0.7 }],
          reads: [
            'You have it! You have it as far as your knees. You have a wet rake.',
            'The bell in the water is shaking. It is only the ripples. The ripples are trying very hard not to laugh.',
          ],
        },
      },
      {
        goal: 'Do there what all did who saw a raker',
        hidden: true,
        waiting:
          'What did everybody do, when they saw somebody rake for the moon? Now you do it. Out loud, by the bell.',
        task: {
          by: 'emote',
          emote: 'laugh',
          ...BELL_STAGE,
          reach: 6,
          time: ['night'],
          reads: [
            'So you laugh, out loud, at night, by yourself, with a rake. The rings go out over the water, and come back.',
            'The moon comes in with them, and lies down across the tines, as if it had only wanted to be in on it.',
          ],
        },
      },
      {
        goal: 'Take Jory Withy what is on the rake',
        task: {
          by: 'talk',
          person: 'jory',
          lines: [
            'Do not put it down. Do not... There. It ran along the tines and into the wood. That is what the wood is FOR.',
            'Four hundred years of being laughed at, and all that one had to do was join in. I shall not tell the others.',
            'It is a rod now, for somebody who knows half our fish and has the price. If anybody asks, it is a rake.',
          ],
        },
      },
    ],
    prize: { coins: 1_500, xp: 3_500 },
  },
  {
    id: 'one-bar-of-a-cradle',
    name: 'One Bar of a Cradle',
    kind: 'deed',
    opens: 'cradlerail-rod',
    stands: { x: 527.3, y: JAW.tongue, z: -466.7, turn: 45 },
    giver: 'ysolt',
    needs: { level: 78, visited: 'emberjaw-caldera' },
    soon: 'That long bar? Do not touch it yet. I am not sure who it belongs to. Come by in a while, if I am awake.',
    ask: [
      'First the cat fell asleep on this bar. Then the fire did. On Tuesday I did, standing up, holding a hammer.',
      'It came out of the beach, by his cheek. I put no line on a thing before I know whose it was.',
      'Barnaby has all that was ever written down about him. Ask him. I would go, but I should only lie down.',
    ],
    replies: [
      {
        say: 'Have you tried more sleep?',
        answer: 'I have had more sleep. I had it on the anvil. That is what I am telling you.',
      },
      { say: 'It looks like a bar.', answer: 'It does. Now lean on it. ... Not for so long.' },
    ],
    no: 'As you like. I shall just sit down here for a moment. Beside it.',
    off: 'Somebody put the kettle...',
    steps: [
      {
        goal: 'Ask Barnaby Thrum whose bar it was',
        waiting:
          'Barnaby, a few steps from here, by the anvils. Tell him... I had something for you to tell him.',
        task: {
          by: 'talk',
          person: 'barnaby',
          lines: [
            'That is off a cradle. HIS cradle. My great-gran drew it. A ship could have sailed in at the foot end.',
            'This is the side that somebody sat at. See how it is worn? They never sang. They only stayed till he was off.',
            'Go and sit up with him, by the pillow, at night. You will see. Or you will not. That would be it working.',
          ],
        },
      },
      {
        goal: 'Keep still by his pillow, at night',
        waiting:
          'By his pillow, in the dark, and keep still. If you notice nothing at all, come and tell me.',
        task: {
          by: 'still',
          ...emberjaw(2.2, -33.4),
          reach: 4,
          seconds: 25,
          time: ['night'],
          reads: [
            'The bar is warm. He breathes in. He breathes out. You are not in the least tired.',
            'There is a blanket over you, and your hat is on the ground. "An hour," whispers Amity. "I did not like to."',
          ],
        },
      },
      {
        goal: 'Show Ysolt a Rare fish of the Caldera',
        waiting:
          'So it works on people. People are easy. Show me a Rare fish from here, or a rarer one, wide awake.',
        task: {
          by: 'show',
          person: 'ysolt',
          wants: { area: 'emberjaw-caldera', rarity: 'rare' },
          lines: [
            'Lay it along the bar. It was going to bite me. ... Look at that. It is blowing bubbles.',
            'It does them no harm. It only tells them that somebody is still up. I could cry. I could do with a nap.',
            'Keep your fish. I have put cork round the grip, so it will not start on you. Then there is only the price.',
          ],
          wrong:
            'That one would sleep through a hammer. A Rare one, off this island, and cross if you can manage it.',
        },
      },
    ],
    prize: { coins: 2_500, xp: 5_500 },
  },
  {
    id: 'the-last-three',
    name: 'The Last Three',
    kind: 'deed',
    opens: 'hundredheat-rod',
    stands: { x: 528.4, y: JAW.tongue, z: -468.6, turn: 45 },
    giver: 'ysolt',
    needs: { level: 98, visited: 'emberjaw-caldera' },
    ask: [
      'Ninety-seven times into the fire, and into the sea after each. Then I stopped, and hung it up. Nine years ago.',
      'It only knows the one sea, that is the trouble. The last three want water that it has never been in.',
      'Take it, and a pot of his embers. Go where water boils. Go where it freezes. The hundredth is yours to know.',
    ],
    replies: [
      {
        say: 'Why did you stop?',
        answer:
          'I was busy. ... For nine years. Do not look at me like that, you sound like Berrin.',
      },
      {
        say: 'What if it breaks?',
        answer:
          'Then it was ninety-seven heats of the wrong rod. I would want to know that. I think.',
      },
    ],
    no: 'No. No, quite right. It has hung there for nine years. It is a very good hook.',
    off: 'Count to four! Not three!',
    steps: [
      {
        goal: 'Quench the rod in the pool that boils',
        waiting:
          'A kettle of black stone, north of Lanternquay. There is an old man beside it who will not look up.',
        task: {
          by: 'find',
          label: 'Quench the rod',
          reach: 2.4,
          spots: [
            {
              id: 'boils',
              x: KETTLE_ROCK.sea.x + KETTLE.x,
              y: KETTLE.ledge,
              z: KETTLE_ROCK.sea.z + KETTLE.z + 3.4,
            },
          ],
          reads: [
            'It goes in red and comes out grey, and the kettle says one short word. Ninety-eight.',
            'Berrin Hobday has not looked up from his geraniums. "Count to four," he tells them. "I always told her four."',
          ],
        },
      },
      {
        goal: 'Quench it where it is always winter',
        waiting:
          'Due west of here, as far as one can go. There is an island there with a quarter of it in snow.',
        task: {
          by: 'find',
          label: 'Quench the rod',
          reach: 2.4,
          spots: [{ id: 'freezes', x: QUARTERHOLM_AT.x - 9.4, y: LAWN, z: QUARTERHOLM_AT.z - 7.2 }],
          reads: [
            'A crack runs out over the ice as far as the summer, and comes back. Ninety-nine. You say it aloud, politely.',
            '"Shut the season behind you," says Tobit Candlemas. There is a hole in his ice, the exact shape of a rod.',
          ],
        },
      },
      {
        goal: 'Quench it in the first water you fished',
        hidden: true,
        waiting:
          'Where did you land your very first? Everybody knows that. I could walk to mine with my eyes shut.',
        task: {
          by: 'find',
          label: 'Quench the rod',
          reach: 3,
          spots: [{ id: 'first-water', ...at.pier(0.8, 12), y: DECK }],
          reads: [
            'Off the old quay, into water that you could draw from memory. It hardly hisses. A hundred.',
            'Old Bascombe looks at the rod, and then at you. "You came here with a stick," he says. "Good stick, that."',
          ],
        },
      },
      {
        goal: 'Take the rod back to Ysolt Hammerlow',
        task: {
          by: 'talk',
          person: 'ysolt',
          lines: [
            'A hundred. It rings. Do you hear? At ninety-seven it did not. I told everybody that it did.',
            'I was never afraid that it would break. I was afraid that it would be finished, and what then, of an evening?',
            'So. It has a price now, like anything that is finished. And I have begun on another. That is one.',
          ],
        },
      },
    ],
    prize: { coins: 5_000, xp: 10_000 },
  },
  {
    id: 'do-not-let-go',
    name: 'Do Not Let Go',
    kind: 'deed',
    opens: 'slowfrost-rod',
    stands: { x: 68.2, y: REACH.welt, z: -905.3, turn: 45 },
    giver: 'halvard',
    needs: { level: 126, visited: 'frostspire-reach' },
    ask: [
      'It freezes what is on it, if you stay. Everybody hears the first half of that and gets out their purse.',
      'So I ask one thing. Break a splinter off the oldest ice by the lake, and hold it. In your hand. No mitten.',
      'It will burn, and then it will hurt, and then it will do neither. Most people put it down just before that.',
    ],
    replies: [
      {
        say: 'How long do I hold it?',
        answer: 'Until it stops being a question of how long.',
      },
      {
        say: 'Have you ever done it?',
        answer:
          'Twenty-six times. Once for each rod. How do you think I came to be so easy to talk to?',
      },
    ],
    no: 'That is the sensible answer. The rod has never once been asked for by a sensible person.',
    off: 'Left hand! You need the right!',
    steps: [
      {
        goal: 'Break a splinter off the blue spire',
        waiting:
          'A tall blue spire, on the bank of the lake. It stood there before the lake did. New ice gives up too soon.',
        task: {
          by: 'find',
          label: 'Break off a splinter',
          reach: 2.2,
          spots: [{ id: 'splinter', ...SPIRE, y: REACH.top + 0.8 }],
          reads: [
            'It comes away with a sound like a small bell. It is as long as a finger, and bluer than it need be.',
          ],
        },
      },
      {
        goal: 'Stand quite still there and hold it',
        waiting:
          'You are back early. Show me the hand. ... No. That is a hand that has let go of something.',
        task: {
          by: 'still',
          ...SPIRE,
          reach: 6,
          seconds: 40,
          reads: [
            'It burns. Then it hurts. Water runs down your wrist, and you think of other things one could hold.',
            'Then the water stops. Frost grows between your fingers like a small fern. Now the ice is holding you.',
          ],
        },
      },
      {
        goal: 'Land a fish of the Reach cleanly',
        waiting:
          'Now the same with something that pulls. Any fish from here will do. Only stay on it, right to the end.',
        task: { by: 'catch', count: 1, area: 'frostspire-reach', clean: true },
      },
      {
        goal: 'Show Halvard Brim your hand',
        task: {
          by: 'talk',
          person: 'halvard',
          lines: [
            'There. Do you see the white line across it? That is where it held on. Mine has twenty-six of them.',
            'People think that the frost is in the rod. The frost is out there. The rod only knows how to wait for it.',
            'It has a price as well. That part hurts at once, and then not at all.',
          ],
        },
      },
    ],
    prize: { coins: 8_000, xp: 14_000 },
  },
  PRONG_DEED,
  ROSE_DEED,
  NIGHT_DEED,
  RAINSTICK_DEED,
  JURY_RIG_DEED,
  AMBERLINE_DEED,
  SKYHOOK_DEED,
];
