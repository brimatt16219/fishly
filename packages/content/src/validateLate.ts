import { placeNamed } from './districts.ts';
import type { Content } from './types.ts';

/** The rules of the four late small places (`latePlaces.ts`) checked. */
export function checkLate({ late, areas, fish, secrets, sea }: Content, problems: string[]): void {
  const fail = (words: string): void => {
    problems.push(`Late places: ${words}`);
  };
  const waters = new Set(
    areas.flatMap(({ id, habitats }) => habitats.map((habitat) => `${id}/${habitat.id}`)),
  );
  const { hush, moon, toll, toe } = late;
  const own = [
    hush.water,
    hush.deep,
    moon.habitat,
    ...moon.phases.map(({ habitat }) => habitat),
    toe.water,
    toe.stirred,
  ];
  for (const habitat of own) {
    if (!waters.has(`${late.area}/${habitat}`)) fail(`${habitat} is no water of ${late.area}.`);
  }
  for (const { place } of [hush, moon, toll, toe]) {
    if (!placeNamed(sea, place)) fail(`${place} is no place in the sea.`);
  }
  if (moon.phases.length !== 8 || moon.hooks.length !== 7) {
    fail('there are eight moons, and seven hooks.');
  }
  if (moon.phases[0]?.habitat !== moon.habitat) fail('the first moon is none, as on the map.');
  // Another day begins while it is dry, or a moon would change in the middle of a night.
  if (late.turns <= moon.sets || late.turns >= moon.rises) fail('its day turns in the night.');
  if (hush.hook < 1 || hush.hook > 2) fail('a bite in Hush waits from 1 to 2 times as long.');
  if (toll.giants < 1 || toll.giants > 4) fail('giants must be from 1 to 4.');
  if (toll.wait < 0.5 || toll.wait > 1) fail('the wait behind a door must be from 0.5 to 1.');
  if (toe.far.wait < 0.5 || toe.far.wait > 1) fail('the wait far off must be from 0.5 to 1.');
  if (toe.rests <= toe.lasts) fail('the Toe must rest for longer than it is stirred.');
  const { doors } = late;
  if (doors.all.length < 3) fail('a walk needs three doors or more.');
  if (new Set(doors.all.map(({ id }) => id)).size !== doors.all.length) {
    fail('two of its lone doors have one id.');
  }
  for (const { id, x, z, reach, lands } of doors.all) {
    // Set down out of reach of its own button, or a second press would lead straight on.
    if (Math.hypot(lands.x - x, lands.z - z) <= reach) fail(`${id} sets one down in itself.`);
  }
  for (const { id, area, habitat, asks } of toll.doors) {
    if (!waters.has(`${area}/${habitat}`)) fail(`behind ${id} is no water.`);
    if (asks.length < 3 || new Set(asks).size !== asks.length)
      fail(`${id} must ask for 3 or more.`);
    for (const ask of asks) {
      const one = fish.find((known) => known.id === ask);
      const secret = secrets[ask];
      if (!one || !['common', 'uncommon'].includes(one.rarity)) {
        fail(`${id} asks for ${ask}, which must be a Common or an Uncommon fish.`);
      } else if (secret?.only || secret?.under || secret?.poured) {
        fail(`${id} asks for ${ask}, which bites only now and then.`);
      }
    }
  }
}
