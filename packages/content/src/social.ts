import { LONG_BENCH, LONG_BENCH_SEAT } from './halfMade.ts';
import { inRoom } from './insides/index.ts';
import { BILL } from './insides/lashInsides.ts';
import { at } from './maps/quayPlaces.ts';
import { FLATS } from './places/skyglassFlats.ts';
import type {
  Emote,
  FishPose,
  FriendRules,
  SeatRules,
  SocialRules,
  TradeRules,
} from './socialTypes.ts';

/** The emote tray, in its order: three rows of three on a phone. */
const EMOTES: readonly Emote[] = [
  { id: 'wave', name: 'Wave', seconds: 2.4 },
  { id: 'cheer', name: 'Cheer', seconds: 2.2, handsFree: true },
  { id: 'clap', name: 'Clap', seconds: 2.4, handsFree: true },
  { id: 'bow', name: 'Bow', seconds: 1.8 },
  { id: 'point', name: 'Point', seconds: 2 },
  { id: 'laugh', name: 'Laugh', seconds: 2.4 },
  { id: 'shrug', name: 'Shrug', seconds: 1.6, handsFree: true },
  { id: 'dance', name: 'Dance', seconds: 20, handsFree: true },
  { id: 'sit', name: 'Sit', seconds: 0 },
  // At the great shell of Coral Steps, which cannot help but answer (`hunts.ts`).
  { id: 'yawn', name: 'Yawn', seconds: 2.8, handsFree: true, apart: true },
  // The tools of the three crews of Lashings (`places/crews`). They do nothing, and everybody sees it.
  {
    id: 'bail',
    name: 'Bail',
    seconds: 3.2,
    handsFree: true,
    earn: { by: 'crew', crew: 'bailers', rank: 4 },
    holds: 'bucket',
  },
  {
    id: 'map',
    name: 'Read map',
    seconds: 4,
    handsFree: true,
    earn: { by: 'crew', crew: 'searchers', rank: 4 },
    holds: 'map',
  },
  {
    id: 'toast',
    name: 'Toast',
    seconds: 2.8,
    handsFree: true,
    earn: { by: 'crew', crew: 'overdue', rank: 4 },
    holds: 'mug',
  },
  // And that of the Wall Watch of Lee Harbour: a bell without a clapper.
  {
    id: 'ring',
    name: 'Ring',
    seconds: 3.4,
    handsFree: true,
    earn: { by: 'crew', crew: 'wall-watch', rank: 4 },
    holds: 'dumb-bell',
  },
  // And that of the Second Row: a fork that is struck, held up, and listened to.
  {
    id: 'hum',
    name: 'Hum',
    seconds: 3.6,
    handsFree: true,
    earn: { by: 'crew', crew: 'second-row', rank: 4 },
    holds: 'tuning-fork',
  },
  // And that of the Soft Soles: an ear trumpet, its bell to the ground, and nobody breathes.
  {
    id: 'listen',
    name: 'Listen',
    seconds: 4.4,
    handsFree: true,
    earn: { by: 'crew', crew: 'soft-soles', rank: 4 },
    holds: 'ear-trumpet',
  },
  // The Kettle Round pours a cup for whoever is there, the Night Gardeners water them,
  // and the Quiet Survey marks the spot, looks at it, and thinks again.
  {
    id: 'brew',
    name: 'Pour a cup',
    seconds: 3.4,
    handsFree: true,
    earn: { by: 'crew', crew: 'kettle-round', rank: 4 },
    holds: 'hot-kettle',
  },
  {
    id: 'sprinkle',
    name: 'Water',
    seconds: 3.8,
    handsFree: true,
    earn: { by: 'crew', crew: 'night-gardeners', rank: 4 },
    holds: 'watering-can',
  },
  {
    id: 'mark',
    name: 'Plant flag',
    seconds: 4.2,
    handsFree: true,
    earn: { by: 'crew', crew: 'quiet-survey', rank: 4 },
    holds: 'survey-flag',
  },
  // The greeting of the Unlanded: two hands held apart. Their card gives it (`unlanded.ts`).
  {
    id: 'thisbig',
    name: 'This big',
    seconds: 3,
    handsFree: true,
    earn: { by: 'unlanded', did: 'card', count: 1 },
  },
  // One from each of the big places, for half of its page, and one from each of three hunts (task 5.59).
  {
    id: 'peer',
    name: 'Peer',
    seconds: 3,
    handsFree: true,
    earn: { by: 'page', area: 'mistmere-fen', share: 0.5 },
  },
  {
    id: 'fan',
    name: 'Fan',
    seconds: 3,
    handsFree: true,
    earn: { by: 'page', area: 'emberjaw-caldera', share: 0.5 },
  },
  {
    id: 'shiver',
    name: 'Shiver',
    seconds: 2.6,
    handsFree: true,
    earn: { by: 'page', area: 'frostspire-reach', share: 0.5 },
  },
  {
    id: 'duck',
    name: 'Duck',
    seconds: 2.4,
    handsFree: true,
    earn: { by: 'page', area: 'stormcrown-isles', share: 0.5 },
  },
  {
    id: 'conduct',
    name: 'Conduct',
    seconds: 4,
    handsFree: true,
    earn: { by: 'page', area: 'sunken-choir', share: 0.5 },
  },
  {
    id: 'haul',
    name: 'Haul',
    seconds: 3.6,
    handsFree: true,
    earn: { by: 'page', area: 'godsdeep', share: 0.5 },
  },
  {
    id: 'breathe',
    name: 'Breathe',
    seconds: 5,
    handsFree: true,
    earn: { by: 'page', area: 'old-daylight', share: 0.5 },
  },
  {
    id: 'climb',
    name: 'Climb',
    seconds: 3,
    handsFree: true,
    earn: { by: 'hunt', hunt: 'stairgoer', landings: 1 },
  },
  {
    id: 'lumber',
    name: 'Lumber',
    seconds: 3.2,
    handsFree: true,
    earn: { by: 'hunt', hunt: 'house-that-left', landings: 1 },
  },
  {
    id: 'flap',
    name: 'Flap',
    seconds: 2.8,
    handsFree: true,
    earn: { by: 'hunt', hunt: 'ash-flight', landings: 1 },
  },
  // Three more ways to be still, until one moves.
  { id: 'cross', name: 'Cross legs', seconds: 0, handsFree: true, rests: true },
  { id: 'lieback', name: 'Lie back', seconds: 0, handsFree: true, rests: true },
  { id: 'doze', name: 'Doze', seconds: 0, handsFree: true, rests: true },
];

