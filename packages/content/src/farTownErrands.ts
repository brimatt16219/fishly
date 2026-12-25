import { emberjaw } from './caldera.ts';
import { FEN_GROUND, LALLY_AT, onFen } from './fenTown.ts';
import { BOLT_AT } from './frostTown.ts';
import { HOMES } from './homes.ts';
import { onJaw } from './jawTown.ts';
import { JAW } from './maps/emberjawCaldera.ts';
import { SAND } from './maps/rows.ts';
import { LEVEL, onBoot, onReach } from './places/frostspireReach/at.ts';
import type { Quest, Title } from './types.ts';

/**
 * The errands of the people who came to Mistmere Fen, Emberjaw Caldera and
 * Frostspire Reach as the three were filled (task 5.115.3), three to a town,
 * and the tale of Lally (5.116.1). They pay a tenth to a sixth of what an hour
 * of fishing brings there, and each only once. The tale of the Caldera comes
 * later (5.117.1), and nothing here gives it away.
 */

/** Number Nine, Lower Street: the reedcutters' house, whose door is there while the bell rings. */
const NINE = HOMES.houses.find(({ house }) => house === 'reedcutters') ?? { x: 0, z: 0, y: 0 };

const FEN_ERRANDS: readonly Quest[] = [
  {
    id: 'return-to-sender',
    name: 'Return to Sender',
    kind: 'errand',
    giver: 'osbert',
    needs: { level: 36, visited: 'mistmere-fen' },
    ask: [
      'I have one letter left over. It is for Number Nine, Lower Street. Number Nine is where it always was. Under.',
      'I will not write "gone away" on it. They are only down. Would you find out how one gets to their door?',
    ],
    replies: [
      {
        say: 'Could you not throw it in?',
        answer: 'A letter is not thrown. It is DELIVERED. There has to be a door in it somewhere.',
      },
      {
        say: 'Perhaps they want no post.',
        answer: 'Everybody wants post. Most of them only say so very quietly.',
      },
    ],
    no: 'It can wait. It has waited for a hundred years, and only the stamp has minded.',
    off: 'It is only the one STREET!',
    steps: [
      {
        goal: 'Ask Philomena about Number Nine',
        waiting: 'Philomena Bracken knows everybody who is down there. She sits under the elder.',
        task: {
          by: 'talk',
          person: 'philomena',
          lines: [
            'Number Nine! The Sedges. They cut reeds. Him, her, and an aunt who was never well. Are you the aunt?',
            'Somebody has put a boat on their roof. Ring the bell, and their door will be where it was, just north of it.',
          ],
        },
      },
      {
        goal: 'Post it at the door while the bell rings',
        waiting: 'Ring the bell, and go by the street. It is the house with a boat on its roof.',
        task: {
          by: 'find',
          label: 'Post the letter',
          reach: 2.4,
          bell: 2,
          spots: [{ id: 'nine', x: NINE.x, z: NINE.z, y: NINE.y }],
          reads: [
            'You push it through the slot. For a moment it stays there. Then somebody on the other side takes it.',
            '"It is for US," says a voice. "Look, it is hardly wet."',
          ],
        },
      },
      {
        goal: 'Tell Osbert that it is delivered',
        task: {
          by: 'talk',
          person: 'osbert',
          lines: [
            'Through the DOOR? And somebody took it? From inside? ... Did they look well?',
            'Then I may write "delivered". I have waited eighteen years to write that. This is yours.',
          ],
        },
      },
    ],
    prize: { coins: 1_500, xp: 1_700, bait: { id: 'glow-grub', count: 10 } },
  },
  {
    id: 'the-foreman',
    name: 'The Foreman',
    kind: 'errand',
    giver: 'dunstan',
    needs: { level: 38, visited: 'mistmere-fen' },
    ask: [
      'I should like a day off. I have not had one since the spring before last. It is not up to me. It is up to him.',
      'He was there before I was, so he is the foreman. I cannot ask him. Would you? I will say what he says.',
    ],
    replies: [
      { say: 'He is a frog.', answer: 'Yes. You do not get far here without a good start.' },
      {
        say: 'Could you not simply go?',
        answer: 'And whom would he tell off then? One has to think of the others.',
      },
    ],
    no: 'No. Nobody likes to ask him. He looks at one so.',
    off: 'He HEARD that!',
    steps: [
      {
        goal: 'Talk the foreman round',
        waiting: 'He is still on the barrel. He has not said no. He has not said anything.',
        task: {
          by: 'persuade',
          person: 'dunstan',
          rounds: [
            {
              says: [
                'Go on. Speak up, and look at one eye. He cannot bear it when people go to and fro.',
              ],
              answers: [
                {
                  id: 'order',
                  say: 'Give this man a day off!',
                  answer:
                    'He has shut one eye. That is the bad one. Try again, and leave out the shouting.',
                },
                {
                  id: 'croak',
                  say: 'Croak.',
                  answer: 'That was rather personal, what you said. But he liked the tone.',
                },
                {
                  id: 'pay',
                  say: 'What if somebody paid you?',
                  answer: 'He does not take coins. He sat on one once, and it was cold.',
                },
              ],
            },
            {
              says: [
                'He has blown himself up. That is about the traps. He says: and who looks into them?',
              ],
              answers: [
                {
                  id: 'nobody',
                  say: 'Nobody. It is one day.',
                  answer: 'He has gone flat. I have not seen him so flat since the flood.',
                },
                {
                  id: 'me',
                  say: 'I will.',
                  answer: 'He has come down to his usual size. That is a yes, with a condition.',
                },
                {
                  id: 'eels',
                  say: 'The eels can.',
                  answer: 'The eels say that they do that already, from the inside.',
                },
              ],
            },
          ],
          lines: [
            'He has blinked. Both eyes! That is a yes in writing. But somebody has to look into the three traps first.',
          ],
        },
      },
      {
        goal: 'Look into the three eel traps',
        waiting:
          "One on this quay, one by the reed hall and one across at Aunt Posset's. He is watching you go.",
        task: {
          by: 'find',
          label: 'Look inside',
          model: 'mire-trap',
          leaves: 'mire-trap',
          reach: 1.7,
          spots: [
            {
              id: 'quay',
              ...onFen(39.9, 21.4),
              y: FEN_GROUND,
              turn: 20,
              tells: [
                'An eel. It has been expecting somebody, and is a little short about the time.',
              ],
            },
            {
              id: 'reeds',
              ...onFen(18.4, 38.6),
              y: FEN_GROUND,
              turn: 130,
              tells: ['Nothing at all, and a very small notice: "Back on Monday."'],
            },
            {
              id: 'far',
              ...onFen(44.6, -1.4),
              y: FEN_GROUND,
              turn: 75,
              tells: [
                'A frog. Not the foreman. It writes nothing down, but you can see that it will remember.',
              ],
            },
          ],
        },
      },
      {
        goal: 'Tell Dunstan about the traps',
        task: {
          by: 'talk',
          person: 'dunstan',
          lines: [
            'All in order? Then I am off. ... I have been off for a while now. What does one do?',
            'I went as far as the lamp, and came back to see whether he missed me. He has my stool. Here, for you.',
          ],
        },
      },
    ],
    prize: { coins: 1_400, xp: 1_600, bait: { id: 'eel-strip', count: 12 } },
  },
  {
    id: 'say-it-was-the-damp',
    name: 'Say It Was the Damp',
    kind: 'errand',
    giver: 'isolde',
    needs: { level: 35, visited: 'mistmere-fen' },
    ask: [
      'They come out in the morning and say, "Very dry." And then they look at the floor. I know what that means.',
      'Ask the others where THEY sleep best. One of them will say, in the damp. I only want to hear it said.',
    ],
    replies: [
      { say: 'Dry is better, surely.', answer: 'That is what they say. In that voice.' },
      {
        say: 'And what would you do then?',
        answer: 'Thank them. And put a bowl under the bed, for those who miss it.',
      },
    ],
    no: 'No. You would be kind about it, and then I should know no more than before.',
    off: 'I would not be CROSS!',
    steps: [
      {
        goal: 'Ask three people where they sleep best',
        waiting: 'Aunt Posset, Wick, and Agnes up on the moss. Do not say that it is for me.',
        task: {
          by: 'gather',
          parts: [
            {
              id: 'posset',
              goal: 'Ask Aunt Posset',
              task: {
                by: 'talk',
                person: 'posset',
                lines: [
                  'Where do I sleep? In the steam, dear. It is damp, but it is a damp that one has made oneself.',
                  'But do not say so to Isolde. She has gone to such trouble about that roof.',
                ],
              },
            },
            {
              id: 'wick',
              goal: 'Ask Wick by his lamp',
              task: {
                by: 'talk',
                person: 'wick',
                lines: [
                  'Me? By a lamp, standing up. The fog leans on the other side of me, and so nobody falls over.',
                  'Is that damp? I suppose that it is. I never thought of it as weather. More as company.',
                ],
              },
            },
            {
              id: 'agnes',
              goal: 'Ask Agnes Turbary on the High Moss',
              task: {
                by: 'talk',
                person: 'agnes',
                lines: [
                  'On the peat. It gives a little, and then a little more. By morning one has to be dug out.',
                  'I tried her bed once. It was so dry that I could hear myself think. Never again.',
                ],
              },
            },
          ],
        },
      },
      {
        goal: 'Tell Isolde what they said',
        task: {
          by: 'talk',
          person: 'isolde',
          lines: [
            'In the steam, in the fog, and DUG OUT in the morning. And not one of them ever said. I knew it.',
            'I have put a bowl under the bed, with a spoon of water in it. Nobody can hear it. But one knows. Thank you.',
          ],
        },
      },
    ],
    prize: { coins: 1_200, xp: 1_400, bait: { id: 'lugworm', count: 25 } },
  },
  {
    id: 'the-one-who-is-not-there',
    name: "The One Who Isn't There",
    kind: 'chain',
    giver: 'lally',
    needs: { level: 42, visited: 'mistmere-fen', quests: ['every-other-second'] },
    ask: [
      'You can hear me? Then I had better be the one to say it. You are not there, you know. I am so sorry.',
      'I can prove it. Stand still for a moment. Whoever is there will always fidget.',
    ],
    replies: [
      {
        say: 'I think YOU are not there.',
        answer: 'Yes. They all say that, at first. It passes.',
      },
      {
        say: 'I am quite sure that I am here.',
        answer: 'Of course you are. Sit down, if you can still do that.',
      },
    ],
    no: 'No. I would not want to know either.',
    off: 'You do not even make a NOISE!',
    steps: [
      {
        goal: 'Stand still beside Lally',
        waiting: 'Quite still. I shall count. I always count to eight.',
        task: {
          by: 'still',
          ...LALLY_AT,
          reach: 3.5,
          seconds: 8,
          reads: [
            'You do not fidget. The damp goes by, and a little of it goes through her sleeve.',
            '"Eight," says the girl. "Not so much as a cough. I am so sorry. Sleep on it. Do you sleep?"',
          ],
        },
      },
      {
        goal: 'Let a day go by',
        waiting: 'It is a good deal to take in. Take your time. You have it, now.',
        task: { by: 'wait', days: 1 },
      },
      {
        goal: 'Ask Philomena Bracken about Lally',
        waiting: 'Is there somebody you should tell? They will not hear you. But it helps.',
        task: {
          by: 'talk',
          person: 'philomena',
          lines: [
            'Lally. Lally. No. I have everybody from here who is dead, in order, and nobody of that name.',
            'Then either she is not dead, or she is not from here YET. I do not do people who are not from here yet.',
            'There is a bit of wall behind the kiln with a window in it. Nobody can tell me whose. Try it while it rings.',
          ],
        },
      },
      {
        goal: 'Look in at the window while the bell rings',
        waiting:
          'My window? It is behind you. It is always behind you. You are very polite not to look in.',
        task: {
          by: 'find',
          label: 'Look in',
          leaves: 'lally-lamp',
          reach: 2,
          bell: 2,
          spots: [{ id: 'window', ...onFen(29.4, -16.2), y: FEN_GROUND, turn: 45 }],
          reads: [
            'A small room, very tidy. A lamp that is out, a stool, and a calendar with nothing on it yet.',
            'In the damp on the pane somebody has written, from inside: "Do not be frightened. You are not there."',
            'You find a match, and light the lamp for her. It seems only fair.',
          ],
        },
      },
      {
        goal: 'Show Lally a fish from the Caldera',
        waiting: 'Those who are not there are cold. Everybody knows that. You must be so cold.',
        task: {
          by: 'show',
          person: 'lally',
          wants: { area: 'emberjaw-caldera' },
          lines: [
            'It is WARM. ... You carry that about with you, and you do not mind. I thought that you would be cold.',
            'Then I may have been wrong about one of us. I shall have to think which.',
          ],
          wrong: 'That is cold. We have cold. We have more of it than anybody.',
        },
      },
      {
        goal: 'Let Lally think it over for a day',
        waiting: 'I am still thinking. One of us is there. It is only a question of whom one asks.',
        task: { by: 'wait', days: 1 },
      },
      {
        goal: 'Hear what Lally has decided',
        waiting: 'Did you say something? Come closer. At dusk, or in a fog. It is easier then.',
        task: {
          by: 'talk',
          person: 'lally',
          lines: [
            'I have thought about it. One of us is not there, and it does not matter in the least which.',
            'Somebody has lit my lamp. Nobody at home did. So I have left it on, and you can find the way by it.',
            'Take my reed. It is only lent. It has nothing of its own, and borrows from the bait. I thought of you.',
            'Come by in the fog. I shall say good evening. You need not answer. I know how hard that is for you.',
          ],
        },
      },
    ],
    prize: {
      coins: 3_200,
      xp: 3_600,
      bait: { id: 'goldleaf-minnow', count: 5 },
      rod: 'borrowed-reed-rod',
    },
  },
];

