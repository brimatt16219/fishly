import type { Recipe } from '../gearTypes.ts';
import type { HazardGround } from '../hazardTypes.ts';
import { sideWalls } from '../maps/edges.ts';
import footprintsData from '../maps/footprints.json' with { type: 'json' };
import { type Row, scatter, seeded } from '../maps/rows.ts';
import type { Corner, Footprints, Placement, Townsperson } from '../types.ts';
import shape from './provingGround.json' with { type: 'json' };
import type { LargePlaceData, PlacePart } from './types.ts';

type Outline = readonly Corner[];

const COLUMNS = ['a', 'b', 'c', 'd', 'e'] as const;
/** The middle first, where the dock is. */
const NEAREST_FIRST = ['c', 'b', 'd', 'a', 'e'] as const;
type PartId = `${(typeof COLUMNS)[number]}${1 | 2}`;

const LEVELS = shape.levels as unknown as readonly [number, number, number, number, number];
/** How far over its band a pool's water lies. */
const POOL = 0.24;
/** A flight of stairs of Coral Steps, which are what lead from band to band. */
const RUN = 4.68;
const WIDTH = 2.4;
const OUTSIDE = 3.2;

/** What stands on each band, as thickly as on Coral Steps: models we have, by how many versions each has. */
const GROWS: readonly (readonly (readonly [string, number])[])[] = [
  [
    ['palm', 3],
    ['rock', 4],
    ['boulder', 3],
    ['driftwood', 2],
    ['shells', 2],
    ['barrel', 1],
    ['fish-crate', 1],
    ['parasol-table', 2],
  ],
  [
    ['cottage', 2],
    ['house-narrow', 4],
    ['blossom-tree', 3],
    ['petals', 3],
    ['bush', 3],
    ['flowers', 3],
    ['crate', 2],
    ['barrel', 1],
    ['bench', 1],
    ['amphora', 3],
    ['tree-round', 3],
  ],
  [
    ['tree-pine', 3],
    ['stump', 1],
    ['log-pile', 1],
    ['bush', 3],
    ['rock', 4],
    ['flowers', 3],
    ['tree-round', 3],
  ],
  [
    ['reef-brain', 3],
    ['reef-staghorn', 3],
    ['reef-fan', 3],
    ['coral-crust', 4],
    ['anemone', 3],
    ['amphora', 3],
    ['god-baluster', 2],
    ['succulents', 3],
  ],
  [
    ['boulder', 3],
    ['rock', 4],
    ['tree-pine', 3],
    ['bougainvillea', 3],
    ['god-marble', 1],
    ['petals', 3],
  ],
];
/** For each band of a part: things, and lamps among them. */
const THINGS = 172;
const LAMPS = 14;

const flightsOf = (band: number): readonly number[] => shape.flights[band] ?? [];
const riserOf = (band: number): Outline => (shape.risers[band] ?? []) as unknown as Outline;

/** The height of a line at some x: every line of it runs from west to east. */
function lineAt(line: Outline, x: number): number {
  const next = Math.max(
    1,
    line.findIndex(([at]) => at >= x),
  );
  const [ax, az] = line[next - 1] ?? [0, 0];
  const [bx, bz] = line[next] ?? [0, 0];
  return bx === ax ? az : az + ((bz - az) * (x - ax)) / (bx - ax);
}

/** A riser between two spots along x, with nothing where a flight of stairs goes through it. */
function riserWalls(band: number, from: number, to: number): Corner[][] {
  const line = riserOf(band);
  const gaps = flightsOf(band).filter((x) => x > from && x < to);
  const ends = [from, ...gaps.flatMap((x) => [x - WIDTH / 2, x + WIDTH / 2]), to];
  const walls: Corner[][] = [];
  for (let i = 0; i < ends.length; i += 2) {
    const [a = from, b = to] = [ends[i], ends[i + 1]];
    walls.push([
      [a, lineAt(line, a)],
      ...line.filter(([x]) => x > a && x < b),
      [b, lineAt(line, b)],
    ]);
  }
  return walls;
}

const box = (x: number, z: number, halfX: number, halfZ: number): Corner[] => [
  [x - halfX, z - halfZ],
  [x + halfX, z - halfZ],
  [x + halfX, z + halfZ],
  [x - halfX, z + halfZ],
];

/** The other way to its first coat, out of parts that there are already. */
export const PROVING_RECIPES: readonly Recipe[] = [
  {
    id: 'felted-coat',
    makes: { kind: 'key', id: 'felted-coat' },
    level: 10,
    area: 'lanternquay',
    parts: [
      { id: 'tarred-twine', count: 12 },
      { id: 'dream-down', count: 4 },
    ],
    coins: 5_000,
  },
];

