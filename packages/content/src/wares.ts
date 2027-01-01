import { besideStores, storesAt } from './camps.ts';
import { HAZARDS } from './hazards.ts';
import { SHOWN, SHOWROOM } from './insides/quayShops.ts';
import type { CampId } from './maps/campThings.ts';
import { SHOPS } from './shops.ts';
import { MARKET } from './undersold.ts';

/**
 * Things for sale that stand at the stall that sells them, as they look. One
 * walks up to a rod, reads its name and price, and buys it, and sees it every
 * day until then. They are for the eye: nothing is walked into, and the shop
 * is the same without them.
 */
export interface Ware {
  kind: 'rod' | 'bobber' | 'bait' | 'gear' | 'look' | 'decor' | 'relic';
  id: string;
  /** From the spot where the shop is used, in metres on the world's own axes. */
  x: number;
  z: number;
  /** How high its foot is over the ground at that spot. */
  y: number;
  /** The way it faces, in degrees: 0 is towards +z, where the first camera looks from. */
  turn?: number;
  /** How far a rod leans over from upright, in degrees, away from the way it faces. */
  lean?: number;
  scale?: number;
  /** A model it stands on or in, on the ground under it. A bait has only this, and its picture on the tag. */
  on?: string;
}

/** The things at one shop, by the spot where it is used. */
export interface WareStand {
  /** `show`: they are not for sale here, and their tags say where they are. */
  shop: 'shop' | 'bait' | 'weather' | 'market' | 'show';
  /** What the shop sells: the `wares` of a tackle shop, a stall of Undersold by its id, and nothing for the others. */
  sells?: string;
  /** The nights its things lie there, at Undersold: the even ones or the odd. */
  night?: number;
  /** After how many nights they are out again: two if left out. */
  round?: number;
  x: number;
  z: number;
  reach: number;
  wares: readonly Ware[];
}

const rodShop = (sells: string, wares: readonly Ware[]): WareStand[] =>
  SHOPS.rodShops
    // A counter that names its own few rods does not put the wares of its sea before the door.
    .filter((shop) => shop.wares === sells && !shop.rods)
    .map(({ x, z, reach }) => ({ shop: 'shop', sells, x, z, reach, wares }));

/** A rod stands a little larger than in the hand, so that it is seen from across a square. */
const rod = (id: string, x: number, z: number, lean = 10, turn = 0): Ware => ({
  kind: 'rod',
  id,
  x,
  y: 0,
  z,
  lean,
  turn,
  scale: 1.3,
});
const bobber = (id: string, x: number, y: number, z: number, on?: string): Ware => ({
  kind: 'bobber',
  id,
  x,
  y,
  z,
  ...(on !== undefined && { on }),
});
const bait = (id: string, x: number, z: number, on: string): Ware => ({
  kind: 'bait',
  id,
  x,
  y: 0,
  z,
  on,
});

/** One at each end of the counter of a camp. */
const ENDS = [-1.3, 1.3] as const;
const campBait = (id: CampId, ...baits: readonly [string, string]): Ware[] =>
  ENDS.map((along, i) => {
    const { x, z } = besideStores(id, along);
    return bait(baits[i] ?? '', x, z, i === 0 ? 'bit-bucket' : 'bit-jar');
  });

/**
 * Those who sell bait and nothing else, in the order of `SHOPS.baitShops`.
 * Things stand where nobody can walk or at the very edge of it, by the maps
 * that players walk by. A main rod that waits for a deed has a stand of its
 * own in the world (`stands` of its quest), so none is here a second time.
 */
const BAIT_STALLS: readonly (readonly Ware[])[] = [
  // By the vat of oil on Frostspire Reach.
  [bait('hot-crumb', -1, -1.1, 'bit-bucket'), bait('marrow-dab', 0, -1.5, 'bit-jar')],
  // At the hut on Pedlar's Stack.
  [
    bait('lugworm', 0.2, -1, 'bit-bucket'),
    bait('shore-shrimp', -1.6, 2.2, 'bit-basket'),
    bait('glowpaste', -0.9, 1.2, 'bit-jar'),
  ],
  // Beside Una's stall.
  [bait('peeler-crab', 0.35, 1.45, 'bit-basket'), bait('eel-strip', 0.75, 2.05, 'bit-bucket')],
  // On the quay of Mistmere Fen.
  [bait('glow-grub', -0.5, -0.9, 'bit-jar'), bait('bloodmoon-leech', 0.2, -0.9, 'bit-jar')],
  // At the second hut, for the lake; and at the last camp, for the sky.
  campBait('camp-two', 'hot-crumb', 'marrow-dab'),
  campBait('camp-last', 'glow-grub', 'eel-strip'),
];

