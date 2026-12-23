import type { Area } from './types.ts';

/**
 * The eight launch areas in the order a player reaches them, and the open sea
 * between them, which is for every level. Names and order are decided. An
 * area gets its base XP and its waters when its fish are written; until then
 * both are empty.
 */
export const AREAS: readonly Area[] = [
  {
    id: 'lanternquay',
    name: 'Lanternquay',
    levels: { from: 1, to: 15 },
    baseXp: 19,
    habitats: [
      { id: 'shallows', name: 'Shallows' },
      { id: 'harbour', name: 'Harbour' },
      { id: 'rocks', name: 'Rocks' },
    ],
  },
  {
    id: 'coral-steps',
    name: 'Coral Steps',
    levels: { from: 15, to: 35 },
    baseXp: 26,
    habitats: [
      { id: 'pools', name: 'Tide Pools' },
      { id: 'lagoon', name: 'Lagoon' },
      { id: 'drop-off', name: 'Drop-off' },
    ],
  },
  {
    id: 'mistmere-fen',
    name: 'Mistmere Fen',
    levels: { from: 35, to: 60 },
    baseXp: 0,
    habitats: [
      { id: 'drowned-lanes', name: 'Drowned Lanes' },
      { id: 'candlereeds', name: 'Candlereeds' },
      { id: 'sunken-green', name: 'Sunken Green' },
    ],
  },
  {
    id: 'emberjaw-caldera',
    name: 'Emberjaw Caldera',
    levels: { from: 60, to: 95 },
    baseXp: 0,
    habitats: [],
  },
  {
    id: 'frostspire-reach',
    name: 'Frostspire Reach',
    levels: { from: 95, to: 135 },
    baseXp: 0,
    habitats: [],
  },
  {
    id: 'stormcrown-isles',
    name: 'Stormcrown Isles',
    levels: { from: 135, to: 180 },
    baseXp: 0,
    habitats: [],
  },
  {
    id: 'sunken-choir',
    name: 'The Sunken Choir',
    levels: { from: 180, to: 235 },
    baseXp: 0,
    habitats: [],
  },
  { id: 'godsdeep', name: 'The Godsdeep', levels: { from: 235, to: 300 }, baseXp: 0, habitats: [] },
  {
    id: 'open-sea',
    name: 'Open Sea',
    levels: null,
    baseXp: 22,
    habitats: [
      { id: 'channels', name: 'Channels' },
      { id: 'reef', name: 'Reef' },
      { id: 'deep', name: 'The Deep' },
    ],
  },
  // No place at all, but a page of the book: what comes up only in a trap (`fish/potLuck.ts`).
  // Its waters are the areas a trap can lie in.
  {
    id: 'pot-luck',
    name: 'Pot Luck',
    levels: null,
    baseXp: 24,
    habitats: [
      { id: 'lanternquay', name: 'Traps at Lanternquay' },
      { id: 'coral-steps', name: 'Traps at Coral Steps' },
      { id: 'open-sea', name: 'Traps in the Open Sea' },
    ],
  },
];
