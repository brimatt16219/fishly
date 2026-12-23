import { Entry, repeated } from './entry.ts';
import type { GearGives } from './gearTypes.ts';
import type { Content } from './types.ts';

/** The checks of what gear gives and what a player gathers. `validate.ts` runs them with the rest. */
export function checkGear(content: Content, problems: string[]): void {
  checkStock(content, problems);
  const giving = [
    ...content.rods.map(({ id, gives }) => ({ name: `Rod "${id}"`, gives })),
    ...content.charms.map(({ id, gives }) => ({ name: `Charm "${id}"`, gives })),
  ];
  for (const { name, gives } of giving) {
    if (gives) checkGives(new Entry(name, problems), gives, content);
  }
}

const LONGEST_NAME = 24;
const LONGEST_DESCRIPTION = 90;

// ---------------------------------------------------------------- what gear gives

/** The least and most each thing gear gives may be. 1 or 0 changes nothing, so it is never written. */
const LIMITS = {
  strength: [1.1, 20],
  heavier: [0.5, 3],
  giants: [1.1, 4],
  coats: [1.1, 3],
  shiny: [1.1, 3],
  blessed: [1.1, 3],
  xp: [0.5, 2],
  second: [0.01, 0.25],
  nap: [0.5, 3],
  parts: [1.1, 2],
  outOfHours: [1.1, 2],
  shoal: [0.2, 0.6],
  stir: [1.1, 2],
} as const;
const REEL_LIMITS = { fill: [0.5, 2], start: [0.01, 0.3], drain: [0.3, 1], slack: [1, 3] } as const;

/** What a rod, a charm or an enchant gives: every number within its limits, and nothing empty. */
export function checkGives(
  entry: Entry,
  gives: GearGives,
  { variants, areas }: Pick<Content, 'variants' | 'areas'>,
): void {
  if (Object.keys(gives).length === 0) entry.fail('gives nothing.');
  for (const [name, [least, most]] of Object.entries(LIMITS)) {
    const value = gives[name as keyof typeof LIMITS];
    if (value !== undefined) entry.range(`gives.${name}`, value, least, most);
  }
  for (const [name, [least, most]] of Object.entries(REEL_LIMITS)) {
    const value = gives.reel?.[name as keyof typeof REEL_LIMITS];
    if (value !== undefined) entry.range(`gives.reel.${name}`, value, least, most);
  }
  if (gives.strike) {
    entry.range('gives.strike.chance', gives.strike.chance, 0.05, 1);
    // A share of the fight would make the longest fights, for the rarest fish, the shortest.
    entry.range('gives.strike.seconds', gives.strike.seconds, 0.2, 1);
  }
  if (gives.hold) {
    entry.range('gives.hold.chance', gives.hold.chance, 0.05, 0.6);
    entry.range('gives.hold.seconds', gives.hold.seconds, 0.5, 3);
  }
  if (gives.coat) {
    const coats = variants.coats.map(({ id }) => id);
    entry.oneOf('gives.coat.id', gives.coat.id, coats);
    entry.range('gives.coat.chance', gives.coat.chance, 0.01, 0.2);
  }
  if (gives.bait) {
    entry.range('gives.bait.kept', gives.bait.kept, 0, 0.5);
    entry.range('gives.bait.stronger', gives.bait.stronger, 1, 1.5);
  }
  const { when } = gives;
  if (when && !when.time && !when.weather && !when.area) {
    entry.fail('gives.when never says when.');
  }
  if (when?.area) {
    const ids = areas.map(({ id }) => id);
    entry.oneOf('gives.when.area', when.area, ids);
  }
}

// ---------------------------------------------------------------- the pouch

/** The table `stock` holds this many of one thing. */
const MOST_HELD = 999;

function checkStock({ parts, relics, stock, fish, areas }: Content, problems: string[]): void {
  const areaIds = areas.map(({ id }) => id);
  const list = new Entry('Pouch', problems);
  list.whole('most', stock.most, 1, MOST_HELD);
  list.whole('sureAfter', stock.sureAfter, 1, 10);
  const all = [...parts, ...relics];
  const twice = repeated(all.map(({ id }) => id));
  if (twice) list.fail(`"${twice}" is the id of two things.`);
  const twiceName = repeated(all.map(({ name }) => name));
  if (twiceName) list.fail(`two things are both named "${twiceName}".`);
  for (const one of all) {
    const entry = new Entry(`Pouch thing "${one.id}"`, problems);
    entry.id('id', one.id);
    entry.text('name', one.name, LONGEST_NAME);
    entry.text('description', one.description, LONGEST_DESCRIPTION);
  }
  for (const part of parts) {
    const entry = new Entry(`Part "${part.id}"`, problems);
    entry.oneOf('area', part.area, areaIds);
    const { from } = part;
    if (from.by === 'boss') {
      entry.whole('from.count', from.count, 1, 5);
      if (part.worth !== 0) entry.fail('stands for a win and is never traded, so its worth is 0.');
      continue;
    }
    entry.whole('from.every', from.every, 2, 200);
    // Without a number, 999 of them would count as nothing in a trade.
    entry.whole('worth', part.worth, 1, 100_000);
    if (from.by === 'area') {
      if (!fish.some(({ area }) => area === part.area)) {
        entry.fail(`comes beside fish of ${part.area}, which has none.`);
      }
      continue;
    }
    if (from.fish.length < 2) {
      entry.fail('needs at least two fish, so that one empty water does not stop it.');
    }
    const carriers = from.fish.map((id) => fish.find((one) => one.id === id));
    carriers.forEach((species, index) => {
      if (!species) entry.fail(`names the fish "${from.fish[index]}", which does not exist.`);
      else if (species.area !== part.area) {
        entry.fail(`names ${species.id}, which lives in ${species.area}.`);
      }
    });
    if (carriers.every((one) => one?.rarity === 'legendary' || one?.rarity === 'mythic')) {
      entry.fail('comes only from Legendary and Mythic fish.');
    }
  }
  for (const relic of relics) {
    const entry = new Entry(`Relic "${relic.id}"`, problems);
    entry.whole('drop.every', relic.drop.every, 100, 20_000);
    if (relic.sold && relic.sold.price < 1_000) entry.fail('is sold for less than it is worth.');
  }
  const plainOf = (area: string) =>
    parts.filter(
      ({ area: at, from }) => at === area && from.by === 'area' && from.every <= stock.rare,
    );
  for (const area of new Set(parts.map((part) => part.area))) {
    const { length } = plainOf(area);
    if (length < 2) list.fail(`${area} has ${length} plain parts and needs two, for prizes.`);
  }
  const plain = relics.find(({ pool }) => pool === 'plain');
  if (!plain?.sold) {
    list.fail('the plain relic must be for sale: nobody waits on luck for a first enchant.');
  }
  if (relics.some(({ drop }) => drop.every < (plain?.drop.every ?? 0))) {
    list.fail('the plain relic must be the commonest.');
  }
  if (!relics.some(({ id }) => id === stock.chestRelic.relic)) {
    list.fail('the relic in the chests does not exist.');
  }
  list.whole('chestRelic.chests', stock.chestRelic.chests, 1, 1_000);
  list.whole('chestParts.count', stock.chestParts.count, 0, 10);
  if (plainOf(stock.chestParts.area).length === 0) {
    list.fail(`chests hold parts of ${stock.chestParts.area}, which has none.`);
  }
}
