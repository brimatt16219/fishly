import { VOICES } from './choirTypes.ts';
import { Entry } from './entry.ts';
import type { Content } from './types.ts';

/** The song and the whirlpools: whatever they change is there to be changed, and nobody is left without firm ground. */
export function checkChoir({ choir, areas, sea, quests }: Content, problems: string[]): void {
  const list = new Entry('Choir', problems);
  const { whirl, song, cradles, chain } = choir;
  const place = sea.places.find(({ id }) => id === choir.place);
  if (!place) list.fail('there is no such place.');
  const waters = areas.find(({ id }) => id === choir.area)?.habitats.map(({ id }) => id) ?? [];
  // Two songs, by turns: only an even number of them brings every day round to the same one.
  const songs = 24 / song.every;
  if (!Number.isInteger(songs) || songs % 2 !== 0) list.fail('its songs do not fill a day.');
  list.range('changes', song.changes, 0.1, song.every / 4);
  list.range('lifts', song.lifts, 0.05, song.changes);
  list.range('loud.every', song.loud.every, 0.25, song.every);
  list.range('loud.wait', song.loud.wait, 0.5, 1);
  for (const { pool, habitat, y, floor, lifts } of song.pools) {
    if (!waters.includes(habitat)) list.fail(`${habitat} is not a water of ${choir.area}.`);
    if (lifts.length === 0) list.fail(`whoever is caught in ${pool} has nowhere to be put.`);
    // It is to look like water one could not walk through, and no more.
    list.range(`the depth of ${pool}`, y - floor, 0.4, 1.5);
  }
  for (const voice of VOICES) {
    if (!song.pools.some((pool) => pool.voice === voice)) list.fail(`nobody sings ${voice}.`);
  }
  const { pool, rules, homes, landings } = whirl;
  for (const { id, x, z } of homes) {
    for (const landing of landings) {
      const spare = Math.hypot(landing.x - x, landing.z - z) - pool.curl - rules.landing;
      if (spare < rules.roams) list.fail(`the whirlpool ${id} may come over a landing.`);
    }
    if (place && Math.hypot(place.x - x, place.z - z) + pool.curl > place.radius) {
      list.fail(`the whirlpool ${id} reaches out of its place.`);
    }
  }
  if (whirl.lands.length === 0 || cradles.length === 0) list.fail('nobody ever comes down.');
  if (!quests.some(({ id }) => id === chain.quest)) list.fail(`${chain.quest} is no quest.`);
}
