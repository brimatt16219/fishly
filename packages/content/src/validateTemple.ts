import { placeNamed } from './districts.ts';
import { Entry } from './entry.ts';
import { RAIN_IDS } from './templeTypes.ts';
import type { Content } from './types.ts';

const LONGEST_READ = 110;

/** The temple of Swelter: every rain has a room and a water of its own, and its tricks can be done. */
export function checkTemple(content: Content, problems: string[]): void {
  const { temple, areas, insides, sea, quests } = content;
  const list = new Entry('Temple', problems);
  if (!placeNamed(sea, temple.place)) list.fail('there is no such place.');
  if (temple.rains.map(({ id }) => id).join() !== RAIN_IDS.join()) {
    list.fail('its rains must be all five, in the order of their doors.');
  }
  const waters = areas.find(({ id }) => id === temple.area)?.habitats.map(({ id }) => id) ?? [];
  const rooms = insides.flatMap((inside) => inside.rooms.map(({ id }) => id));
  list.choices(
    'waters',
    temple.rains.map(({ habitat }) => habitat),
    waters,
  );
  for (const room of [...temple.rains.map((one) => one.room), temple.cave]) {
    if (!rooms.includes(room)) list.fail(`"${room}" is no room of an inside.`);
  }
  for (const { id, name, reads, prize } of temple.rains) {
    const entry = new Entry(`Rain "${id}"`, problems);
    entry.text('name', name, 12);
    for (const line of reads) entry.text('what is read', line, LONGEST_READ);
    entry.whole('prize.coins', prize.coins, 0, 1_000_000);
    entry.whole('prize.xp', prize.xp, 0, 1_000_000);
  }
  const { drizzle, downpour, steam, dew, dry, figures, shoot } = temple;
  list.range('reach', temple.reach, 0.8, 3);
  list.whole('columns', drizzle.columns, 3, 9);
  list.whole('rows', drizzle.rows, 3, 9);
  list.range('heart', drizzle.heart, drizzle.size * 0.3, drizzle.size * 0.45);
  // One figure for the player to find is always another than what a dial begins with.
  list.whole('figures', figures.length, Math.max(downpour.marks, steam.dials.length + 1), 8);
  if (downpour.stones.length !== figures.length) list.fail('every figure needs its stone.');
  if (new Set([steam.vents.length, steam.plates.length, steam.dials.length]).size !== 1) {
    list.fail('the steam must have as many vents as plates and dials.');
  }
  list.whole('threads', dew.pegs.length, 2, 8);
  list.whole('the seconds of the dry room', dry.seconds, 20, 60);
  for (const id of shoot.quests) {
    if (!quests.some((quest) => quest.id === id)) list.fail(`"${id}" is no quest.`);
  }
}
