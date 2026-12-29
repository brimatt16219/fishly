import { placeNamed } from './districts.ts';
import { Entry, repeated } from './entry.ts';
import type { Content } from './types.ts';

const LONGEST_NOTE = 120;

/** The checks of the crust and the drips of Slagwater Cut. `validate.ts` runs them with the rest. */
export function checkSlagwater({ crust, areas, sea, cast }: Content, problems: string[]): void {
  const entry = new Entry('The crust', problems);
  const place = placeNamed(sea, crust.place);
  if (!place) entry.fail(`${crust.place} is no place in the sea.`);
  const waters = areas.find(({ id }) => id === crust.area)?.habitats ?? [];
  const molten = waters.filter(({ liquid }) => liquid === 'lava').map(({ id }) => id);
  if (!molten.includes(crust.habitat)) entry.fail(`${crust.habitat} is no lava of ${crust.area}.`);
  entry.text('covered', crust.covered, LONGEST_NOTE);
  entry.text('shuts', crust.shuts, LONGEST_NOTE);
  for (const [kind, beat] of Object.entries(crust.beats)) {
    if (!molten.includes(beat.habitat)) entry.fail(`${beat.habitat} is no lava of ${crust.area}.`);
    if (24 % beat.every !== 0) entry.fail(`${kind}: every must divide 24.`);
    entry.range(`${kind}: open`, beat.open, 0.75, beat.every - beat.glows);
    entry.range(`${kind}: dulls`, beat.dulls, 0.1, beat.open / 2);
    entry.range(`${kind}: glows`, beat.glows, 0.1, 1);
  }
  const twice = repeated(crust.cracks.map(({ id }) => id));
  if (twice) entry.fail(`two cracks are called ${twice}.`);
  for (const crack of crust.cracks) {
    const one = new Entry(`Crack "${crack.id}"`, problems);
    // Wide enough for a thumb on a phone.
    one.range('wide', crack.wide, 2, 5);
    one.range('long', crack.long, crack.wide, 16);
    one.range('bend', crack.bend, 0, 3);
    one.range('first', crack.first, 0, crust.beats[crack.kind].every);
    if (place && Math.hypot(crack.x - place.x, crack.z - place.z) > place.radius) {
      one.fail(`it is not at ${crust.place}.`);
    }
  }
  const { drips } = crust;
  if (drips.spots.length < 2) entry.fail('it drips in fewer than two places.');
  entry.range('drips.every', drips.every, 0.25, 6);
  entry.range('drips.warm', drips.warm, 0.1, drips.every);
  entry.range('drips.radius', drips.radius, 1, cast.distance.most);
  entry.range('drips.wait', drips.wait, 0.3, 1);
}
