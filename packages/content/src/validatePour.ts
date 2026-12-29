import { placeNamed } from './districts.ts';
import { Entry, repeated } from './entry.ts';
import type { Content } from './types.ts';

/** The jugs of Swelter: every one leads on to the Basin, and every road brings a water of its own. */
export function checkPour({ pour, areas, sea, fish, secrets }: Content, problems: string[]): void {
  const list = new Entry('Pour', problems);
  const { jugs, roads } = pour;
  if (!placeNamed(sea, pour.place)) list.fail('there is no such place.');
  const waters = areas.find(({ id }) => id === pour.area)?.habitats.map(({ id }) => id) ?? [];
  list.choices('waters', [pour.habitat, ...roads.map(({ habitat }) => habitat)], waters);
  list.range('reach', pour.reach, 1, 5);
  list.range('flight', pour.flight, 0.5, 5);
  list.range('own', pour.own, 0, 60);
  list.range('stands', pour.stands, pour.own, 600);
  list.range('lasts', pour.lasts, 5, 300);
  list.range('most', pour.most, pour.lasts, 1200);
  // With more than there are bits in a whole number, a page could not be told which are spent.
  list.whole('the number of jugs', jugs.length, 1, 31);
  const last = Math.max(...jugs.map(({ shelf }) => shelf));
  list.whole('whole', pour.whole, 2, last + 1);
  jugs.forEach(({ shelf, to, road }, i) => {
    if (to === null) {
      if (shelf !== last || !roads[road ?? -1]) list.fail(`jug ${i} leads nowhere.`);
    } else if (to[0] === to[1] || to.some((one) => jugs[one]?.shelf !== shelf + 1)) {
      list.fail(`jug ${i} does not lead to two on the shelf below.`);
    }
  });
  const twice = repeated(jugs.flatMap(({ road }) => (road === undefined ? [] : [road])));
  if (twice !== undefined) list.fail(`two jugs pour into road ${twice}.`);
  for (const { id } of fish) {
    const secret = secrets[id];
    if (secret?.poured === undefined) continue;
    const entry = new Entry(`Fish "${id}"`, problems);
    entry.whole('poured', secret.poured, 2, jugs.length);
    if (!secret.habitats.every((one) => roads.some(({ habitat }) => habitat === one))) {
      entry.fail('poured asks for a pour, but it lives where none comes down.');
    }
  }
}
