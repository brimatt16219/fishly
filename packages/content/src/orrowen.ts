import type { IceBoss } from './bossTypes.ts';
import { placeNamed } from './districts.ts';
import { FROST } from './frost.ts';
import { RIBS_AT } from './places/frostspireReach/ribs.ts';
import { SEA } from './sea.ts';
import type { Corner } from './types.ts';

/**
 * Orrowen, the Hart Under the Ice, the great boss of Frostspire Reach (task
 * 5.20). The fight is about the floor: one has to open it to get a line down,
 * then its antlers grow it shut, and at last hardly any of it is left. The
 * rules are in `packages/shared/src/boss/iceGround.ts`, how it fights in
 * `secret/bosses.ts`. Its name is a placeholder; its numbers are tried with
 * stand-in players by `pnpm boss`.
 */

const reach = placeNamed(SEA, 'frostspire-reach') ?? { x: 0, z: 0 };
/** A spot by the lake as the first camera sees it, +z towards it, in the sea. */
const byLake = (x: number, z: number): Corner => {
  const [ax, az] = RIBS_AT(x, z);
  return [ax + reach.x, az + reach.z];
};

const round = (value: number): number => Math.round(value * 100) / 100;
const spot = (turn: number, out: number): Corner => [
  round(Math.sin(turn * Math.PI * 2) * out),
  round(Math.cos(turn * Math.PI * 2) * out),
];
/** One plate in the middle, six round it and eleven round those, none quite where one would put it. */
const PLATES: readonly Corner[] = [
  [0, 0],
  ...[7.9, 8.4, 7.7, 8.3, 7.8, 8.5].map((out, i) => spot((i + ((i % 3) - 1) * 0.08) / 6, out)),
  ...[13.1, 12.7, 13.4, 12.8, 13.2, 12.6, 13.3, 12.9, 13.1, 12.7, 13.3].map((out, i) =>
    spot((i + 0.3 + ((i * 3) % 4) * 0.07) / 11, out),
  ),
];

export const ORROWEN: IceBoss = {
  id: 'orrowen',
  ground: 'ice',
  name: 'Orrowen',
  title: 'Orrowen, the Hart Under the Ice',
  area: 'frostspire-reach',
  book: {
    unmet:
      'There are trees under the lake, and they have moved since yesterday. Whatever throws light on the ice wakes them.',
    met: [
      'It has the head of a stag and goes on as a fish does, for longer than the lake is wide.',
      'The one who climbed asked it to keep a light on until he came back down. It saw lamps on the ice, and came up to ask whether he was awake.',
    ],
  },
  news: {
    called: 'A light is rising under the Rime Lake. Orrowen is coming up at Frostspire Reach!',
    way: 'As long as it is awake nobody needs a coat on the Shin Road or by the lake.',
    sank: 'The light under the Rime Lake has gone down again, and the ice has closed over it. It stays warm by the lake for two minutes.',
    beaten:
      'Orrowen has bowed its head on the Rime Lake, and taken its light home. It stays warm by the lake for two minutes.',
  },
  shard: { id: 'hart-tine', names: 'Hart Tines' },
  rod: { id: 'orrowen-rod', shards: 12 },
  fish: 'lake-fawn',
  phases: [
    {
      id: 'glass',
      name: 'Under the Glass',
      says: 'Go where its light lies still. Saw a hole there, and throw.',
    },
    {
      id: 'wood',
      name: 'The Winter Wood',
      says: 'No hole stays open by a tree. Stand so that it runs its own wood down.',
    },
    {
      id: 'thaw',
      name: 'The Thaw',
      says: 'The floor is going. Keep to what is white.',
    },
  ],
  arena: {
    x: FROST.lake.x,
    z: FROST.lake.z,
    y: FROST.lake.y,
    radius: 15,
    plates: PLATES,
    wakes: [byLake(-11.6, 24.6), byLake(12, 23.6), byLake(5.4, -22.4), byLake(-9, 23.8)],
    told: 60,
  },
  flames: 3,
  seconds: {
    called: 240,
    ready: 12,
    entrance: 11,
    stays: 600,
    alone: 45,
    down: 5,
    shatter: 7,
    end: 18,
    warm: 120,
  },
  marks: {
    circle: { size: 1.9, warning: 1.8 },
    burst: { size: 3.4, warning: 2.3 },
    lane: { size: 2.8, warning: 1.6 },
    lunge: { size: 5, warning: 2.2 },
    plate: { size: 4.4, warning: 3.1 },
  },
  hole: {
    ahead: 1.3,
    seconds: 1.1,
    apart: 2.2,
    radius: 0.62,
    reach: 3.6,
    holds: 7.5,
    most: 5,
    none: 'No hole near its light. Go to it, and saw one.',
  },
  trees: { most: 4, each: 3, trunk: 0.6, chills: 2.4 },
  eyes: 1.5,
  thaw: { under: 15, most: 0.42 },
  line: {
    stepsPerSecond: 60,
    bar: {
      width: 0.27,
      perControl: 0.003,
      widest: 0.5,
      push: 3,
      drift: 3,
      topSpeed: 1.2,
      bounce: 0.25,
    },
    grip: { start: 0.6, fillSeconds: 7, drainSeconds: 4.5, graceSeconds: 1.2 },
    whirl: { least: 0.6, shrinkSeconds: 1.1, growSeconds: 1.6 },
    beam: { cost: 0.34 },
    hands: { heldSeconds: 0.5, restSeconds: 0.8 },
    rime: { slow: 0.34 },
    tine: { leanSeconds: 0.6 },
    beat: { cost: 0.26 },
    recastSeconds: 2.5,
  },
  // Not a gift but what is done with light on the Reach wakes it (`BossSecret.stir`).
  stir: { lost: 1 / 3, gifts: 0, giftRestSeconds: 0 },
  prizes: {
    won: { coins: 900, xp: 6_000, shards: 2, coated: 0 },
    lost: { coins: 200, xp: 1_200, shards: 0, coated: 0 },
    unhurt: 1,
    trophy: 'title',
  },
};
