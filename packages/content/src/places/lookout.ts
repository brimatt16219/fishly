import type { KeyThing } from '../gearTypes.ts';
import type { Quest, Title, Townsperson } from '../types.ts';
import { LONG_LEGS_AT, LONG_LEGS_DECKS, LOOKOUT_PERCH } from './longLegs.ts';

const at = (x: number, z: number) => ({
  x: Math.round((LONG_LEGS_AT.x + x) * 100) / 100,
  z: Math.round((LONG_LEGS_AT.z + z) * 100) / 100,
});

/** What makes a player the keeper of the bird, among the things that open a way. */
export const PLUMMET: KeyThing = {
  id: 'plummet',
  name: 'Plummet',
  description: 'A diving bird, on duty elsewhere. It sits where you are.',
};

/** Philippa Stint, on the lookout deck of Long Legs, and the bird she is deputy to (`bird.ts`). */
export const LOOKOUT_FOLK: readonly Townsperson[] = [
  {
    id: 'philippa',
    name: 'Philippa Stint',
    role: 'Deputy lookout',
    area: 'lanternquay',
    // At the back of the deck, where she has the perch in sight and nothing before her.
    ...at(13.5, -11.9),
    y: LONG_LEGS_DECKS.upper,
    turn: 45,
    reach: 2.2,
    greeting: 'Do not salute me. Salute it.',
    lines: [
      'I am the deputy. The lookout is a plummet: a bird, and my superior. It was here before I was.',
      'They are made for going down, and somebody put this one up here. Nobody ever dared to mention it.',
      'Every evening I write down what we saw. It used to look at the page until I put in what I had left out.',
    ],
    after: {
      quest: 'long-service',
      line: 'I keep the perch dusted. If it asks, everything has been exactly as usual.',
    },
    says: [
      {
        when: { weather: ['storm'] },
        line: 'In a storm it puts its head under its wing, and then there is no storm. I have asked to be taught.',
      },
      {
        when: { time: ['night'] },
        greet: 'One of us has an eye open.',
        line: 'By night we take an eye each. In nineteen years we have not missed a thing. That is, I have not.',
      },
      {
        when: { done: 'long-service', days: 2 },
        line: 'I still salute the perch in the morning. Today somebody saluted back. It was Midge.',
      },
      {
        when: { done: 'long-service', days: 9 },
        greet: 'I am acting lookout.',
        line: 'I wrote and asked to be made lookout. I left it on the perch for a day, to be fair. No objection was raised.',
      },
      {
        when: { carrying: { area: 'off-the-top' } },
        line: 'That one never took a hook. I know the look. Something picked it up by the back of the neck.',
      },
    ],
  },
];

export const LOOKOUT_QUESTS: readonly Quest[] = [
  {
    id: 'long-service',
    name: 'Long Service',
    kind: 'errand',
    giver: 'philippa',
    needs: { level: 26, visited: 'long-legs' },
    soon: 'It would like a word with somebody. Not with you yet. It has seen you fish.',
    ask: [
      'Nineteen years on that perch, and not one day off. Since the spring it has sighed. I have the times.',
      'I believe that it wishes to go fishing. But I am its deputy. I cannot give leave to my own superior.',
      'You could ask it. Bow first. It does not care for people who begin in the middle.',
    ],
    replies: [
      { say: 'It is a bird.', answer: 'It is a SENIOR bird.' },
      {
        say: 'Did you offer it a fish?',
        answer: 'In writing. It ate the letter. So we do not know what it thought about the fish.',
      },
    ],
    no: 'Then I shall put down that somebody came and thought it over. It likes that sort of thing.',
    off: 'Never turn your back on it!',
    steps: [
      {
        goal: 'Bow to the lookout of Long Legs',
        waiting:
          'By the perch, and from the hips. Do not look at its feet. It knows that they are large.',
        task: {
          by: 'emote',
          emote: 'bow',
          ...at(LOOKOUT_PERCH.x, LOOKOUT_PERCH.z),
          reach: 4.5,
          reads: [
            'It looks at you for some time. Then it looks at your boots. Then, in no hurry, it gets down.',
            'It is heavier than it looks, and it has decided on your left shoulder.',
          ],
        },
      },
      {
        goal: 'Stand still with it at the end of the dock',
        waiting:
          'The very end of the dock, down by the water. It has only ever seen the sea from the top.',
        task: {
          by: 'still',
          ...at(0, 28.4),
          reach: 2.4,
          seconds: 8,
          reads: [
            'It looks at the water from very near. Somebody must have told it about this, and left out the smell.',
            'It leans out, until there is hardly any bird left on your shoulder. It is waiting to be asked.',
          ],
        },
      },
      {
        goal: 'Have it bring up fish',
        waiting:
          'Send it out over a fish, and let it drop. When the water shines, call. Later, and it has had its lunch.',
        task: { by: 'dive', count: 2 },
      },
      {
        goal: 'Tell Philippa Stint how it went',
        task: {
          by: 'talk',
          person: 'philippa',
          lines: [
            'It has scales on its chin, and it looks at me as if I were the one who had been away.',
            'So I have signed it: "On duty, elsewhere." With you, that is. It will tell you when it has had enough.',
            'It has a name. It filled in the form itself, and nobody can read it. Pick one, and see if it objects.',
          ],
          replies: [
            { say: 'What does it eat?', answer: 'Whatever you are too late to call it back from.' },
            {
              say: 'Will you be all right up here?',
              answer: 'I am the deputy. I have never been so much the deputy as I am now.',
            },
          ],
        },
      },
    ],
    prize: { coins: 450, xp: 900, gear: 'plummet' },
  },
];

export const LOOKOUT_TITLES: readonly Title[] = [
  { id: 'elsewhere', name: 'On Duty, Elsewhere', earn: { by: 'quest', quest: 'long-service' } },
];
