import { Entry, show } from './entry.ts';
import type { Content } from './types.ts';

/** The checks of the Swallow (`swallow.ts`), the inn in a whale. */
export function checkSwallow(content: Content, problems: string[]): void {
  const { swallow, areas, sea, boats, insides } = content;
  const entry = new Entry(swallow.name, problems);
  if (!sea.wanderers.includes(swallow.id)) entry.fail('she is not among the sea’s wanderers.');
  if (boats.some(({ id }) => id === swallow.id)) entry.fail('a boat has her id.');
  const habitats = (id: string): string[] =>
    areas.find((area) => area.id === id)?.habitats.map((habitat) => habitat.id) ?? [];
  for (const water of [swallow.pool, swallow.berthWater]) {
    if (!habitats(swallow.area).includes(water)) entry.fail(`${water} is no water of hers.`);
  }
  for (const { area, habitat, name, within, glow } of swallow.seas) {
    if (!habitats(area).includes(habitat)) entry.fail(`${habitat} is not a water of ${area}.`);
    entry.text('the name of a sea', name, 24);
    entry.range(`how near ${name} is`, within, 60, 3000);
    for (const [part, color] of Object.entries(glow)) entry.color(`${name}, ${part}`, color);
  }
  if ((swallow.seas[0]?.within ?? 0) < sea.reach) entry.fail('the first sea must be everywhere.');
  if (swallow.breaths.length < 3) entry.fail('she breathes at too few places.');
  for (const { words, x, z } of swallow.breaths) {
    entry.text('where she breathes', words, 60);
    if (Math.hypot(x, z) + swallow.radius > sea.reach) entry.fail('she breathes past the edge.');
  }
  entry.range('up', swallow.up, 60, 600);
  entry.range('under', swallow.under, 60, 1200);
  entry.range('rises and sinks', swallow.rises + swallow.sinks, 2, swallow.up / 4);
  entry.range('warns', swallow.warns, 10, swallow.up / 3);
  entry.range('sneezes', swallow.sneezes, 3, 30);
  entry.range('a mouthful', swallow.mouthful.lasts, 20, swallow.mouthful.rests - 5);
  entry.range('keeps', swallow.keeps, 60, 15 * 60);
  if (swallow.berths.length === 0 || swallow.hitches.length === 0) {
    entry.fail('no boat can lie in her or beside her.');
  }
  if (!swallow.body.deck.some((piece) => piece[4] <= swallow.ledge)) {
    entry.fail('she has no ledge.');
  }
  const rooms = insides.find(({ noWayOut }) => noWayOut === 'swallow')?.rooms ?? [];
  for (const id of Object.values(swallow.rooms)) {
    if (!rooms.some((room) => room.id === id)) entry.fail(`${show(id)} is no room of hers.`);
  }
}
