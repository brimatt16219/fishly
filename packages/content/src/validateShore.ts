import { CLAMS } from './clams.ts';
import { Entry, repeated, show } from './entry.ts';
import { SCHOOL_NET } from './schoolNet.ts';
import { SEA_ANIMALS } from './seaAnimals.ts';
import { TRAVEL_PAGE } from './travellers.ts';
import type { Content } from './types.ts';

/** The animals that are let go, the clams with their pearls, and the net thrown over a school. */
export function checkShore(content: Content, problems: string[]): void {
  const { fish, areas, parts, seaAnimalChance } = content;
  const all = new Entry('The animals of the sea', problems);
  all.range('chance', seaAnimalChance, 0.001, 0.03);
  if (repeated(SEA_ANIMALS.animals.map((one) => one.fish))) all.fail('one is there twice.');
  if (SEA_ANIMALS.alone >= SEA_ANIMALS.looks) all.fail('they are gone before their card comes.');
  for (const { fish: id, waters, goes, where } of SEA_ANIMALS.animals) {
    const entry = new Entry(`Animal ${show(id)}`, problems);
    entry.text('goes', goes, 60);
    entry.text('where', where, 90);
    const species = fish.find((one) => one.id === id);
    // Only that page asks for nothing: a page of an area would send people after an animal.
    if (species?.area !== TRAVEL_PAGE) entry.fail('it is not on the page of the travellers.');
    if (waters.length === 0) entry.fail('it comes by nowhere.');
    for (const { area, habitat } of waters) {
      const water = areas
        .find((one) => one.id === area)
        ?.habitats.find((one) => one.id === habitat);
      if (!water) entry.fail(`there is no water ${show(`${area}/${habitat}`)}.`);
      else if (water.liquid) entry.fail('no animal goes into lava.');
    }
  }

  const list = new Entry('The clams', problems);
  if (repeated(CLAMS.clams.map(({ id }) => id))) list.fail('two of them have one id.');
  list.range('open', CLAMS.open, 5, CLAMS.every - 5);
  list.whole('by', CLAMS.by, 10, 100);
  const sum = CLAMS.pearls.reduce((total, { chance }) => total + chance, 0);
  if (Math.abs(sum - 1) > 1e-9) list.fail(`their pearls add up to ${sum}, not 1.`);
  for (const { pearl } of CLAMS.pearls) {
    if (parts.find(({ id }) => id === pearl)?.from.by !== 'clam')
      list.fail(`${show(pearl)} is no pearl.`);
  }

  const net = new Entry('The net for a school', problems);
  net.range('reach', SCHOOL_NET.reach, 2, 10);
  net.whole('least', SCHOOL_NET.least, 3, 10);
  net.whole('dries', SCHOOL_NET.dries, 60, 7200);
}
