import type { HiddenPlace, Quest, Townsperson } from '../types.ts';
import { LODE_GROUND, LODESTONE_AT, LODESTONE_SHAPE } from './lodestoneRock.ts';

/**
 * Who is on Lodestone Rock: a knight in full armour, who came to look at the stone and has
 * been about to leave since, and a cobbler who makes shoes without a nail in them.
 */
const at = (x: number, z: number) => ({
  area: 'lanternquay' as const,
  x: Math.round((LODESTONE_AT.x + x) * 100) / 100,
  z: Math.round((LODESTONE_AT.z + z) * 100) / 100,
});
const PASSING = 'just-passing';
const BUTTON = 'every-last-button';
const { spur } = LODESTONE_SHAPE;

export const LODESTONE_FOLK: readonly Townsperson[] = [
  {
    id: 'sir-tancred',
    name: 'Sir Tancred Tinn',
    role: 'Knight, just passing',
    ...at(spur.x, spur.z + 1.05),
    y: LODE_GROUND,
    turn: 0,
    reach: 2.6,
    greeting: 'Forgive me if I do not bow.',
    lines: [
      'I am only passing. I leaned against this rock for a moment, to admire the view. It is a very good view.',
      'One must never let on. If anybody asks, I am resting.',
      'My horse went home. He had taken his shoes off. A clever horse.',
      'Your float goes to the stone as I did: straight, and with great dignity. Mind what it goes by on the way.',
      'Nails draw one kind of fish, and anchors another. At the foot of the stone are those who arrived.',
    ],
    after: {
      quest: PASSING,
      line: 'I could go now, you know. She has made me the shoes. I shall go tomorrow. It is a very good view.',
    },
    says: [
      {
        when: { weather: ['rain'] },
        line: 'Rain. I shall be stiff in the morning. I was stiff this morning also. It is hard to tell.',
      },
      {
        when: { time: ['night'] },
        line: 'At night one hears it hum. I hum with it. It is only polite, after so long.',
      },
    ],
  },
  {
    id: 'dorrit-hasp',
    name: 'Dorrit Hasp',
    role: 'Cobbler, no nails',
    ...at(12.9, 9.4),
    y: LODE_GROUND,
    turn: -30,
    reach: 2.3,
    greeting: 'Buttons? Bone or horn?',
    lines: [
      'Wood, glue and patience. There is not a nail in this house. There WERE nails in this house.',
      'I moved in with a kettle. It is on the far side now. I visit it.',
      'Compasses all point here, so everybody comes here who is lost. It is good for trade.',
      'If your line slides past the nails, it is a tack or a pike. Past an anchor, something with hands.',
    ],
    after: {
      quest: BUTTON,
      line: 'All of them, back in the drawer. It hums at night. I sleep very well with it.',
    },
    says: [
      {
        when: { done: PASSING },
        line: 'He has had those shoes for days. They stand beside him. Do not say anything. He is getting used to them.',
      },
      {
        when: { weather: ['storm'] },
        line: 'In a storm I take the horseshoes in. They get ideas, and the roof is only thatch.',
      },
    ],
  },
];

