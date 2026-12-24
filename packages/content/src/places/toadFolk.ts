import { LAWN } from '../maps/rows.ts';
import type { HiddenPlace, Quest, Townsperson } from '../types.ts';
import { CAP_REST, STEM_DOOR, TOAD_CAPS, TOADSTOOLS_AT, WIDOW_AT } from './toadstools.ts';

/**
 * The landlords of Toadstools, who are toads, and a lodger, who is behind with
 * the rent. Rent is paid by keeping still: that is the whole of their law.
 */
const at = (x: number, z: number) => ({
  area: 'lanternquay' as const,
  x: Math.round((TOADSTOOLS_AT.x + x) * 100) / 100,
  z: Math.round((TOADSTOOLS_AT.z + z) * 100) / 100,
});
const middleOf = (id: string): { x: number; z: number } => {
  const cap = TOAD_CAPS.find((one) => one.id === id);
  if (!cap) throw new Error(`There is no cap ${id}`);
  return at(cap.x, cap.z);
};

export const TOAD_FOLK: readonly Townsperson[] = [
  {
    id: 'aldous',
    name: 'Aldous Natterjack',
    role: 'Landlord',
    ...at(-3.5, 16.6),
    y: LAWN,
    turn: 40,
    reach: 2.3,
    neck: 0.86,
    greeting: 'Is it about the rent?',
    lines: [
      'I let caps. You stand on one, you keep still, it goes down. That is the rent. I do not make the rules.',
      'Small fish on top, for people in a hurry. Lower down it is quieter, and they are larger.',
      'Move about, and it comes up again. I call that a refund. I have never liked the word.',
      'Down by the light it is all taken by people who have been here longer than you. They bite, some of them.',
    ],
    after: {
      quest: 'rent-in-arrears',
      line: 'I have you down as a good tenant. It is a short list. You are on both sides of the page.',
    },
    says: [
      {
        when: { weather: ['rain'] },
        greet: 'Lovely. LOVELY.',
        line: 'Rain is included. I want that understood. Some landlords would put it on the bill.',
      },
      {
        when: { been: 'raftmarket' },
        line: 'I went to that market once. It moved. While I was standing on it. I have never been so insulted.',
      },
      {
        when: { friend: true },
        line: 'Two on one cap pay double and go down as fast as one. I have done the sum. I do not care for it.',
      },
      {
        when: { done: 'rent-in-arrears', days: 2 },
        line: 'Mrs Croke says that you may come again. In eleven years she has not said that of me.',
      },
    ],
  },
  {
    id: 'croke',
    name: 'Widow Croke',
    role: 'Landlady, ground floor',
    ...at(WIDOW_AT.x, WIDOW_AT.z),
    y: WIDOW_AT.y,
    turn: 45,
    reach: 3.1,
    pose: 'sits',
    neck: 0.8,
    greeting: 'Sit, dear. Or do not.',
    lines: [
      'I sat down to think about something, and here I am. It was a Tuesday. I nearly had it.',
      'It is warm down here, and light all night, and nobody ever says that they are only passing.',
      'You go up and down like a kettle lid, dear. What is it that you are all so late for?',
      'The big one looks in, evenings. We do not talk. It is the best talk there is.',
    ],
    after: {
      quest: 'rent-in-arrears',
      line: 'I read your letter again. It gets better if you stop halfway. Most things do.',
    },
    says: [
      {
        when: { time: ['night'] },
        greet: 'Mind the light. It is on.',
      },
      {
        when: { weather: ['storm'] },
        line: 'Is there weather? Up there? How nice for you all. Do shut it as you go.',
      },
      {
        when: { carrying: { fish: 'old-sit-still' } },
        line: 'Oh. You have him with you. Well. He will have seen it coming, dear. He sees everything coming.',
      },
    ],
  },
  {
    id: 'hopkin',
    name: 'Hopkin',
    role: 'Is going to be a frog',
    ...at(4.4, 15.0),
    y: LAWN,
    turn: 30,
    reach: 2.2,
    neck: 0.62,
    greeting: 'Did you see that one?',
    lines: [
      'I am a toad for NOW. When I can do four caps in one go I shall be a frog. That is how it works.',
      'I never get lower than one hand. You only have to not stop. I have not stopped since breakfast.',
      'There is a door in the fat trunk on the far side. You cannot see it from up here. I am not TELLING you.',
    ],
    says: [
      {
        when: { been: 'stem-door' },
        greet: 'You SAW it!',
        line: 'You sat still long enough to see the door? All that way down? I got as far as nearly.',
      },
      {
        when: { been: 'drizzle-end' },
        line: 'There are frogs at Drizzle End? Real ones? What do they do all day? ... Oh. Is that all?',
      },
      {
        when: { time: ['night'] },
        line: 'I am not tired. I am standing still on purpose. This does not count.',
      },
      {
        when: { weather: ['wind'] },
        line: 'With this wind behind me I did two and a HALF.',
      },
    ],
  },
  {
    id: 'hyacinth',
    name: 'Hyacinth Crumb',
    role: 'Lodger',
    ...at(11.2, 13.2),
    y: LAWN,
    turn: 20,
    reach: 2.2,
    greeting: 'Shh. I am not in.',
    lines: [
      'I took a room here for the peace and quiet. It turns out that they charge for it. In peace and quiet.',
      'I have a nervous foot. It taps. Every time I am nearly paid up, off it goes, and up comes the cap.',
      'If you fish, count to a minute before you throw. It is a different water down there. So I am told.',
    ],
    after: {
      quest: 'rent-in-arrears',
      line: 'You paid mine as well? In one go? I was going to do it on Thursday. I have been going to since May.',
    },
    says: [
      {
        when: { weather: ['rain'] },
        line: 'They all come out and stand in it with their mouths open. It would be rude to put up an umbrella.',
      },
      {
        when: { been: 'long-legs' },
        line: 'I had a room at Long Legs before this. It leaned. This one sinks. I do seem to pick them.',
      },
      {
        when: { time: ['dusk', 'night'] },
        line: 'It lights up at night. The room, I mean. And the bed. I have taken to wearing a hat over my face.',
      },
    ],
  },
];

