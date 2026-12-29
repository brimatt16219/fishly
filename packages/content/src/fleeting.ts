import type { FleetingRules } from './fleetingTypes.ts';
import { LAWN } from './maps/rows.ts';
import { MOTHWICK_AT } from './places/mothwickWood.ts';
import { WOOD_AT, WOOD_ROOT, WOOD_TALLY } from './places/overnightWood.ts';
import { LEVEL as SIMMER } from './places/simmerdown/at.ts';
import { ORCHARD_AT } from './places/windfallOrchard.ts';
import { DOUBTFUL_SPOTS } from './planned.ts';

/**
 * What is not always there (tasks 5.14 and 5.55): the wood that everybody grows, the bowls
 * that rain fills, Doubtful Isle and the foot of the rainbow. How each comes and goes is
 * worked out in `packages/shared/src/fleeting.ts`, by the room and by every page alike.
 */
const bait = (id: string, count: number) => ({ id, count });

export const FLEETING: FleetingRules = {
  wood: {
    place: 'overnight-wood',
    ...WOOD_AT,
    area: 'midway-isles',
    ages: [
      {
        id: 'seed',
        name: 'Seed',
        habitat: 'pond-seed',
        begins: 'Something small lands on every mound. The wood has let go of itself, and begins.',
      },
      {
        id: 'spring',
        name: 'Spring',
        habitat: 'pond-spring',
        begins: 'All seven mounds have come up at once, and every one of them is in flower.',
      },
      {
        id: 'summer',
        name: 'Summer',
        habitat: 'pond-summer',
        wicked: 'wicked-summer',
        begins: 'The leaves have closed overhead. It is a wood now, and knows it.',
      },
      {
        id: 'orchard',
        name: 'Windfall',
        habitat: 'pond-orchard',
        wicked: 'wicked-orchard',
        begins: 'A thud, and then another. There is fruit on every branch, and soon under it.',
      },
      {
        id: 'winter',
        name: 'Winter',
        habitat: 'pond-winter',
        wicked: 'wicked-winter',
        begins: 'The last leaf comes down, and snow after it. Nothing moves but the fish.',
      },
    ],
    wicked: {
      from: 21,
      until: 5,
      bites: { after: 0.5, every: 1.1, piece: 0.17, most: 3, heals: 1.6 },
      thief: { reach: 2.2, flees: 2, every: 40 },
      words: {
        comes:
          'Every leaf is gone at once. The trunks are violet, and something has begun to giggle. The fish bite back now.',
        there:
          'This is another wood by night. The fish bite back until five in the morning, and there is half as much again to learn from them.',
        goes: 'Five in the morning. The leaves are all back, and look as if nothing had been.',
        pinched: 'Somebody small has your hat, and is behind a tree with it already.',
        fled: 'He is off to another tree. He is getting out of breath.',
        caught:
          'He holds it out to you as if he had only been minding it. Inside it says H. TALLY.',
        mine: 'He holds your hat out to you as if he had only been minding it.',
        dropped: 'Your hat comes flying after you, and lands where it belongs.',
      },
    },
    worth: { common: 1, uncommon: 2, rare: 4, epic: 8, legendary: 20 },
    takes: ['common', 'uncommon', 'rare'],
    needs: { least: 30, most: 3000, hours: 9 },
    lasts: { least: 1, most: 30 },
    root: { x: WOOD_AT.x + WOOD_ROOT.x, z: WOOD_AT.z + WOOD_ROOT.z, reach: 2.6 },
    tally: { x: WOOD_AT.x + WOOD_TALLY.x, z: WOOD_AT.z + WOOD_TALLY.z, reach: 2 },
    xp: 9,
    thanks: [
      {
        at: 10,
        coins: 400,
        xp: 400,
        bait: bait('glow-grub', 8),
        says: 'Ten of what grows here is yours. A twig has put itself into your buttonhole.',
      },
      {
        at: 40,
        coins: 1200,
        xp: 1200,
        bait: bait('silver-minnow', 10),
        says: 'Forty. One of the mounds leans your way when you come up the path.',
      },
      {
        at: 120,
        coins: 3000,
        xp: 3000,
        bait: bait('silver-minnow', 25),
        says: 'A hundred and twenty. Somewhere in there is a tree that is mostly you.',
      },
    ],
    words: {
      given: 'They go down among the roots, and something overhead creaks and is taller.',
      none: 'The root takes back what came out of its own pond. You have none of that with you.',
      tended: 'The wood has it back.',
    },
  },
  bowls: {
    area: 'near-isles',
    habitat: 'rain-bowl',
    bowls: [
      { id: 'knoll-bowl', place: 'simmerdown/knoll', x: 183.8, z: -277.6, base: SIMMER.knoll },
      {
        id: 'orchard-bowl',
        place: 'owlight/orchard',
        x: ORCHARD_AT.x - 5,
        z: ORCHARD_AT.z + 7,
        base: LAWN,
      },
      {
        id: 'wood-bowl',
        place: 'owlight/moths',
        x: MOTHWICK_AT.x - 14,
        z: MOTHWICK_AT.z - 1,
        base: LAWN,
      },
    ],
    rim: 1.95,
    inner: 1.6,
    tall: 0.62,
    reach: 2.9,
    weathers: ['rain', 'storm'],
    fills: 0.5,
    drains: 3,
    kept: 8,
    least: 0.35,
    words: {
      fills: 'The old bowl is filling. There is already something in it, going round.',
      plugged: 'The stopper goes in with a sigh. Now it stays full for whoever comes by.',
      dries: 'The bowl gives a long gurgle, and is a stone again.',
      dry: 'An old stone bowl, dry, and a stopper on a chain. Rain fills it, and brings the fish.',
      near: 'Too near. Take two steps back from the bowl, and throw from there.',
    },
  },
  doubtful: {
    room: 'doubtful-isle',
    area: 'midway-isles',
    habitat: 'doubtful-water',
    spots: DOUBTFUL_SPOTS,
    hours: { from: 18, to: 6 },
    weathers: ['fog'],
    warns: 1,
    enters: 10,
    arrives: { x: 0, z: 19, facing: 180 },
    leaves: 22,
    outside: 22,
    plate: { x: 3.4, z: -2.6, reach: 2.2 },
    takes: ['common', 'uncommon', 'rare'],
    answers: [
      {
        note: '"How kind. I was only out for a moment. Do sit, the tea is fresh. It is always fresh."',
        coins: 500,
        xp: 600,
        bait: bait('glow-grub', 8),
      },
      {
        note: '"You came again! I heard your boat, and ran for my good hat. By then it was morning."',
        coins: 600,
        xp: 700,
        bait: bait('glow-grub', 10),
      },
      {
        note: '"They say this isle is on no chart. I wrote to them. They wrote back to somebody else."',
        coins: 700,
        xp: 800,
        bait: bait('silver-minnow', 8),
      },
      {
        note: '"I have set out a second cup. If I am ever in when you are, it is yours."',
        coins: 900,
        xp: 1000,
        bait: bait('silver-minnow', 10),
      },
      {
        note: '"Nobody used to come. So I took the name. If they ask, say that Nobody is at home."',
        coins: 1500,
        xp: 1600,
        bait: bait('silver-minnow', 15),
      },
      {
        note: '"The usual. You know where the cups are."',
        coins: 400,
        xp: 400,
        bait: bait('glow-grub', 6),
      },
    ],
    words: {
      far: 'There is something in the fog, with a window lit. It was not there yesterday. Sail in.',
      in: 'The fog shuts behind you. A small isle, a jetty, a house. The kettle is still singing.',
      out: 'You are out on the open sea. When you look round, there is nothing to look round at.',
      warns: 'It is growing light. The house has begun to look like fog with a roof on.',
      gone: 'Morning. The isle thinks better of it, and sets you down where it found you.',
      laid: 'You lay your fish on the empty plate. Whoever lives here will find it.',
      none: 'A clean plate, laid for a guest. It would be polite to put a fish on it.',
      waits: 'Your fish is on the plate, and nobody has come yet. Look in on another night.',
    },
  },
  bright: {
    room: 'brightfoot',
    area: 'midway-isles',
    weather: 'rainbow',
    foot: { x: 37, z: -34 },
    turns: 2,
    lights: [
      {
        habitat: 'warm-light',
        name: 'warm',
        colours: [0xe43c44, 0xf48c3c, 0xf8d850],
        says: 'The pool turns over: red, orange, yellow.',
      },
      {
        habitat: 'green-light',
        name: 'green',
        colours: [0x90c848, 0x48c884, 0x38b0a0],
        says: 'The pool turns over: all of it is green.',
      },
      {
        habitat: 'cold-light',
        name: 'cold',
        colours: [0x4c8ce0, 0x4c54b8, 0x8c48c0],
        says: 'The pool turns over: blue, indigo, violet.',
      },
    ],
    words: {
      shows: 'A rainbow, and it has put its foot down behind the houses of Lanternquay.',
      fades: 'The colours thin out under you, and set you down on the grass where they stood.',
    },
  },
};
