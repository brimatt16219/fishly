/**
 * The Slack Tide (task 5.15): the inn of Ebb Street, which opens twice a day and has not
 * been told that nobody lives there. The sea stands against its windows and has never come
 * in. Whoever is still there as the water comes back sits dry, and may go when they like:
 * the sea lifts them to the head of the stairs. The outline is in `slackTide.json`
 * (`tools/models/inside_slack_tide.py`).
 */

import type { Inside, RoomShape } from '../insideTypes.ts';
import { EBB_AT, EBB_PUB } from '../places/ebbStreet.ts';
import shapes from './slackTide.json' with { type: 'json' };

export const SLACK_FLOOR = 1;
const at = (x: number, z: number) => ({ x: EBB_AT.x + x, z: EBB_AT.z + z });

export const SLACK_TIDE: Inside = {
  id: 'slack-tide',
  name: 'The Slack Tide',
  of: 'ebb-street',
  pack: 'slack-tide',
  rooms: [
    {
      id: 'slack-tide',
      name: 'The Slack Tide',
      shape: shapes.rooms['slack-tide'] as unknown as RoomShape,
      look: {
        rules: 0x7a4a2c,
        breaks: 0x5cc8c0,
        wears: 'a row of glasses, every one polished, and the sea at the window',
        light: { color: 0xffe2b0, strength: 0.86 },
        soft: { above: 0xc89058, below: 0x4a3024, strength: 1.3 },
        lamps: 0xffc860,
        lampsLit: 0.9,
        dark: 0x140c0a,
        motes: [{ colors: [0xffe8b0, 0xd8a868, 0x8c6440], rise: 0.2, every: 1.8, shape: 'dot' }],
        sounds: [{ effect: 'drip', every: [6, 14], at: { x: 3.4, z: 1.3 } }],
      },
      pools: [
        {
          area: 'midway-isles',
          habitat: 'cellar-tide',
          pool: 'cellar',
          glow: { rim: 0x9ce8d4, deep: 0x12403c, light: 0xb8f0e0 },
          shines: [],
        },
      ],
      things: [
        ['slack-bar', -2.6, SLACK_FLOOR, -1.5, 0],
        ['slack-shelf', -2.6, SLACK_FLOOR, -3.6, 0],
        ['slack-table', -4.2, SLACK_FLOOR, 2, 0],
        ['slack-table', -1, SLACK_FLOOR, 2.4, 90],
        ['slack-piano', 4.2, SLACK_FLOOR, -3.4, 0],
        ['bit-stool', -4.4, SLACK_FLOOR, -0.5, 0, 0],
        ['bit-stool', -2.6, SLACK_FLOOR, -0.5, 0, 0],
        ['bit-mugs', -3.9, SLACK_FLOOR + 1.05, -1.5, 0],
        ['bit-lamp-hand', -4.2, SLACK_FLOOR + 0.8, 2, 0],
      ],
      hung: [
        ['slack-window', 1.6, SLACK_FLOOR, -4, 0],
        ['slack-board', -6, SLACK_FLOOR, 0.6, 90],
      ],
      blocking: {
        'slack-bar': 0.95,
        'slack-shelf': 0.9,
        'slack-table': 0.8,
        'slack-piano': 0.9,
      },
    },
  ],
  doors: [
    {
      id: 'slack-door',
      kind: 'door',
      a: {
        ...at(EBB_PUB.x, EBB_PUB.z + 2.1),
        reach: 1.3,
        label: 'Into the Slack Tide',
        stand: { ...at(EBB_PUB.x, EBB_PUB.z + 3), facing: 0 },
      },
      b: {
        room: 'slack-tide',
        x: 1,
        z: 3.8,
        reach: 1,
        label: 'Out to the street',
        stand: { x: 1, z: 2.6, facing: 180 },
      },
    },
  ],
};
