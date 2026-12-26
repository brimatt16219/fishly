import { Entry, show } from './entry.ts';
import { GREAT_PAGE } from './hunts.ts';
import type { GuestStop, Hunt } from './huntTypes.ts';
import { type Content, PLAIN_BEHAVIOURS } from './types.ts';

/** The page of the great fish, whose waters are the hunts. */
export const GREAT_AREA = GREAT_PAGE;

const LONGEST_NEWS = 110;
const LONGEST_NOTE = 130;
const LONGEST_LABEL = 14;
/** The rules for the form `each`: everybody hooks one of their own, on the usual reel. */
const FOR_EACH = ['lanterns', 'windows', 'candle', 'guest', 'robes', 'flight'];
/** What no news, page or title calls anything: there is always more to come. */
const NOT_SAID = /final|last boss|the end\b/i;

/** Checks the hunts, above all that everything about one is there and that nobody is shut out of it unpaid. */
export function checkHunts(content: Content, problems: string[]): void {
  const { hunts: rules, huntSecrets, fish, areas, rods, bosses } = content;
  const list = new Entry('Hunts', problems);
  const { minutes, notice } = rules.clock;
  list.whole('clock.minutes', minutes, 5, 60);
  list.range('clock.notice', notice, 30, minutes * 30);
  list.whole('most', rules.most, 1, 4);
  const waters = areas.find(({ id }) => id === GREAT_AREA)?.habitats ?? [];
  // What a fish turns into on the hook is a great fish as well, though none begins as one.
  const turned = rules.hunts.flatMap(({ thing }) => (thing.kind === 'flight' ? thing.stone : []));
  for (const { id } of waters) {
    if (!rules.hunts.some((hunt) => hunt.id === id) && !bosses.some((boss) => boss.id === id)) {
      list.fail(`${show(id)} is a water of no hunt.`);
    }
  }
  for (const species of fish) {
    if (species.area !== GREAT_AREA) continue;
    const isOf = (one: { fish?: string }): boolean => one.fish === species.id;
    if (!turned.includes(species.id) && !rules.hunts.some(isOf) && !bosses.some(isOf)) {
      list.fail(`${show(species.id)} is a great fish of no hunt.`);
    }
    // A Common or Uncommon one could one day be landed with no fight at all.
    if (content.book.quickReel.rarities.includes(species.rarity)) {
      list.fail(
        `${show(species.id)} is ${species.rarity}, which is landed unfought once mastered.`,
      );
    }
  }
  const seen = new Set<string>();
  for (const hunt of rules.hunts) {
    const entry = new Entry(`Hunt ${show(hunt.id)}`, problems);
    entry.id('id', hunt.id);
    if (seen.has(hunt.id)) entry.fail('it is there twice.');
    seen.add(hunt.id);
    if (!waters.some(({ id }) => id === hunt.id)) {
      entry.fail('it has no water in `fish/greatFish.ts`, so its fish could not be caught.');
    }
    const own = fish.find(({ id }) => id === hunt.fish);
    if (own?.area !== GREAT_AREA) entry.fail(`its fish ${show(hunt.fish)} is not a great fish.`);
    else if (!content.secrets[own.id]?.habitats.includes(hunt.id)) {
      entry.fail(`its fish ${show(own.id)} does not live in it.`);
    }
    checkWay(hunt, entry, minutes * 60 - notice);
    checkHuntWords(hunt, entry);
    const secret = huntSecrets[hunt.id];
    if (!secret) {
      entry.fail('it has no secret half.');
      continue;
    }
    entry.range('baseXp', secret.baseXp, 1, 100_000);
    if (hunt.form === 'each' && !secret.bites) entry.fail('it does not say how soon one bites.');
    if (hunt.form === 'together') {
      if (!secret.pull) entry.fail('it does not say how it pulls.');
      if (hunt.body.length === 0) entry.fail('it has no body to pull at.');
      if (secret.pull && !(secret.pull.tempo > 0 && secret.pull.tempo <= 0.8)) {
        entry.fail(`it has a tempo of ${secret.pull.tempo}: over 0.8 every line snaps.`);
      }
      if (secret.pull?.behaviours.includes('leaper')) entry.fail('nothing leaps on this line.');
      if (secret.pull?.behaviours.some((behaviour) => !PLAIN_BEHAVIOURS.includes(behaviour))) {
        entry.fail('it moves in a way that is only for a line of one.');
      }
    }
    // Whoever owns no rod for it must have something else to do there, and be paid for it.
    const weakest = Math.min(...rods.map(({ stats }) => stats.strength));
    const isShut = own !== undefined && own.weight.min > weakest;
    const { helped, gone } = hunt.pays;
    if (isShut && (!hunt.words.work || secret.works < 1 || helped.coins < 1 || helped.xp < 1)) {
      entry.fail('the weakest rod cannot hook it, and it has no other work that is paid.');
    }
    if (gone.coins > helped.coins || gone.xp > helped.xp) {
      entry.fail('it pays more when it gets away than when it is landed.');
    }
  }
  for (const id of Object.keys(huntSecrets)) {
    if (!seen.has(id)) problems.push(`Hunt secret ${show(id)}: no such hunt.`);
  }
}

