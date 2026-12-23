import type { DreamRules } from './dreamTypes.ts';
import { FLOOR, HORN } from './insides/emberInsides.ts';
import { inRoom } from './insides/index.ts';

/**
 * What the giant of Emberjaw dreams, by the word that is whispered to him
 * (`dreamTypes.ts`). He has never seen snow, and has it from somebody who told
 * it badly; and his supper is a long time ago.
 */
export const DREAMS: DreamRules = {
  place: 'emberjaw-caldera',
  horn: { ...inRoom('his-ear', HORN.x + 0.6, HORN.z + 0.9), reach: 2 },
  room: 'his-dream',
  lasts: 300,
  deepest: { last: 90, wait: 0.55 },
  area: 'emberjaw-within',
  words: [
    {
      id: 'sea',
      label: 'Whisper: the sea',
      says: '"Mmm. Blue. Somebody has dropped a stitch in it."',
      habitat: 'dream-sea',
      look: {
        rules: 0x3a6eb0,
        breaks: 0xf4e4c8,
        light: { color: 0xe8f0ff, strength: 1.05 },
        soft: { above: 0x90b4e8, below: 0x3a6eb0, strength: 1.3 },
        dark: 0x0a1430,
        motes: [{ colors: [0xffffff, 0xb8d4f8, 0x5c8cd0], rise: 0.05, every: 1.4, shape: 'ring' }],
      },
      glow: { rim: 0xd0e8ff, deep: 0x2f62b8, light: 0xffffff },
      things: [
        ['knit-wave', -5.6, FLOOR, -4, 30, 0],
        ['knit-wave', 1.4, FLOOR, -6, 0, 1],
        ['knit-wave', 7.2, FLOOR, -2.6, 15, 0],
        ['knit-wave', 7, FLOOR, 4.2, 60, 1],
        ['wool-ball', -2.8, FLOOR, 5.6, 0],
        ['great-needles', -7.4, FLOOR, -0.6, 70],
        ['great-button', 2.6, FLOOR, 5.9, 0],
      ],
      lid: 0x5c9cf0,
      keepsake: { model: 'cradle-piece', variant: 0 },
    },
    {
      id: 'snow',
      label: 'Whisper: snow',
      says: '"Snow. I know about snow. It is warm, and it falls up."',
      habitat: 'dream-snow',
      look: {
        rules: 0xf0a67c,
        breaks: 0xffffff,
        light: { color: 0xfff0dc, strength: 1.15 },
        soft: { above: 0xffd0a8, below: 0xc87860, strength: 1.3 },
        dark: 0x2a1210,
        motes: [
          { colors: [0xffffff, 0xffffff, 0xffe8d0, 0xffc8a0], rise: 0.9, every: 5, shape: 'plus' },
        ],
      },
      glow: { rim: 0xfff4d8, deep: 0xff9a5c, light: 0xffffff },
      things: [
        ['warm-drift', -5.4, FLOOR, -4.4, 20, 0],
        ['warm-drift', 6.6, FLOOR, -3.4, -40, 1],
        ['warm-drift', 5.4, FLOOR, 5.2, 160, 0],
        ['sun-snowman', -1.8, FLOOR, -5.6, 20],
        ['up-icicles', 3, FLOOR, -5.4, 0],
        ['up-icicles', -7.6, FLOOR, 0.4, 60],
        ['snow-parasol', -2.6, FLOOR, 5.7, 0],
      ],
      lid: 0xffc890,
      keepsake: { model: 'cradle-piece', variant: 1 },
    },
    {
      id: 'supper',
      label: 'Whisper: supper',
      says: '"Is it time? Is there soup? Mind the peas. They roll."',
      habitat: 'dream-supper',
      look: {
        rules: 0x9a4a3c,
        breaks: 0x8fd05a,
        light: { color: 0xffecc8, strength: 1.15 },
        soft: { above: 0xf0b890, below: 0x8a4438, strength: 1.3 },
        dark: 0x1e0c08,
        motes: [
          {
            colors: [0xffffff, 0xfff0d8, 0xf0c8a0],
            rise: 0.5,
            every: 2.4,
            shape: 'dot',
            from: { x: 0.8, y: 1.1, z: 0.4, within: 3 },
          },
        ],
      },
      glow: { rim: 0xffe0a0, deep: 0xe0782c, light: 0xfff8e0 },
      things: [
        ['check-cloth', 0, FLOOR, 0, 0],
        ['soup-spoon', 6.4, FLOOR, -3, 40],
        ['great-pea', -5.8, FLOOR, -3.8, 0, 0],
        ['great-pea', -4.4, FLOOR, -4.9, 50, 1],
        ['great-pea', 6.6, FLOOR, 3.4, 90, 0],
        ['bread-hill', 1.2, FLOOR, -5.8, 10],
        ['salt-tower', -2.8, FLOOR, 5.6, 0],
      ],
      lid: 0xff8c50,
      keepsake: { model: 'cradle-piece', variant: 2 },
    },
    {
      id: 'night',
      label: 'Whisper: good night',
      says: '"Good night," he says, quite clearly. And then: "And you?"',
      habitat: 'dream-night',
      quest: 'in-one-ear',
      look: {
        rules: 0x2c3a78,
        breaks: 0xffb454,
        light: { color: 0xd0dcff, strength: 0.85 },
        soft: { above: 0x8c9ce0, below: 0x3c4a90, strength: 1.35 },
        dark: 0x060818,
        lampsLit: 0.6,
        motes: [{ colors: [0xffffff, 0xffe9a8, 0x8c9ce0], rise: 0.03, every: 1.6, shape: 'plus' }],
      },
      glow: { rim: 0xd8e4ff, deep: 0x26388c, light: 0xfff6d8 },
      things: [
        ['bedroll', -6.6, FLOOR, -3.4, 55, 0],
        ['bedroll', -4.2, FLOOR, -5.4, 30, 1],
        ['bedroll', -1.2, FLOOR, -6.4, 10, 2],
        ['bedroll', 2, FLOOR, -6.3, -8, 0],
        ['bedroll', 5, FLOOR, -5.2, -30, 1],
        ['bedroll', 7.4, FLOOR, -2.6, -55, 2],
        ['bedroll', 8, FLOOR, 0.8, -88, 0],
        ['bedroll', 6.6, FLOOR, 4.2, -125, 3],
        ['camp-lamp', 2.2, FLOOR, 5.6, 0],
      ],
      lid: 0xa0b0ff,
      keepsake: { model: 'cradle-piece', variant: 3 },
    },
  ],
};
