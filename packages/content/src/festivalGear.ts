import type { Bobber, Decor, LookStyle } from './types.ts';

/**
 * What a festival leaves behind: bought at its stall or given for days of work together
 * (`festivals.ts` says which and for how much). All of it is for the eye. The models are
 * in `tools/models/festival.py`.
 */
const from = (festival: string, thing: string) => ({ by: 'festival', festival, thing }) as const;

const JUNE = 'shut-till-june';

export const FESTIVAL_BOBBERS: readonly Bobber[] = [
  {
    id: 'beach-ball',
    name: 'Beach Ball',
    description: 'It was told that this was a game. It is having a lovely time.',
    soldIn: null,
    price: 0,
    earn: from(JUNE, 'beach-ball'),
  },
  {
    id: 'castle-flag',
    name: 'Castle Flag',
    description: 'It stood on the very top, until the sea asked for the castle back.',
    soldIn: null,
    price: 0,
    earn: from(JUNE, 'castle-flag'),
  },
];

export const FESTIVAL_DECOR: readonly Decor[] = [
  {
    id: 'little-deckchair',
    name: 'Little Deckchair',
    kind: 'ornament',
    price: 0,
    earn: from(JUNE, 'little-deckchair'),
  },
  {
    id: 'small-castle',
    name: 'Small Castle',
    kind: 'ornament',
    price: 0,
    earn: from(JUNE, 'small-castle'),
  },
];

export const FESTIVAL_LOOKS: Readonly<Record<'hat' | 'back', readonly LookStyle[]>> = {
  hat: [{ id: 'hanky', name: 'Hanky', earn: from(JUNE, 'hanky') }],
  back: [{ id: 'rubberring', name: 'Rubber ring', earn: from(JUNE, 'rubberring') }],
};
