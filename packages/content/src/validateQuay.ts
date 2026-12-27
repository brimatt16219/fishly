import { Entry, repeated, show } from './entry.ts';
import type { Content } from './types.ts';

const LONGEST_NAME = 20;
const LONGEST_WORDS = 90;
const LONGEST_LINE = 130;
const FISH = '{fish}';

/** The checks of fireworks and toys, of the draughts board, and of who and what comes to an aquarium. */
export function checkQuay(content: Content, problems: string[]): void {
  const { toys: rules, draughts, townsfolk, aquarium, quests, sea } = content;
  const isPerson = (id: string): boolean => townsfolk.people.some((one) => one.id === id);

  const all = new Entry('Toys', problems);
  const { limits, toys, sellers, packs, most, seen } = rules;
  const twice = repeated(toys.map(({ id }) => id)) ?? repeated(toys.map(({ name }) => name));
  if (twice) all.fail(`two are called "${twice}".`);
  for (const seller of sellers) if (!isPerson(seller)) all.fail(`${show(seller)} is nobody.`);
  all.whole('most', most, 1, 99);
  for (const pack of packs) all.whole('a pack', pack, 1, most);
  all.range('seen', seen, 20, 120);
  all.range('limits.rest', limits.rest, 1, 60);
  all.range('limits.span', limits.span, limits.rest, 300);
  all.whole('limits.each', limits.each, 1, limits.spot);
  all.whole('limits.spot', limits.spot, 1, 20);
  all.range('limits.near', limits.near, 5, seen);
  for (const toy of toys) {
    const entry = new Entry(`Toy ${show(toy.id)}`, problems);
    entry.id('id', toy.id);
    entry.text('name', toy.name, LONGEST_NAME);
    entry.text('words', toy.words, LONGEST_WORDS);
    entry.whole('price', toy.price, 1, 1_000_000);
    entry.range('seconds', toy.seconds, 1, 60);
  }

  const board = new Entry('Draughts', problems);
  if (!isPerson(draughts.house.person)) board.fail('nobody plays for the house.');
  board.range('seconds.player', draughts.seconds.player, 15, 120);
  board.range('seconds.house', draughts.seconds.house, 60, 900);
  board.whole('quiet', draughts.quiet, 20, 200);
  board.whole('house.looks', draughts.house.looks, 1, 5);
  for (const lines of Object.values(draughts.says)) {
    if (lines.length === 0) board.fail('there is nothing to say at the end.');
    for (const line of lines) board.text('a line', line, LONGEST_LINE);
  }

  for (const { person, from, greeting, lines } of content.hallGuests) {
    const entry = new Entry(`Aquarium guest ${show(person)}`, problems);
    if (!isPerson(person)) entry.fail('is nobody.');
    if (from && !sea.places.some(({ id }) => id === from)) entry.fail(`${show(from)} is nowhere.`);
    entry.text('greeting', greeting, 40);
    if (lines.any.length === 0) entry.fail('has no line for just any fish.');
    for (const line of Object.values(lines).flat()) {
      entry.text('a line', line, LONGEST_LINE);
      if (!line.includes(FISH)) entry.fail(`a line names no ${FISH}.`);
    }
  }
  if (!content.hallGuests.some(({ from }) => !from)) all.fail('nobody comes to a new aquarium.');

  for (const { quest, of, price } of content.prizeChoices) {
    const entry = new Entry(`Choice after ${show(quest)}`, problems);
    if (!quests.some(({ id }) => id === quest)) entry.fail('is after no quest.');
    // The other is to be had for coins, or it would not be a choice but a loss.
    entry.whole('price', price, 1, 1_000_000);
    if (of[0] === of[1]) entry.fail('is between a thing and itself.');
    for (const id of of) {
      const decor = aquarium.decor.find((one) => one.id === id);
      if (decor?.choice !== quest || decor.price !== price) entry.fail(`${show(id)} is not of it.`);
    }
  }
}
