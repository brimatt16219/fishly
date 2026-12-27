import type { GrabRules } from './grabTypes.ts';
import { inSea, onShip, polar } from './places/lashings/at.ts';
import { wreckAngle } from './places/lashings/ships.ts';
import { PLACE_TESTS } from './placeTests.ts';

const cranes = onShip(wreckAngle('cranes'));
const maps = onShip(wreckAngle('maps'));
const { hauls: _hauls, things: _things, ...TRAY } = PLACE_TESTS.tray;

/** The cranes, the maps and the chests of Lashings. First-pass numbers, all Proposed. */
export const GRAB: GrabRules = {
  way: 'wind',
  // It swings more of itself than the one that was tried in grey boxes, so that whoever only winds
  // and never waits loses most of it.
  tray: {
    ...TRAY,
    wind: { back: 4.4, feeds: 1.8, calms: 1.1, nudge: 0.16, nudgeFor: 2.2, rises: 15 },
  },
  things: [
    {
      id: 'tin',
      name: 'a tin of something',
      wide: 0.8,
      weight: 1,
      good: { by: 'pay', minutes: 0.07 },
    },
    {
      id: 'boot',
      name: 'a boot, a left one',
      wide: 0.9,
      weight: 1,
      good: { by: 'pay', minutes: 0.05 },
    },
    { id: 'leg', name: 'a wooden leg', wide: 1.4, weight: 1.5, good: { by: 'pay', minutes: 0.12 } },
    {
      id: 'clock',
      name: 'a clock that is right',
      wide: 1,
      weight: 2,
      good: { by: 'pay', minutes: 0.16 },
    },
    { id: 'bell', name: "a ship's bell", wide: 1.2, weight: 4, good: { by: 'pay', minutes: 0.24 } },
    {
      id: 'barrel',
      name: 'a barrel of biscuit',
      wide: 1.2,
      weight: 3,
      good: { by: 'bait', id: 'ships-biscuit', count: 2 },
    },
    { id: 'box', name: 'a box of odds and ends', wide: 1.1, weight: 2, good: { by: 'part' } },
    {
      id: 'teapot',
      name: 'a teapot with a fish in it',
      wide: 1.1,
      weight: 1.5,
      good: { by: 'fish' },
    },
    { id: 'corner', name: 'the corner of a map', wide: 0.8, weight: 0.5, good: { by: 'corner' } },
    { id: 'chest', name: 'the chest', wide: 1.7, weight: 5, good: { by: 'chest' } },
  ],
  cranes: [
    {
      id: 'small',
      name: 'the small grab',
      ...inSea(cranes.at(0.3, 7.5)),
      reach: 1.5,
      things: 4,
      hard: 0,
    },
    {
      id: 'great',
      name: 'the great grab',
      ...inSea(cranes.at(-0.2, 5)),
      reach: 1.5,
      things: 6,
      hard: 1,
      strength: 1_500,
    },
  ],
  grounds: {
    reach: 9,
    things: 5,
    hard: 1,
    at: [polar(20, 88), polar(190, 84), polar(240, 88), polar(285, 84)].map((spot) => inSea(spot)),
  },
  table: { ...inSea(maps.at(0.9, 5.4)), reach: 1.5 },
  corners: 4,
  dig: 2.2,
  hoist: 9,
  // Known islands and open water. None is where a bottle leads, nor where a quest does.
  marks: [
    { id: 'reef', name: 'Brokenback Reef', island: 'brokenback-reef', x: -212.1, z: 134 },
    { id: 'knoll', name: 'Tidelight Knoll', island: 'tidelight-knoll', x: 195.7, z: -175.7 },
    { id: 'bar', name: 'Gullwing Bar', island: 'gullwing-bar', x: -272, z: 394.7 },
    { id: 'drizzle', name: 'Drizzle End', island: 'drizzle-end', x: -151, z: -33.9 },
    { id: 'kettle', name: 'Kettle Rock', island: 'kettle-rock', x: 53.4, z: -191.7 },
    { id: 'kitehook', name: 'Kitehook Bluff', island: 'kitehook-bluff', x: 244.6, z: -586.4 },
    { id: 'quarterholm', name: 'Quarterholm', island: 'quarterholm', x: -450.4, z: -486.6 },
    { id: 'west', name: 'open water, west of Lashings', x: -860, z: 370 },
    { id: 'north', name: 'open water, north of Lashings', x: -560, z: 170 },
    { id: 'middle', name: 'open water, half the way home', x: -330, z: 240 },
  ],
  chest: { minutes: 12, parts: 3, bait: { id: 'ships-biscuit', count: 15 } },
  rests: 20,
};
