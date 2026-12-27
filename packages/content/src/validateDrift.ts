import { Entry } from './entry.ts';
import type { Content } from './types.ts';

/** The checks of the Lantern Drift (`drift.ts`), the raft that goes with the lights. */
export function checkDrift(content: Content, problems: string[]): void {
  const { drift, areas, sea, boats } = content;
  const entry = new Entry(drift.name, problems);
  if (!sea.wanderers.includes(drift.id)) entry.fail('it is not among the sea’s wanderers.');
  if (boats.some(({ id }) => id === drift.id)) entry.fail('a boat has its id.');
  const waters = areas.find(({ id }) => id === drift.area)?.habitats.map(({ id }) => id) ?? [];
  for (const water of [drift.dark, drift.lights, drift.set]) {
    if (!waters.includes(water)) entry.fail(`${water} is no water of ${drift.area}.`);
  }
  entry.whole('nights', drift.nights, 1, 7);
  if (drift.where.length !== drift.nights) entry.fail('each of its nights needs its words.');
  entry.range('comes', drift.comes, 17, 24);
  entry.range('goes', drift.goes, 0, 8);
  entry.range('warns', drift.warns, 20, 120);
  entry.range('waits', drift.waits, 0, 120);
  entry.range('dims.jelly', drift.dims.jelly, 5, 300);
  entry.range('dims.set', drift.dims.set, 5, 300);
  if (drift.waters > drift.radius) entry.fail('its waters reach out of the room kept for it.');
  const lights = [...drift.jellies, ...drift.slots];
  const { length, beam } = drift.body;
  for (const [x, z] of lights) {
    if (Math.hypot(x, z) + drift.under > drift.waters)
      entry.fail(`a light lies too far out: ${x}, ${z}.`);
    // One that lay under the boards could not be cast onto.
    if (Math.abs(x) < beam / 2 && Math.abs(z) < length / 2 + 1) {
      entry.fail(`a light lies under the raft: ${x}, ${z}.`);
    }
  }
  if (!drift.body.deck.some((piece) => piece[4] <= drift.ledge)) entry.fail('it has no ledge.');
  for (const [part, words] of Object.entries(drift.words)) entry.text(`words.${part}`, words, 110);
}