export const LODESTONE_QUESTS: readonly Quest[] = [
  {
    id: PASSING,
    name: 'Just Passing',
    kind: 'errand',
    giver: 'sir-tancred',
    ask: [
      'Good day. Since you are here: I seem to have been joined by some cutlery. Would you mind?',
      'It comes flying in, one is hit in the back, and one says "good evening" and pretends that it was nothing.',
      'I should take it off myself, but I am, as you see, resting.',
    ],
    replies: [
      {
        say: 'Are you stuck?',
        answer: 'I am STANDING. With some conviction.',
      },
      {
        say: 'How long have you been resting?',
        answer: 'What year is it? No, do not tell me. A while.',
      },
    ],
    no: 'Of course. Another time. I shall be about.',
    steps: [
      {
        goal: 'Pull three things off the caught scrap',
        waiting:
          'A spoon, a key and a kettle, I think. Heaps of it, all round the ring. Use both hands.',
        task: {
          by: 'find',
          label: 'Pull something off',
          reach: 2.2,
          spots: [
            { id: 'spoon', ...at(-13.4, 6), y: LODE_GROUND },
            { id: 'key', ...at(14.8, -10.6), y: LODE_GROUND },
            { id: 'kettle', ...at(4.2, -15.8), y: LODE_GROUND },
          ],
          reads: [
            'A spoon, with a crest on it. A key to a castle, by its size. And a kettle, still warm.',
            'You hold them tightly. All three pull at your arm, like dogs that have seen somebody.',
          ],
        },
      },
      {
        goal: 'Land three fish at the foot of the stone',
        waiting:
          'They knock against it all night. Clank, clank. One would like to know who they think they are.',
        hints: [
          'Cast close to the stone, or be patient: your float ends there whatever you do.',
          'The farther you throw, the sooner it is there. Then it stays.',
          'Keep clear of the nails and the anchors, and nothing else will want it on the way.',
        ],
        task: { by: 'catch', count: 3, area: 'far-isles', habitat: 'stone-foot' },
      },
      {
        goal: 'Ask Dorrit Hasp for shoes without iron',
        waiting: 'The cobbler, by her house on the right. Do not say that they are for me.',
        task: {
          by: 'talk',
          person: 'dorrit-hasp',
          lines: [
            'For "a friend, who is resting". I see. What size is the friend? Never mind, I have looked at him for years.',
            'Here. Birch, and not a tack in them. I made them the week that I moved in.',
            'I never took them over. I thought that he would ask. We are both of us very polite.',
          ],
        },
      },
      {
        goal: 'Bring Sir Tancred his shoes',
        task: {
          by: 'talk',
          person: 'sir-tancred',
          lines: [
            'Shoes. Of wood. (He looks at them for a long time.) So I might simply step out, and walk away.',
            'She made them the FIRST week? And I stood here and said what a fine view. Every day, to her face.',
            'I believe that I shall stay a little. But it is a different thing, is it not, when one could go.',
          ],
        },
      },
    ],
    prize: { coins: 7500, xp: 7800, bait: { id: 'peeler-crab', count: 18 } },
  },
  {
    id: BUTTON,
    name: 'Every Last Button',
    kind: 'errand',
    giver: 'dorrit-hasp',
    needs: { quests: [PASSING] },
    soon: 'I have a thing to ask, but it is a small one. See to his knightship first. He has waited longer.',
    ask: [
      'My mother left me a drawer of buttons. Brass ones, but with iron at the back, as it turned out.',
      'I opened it, once, to show him. They went over the water like starlings. And the fish thought: grubs.',
      'I know which fish. I know which side. I only have no luck with the sliding.',
    ],
    no: 'It is only buttons. It is only my whole mother.',
    steps: [
      {
        goal: 'Land fish where the buttons went',
        waiting:
          'Two among the nails, and two beside an anchor. Look at the way your float will take before you throw.',
        hints: [
          'Stand so that the nails are between you and the stone. Throw just short of them.',
          'Two heaps of nails, two anchors, and nothing in between. Walk round until the line is right.',
          'If nothing takes it before it touches the stone, pull it in and throw again.',
        ],
        task: {
          by: 'gather',
          parts: [
            {
              id: 'nails',
              goal: 'Land two fish among the nails',
              task: { by: 'catch', count: 2, area: 'far-isles', habitat: 'among-nails' },
            },
            {
              id: 'anchors',
              goal: 'Land two fish by the anchors',
              task: { by: 'catch', count: 2, area: 'far-isles', habitat: 'anchor-side' },
            },
          ],
        },
      },
      {
        goal: 'Bow to Sir Tancred, who has the last one',
        waiting:
          'It hit him in the visor. He has never mentioned it. Bow, and he will have to bow back.',
        task: {
          by: 'emote',
          emote: 'bow',
          ...at(spur.x, spur.z + 2),
          reach: 3,
          reads: [
            'He bows, all of him creaking, and a brass button drops out of his elbow.',
            '"Ah," says Sir Tancred. "I had wondered about that arm."',
          ],
        },
      },
      {
        goal: 'Bring Dorrit Hasp her buttons',
        task: {
          by: 'talk',
          person: 'dorrit-hasp',
          lines: [
            'Thirty-one, thirty-two. And this one with the ship on it, that she wore to be married in.',
            'He had it the whole time? In the elbow? He waved to me every morning. I thought that he had a cramp.',
            'I shall sew that one on something. He has not got a coat, has he. No. He would not have.',
          ],
        },
      },
    ],
    prize: { coins: 8000, xp: 8200, bait: { id: 'silver-minnow', count: 18 } },
  },
];

export const LODESTONE_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'the-tenth-compass',
    island: 'lodestone-rock',
    name: 'The table of compasses',
    hint: 'Ten compasses on Lodestone Rock. One does not agree.',
    label: 'Look at the compasses',
    ...at(5, 12.2),
    y: LODE_GROUND,
    reach: 1.5,
    lines: [
      'Nine compasses, and all of them point at the stone. The tenth points at you.',
      'You walk round the table. It follows. You close its lid, gently, and it seems content.',
    ],
    prize: { coins: 2500, xp: 2500, bait: { id: 'lugworm', count: 14 } },
  },
  {
    id: 'the-knights-note',
    island: 'lodestone-rock',
    name: 'Behind the knight',
    hint: 'A knight has had years to write on the rock behind him.',
    label: 'Look behind the spur',
    ...at(spur.x + 2.3, spur.z - 0.6),
    y: LODE_GROUND,
    reach: 1.3,
    lines: [
      'Scratched in with a gauntlet, line under line: "I shall leave on Monday."',
      'There are a great many Mondays. The last line is newer: "She has put flowers in her window."',
    ],
    prize: { coins: 2500, xp: 2500, bait: { id: 'eel-strip', count: 12 } },
  },
];