function checkWay({ way, stays, begins, thing, form }: Hunt, entry: Entry, free: number): void {
  if (way.corners.length === 0) entry.fail('its way has no corner.');
  if (way.corners.length === 1 && way.speed !== 0) entry.fail('it moves, but has nowhere to go.');
  // The guest does not swim from isle to isle while anybody looks.
  if (way.corners.length > 1 && thing.kind !== 'guest') {
    entry.range('way.speed', way.speed, 0.2, 4);
  }
  if (way.heights && way.heights.length !== way.corners.length) {
    entry.fail('it does not have a height for each of its stops.');
  }
  if (begins.by === 'meter') {
    entry.whole('begins.catches', begins.catches, 20, 200);
    entry.whole('begins.eachMore', begins.eachMore, 5, begins.catches);
  }
  if (thing.kind === 'lamps') {
    if (!way.stops || thing.lamps.length !== way.corners.length) {
      entry.fail('it does not have a place to lie at for each lamp.');
    }
  }
  if (thing.kind === 'climbs' && (!way.stops || way.corners.length < 2)) {
    entry.fail('it has nowhere to climb to.');
  }
  if (thing.kind === 'guest') checkStops(thing.stops, way, entry);
  if (thing.kind === 'lure') entry.range('thing.gapes', thing.gapes, 15, stays / 4);
  entry.whole('stays', stays, 60, 900);
  if (begins.by === 'clock' && stays > free) {
    entry.fail(`it stays ${stays} s, but the next of the clock comes after ${free} s.`);
  }
  if (FOR_EACH.includes(thing.kind) !== (form === 'each')) {
    entry.fail(`${thing.kind} is not for the form \`${form}\`.`);
  }
  if (thing.kind === 'lanterns') {
    if (thing.least + thing.each * 19 < 20) entry.fail('it has too few lights for twenty players.');
  }
  if (thing.kind === 'robes') {
    if (thing.least + thing.each * 19 < 20) entry.fail('it has too few robes for twenty players.');
    if (thing.drum.slack * 2 >= thing.drum.every) entry.fail('any moment is in step with it.');
    entry.whole('thing.steps', thing.steps, 1, 12);
  }
  if (thing.kind === 'depths') {
    entry.whole('thing.marks', thing.marks.length, 3, 6);
    entry.range('thing.lies', thing.lies, thing.runs * thing.marks.length * 4, stays / 6);
    if (thing.marks.some(({ metres }, i) => metres <= (thing.marks[i - 1]?.metres ?? 0))) {
      entry.fail('its marks do not go down.');
    }
  }

  if (thing.kind === 'flight') {
    if (thing.least + thing.each * 19 < 20) entry.fail('it has too few rays for twenty players.');
    if (thing.shore.length < 2) entry.fail('it has no shore to come down on.');
    entry.range('thing.cools', thing.cools, 12, 60);
    if (thing.glides + thing.follows > stays / 3) entry.fail('it falls for most of its stay.');
  }
  if (thing.kind === 'quarrel') {
    entry.range('thing.apart', thing.apart, 0.1, 0.4);
    entry.range('thing.alone', thing.alone, thing.apart, 0.5);
    if (thing.gives >= thing.apart) entry.fail('a bite gives back more than one may fall behind.');
    if (thing.deaf <= thing.hush) entry.fail('scolding would keep them good for ever.');
  }
  if (thing.kind === 'sides') {
    if (thing.warns + thing.rolls > thing.every / 2) entry.fail('it does little but roll.');
    entry.whole('thing.eachMore', thing.eachMore, 3, 10);
  }
  if (thing.kind === 'nibbles') {
    if (!way.stops || way.corners.length < 2) entry.fail('it has no lines to go between.');
    const [least, most] = thing.twitches;
    entry.whole('the twitches', least, 1, 6);
    entry.whole('the twitches', most, least, 6);
    // Whoever sees a twitch and presses must not find that it was a bite by then.
    entry.range('thing.gap', thing.gap[0], thing.twitch + 1, thing.gap[1]);
    entry.range('thing.bite', thing.bite, 1, 3);
    entry.range('thing.holds', thing.holds, 8, thing.most);
    entry.range('thing.most', thing.most, thing.holds, 40);
  }
  if (thing.kind === 'leads') {
    entry.whole('thing.eachMore', thing.eachMore, 3, 10);
    entry.range('thing.minds', thing.minds, 2, 10);
    entry.range('thing.swings', thing.swings, 0.002, 0.03);
    const marks = [0, ...thing.turns, 1];
    if (marks.some((mark, i) => i > 0 && mark - (marks[i - 1] ?? 0) < 0.1)) {
      entry.fail('it is to be turned again before anybody could be on its other side.');
    }
  }
  if (thing.kind === 'windows') {
    for (const side of [1, -1]) {
      const count = thing.windows.filter(([across]) => Math.sign(across) === side).length;
      if (count <= thing.lit) entry.fail('it has a side without a dark window to change to.');
    }
  }
  if (thing.kind === 'ropes' && thing.holds <= thing.warns) {
    entry.fail('a rope hauled as it begins to lean would not hold until it does.');
  }
  if (thing.kind === 'strikes') {
    entry.range('thing.warns', thing.warns, 2.4, thing.every / 3);
    entry.whole('thing.marks', thing.marks, 2, 5);
    entry.range('thing.helps', thing.helps, 0.005, 0.03);
  }
  if (thing.kind === 'gulps' && thing.slowest > thing.falls)
    entry.fail('a full mouth is no slower.');
  if (thing.kind === 'yawn') {
    if (thing.soonest <= thing.draws) entry.fail('nobody could see its next yawn coming.');
    entry.range('thing.wakes', thing.wakes, 0.1, 0.95);
  }
  if (thing.kind === 'meetings' && thing.hums.slack * 2 >= thing.hums.every) {
    entry.fail('any moment is the right one to answer its hum.');
  }
}

