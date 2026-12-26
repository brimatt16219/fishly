import { Entry, repeated, show } from './entry.ts';
import type { Content } from './types.ts';

const LONGEST_NAME = 20;
const LONGEST_DESCRIPTION = 80;
/** What hangs on a wall is so deep: twice a step of the net, so that its middle is on it. */
const WALL_DEEP = 0.5;

/** The checks of the furniture for aquarium halls, and that what the wardrobe sells goes by one name. */
export function checkFurniture({ aquarium, looks }: Content, problems: string[]): void {
  const { kinds, paints, step, most, perRoom, clear } = aquarium.pieces;
  const all = new Entry('Furniture', problems);
  all.range('step', step, 0.1, 1);
  all.whole('most', most, 1, 200);
  all.whole('perRoom', perRoom, 1, 60);
  for (const [what, metres] of Object.entries(clear)) all.range(`clear.${what}`, metres, 0.5, 3);
  const twice = repeated(kinds.map(({ id }) => id)) ?? repeated(kinds.map(({ name }) => name));
  if (twice) all.fail(`two are called "${twice}".`);
  for (const { name, color } of paints) {
    all.text('a paint', name, LONGEST_NAME);
    all.color(`the paint ${show(name)}`, color);
  }
  for (const kind of kinds) {
    const entry = new Entry(`Furniture ${show(kind.id)}`, problems);
    entry.id('id', kind.id);
    entry.text('name', kind.name, LONGEST_NAME);
    entry.text('description', kind.description, LONGEST_DESCRIPTION);
    if (kind.earn ? kind.price !== 0 : kind.price === 0)
      entry.fail('it is earned or it costs something.');
    entry.whole('price', kind.price, 0, 1_000_000_000);
    entry.whole('paint', kind.paint, 0, paints.length - 1);
    for (const size of kind.size) entry.range('size', size, 0.3, 4);
    for (const seat of kind.seats ?? []) {
      entry.range('the height of a seat', seat.y, 0.2, 1.2);
      const [across, deep] = kind.size;
      if (Math.abs(seat.x) > across / 2 || Math.abs(seat.z) > deep / 2) {
        entry.fail('a seat is beside it.');
      }
    }
    if (kind.wall && (kind.flat || kind.seats || kind.size[1] !== WALL_DEEP)) {
      entry.fail(`it hangs on a wall: ${WALL_DEEP} deep, with no seats.`);
    }
    if (kind.mounts && (!kind.wall || kind.mounts.long > kind.size[0])) {
      entry.fail('what it holds is wider than it is, or it hangs on no wall.');
    }
    if (kind.flat && (kind.seats || kind.clock))
      entry.fail('it lies flat, and is more than a rug.');
  }

  const wardrobe = Object.values(looks.styles)
    .flat()
    .flatMap(({ id, earn }) => (earn?.by === 'wardrobe' ? [{ id, thing: earn.thing }] : []));
  const styles = new Entry('Looks', problems);
  for (const { id, thing } of wardrobe) {
    if (id !== thing) styles.fail(`${show(id)} is bought as ${show(thing)}.`);
  }
  const sold = repeated(wardrobe.map(({ thing }) => thing));
  if (sold) styles.fail(`the wardrobe sells two things called "${sold}".`);
}
