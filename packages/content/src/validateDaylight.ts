import { placeNamed } from './districts.ts';
import { Entry, repeated } from './entry.ts';
import type { Content } from './types.ts';

/** Old Daylight: every beast has a round that can be walked, and is in the ring before the breathing begins. */
export function checkDaylight(
  { daylight, areas, sea, fish, titles }: Content,
  problems: string[],
): void {
  const list = new Entry('Old Daylight', problems);
  const { beasts, stands, nodes, roads, hours, lift } = daylight;
  if (!placeNamed(sea, daylight.place)) list.fail('there is no such place.');
  const waters = areas.find(({ id }) => id === daylight.area)?.habitats.map(({ id }) => id) ?? [];
  list.choices('waters', [daylight.hollows, daylight.tar], waters);
  const order = [hours.dawn, hours.sinks, hours.down, hours.breathes, hours.rises, hours.up];
  if (order.some((hour, i) => i > 0 && hour <= (order[i - 1] ?? 0)))
    list.fail('its evening is out of order.');
  list.range('breath', daylight.breath, 3, 30);
  // Whoever comes at the last breath but one has still been there.
  const breathing = (hours.rises - hours.breathes) * 60;
  list.range('hollow.stands', daylight.hollow.stands, daylight.breath, breathing / 2);
  list.whole('lift.places', lift.places, 1, 8);
  list.range('lift.carries', lift.carries, 30, 900);
  for (const road of roads) {
    for (const node of road)
      if (!nodes[node]) list.fail(`a road goes by "${node}", which is nowhere.`);
  }
  const twice = repeated(beasts.map(({ ring }) => String(ring)));
  if (twice !== undefined) list.fail(`two beasts have place ${twice} in the ring.`);
  for (const { id, ring, round } of beasts) {
    if (!nodes[`r${ring}`]) list.fail(`${id} has a place in the ring that is nobody's.`);
    if (round[0]?.stand !== 'ring') list.fail(`the round of ${id} does not begin in the ring.`);
    for (const { stand } of round.slice(1)) {
      const at = stands[stand];
      if (!at || !nodes[at.at]) list.fail(`${id} stands at "${stand}", which is nowhere.`);
    }
    if ((round.at(-1)?.until ?? 24) >= hours.breathes) list.fail(`${id} is late for the ring.`);
  }
  if (!titles.some(({ id }) => id === daylight.evenings.titleId))
    list.fail('its evenings bring a title that does not exist.');
  if (!fish.some(({ area }) => area === daylight.area)) list.fail('it has no fish.');
}
