import { Entry, show } from './entry.ts';
import { isWonder } from './rarities.ts';
import { TIER_IDS, tiersOf } from './tiers.ts';
import type { Content } from './types.ts';

/** What a wonder may be worth, over a Mythic. */
const MOST_SECONDS = 15;

/**
 * That nobody ever needs a wonder: no quest, errand, prize or part names one, or a rarity
 * that only wonders have. What is found by luck alone must hold nobody up.
 */
export function checkWonders(content: Content, problems: string[]): void {
  const { rarities, fish, quests, parts, requests, book, nets, charms, bobbers, boats } = content;
  const wonders = new Set(fish.filter(({ rarity }) => isWonder(rarity)).map(({ id }) => id));
  const list = new Entry('Wonders', problems);
  const first = rarities.findIndex(({ wonder }) => wonder);
  if (rarities.slice(Math.max(0, first)).some(({ wonder }) => !wonder)) {
    list.fail('they have to be the last of the rarities.');
  }
  for (const { id, wonder } of rarities) {
    if (!wonder) continue;
    const entry = new Entry(`Rarity ${show(id)}`, problems);
    if (wonder.aura.length === 0) entry.fail('a wonder needs an aura.');
    entry.range('wonder.held', wonder.held, 4, MOST_SECONDS);
    entry.range('wonder.alone', wonder.alone, 1, wonder.held);
  }
  const named = (ids: readonly string[], who: string): void => {
    for (const id of ids) if (wonders.has(id)) list.fail(`${who} needs ${show(id)}.`);
  };
  for (const { id, steps } of quests) {
    for (const { task } of steps) {
      if (task.by === 'bring') named([task.fish], `the quest ${show(id)}`);
      if (task.by !== 'catch') continue;
      if (task.fish) named([task.fish], `the quest ${show(id)}`);
      if (task.rarity && isWonder(task.rarity)) list.fail(`the quest ${show(id)} asks for one.`);
    }
  }
  for (const { id, from } of parts) {
    if (from.by === 'species') named(from.fish, `the part ${show(id)}`);
  }
  const things = [
    ...charms,
    ...bobbers,
    ...boats,
    ...content.aquarium.decor,
    ...Object.values(content.looks.styles).flat(),
    ...content.titles,
  ];
  for (const { id, earn } of things) {
    if (earn?.by === 'fish') named(earn.fish, `the prize ${show(id)}`);
    if (earn?.by === 'rarity' && isWonder(earn.rarity))
      list.fail(`the prize ${show(id)} asks for one.`);
  }
  if (requests.rungs.some((rung) => rung.rarities.some(isWonder))) {
    list.fail('people ask for them.');
  }
  if ([...book.quickReel.rarities, ...nets.takes].some(isWonder)) {
    list.fail('one could be had without a fight.');
  }
  for (const { id, fact } of fish) {
    if (fact !== undefined) new Entry(`Fish ${show(id)}`, problems).text('fact', fact, FACT);
  }
}

/** A line on a phone's page of the book is about half this long. */
const FACT = 80;

/** That everything a player can own has a tier, and that only what is marked as junk is Trash. */
export function checkTiers(content: Content, problems: string[]): void {
  const list = new Entry('Tiers', problems);
  const tiers = tiersOf(content);
  const { rods, parts, stock } = content;
  const junk = new Set(parts.filter((part) => part.junk).map(({ id }) => `part/${id}`));
  for (const [thing, tier] of tiers) {
    if ((tier === 'trash') !== junk.has(thing)) list.fail(`${thing} is ${tier}.`);
  }
  // Dearer never looks like less on the path that everybody takes.
  const rank = (rodId: string): number => TIER_IDS.indexOf(tiers.get(`rod/${rodId}`) ?? 'trash');
  const main = rods.filter(({ path }) => path === 'main').sort((a, b) => a.price - b.price);
  main.slice(1).forEach(({ id }, i) => {
    if (rank(id) < rank(main[i]?.id ?? '')) {
      list.fail(`the rod ${show(id)} stands lower than the cheaper one before it.`);
    }
  });
  for (const { id, junk: isJunk, worth, from } of parts) {
    if (!isJunk) continue;
    const entry = new Entry(`Part ${show(id)}`, problems);
    entry.range('worth', worth, 1, 20);
    // Then no prize and no chest ever holds one: those give plain parts.
    if (from.by !== 'area' || from.every > stock.rare) entry.fail('junk comes beside any fish.');
  }
}
