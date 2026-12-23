import { Entry, repeated, show } from './entry.ts';
import type { Content } from './types.ts';

/** The checks of the lamplighter's round of Lanternquay (`lamps.ts`). */
export function checkLamps({ lamps: rules, areas, hidden }: Content, problems: string[]): void {
  const entry = new Entry("The lamplighter's round", problems);
  const all = [...rules.lamps, rules.tenth];
  const twice = repeated(all.map(({ id }) => id));
  if (twice !== undefined) entry.fail(`two lamps are called ${show(twice)}.`);
  // They are kept as the bits of one small number.
  entry.whole('the count of lamps', all.length, 3, 16);
  for (const { id, reach } of all) {
    entry.id('the id of a lamp', id);
    entry.range(`the reach of ${id}`, reach, 0.8, 3);
  }
  if (!hidden.some(({ id }) => id === rules.tenth.found)) {
    entry.fail(`${show(rules.tenth.found)} is no hidden place.`);
  }
  if (!areas.some(({ id }) => id === rules.area)) entry.fail(`${show(rules.area)} is no area.`);
  entry.range('flame', rules.flame, 5, 120);
  entry.range('wetFlame', rules.wetFlame, 5, rules.flame);
  entry.range('burns', rules.burns, 60, 3600);
  entry.range('wait', rules.wait, 0.5, 1);
  entry.whole('pay.coins', rules.pay.coins, 0, 1_000);
  entry.whole('pay.xp', rules.pay.xp, 0, 1_000);
  entry.range('every', rules.every, 5, 24 * 60);
  entry.range('swift', rules.swift, 20, 600);
}
