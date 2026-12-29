import { BERTH_VISITORS } from './berthVisitors.ts';
import { placeNamed } from './districts.ts';
import { Entry, repeated, show } from './entry.ts';
import { FESTIVAL_PAGE } from './festivals.ts';
import type { FestivalDeed, YearDay } from './festivalTypes.ts';
import type { Content } from './types.ts';

const LONGEST_WORDS = 90;
/** The days of each month, with 28 for February: a festival never begins or ends on the 29th. */
const MONTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31] as const;

/** Which day of a year without a leap day it is, from 0. */
const inYear = ({ month, day }: YearDay): number =>
  MONTHS.slice(0, month - 1).reduce((sum, days) => sum + days, 0) + day - 1;

/** What is done at one festival alone: its words fit, and what it brings is bait that exists. */
function checkDeed(deed: FestivalDeed, entry: Entry, baits: Content['baits'], lasts: number): void {
  entry.text('deed.name', deed.name, 30);
  entry.text('deed.goal', deed.goal, 70);
  const spots = deed.kind === 'pass' ? deed.seats : deed.doors;
  if (spots.length < 2) entry.fail('its deed has fewer than two spots.');
  if (repeated(spots.map(({ id }) => id))) entry.fail('two spots of its deed have one id.');
  for (const { says } of spots) entry.text('says', says, LONGEST_WORDS);
  if (deed.kind === 'doors') {
    if (deed.doors.length < lasts) entry.fail('it has more days than doors.');
  } else if (deed.kind === 'knocks') {
    for (const { where } of deed.doors) entry.text('where', where, 60);
    entry.whole('deed.least', deed.least, 1, 9);
    entry.whole('deed.most', deed.most, deed.least + 1, 9);
  } else {
    for (const { who } of deed.seats) entry.text('who', who, 70);
    for (const words of [deed.take, deed.give]) entry.text('its button', words, 24);
  }
  for (const bait of deed.kind === 'doors' ? deed.doors.map((one) => one.bait) : [deed.bait]) {
    if (!baits.some(({ id }) => id === bait.id)) entry.fail(`no bait is ${show(bait.id)}.`);
    entry.whole('the bait of its deed', bait.count, 1, 20);
  }
}

