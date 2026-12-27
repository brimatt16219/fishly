import { type ActId, BUILD_AT, FISH, HALF_MADE, type HalfWork, LONG_BENCH } from '@fishly/content';
import { type BagFish, type HalfState, halfGrown, mayLay, potWorth } from '@fishly/shared';

/** What the page works out about the Half-Made Island, apart from drawing it (`HalfMadeShow.ts`). */

type Spot = { x: number; z: number };
const { works, upkeep, work, aDay } = HALF_MADE;

/** The fish of a bag that the cook gets: the most ordinary one there is, and of those the last. */
export function forThePot(fish: readonly BagFish[]): { id: string; name: string } | undefined {
  const fits = [...fish].reverse().flatMap((one) => {
    const kind = FISH.find(({ id }) => id === one.fishId);
    const worth = potWorth(HALF_MADE, kind?.rarity);
    return kind && worth > 0 && mayLay(one) ? [{ id: one.id, name: kind.name, worth }] : [];
  });
  const least = Math.min(...fits.map(({ worth }) => worth));
  const found = fits.find(({ worth }) => worth === least);
  return found && { id: found.id, name: found.name };
}

/** The plan on the nail, read out. `now`: by the room's clock. `mine`: the player's strokes in all, and today. */
export function readPlan(
  state: HalfState,
  now: number,
  { all, today }: { all: number; today: number },
): string {
  const { plan } = works[state.finished] ?? upkeep;
  const { lasts } = works[state.finished] ? work : upkeep;
  const share = halfGrown(HALF_MADE, state, now);
  const left = Math.max(1, Math.ceil(state.stage.needs * (1 - share)));
  const hours = Math.max(1, Math.round((1 - share) * lasts.most));
  const yours = all > 0 ? ` Yours: ${all} in all, ${Math.min(today, aDay)} of ${aDay} today.` : '';
  return `${plan} ${left} more ${left === 1 ? 'stroke' : 'strokes'}, or ${hours} ${hours === 1 ? 'hour' : 'hours'} by itself.${yours}`;
}

/** What there is to tell everybody when the room says how it stands: what was finished since. */
export function finishedSince(before: HalfState | undefined, after: HalfState): string | undefined {
  if (!before) return undefined;
  if (after.finished > before.finished) return works[after.finished - 1]?.done;
  const isUpkeep = !works[before.finished];
  return isUpkeep && after.stage.n > before.stage.n ? upkeep.done : undefined;
}

/** Where the ribbon of a work hangs: over the light's steps, or before the middle of the bench. */
export function ribbonAt({ goes }: HalfWork): Spot & { turn: number } {
  if (!goes.along) return { x: goes.x, z: goes.z + 2.3, turn: 0 };
  const piece = LONG_BENCH[LONG_BENCH.length / 2] ?? { ...goes, turn: 0 };
  const turn = (piece.turn / 180) * Math.PI;
  return { x: piece.x + Math.sin(turn), z: piece.z + Math.cos(turn), turn };
}

/** Where a quest that asks for a stroke of work leads. */
export const buildSpot = (act: ActId): (Spot & { reach: number }) | undefined =>
  act === 'build' ? BUILD_AT : undefined;
