// What lies on an island, and whether a player gets there. Run: pnpm island hollowkeel
//
// For whoever joins small places into a big one (`docs/research/big-islands.md`). It looks
// through all the game data for spots, and prints:
//   - what still lies where the old places were, and has to come along (`pnpm island hollowkeel old`);
//   - every spot on the island that nobody can walk to from its landing (`pnpm island hollowkeel`,
//     with `all` to see the others too). A spot out on the water is meant for boats, as a rule;
//   - how near all that moves comes to it: the Dawdler, Raftmarket, the Lantern Drift, the strays;
//   - the way in seconds on foot from its landing to each of its districts and people;
//   - how wide that way is where it is narrowest: a main way is 3 m, a lane 2 m, and less is marked;
//   - every bridge, flight and door without 2.5 m of free level ground before it. A flight that is
//     part of the ground, and not a walkway of its own, is only known at Rosewater: walk the others.

import * as C from '../../packages/content/src/index.ts';
import { DRIFT_WAY } from '../../packages/content/src/planned.ts';
import * as SECRET from '../../packages/content/src/secret.ts';
import { DawdlerRound, strayAt, WalkMap } from '../../packages/shared/src/index.ts';
import {
  doorsOf,
  endsOf,
  freeBefore,
  LEVEL_GROUND,
  stairEnds,
  Ways,
} from '../../packages/shared/src/ways.ts';

const [id, what] = process.argv.slice(2);
const { SEA, DISTRICTS, OLD_PLACES, DAWDLER, RAFTMARKET, STRAYS } = C;
const island = SEA.places.find((one) => one.id === id);
if (!island) {
  console.log(
    `pnpm island <id> [old | all]. Islands: ${SEA.places.map((one) => one.id).join(' ')}`,
  );
  process.exit(1);
}
const parts = DISTRICTS.filter(({ of }) => of === id);

/** Every spot of the data within one of the circles: where it is written, and what it is. */
function spotsWithin(circles) {
  const found = new Map();
  const seen = new WeakSet();
  const put = (path, name, x, z) => {
    if (!circles.some(([cx, cz, r]) => Math.hypot(x - cx, z - cz) < r)) return;
    const key = `${x.toFixed(1)}, ${z.toFixed(1)}`;
    if (!found.has(key)) found.set(key, { x, z, words: `${path} ${name}` });
  };
  const look = (one, path, deep) => {
    if (!one || typeof one !== 'object' || seen.has(one) || deep > 14) return;
    seen.add(one);
    if (typeof one.x === 'number' && typeof one.z === 'number') {
      put(path, one.id ?? one.name ?? one.model ?? '', one.x, one.z);
    }
    for (const [key, value] of Object.entries(one)) {
      if (typeof value === 'object') look(value, `${path}.${value?.id ?? key}`, deep + 1);
    }
  };
  for (const module of [C, SECRET]) {
    for (const [key, value] of Object.entries(module)) {
      // The maps are what everything else is measured by.
      if (/MAP|OLD_PLACES|SEA$|CONTENT/.test(key)) continue;
      look(value, key, 0);
    }
  }
  const { maps: _, sea: __, ...rest } = SECRET.CONTENT;
  look(rest, 'CONTENT', 0);
  return [...found.values()];
}

if (what === 'old') {
  const old = parts.flatMap((one) => (OLD_PLACES[one.id] ? [OLD_PLACES[one.id]] : []));
  for (const { x, z, words } of spotsWithin(old.map(([x, z, r]) => [x, z, r + 14]))) {
    console.log(`${x}, ${z}`.padEnd(18), words);
  }
  process.exit(0);
}

