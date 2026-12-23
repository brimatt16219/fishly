import { Entry, repeated } from './entry.ts';
import { SHADOW_KINDS } from './farTypes.ts';
import type { Content } from './types.ts';

/** The checks of the shadows of Skyglass Flats and of the Low Hold. `validate.ts` runs them with the rest. */
export function checkFar(content: Content, problems: string[]): void {
  checkShadows(content, problems);
  checkHold(content, problems);
}

const LONGEST_TALK_LINE = 120;

function checkShadows({ shadows, shadowOdds: odds, sea, areas }: Content, problems: string[]) {
  const entry = new Entry('Shadows', problems);
  const place = sea.places.find(({ id }) => id === shadows.place);
  if (!place) entry.fail(`${shadows.place} is no place in the sea.`);
  entry.range('within', shadows.within, 5, (place?.radius ?? 100) - 5);
  const waters = areas.find(({ id }) => id === shadows.area)?.habitats.map(({ id }) => id) ?? [];
  const habitats = [shadows.habitat, ...shadows.kinds.map(({ habitat }) => habitat)];
  for (const habitat of habitats) {
    if (!waters.includes(habitat)) entry.fail(`${habitat} is not a water of ${shadows.area}.`);
  }
  if (repeated(habitats)) entry.fail('two kinds share a water, so nobody could choose.');
  if (shadows.kinds.map(({ id }) => id).join() !== SHADOW_KINDS.join()) {
    entry.fail('it needs every kind once, in order.');
  }
  entry.range('running', shadows.running, 0.5, 3.1);
  for (const kind of shadows.kinds) {
    const one = new Entry(`Shadow "${kind.id}"`, problems);
    one.range('length', kind.length, 0.3, 4);
    one.range('width', kind.width, 0.1, 4);
    one.range('speed', kind.speed, 0.1, 3);
    one.range('leg.least', kind.leg.least, 1, kind.leg.most);
    one.range('rests.least', kind.rests.least, 0, kind.rests.most);
    // A bobber lands anywhere from too near to out of sight, and between is wide enough for a thumb.
    one.range('sees', kind.sees, kind.spooked + 2, 6);
    one.range('half', kind.half, 40, 90);
    one.range('bolts', kind.bolts, kind.wary, 12);
    one.range('its share', odds.shares[kind.id], 0.1, 100);
  }
  entry.range('count.least', odds.count.least, 1, odds.count.most);
  entry.range('count.most', odds.count.most, 1, 32);
  entry.range('back.least', odds.back.least, 1, odds.back.most);
  entry.range('wait', odds.wait, 0.1, 1);
  entry.range('blind', odds.blind, 1, 3);
  entry.range('told', odds.told, 60, 200);
}

function checkHold({ hold, hidden, areas, maps }: Content, problems: string[]) {
  const entry = new Entry('The Low Hold', problems);
  entry.whole('sure', hold.sure, 1, 10);
  if (!hidden.some(({ id, label }) => id === hold.hidden && label !== undefined)) {
    entry.fail(`its hatch ${hold.hidden} is no hidden place with a button.`);
  }
  for (const line of [hold.locked, ...hold.found]) {
    entry.text('a line', line, LONGEST_TALK_LINE);
  }
  const waters = areas.find(({ id }) => id === hold.area)?.habitats.map(({ id }) => id) ?? [];
  for (const habitat of [hold.habitat, hold.lit, hold.dark]) {
    if (!waters.includes(habitat)) entry.fail(`${habitat} is not a water of ${hold.area}.`);
  }
  if (hold.lit === hold.dark) entry.fail('a lamp would change nothing.');
  if (!maps.some(({ waters }) => waters.some(({ habitat }) => habitat === hold.habitat))) {
    entry.fail('its water is on no map.');
  }
  // Whoever comes in stands by the way out.
  const { entrance, ladder } = hold;
  if (Math.hypot(entrance.x - ladder.x, entrance.z - ladder.z) > ladder.reach) {
    entry.fail('nobody who comes in could reach the ladder.');
  }
}