function checkStops(stops: readonly GuestStop[], way: Hunt['way'], entry: Entry): void {
  const count = stops.reduce((sum, { spots }) => sum + spots.length, 0);
  if (!way.stops || way.speed !== 0 || count !== way.corners.length) {
    entry.fail('its way is not made of the spots of its stops.');
  }
  for (const { as, spots, where, news, near } of stops) {
    const needs = as === 'mirror' ? 2 : as === 'hops' ? 3 : 1;
    if (spots.length !== needs) entry.fail(`${as} needs ${needs} spots.`);
    entry.text('stops.where', where, 28);
    entry.text('stops.news', news, LONGEST_NEWS);
    entry.text('stops.near', near, LONGEST_NOTE);
  }
}

function checkHuntWords({ name, words }: Hunt, entry: Entry): void {
  entry.text('name', name, 24);
  entry.text('words.where', words.where, 28);
  entry.text('words.news', words.news, LONGEST_NEWS);
  entry.text('words.unknown', words.unknown, 24);
  entry.text('words.near', words.near, LONGEST_NOTE);
  entry.text('words.weak', words.weak, LONGEST_NOTE);
  entry.text('words.gone', words.gone, LONGEST_NEWS);
  entry.text('words.landed', words.landed, LONGEST_NEWS);
  if (words.work !== undefined) entry.text('words.work', words.work, LONGEST_LABEL);
  if (words.book.length === 0) entry.fail('its page has nothing to say.');
  for (const line of words.book) entry.text('words.book', line, LONGEST_NOTE);
  // The news says where and that there is something, never what.
  if (words.news.includes(name)) entry.fail('its news names it.');
  for (const line of [words.news, words.gone, words.landed, ...words.book]) {
    if (NOT_SAID.test(line)) entry.fail(`${show(line)} sounds as if nothing came after it.`);
  }
}
