import { placeNamed } from './districts.ts';
import { Entry } from './entry.ts';
import type { Content } from './types.ts';

const LONGEST_WORDS = 80;

/** The checks of the comforts: places, parts and baits that exist, and numbers that stay small. */
export function checkComforts(
  { comforts, sea, parts, baits, aquarium, rarities }: Content,
  problems: string[],
) {
  const { star, shore, bucket, everySea } = comforts;
  const entry = new Entry('Comforts', problems);
  for (const { place, x, z } of [...star.spots, ...shore.spots]) {
    const at = placeNamed(sea, place);
    if (!at) entry.fail(`a spot is on "${place}", which is no place in the sea.`);
    else if (Math.hypot(x, z) > at.radius) entry.fail(`a spot on "${place}" lies off it.`);
  }
  if (star.spots.length === 0) entry.fail('no star has anywhere to come down.');
  if (shore.spots.length < shore.each * 2) entry.fail('there are too few beaches.');
  const known = (id: string): boolean => parts.some((part) => part.id === id);
  for (const id of [star.part, ...Object.keys(everySea.thanks.parts)]) {
    if (!known(id)) entry.fail(`it gives the part "${id}", which does not exist.`);
  }
  const { decor, at } = star.gift;
  const gift = aquarium.decor.find(({ id }) => id === decor)?.earn;
  if (gift?.by !== 'stars' || gift.pieces !== at) {
    entry.fail(`the ornament "${decor}" is not said to come with piece ${at}.`);
  }
  if (!baits.some(({ id }) => id === everySea.thanks.bait.id)) {
    entry.fail('its thanks are in a bait that does not exist.');
  }
  for (const id of bucket.rarities) {
    if (!rarities.some((rarity) => rarity.id === id)) entry.fail(`no rarity is "${id}".`);
  }
  entry.range('star.after', star.after, 0, 6);
  entry.range('bucket.wait', bucket.wait, 0.6, 1);
  entry.range('bucket.lift', bucket.lift, 1, 1.5);
  entry.whole('bucket.rests', bucket.rests, bucket.lasts, 3600);
  entry.whole('everySea.goodHours', everySea.goodHours, 1, 48);
  for (const { says } of shore.kinds) entry.text('what is said of a find', says, LONGEST_WORDS);
  for (const { goal, name, each } of everySea.goals) {
    entry.text('a goal', goal, LONGEST_WORDS);
    entry.text('the name of a goal', name, 30);
    entry.whole('each', each, 1, 1000);
  }
}
