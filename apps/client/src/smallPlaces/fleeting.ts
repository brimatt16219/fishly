import {
  type ActId,
  BRUSHWORK,
  COPPERWOOD,
  EVENING,
  FISH,
  FLEETING,
  type FleetingRules,
  FORTS,
  HALF_PINT,
  INSIDE_ROOMS,
  OVERNIGHT_FISH,
  PUNTS,
} from '@fishly/content';
import { BRIGHT_POOL, WOOD_AT, WOOD_MOUNDS } from '@fishly/content/lanternquay';
import {
  type BagFish,
  mayLay,
  puntFits,
  type QuestRecord,
  sheetFor,
  type WoodStage,
  woodAge,
  woodGrown,
} from '@fishly/shared';

/** What the page works out about the places that come and go, apart from drawing it (`FleetingShow.ts`). */

type Spot = { x: number; z: number };
type Outline = readonly (readonly [number, number])[];

const { wood, bowls, doubtful }: FleetingRules = FLEETING;
/** How high one stands in the wood. */
const LAWN = 0.95;
/** The bottom of a rain bowl, over the ground it stands on. */
const BOTTOM = 0.24;

const inTheSea = ({ x, z }: Spot): Spot => ({ x: WOOD_AT.x + x, z: WOOD_AT.z + z });

/** Where the trees stand, in the sea's metres. */
export const WOOD_GROUND = { y: LAWN, mounds: WOOD_MOUNDS.map(inTheSea) } as const;

/** Where flowers, leaves or snow lie, clear of the pond, the paths and whoever stands there. */
export const WOOD_LITTER: readonly Spot[] = [
  { x: -7.4, z: -10.6 },
  { x: 0.4, z: -10.4 },
  { x: 7.6, z: -9.4 },
  { x: 11.2, z: -4 },
  { x: 9.4, z: 1.4 },
  { x: -10.4, z: -3.6 },
  { x: -11.4, z: 3.6 },
  { x: -6.6, z: 9 },
  { x: 3.8, z: 10.4 },
].map(inTheSea);

/** The water of a rain bowl: its outline round the middle, and how high it stands over the ground. */
export const bowlsNow = {
  outline: Array.from({ length: 8 }, (_, i): [number, number] => {
    const a = ((i + 0.5) / 8) * Math.PI * 2;
    return [Math.sin(a) * (bowls.inner - 0.04), Math.cos(a) * (bowls.inner - 0.04)];
  }),
  height: (level: number): number => BOTTOM + (bowls.tall - BOTTOM) * level,
};

/** An outline drawn in towards its own middle. */
function within(outline: Outline, share: number): Outline {
  const n = outline.length;
  const x = outline.reduce((sum, [one]) => sum + one, 0) / n;
  const z = outline.reduce((sum, [, one]) => sum + one, 0) / n;
  return outline.map(([ox, oz]) => [x + (ox - x) * share, z + (oz - z) * share]);
}

/** The pool of Brightfoot, in three flat rings, each with a colour of the light it has. */
export const BRIGHT_WATER = {
  y: BRIGHT_POOL.y,
  rings: [1, 0.72, 0.4].map((share) => within(BRIGHT_POOL.outline, share)),
} as const;

/** How large the trees stand, by how far their age has gone. */
export const growsBy = (share: number): number => 0.82 + 0.24 * share;

/** The board of Hollis Tally, read out. `now`: by the room's clock. `mine`: what the player has given in all. */
export function readBoard(stage: WoodStage, now: number, mine: number): string {
  const { name } = woodAge(wood, stage.n);
  const next = woodAge(wood, stage.n + 1).name;
  const share = woodGrown(wood, stage, now);
  const left = Math.max(1, Math.ceil(stage.needs * (1 - share)));
  const hours = Math.max(1, Math.round((1 - share) * wood.lasts.most));
  const yours =
    mine > 0 ? ` Of all the strokes ever made, ${mine} ${mine === 1 ? 'is' : 'are'} yours.` : '';
  return `${name}, by all of us. ${left} more ${left === 1 ? 'stroke' : 'strokes'} and it is ${next}, or ${hours} ${hours === 1 ? 'hour' : 'hours'} by itself.${yours}`;
}

const rarityOf = (id: string) => FISH.find((fish) => fish.id === id)?.rarity;

