import { MANYHANDS } from './rodAbilities.ts';
import type { Rod } from './types.ts';

/**
 * The rods of the Sunken Choir (task 5.25). Ludovic Stopp tunes them in the Dry Dock: a
 * quick one, one that begins every fight a little ahead, and the main one, the Rose
 * Window. The Spare Verse comes at the end of the tale. Names are placeholders.
 */
export const CHOIR_RODS: readonly Rod[] = [
  {
    id: 'pitch-pipe-rod',
    name: 'Pitch Pipe',
    description: 'It gives the note, and something always answers before it has finished.',
    path: 'sidegrade',
    soldIn: 'sunken-choir',
    price: 1_800_000,
    level: 183,
    stats: { lure: 86, luck: 214, control: 26, calm: 26, strength: 160_000 },
    gives: { hook: 1.4, plays: 'pipes' },
    effect: { kind: 'glint', colors: [0xffffff, 0xffe49c, 0xc89a3c], rate: 1.5, burst: 13 },
  },
  {
    // Whoever knows how it goes may begin a bar early.
    id: 'upbeat-rod',
    name: 'One Bar Early',
    description: 'It comes in before the fish does, and is right.',
    path: 'sidegrade',
    soldIn: 'sunken-choir',
    price: 2_600_000,
    level: 188,
    stats: { lure: 74, luck: 240, control: 32, calm: 34, strength: 220_000 },
    gives: { reel: { start: 0.12 } },
    effect: { kind: 'drip', colors: [0xffffff, 0xa8ecff, 0x3f78b8], rate: 1.4, burst: 13 },
  },
  {
    id: 'spare-verse-rod',
    name: 'Spare Verse',
    description: 'It keeps a verse of every clean catch, and sings it when you need one.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 2_800_000,
    level: 180,
    stats: { lure: 80, luck: 270, control: 32, calm: 34, strength: 260_000 },
    gives: { ...MANYHANDS, xp: 1.06 },
    effect: { kind: 'glint', colors: [0xffffff, 0xd0e8ff, 0xffcf58], rate: 1.6, burst: 14 },
  },
  {
    // A piece of the great window, leaded into a rod. The light in it does not come from here.
    id: 'rose-window-rod',
    name: 'Rose Window',
    description: 'Whatever it brings up has had light through it.',
    path: 'main',
    soldIn: 'sunken-choir',
    price: 7_000_000,
    level: 190,
    needs: { by: 'page', area: 'sunken-choir', share: 0.5 },
    stats: { lure: 90, luck: 318, control: 34, calm: 32, strength: 320_000 },
    coat: { id: 'choirglass', chance: 0.05 },
    gives: {
      home: { area: 'sunken-choir', coat: 'choirglass', chance: 0.36 },
      second: 0.25,
      heavier: 1.35,
    },
    effect: {
      kind: 'glint',
      colors: [0xffffff, 0xff9cb4, 0xffd05c, 0x5c70e0],
      rate: 2.8,
      burst: 16,
    },
  },
];
