import { Entry } from './entry.ts';
import type { Content } from './types.ts';
import { WARES } from './wares.ts';

/** How far past the reach of its shop a thing may stand, so that whoever reads its price can buy it. */
const BEYOND = 1.6;

/** Whatever stands at a stall is sold there, near enough to be bought from where its name is read. */
export function checkWares({ rods, bobbers, baits, hazards }: Content, problems: string[]): void {
  for (const { shop, sells, x, z, reach, wares } of WARES) {
    const list = new Entry(
      `Wares of ${sells ?? shop} at ${x.toFixed(1)}, ${z.toFixed(1)}`,
      problems,
    );
    // A stall of Undersold may have one thing out, and is checked by itself (`validateMarket.ts`).
    if (shop === 'market') continue;
    if (wares.length < 2 || wares.length > 6) list.fail('there are not two to six of them.');
    for (const ware of wares) {
      const { kind, id } = ware;
      const isSold = {
        rod: () =>
          rods.some(
            (one) => one.id === id && (shop === 'show' ? one.soldIn : one.soldIn === sells),
          ),
        bobber: () => bobbers.some((one) => one.id === id && one.soldIn === sells),
        bait: () => shop !== 'weather' && baits.some((one) => one.id === id && one.soldIn !== null),
        gear: () =>
          hazards.shops.some((one) => one.x === x && one.z === z && one.sells.includes(id)),
        look: () => false,
        decor: () => false,
        relic: () => false,
      }[kind];
      if (!isSold()) list.fail(`"${id}" is not sold there.`);
      if (kind === 'bait' && ware.on === undefined) list.fail(`"${id}" has nothing to lie in.`);
      if (Math.hypot(ware.x, ware.z) > reach + BEYOND) list.fail(`"${id}" stands too far off.`);
    }
  }
}
