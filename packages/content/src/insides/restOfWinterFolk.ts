import type { HiddenPlace, Quest, Townsperson } from '../types.ts';
import { inRoom } from './index.ts';
import { WINTER_FLOOR } from './restOfWinter.ts';

/**
 * Who is still in the Rest of Winter: a man who came for the evening, some months ago,
 * and a lady with a camera, who is waiting for the light. It has been the same evening
 * all along, and neither has noticed, or would mind.
 */
const at = (room: string, x: number, z: number) => ({
  area: 'lanternquay' as const,
  ...inRoom(room, x, z),
  y: WINTER_FLOOR,
});
const TALE = 'keep-it-in';

export const WINTER_FOLK: readonly Townsperson[] = [
  {
    id: 'halvard',
    name: 'Halvard Sleet',
    role: 'Came for the evening',
    ...at('winter-cabin', 1.2, -1.4),
    turn: 20,
    reach: 2.4,
    greeting: 'Shut the door! There. Evening.',
    lines: [
      'I said that I would stay until the fire was out. That was in November. People keep looking in.',
      'It is all one, the fire and the pool. Keep it in, and the ice goes back. Let it go out, and it comes home again.',
      'An armful of wood does four minutes, and there is room for two and a half. The pile is by the porch.',
      'The clock is quite right. It is ten to nine. It was ten to nine when I hung it.',
    ],
    after: {
      quest: TALE,
      line: 'I heard it strike, you know. I counted along. Then I put another log on. There is no hurry.',
    },
    says: [
      {
        when: { friend: true },
        line: 'One for the wood and one for the rod. Now that is how to spend an evening.',
      },
      {
        when: { season: ['winter'] },
        line: 'So it is winter out there as well? What a lot of it there is this year.',
      },
      {
        when: { been: 'rest-of-summer' },
        line: 'The little door? I thought that it was the broom cupboard. I have been keeping it shut for the draught.',
      },
    ],
  },
  {
    id: 'pinder',
    name: 'Miss Pinder',
    role: 'Waiting for the light',
    ...at('winter-hollow', 4.6, 5),
    turn: 200,
    reach: 2.3,
    greeting: 'Do not move. No. Too late.',
    lines: [
      'I want one picture with the whole pool open and the lights lying on it. It is always either or.',
      'I have been here since a quarter to nine. It is now ten to. It feels longer, but one is excited.',
      'The far end is the last to thaw. What comes up there is the oldest, and it has seen a camera before.',
    ],
    after: {
      quest: TALE,
      line: 'It came out! It is all quite black, with one green dot in it. I think that it is my best.',
    },
    says: [
      {
        when: { carrying: { fish: 'nine-oclock' } },
        line: 'Hold it a little higher. Chin down. Not you, the fish.',
      },
      {
        when: { weather: ['aurora'] },
        line: 'Over the sea, too? Then they have got out. I did hear something at the snowbank.',
      },
    ],
  },
];

export const WINTER_QUESTS: readonly Quest[] = [
  {
    id: TALE,
    name: 'Keep It In',
    kind: 'errand',
    giver: 'halvard',
    ask: [
      'The clock has stopped trying. It wants to strike nine, and it cannot, with all that ice on the pool.',
      'Take an armful from the pile, feed the stove, and fish where it opens. The strike went in there, I think.',
    ],
    no: 'Then sit down for a bit. It is only ten to nine.',
    steps: [
      {
        goal: 'Land 2 fish in the Black Pool',
        waiting:
          'Wood from the pile by the porch, into the stove, and then wait for the ice to go back from the shore.',
        task: { by: 'catch', count: 2, area: 'far-isles', habitat: 'black-pool' },
      },
      {
        goal: 'Land a fish under the lights',
        waiting: 'The far end. Keep the fire in for longer. It goes last, and it comes back first.',
        task: { by: 'catch', count: 1, area: 'far-isles', habitat: 'under-lights' },
      },
      {
        goal: 'Tell Miss Pinder that the pool is open',
        waiting: 'The lady with the camera, on the near shore. She will want to know.',
        task: {
          by: 'talk',
          person: 'pinder',
          lines: [
            'All of it? Then hold still, everybody. Everything. Pool, hold still.',
            'There. Did you hear that? It was not the camera. Something struck, a long way down. Do tell him.',
          ],
        },
      },
      {
        goal: 'Sit by the stove and listen',
        waiting: 'Sit down by the stove. Not a word now. It is making up its mind.',
        task: {
          by: 'still',
          ...inRoom('winter-cabin', 2.4, -0.6),
          reach: 2,
          seconds: 9,
          reads: [
            'The clock clears its throat, and strikes. You count nine, and so does he, under his breath.',
            'It is nine. For the whole length of a log it is nine. Then it is ten to again, but it has been.',
          ],
        },
      },
      {
        goal: 'Say good evening to Halvard',
        task: {
          by: 'talk',
          person: 'halvard',
          lines: [
            "Well. Nine o'clock. I had begun to think that I should never see it.",
            'I would go home now, only there is half a log on. You take this. It has an evening in it as well.',
          ],
        },
      },
    ],
    prize: { coins: 5200, xp: 5200, bait: { id: 'silver-minnow', count: 16 } },
  },
];

export const WINTER_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'rest-of-summer',
    island: 'quarterholm',
    name: 'The Rest of Summer',
    hint: 'It is a cold evening, and there is one door with a warm draught under it.',
    label: 'Try the deckchair',
    ...at('rest-of-summer', -0.8, -0.1),
    reach: 1.7,
    lines: [
      'It creaks exactly as it should. There is a bee, and half a jug of lemonade, and nobody wants anything.',
      'On the canvas somebody has pinned a note: Back in June. Please keep warm.',
      'You leave the door as you found it, shut, with the light under it.',
    ],
    prize: { coins: 2200, xp: 2000, bait: { id: 'silver-minnow', count: 12 } },
  },
];