/**
 * Cold in the two columns to the west, storm and depth in the two to the
 * east, each band a grade worse than the one before. The beach and the column
 * in the middle ask for nothing.
 */
function hazardsOf(id: PartId): HazardGround[] {
  const [minX = 0, minZ = 0, maxX = 0] = shape.parts[id].box;
  const column = id[0] ?? '';
  const kind = ({ a: 'cold', b: 'cold', d: 'storm', e: 'depth' } as const)[column];
  if (!kind) return [];
  const grades: readonly [grade: number, from: number, to: number][] =
    kind === 'depth'
      ? [
          [1, 20, 60],
          [2, -20, 20],
          [3, -100, -20],
        ]
      : [
          [1, -20, 60],
          [2, -100, -20],
        ];
  return grades.flatMap(([grade, from, to]) => {
    const [low, high] = [Math.max(from, minZ), Math.min(to, minZ + 100)];
    if (low >= high) return [];
    const outline: Corner[] = [
      [minX, low],
      [maxX, low],
      [maxX, high],
      [minX, high],
    ];
    return [{ kind, grade, outline }];
  });
}

function partOf(id: PartId): PlacePart {
  const { box: covers, bands } = shape.parts[id];
  const [minX = 0, minZ = 0, maxX = 0, maxZ = 0] = covers;
  const within = (x: number, z: number): boolean => x > minX && x < maxX && z > minZ && z <= maxZ;
  const pools = shape.pools
    .filter(({ x, z }) => within(x, z + 4))
    .map((pool) => ({ ...pool, outline: pool.outline as unknown as Outline }));
  const walkways: Row[] = [];
  const walls: Corner[][] = [];
  const clear: Corner[][] = [];
  shape.risers.forEach((_, band) => {
    const z = lineAt(riserOf(band), (minX + maxX) / 2);
    if (z > minZ && z < maxZ) walls.push(...riserWalls(band, minX, maxX));
    for (const x of flightsOf(band)) {
      const at = lineAt(riserOf(band), x);
      if (!within(x, at)) continue;
      walkways.push([band === 0 ? 'stair-flight-low' : 'stair-flight', x, LEVELS[band] ?? 0, at]);
      const run = band === 0 ? 3.24 : RUN;
      walls.push(
        ...sideWalls({ x, z: at + run / 2, width: WIDTH, depth: run + 0.4 }, 'z'),
        ...sideWalls({ x, z: at + run / 2 + 0.2, width: OUTSIDE, depth: run + 0.4 }, 'z'),
      );
      clear.push(box(x, at + run / 2, 2.6, run / 2 + 4));
    }
  });
  for (const { outline } of pools) {
    walls.push([...outline, outline[0] ?? [0, 0]]);
    clear.push(...[outline.map((corner) => corner)]);
  }
  if (id === 'c1') {
    walkways.push(
      ['dock-straight', 0, 0, 97.5],
      ['dock-straight', 0, 0, 100.5],
      ['dock-end', 0, 0, 103.8],
    );
    clear.push(box(0, 88, 4, 12), box(-14, 84, 4, 5), box(12, 84, 4, 5));
  }
  // A way along the middle of every band, from end to end.
  for (const z of [80, 40, 0, -40, -80]) clear.push(box(0, z, 200, 3.2));

  const footprints = footprintsData as unknown as Footprints;
  const seed = COLUMNS.indexOf(id[0] as 'a') * 10 + Number(id[1]);
  const things: Placement[] = [];
  const lamps: Placement[] = [];
  bands.forEach((outline, band) => {
    if (!outline) return;
    const area = outline as unknown as Outline;
    const deep = Math.abs(lineAt(area, minX) - (area.at(-1)?.[1] ?? 0));
    const share = Math.min(1, deep / 40);
    const y = LEVELS[band] ?? 0;
    const more = (
      models: readonly (readonly [string, number])[],
      count: number,
      sizes: readonly [number, number],
      number: number,
    ): Placement[] =>
      scatter(
        { models, area, avoid: clear, y, count, gap: 0.15, sizes, seed: seed * 100 + number },
        [...things, ...lamps],
        footprints,
      );
    lamps.push(...more([['stone-lantern', 2]], Math.round(LAMPS * share), [1, 1], band));
    things.push(...more(GROWS[band] ?? [], Math.round(THINGS * share), [0.7, 1], band + 20));
  });
  // Nothing hangs over into the next part, or the edge of a cliff.
  const random = seeded(seed);
  return {
    id,
    box: [minX, minZ, maxX, maxZ],
    shore: [[`isle-proving-ground-${id}`, 0, 0, 0]],
    lawn: [[`isle-proving-ground-${id}-green`, 0, 0, 0]],
    walkways,
    lamps: [
      ...lamps.map(rowOf),
      ...(id === 'c1' ? [['dream-shrine', -14, LEVELS[0], 83, 0] as Row] : []),
    ],
    things: [
      ...things.map(rowOf),
      ...(id === 'c1'
        ? [
            ['landing-bell', 3.4, LEVELS[0], 91, -15] as Row,
            ['step-stall', 12, LEVELS[0], 83, 0, 1] as Row,
          ]
        : []),
    ],
    land: Object.fromEntries(
      bands.flatMap((outline, band) =>
        outline ? [[BANDS[band] ?? 'sand', outline as unknown as Outline]] : [],
      ),
    ),
    walls,
    waters: [],
    terraces: bands
      .flatMap((outline, band) =>
        outline && band > 0
          ? [{ y: LEVELS[band] ?? 0, outline: outline as unknown as Outline }]
          : [],
      )
      .reverse(),
    pools: pools.map(({ band, outline }) => ({
      habitat: 'channels',
      y: (LEVELS[band] ?? 0) + POOL,
      outline,
    })),
    falls: pools.map(({ band, x, z }) => ({
      x,
      z: z + 0.05,
      out: 0.55,
      from: (LEVELS[band + 1] ?? 0) + 0.3,
      to: (LEVELS[band] ?? 0) + POOL,
      width: 1.7,
    })),
    sounds: [
      {
        effect: 'plunk',
        x: (minX + maxX) / 2 + (random() - 0.5) * 30,
        z: (minZ + maxZ) / 2,
        every: { least: 4, most: 9 },
      },
    ],
    blocking: { 'stone-lantern': 0.5, 'dream-shrine': 0.9 },
    hazards: hazardsOf(id),
  };
}

