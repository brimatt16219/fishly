import { Entry, repeated } from './entry.ts';
import type { EnchantPool, GearGives } from './gearTypes.ts';
import type { Content, FloorRect } from './types.ts';
import { checkGives } from './validateGear.ts';

/** The checks of the altar, its enchants and the Tide Table. `validate.ts` runs them with the rest. */
export function checkAltarAndWeek(content: Content, problems: string[]): void {
  checkEnchants(content, problems);
  checkAltar(content, problems);
  checkWeek(content, problems);
}

/** The longest line for what an enchant does, which is one or two lines on a phone. */
const LONGEST_WORDS = 60;
const LONGEST_COST = 24;
const LONGEST_NAME = 24;
const LONGEST_TALK_LINE = 120;
/** How many enchants the owner decided on for each relic. */
const POOL_SIZES: Record<EnchantPool, number> = {
  plain: 29,
  strong: 8,
  bargain: 7,
  second: 8,
  unwritten: 8,
};

// ---------------------------------------------------------------- enchants

const numbersIn = (words: string): string[] => words.match(/\d+(?:\.\d+)?/g) ?? [];

/** Every number that a line about these gains may show, as it would be written. */
function numbersOf(gives: GearGives): Set<string> {
  const out = new Set<string>();
  const add = (value: number): void => {
    for (const shown of [value, value * 100, (value - 1) * 100, (1 - value) * 100]) {
      out.add(String(Number(Math.abs(shown).toFixed(1))));
    }
  };
  const walk = (value: unknown): void => {
    if (typeof value === 'number') add(value);
    else if (value && typeof value === 'object') Object.values(value).forEach(walk);
  };
  walk(gives);
  if (gives.streak) add(gives.streak.lure * gives.streak.most);
  return out;
}

function checkEnchants(content: Content, problems: string[]): void {
  const { enchants, rods } = content;
  const list = new Entry('Enchants', problems);
  const twice = repeated(enchants.map(({ id }) => id));
  if (twice) list.fail(`"${twice}" is there twice.`);
  const twiceName = repeated(enchants.map(({ name }) => name));
  if (twiceName) list.fail(`two are both named "${twiceName}".`);
  for (const [pool, size] of Object.entries(POOL_SIZES)) {
    const count = enchants.filter((one) => one.pool === pool).length;
    if (count !== size)
      list.fail(`the ${pool} pool has ${count} but the owner decided on ${size}.`);
  }
  for (const one of enchants) {
    const entry = new Entry(`Enchant "${one.id}"`, problems);
    entry.id('id', one.id);
    entry.text('name', one.name, LONGEST_NAME);
    entry.text('words', one.words, LONGEST_WORDS);
    checkGives(entry, one.gives, content);
    if ((one.pool === 'bargain') !== (one.cost !== undefined)) {
      entry.fail('only the ones from the bargain pool have a cost, and all of those.');
    }
    if (one.cost) entry.text('cost', one.cost, LONGEST_COST);
    const { when: _when, ...always } = one.gives;
    if (Object.keys(always).length === 0) entry.fail('does nothing outside its hours, and must.');
    if (one.gives.stir && Object.keys(one.gives).length === 1) {
      entry.fail('does nothing without a boss, and must.');
    }
    const real = numbersOf(one.gives);
    const said = `${one.words} ${one.cost ?? ''}`;
    for (const shown of numbersIn(said)) {
      // How much heavier fish come is a figure from the balance tools, which test it.
      const about = one.gives.heavier && new RegExp(`(about|Fish) ${shown}%`).test(said);
      if (!real.has(shown) && !about) {
        entry.fail(`its words say ${shown}, which none of its numbers is.`);
      }
    }
    for (const rod of rods) {
      const { luck = 0, control = 0, calm = 0 } = one.gives.stats ?? {};
      if (rod.stats.luck + luck <= -100) entry.fail(`leaves ${rod.id} with no luck at all.`);
      if (rod.stats.control + control < -50 || rod.stats.calm + calm < -50) {
        entry.fail(`leaves ${rod.id} past holding.`);
      }
    }
  }
}

// ---------------------------------------------------------------- the altar

const holds = ([minX, minZ, maxX, maxZ]: FloorRect, x: number, z: number, inset: number): boolean =>
  x >= minX + inset && x <= maxX - inset && z >= minZ + inset && z <= maxZ - inset;