const JAW_ERRANDS: readonly Quest[] = [
  {
    id: 'a-letter-that-is-not-toast',
    name: 'Not Toast',
    kind: 'errand',
    giver: 'fergus',
    needs: { level: 45, visited: 'emberjaw-caldera' },
    ask: [
      "Look at this one. Crisp. It was from somebody's mother. They open them with a knife here, then butter.",
      'It goes wrong on the bridge, over the lava. I have one left that is still white. How would YOU carry it?',
    ],
    replies: [
      {
        say: 'Quickly.',
        answer: 'I was quick. That is why it is toast. When I am slow, it is ash.',
      },
      {
        say: 'Does toast not read well?',
        answer: 'Up to the crust. It is always the end that is missing.',
      },
    ],
    no: 'No. I would not either. One gets fond of them while they are white.',
    off: 'It is a VERY nice letter!',
    steps: [
      {
        goal: 'Ask how to keep a letter white',
        waiting:
          'Ysolt knows about heat. Maud knows about smoke. And Minna sells wool, I think. She did not hear me.',
        task: {
          by: 'gather',
          parts: [
            {
              id: 'ysolt',
              goal: 'Ask Ysolt Hammerlow',
              task: {
                by: 'talk',
                person: 'ysolt',
                lines: [
                  'Wrap it in something that has been burnt already. It cannot happen to it twice.',
                  'And cool the bag first. Nobody ever cools the bag. They all blame the lava.',
                ],
              },
            },
            {
              id: 'maud',
              goal: 'Ask Maud Kippering',
              task: {
                by: 'talk',
                person: 'maud',
                lines: [
                  'Smoke it, an hour on each side. It will keep for a year then, and nobody will need a knife.',
                  'It would smell of haddock. But so does whoever is going to read it.',
                ],
              },
            },
            {
              id: 'minna',
              goal: 'Ask Minna Clinker for some wool',
              task: {
                by: 'talk',
                person: 'minna',
                lines: [
                  'PULL? Oh, WOOL. Here. Not a sound gets through that. Heat is only a sort of noise, I always say.',
                  'I had it put by for the gentleman. He said that he could still hear it being soft.',
                ],
              },
            },
          ],
        },
      },
      {
        goal: 'Cool the tin bag in the sea',
        waiting:
          'In the sea? The BAG? ... I have carried it past the sea every day for nine years.',
        task: {
          by: 'find',
          label: 'Dip the bag',
          reach: 2.4,
          spots: [{ id: 'sea', ...onJaw(35, 21), y: SAND }],
          reads: [
            'The bag hisses, and then it sulks. You put the letter in the middle of the wool, and shut the lid.',
          ],
        },
      },
      {
        goal: 'Take the letter to Barnaby Thrum',
        waiting:
          'Barnaby Thrum, on the tongue, over the bridge. Do not stop on it. Do not even think on it.',
        task: {
          by: 'talk',
          person: 'barnaby',
          lines: [
            'For me? And it is SOFT. I can read the end of it! The last one said "Dear B", and then it was breakfast.',
            '"We hear you all the way over here. Could you do the one with the long note?" Well! Well.',
          ],
        },
      },
      {
        goal: 'Tell Fergus how it got there',
        task: {
          by: 'talk',
          person: 'fergus',
          lines: [
            'White? All of it? And then he FOLDED it? You cannot fold toast. I have tried to, for people.',
            'Nine years, and that is one. I shall put a mark on the bag for it, in chalk. This is for you.',
          ],
        },
      },
    ],
    prize: { coins: 1_700, xp: 2_100, bait: { id: 'eel-strip', count: 12 } },
  },
  {
    id: 'the-second-blanket',
    name: 'The Second Blanket',
    kind: 'errand',
    giver: 'dulcie',
    needs: { level: 45, visited: 'emberjaw-caldera' },
    ask: [
      'There must be SOMEBODY who is cold. I cannot leave the beds to look, or one of them might shiver.',
      'Take the blanket round. Do not push. Only hold it where they can see it, and sigh.',
    ],
    replies: [
      { say: 'It is very hot here.', answer: 'It is. That is how it creeps up on people.' },
      {
        say: 'What if nobody wants it?',
        answer: 'Then it is not their fault, and I knit another colour.',
      },
    ],
    no: 'No. It is a good deal to carry, in this heat. I heard that, what I said.',
    off: 'It is WOOL!',
    steps: [
      {
        goal: 'Offer the blanket to three people',
        waiting:
          'Tam at the dock, Keeper Amity, and Solomon, who lies down so much. Sigh a little.',
        task: {
          by: 'gather',
          parts: [
            {
              id: 'tam',
              goal: 'Offer it to Tam Wicket',
              task: {
                by: 'talk',
                person: 'tam',
                lines: [
                  'Cold? Me? At noon I stand in the sea with a bucket on. But it is a lovely blanket.',
                  'There is a crate along the beach, to the north, that nobody has fetched. I heard its teeth. Ask that.',
                ],
              },
            },
            {
              id: 'amity',
              goal: 'Offer it to Keeper Amity',
              task: {
                by: 'talk',
                person: 'amity',
                lines: [
                  'He has had a whole beach pulled up to his chin for a thousand years. He would not notice another.',
                  'It is kind of her. Tell her that I shall say it to him slowly, and leave out the wool.',
                ],
              },
            },
            {
              id: 'solomon',
              goal: 'Offer it to Solomon Winks',
              task: {
                by: 'talk',
                person: 'solomon',
                lines: [
                  'I dreamt of that. It was far too hot, and it was coming towards me. I see that it has arrived.',
                  'In the dream it found somebody, and they were very small, and in straw. Do not ask me. I woke up.',
                ],
              },
            },
          ],
        },
      },
      {
        goal: 'Find whoever is cold on the beach',
        waiting: 'Something small, in straw? Oh, look for it! Look QUICKLY!',
        task: {
          by: 'find',
          label: 'Look into the crate',
          model: 'snow-crate',
          leaves: 'snow-crate-warm',
          reach: 1.8,
          spots: [{ id: 'crate', ...onJaw(34.4, 1.6), y: SAND, turn: 60 }],
          reads: [
            'A crate from Frostspire Reach. "SNOW, ONE. KEEP COLD." There is half of one left, and it is shaking.',
            'You put the blanket round it, and tuck it in. It stops. Nothing gets out of wool, not even the cold.',
          ],
        },
      },
      {
        goal: 'Tell Dulcie who has the blanket',
        task: {
          by: 'talk',
          person: 'dulcie',
          lines: [
            'COLD? Really cold? And it took the blanket? Did it say anything? No. One does not, when one is cold.',
            'I went and looked. It has not melted a drop since. I have begun to knit a third. One never knows.',
          ],
        },
      },
    ],
    prize: { coins: 1_500, xp: 1_900, bait: { id: 'shore-shrimp', count: 25 } },
  },
  {
    id: 'a-hill-with-labels',
    name: 'It Is a Hill',
    kind: 'errand',
    giver: 'ignatius',
    needs: { level: 46, visited: 'emberjaw-caldera' },
    ask: [
      'They will tell you that this is a giant. It is a HILL. I have it in writing. I wrote it.',
      'Three things want looking at, by somebody with no opinion. Tell me what you find, and I will label it.',
    ],
    replies: [
      { say: 'It has teeth.', answer: 'Quartz. In rows. Quartz is a very tidy stone.' },
      {
        say: 'It is snoring.',
        answer: 'Wind, in a cave. Every nine seconds. A person would have got bored of it.',
      },
    ],
    no: 'Quite right. If you do not look, you cannot be mistaken. I must not say that too loudly.',
    off: 'Then you DO have an opinion!',
    steps: [
      {
        goal: 'Look closely at three things',
        waiting:
          'A white rock in the row, a black reed by the chin, and a warm patch between the eyes. The slopes.',
        task: {
          by: 'find',
          label: 'Look closely',
          reach: 1.9,
          spots: [
            {
              id: 'quartz',
              ...onJaw(23.4, -4.6),
              y: JAW.jaw,
              tells: [
                'White, smooth, and worn on top, as if by chewing. Somebody has filled a hole in it.',
              ],
            },
            {
              id: 'reed',
              ...emberjaw(5.4, 28.2),
              y: JAW.jaw,
              tells: [
                'A black stalk, as thick as your arm. It has been cut once, and has grown again.',
              ],
            },
            {
              id: 'river',
              ...onJaw(-15.6, -26),
              y: JAW.face,
              tells: [
                'The ground is warm, and goes up and down. You put an ear to it. Boom, it says. ... Boom.',
              ],
            },
          ],
        },
      },
      {
        goal: 'Tell Ignatius what you found',
        task: {
          by: 'talk',
          person: 'ignatius',
          lines: [
            'Quartz, with a repair. A reed. And an underground river, with a limp. There. Three labels.',
            'I went and put my hand on the river. It stopped. Then it went on, a little faster. Why would a river do that?',
            'No. Do not say it. If it is not a hill, I have been hitting somebody with a hammer. Here. It is a HILL.',
          ],
        },
      },
    ],
    prize: { coins: 1_700, xp: 2_000, bait: { id: 'silver-minnow', count: 12 } },
  },
];

