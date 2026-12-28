import { ROD_STANDS, RODS, type WareStand } from '@fishly/content';
import { rodSource } from '../ui/rodBook';
import { Wares, type WaresOptions } from './Wares';

/** As large as at a stall, so that it is seen from across a clearing. */
const SCALE = 1.3;

const STANDS: readonly WareStand[] = ROD_STANDS.map(({ rod, x, z, turn, lean, on }) => ({
  shop: 'shop',
  x,
  z,
  reach: 0,
  wares: [{ kind: 'rod', id: rod, x: 0, y: 0, z: 0, turn, lean, scale: SCALE, ...(on && { on }) }],
}));

/**
 * The rods that stand out in the world (`ROD_STANDS`): drawn as those at a stall are, with
 * what each wants where the price would be. A press on the tag says what there is to say of
 * it. `owns` is asked all the time: a rod that somebody has got is gone from there.
 */
export function standingRods(
  options: Pick<WaresOptions, 'models' | 'ground' | 'names'> & {
    owns: (rod: string) => boolean;
    say: (words: string) => void;
  },
): Wares {
  const { owns, say, ...rest } = options;
  const rodOf = (id: string) => RODS.find((rod) => rod.id === id);
  return new Wares(STANDS, {
    ...rest,
    tells: true,
    bobber: () => {
      throw new Error('Only rods stand about.');
    },
    gear: () => undefined,
    other: () => undefined,
    lies: ({ wares }) => !wares.some(({ id }) => owns(id)),
    words: ({ id }) => {
      const rod = rodOf(id);
      return rod
        ? { name: rod.name, price: rodSource(rod), key: id }
        : { name: '', price: '', key: '' };
    },
    open: (_, { id }) => {
      const rod = rodOf(id);
      if (rod) say(rod.description);
    },
  });
}