/** How many fish of a bag the root of the wood takes back at once. The room says the same. */
export const forTheWood = (fish: readonly BagFish[]): number =>
  fish.filter((one) => {
    const rarity = rarityOf(one.fishId);
    return (
      OVERNIGHT_FISH.includes(one.fishId) && rarity && wood.takes.includes(rarity) && mayLay(one)
    );
  }).length;

/** The fish of a bag that the plate of Doubtful Isle would have, by its name: the last that is nothing special. */
export function forThePlate(fish: readonly BagFish[]): string | undefined {
  const last = [...fish].reverse().find((one) => {
    const rarity = rarityOf(one.fishId);
    return rarity && doubtful.takes.includes(rarity) && mayLay(one);
  });
  return FISH.find(({ id }) => id === last?.fishId)?.name;
}

/** The middle of the Corks for whoever is among them, and the yard of the Half-Pint for everybody else. */
function corksFrom(from: Spot): Spot & { reach: number } {
  const [yard] = HALF_PINT.entries;
  const layer = HALF_PINT.layers.find(({ corks }) => corks);
  if (layer && Math.hypot(layer.x - from.x, layer.z - from.z) <= layer.radius)
    return { x: layer.x + 20, z: layer.z, reach: 30 };
  return { x: yard?.x ?? 0, z: yard?.z ?? 0, reach: yard?.reach ?? 4 };
}

/** The sheet that lies out for whoever is on the sea of clouds, and the ladder down to it for everybody else. */
export function sheetSpot(from: Spot, quests: Iterable<QuestRecord>): Spot & { reach: number } {
  const { board, sheets } = PUNTS;
  const next = puntFits(PUNTS, from, 0.1) ? sheetFor(PUNTS, quests) : undefined;
  return next ? { x: next.x, z: next.z, reach: sheets.reach } : board;
}

/** Where a quest that asks for one of the three things to do there leads. */
export function actSpot(act: ActId, from: Spot): Spot & { reach: number } {
  if (act === 'let-go') return wood.root;
  if (act === 'corks') return corksFrom(from);
  // Behind which tree he is, is for the player to find out.
  if (act === 'hat') return { x: wood.x, z: wood.z, reach: 14 };
  if (act === 'listen') {
    const away = (one: Spot): number => Math.hypot(one.x - from.x, one.z - from.z);
    const [tree = COPPERWOOD] = [...COPPERWOOD.trees].sort((a, b) => away(a) - away(b));
    return { x: tree.x, z: tree.z, reach: COPPERWOOD.reach };
  }
  // Which tree it is, is for the player to work out.
  if (act === 'guess' || act === 'struck') {
    return { x: COPPERWOOD.x, z: COPPERWOOD.z, reach: 24 };
  }
  if (act === 'ring-hit') {
    const away = (one: Spot): number => Math.hypot(one.x - from.x, one.z - from.z);
    const [cannon = FORTS] = [...FORTS.cannons].sort((a, b) => away(a) - away(b));
    return { x: cannon.x, z: cannon.z, reach: FORTS.reach };
  }
  if (act === 'bone' || act === 'beast') {
    const away = (one: Spot): number => Math.hypot(one.x - from.x, one.z - from.z);
    const all = act === 'bone' ? BRUSHWORK.squares : BRUSHWORK.slots;
    const [one = BRUSHWORK] = [...all].sort((a, b) => away(a) - away(b));
    return { x: one.x, z: one.z, reach: BRUSHWORK.reach };
  }
  if (act === 'part' || act === 'all-parts') {
    const away = (one: Spot): number => Math.hypot(one.x - from.x, one.z - from.z);
    const [stone = EVENING] = [...EVENING.stones].sort((a, b) => away(a) - away(b));
    return { x: stone.x, z: stone.z, reach: EVENING.on };
  }
  if (act === 'tea') return { x: FORTS.x, z: FORTS.z, reach: 18 };
  if (act === 'plate') {
    const room = INSIDE_ROOMS.find((one) => one.room.id === doubtful.room)?.sea ?? { x: 0, z: 0 };
    const { x, z, reach } = doubtful.plate;
    return { x: room.x + x, z: room.z + z, reach };
  }
  const away = ({ x, z }: Spot): number => Math.hypot(x - from.x, z - from.z);
  const [nearest = from] = [...bowls.bowls].sort((a, b) => away(a) - away(b));
  return { x: nearest.x, z: nearest.z, reach: bowls.reach };
}
