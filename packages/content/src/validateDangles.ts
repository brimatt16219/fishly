import { placeNamed } from './districts.ts';
import { Entry } from './entry.ts';
import type { Content } from './types.ts';

/** The Dangles: every isle can be walked to while nobody has tugged, and every pond has its water. */
export function checkDangles(
  { dangles, punts, areas, sea, insides, quests }: Content,
  problems: string[],
): void {
  const list = new Entry('The Dangles', problems);
  const { isles, bridges, falls, ride, warns, met, through } = dangles;
  if (!placeNamed(sea, dangles.place)) list.fail('there is no such place.');
  const waters = areas.find(({ id }) => id === dangles.area)?.habitats.map(({ id }) => id) ?? [];
  const ponds = isles.flatMap(({ pond }) => (pond ? [pond.habitat] : []));
  list.choices('waters', [met.habitat, through.habitat, punts.habitat, ...ponds], waters);
  const sheets = quests.find(({ id }) => id === punts.sheets.quest)?.steps[0]?.task;
  if (sheets?.by !== 'act' || sheets.count !== punts.sheets.spots.length)
    list.fail('there are not as many sheets on the cloud as are asked for.');
  const home = insides.find(({ rooms }) => rooms.some(({ id }) => id === dangles.room));
  if (!home?.doors.some(({ id }) => id === ride.door)) list.fail('nothing goes up to it.');
  const ways = home?.rooms.find(({ id }) => id === dangles.room)?.ways?.map(({ id }) => id) ?? [];
  const isle = (id: string) => isles.find((one) => one.id === id);
  for (const { id, a, b, stair } of bridges) {
    if (!isle(a) || !isle(b)) list.fail(`the bridge ${id} hangs on nothing.`);
    if (stair && (isle(a)?.post || isle(b)?.post)) list.fail(`the steps ${id} would tear.`);
    if (!stair && !ways.includes(`bridge-${id}`)) list.fail(`the bridge ${id} is no way.`);
  }
  // From the first, over what holds as they hang at rest.
  const reached = new Set([isles[0]?.id]);
  for (const _ of isles) {
    for (const { a, b, stair } of bridges) {
      if (!stair && isle(a)?.rest !== isle(b)?.rest) continue;
      if (reached.has(a)) reached.add(b);
      if (reached.has(b)) reached.add(a);
    }
  }
  for (const { id, post, rest } of isles) {
    if (!reached.has(id)) list.fail(`nobody can walk to ${id} before somebody tugs.`);
    if (post && rest >= dangles.heights) list.fail(`${id} can go no higher.`);
  }
  for (const { from, to } of falls) {
    if (!isle(from)?.post || !isle(to)?.pond) list.fail(`no water falls from ${from} to ${to}.`);
  }
  list.range('met.share', met.share, 0.1, 0.9);
  list.range('through.share', through.share, 0.1, 0.6);
  list.range('window', dangles.window, 0.15, dangles.swings / 4);
  list.whole('tugs', dangles.tugs, 2, 10);
  list.range('forgets', dangles.forgets, dangles.swings * 2, 60);
  list.range('warns.up', warns.up, 2, 15);
  list.range('warns.down', warns.down, 5, 30);
  list.range('rises', dangles.rises, 2, 10);
  list.range('hangs', dangles.hangs, 60, 600);
  list.range('ride.seconds', ride.seconds, ride.under + 2, 20);
  if (ride.lands.length < 4) list.fail('those who come up together stand in each other.');
}
