import { placeNamed } from './districts.ts';
import { Entry, repeated, show } from './entry.ts';
import type { Content } from './types.ts';

const LONGEST_NAME = 24;
const LONGEST_LINE = 120;

/** The checks of the caves under the old islands (`caves.ts`). */
export function checkCaves(content: Content, problems: string[]): void {
  const { caves, areas, insides } = content;
  const entry = new Entry('Caves', problems);
  const { area, doors, pieces, first, lent, cuttings, springs } = caves;
  const waters = areas.find(({ id }) => id === area)?.habitats.map(({ id }) => id) ?? [];
  const known = insides.flatMap((inside) => inside.doors);
  for (const { door, takes } of doors) {
    const one = known.find(({ id }) => id === door);
    if (!one) entry.fail(`${show(door)} is no door.`);
    else if (!one.opens?.shows && !one.opens?.warm)
      entry.fail(`${show(door)} asks to see nothing.`);
    entry.text('what a door says', takes, LONGEST_LINE);
    if (!takes.includes('{rod}')) entry.fail(`${show(door)} never says what it was shown.`);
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
  if (!isPiece(springs.piece)) entry.fail(`${show(springs.piece)} is no piece.`);
  for (const habitat of springs.waters) {
    if (!waters.includes(habitat)) entry.fail(`${show(habitat)} is no water of ${area}.`);
  }
  // Both have their turn a whole number of times a day, or they would jump at midnight.
  entry.whole('its turns in a day', 24 / (springs.every * 2), 1, 24);
  entry.range('how long he turns', springs.turns, 0.05, springs.every / 4);
  entry.range('how long he groans', springs.warns, 0.05, springs.every / 4);
  entry.range('the level of a sunk pool', springs.level.low, -3, springs.level.high - 0.5);
  entry.text('what is said of a sunk pool', springs.sunk, LONGEST_LINE);
  entry.text('what is said as one sinks', springs.drained, LONGEST_LINE);
  entry.whole('the seconds of hauling', springs.chain.seconds, 2, 60);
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
  checkLarder(content, entry, waters);
  checkTurtle(content, entry, waters);
}

/** The rod in the ice, and the seven warm things that thaw it. */
function checkLarder({ caves, rods, insides, dreams }: Content, entry: Entry, waters: string[]) {
  const { room, door, habitat, piece, things, block, seconds, rod, xp, lines } = caves.larder;
  if (!waters.includes(habitat)) entry.fail(`${show(habitat)} is no water of ${caves.area}.`);
  if (!caves.pieces.some(({ id }) => id === piece)) entry.fail(`${show(piece)} is no piece.`);
  if (!caves.doors.some((one) => one.door === door)) entry.fail(`${show(door)} is no cave's door.`);
  if (!insides.some(({ rooms }) => rooms.some(({ id }) => id === room))) {
    entry.fail(`${show(room)} is no room.`);
  }
  const won = rods.find(({ id }) => id === rod);
  if (!won) entry.fail(`${show(rod)} is no rod.`);
  else if (won.path !== 'quest' || won.soldIn !== null) entry.fail('the rod in the ice is sold.');
  entry.whole('the seconds a thing thaws', seconds, 2, 60);
  entry.range('the reach of the block', block.reach, 1, 4);
  entry.whole('the xp of the rod', xp, 1, 50_000);
  for (const line of lines) entry.text('a line', line, LONGEST_LINE);
  // The block is drawn at each of its heights, from whole to none.
  entry.whole('its warm things', things.length, 7, 7);
  const twice = repeated(things.map(({ id }) => id));
  if (twice !== undefined) entry.fail(`two warm things are called ${show(twice)}.`);
  for (const { id, name, hint, label, takes, reach, dream } of things) {
    entry.id('a warm thing', id);
    entry.text('its name', name, LONGEST_NAME);
    entry.text('its hint', hint, LONGEST_LINE);
    entry.text('its label', label, LONGEST_NAME);
    entry.text('what is said of it', takes, LONGEST_LINE);
    entry.range('its reach', reach, 0.5, 3);
    if (dream !== undefined && !dreams.words.some((word) => word.id === dream)) {
      entry.fail(`${show(dream)} is no dream.`);
    }
  }
}

/** The boat of Turnturtle. */
function checkTurtle({ caves, sea, hidden }: Content, entry: Entry, waters: string[]): void {
  const { turtle } = caves;
  if (!placeNamed(sea, turtle.place)) {
    entry.fail(`${show(turtle.place)} is no place.`);
  }
  if (!waters.includes(turtle.habitat)) {
    entry.fail(`${show(turtle.habitat)} is no water of ${caves.area}.`);
  }
  entry.whole('her oars', turtle.oars.length, 2, 12);
  entry.range('the reach of an oar', turtle.reach, 0.5, 3);
  entry.whole('the seconds of pulling', turtle.seconds, 2, 120);
  if (!hidden.some(({ id }) => id === turtle.bench)) {
    entry.fail(`${show(turtle.bench)} is no hidden place.`);
  }
  // Nobody is on her as she goes over without having heard it coming.
  entry.range('the seconds she creaks', turtle.stirs, 2, 15);
  entry.range('the seconds she takes to go over', turtle.rolls, 1, 10);
  entry.range('the seconds she is up', turtle.up, 60, 3600);
  entry.range('how long before the end she says so', turtle.tires, 10, turtle.up / 2);
  for (const line of turtle.mends) entry.text('a line', line, LONGEST_LINE);
  entry.text('what is said of no well', turtle.gone, LONGEST_LINE);
  entry.text('what is said as it goes', turtle.drained, LONGEST_LINE);
}
