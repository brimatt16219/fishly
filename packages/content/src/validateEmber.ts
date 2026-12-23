import type { BedRules } from './emberTypes.ts';
import { Entry, repeated } from './entry.ts';
import { type Content, RARITY_IDS } from './types.ts';

/** The checks of Glasswrack's kiln, Cinderbloom's bed and Kitehook's kite. `validate.ts` runs them with the rest. */
export function checkEmber(content: Content, problems: string[]): void {
  checkKiln(content, problems);
  checkBeds(content, problems);
  checkKite(content, problems);
}

const LONGEST_TALK_LINE = 120;

function checkKiln({ kiln, parts, baits, quests }: Content, problems: string[]): void {
  const entry = new Entry('The kiln', problems);
  const lists = [
    ['colors', kiln.colors],
    ['shapes', kiln.shapes],
    ['hearts', kiln.hearts],
  ] as const;
  for (const [name, list] of lists) {
    if (list.length === 0) entry.fail(`${name} is empty.`);
    if (repeated(list.map(({ id }) => id))) entry.fail(`two of its ${name} share an id.`);
    if (repeated(list.map((one) => one.name))) entry.fail(`two of its ${name} share a name.`);
  }
  // Everything that can go in has to do something, and only one thing: the player is shown what.
  const gives = (what: string, all: readonly { id: string }[], given: readonly string[]): void => {
    for (const { id } of all)
      if (!given.includes(id)) entry.fail(`the ${what} ${id} gives nothing.`);
    for (const id of given) {
      if (!all.some((one) => one.id === id)) entry.fail(`the ${what} ${id} does not exist.`);
    }
    const twice = repeated([...given]);
    if (twice !== undefined) entry.fail(`the ${what} ${twice} gives two things.`);
  };
  const given = kiln.shapes.flatMap((shape) => shape.parts);
  gives('part', parts, given);
  const inside = kiln.hearts.flatMap((heart) => heart.baits);
  gives('bait', baits, inside);
  entry.whole('price', kiln.price, 1, 1_000_000);
  entry.whole('coal.price', kiln.coal.price, 1, kiln.price - 1);
  if (!quests.some(({ id }) => id === kiln.coal.quest)) entry.fail('its coal is no quest.');
  entry.range('spot.reach', kiln.spot.reach, 1, 4);
}

/** The waters that hold one visitor each, for one player at a time: no cast has to find anything else there. */
export const bloomWaters = ({ flowers }: BedRules): string[] =>
  flowers.map(({ habitat }) => habitat);

function checkBeds(
  { beds, areas, fish, secrets, quests, rods }: Content,
  problems: string[],
): void {
  const entry = new Entry('The beds of Cinderbloom', problems);
  const waters = areas.find(({ id }) => id === beds.area)?.habitats.map(({ id }) => id) ?? [];
  for (const habitat of [beds.habitat, ...bloomWaters(beds)]) {
    if (!waters.includes(habitat)) entry.fail(`${habitat} is not a water of ${beds.area}.`);
  }
  if (repeated([beds.habitat, ...bloomWaters(beds)])) entry.fail('two of its waters are one.');
  if (!quests.some(({ id }) => id === beds.quest)) entry.fail('no quest clears it.');
  entry.text('shut', beds.shut, LONGEST_TALK_LINE);
  // A scale of any fish has to grow into something, and into one thing.
  const scales = beds.flowers.flatMap((flower) => flower.scales);
  if ([...scales].sort().join() !== [...RARITY_IDS].sort().join()) {
    entry.fail('every rarity has to grow into one flower.');
  }
  const weakest = Math.min(...rods.map(({ stats }) => stats.strength));
  let last = 0;
  for (const flower of beds.flowers) {
    const one = new Entry(`Flower "${flower.id}"`, problems);
    one.text('name', flower.name, 24);
    one.range('hours', flower.hours, 0.5, 48);
    if (flower.hours <= last) one.fail('it has to take longer than the one before it.');
    last = flower.hours;
    const callers = fish.filter(
      ({ id, area }) =>
        area === beds.area && secrets[id]?.habitats.includes(flower.habitat) === true,
    );
    const [caller] = callers;
    if (!caller || callers.length > 1) one.fail('exactly one fish has to come to it.');
    else if (caller.weight.min > weakest) one.fail('its fish is too heavy for the first rod.');
    else if (secrets[caller.id]?.habitats.length !== 1) one.fail('its fish lives elsewhere too.');
  }
}

function checkKite({ kite, areas, maps, quests }: Content, problems: string[]): void {
  const entry = new Entry('The kite', problems);
  const waters = areas.find(({ id }) => id === kite.area)?.habitats.map(({ id }) => id) ?? [];
  for (const { habitat, name } of kite.bands) {
    if (!waters.includes(habitat)) entry.fail(`${habitat} is not a water of ${kite.area}.`);
    entry.text('a name', name, 8);
  }
  if (repeated(kite.bands.map(({ habitat }) => habitat))) entry.fail('two layers are one water.');
  if (kite.bands[0]?.habitat !== kite.habitat || kite.bands[0]?.from !== 0) {
    entry.fail('its first layer has to begin at the cloud itself.');
  }
  const ends = [...kite.bands.slice(1).map(({ from }) => from), 1];
  let last = 0;
  // Each is wide enough for a thumb: a fifth of a second and more of the string.
  for (const end of ends) {
    if ((end - last) * kite.climbs < 0.35) entry.fail('one of its layers is too thin to stop in.');
    last = end;
  }
  if (!quests.some(({ id }) => id === kite.own)) entry.fail('its own kite is no quest.');
  entry.range('climbs', kite.climbs, 1, 5);
  for (const times of Object.values(kite.wind)) entry.range('wind', times, 0.5, 2);
  entry.range('out', kite.out, 2, 9);
  entry.range('hangs.least', kite.hangs.least, 0.2, kite.hangs.most - 1);
  if (!maps.some(({ pools }) => pools?.some(({ habitat }) => habitat === kite.habitat))) {
    entry.fail('its cloud is on no map.');
  }
}
