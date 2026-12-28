import { Entry, repeated, show } from './entry.ts';
import type { GearGives } from './gearTypes.ts';
import type { PetKind } from './petTypes.ts';
import { type Content, TIMES_OF_DAY } from './types.ts';

/** Letters to a line of the window, three lines of which show, and to what is said over the game. */
const LONGEST_LINE = 96;

/**
 * The most an animal may give of each thing, at its last level. All of it is small, so
 * that nobody has to have one and nobody has to swap the dearest for the best. What is
 * not here an animal may not give: no luck, no coats, nothing Shiny or Blessed.
 */
const MOST: Readonly<Record<string, number>> = {
  'stats.lure': 5,
  'stats.calm': 3,
  'stats.control': 3,
  'when.stats.lure': 8,
  'when.stats.calm': 8,
  'when.stats.control': 6,
  'reel.start': 0.05,
  'reel.slack': 1.25,
  nap: 0.5,
  xp: 1.03,
  parts: 1.1,
  outOfHours: 1.25,
  'bait.kept': 0.1,
  'bait.stronger': 1,
};

/** Every number in what something gives, by the way to it. */
function numbersOf(value: unknown, path = ''): [path: string, value: number][] {
  if (typeof value === 'number') return [[path, value]];
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return [];
  return Object.entries(value).flatMap(([key, one]) =>
    numbersOf(one, path === '' ? key : `${path}.${key}`),
  );
}

function checkGives(entry: Entry, { first, last }: { first: GearGives; last: GearGives }): void {
  const before = new Map(numbersOf(first));
  const after = numbersOf(last);
  if (after.length === 0) entry.fail('gives nothing.');
  if (before.size !== after.length) entry.fail('gives other things at first than at last.');
  for (const [path, value] of after) {
    const most = MOST[path];
    const least = before.get(path);
    if (most === undefined) entry.fail(`gives ${path}, which no animal may.`);
    else if (value > most) entry.fail(`gives ${path} of ${value} but the most is ${most}.`);
    if (least === undefined || least > value) entry.fail(`gives less ${path} as it grows.`);
  }
}

function checkMeeting(entry: Entry, { meets, eats, id }: PetKind, content: Content): void {
  const { spots, time, reach, asks } = meets;
  entry.range('meets.reach', reach, 2, asks.by === 'boat' ? 14 : 4);
  if (time) entry.choices('meets.time', time, TIMES_OF_DAY);
  const goes = asks.by === 'leads';
  if (asks.by === 'tale') {
    if (!content.quests.some((one) => one.id === asks.quest)) {
      entry.fail(`comes along after ${asks.quest}, which is not a quest.`);
    }
    if (spots.length > 0) entry.fail('is met in its tale, and waits nowhere.');
  } else if (goes ? spots.length < 2 : spots.length !== 1 && spots.length !== TIMES_OF_DAY.length) {
    entry.fail('needs one spot, one for each time of day, or a way of two or more to lead along.');
  }
  if ('seconds' in asks) entry.range('meets.asks.seconds', asks.seconds, 2, 20);
  if (asks.by === 'emote') {
    entry.oneOf(
      'meets.asks.emote',
      asks.emote,
      // One that everybody has.
      content.social.emotes.flatMap((one) => (one.earn || one.apart ? [] : one.id)),
    );
  }
  if (!eats.fish && !eats.bait) entry.fail('eats nothing.');
  if (eats.fish) {
    const { area, most } = eats.fish;
    // Easy to come by: three Common kinds or more that are small enough in the middle.
    const fits = content.fish.filter(
      (fish) =>
        fish.area === area &&
        fish.rarity === 'common' &&
        ((fish.weight.min + fish.weight.max) / 2) * 1000 <= most,
    );
    if (fits.length < 2) entry.fail(`eats fish of ${area} of which there are too few so small.`);
  }
  for (const bait of eats.bait ?? []) {
    if (!content.baits.some((one) => one.id === bait)) {
      entry.fail(`eats ${show(bait)}, which is no bait of ${id}.`);
    }
  }
}

/** The checks of the animals won by kindness. `validate.ts` runs them with the rest. */
export function checkPets(content: Content, problems: string[]): void {
  const { kinds, hats, levels, grows, restHours, longestName, strokeReach } = content.pets;
  const rules = new Entry('The animals', problems);
  const again = repeated(kinds.map(({ id }) => id)) ?? repeated(hats.map(({ id }) => id));
  if (again !== undefined) rules.fail(`${show(again)} is there twice.`);
  rules.range('restHours', restHours, 4, 20);
  rules.whole('longestName', longestName, 6, 16);
  rules.range('strokeReach', strokeReach, 2, 8);
  rules.whole('grows.fish', grows.fish, 1, 5);
  rules.whole('grows.meal', grows.meal, 1, 50);
  if (levels[0] !== 0 || levels.some((need, i) => i > 0 && need <= (levels[i - 1] ?? 0))) {
    rules.fail('their levels must begin at 0 and each need more than the last.');
  }
  for (const kind of kinds) {
    const entry = new Entry(`Animal ${show(kind.id)}`, problems);
    entry.id('id', kind.id);
    entry.text('name', kind.name, 16);
    entry.text('tells', kind.tells, LONGEST_LINE);
    entry.text('clue', kind.clue, LONGEST_LINE);
    entry.text('meets.shy', kind.meets.shy, LONGEST_LINE);
    entry.text('meets.met', kind.meets.met, LONGEST_LINE);
    entry.text('won', kind.won, LONGEST_LINE);
    entry.text('eats.words', kind.eats.words, 48);
    // Several real visits, and not so many that it is a chore.
    entry.whole('visits', kind.visits, 3, 6);
    checkMeeting(entry, kind, content);
    checkGives(entry, kind.gives);
  }
  if (hats[0]?.earn) rules.fail('the first hat must need nothing.');
  for (const { id, name } of hats) {
    const entry = new Entry(`Animal's hat ${show(id)}`, problems);
    entry.id('id', id);
    entry.text('name', name, 16);
  }
}
