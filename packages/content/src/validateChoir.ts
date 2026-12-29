import { VOICES } from './choirTypes.ts';
import { placeNamed } from './districts.ts';
import { Entry } from './entry.ts';
import type { Content } from './types.ts';
import { checkRing } from './validateStorm.ts';

/** The song and the whirlpools: whatever they change is there to be changed, and nobody is left without firm ground. */
export function checkChoir(content: Content, problems: string[]): void {
  const { choir, areas, sea, quests, bells } = content;
  checkRing(bells, 'The round of the bells', content, problems);
  const list = new Entry('Choir', problems);
  const { whirl, song, cradles, chain, quarters } = choir;
  const place = placeNamed(sea, choir.place);
  if (!place) list.fail('there is no such place.');
  const waters = areas.find(({ id }) => id === choir.area)?.habitats.map(({ id }) => id) ?? [];
  // A boat that a whirlpool has must not come round the bells by it: no gate is in reach of either.
  for (const { x, z } of whirl.homes) {
    const reach = Math.hypot(x - bells.x, z - bells.z) + whirl.rules.roams + whirl.pool.curl;
    if (reach > bells.inner) list.fail('a whirlpool reaches the round of the bells.');
  }
  // Each dark lamp is lit by a step of its tale, after the one that says why.
  const steps = quests.find(({ id }) => id === quarters.quest)?.steps ?? [];
  quarters.lamps.forEach(({ id }, i) => {
    const task = steps[2 * i + 1]?.task;
    if (task?.by !== 'find' || task.spots[0]?.id !== id) {
      list.fail(`no step of ${quarters.quest} lights the lamp ${id}.`);
    }
  });
  if (!waters.includes(quarters.habitat)) list.fail(`its lamps are by no water.`);
  list.range('quarters.wait', quarters.wait, 0.7, 1);
  const { draught } = quarters;
  list.range('draught.first', draught.first, 5, draught.every);
  list.range('draught.pays.first', draught.pays.first, draught.pays.again, 15);
  // Going from lamp to lamp is never the best way to earn.
  const share = (draught.pays.again * 60) / draught.every;
  list.range('the share of the time that lamps pay for', share, 0, 0.5);
  list.range('draught.warm.wait', draught.warm.wait, 0.5, 1);
  list.range('draught.warm.lasts', draught.warm.lasts, 30, draught.every);
  if (!draught.words.out.includes('{where}')) list.fail('nobody says which lamp is out.');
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