const walk = new WalkMap(C.SEA_MAP);
const docks = SECRET.CONTENT.boatDocks.filter((one) => {
  return Math.hypot(one.x - island.x, one.z - island.z) < island.radius;
});
const STEP = 0.5;
const PACE = SECRET.CONTENT.movement?.speed ?? 4.4;
const reached = new Map();
const [dock] = docks;
if (!dock) throw new Error(`No landing on ${id}`);
let edge = [];
for (let i = -6; i <= 6; i++) {
  for (let j = -6; j <= 6; j++) {
    const spot = [Math.round(dock.x / STEP) + i, Math.round(dock.z / STEP) + j];
    if (edge.length === 0 && walk.fits(spot[0] * STEP, spot[1] * STEP)) edge = [spot];
  }
}
for (const [i, j] of edge) reached.set(`${i},${j}`, 0);
while (edge.length > 0) {
  const next = [];
  for (const [i, j] of edge) {
    const so = reached.get(`${i},${j}`);
    for (const [di, dj] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const [a, b] = [i + di, j + dj];
      if (reached.has(`${a},${b}`) || !walk.fits(a * STEP, b * STEP)) continue;
      if (!walk.fits((i + di / 2) * STEP, (j + dj / 2) * STEP)) continue;
      reached.set(`${a},${b}`, so + STEP);
      next.push([a, b]);
    }
  }
  edge = next;
}
/** The way there in metres, square by square and so rather more than it is, or nothing. */
const wayTo = (x, z, reach) => {
  let best;
  const n = Math.ceil(reach / STEP);
  for (let i = -n; i <= n; i++) {
    for (let j = -n; j <= n; j++) {
      const [a, b] = [Math.round(x / STEP) + i, Math.round(z / STEP) + j];
      if (Math.hypot(a * STEP - x, b * STEP - z) > reach) continue;
      const long = reached.get(`${a},${b}`);
      if (long !== undefined && (best === undefined || long < best)) best = long;
    }
  }
  return best;
};
console.log(`${island.name}: ${Math.round(reached.size * STEP * STEP)} square metres to walk on`);
const ways = new Ways(walk, island, dock);
/** A spot from the island's own middle, as its files have it. */
const own = ({ x, z }) => `${(x - island.x).toFixed(1)}, ${(z - island.z).toFixed(1)}`;
const widthTo = (one) => {
  const way = parts.includes(one) ? (ways.to(one, 12) ?? ways.to(one, 24)) : ways.to(one);
  if (!way) return '';
  return `${way.wide.toFixed(1)} m wide${way.wide < 2 ? ` TOO NARROW at ${own(way.at)}` : ''}`;
};
for (const one of [
  ...parts,
  ...C.TOWNSFOLK.people.filter(
    ({ x, z }) => Math.hypot(x - island.x, z - island.z) < island.radius,
  ),
]) {
  const way = wayTo(one.x, one.z, 5);
  // Along the squares a slanting way is longer than it is on foot.
  console.log(
    ' ',
    one.name.padEnd(22),
    way === undefined ? 'NOT REACHED' : `${Math.round((way * 0.82) / PACE)} s from the landing`,
    widthTo(one),
  );
}
console.log(`\nStairs, bridges and doors with less than ${LEVEL_GROUND} m free before them:`);
const near = ({ x, z }) => Math.hypot(x - island.x, z - island.z) < island.radius;
for (const end of [
  ...endsOf(C.SEA_MAP, island),
  ...C.BROAD_STAIRS.flatMap(stairEnds).filter(near),
  ...doorsOf(
    C.INSIDES.flatMap(({ doors }) => doors),
    island,
  ),
]) {
  const free = freeBefore(walk, end);
  if (free < LEVEL_GROUND - 0.15) {
    console.log(' ', end.name.padEnd(24), own(end).padEnd(16), `${free.toFixed(1)} m`);
  }
}
console.log('\nSpots that nobody walks to within 1.6 m:');
for (const { x, z, words } of spotsWithin([[island.x, island.z, island.radius]])) {
  const isThere = wayTo(x, z, 1.6) !== undefined;
  if (!isThere)
    console.log(' ', `${x}, ${z}`.padEnd(18), walk.waterAt(x, z)?.habitat ?? 'land', '|', words);
  else if (what === 'all') console.log('  reached', `${x}, ${z}`.padEnd(18), words);
}

const clear = (x, z) => Math.hypot(x - island.x, z - island.z) - island.radius;
const round = new DawdlerRound(DAWDLER);
const least = (all) => Math.round(Math.min(...all));
const drift = DRIFT_WAY.slice(1).flatMap(([bx, bz], i) => {
  const [ax, az] = DRIFT_WAY[i];
  return Array.from(
    { length: 21 },
    (_, n) => clear(ax + ((bx - ax) * n) / 20, az + ((bz - az) * n) / 20) - 15,
  );
});
console.log('\nHow near they come to its edge, in metres:');
console.log(
  '  the Dawdler',
  least(
    Array.from({ length: 2880 }, (_, i) => {
      const at = round.at((i * round.seconds) / 2880);
      return clear(at.x, at.z);
    }),
  ),
  '(more than 34)',
);
console.log(
  '  Raftmarket',
  least(RAFTMARKET.berths.map(({ x, z }) => clear(x, z))),
  '(more than 23)',
);
console.log('  the Lantern Drift', least(drift), '(more than 20)');
for (const stray of STRAYS.weathers) {
  const near = Array.from({ length: 4320 }, (_, i) => {
    const at = strayAt(STRAYS, stray, 1.7e9 + i * 20);
    return clear(at.x, at.z);
  });
  console.log(`  ${stray.name}`, least(near), `(more than ${STRAYS.radius})`);
}
