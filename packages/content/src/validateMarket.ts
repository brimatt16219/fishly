import { Entry, repeated, show } from './entry.ts';
import type { MarketWare } from './marketTypes.ts';
import type { Content, Earn } from './types.ts';

const LONGEST_NAME = 26;
const LONGEST_LINE = 48;
/** What the fish of the pool may bring in coins, on average, beside what they sell for. */
const MOST_SWALLOWED = 25;

/**
 * The checks of Undersold (`undersold.ts`): every ware exists, is sold nowhere
 * else, and costs one price; whatever is marked as bought there is; each stall
 * has something on every night; and nobody who comes every second night always
 * finds the same.
 */
export function checkMarket(content: Content, problems: string[]): void {
  const { market, insides, townsfolk, rods, bobbers, baits, aquarium, relics, looks } = content;
  const entry = new Entry('Undersold', problems);
  const door = insides.flatMap(({ doors }) => doors).find(({ id }) => id === market.door);
  if (!door?.opens?.word) entry.fail(`its door ${show(market.door)} asks for no word.`);
  if (door?.opens?.time?.join() !== market.opens.join()) {
    entry.fail('its door is open at other hours than it is.');
  }
  const { first, second } = market.words;
  for (const words of [first, second]) {
    if (words.length < 6 || words.length > 9) entry.fail('it needs six to nine of each word.');
    if (repeated(words) !== undefined) entry.fail('one word is there twice.');
    for (const word of words) entry.text('a word', word, 9);
  }
  // Two halves that take turns, and walls that take turns: together they must meet every way.
  if (market.walls.length % 2 === 0) entry.fail('it needs an odd number of walls.');
  if (repeated(market.walls.map(({ id }) => id)) !== undefined)
    entry.fail('two walls share an id.');
  for (const { words } of market.walls) entry.text('where a wall is', words, LONGEST_LINE);
  entry.whole('tries', market.wrong.tries, 2, 10);
  entry.whole('seconds', market.wrong.seconds, 5, 120);
  const { chance, coins } = market.swallowed;
  if ((chance * (coins.least + coins.most)) / 2 > MOST_SWALLOWED) {
    entry.fail('the fish of its pool have swallowed too much.');
  }
  if (!content.areas.some(({ id }) => id === market.swallowed.area)) entry.fail('has no pool.');
  const isPerson = (id: string): boolean => townsfolk.people.some((person) => person.id === id);
  if (!isPerson(market.buyer.person)) entry.fail('nobody buys fish there.');
  for (const line of market.buyer.says) entry.text('what a fish said', line, 90);

  const styles = Object.values(looks.styles).flat();
  const boughtBy = (earn: Earn | undefined, id: string): boolean =>
    earn?.by === 'stall' && earn.thing === id;
  /** Why a ware cannot be sold as it is, if it cannot. */
  const wrong = ({ kind, id, price }: MarketWare): string | undefined => {
    switch (kind) {
      case 'rod': {
        const rod = rods.find((one) => one.id === id);
        return rod?.soldIn === 'undersold' && rod.price === price ? undefined : 'costs otherwise';
      }
      case 'bobber': {
        const bobber = bobbers.find((one) => one.id === id);
        return bobber?.soldIn === 'undersold' && bobber.price === price
          ? undefined
          : 'costs otherwise';
      }
      case 'bait': {
        const bait = baits.find((one) => one.id === id);
        return bait?.soldIn === null && bait.price === price ? undefined : 'is another shop’s';
      }
      case 'decor':
        return boughtBy(aquarium.decor.find((one) => one.id === id)?.earn, id)
          ? undefined
          : 'is not marked as bought there';
      case 'look':
        return boughtBy(styles.find((one) => one.id === id)?.earn, id)
          ? undefined
          : 'is not marked as bought there';
      case 'relic': {
        const relic = relics.find((one) => one.id === id);
        return relic && !relic.sold ? undefined : 'is another shop’s';
      }
    }
  };
  const wares = market.stalls.flatMap(({ wares: all }) => all);
  const twice = repeated(wares.map(({ kind, id }) => `${kind} ${id}`));
  if (twice !== undefined) entry.fail(`two stalls have the ${twice}.`);
  for (const stall of market.stalls) {
    const one = new Entry(`Undersold, ${show(stall.id)}`, problems);
    one.id('id', stall.id);
    one.text('name', stall.name, LONGEST_NAME);
    one.text('line', stall.line, LONGEST_LINE);
    if (!isPerson(stall.person)) one.fail(`nobody called ${stall.person} keeps it.`);
    const { round = 2 } = stall;
    one.whole('round', round, 2, 7);
    if (
      stall.wares.some(({ night = 0 }) => !Number.isInteger(night) || night < 0 || night >= round)
    ) {
      one.fail('something is out on a night that its round does not have.');
    }
    for (let night = 0; night < round; night++) {
      const out = stall.wares.filter((ware) => ware.night === undefined || ware.night === night);
      if (out.length === 0) one.fail('it has nothing on one of the nights.');
      if (out.length > stall.shelf.length) one.fail('it has more than its boards hold.');
    }
    for (const ware of stall.wares) {
      const isMute = ware.kind === 'look' || ware.kind === 'decor';
      if (isMute !== (ware.says !== undefined)) {
        one.fail(
          `${show(ware.id)}: its keeper speaks for clothes and decorations, and for nothing else.`,
        );
      }
      if (ware.says !== undefined) one.text(`what is said of ${ware.id}`, ware.says, 90);
      const why = wrong(ware);
      if (why) one.fail(`the ${ware.kind} ${show(ware.id)} ${why}.`);
      one.whole(`the price of ${ware.id}`, ware.price, 1, 10_000_000);
      if ((ware.kind === 'bait') !== (ware.packs !== undefined)) {
        one.fail(`${show(ware.id)}: bait goes by the piece, and nothing else does.`);
      }
      const level = rods.find(({ id }) => ware.kind === 'rod' && id === ware.id)?.level;
      if (level !== undefined && level !== ware.level) {
        one.fail(`${show(ware.id)} asks for another level than the rod does.`);
      }
    }
  }
  const has = (kind: MarketWare['kind'], id: string): boolean =>
    wares.some((ware) => ware.kind === kind && ware.id === id);
  for (const { id, earn } of aquarium.decor) {
    if (earn?.by === 'stall' && !has('decor', id)) entry.fail(`no stall sells ${show(id)}.`);
  }
  for (const { id, earn } of styles) {
    if (earn?.by === 'stall' && !has('look', id)) entry.fail(`no stall sells ${show(id)}.`);
  }
  for (const { id, soldIn } of [...rods, ...bobbers]) {
    if (soldIn === 'undersold' && !wares.some((ware) => ware.id === id)) {
      entry.fail(`no stall sells ${show(id)}.`);
    }
  }
}
