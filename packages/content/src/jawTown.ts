import { JAW } from './maps/emberjawCaldera.ts';
import { SAND } from './maps/rows.ts';
import { EMBERJAW_AT } from './sea.ts';
import type { Knower } from './townTypes.ts';
import type { Townsperson } from './types.ts';

/**
 * Who came to Emberjaw Caldera as it was filled (task 5.115.3), besides the
 * keeper of its inn: the postman, the one who knows it all, and a woman who
 * sells plugs for the ears. Whoever goes about their day there is in
 * `jawWalkers.ts`, and what these ask for in `farTownErrands.ts`.
 */

/** A spot by its place round the island's own middle, as the walkers have theirs, and not turned as its file is. */
export const onJaw = (x: number, z: number): { x: number; z: number } => ({
  x: Math.round((EMBERJAW_AT.x + x) * 100) / 100,
  z: Math.round((EMBERJAW_AT.z + z) * 100) / 100,
});

export const JAW_TOWNSFOLK: readonly Townsperson[] = [
  {
    id: 'fergus',
    name: 'Fergus Flint',
    role: 'Postman',
    area: 'lanternquay',
    // By the mailbox under his chin, with the bag as far from him as his arm is long.
    ...onJaw(33, 24.2),
    y: SAND,
    turn: 45,
    reach: 1.9,
    greeting: 'Mind. It is still hot.',
    lines: [
      'I carry the post here. The bag is tin. The last one was leather, and it is part of the bridge now.',
      'What is sent to you waits in this box, or in the box of any large town. A flag goes up when it has come.',
      'They read it with butter up there. I would like to hand somebody a letter, once, that is not toast.',
    ],
    says: [
      {
        when: { post: 'waits' },
        greet: 'One for you! Medium.',
        line: 'There is something for you in the box. It is only a little brown. I ran.',
      },
      {
        when: { sent: 'bait' },
        line: 'That last one of yours had bait in it. I would eat it soon. Fish with it. I mean fish with it.',
      },
      {
        when: { weather: ['rain', 'storm'] },
        line: 'Rain! I have stood in it with the bag open since breakfast. Two postcards have come out WHITE.',
      },
      {
        when: { been: 'frostspire-reach' },
        line: 'Up on the ice the dogs read the post, I hear. Here it is the lava. It never says what it thought.',
      },
      {
        when: { done: 'a-letter-that-is-not-toast', days: 1 },
        line: 'There is a chalk mark on the bag now. One. I look at it when I go over the bridge. Do not joggle me.',
      },
    ],
  },
  {
    id: 'ignatius',
    name: 'Ignatius Shale',
    role: 'Knows it all',
    area: 'lanternquay',
    // On the lip, between a back tooth and the way up to his cheek, with a hammer for small stones.
    ...onJaw(22.6, 12.4),
    y: JAW.jaw,
    turn: 45,
    reach: 2.2,
    greeting: 'It is a hill.',
    lines: [
      'A man of rocks, that is what I am. This is a hill. It has quartz along the edge and a draught in it.',
      'Ask me what is dangerous here, what is left to do, or what a fish would fetch. All of that is geology.',
      'People see a face in anything. I had a potato once that looked like my brother. It was a potato.',
    ],
    says: [
      {
        when: { time: ['night'] },
        greet: 'That is WIND.',
        line: 'One hears it best at night. In for four seconds, out for five. No animal could be so punctual.',
      },
      {
        when: { weather: ['storm', 'wind'] },
        line: 'A real wind, for once. You hear that it sounds quite different. That is because it is outside.',
      },
      {
        when: { been: 'frostspire-reach' },
        line: 'You have seen the northern hills? The one like a boot? I have read of it. A very worn sort of rock.',
      },
      {
        when: { done: 'a-hill-with-labels', days: 1 },
        line: 'I went and put my hand on the river again. It went faster. I said, "Good morning." Only manners.',
      },
      {
        when: { time: ['day'] },
        line: 'Go on. You are going to say it. They all say it.',
        replies: [
          {
            say: 'It is a giant.',
            answer: 'There it is. And what is he lying on? A HILL, I suppose?',
          },
          { say: 'It is a hill.', answer: 'Thank you. ... You need not whisper it.' },
          {
            say: 'It just moved.',
            answer: 'Everything moves. Slowly. That was rather quick, I grant you.',
          },
        ],
        off: 'QUARTZ!',
      },
    ],
  },
  {
    id: 'minna',
    name: 'Minna Clinker',
    role: 'Sells ear plugs',
    area: 'lanternquay',
    // At the head of the chain bridge, where the snoring comes out.
    ...onJaw(19.4, 16),
    y: JAW.jaw,
    turn: 45,
    reach: 2,
    greeting: 'WHAT? Oh. Hello.',
    lines: [
      'Plugs for the ears. Wax, wool, and a cork one for guests. I have them all in, myself. You will have to nod.',
      'I have one gentleman who buys a box every week. None of them helps him. It is keeping me awake.',
      'People ask me what the snoring is like. I would not know. I have only felt it, in the soup.',
    ],
    says: [
      {
        when: { time: ['night'] },
        line: 'The gentleman is standing up there now, with eight of them in. I can see him from my bed. I lie and look.',
      },
      {
        when: { done: 'the-second-blanket' },
        line: 'Dulcie came by. I think that she asked whether I was cold. Or old. I said yes, to be polite.',
      },
      {
        when: { weather: ['storm'] },
        greet: 'Did somebody knock?',
        line: 'Is that thunder? I do like a change of noise. Tell me what it was like, afterwards.',
      },
      {
        when: { time: ['day', 'dusk'] },
        line: 'May I try something? I am going to whisper. Say when you can hear me. ...',
        replies: [
          { say: 'When.', answer: 'Oh dear. I had not begun.' },
          { say: 'WHAT?', answer: 'Sold! No? You were so convincing.' },
          {
            say: 'I heard "cork".',
            answer: 'I said "Clinker". That is near enough. I shall put you down as a cork.',
          },
        ],
        off: 'I SAID, GOOD DAY!',
      },
    ],
  },
];

/** What he says when he is asked. Every word of it has to be true of the game as it is. */
export const JAW_KNOWER: Knower = {
  town: 'emberjaw-caldera',
  person: 'ignatius',
  dangers: [
    {
      line: 'Here? The lava. It is molten rock, so it is mine. It burns a line, unless the rod is heat-proof.',
    },
    {
      line: 'Three times a day the hill shakes. Subsidence. They hit the anvils and sing at it. It does stop, oddly.',
      until: { done: 'a-hill-with-labels' },
    },
    {
      line: 'West lies a mist that turns a boat about. Morwen Hale on Lanternquay knows how one gets through.',
      until: { been: 'mistmere-fen' },
    },
    {
      line: 'North it is so cold that you fall asleep where you stand. They sell a coat for it, at the foot.',
      until: { been: 'frostspire-reach' },
    },
  ],
  left: {
    some: 'What is left for you on this HILL? I have it written on small stones. One moment.',
    none: 'Nothing is left. You have been over every bit of it. And? Did you see a giant? Do not answer.',
  },
  price:
    '{fish}. {coins} at any stall. I tapped it, and it rang quite true. There is no quartz in it at all.',
  empty: 'You have no fish on you. Then I can tell you nothing. You are not a mineral.',
};