function checkAltar({ altar, relics, levels, keyThings, townsfolk }: Content, problems: string[]) {
  const entry = new Entry('Altar', problems);
  const { grotto, awake, lantern } = altar;
  entry.whole('level', altar.level, 1, levels.cap);
  entry.whole('candle', altar.candle, 1, 10_000);
  entry.whole('lantern.price', lantern.price, altar.candle * 10, 10_000_000);
  if (!keyThings.some(({ id }) => id === lantern.id)) entry.fail('its lantern is no key thing.');
  if (!(awake.to < awake.from)) entry.fail('must be awake over midnight.');
  entry.range('awake.from', awake.from, 12, 24);
  entry.range('awake.to', awake.to, 0, 12);
  const gift = relics.find(({ id }) => id === altar.gift);
  if (!gift) entry.fail('gives a relic that does not exist.');
  else if (gift.level > altar.level) entry.fail('gives a relic that cannot be used yet.');
  for (const relic of relics) {
    if (relic.onlyAtTable && relic.sold) entry.fail(`sells ${relic.id}, which nobody may.`);
    if (relic.level < altar.level) entry.fail(`takes ${relic.id} below its own level.`);
  }
  for (const [what, { x, z }] of Object.entries({
    entrance: grotto.entrance,
    keeper: grotto.keeper,
    stone: grotto.stone,
  })) {
    if (!holds(grotto.floor, x, z, 0.5)) entry.fail(`its ${what} is off the floor.`);
  }
  if (!townsfolk.people.some(({ id }) => id === grotto.keeper.person)) {
    entry.fail(`its keeper ${grotto.keeper.person} is not one of the townsfolk.`);
  }
  for (const line of [...grotto.keeper.welcome, ...grotto.keeper.lines]) {
    entry.text('a line of its keeper', line, LONGEST_TALK_LINE);
  }
}

// ---------------------------------------------------------------- the Tide Table

const LONGEST_TASK = 44;

function checkWeek({ week, relics, areas, bench, levels }: Content, problems: string[]): void {
  const entry = new Entry('The week', problems);
  // Two of its tasks are about the workbench.
  entry.whole('level', week.level, bench.level, levels.cap);
  if (week.tasks !== 9) entry.fail('has nine tasks: the table in the database has nine places.');
  entry.whole('swaps', week.swaps, 0, 3);
  const twice = repeated(week.kinds.map(({ id }) => id));
  if (twice) entry.fail(`has the kind "${twice}" twice.`);
  const areaIds = areas.map(({ id }) => id);
  week.bands.forEach((band, index) => {
    const last = week.bands[index - 1];
    entry.oneOf('bands.area', band.area, areaIds);
    if (last && (band.coins <= last.coins || band.xp <= last.xp)) {
      entry.fail(`band ${index} is not above the one before it.`);
    }
  });
  for (const group of ['line', 'where', 'else'] as const) {
    // Three are dealt and three can be swapped, for somebody with no boat, trap, net or altar.
    const plain = week.kinds.filter((kind) => kind.group === group && !kind.needs);
    if (plain.length < 3) {
      entry.fail(`has ${plain.length} kinds in "${group}" for a player with nothing, and needs 3.`);
    }
  }
  for (const kind of week.kinds) {
    const one = new Entry(`Weekly task "${kind.id}"`, problems);
    one.id('id', kind.id);
    one.text('words', kind.words, LONGEST_TASK);
    const goals = typeof kind.goal === 'number' ? [kind.goal] : kind.goal;
    if (typeof kind.goal !== 'number' && goals.length !== week.bands.length) {
      one.fail('needs a goal for every band.');
    }
    for (const goal of goals) one.whole('goal', goal, 1, 1_000_000);
    const dealt = kind.count.on === 'landed' && Boolean(kind.count.water || kind.count.fish);
    if (kind.words.includes('{x}') !== dealt) {
      one.fail('its words and what is dealt do not agree.');
    }
  }
  if (week.prizes.length !== 3) entry.fail('has three prizes: the database counts to three.');
  week.prizes.forEach((prize, index) => {
    entry.whole('prizes.tasks', prize.tasks, 1, week.tasks);
    if (prize.tasks <= (week.prizes[index - 1]?.tasks ?? 0)) {
      entry.fail('its prizes are not in order.');
    }
    if (prize.relic && !relics.some(({ id }) => id === prize.relic?.id)) {
      entry.fail('gives a relic that does not exist.');
    }
  });
}
