import type { DaftRules } from './askTypes.ts';
import { LAWN } from './maps/rows.ts';
import type { Quest, Title, Townsperson } from './types.ts';

const QUEST = 'nobody-at-the-door';

/**
 * Nuisance, a creature with daft tasks (task 5.105), and the doorman whom it plagues. It turns up
 * by the clock on the wall, in one place at a time and the same for every sea, wants a few daft
 * things of whoever comes, and falls about. All Proposed.
 */
export const NUISANCE: DaftRules = {
  name: 'Nuisance',
  model: 'nuisance',
  // Five minutes there, and three on its way.
  every: 480,
  stays: 300,
  spots: [
    { place: 'Lanternquay', x: 30.9, z: 5.2, turn: 0 },
    { place: 'Coral Steps', x: 156, z: 380, turn: 0 },
    { place: 'Mistmere Fen', x: -304.7, z: -199.8, turn: 0 },
    { place: 'Lanternquay', x: -27.9, z: 0.9, turn: 90 },
    { place: 'Emberjaw Caldera', x: 520, z: -432.6, turn: 0 },
    { place: 'Gullwing Bar', x: -265.8, z: 398.5, turn: 0 },
    { place: 'Lanternquay', x: 0, z: -36.9, turn: 0 },
    { place: 'Coral Steps', x: 127.2, z: 352.5, turn: 0 },
  ],
  reach: 4,
  leash: 16,
  within: 30,
  tasks: [
    {
      id: 'bow',
      goal: 'Bow to Nuisance',
      by: 'emote',
      emote: 'bow',
      line: 'Bow to me. Like to a queen. I am not one. BOW.',
    },
    {
      id: 'dance',
      goal: 'Dance for Nuisance',
      by: 'emote',
      emote: 'dance',
      line: 'There is music on. You cannot hear it. Dance.',
    },
    {
      id: 'laugh',
      goal: 'Laugh for Nuisance',
      by: 'emote',
      emote: 'laugh',
      line: 'I have told you a joke, just now, in secret. Laugh.',
    },
    {
      id: 'point',
      goal: 'Point for Nuisance',
      by: 'emote',
      emote: 'point',
      line: 'Point at something. ANYTHING. I shall not say why.',
    },
    {
      id: 'clap',
      goal: 'Clap for Nuisance',
      by: 'emote',
      emote: 'clap',
      line: 'I have done something clever. Clap.',
    },
    {
      id: 'shrug',
      goal: 'Shrug at Nuisance',
      by: 'emote',
      emote: 'shrug',
      line: 'What is behind the moon? ... You do not know. SHOW that.',
    },
    {
      id: 'wave',
      goal: 'Wave to Nuisance',
      by: 'emote',
      emote: 'wave',
      line: 'I am going away. No, I am not. Wave all the same.',
    },
    {
      id: 'still',
      goal: 'Stand still by Nuisance',
      by: 'still',
      seconds: 6,
      line: 'You are a post. Posts do not move. Be a GOOD post.',
    },
    {
      id: 'back',
      goal: 'Turn your back on Nuisance and stand still',
      by: 'back',
      seconds: 5,
      line: 'Turn your back to me, and wait. Nothing will happen. Probably.',
    },
    {
      id: 'once',
      goal: 'Walk round Nuisance once',
      by: 'round',
      turns: 1,
      line: 'Go round me, once. I want to see all your sides.',
    },
    {
      id: 'twice',
      goal: 'Walk round Nuisance twice',
      by: 'round',
      turns: 2,
      line: 'Round me, twice! You are the hand of a clock. I am the clock.',
    },
    {
      id: 'off',
      goal: 'Run away from Nuisance, and come back',
      by: 'off',
      metres: 9,
      line: 'Run away from me, a good way. Then come back, and be sorry.',
    },
  ],
  asks: {
    small: { label: 'Something small', tasks: 2, share: 0.006 },
    daft: { label: 'Something daft', tasks: 5, share: 0.02 },
  },
  daily: 4,
  words: {
    greets: [
      'Something knocks on your boot. Something round and shaggy looks up at you, delighted.',
      'A heap of fur coughs. It has a door knocker for a nose, and it has been waiting for you.',
    ],
    done: [
      'It falls about. It falls about on its back.',
      'It hoots, and beats the ground with both feet.',
      'It did not think that you would. It is beside itself.',
      'It has to sit down.',
    ],
    bored: [
      'It yawns with all of its fur. You took too long. It has lost interest in you, for now.',
    ],
    gone: [
      'It wipes its eyes with an ear, and presses something into your hand. It has a tooth mark.',
    ],
    had: ['It looks at you, and giggles. It has had its fun with you. Next time.'],
    full: ['It has laughed enough about you for one day. It says so by lying down.'],
    news: [
      'Something shaggy is about on {place}, knocking on things that are not doors.',
      'Whoever is on {place} and is asked to bow: it is only Nuisance.',
    ],
  },
};

