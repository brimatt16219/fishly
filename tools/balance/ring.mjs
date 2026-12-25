// The times to beat on the round of the crown of the Stormcrown Isles, on that of the bells of
// the Sunken Choir, and on that of Soundings with a rope.
//
// `pnpm ring` sails it with a stand-in who steers well, in every boat, and prints its best
// with the `fair` and `swift` times that go into `packages/content/src/ring.ts`, `choirRound.ts` and
// `godsdeepRound.ts`: a quarter over that best, and a twelfth. Run it again after changing a boat, the gates or the
// rules of sailing.

import { BOATS, CHOIR_ROUND, RING, ROPE_ROUND, SEA_MAP } from '../../packages/content/src/index.ts';
import { bestRing, SeaMap, WalkMap } from '../../packages/shared/src/index.ts';

const sea = new SeaMap(SEA_MAP, new WalkMap(SEA_MAP));
for (const [name, rules] of Object.entries({
  'ring.ts': RING,
  'choirRound.ts': CHOIR_ROUND,
  'godsdeepRound.ts': ROPE_ROUND,
})) {
  console.log(name);
  for (const boat of BOATS) {
    const best = bestRing(rules, boat, sea);
    if (best === undefined) {
      console.log(`${boat.id.padEnd(18)} did not get round`);
      continue;
    }
    const now = rules.times[boat.id];
    console.log(
      `    ${boat.id}: { fair: ${Math.ceil(best * 1.25)}, swift: ${Math.ceil(best * 1.08)} },`.padEnd(
        52,
      ) + ` best ${best.toFixed(1)}  now ${now ? `${now.fair} / ${now.swift}` : 'none'}`,
    );
  }
}