/** How a fish is held up: over the head as ever, and three ways more. */
const FISH_POSES: readonly FishPose[] = [
  { id: 'up', name: 'Hold up' },
  { id: 'reach', name: 'Reach' },
  { id: 'cradle', name: 'Cradle' },
  { id: 'heave', name: 'Heave', least: 25_000 },
];

/** Benches seat two. The dock edges were checked against the walk map: water below, boards behind, nothing in the way. */
const SEATS: SeatRules = {
  reach: 1.4,
  models: {
    bench: [
      { x: -0.36, y: 0.5, z: 0 },
      { x: 0.36, y: 0.5, z: 0 },
    ],
    'hall-bench': [
      { x: -0.45, y: 0.6, z: 0 },
      { x: 0.45, y: 0.6, z: 0 },
    ],
  },
  edges: [
    // The bench of eighty metres on Skyglass Flats, once everybody has built it.
    ...LONG_BENCH.flatMap(({ x, z, turn }, i) =>
      [-0.55, 0.55].map((along, k) => ({
        id: `${LONG_BENCH_SEAT}${i * 2 + k + 1}`,
        area: 'lanternquay' as const,
        x: x + along * Math.cos((turn * Math.PI) / 180),
        y: FLATS.rim + 0.5,
        z: z - along * Math.sin((turn * Math.PI) / 180),
        turn,
      })),
    ),
    // In the Unpaid Bill: two stools at the one free table, and the sill of the window, to fish from.
    ...[
      { id: 'bill-stool-1', x: 4.8, z: 2.6, up: 0.52, turn: 90 },
      { id: 'bill-stool-2', x: 6.8, z: 2.6, up: 0.52, turn: -90 },
      { id: 'bill-sill-1', x: -0.8, z: -4.6, up: 0.38, turn: 180 },
      { id: 'bill-sill-2', x: 0.8, z: -4.6, up: 0.38, turn: 180 },
    ].map(({ id, x, z, up, turn }) => ({
      id,
      area: 'lanternquay' as const,
      ...inRoom('unpaid-bill', x, z),
      y: BILL + up,
      turn,
    })),
    { id: 'quay-west-1', area: 'lanternquay', ...at.pier(-1.1, 4.3), y: 0.8, turn: -90 },
    { id: 'quay-west-2', area: 'lanternquay', ...at.pier(-1.1, 8), y: 0.8, turn: -90 },
    { id: 'quay-west-3', area: 'lanternquay', ...at.pier(-1.1, 10.8), y: 0.8, turn: -90 },
    { id: 'quay-west-4', area: 'lanternquay', ...at.pier(-1.1, 14.4), y: 0.8, turn: -90 },
    { id: 'quay-east-1', area: 'lanternquay', ...at.pier(1.1, 4.3), y: 0.8, turn: 90 },
    { id: 'quay-east-2', area: 'lanternquay', ...at.pier(1.1, 8.5), y: 0.8, turn: 90 },
    { id: 'quay-east-3', area: 'lanternquay', ...at.pier(1.1, 11.8), y: 0.8, turn: 90 },
    { id: 'quay-east-4', area: 'lanternquay', ...at.pier(1.1, 14.7), y: 0.8, turn: 90 },
    { id: 'quay-end-1', area: 'lanternquay', ...at.pier(-0.6, 19.95), y: 0.8, turn: 0 },
    { id: 'quay-end-2', area: 'lanternquay', ...at.pier(0.4, 19.95), y: 0.8, turn: 0 },
    { id: 'boats-west-1', area: 'lanternquay', ...at.boatDock(-1.1, 5.2), y: 0.8, turn: -90 },
    { id: 'boats-east-1', area: 'lanternquay', ...at.boatDock(1.1, 3), y: 0.8, turn: 90 },
    { id: 'boats-east-2', area: 'lanternquay', ...at.boatDock(1.1, 6.6), y: 0.8, turn: 90 },
  ],
};

const FRIENDS: FriendRules = {
  most: 100,
  waiting: 20,
  sent: 20,
  aDay: 10,
  lapseDays: 14,
  restDays: 30,
  moveSeconds: 10,
  link: { days: 7, most: 20, tries: 10 },
  strangers: 18,
  show: { seconds: 8, rest: 10 },
  emotes: { most: 4, seconds: 5 },
};

/** Trading. A traded fish earns in its new owner's aquarium whether or not they ever caught its kind, by the owner's choice. */
const TRADING: TradeRules = {
  level: 20,
  accountDays: 3,
  reach: 4,
  farthest: 8,
  slots: 6,
  askSeconds: 30,
  againSeconds: 60,
  restSeconds: 300,
  settleSeconds: 3,
  reviewSeconds: 5,
  aDay: 30,
  keepHours: 24,
  fresh: { days: 7, trades: 5, worth: 900 },
  lopsided: 4,
};

export const SOCIAL: SocialRules = {
  emotes: EMOTES,
  fishPoses: FISH_POSES,
  seats: SEATS,
  friends: FRIENDS,
  trading: TRADING,
};
