import type { Quest } from '../types.ts';

/** What the people of the small places ask for (`quests.ts`). */
export const ISLES_QUESTS: readonly Quest[] = [
  {
    id: 'what-fell-today',
    name: 'What Fell Today',
    kind: 'errand',
    giver: 'damaris',
    ask: [
      'I keep a book of who came up for what. It is the only honest way to know which trees are happy.',
      'Shake down one of each and see who comes. A Rudd for the apples, and I will tell you the next.',
    ],
    steps: [
      {
        goal: 'Land a Russet Rudd among red apples',
        waiting: 'Red apples for a Russet Rudd. Cast where they float, not where they fell from.',
        hidden: true,
        task: { by: 'catch', count: 1, fish: 'russet-rudd' },
      },
      {
        goal: 'Land a Pearbelly among yellow pears',
        waiting: 'Pears, for a Pearbelly. It is mostly behind itself. You will know it.',
        hidden: true,
        task: { by: 'catch', count: 1, fish: 'pearbelly' },
      },
      {
        goal: 'Land a Damson Loach among plums',
        waiting: 'Plums, for a Damson Loach. It likes the evening best, as we all do.',
        hidden: true,
        task: { by: 'catch', count: 1, fish: 'damson-loach' },
      },
      {
        goal: 'Tell Damaris who came up',
        task: {
          by: 'talk',
          person: 'damaris',
          lines: [
            'All three, and on speaking terms. I shall write that down before one of them changes its mind.',
            "Here is an apple for your line. The first bite was the stream's.",
          ],
        },
      },
    ],
    prize: { coins: 420, xp: 450, bait: { id: 'glow-grub', count: 10 } },
  },
  {
    id: 'something-to-put-in-it',
    name: 'Something to Put in It',
    kind: 'errand',
    giver: 'abel',
    needs: { level: 10 },
    soon: 'Come back at level 10. That is when the sea starts to leave a trap alone.',
    ask: [
      'Splinterbacks. They chew my withies through from below, and then they look at me.',
      'Bring me three, and I will give you a Wicker Pot that has never been chewed. Hang it where you like.',
    ],
    steps: [
      {
        goal: 'Bring Abel 3 Splinterbacks',
        waiting: 'Three Splinterbacks. Any edge of the village will do, or the hole in the floor.',
        task: {
          by: 'bring',
          person: 'abel',
          fish: 'splinterback',
          count: 3,
          lines: [
            'Ha! That one is spitting out a bit of my good chair.',
            'Here is your pot. Find a winch and hang it on a hook, or set it anywhere there is water.',
          ],
        },
      },
    ],
    prize: { coins: 150, xp: 250, bait: { id: 'lugworm', count: 10 }, trap: 'wicker-pot' },
  },
  {
    id: 'the-long-rope',
    name: 'The Long Rope',
    kind: 'errand',
    giver: 'ottoline',
    needs: { level: 10 },
    soon: 'Level 10, and a trap of your own. Abel has one for you if you have none.',
    ask: [
      'Nobody believes what I tell them about the bottom. I want two of them on ice, to point at.',
      'Hang a trap on the half rope for a Mopstar, and one on the long rope for a Cellar Pig. No hurry.',
    ],
    steps: [
      {
        goal: 'Bring Ottoline a Mopstar from the half rope',
        waiting:
          'The Mopstar is halfway down. Hang a trap on the middle hook of any winch, and come back later.',
        task: {
          by: 'bring',
          person: 'ottoline',
          fish: 'mopstar',
          count: 1,
          lines: ['There. Look at it. Now tell me again that I make things up.'],
        },
      },
      {
        goal: 'Bring Ottoline a Cellar Pig from the long rope',
        waiting:
          'The Cellar Pig is at the end of the long rope. It is always the first to come and look.',
        task: {
          by: 'bring',
          person: 'ottoline',
          fish: 'cellar-pig',
          count: 1,
          lines: [
            'And that is what the world stands on, more or less. I find it a comfort.',
            'Take this for your line. We used to hang it on the long rope, to hear when it had stopped falling.',
          ],
        },
      },
    ],
    prize: { coins: 600, xp: 700, bait: { id: 'peeler-crab', count: 15 } },
  },
  // The net is lent the moment this is taken (`MOTHS.quest`), and never asked back.
  {
    id: 'a-borrowed-net',
    name: 'A Borrowed Net',
    kind: 'errand',
    giver: 'eudora',
    ask: [
      'You are holding a rod in a wood. Either you are lost, or you want bait that nobody sells.',
      'Take one of my nets. Bring me three moths, any three, so I can see that you do it gently.',
    ],
    steps: [
      {
        goal: 'Catch moths by the lamps of Mothwick Wood',
        waiting: 'Stand by a lamp and let them come round. Most are about after dark.',
        task: { by: 'net', count: 3 },
      },
      {
        goal: 'Show Eudora your moths',
        task: {
          by: 'talk',
          person: 'eudora',
          lines: [
            'Not a scale out of place. Keep them. Put one on your hook, and see who has been waiting for it.',
            'Keep the net as well. It has been bored since the last one left.',
          ],
        },
      },
    ],
    prize: { coins: 250, xp: 400, bait: { id: 'dusk-moth', count: 5 } },
  },
  {
    id: 'five-colours',
    name: 'Five Colours',
    kind: 'chain',
    giver: 'eudora',
    needs: { level: 15, quests: ['a-borrowed-net'] },
    soon: 'Five colours of them, and each is meant for somebody. Come back at level 15, and I shall say who.',
    ask: [
      'I know who comes for the lamps. I have never been sure who comes for the moths.',
      'Four of them I can guess, by the ripples. Land each and tell me I am right. I do so like it.',
    ],
    steps: [
      {
        goal: 'Find out who comes for the Paper Moth',
        waiting: 'Something pale and folded comes for the Paper Moth. I would call it a Paperfin.',
        task: { by: 'catch', count: 1, fish: 'paperfin' },
      },
      {
        goal: 'Find out who comes for the Candle Moth',
        waiting: 'After dark, on a Candle Moth, two little lights come up. A Wickwhisker, surely.',
        task: { by: 'catch', count: 1, fish: 'wickwhisker' },
      },
      {
        goal: 'Find out who comes for the Dusk Moth',
        waiting:
          'The Dusk Moth has something with wings after it. Not feathers. Wings. A Gloamwing.',
        task: { by: 'catch', count: 1, fish: 'gloamwing' },
      },
      {
        goal: 'Find out who comes for the Fern Moth',
        waiting:
          'Something green uncurls for the Fern Moth. A Fernfeather. It is in no hurry at all.',
        task: { by: 'catch', count: 1, fish: 'fernfeather' },
      },
      {
        goal: 'Tell Eudora who it was',
        task: {
          by: 'talk',
          person: 'eudora',
          lines: [
            'All four! And the Cinder Moth? No, do not tell me. I should like to have one left to wonder about.',
            'This was hung over my door. Things settle on it. I think that it would rather be out with you.',
          ],
        },
      },
    ],
    prize: { coins: 1500, xp: 1600, rod: 'mothwing-rod' },
  },
];
