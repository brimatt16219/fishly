import type { BillGuest, BillRules } from './billTypes.ts';
import { inRoom } from './insides/index.ts';
import { BILL } from './insides/lashInsides.ts';

const ROOM = 'unpaid-bill';
const guest = (
  id: string,
  name: string,
  x: number,
  z: number,
  turn: number,
  version: number,
  call: string,
): BillGuest => ({ id, name, ...inRoom(ROOM, x, z), y: BILL, turn, version, call });

/**
 * What one does in the Unpaid Bill again and again (task 5.67.4): serve a round.
 * Those at the tables call, one after another, and have been waiting for so long
 * that they know exactly whose turn it is. Served in that order they fall silent,
 * and the fish under the window come up to see what has happened.
 */
export const UNPAID_BILL: BillRules = {
  room: ROOM,
  bar: { ...inRoom(ROOM, -6.2, 0.4), reach: 1.4 },
  guests: [
    guest('hob', 'Hob, who sank', -4, 0.4, 90, 0, 'When you are ready.'),
    guest('ansel', 'Ansel, who also sank', -2, 0.4, -90, 1, 'And I after him.'),
    guest('philippa', 'Philippa Moss', -0.2, 2.8, 90, 2, 'Mine was with a cherry.'),
    guest('odd-tom', 'Odd Tom', 1.8, 2.8, -90, 0, 'The same as last year.'),
    guest('sister', 'The elder Miss Pell', 2.6, -1.2, 90, 2, 'Before my sister, please.'),
    guest('younger', 'The younger Miss Pell', 4.6, -1.2, -90, 3, 'I am only just dead.'),
    guest('pianist', 'The pianist', 7.5, -0.4, 90, 1, 'For the piano. It is dry.'),
    guest('lookout', 'Whoever is at the window', -3.9, -3.7, 180, 4, 'I would not say no.'),
  ],
  reach: 1.5,
  servings: [3, 4, 5],
  callEvery: 1.5,
  patience: 34,
  slips: 3,
  quiet: { area: 'unpaid-bill', wait: 0.8, seconds: 420 },
  pay: { coins: 260, xp: 210 },
  every: 20,
  says: {
    begins: 'Listen first. They call once, and they remember.',
    slips: [
      'That was not theirs. They will all say it once more.',
      'No. They have been waiting since 1711.',
    ],
    ends: 'Three wrong glasses. Give me the tray. No hard feelings. There are none up here.',
    late: 'They have given you up. They are used to it. Have another go.',
    done: ['A whole round, and nobody short.', 'Listen to that. Nothing.'],
  },
};