/** The festivals: days that are on the calendar, one at a time, and only things that exist. */
export function checkFestivals(content: Content, problems: string[]): void {
  const { festivals, fish, areas, aquarium, bobbers, looks, baits, festivalOdds, rods } = content;
  const all = new Entry('The festivals', problems);
  if (repeated(festivals.map(({ id }) => id))) all.fail('two of them have one id.');
  const weakest = Math.min(...rods.map(({ stats }) => stats.strength));
  const styles = Object.values(looks.styles).flat();
  const earnOf = (kind: string, id: string) =>
    (kind === 'decor' ? aquarium.decor : kind === 'bobber' ? bobbers : styles).find(
      (one) => one.id === id,
    )?.earn;
  // The guest berth holds one visitor at a time.
  const berth = new Set<number>();
  for (const { id, stays } of BERTH_VISITORS) {
    const entry = new Entry(`Visitor ${show(id)}`, problems);
    for (const { from, to } of stays) {
      const lasts = ((inYear(to) - inYear(from) + 365) % 365) + 1;
      entry.whole('its days', lasts, 7, 31);
      for (let i = 0; i < lasts; i++) {
        const day = (inYear(from) + i) % 365;
        if (berth.has(day)) entry.fail('somebody else has the berth on one of its days.');
        berth.add(day);
      }
    }
  }
  /** Every day of the year on which one is on, to see that no two are at once. */
  const taken = new Map<number, string>();
  for (const festival of festivals) {
    const { id, name, line, from, to, soon, stall, together, area } = festival;
    const entry = new Entry(`Festival ${show(id)}`, problems);
    entry.text('name', name, 30);
    entry.text('line', line, LONGEST_WORDS);
    entry.text('soon.line', soon.line, LONGEST_WORDS);
    entry.whole('soon.days', soon.days, 0, 14);
    entry.text('over', festival.over, LONGEST_WORDS);
    entry.text('where', festival.where, 40);
    entry.text('go', festival.go, 60);
    for (const at of [from, to]) {
      entry.whole('month', at.month, 1, 12);
      entry.whole('day', at.day, 1, MONTHS[at.month - 1] ?? 28);
    }
    const lasts = ((inYear(to) - inYear(from) + 365) % 365) + 1;
    entry.whole('its days', lasts, 7, 31);
    for (let i = 0; i < lasts; i++) {
      const day = (inYear(from) + i) % 365;
      const other = taken.get(day);
      if (other !== undefined && other !== id) entry.fail(`it is on together with ${show(other)}.`);
      taken.set(day, id);
    }
    const waters = areas.find((one) => one.id === area)?.habitats.map((one) => one.id) ?? [];
    for (const { fish: fishId, habitats } of festival.fish) {
      const species = fish.find((one) => one.id === fishId);
      if (species?.area !== FESTIVAL_PAGE) entry.fail(`${show(fishId)} is not on the page.`);
      if (species && !festivalOdds[species.rarity]) entry.fail(`${show(fishId)} has no odds.`);
      if (species && species.weight.min > weakest) {
        entry.fail(`${show(fishId)} is too heavy for the first rod.`);
      }
      if (habitats.length === 0) entry.fail(`${show(fishId)} bites nowhere.`);
      entry.choices('habitats', habitats, waters);
    }
    if (festival.deed) checkDeed(festival.deed, entry, baits, lasts);
    entry.text('stall.name', stall.name, 30);
    entry.text('stall.at', stall.at, 60);
    for (const words of stall.says) entry.text('stall.says', words, LONGEST_WORDS);
    for (const { kind, id: thing, price, says } of stall.wares) {
      entry.whole(`the price of ${show(thing)}`, price, 1, 100_000);
      if (says !== undefined) entry.text('says', says, LONGEST_WORDS);
      if (kind === 'rod' || kind === 'relic') entry.fail('it sells neither rods nor relics.');
      // Bait is bait. Everything else has to say that it comes from here.
      if (kind === 'bait') continue;
      const earn = earnOf(kind, thing);
      if (earn?.by !== 'festival' || earn.festival !== id || earn.thing !== thing) {
        entry.fail(`the ${kind} ${show(thing)} does not say that it comes from here.`);
      }
    }
    entry.text('together.goal', together.goal, 60);
    entry.text('together.load', together.load, 30);
    entry.text('together.give', together.give, 30);
    entry.text('together.empty', together.empty, 70);
    entry.text('together.done', together.done, LONGEST_WORDS);
    entry.whole('together.stages', together.stages, 2, 10);
    entry.whole('together.needs.least', together.needs.least, 1, 40);
    entry.whole('together.needs.most', together.needs.most, together.needs.least, 200);
    entry.whole('together.carries', together.carries, 1, 20);
    if (!baits.some((one) => one.id === together.thanks.bait.id)) {
      entry.fail('its thanks are in a bait that does not exist.');
    }
    let before = 0;
    for (const { day, kind, id: thing } of together.steps) {
      if (day <= before) entry.fail('its steps are out of order.');
      before = day;
      // Half of its days are enough for all of it.
      if (day > lasts / 2) entry.fail(`step ${day} asks for more than half of its days.`);
      const earn = earnOf(kind, thing);
      if (earn?.by !== 'festival' || earn.festival !== id || earn.thing !== thing) {
        entry.fail(`the ${kind} ${show(thing)} does not say that it comes from here.`);
      }
    }
  }
  const theirs = festivals.flatMap((festival) => festival.fish.map((one) => one.fish));
  for (const { id, area } of fish) {
    if (area === FESTIVAL_PAGE && !theirs.includes(id)) all.fail(`${show(id)} has no festival.`);
  }
  const given = festivals.flatMap(({ stall, together }) =>
    [...stall.wares, ...together.steps].map(({ id }) => id),
  );
  if (repeated(given)) all.fail('one thing comes in two ways.');
  for (const { id, earn } of [...aquarium.decor, ...bobbers, ...styles]) {
    if (earn?.by === 'festival' && !given.includes(id)) all.fail(`no festival gives ${show(id)}.`);
  }
}

/** What comes each day, what friends give, and the benches for two. */
export function checkDaily({ daily, baits, parts, sea }: Content, problems: string[]): void {
  const entry = new Entry('The seven gifts', problems);
  const { gifts, gift, treats, topLevel } = daily;
  if (gifts.length !== 7) entry.fail(`there are ${gifts.length} of them.`);
  gifts.forEach(({ coins, bait, parts: some = {} }, i) => {
    if (!coins && !bait && Object.keys(some).length === 0) entry.fail(`gift ${i + 1} is empty.`);
    if (bait && !baits.some(({ id }) => id === bait.id)) entry.fail(`no bait is "${bait.id}".`);
    for (const id of Object.keys(some)) {
      if (!parts.some((part) => part.id === id)) entry.fail(`no part is "${id}".`);
    }
  });
  entry.whole('topLevel', topLevel, 1, 1000);
  entry.whole('gift.friendDays', gift.friendDays, 7, 30);
  entry.whole('gift.mostBait', gift.mostBait, 1, 20);
  if (!baits.some(({ id }) => id === treats.bait.id)) entry.fail('its treat is no bait there is.');
  if (repeated(treats.spots.map(({ id }) => id))) entry.fail('two benches have one id.');
  for (const { place, x, z, says, name } of treats.spots) {
    const at = placeNamed(sea, place);
    if (!at) entry.fail(`a bench is on "${place}", which is no place in the sea.`);
    else if (Math.hypot(x, z) > at.radius) entry.fail(`a bench on "${place}" lies off it.`);
    entry.text('name', name, 40);
    entry.text('says', says, LONGEST_WORDS);
  }
}
