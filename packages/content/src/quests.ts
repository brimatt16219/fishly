import { STEPS } from './maps/coralSteps.ts';
import { CLIFF, LAWN, SAND } from './maps/rows.ts';
import type { Puzzle, Quest, RequestRules } from './types.ts';

/**
 * Favours and tales the townsfolk ask for. Each is a small story of its own:
 * none needs another to be understood. A quest is taken by talking to its
 * giver, goes step by step, and ends beside a person, who gives the prize.
 * The room decides every step (`packages/shared/src/quests.ts`).
 *
 * To add one, write it here and, for a thing as its prize, give that thing
 * `earn: { by: 'quest', quest: '<id>' }`. Every line must be true of the game
 * as it is: what a player is told they saw is there to see (`sight`). A step
 * asks for nothing that needs luck without an end. The coins are up to a few
 * times what fishing for as long would bring, and no more.
 */
export const QUESTS: readonly Quest[] = [
  // ------------------------------------------------------------ Lanternquay
  {
    id: 'what-the-tide-took',
    name: 'What the Tide Took',
    kind: 'errand',
    giver: 'nell',
    ask: [
      'My net tore in the last blow, and five glass floats went off with the tide.',
      'They will have come back up this beach by now. Fetch them for me, would you?',
    ],
    steps: [
      {
        goal: 'Pick up glass floats on the long beach',
        waiting: 'Green glass, big as your head. They will be along this beach somewhere.',
        task: {
          by: 'find',
          label: 'Pick up the float',
          model: 'glass-float',
          reach: 1.6,
          spots: [
            { id: 'west', x: -19, y: SAND, z: -47, turn: 20 },
            { id: 'anchor', x: -12, y: SAND, z: -50, turn: 80 },
            { id: 'nets', x: 9.5, y: SAND, z: -47.2, turn: 140 },
            { id: 'traps', x: 17, y: SAND, z: -50.5, turn: 200 },
            { id: 'east', x: 22.5, y: SAND, z: -45.5, turn: 310 },
          ],
        },
      },
      {
        goal: 'Take the floats back to Nell',
        task: {
          by: 'talk',
          person: 'nell',
          lines: [
            'All five, and not a chip on them! The sea is careful when it wants to be.',
            'Here. I dug these out of the sand this morning.',
          ],
        },
      },
    ],
    prize: { coins: 120, xp: 150, bait: { id: 'shore-shrimp', count: 15 } },
  },
  {
    id: 'supper-for-six',
    name: 'Supper for Six',
    kind: 'errand',
    giver: 'petra',
    ask: [
      'My sister is bringing the whole family to supper, and I promised them fried sprats.',
      'Six Dock Sprats would do it. They bite in the harbour, off the old quay.',
    ],
    steps: [
      {
        goal: 'Bring Petra 6 Dock Sprats',
        waiting: 'Six Dock Sprats, if you please. They bite off the old quay.',
        task: {
          by: 'bring',
          person: 'petra',
          fish: 'dock-sprat',
          count: 6,
          lines: ['Lovely and fresh. You have saved my supper, and my good name.'],
        },
      },
    ],
    prize: { coins: 150, xp: 160 },
  },
  {
    id: 'clean-hands',
    name: 'Clean Hands',
    kind: 'errand',
    giver: 'bascombe',
    needs: { level: 2 },
    ask: [
      'Anyone can drag a fish in. Landing one clean is another matter.',
      'Keep the bar over it from first to last, and never let it slip. Show me five like that.',
    ],
    steps: [
      {
        goal: 'Land fish with a clean catch',
        waiting: 'Clean, mind. The bar stays over the fish from first to last.',
        task: { by: 'catch', count: 5, clean: true },
      },
      {
        goal: 'Tell Old Bascombe',
        task: {
          by: 'talk',
          person: 'bascombe',
          lines: ['I heard about the last one. My father would have nodded, and he never nodded.'],
        },
      },
    ],
    prize: { coins: 100, xp: 200, bait: { id: 'lugworm', count: 20 } },
  },
  {
    id: 'the-shy-pond',
    name: 'The Shy Pond',
    kind: 'errand',
    giver: 'pip',
    ask: [
      'There ARE fish in the pond. I heard one. But they only come up when it is dark.',
      'They go quiet when it is me. Will you go and look? Stand really close, by the water.',
    ],
    steps: [
      {
        goal: 'Stand by the pond after dark, from 21:00',
        waiting: 'Go when it is dark! And tell me what you see.',
        task: {
          by: 'visit',
          x: -4.5,
          z: -20.5,
          reach: 2.2,
          time: ['night'],
          // Over the water, beside whoever stands there.
          sight: { kind: 'lights', x: -7, y: 0.85, z: -18.5 },
        },
      },
      {
        goal: 'Tell Pip what you saw',
        task: {
          by: 'talk',
          person: 'pip',
          lines: [
            'Little lights, going round and round? I KNEW it!',
            'I folded you one, so you can remember it. It floats and everything.',
          ],
        },
      },
    ],
    prize: { coins: 60, xp: 180 },
  },
  {
    id: 'a-good-axe',
    name: 'A Good Axe',
    kind: 'errand',
    giver: 'gideon',
    ask: [
      'I put my axe down in the wood to watch a jay, and now I cannot tell one tree from the next.',
      'It is in a stump past the footbridge, a good way in. If you are going that way, look for it.',
    ],
    steps: [
      {
        goal: "Look for Gideon's axe in the wood",
        waiting:
          'Over the footbridge, and follow the path a good way in. In a stump, or I am a herring.',
        hidden: true,
        task: {
          by: 'find',
          label: 'Take the axe',
          model: 'lost-axe',
          leaves: 'stump',
          reach: 1.7,
          spots: [{ id: 'axe', x: -34.75, y: LAWN, z: -24.5, turn: 35 }],
        },
      },
      {
        goal: 'Take the axe back to Gideon',
        task: {
          by: 'talk',
          person: 'gideon',
          lines: ['There she is. My grandmother cut that handle. I will put a bell on it.'],
        },
      },
    ],
    prize: { coins: 180, xp: 180 },
  },
  {
    id: 'the-curators-eye',
    name: "The Curator's Eye",
    kind: 'errand',
    giver: 'ambrose',
    needs: { level: 5 },
    ask: [
      'I have drawn every common fish in this bay twice over. My pencils are bored.',
      'Land something Rare from these waters, or rarer, and come and tell me every spot on it.',
    ],
    steps: [
      {
        goal: 'Land a Rare fish off Lanternquay',
        waiting: 'Rare, or rarer still. Different hours bring different fish.',
        task: { by: 'catch', count: 1, area: 'lanternquay', rarity: 'rare' },
      },
      {
        goal: 'Describe it to Ambrose',
        task: {
          by: 'talk',
          person: 'ambrose',
          lines: ['Slower, slower! How many fins? Oh, this will want the good paper.'],
        },
      },
    ],
    prize: { coins: 300, xp: 320 },
  },
  {
    id: 'a-parcel-for-tamsin',
    name: 'A Parcel for Tamsin',
    kind: 'errand',
    giver: 'hattie',
    needs: { level: 5 },
    ask: [
      "Tamsin Rook out on Pedlar's Stack asked me for a new hinge, a month ago now.",
      'You will want a boat, or a friend with one. It is the first rock out from the docks.',
    ],
    steps: [
      {
        goal: "Take the hinge to Tamsin on Pedlar's Stack",
        waiting:
          "Pedlar's Stack is the first rock out from the docks. Aboard, the arrows show the way.",
        task: {
          by: 'talk',
          person: 'tamsin',
          lines: [
            'My hinge! I have been propping that door with a cod since the new moon.',
            'Hattie never takes money from me, so you had better have it.',
          ],
        },
      },
    ],
    prize: { coins: 350, xp: 300, bait: { id: 'eel-strip', count: 10 } },
  },
  {
    id: 'the-old-watchers',
    name: 'The Old Watchers',
    kind: 'chain',
    giver: 'morwen',
    needs: { level: 6 },
    ask: [
      'See the stone owl by the cliff edge? There are five on this island, older than the lighthouse.',
      'They used to watch over the light. Years of storms have turned their heads.',
      'Set all five to look at the lamp again, and something may thank you for it.',
    ],
    steps: [
      {
        goal: 'Turn the stone owls to face the lighthouse',
        waiting:
          'One up here, one between market and pond, one in the wood, and two towards the long beach. Watch their eyes.',
        hidden: true,
        task: { by: 'solve', puzzle: 'old-watchers' },
      },
      {
        goal: 'Stand by the lighthouse after dark, from 21:00',
        waiting: 'Come up here after dark and stand by the lamp. I want you to see it.',
        task: {
          by: 'visit',
          x: 36.5,
          z: -3.5,
          reach: 2.4,
          time: ['night'],
          // At the lamp itself.
          sight: { kind: 'flare', x: 37, y: CLIFF + 6.95, z: -1 },
        },
      },
      {
        goal: 'Talk to Morwen Hale',
        task: {
          by: 'talk',
          person: 'morwen',
          lines: [
            'You saw it too, then. My old owl wide awake, and the lamp in company again. It has waited years for that.',
            'This was on the sill this morning. There are no owls on Lanternquay. Keep it.',
          ],
        },
      },
    ],
    prize: { coins: 500, xp: 700 },
  },
  {
    // The way into Mistmere Fen: from its third step on, the mist lets the player by (`sea.ts`).
    id: 'a-light-that-answers',
    name: 'A Light That Answers',
    kind: 'chain',
    giver: 'morwen',
    needs: { visited: 'coral-steps' },
    soon: 'There is a light in the west I mean to ask about. Come by again when you have seen Coral Steps.',
    ask: [
      'At night I count my light going round. This past month something has been counting back.',
      'It comes from the west, where the chart is blank. They say the mist there lets a borrowed flame by.',
      'I will be plain with you. What lies beyond that mist is made for levels 35 to 60.',
    ],
    steps: [
      {
        goal: 'Ask Keeper Ilo for a paper lantern',
        waiting:
          'Keeper Ilo folds lanterns, at the top of Coral Steps. It is a long stair and a good view.',
        task: {
          by: 'talk',
          person: 'ilo',
          lines: [
            'One lantern left. It has never been lit. I think it has been waiting to be asked.',
            'No matches. It wants a flame that somebody else has kept. There is one on Tidelight Knoll.',
          ],
        },
      },
      {
        goal: 'Light the lantern on Tidelight Knoll',
        waiting:
          'Tidelight Knoll. Its lamp never goes out. I would know. I look at it every night.',
        task: {
          by: 'find',
          label: 'Borrow the flame',
          reach: 1.8,
          spots: [{ id: 'lamp', x: 188, y: 1.65, z: -167.4 }],
        },
      },
      {
        goal: 'Find the light that answers, to the west',
        waiting: 'Out past the long beach, and keep west. My light will be behind you all the way.',
        task: {
          by: 'talk',
          person: 'wick',
          lines: [
            'That was HER? Up on the cliff? I have been answering for a month. I thought she was saying good night.',
            'Keep the lantern. The mist knows it now, and it will let you by whenever you like.',
          ],
        },
      },
    ],
    prize: { coins: 2500, xp: 1800 },
  },
  // ------------------------------------------------------------ Coral Steps
  {
    id: 'three-cuttings',
    name: 'Three Cuttings',
    kind: 'errand',
    giver: 'odalys',
    needs: { level: 10, visited: 'coral-steps' },
    ask: [
      'These three are strong enough to leave me, and my back will not take me to the cove.',
      'Wade along under the lowest fall and plant them where I have raked the beds. Gently!',
    ],
    steps: [
      {
        goal: 'Plant coral cuttings in the cove',
        waiting: 'The cove is past the lowest fall. I raked three beds there.',
        task: {
          by: 'find',
          label: 'Plant a cutting',
          model: 'coral-bed',
          leaves: 'coral-cutting',
          reach: 1.6,
          spots: [
            { id: 'near', x: 145.5, y: SAND, z: 397.4 },
            { id: 'middle', x: 149.6, y: SAND, z: 398.4, turn: 120 },
            { id: 'far', x: 159.4, y: SAND, z: 402.2, turn: 240 },
          ],
        },
      },
      {
        goal: 'Tell Odalys they are planted',
        task: {
          by: 'talk',
          person: 'odalys',
          lines: ['Did you say good night to them? No matter. I will say it from here.'],
        },
      },
    ],
    prize: { coins: 250, xp: 200 },
  },
  {
    id: 'out-of-blue',
    name: 'Out of Blue',
    kind: 'errand',
    giver: 'tobias',
    needs: { level: 10, visited: 'coral-steps' },
    ask: [
      'I am out of blue again, and the one thing on this island bluer than the sea is a fish.',
      'Bring me a Tessera Dragonet from the pools. I only want to look at it. I will put it back.',
    ],
    steps: [
      {
        goal: 'Bring Tobias a Tessera Dragonet',
        waiting: 'A Tessera Dragonet. The pools on the steps have them, and they like the day.',
        task: {
          by: 'bring',
          person: 'tobias',
          fish: 'tessera-dragonet',
          count: 1,
          lines: ['Look at that. How is anyone supposed to mix that? Thank you. Sit still, fish.'],
        },
      },
    ],
    prize: { coins: 300, xp: 250 },
  },
  {
    id: 'the-other-foot',
    name: 'The Other Foot',
    kind: 'errand',
    giver: 'fig',
    needs: { level: 10, visited: 'coral-steps' },
    ask: [
      'If one foot is HERE, the other foot has to be somewhere. I worked it out.',
      'It is not on the stair. I looked. So it has to be out in the sea, to the west, on something flat.',
      'I am not allowed on boats. Will you go? You have to measure it.',
    ],
    steps: [
      {
        goal: 'Find the other footprint, west in the sea',
        waiting: 'West! On something flat! Did you bring string?',
        hidden: true,
        task: {
          by: 'find',
          label: 'Measure the footprint',
          reach: 4.5,
          spots: [{ id: 'foot', x: -293, y: SAND, z: 400.5, turn: -80 }],
        },
      },
      {
        goal: 'Tell Fig how big it is',
        task: {
          by: 'talk',
          person: 'fig',
          lines: [
            'The SAME SIZE? Then it is not hopping. It is just walking very, very slowly.',
            'I made this for whoever found it. It is the big toe.',
          ],
        },
      },
    ],
    prize: { coins: 600, xp: 500 },
  },
  {
    id: 'the-jugs-song',
    name: "The Jug's Song",
    kind: 'chain',
    giver: 'ilo',
    needs: { level: 15, visited: 'coral-steps' },
    ask: [
      'There are five bronze bowls on this island, one on each level and one on the beach.',
      'Struck in the right order they play what the jug sings to itself. I have never managed it.',
      'But first, manners. Tie a ribbon to each rail. One does not ask the sleeping for nothing.',
    ],
    steps: [
      {
        goal: 'Tie ribbons to the wishing rails',
        waiting: 'Two rails on the third step, and one behind me.',
        task: {
          by: 'find',
          label: 'Tie a ribbon',
          leaves: 'tied-ribbon',
          reach: 1.7,
          // On the rails themselves, and turned as they are: a ribbon has no post of its own.
          spots: [
            { id: 'west', x: 123.4, y: STEPS.step3, z: 368 },
            { id: 'east', x: 126.4, y: STEPS.step3, z: 367.8, turn: -6 },
            { id: 'top', x: 125, y: STEPS.summit, z: 353.4 },
          ],
        },
      },
      {
        goal: 'Strike the bowls as the god came down',
        waiting: 'It came down to bathe. I think the song goes the way its feet went.',
        hidden: true,
        task: { by: 'solve', puzzle: 'jugs-song' },
      },
      {
        goal: 'Talk to Keeper Ilo',
        task: {
          by: 'talk',
          person: 'ilo',
          lines: [
            'I heard it. The whole stair heard it. The jug stopped a moment to listen.',
            'Take this bowl. It is too small for the steps, and it has been humming since you began.',
          ],
        },
      },
    ],
    prize: { coins: 900, xp: 900 },
  },
];

