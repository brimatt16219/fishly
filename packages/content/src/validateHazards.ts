import { placeNamed } from './districts.ts';
import { Entry, repeated } from './entry.ts';
import { HAZARD_KINDS } from './hazardTypes.ts';
import type { Content } from './types.ts';

/** The longest thing said at a line or by a shrine, in letters: three rows on a phone. */
const LONGEST = 110;

/** Cold, storm and depth: grades without a gap, gear that is a thing to own, and a way to every piece that is asked for. */
export function checkHazards(content: Content, problems: string[]): void {
  const { hazards, keyThings, recipes, quests, sea, bird } = content;
  const { gear, zones, shops, kinds, wakes } = hazards;
  const list = new Entry('Hazards', problems);
  list.range('holdsOut', hazards.holdsOut, 5, 60);
  list.whole('steps', hazards.steps, 1, 5);
  list.range('passes', hazards.passes, 1, hazards.holdsOut);
  const twice = repeated(gear.map(({ id }) => id));
  if (twice) list.fail(`the gear "${twice}" is there twice.`);
  for (const kind of HAZARD_KINDS) {
    const { line, out, noCast } = kinds[kind];
    for (const words of [line, out, noCast]) list.text(kind, words, LONGEST);
    const grades = gear.filter(({ against }) => against === kind);
    grades.forEach(({ id, grade, price }, i) => {
      if (grade !== i + 1) list.fail(`the grades of ${kind} do not go up by one at "${id}".`);
      if (i > 0 && price <= (grades[i - 1]?.price ?? 0)) list.fail(`"${id}" costs too little.`);
    });
  }
  for (const { id, name, description, price, way, picked } of gear) {
    const entry = new Entry(`Gear "${id}"`, problems);
    entry.id('id', id);
    entry.text('name', name, 24);
    entry.text('description', description, 90);
    if (picked) {
      if (price !== 0 || way) entry.fail('it is picked, and so neither sold nor made.');
      if (picked.spots.length === 0) entry.fail('it grows nowhere.');
      entry.range('picked.reach', picked.reach, 0.5, 4);
      entry.range('picked.from', picked.from, 0, 24);
      entry.range('picked.to', picked.to, 0, 24);
      entry.text('picked.where', picked.where, 40);
      if (keyThings.some((one) => one.id === id)) entry.fail('it wilts, and is no key thing.');
      continue;
    }
    entry.whole('price', price, 1, 100_000_000);
    if (!keyThings.some((one) => one.id === id)) entry.fail('it is no key thing.');
    const made = recipes.some(({ makes }) => makes.kind === 'key' && makes.id === id);
    if (
      way?.by === 'made' &&
      !recipes.some((one) => one.id === way.recipe && one.makes.id === id)
    ) {
      entry.fail(`its recipe "${way.recipe}" does not make it.`);
    }
    if (made && way?.by !== 'made') entry.fail('a recipe makes it, but its way does not say so.');
    if (way?.by === 'quest' && quests.find((one) => one.id === way.quest)?.prize.gear !== id) {
      entry.fail(`its quest "${way.quest}" does not give it.`);
    }
  }
  for (const { id, prize } of quests) {
    if (prize.gear !== undefined && ![...gear, bird].some((one) => one.id === prize.gear)) {
      list.fail(`the quest "${id}" gives the gear "${prize.gear}", which does not exist.`);
    }
  }
  const sold = shops.flatMap(({ sells }) => sells);
  for (const id of sold) if (!gear.some((one) => one.id === id)) list.fail(`no gear is "${id}".`);
  for (const { place, kind, grade, outline } of zones) {
    const entry = new Entry(`Hazard of "${place}"`, problems);
    if (!placeNamed(sea, place)) entry.fail('there is no such place.');
    if (outline.length < 3) entry.fail('its outline is no outline.');
    const guard = gear.find((one) => one.against === kind && one.grade === grade);
    if (!guard) entry.fail(`nothing guards against ${kind} of grade ${grade}.`);
    // Whoever is told that they need it is told where to get it.
    else if (!guard.picked && !sold.includes(guard.id))
      entry.fail(`"${guard.id}" is sold nowhere.`);
  }
  if (wakes.length === 0) list.fail('there is no shrine to wake at.');
}
