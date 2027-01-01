import { Entry, show } from './entry.ts';
import type { Content } from './types.ts';

/** The checks of the drinks: small help, parts that exist, and nothing that is free. */
export function checkDrinks(
  { drinks, pourers, parts, townsfolk }: Content,
  problems: string[],
): void {
  const ids = new Set<string>();
  for (const person of pourers) {
    if (townsfolk.people.some(({ id }) => id === person)) continue;
    new Entry('Drinks', problems).fail(`${show(person)} pours them, who does not exist.`);
  }
  for (const { id, price, brew, seconds, gives, words, byRod, spell } of drinks) {
    const entry = new Entry(`Drink ${show(id)}`, problems);
    if (ids.has(id)) entry.fail('is there twice.');
    ids.add(id);
    if (spell) {
      if (price.base > 0 || price.level > 0) entry.fail('is a spell, and those are free.');
      if (!('daft' in gives)) {
        entry.range('luck', gives.luck ?? 1, 1, 1.15);
        entry.range('wait', gives.wait ?? 1, 0.9, 1);
        entry.range('giants', gives.giants ?? 1, 1, 1.25);
      }
    } else if (!byRod) {
      entry.range('price.base', price.base, 1, 1_000);
      entry.range('price.level', price.level, 0, 50);
    }
    if (words.length > 90) entry.fail('its words are too long for a talk.');
    for (const [part, count] of Object.entries(brew ?? {})) {
      if (!parts.some((one) => one.id === part)) entry.fail(`needs ${show(part)}, no part.`);
      entry.range(`brew.${part}`, count, 1, 5);
    }
    if ('daft' in gives) {
      entry.range('seconds', seconds, 5, 60);
      continue;
    }
    entry.range('seconds', seconds, 60, 1_800);
    entry.range('luck', gives.luck ?? 1, 1, 1.3);
    entry.range('wait', gives.wait ?? 1, 0.8, 1);
    entry.range('giants', gives.giants ?? 1, 1, 1.5);
  }
}