/**
 * Things in the world to turn or strike. How each is solved is in
 * `secret/puzzles.ts`, for the room alone. A piece is two models, `<model>-base`
 * and `<model>`, whose second version is lit.
 */
export const PUZZLES: readonly Puzzle[] = [
  {
    id: 'old-watchers',
    kind: 'turn',
    label: 'Turn the stone owl',
    reach: 1.9,
    model: 'stone-owl',
    lift: 0.55,
    pieces: [
      { id: 'cliff', x: 30.25, y: CLIFF, z: 6, turn: 7 },
      { id: 'market', x: -1.5, y: LAWN, z: -14, turn: 5 },
      { id: 'wood', x: -31.5, y: LAWN, z: -20, turn: 6 },
      { id: 'lane', x: 30.75, y: LAWN, z: -31.25, turn: 3 },
      { id: 'beach', x: 3, y: LAWN, z: -40, turn: 4 },
    ],
  },
  {
    id: 'jugs-song',
    kind: 'order',
    label: 'Strike the bronze bowl',
    reach: 1.9,
    model: 'song-bowl',
    lift: 0.6,
    pieces: [
      { id: 'beach', x: 107, y: SAND, z: 398 },
      { id: 'village', x: 145, y: STEPS.step1, z: 389 },
      { id: 'second', x: 111, y: STEPS.step2, z: 376 },
      { id: 'third', x: 122, y: STEPS.step3, z: 366.5 },
      { id: 'summit', x: 115, y: STEPS.summit, z: 357.5 },
    ],
  },
];

