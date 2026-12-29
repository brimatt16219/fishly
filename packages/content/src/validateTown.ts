import { placeNamed } from './districts.ts';
import { Entry, repeated, show } from './entry.ts';
import { INSIDE_ROOMS } from './insides/index.ts';
import { TOWN_IDS } from './postTypes.ts';
import { WALKER_ACTS, type Walker, type WalkerStretch } from './townTypes.ts';
import type { Content } from './types.ts';

/** Longest line in a talk, as `validate.ts` holds every other line to. */
const LONGEST_LINE = 110;
/** Nobody of the towns goes slower or faster than this, in metres a second. */
const PACE = [0.5, 3] as const;
const SIZE = [0.5, 1.2] as const;

/** The checks of inns, of those who know it all, and of whoever goes about their day. */
export function checkTowns(content: Content, problems: string[]): void {
  const { inns, camps, knowers, walkers, followers, townsfolk, sea } = content;
  const isPerson = (id: string): boolean => townsfolk.people.some((one) => one.id === id);
  const all = new Entry('The inns', problems);
  if (inns.map(({ town }) => town).join() !== TOWN_IDS.join()) {
    all.fail('there has to be one in every large town, in the order of TOWN_IDS.');
  }
  const beds = repeated([...inns, ...camps].map(({ id }) => id));
  if (beds) all.fail(`two are called ${show(beds)}, and one bed is mistaken for the other.`);
  for (const { town, name, person, wakes, gives, has } of [...inns, ...camps]) {
    const entry = new Entry(`Inn ${show(name)}`, problems);
    entry.text('name', name, 30);
    entry.text('gives', gives, LONGEST_LINE);
    entry.text('has', has, LONGEST_LINE);
    if (!isPerson(person))
      entry.fail(`is kept by ${show(person)}, who is not one of the townsfolk.`);
    const place = placeNamed(sea, town);
    // Out in the town, or in one of the rooms that belong to it.
    const isInside = INSIDE_ROOMS.some(
      ({ inside, sea: room }) =>
        inside.of === town && Math.hypot(wakes.x - room.x, wakes.z - room.z) <= room.radius,
    );
    const isIn = place && Math.hypot(wakes.x - place.x, wakes.z - place.z) <= place.radius;
    if (!isIn && !isInside) {
      entry.fail('whoever sleeps there would not wake in its town.');
    }
  }
  for (const { person, town, dangers, left, price, empty } of knowers) {
    const entry = new Entry(`${show(person)} who knows it all`, problems);
    entry.oneOf('town', town, TOWN_IDS);
    if (!isPerson(person)) entry.fail('is not one of the townsfolk.');
    if (dangers[0].until) entry.fail('their first danger is always said, and has an `until`.');
    for (const { line } of dangers) entry.text('a danger', line, LONGEST_LINE);
    for (const line of [left.some, left.none, price, empty]) {
      entry.text('what they say', line, LONGEST_LINE);
    }
    if (!price.includes('{fish}') || !price.includes('{coins}')) {
      entry.fail('a price names neither the fish nor the coins.');
    }
  }
  for (const walker of walkers) {
    const entry = new Entry(`Walker ${show(walker.id)}`, problems);
    checkWalker(entry, walker, content);
  }
  for (const { id, town, after, lags } of followers) {
    const entry = new Entry(`Follower ${show(id)}`, problems);
    const whom = walkers.find((one) => one.id === after);
    if (whom?.town !== town) entry.fail(`follows ${show(after)}, who walks nowhere there.`);
    checkHours(entry, lags);
  }
  const twice = repeated([...walkers, ...followers].map(({ id }) => id));
  if (twice) all.fail(`two who go about their day are called ${show(twice)}.`);
}

function checkHours(entry: Entry, list: readonly { from: number }[]): void {
  if (list.length === 0) entry.fail('has no hours at all.');
  list.forEach(({ from }, i) => {
    entry.range('from', from, 0, 24);
    if (i > 0 && from <= (list[i - 1]?.from ?? 0)) entry.fail('its hours are out of order.');
  });
}

function checkWalker(entry: Entry, walker: Walker, { looks }: Content): void {
  const { town, day, speed, size = 1, look, model } = walker;
  entry.oneOf('town', town, TOWN_IDS);
  entry.range('speed', speed, ...PACE);
  entry.range('size', size, ...SIZE);
  if ((look === undefined) === (model === undefined))
    entry.fail('needs a look or a model, not both.');
  for (const [part, styles] of Object.entries(looks.styles)) {
    const worn = look?.[part as keyof typeof looks.styles];
    if (worn !== undefined && !styles.some(({ id }) => id === worn)) {
      entry.fail(`wears ${show(worn)} as ${part}, which nobody can.`);
    }
  }
  checkHours(entry, day);
  if (!day.some(({ there }) => there && there.length > 0)) entry.fail('never goes anywhere.');
  day.forEach((stretch, i) => {
    const until = day[i + 1]?.from ?? (day[0]?.from ?? 0) + 24;
    checkStretch(entry, stretch, until - stretch.from);
  });
}

function checkStretch(
  entry: Entry,
  { from, round = [], rests, away }: WalkerStretch,
  hours: number,
): void {
  if (away && round.length > 0) entry.fail(`is away from ${from}, and goes round all the same.`);
  // They have to come to a stop somewhere, or nobody could see what they are at.
  if (hours <= 0) entry.fail(`has no time from ${from}.`);
  for (const leg of round) {
    if ('to' in leg) continue;
    entry.oneOf('act', leg.act, WALKER_ACTS);
    entry.range('seconds', leg.seconds, 0.5, 600);
  }
  if (rests) entry.oneOf('rests.act', rests.act, WALKER_ACTS);
}
