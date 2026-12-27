import type { FleetingGift, HalfMadeRules, HalfStation, HalfWork } from '@fishly/content';
import { type WoodStage, woodGrown } from './fleeting.ts';

/**
 * What all seas build together on the Half-Made Island (`packages/content/src/halfMade.ts`).
 * The room counts what is laid down and says how far it is; how much that is worth, when a day's
 * share is done and what a finished work does where it stands are the same for the page.
 */

interface Spot {
  x: number;
  z: number;
}

/**
 * Kept as quests without an end. Of the first `count` is every stroke a player ever did, and
 * `found` the day of the last and how many were done on it. Of the second `found` are the works
 * whose ribbon they have cut.
 */
export const HALF_RECORD = 'half-made';
export const RIBBON_RECORD = 'half-made-ribbons';

/** How the building stands, for all seas alike. */
export interface HalfState {
  /** So many works are finished, and stand where they belong. */
  finished: number;
  /** The work in hand, or the other half of the island while no plan hangs on the nail. */
  stage: WoodStage;
}

export interface HalfShare {
  all: number;
  /** The day of the last stroke, such as '2026-12-27', and so many on it. */
  day: string;
  today: number;
}

export const readShare = (count: number, found: readonly string[]): HalfShare => ({
  all: count,
  day: found[0] ?? '',
  today: Math.max(0, Number(found[1]) || 0),
});
export const writeShare = ({ day, today }: HalfShare): string[] => [day, String(today)];

/** So many strokes done today. A clock that went back does not make it another day. */
export const doneToday = ({ day, today }: HalfShare, now: string): number =>
  day >= now ? today : 0;

/** What a share is after so many strokes more, and what they bring. Nothing if the day's share is done. */
export function laidDown(
  { aDay, bowl, thanks }: Pick<HalfMadeRules, 'aDay' | 'bowl' | 'thanks'>,
  share: HalfShare,
  now: string,
  strokes: number,
): { share: HalfShare; bowl: boolean; thanks: number[]; gifts: FleetingGift[] } | undefined {
  const before = doneToday(share, now);
  if (before >= aDay || strokes <= 0) return undefined;
  const after = before + strokes;
  const all = share.all + strokes;
  const isFed = after >= aDay;
  const had = thanks.flatMap(({ at }, i) => (at > share.all && at <= all ? [i] : []));
  return {
    share: { all, day: share.day > now ? share.day : now, today: after },
    bowl: isFed,
    thanks: had,
    gifts: [...(isFed ? [bowl] : []), ...had.flatMap((i) => thanks[i] ?? [])],
  };
}

/** What a fish is worth to the pot: nothing if it is too rare for soup. */
export const potWorth = (
  { worth }: Pick<HalfMadeRules, 'worth'>,
  rarity: string | undefined,
): number => (rarity ? (worth.fish[rarity] ?? 0) : 0);

export const stationNear = (
  { stations }: Pick<HalfMadeRules, 'stations'>,
  { x, z }: Spot,
): HalfStation | undefined => stations.find((one) => Math.hypot(one.x - x, one.z - z) <= one.reach);

/** How far it is, from 0 to 1. */
export function halfGrown(
  { works, work, upkeep }: Pick<HalfMadeRules, 'works' | 'work' | 'upkeep'>,
  { finished, stage }: HalfState,
  now: number,
): number {
  return woodGrown(finished < works.length ? work : upkeep, stage, now);
}

/** What a player sees of it on the slip: one of so many pictures, the last only when it is all but done. */
export const pictureOf = (share: number, pictures: number): number =>
  Math.min(pictures - 1, Math.floor(share * pictures));

/** How far a spot is from a work where it stands, or from the nearest piece of a long one. */
export function awayFrom({ goes }: Pick<HalfWork, 'goes'>, { x, z }: Spot): number {
  return Math.min(...(goes.along ?? [goes]).map((one) => Math.hypot(one.x - x, one.z - z)));
}

const isOn = (hours: HalfWork['helps']['hours'], hour: number): boolean =>
  !hours ||
  (hours.from <= hours.to
    ? hour >= hours.from && hour < hours.to
    : hour >= hours.from || hour < hours.to);

export const helpsNow = ({ helps }: Pick<HalfWork, 'helps'>, hour: number): boolean =>
  isOn(helps.hours, hour);

/** What is left of the wait for a bobber: by a finished work, or by the island just after something was. */
export function halfWait(
  { works, party, x, z }: Pick<HalfMadeRules, 'works' | 'party' | 'x' | 'z'>,
  { finished, stage }: HalfState,
  bobber: Spot,
  { hour, now, radius }: { hour: number; now: number; radius: number },
): number | undefined {
  // The very first plan was hung up when nothing had been finished yet.
  const isParty = finished + stage.n > 0 && now - stage.began < party.hours * 3_600_000;
  const waits = works
    .slice(0, finished)
    .flatMap((work) =>
      helpsNow(work, hour) && awayFrom(work, bobber) <= work.helps.within ? [work.helps.wait] : [],
    );
  if (isParty && Math.hypot(bobber.x - x, bobber.z - z) <= radius) waits.push(party.wait);
  return waits.length > 0 ? Math.min(...waits) : undefined;
}