/** A doorman without a door. */
export const DOORMAN: readonly Townsperson[] = [
  {
    id: 'barnaby-latch',
    name: 'Barnaby Latch',
    role: 'Doorman',
    area: 'lanternquay',
    x: -7.5,
    z: -8.6,
    y: LAWN,
    turn: 30,
    reach: 2.4,
    greeting: 'After you.',
    lines: [
      'Doorman. The door is to follow. They wrote that it was on its way, and I like to be there before it.',
      'It will stand here, I should think. You are in it. No, do not get up. You may stand in it until it comes.',
      'I have opened it eleven thousand times in my head. It has never once creaked.',
      'People go round me. I hold it for them all the same. One cannot be a doorman only when it suits.',
    ],
    after: {
      quest: QUEST,
      line: 'It knocked again last night. Three times. I knocked back, on my hat. We are getting on.',
    },
    says: [
      {
        when: { weather: ['rain', 'storm'] },
        greet: 'Come in, come in!',
        line: 'You are dripping on the mat. There is no mat. You are dripping where the mat will be.',
      },
      {
        when: { weather: ['wind'] },
        line: 'There is a draught. That will be the door. I mean, that it is not here.',
      },
      {
        when: { time: ['night'] },
        greet: 'We are closed.',
        line: 'I have locked up. You can go through, of course. But you will know that you have done it.',
      },
    ],
  },
];

export const DOORMAN_QUESTS: readonly Quest[] = [
  {
    id: QUEST,
    name: 'Nobody at the Door',
    kind: 'errand',
    giver: 'barnaby-latch',
    needs: { level: 5 },
    ask: [
      'Somebody knocks. All day. I open, and nobody is there. And I have no DOOR. What is it knocking on?',
      'It is about this high, they say. It turns up here and there, and wants people to do things. Would you see to it?',
    ],
    replies: [
      {
        say: 'What sort of things?',
        answer:
          'The baker had to be a post. For six seconds. He says that it was the best part of his week.',
      },
      {
        say: 'Where do I find it?',
        answer:
          'It never stays. The notice board has it, when it is about. Under "Lost", though it is not.',
      },
    ],
    no: 'Quite. Then I shall go on opening. It keeps the arm warm.',
    off: 'Mind the step!',
    steps: [
      {
        goal: 'Do what Nuisance wants, to the end',
        waiting:
          'Not yet? It is on one island or another. The notice board on the quay says which.',
        task: { by: 'act', act: 'daft', count: 1 },
      },
      {
        goal: 'Tell Barnaby Latch what it wanted',
        task: {
          by: 'talk',
          person: 'barnaby-latch',
          lines: [
            'It wanted somebody to PLAY with? That is all? I took it for a complaint.',
            'Then it was never knocking to be let in. It was knocking to see who would come out. ... I always came.',
            'Would you go once more, and give it my regards? Low down. It will know what that means.',
          ],
        },
      },
      {
        goal: 'Do what Nuisance wants, once more',
        waiting: 'It has gone on to somewhere else. It does that. The notice board will know.',
        task: { by: 'act', act: 'daft', count: 1 },
      },
      {
        goal: 'Go back to Barnaby Latch',
        task: {
          by: 'talk',
          person: 'barnaby-latch',
          lines: [
            'It sent me something. It is a hinge. It has been chewed, but it is a perfectly good hinge.',
            'That is the first piece of my door that has come. I shall keep it by me until the rest is here.',
          ],
        },
      },
    ],
    prize: { coins: 260, xp: 300, bait: { id: 'bread-crust', count: 20 } },
  },
];

export const DOORMAN_TITLES: readonly Title[] = [
  { id: 'easily-led', name: 'Easily Led', earn: { by: 'quest', quest: QUEST } },
];