const FROST_ERRANDS: readonly Quest[] = [
  {
    id: 'somebody-has-tipped-the-world',
    name: 'The World Has Tipped',
    kind: 'errand',
    giver: 'bolt',
    needs: { level: 50, visited: 'frostspire-reach' },
    ask: [
      'Good morning. I do not wish to alarm you, but you are standing out of the wall. It began on Tuesday.',
      'I am straight. I was made straight. So it is the world. Would you put a bit of it back? A hut would do.',
    ],
    replies: [
      {
        say: 'You have fallen over.',
        answer: 'That is what the last one said, and HE was as level as a shelf.',
      },
      {
        say: 'Shall I help you up?',
        answer:
          'Up? I AM up. I have been up all week. But it is a kind thought, from where you are.',
      },
    ],
    no: 'No. One gets used to it, I dare say. Hold on tight.',
    off: 'Mind, or you will FALL!',
    steps: [
      {
        goal: 'Straighten a hut and a hill',
        waiting:
          "Wenke's hut leans dreadfully, and so does that hill to the north. Push from below. Your below.",
        task: {
          by: 'find',
          label: 'Push',
          reach: 2.4,
          spots: [
            {
              id: 'hut',
              ...onReach(65.8, 11.2),
              y: LEVEL.top,
              tells: [
                'You put a shoulder to the hut. "Come in, if you are cold," says Wenke. "You need not knock so."',
              ],
            },
            {
              id: 'hill',
              ...onReach(82.4, 24.6),
              y: LEVEL.top,
              tells: ['You lean on the hill for a good while. Something gives. It is your boot.'],
            },
          ],
        },
      },
      {
        goal: 'Straighten Eskil',
        waiting: 'And the small one, up there by the Boot. Be gentle. He sticks out so.',
        task: {
          by: 'talk',
          person: 'eskil',
          lines: [
            'I AM straight. This is my GOOD leg. ... Was it HIM? He told me that I was a shelf.',
            'You have to put your head on one side. Then it all comes right. I do it every day. Do not tell the grown-ups.',
          ],
        },
      },
      {
        goal: 'Keep still beside Bolt, head on one side',
        waiting:
          'It is no better. You are all still in the wall. Come here a moment, and look at it from where it is.',
        task: {
          by: 'still',
          ...BOLT_AT,
          reach: 3,
          seconds: 8,
          reads: [
            'You put your head on one side, and then a little more. The hill stands up. The hut stands up.',
            '"There," says Bolt Upright. "That is MUCH better. Thank you. You need not have pushed so hard."',
          ],
        },
      },
      {
        goal: 'Say goodbye to Bolt Upright',
        task: {
          by: 'talk',
          person: 'bolt',
          lines: [
            'You did it. I felt it go. Everybody is so much lower down now, and I can see their hats.',
            'Take this. It was in the snow when they made me. I expect that somebody has been looking for it.',
          ],
        },
      },
    ],
    prize: { coins: 1_800, xp: 2_300, bait: { id: 'hot-crumb', count: 10 } },
  },
  {
    id: 'one-toe-over',
    name: 'One Toe Over',
    kind: 'errand',
    giver: 'ingrith',
    needs: { level: 48, visited: 'frostspire-reach' },
    ask: [
      'Forty-one toes at breakfast, and four guests. I counted twice. Somebody has eleven, and will not say.',
      'I am not cross. I only want to know where the odd sock goes. Ask about. Say that it is about shoes.',
    ],
    replies: [
      {
        say: 'Perhaps you miscounted.',
        answer: 'I have counted toes for thirty years. Hold still. Ten. You see?',
      },
      {
        say: 'Does it matter?',
        answer: 'There is a toe in my house that nobody has introduced me to.',
      },
    ],
    no: 'Then I shall go on lying awake. With a candle. At the wrong end of people.',
    off: 'Show me yours AGAIN!',
    steps: [
      {
        goal: 'Ask three people about the toe',
        waiting:
          'Ottmar does the shoes, Halvard has odd friends, and Sunniva goes barefoot. Ask nicely.',
        task: {
          by: 'gather',
          parts: [
            {
              id: 'ottmar',
              goal: 'Ask Ottmar Lasting',
              task: {
                by: 'talk',
                person: 'ottmar',
                lines: [
                  'Eleven? I have had every foot in this town in my hands. No. Nobody. I would have charged for it.',
                  'But somebody did order a slipper last week. By note, in very small writing. I thought it was a thimble.',
                ],
              },
            },
            {
              id: 'halvard',
              goal: 'Ask Halvard Brim',
              task: {
                by: 'talk',
                person: 'halvard',
                lines: [
                  'Toes? I count rods. They are all here, and all asleep. One had a crumb on it this morning.',
                  'I do not give them crumbs. They would only want to know where bread comes from.',
                ],
              },
            },
            {
              id: 'sunniva',
              goal: 'Ask Sunniva Prill',
              task: {
                by: 'talk',
                person: 'sunniva',
                lines: [
                  'I have ten, and they are all hot. Look at them. One could dry a sock on that one.',
                  'I went to cool them on the floor of the inn once, under a bed. Somebody small said, "Do you MIND."',
                ],
              },
            },
          ],
        },
      },
      {
        goal: 'Look under the bed at the Lace Hole',
        waiting: 'Under the BED? I have only ever counted on top of it.',
        task: {
          by: 'find',
          label: 'Look under the bed',
          reach: 2.4,
          spots: [{ id: 'bed', ...onBoot(12.1, 18.7), y: LEVEL.welt }],
          reads: [
            'A mouse, asleep in a very small slipper. One toe sticks out over the edge, to cool.',
            'It opens an eye. It looks at you, and at the toe, and draws it in.',
          ],
        },
      },
      {
        goal: 'Tell Ingrith whose toe it is',
        task: {
          by: 'talk',
          person: 'ingrith',
          lines: [
            'A MOUSE? Then I am not one over at all. I am a good many SHORT! It has only ever shown me the one.',
            'I have put out a saucer and knitted it the sock. It came to breakfast. All of them. I had to sit down.',
          ],
        },
      },
    ],
    prize: { coins: 1_500, xp: 2_000, bait: { id: 'marrow-dab', count: 10 } },
  },
  {
    id: 'what-are-they-laughing-at',
    name: 'What Is So Funny',
    kind: 'errand',
    giver: 'torvald',
    needs: { level: 48, visited: 'frostspire-reach' },
    ask: [
      'The dogs read the post before I do. I do not mind that. But they LAUGH, and will not say at what.',
      'There are three letters that they have kept. They bury them on the shelf. Dig them up, would you?',
    ],
    replies: [
      {
        say: 'Dogs cannot read.',
        answer: 'That is what I said. Quite loudly. They let me finish.',
      },
      {
        say: 'Perhaps they laugh at you.',
        answer: 'I have thought of that. I bought another hat.',
      },
    ],
    no: 'No. It may be better not to know. That is what I say to myself, when they are at it.',
    off: 'There! Did you HEAR that?',
    steps: [
      {
        goal: 'Dig up three letters on the shelf',
        waiting:
          'Round the toe of the Boot, all of them. Look for a small heap with a very innocent dog near it.',
        task: {
          by: 'find',
          label: 'Dig',
          model: 'dog-dig',
          reach: 1.7,
          spots: [
            {
              id: 'west',
              ...onReach(103.6, 71.6),
              y: LEVEL.shelf,
              tells: [
                '"Dear Runa, your scales were quite right last time." There are teeth marks at "quite right".',
              ],
            },
            {
              id: 'south',
              ...onReach(134.4, 75.4),
              y: LEVEL.shelf,
              turn: 80,
              tells: [
                '"Dear Halvard, one rod, please. It need not be happy." Somebody has licked "happy".',
              ],
            },
            {
              id: 'east',
              ...onReach(146, 71.6),
              y: LEVEL.shelf,
              turn: 200,
              tells: [
                '"Dear Mr Skein, we have never seen a cat here." It has been read until it fell apart.',
              ],
            },
          ],
        },
      },
      {
        goal: 'Stand by the sledge and read them out',
        waiting: 'Read them out, and watch the ears. It is all in the ears.',
        task: {
          by: 'still',
          ...onReach(127, 84),
          reach: 3.2,
          seconds: 8,
          reads: [
            'The first: nothing. The second: one ear. At "we have never seen a cat here" both dogs have to sit down.',
            'Under the blanket on the sledge something turns over, and purrs.',
          ],
        },
      },
      {
        goal: 'Tell Torvald what they laugh at',
        task: {
          by: 'talk',
          person: 'torvald',
          lines: [
            'A cat? But there is no ... I wrote to ask whether anybody had seen her. She has been gone since the autumn.',
            'She has been on the SLEDGE? On every round? And I told people that it was the dogs who purred. Here. Take it.',
          ],
        },
      },
    ],
    prize: { coins: 1_600, xp: 2_100, bait: { id: 'hot-crumb', count: 10 } },
  },
];

export const FAR_TOWN_ERRANDS: readonly Quest[] = [
  ...FEN_ERRANDS,
  ...JAW_ERRANDS,
  ...FROST_ERRANDS,
];

export const FAR_TOWN_TITLES: readonly Title[] = [
  {
    id: 'politely-haunted',
    name: 'Politely Haunted',
    earn: { by: 'quest', quest: 'the-one-who-is-not-there' },
  },
  { id: 'no-opinion', name: 'Of No Opinion', earn: { by: 'quest', quest: 'a-hill-with-labels' } },
  {
    id: 'perfectly-level',
    name: 'Perfectly Level',
    earn: { by: 'quest', quest: 'somebody-has-tipped-the-world' },
  },
];