/** What stands on the boards of Undersold, one stand for what is always there and one for each night of a stall's round. */
const MARKET_STANDS: readonly WareStand[] = MARKET.stalls.flatMap(
  ({ id: sells, x, z, reach, shelf, round = 2, wares }) =>
    [undefined, ...Array.from({ length: round }, (_, night) => night)].flatMap(
      (night): WareStand[] => {
        const out = wares.filter((ware) => ware.night === night);
        if (out.length === 0) return [];
        return [
          {
            shop: 'market',
            sells,
            x,
            z,
            reach,
            ...(night !== undefined && { night, round }),
            wares: out.map(({ kind, id }, i): Ware => {
              const spot = shelf[i] ?? { x: 0, y: 0, z: 0 };
              const isRod = kind === 'rod';
              return {
                kind,
                id,
                ...spot,
                ...(isRod && { lean: i === 0 ? -8 : 8, turn: 90, scale: 1.3 }),
                ...(kind === 'look' && { scale: 0.8 }),
                ...(kind === 'decor' && { scale: 0.62 }),
                ...(kind === 'bait' && { on: i === 0 ? 'bit-jar' : 'bit-basket' }),
              };
            }),
          },
        ];
      },
    ),
);

const SOLD_HERE = ['quayside-rod', 'lamplighter-rod'] as const;
/** One from each shop that a player comes to next, the nearest first. */
const SOLD_ELSEWHERE = [
  'buttress-rod',
  'derrick-rod',
  'bogoak-rod',
  'highflier-rod',
  'toothpick-rod',
  'sledge-runner-rod',
] as const;