/** Two people to a part, with the models of others, on the way along a band. */
export function provingFolk(): Townsperson[] {
  const { sea, parts } = makeProvingGround();
  const models = ['hattie', 'bascombe', 'petra', 'ambrose', 'morwen', 'gideon', 'nell', 'tamsin'];
  return parts.flatMap(({ id, box: [minX, minZ] }, part) =>
    [0, 1].map((i): Townsperson => {
      const isFront = minZ === 0;
      const band = isFront ? i : 3 + i;
      return {
        id: `proving-${id}-${i + 1}`,
        model: models[(part * 2 + i) % models.length] ?? 'hattie',
        name: `Trial ${id.toUpperCase()}${i + 1}`,
        role: 'Stand-in',
        area: 'open-sea',
        x: sea.x + minX + 25 + i * 30,
        y: LEVELS[band] ?? 0,
        z: sea.z + (isFront ? 80 - i * 40 : -40 - i * 40),
        turn: 20,
        reach: 2.2,
        greeting: 'Mind the step.',
        lines: ['I only stand here to be counted.'],
      };
    }),
  );
}

/** What each band is called, as the land under it: the chart is coloured by these. */
const BANDS = ['sand', 'lawn', 'terrace', 'step1', 'step2'] as const;

const rowOf = ({ model, x, y, z, turn = 0, variant = 0, scale = 1 }: Placement): Row => [
  model,
  Math.round(x * 100) / 100,
  y,
  Math.round(z * 100) / 100,
  Math.round((turn * 180) / Math.PI),
  variant,
  Math.round(scale * 100) / 100,
];

/**
 * The proving ground (task 5.2): 400 by 200 m of plain ground in five bands,
 * each a step higher than the one before, in ten parts of 80 by 100 m, with
 * as many things on them as Coral Steps has on its. It lies where Frostspire
 * Reach will, for whoever starts the game with `FISHLY_PROVING=1`.
 */
export function makeProvingGround(): LargePlaceData {
  return {
    sea: {
      id: 'proving-ground',
      name: 'The Proving Ground',
      note: 'Where large places are tried. No player ever sees it.',
      x: -60,
      z: -960,
      radius: 226,
      half: [200, 100],
    },
    area: 'open-sea',
    dock: {
      x: 1.8,
      z: 91,
      reach: 3,
      name: 'The Proving Ground',
      sells: false,
      ferry: true,
      moorings: [
        { x: -4.4, z: 101, turn: 0, length: 6.3, beam: 2.4 },
        { x: 0, z: 109, turn: -90, length: 15, beam: 4.7 },
      ],
    },
    wakes: [
      [-14, 87],
      [-12.6, 87.4],
      [-15.4, 87.4],
      [-14, 88.4],
    ],
    gearShop: {
      x: 12,
      z: 85.4,
      reach: 2.2,
      name: 'Weather gear',
      sells: [
        'felted-coat',
        'down-suit',
        'oilskins',
        'glass-clogs',
        'canvas-suit',
        'brass-suit',
        'pressure-suit',
      ],
    },
    parts: NEAREST_FIRST.flatMap((column) => [partOf(`${column}1`), partOf(`${column}2`)]),
  };
}
