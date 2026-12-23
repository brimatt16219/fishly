import { Entry } from './entry.ts';
import type { Content } from './types.ts';

const LONGEST_NOTE = 120;

/** The checks of the breath of the Bellows, and of the way in and out. `validate.ts` runs them with the rest. */
export function checkBellows({ breath, hidden, areas, maps }: Content, problems: string[]): void {
  const entry = new Entry('The Bellows', problems);
  if (!hidden.some(({ id, label }) => id === breath.hidden && label !== undefined)) {
    entry.fail(`its hatch ${breath.hidden} is no hidden place with a button.`);
  }
  entry.text('locked', breath.locked, LONGEST_NOTE);
  entry.text('blown', breath.blown, LONGEST_NOTE);
  if (24 % breath.every !== 0) entry.fail('every must divide 24, or a day would end in a breath.');
  entry.range('first', breath.first, 0, breath.every);
  entry.range('sinks', breath.sinks, 0.05, 0.5);
  entry.range('climbs', breath.climbs, 0.05, 0.5);
  // Long enough to walk out and to fish, both with the lava low and with it high.
  entry.range('rises', breath.rises, breath.sinks + 1, breath.every - breath.climbs - 1);
  entry.range('warns', breath.warns, 0.15, breath.rises - breath.sinks);
  entry.range('level.low', breath.level.low, 0.1, breath.level.high - 0.5);
  if (!maps.some(({ ways }) => ways?.some(({ id }) => id === breath.way))) {
    entry.fail(`its way ${breath.way} is on no map.`);
  }
  const lava = (areas.find(({ id }) => id === breath.area)?.habitats ?? [])
    .filter(({ liquid }) => liquid === 'lava')
    .map(({ id }) => id);
  for (const { habitat, low, high } of breath.turns) {
    for (const one of [habitat, low, high]) {
      if (!lava.includes(one)) entry.fail(`${one} is no lava of ${breath.area}.`);
    }
    const pool = maps.flatMap(({ pools = [] }) => pools).find((one) => one.habitat === habitat);
    if (pool?.y !== breath.level.high) entry.fail(`${habitat} must lie at level.high on the map.`);
  }
  // Whoever comes in, or is set back, stands by the way out.
  const { entrance, door } = breath;
  if (Math.hypot(entrance.x - door.x, entrance.z - door.z) > door.reach) {
    entry.fail('nobody who comes in could reach the door.');
  }
}
