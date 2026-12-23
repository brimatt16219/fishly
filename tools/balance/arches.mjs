// The times to beat on the course through the Whistling Arches.
//
// `pnpm arches` sails it with a stand-in who steers well, in every boat, and
// prints its best time with the `fair` and `swift` times that go into
// `packages/content/src/arches.ts`: nearly half as long again, and a seventh over that best. Run it
// again after changing a boat, the arches or the rules of sailing.

import { ARCHES, BOATS, SEA_MAP } from '../../packages/content/src/index.ts';
import { bestCourse, SeaMap, WalkMap } from '../../packages/shared/src/index.ts';

const sea = new SeaMap(SEA_MAP, new WalkMap(SEA_MAP));
const half = (seconds) => Math.ceil(seconds * 2) / 2;

const only = process.argv.slice(2);
for (const boat of BOATS) {
  if (only.length > 0 && !only.includes(boat.id)) continue;
  const best = bestCourse(ARCHES, boat, sea);
  if (!best) {
    console.log(`${boat.id.padEnd(18)} did not get through`);
    continue;
  }
  const { seconds, hand } = best;
  const now = ARCHES.times[boat.id];
  console.log(
    `${boat.id.padEnd(18)} best ${seconds.toFixed(1).padStart(5)}  fair ${half(seconds * 1.45)}  swift ${half(seconds * 1.15)}` +
      `  now ${now ? `${now.fair} / ${now.swift}` : 'none'}  (${hand.deep} m out, ease ${hand.ease}, early ${hand.early})`,
  );
}
