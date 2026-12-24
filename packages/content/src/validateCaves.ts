import { Entry, repeated, show } from './entry.ts';
import type { Content } from './types.ts';

const LONGEST_NAME = 24;
const LONGEST_LINE = 120;

/** The checks of the caves under the old islands (`caves.ts`). */
export function checkCaves({ caves, areas, insides }: Content, problems: string[]): void {
  const entry = new Entry('Caves', problems);
  const { area, doors, pieces, first, lent, cuttings } = caves;
  const waters = areas.find(({ id }) => id === area)?.habitats.map(({ id }) => id) ?? [];
  const known = insides.flatMap((inside) => inside.doors);
  for (const { door, takes } of doors) {
    const one = known.find(({ id }) => id === door);
    if (!one) entry.fail(`${show(door)} is no door.`);
    else if (!one.opens?.shows) entry.fail(`${show(door)} asks to see no rod.`);
    entry.text('what a door says', takes, LONGEST_LINE);
    if (!takes.includes('{rod}')) entry.fail(`${show(door)} never says which rod it was shown.`);
  }
  const twice = repeated(pieces.map(({ id }) => id));
  if (twice !== undefined) entry.fail(`two pieces are called ${show(twice)}.`);
  for (const { id, name, reach, held, lines, pay } of pieces) {
    const piece = new Entry(`Piece ${show(id)}`, problems);
    piece.id('id', id);
    piece.text('name', name, LONGEST_NAME);
    piece.range('reach', reach, 0.5, 3);
    piece.text('held', held, LONGEST_LINE);
    for (const line of lines) piece.text('a line', line, LONGEST_LINE);
    piece.whole('coins', pay.coins, 1, 20_000);
    piece.whole('xp', pay.xp, 1, 20_000);
  }
  const isPiece = (id: string): boolean => pieces.some((piece) => piece.id === id);
  if (!waters.includes(first.habitat)) entry.fail(`${show(first.habitat)} is no water of ${area}.`);
  if (!isPiece(first.piece)) entry.fail(`${show(first.piece)} is no piece.`);
  entry.whole('the tugs it takes', first.tugs, 1, 20);
  if (!waters.includes(lent.habitat)) entry.fail(`${show(lent.habitat)} is no water of ${area}.`);
  if (!isPiece(lent.piece)) entry.fail(`${show(lent.piece)} is no piece.`);
  if (!waters.includes(cuttings.habitat)) {
    entry.fail(`${show(cuttings.habitat)} is no water of ${area}.`);
  }
  if (!isPiece(cuttings.piece)) entry.fail(`${show(cuttings.piece)} is no piece.`);
  // They are sent as the bits of a number.
  entry.whole('its hooks', cuttings.hooks.length, 1, 16);
  entry.range('the wait by all lamps', cuttings.wait.lit, 0.2, cuttings.wait.dark);
  entry.range('the wait by none', cuttings.wait.dark, cuttings.wait.lit, 1);
  const twiceSpot = repeated([...cuttings.hooks, ...cuttings.knots].map(({ id }) => id));
  if (twiceSpot !== undefined) entry.fail(`two corners are called ${show(twiceSpot)}.`);
  entry.range('the seconds of a loan', lent.lasts, 60, 3600);
  for (const { id, label, color, habitat, reach } of lent.corals) {
    const coral = new Entry(`Coral ${show(id)}`, problems);
    coral.text('label', label, LONGEST_NAME);
    coral.color('color', color);
    coral.range('reach', reach, 0.5, 3);
    if (!waters.includes(habitat)) coral.fail(`${show(habitat)} is no water of ${area}.`);
  }
}