export const WARES: readonly WareStand[] = [
  ...MARKET_STANDS,
  // In the showroom: what is sold here on the two plinths, the case of floats and the desk.
  ...rodShop('lanternquay', [
    ...SOLD_HERE.map((id, i) => {
      const [x, z] = SHOWN.plinths[i] ?? [0, 0];
      return { ...rod(id, x - SHOWROOM.x, z - SHOWROOM.z, 4), y: 0.4, scale: 1.5 };
    }),
    ...['striped-quill', 'bath-duck', 'little-buoy'].map((id, i) =>
      bobber(id, SHOWN.case.x - SHOWROOM.x, 0.82, SHOWN.case.z - SHOWROOM.z + (i - 1) * 0.65),
    ),
    bait('hour-biscuit', -2, -2, 'bit-jar'),
  ]),
  // Along its back wall, rods of the other shops of this sea, for whoever wants something to sail for.
  ...SHOPS.rodShops
    .filter(({ wares }) => wares === 'lanternquay')
    .map(
      ({ x, z, reach }): WareStand => ({
        shop: 'show',
        x,
        z,
        reach,
        wares: SOLD_ELSEWHERE.map((id, i) => {
          const [dx, dz] = SHOWN.back[i] ?? [0, 0];
          return { ...rod(id, dx - SHOWROOM.x, dz - SHOWROOM.z, 6), y: 0.24, scale: 1.2 };
        }),
      }),
    ),
  ...rodShop('coral-steps', [
    rod('buttress-rod', -1.6, -0.95),
    rod('wishribbon-rod', -1.6, -1.45),
    rod('spillway-rod', 1.6, -1.2),
    bobber('teacup-crab', -0.7, 1, -1.1),
    bobber('pearl-clam', 0.4, 1, -1.1),
    bait('daylight-button', 2.1, -0.8, 'bit-jar'),
  ]),
  ...rodShop('midway-isles', [
    rod('derrick-rod', 0.2, -0.95),
    bobber('little-keg', -0.5, 0.95, 1.2),
    bait('treacle-toffee', 1, -0.8, 'bit-jar'),
  ]),
  // Under the arcade of Rosewater: the rod that finds things, and something that shines.
  ...SHOPS.rodShops
    .filter(({ rods }) => rods?.includes('finders-keepers-rod'))
    .map(
      ({ x, z, reach }): WareStand => ({
        shop: 'shop',
        sells: 'midway-isles',
        x,
        z,
        reach,
        wares: [
          rod('finders-keepers-rod', -1.1, -0.9),
          bait('daylight-button', 1.2, -0.9, 'bit-jar'),
        ],
      }),
    ),
  // In Brass Row of Burnishaw: the rod that comes in four pieces, and something to keep them in.
  ...SHOPS.rodShops
    .filter(({ rods }) => rods?.includes('some-assembly-rod'))
    .map(
      ({ x, z, reach }): WareStand => ({
        shop: 'shop',
        sells: 'midway-isles',
        x,
        z,
        reach,
        wares: [rod('some-assembly-rod', -1.1, -0.9), bait('glow-grub', 1.2, -0.9, 'bit-jar')],
      }),
    ),
  // On Thunderhearth: beside the stall of Garnet Bellweather, and by the water of the Ringing Room.
  ...SHOPS.rodShops
    .filter(({ rods }) => rods?.includes('stand-back-rod'))
    .map(
      ({ x, z, reach }): WareStand => ({
        shop: 'shop',
        sells: 'far-isles',
        x,
        z,
        reach,
        wares: [rod('stand-back-rod', 1.1, -0.9), bait('glow-grub', 1.5, 0.9, 'bit-jar')],
      }),
    ),
  ...SHOPS.rodShops
    .filter(({ rods }) => rods?.includes('twice-in-one-place-rod'))
    .map(
      ({ x, z, reach }): WareStand => ({
        shop: 'shop',
        sells: 'far-isles',
        x,
        z,
        reach,
        wares: [
          rod('twice-in-one-place-rod', 1.2, -0.9),
          bait('thunder-shrimp', 0.6, 0.9, 'bit-jar'),
        ],
      }),
    ),
  // On Glowering: beside the stall of Wendeline Murk, and in the Last Light.
  ...SHOPS.rodShops
    .filter(({ rods }) => rods?.includes('not-that-way-rod'))
    .map(
      ({ x, z, reach }): WareStand => ({
        shop: 'shop',
        sells: 'far-isles',
        x,
        z,
        reach,
        wares: [rod('not-that-way-rod', -1.1, -0.9), bait('lugworm', -1.5, 0.9, 'bit-jar')],
      }),
    ),
  ...SHOPS.rodShops
    .filter(({ rods }) => rods?.includes('up-all-night-rod'))
    .map(
      ({ x, z, reach }): WareStand => ({
        shop: 'shop',
        sells: 'far-isles',
        x,
        z,
        reach,
        wares: [rod('up-all-night-rod', 1.1, -0.9), bait('glow-grub', 1.5, 0.9, 'bit-jar')],
      }),
    ),
  // On Duskquill: beside the shop of Letitia Bodkin, and on the cradle of the Place Left Out.
  ...SHOPS.rodShops
    .filter(({ rods }) => rods?.includes('eternal-student-rod'))
    .map(
      ({ x, z, reach }): WareStand => ({
        shop: 'shop',
        sells: 'far-isles',
        x,
        z,
        reach,
        wares: [rod('eternal-student-rod', 1.1, -0.9), bait('glow-grub', 1.5, 0.9, 'bit-jar')],
      }),
    ),
  ...SHOPS.rodShops
    .filter(({ rods }) => rods?.includes('wishful-thinking-rod'))
    .map(
      ({ x, z, reach }): WareStand => ({
        shop: 'shop',
        sells: 'far-isles',
        x,
        z,
        reach,
        wares: [rod('wishful-thinking-rod', 0, -1.3), bait('glow-grub', 1.6, -0.9, 'bit-jar')],
      }),
    ),
  // On Nodaway: beside the stall of Ottoline Quilt, and in the cradle of the Hollow.
  ...SHOPS.rodShops
    .filter(({ rods }) => rods?.includes('this-way-up-rod'))
    .map(
      ({ x, z, reach }): WareStand => ({
        shop: 'shop',
        sells: 'far-isles',
        x,
        z,
        reach,
        wares: [
          rod('this-way-up-rod', -0.7, -1),
          rod('some-of-each-rod', 0.7, -1),
          bait('glow-grub', 1.6, -0.4, 'bit-jar'),
        ],
      }),
    ),
  ...SHOPS.rodShops
    .filter(({ rods }) => rods?.includes('heavy-hint-rod'))
    .map(
      ({ x, z, reach }): WareStand => ({
        shop: 'shop',
        sells: 'far-isles',
        x,
        z,
        reach,
        wares: [rod('heavy-hint-rod', 1.5, 0, 10, -90), bait('glow-grub', 1.2, 1.4, 'bit-jar')],
      }),
    ),
  // On Longwhile: beside the stall of Barley Latterday, and on the grass of the Spare Hour.
  ...SHOPS.rodShops
    .filter(({ rods }) => rods?.includes('all-year-round-rod'))
    .map(
      ({ x, z, reach }): WareStand => ({
        shop: 'shop',
        sells: 'far-isles',
        x,
        z,
        reach,
        wares: [rod('all-year-round-rod', 1.1, -0.9), bait('peeler-crab', 1.5, 0.9, 'bit-jar')],
      }),
    ),
  ...SHOPS.rodShops
    .filter(({ rods }) => rods?.includes('dark-at-noon-rod'))
    .map(
      ({ x, z, reach }): WareStand => ({
        shop: 'shop',
        sells: 'far-isles',
        x,
        z,
        reach,
        wares: [rod('dark-at-noon-rod', 1.2, -0.9), bait('daylight-button', 0.6, 0.9, 'bit-jar')],
      }),
    ),
  // Beside Mags Trowel on Gracefall.
  ...SHOPS.rodShops
    .filter(({ rods }) => rods?.includes('cornerstone-rod'))
    .map(
      ({ x, z, reach }): WareStand => ({
        shop: 'shop',
        sells: 'far-isles',
        x,
        z,
        reach,
        wares: [rod('cornerstone-rod', -1.1, -0.9), bait('glow-grub', 1.2, -0.9, 'bit-jar')],
      }),
    ),
  // Before Rurik Stane's house on Highlorn.
  ...SHOPS.rodShops
    .filter(({ rods }) => rods?.includes('stones-throw-rod'))
    .map(
      ({ x, z, reach }): WareStand => ({
        shop: 'shop',
        sells: 'midway-isles',
        x,
        z,
        reach,
        wares: [rod('stones-throw-rod', -1.1, -0.9), bait('silver-minnow', 1.2, -0.9, 'bit-jar')],
      }),
    ),
  // Beside Amabel Wick, who sells the one rod, and something that sticks.
  ...SHOPS.rodShops
    .filter(({ rods }) => rods?.includes('crumbs-rod'))
    .map(
      ({ x, z, reach }): WareStand => ({
        shop: 'shop',
        sells: 'midway-isles',
        x,
        z,
        reach,
        wares: [rod('crumbs-rod', -1.3, -0.5), bait('treacle-toffee', 1.2, -0.5, 'bit-jar')],
      }),
    ),
  ...rodShop('mistmere-fen', [
    rod('bogoak-rod', -2.1, -0.95, 8, 45),
    rod('strayfire-rod', -2.4, -1.45, 8, 45),
    bobber('lily-frog', 1.2, 0.48, -1.5, 'bit-stool'),
    bobber('chipped-mask', 1.9, 0.48, -1.3, 'bit-stool'),
    bait('fog-dumpling', -1.5, -1.1, 'bit-basket'),
  ]),
  ...rodShop('ember-isles', [
    rod('highflier-rod', -1, -0.9),
    bait('dancing-midge', 1.55, 0.2, 'bit-jar'),
  ]),
  ...rodShop('emberjaw-caldera', [
    rod('toothpick-rod', -1.15, 0.65, 4, 45),
    rod('quickmatch-rod', 1, -1.5, 4, 45),
    bobber('buttered-toast', 2, 1, 0),
    bobber('hearth-cat', 2.2, 1, -0.4),
  ]),
  ...rodShop('frostspire-reach', [
    rod('sledge-runner-rod', -1, -1),
    rod('clearpane-rod', -0.2, -1.4),
    rod('pinhook-rod', -1.8, -1.2),
    rod('bed-warmer-rod', -2.6, -1),
    bait('second-helping', 0.5, -1.4, 'bit-basket'),
    bobber('good-dog', 2.9, 1, -1.4),
  ]),
  // The Rainstick waits for its deed on a stand of its own beside her.
  ...rodShop('stormcrown-isles', [
    rod('mooring-rod', -1.7, -1.4, 8, 20),
    rod('good-company-rod', -2.4, -1.1, 8, 20),
    rod('soup-drum-rod', 2.3, -1.1, 8, -20),
    bait('dinner-gong', 3, -0.8, 'bit-basket'),
    bait('thunder-shrimp', 0.9, -1.5, 'bit-jar'),
    bait('long-noodle', 1.6, -1.3, 'bit-basket'),
  ]),
  ...rodShop('sunken-choir', [
    rod('pitch-pipe-rod', -1.7, -1.4, 8, 20),
    rod('upbeat-rod', 0.9, -1.5, 8, -20),
    rod('two-waters-rod', -2.4, -1.1, 8, 20),
    rod('whole-chord-rod', 1.6, -1.2, 8, -20),
    bait('saucer-crumb', 2.2, -0.8, 'bit-jar'),
  ]),
  ...rodShop('godsdeep', [
    rod('dead-weight-rod', -1.7, -1.4, 8, 20),
    rod('wick-rod', 0.9, -1.5, 8, -20),
    bait('ink-drop', -2.4, -1.1, 'bit-jar'),
    bait('blink-shrimp', 1.6, -1.2, 'bit-basket'),
  ]),
  ...rodShop('swelter', [
    rod('brolly-rod', -1.3, -1.7, 8, 20),
    rod('magpie-shelf-rod', -2, -1.4, 8, 20),
    rod('tin-banjo-rod', -2.7, -1.1, 8, 20),
    bait('nectar-drop', 0.9, -1.5, 'bit-jar'),
  ]),
  ...rodShop('lashings', [
    rod('grabble-rod', 1.5, 0.2, 8, 20),
    bait('ships-biscuit', 0.4, 1.3, 'bit-jar'),
  ]),
  ...rodShop('the-dangles', [
    rod('counterweight-rod', -1.7, -0.42, 8, 65),
    bait('cloudberry', -0.3, -1.9, 'bit-basket'),
  ]),
  ...rodShop('old-daylight', [
    rod('stand-still-rod', 1.6, -1.6, 8, -20),
    bait('amber-fly', -1.4, -1.5, 'bit-jar'),
  ]),
  ...SHOPS.baitShops.map(
    ({ x, z, reach }, i): WareStand => ({
      shop: 'bait',
      x,
      z,
      reach,
      wares: BAIT_STALLS[i] ?? [],
    }),
  ),
  // The stall of coats under the Boot: one stands at each end of its counter.
  ...HAZARDS.shops
    .filter(({ place, name }) => place === 'frostspire-reach' && name === 'Coats')
    .map(
      ({ x, z, reach }): WareStand => ({
        shop: 'weather',
        x,
        z,
        reach,
        wares: [
          { kind: 'gear', id: 'felted-coat', x: -0.6, y: 0.1, z: -1.8 },
          { kind: 'gear', id: 'down-suit', x: -2.5, y: 0.1, z: 1.3 },
        ],
      }),
    ),
  // The same two at the first hut and at the third.
  ...(['camp-one', 'camp-three'] as const).map(
    (id): WareStand => ({
      shop: 'weather',
      ...storesAt(id),
      reach: 1.6,
      wares: ['felted-coat', 'down-suit'].map(
        (gear, i): Ware => ({ kind: 'gear', id: gear, ...besideStores(id, ENDS[i] ?? 0), y: 0.1 }),
      ),
    }),
  ),
];
