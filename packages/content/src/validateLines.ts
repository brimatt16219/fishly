import { placeNamed } from './districts.ts';
import { Entry, repeated, show } from './entry.ts';
import type { LineRules } from './lineTypes.ts';
import type { Content } from './types.ts';

const LONGEST_LINE = 110;

/** The most things that hang beside one line. */
export const mostHooks = ({ lines }: Content): number =>
  Math.max(0, ...lines.map(({ hooks }) => hooks.length));

/** The checks of what carries one along (`lines.ts`) and of the lift of the Overlock (`overlock.ts`). */
export function checkLines(content: Content, problems: string[]): void {
  const { lines, lock, sea, insides, boats } = content;
  const rooms = insides.flatMap((inside) => inside.rooms);
  for (const line of lines) {
    const entry = new Entry(line.name, problems);
    if (!placeNamed(sea, line.place)) entry.fail('its place is no place.');
    if (boats.some(({ id }) => id === line.body.id)) entry.fail('a boat has the id of its car.');
    entry.whole('cars', line.cars, 1, 8);
    entry.range('speed', line.speed, 0.4, 4);
    entry.range('waits', line.waits, 3, 30);
    entry.range('gap', line.gap, line.body.length, 12);
    if (line.brake !== undefined) entry.range('brake', line.brake, 5, 120);
    if (line.arrives.length < line.body.places) entry.fail('somebody has nowhere to arrive.');
    checkChase(line, entry);
    for (const words of Object.values(line.words)) entry.text('its words', words, LONGEST_LINE);
    const twice = repeated(line.legs.map(({ id }) => id));
    if (twice !== undefined) entry.fail(`two of its legs are called ${show(twice)}.`);
    if (line.legs.at(-1)?.next.length !== 0) entry.fail('its last leg goes on.');
    for (const { id, next, arrives = line.arrives } of line.legs) {
      if (next.length === 0 && arrives.length < line.body.places) {
        entry.fail(`somebody has nowhere to be at the end of ${id}.`);
      }
    }
    // What is ahead lies later in the list, so nobody goes round for ever.
    line.legs.forEach(({ id, next, sides, room, path }, i) => {
      for (const to of next) {
        const at = line.legs.findIndex((other) => other.id === to);
        if (at <= i) entry.fail(`${id} does not lead on to ${show(to)}.`);
      }
      if (next.length > 2 || (next.length === 2) !== (sides !== undefined)) {
        entry.fail(`the fork at the end of ${id} is not named.`);
      }
      if (path.length < 2) entry.fail(`${id} is too short.`);
      if (room !== undefined && !rooms.some((other) => other.id === room)) {
        entry.fail(`${show(room)} is no room.`);
      }
    });
    for (const { id, leg, name } of line.hooks) {
      entry.text('what hangs there', name, 24);
      if (!line.legs.some((other) => other.id === leg)) entry.fail(`${id} hangs nowhere.`);
    }
  }
  const entry = new Entry('The lift', problems);
  if (!rooms.some(({ id }) => id === lock.lake)) entry.fail('its lake is no room.');
  for (const words of Object.values(lock.words)) entry.text('its words', words, LONGEST_LINE);
  const { long, wide } = lock.tub;
  for (const { name, length, beam } of boats) {
    if (length + 0.4 > long || beam + 0.4 > wide) entry.fail(`${name} does not go in.`);
  }
  entry.range('lifts', lock.lifts, 5, 30);
  entry.range('comes', lock.comes, 2, 15);
}

/** What may come after a raft: it has to be slow enough to be beaten, and quick enough to win. */
function checkChase({ chase, legs, speed }: LineRules, entry: Entry): void {
  if (!chase) return;
  const at = (id: string): number => legs.findIndex((leg) => leg.id === id);
  if (at(chase.from.leg) < 0) entry.fail('what comes after it begins nowhere.');
  if (at(chase.pushes.leg) < 0) entry.fail('what comes after it never pushes.');
  if (at(chase.to) <= at(chase.from.leg)) entry.fail('what comes after it never ends.');
  if (chase.weathers.length === 0) entry.fail('its river is never high.');
  entry.range('the hours after rain', chase.after, 0, 12);
  entry.range('the speed of a chase', chase.speed, speed, 6);
  // Two seconds and more to see where the small ones go, on a phone too.
  entry.range('the time between stones', chase.every / chase.speed, 2, 5);
  entry.range('how far behind it begins', chase.lead, 8, chase.most);
  entry.range('what quick water wins', chase.gains, (chase.closes * chase.every) / chase.speed, 6);
  entry.range('what a stone costs', chase.loses, 0.5, 5);
  entry.range('the pay of a first', chase.pays.first, chase.pays.again, 15);
  for (const words of Object.values(chase.words)) entry.text('its words', words, LONGEST_LINE);
}