const BROAD = middleOf('broad');

export const TOAD_QUESTS: readonly Quest[] = [
  {
    id: 'rent-in-arrears',
    name: 'Rent in Arrears',
    kind: 'errand',
    giver: 'aldous',
    ask: [
      'Somebody owes me a minute. It is the lodger, but they have a foot. You look as if you could hold still.',
      'The broad cap, on the left as you go round. Stand on it and do nothing. I shall know if you do something.',
    ],
    no: 'As you like. It goes on the bill.',
    steps: [
      {
        goal: 'Keep still on the broad cap',
        waiting:
          'Still, I said. What you were doing there was waiting. One can hear the difference.',
        task: { by: 'still', x: BROAD.x, z: BROAD.z, reach: 3.6, seconds: 45 },
      },
      {
        goal: 'Land 2 fish down by the light',
        waiting:
          'By the light. All the way down, and then cast. If you have to ask how deep, it is not.',
        task: { by: 'catch', count: 2, area: 'midway-isles', habitat: 'toad-light' },
      },
      {
        goal: 'Ask Widow Croke if the light is paid for',
        waiting:
          'She is on the ground floor, in the middle. She never answers a letter. I have written twice.',
        task: {
          by: 'talk',
          person: 'croke',
          lines: [
            'Paid for? Tell him that it was on when I came. I have been meaning to ask him the very same.',
            'Then whose is it? Well. There. Now I have something to sit and think about. Thank you, dear.',
          ],
        },
      },
      {
        goal: 'Tell Aldous whose light it is',
        task: {
          by: 'talk',
          person: 'aldous',
          lines: [
            'She thought that I paid it. I thought that she did. For eleven years. Then who... no. Leave it on.',
            'You are paid up, and so is the lodger. Take this. It came up overnight, in your name.',
          ],
        },
      },
    ],
    prize: { coins: 520, xp: 650, bait: { id: 'glow-grub', count: 12 } },
  },
];

export const TOAD_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'stem-door',
    island: 'toadstools',
    name: 'The door in the trunk',
    hint: 'It is only a door to somebody very low down.',
    label: 'Knock at the small door',
    ...at(STEM_DOOR.x, STEM_DOOR.z),
    y: CAP_REST - 1.3,
    reach: 1.7,
    low: {
      cap: 'broad',
      steps: 12,
      else: 'There is only the trunk. If there is a door, it is a long way down.',
    },
    lines: [
      'It opens by itself. Inside is one small chair, and a switch on the wall, with a card: LAST ONE OUT, PLEASE.',
      'Under that, in a great many hands, each fainter than the next: Not yet. Not yet. Not yet. Not yet.',
    ],
    prize: { coins: 450, xp: 400, bait: { id: 'silver-minnow', count: 10 } },
  },
];