/** Fish that people ask for one after another, for more than a stall would pay. */
export const REQUESTS: RequestRules = {
  people: [
    {
      person: 'petra',
      area: 'lanternquay',
      ask: [
        'I have a buyer who will take nothing but a {fish}. I pay well over the stall for one.',
      ],
      thanks: ['The very thing. Come back in a while: somebody always wants something.'],
    },
    {
      person: 'tamsin',
      area: 'open-sea',
      ask: ['A ship is due that wants a {fish}. Do not ask me why. I never do.'],
      thanks: ['That will do nicely. There will be another ship. There is always another ship.'],
    },
    {
      person: 'marisol',
      area: 'coral-steps',
      ask: ['The kitchen up the stair has asked for a {fish}. I will make it worth the climb.'],
      thanks: ['Up the stair it goes. Rest a while, and I will hear what they want next.'],
    },
  ],
  pays: 3,
  // About what two and four ordinary casts bring.
  least: { common: 45, uncommon: 90 },
  rungs: [
    { from: 0, rarities: ['common', 'uncommon'] },
    { from: 5, rarities: ['uncommon', 'rare'] },
    { from: 15, rarities: ['uncommon', 'rare', 'epic'] },
  ],
  gift: { every: 5, bait: { id: 'goldleaf-minnow', count: 5 } },
  restMinutes: 10,
};
