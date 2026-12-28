import type {
  AreaId,
  BiteRules,
  BowlRules,
  BrightRules,
  DoubtfulRules,
  FleetingRules,
  Weather,
  WoodAge,
  WoodRules,
} from '@fishly/content';
import { isBetween } from './placeTricks.ts';
import type { Pose } from './sail.ts';

/**
 * What is not always there (`packages/content/src/fleeting.ts`). The hour, the weather and the
 * day say where Doubtful Isle stands and which light the pool of Brightfoot has, for the room
 * and every page alike. The room alone keeps how full the rain bowls are and how far the
 * Overnight Wood has grown, and tells the pages.
 */

const HOUR_MS = 3_600_000;
const clamp = (low: number, high: number, value: number): number =>
  Math.min(high, Math.max(low, value));

// ------------------------------------------------------------------ the wood

/** One age of the wood, as every sea shares it. */
export interface WoodStage {
  /** Counted from the first there ever was. */
  n: number;
  /** What players have given to it since it began. */
  given: number;
  needs: number;
  /** Milliseconds since 1970. */
  began: number;
}

/** What each player has given in all, kept as a quest without an end: `count` is the points, `found` the thanks had. */
export const WOOD_RECORD = 'overnight-wood';

export const woodAge = ({ ages }: Pick<WoodRules, 'ages'>, n: number): WoodAge => {
  const age = ages[((n % ages.length) + ages.length) % ages.length];
  if (!age) throw new Error('The wood has no ages');
  return age;
};

/** How much of the way to its next age the wood has gone, from 0 to 1. It grows a little by itself. */
export function woodGrown(
  { lasts }: Pick<WoodRules, 'lasts'>,
  { given, needs, began }: WoodStage,
  now: number,
): number {
  const hours = Math.max(0, now - began) / HOUR_MS;
  const whole = given / needs + hours / lasts.most;
  // However much it is given, it stands for a while, so that whoever helped sees it.
  return hours < lasts.least ? clamp(0, 0.99, whole) : clamp(0, 1, whole);
}

/** What the next age needs, by how fast this one was given to: many players need more, and as long as few. */
export function woodNeeds(
  { needs }: Pick<WoodRules, 'needs'>,
  { given, began }: WoodStage,
  now: number,
): number {
  const hours = Math.max(1, (now - began) / HOUR_MS);
  return clamp(needs.least, needs.most, Math.round((given / hours) * needs.hours));
}

/** What letting a fish go is worth to the wood: nothing if it did not come from there. */
export function woodWorth(
  { worth, area }: Pick<WoodRules, 'worth' | 'area'>,
  fish: { area: AreaId; rarity: string } | undefined,
  habitats: readonly string[] | undefined,
): number {
  if (!fish || fish.area !== area || !habitats?.some((id) => /^(pond|wicked)-/.test(id))) return 0;
  return worth[fish.rarity] ?? 0;
}

/** Whether the wood is wicked: by night, in an age whose nights are so. */
export function isWicked(
  rules: Pick<WoodRules, 'ages' | 'wicked'>,
  age: number,
  hour: number,
): boolean {
  const { from, until } = rules.wicked;
  return woodAge(rules, age).wicked !== undefined && isBetween(hour, from, until);
}

/** What the pond is in an age and at an hour, and whether its fish bite back. */
export function woodWater(
  rules: Pick<WoodRules, 'ages' | 'wicked'>,
  age: number,
  hour: number,
): { habitat: string; bites?: BiteRules } {
  const { habitat, wicked } = woodAge(rules, age);
  if (!wicked || !isWicked(rules, age, hour)) return { habitat };
  return { habitat: wicked, bites: rules.wicked.bites };
}

const isWoodWater = ({ ages }: Pick<WoodRules, 'ages'>, habitat: string): boolean =>
  ages.some((age) => age.habitat === habitat || age.wicked === habitat);

// ------------------------------------------------------------------ the bowls

export interface Bowl {
  /** From 0, dry, to 1. */
  level: number;
  plugged: boolean;
}

/** A bowl after so many hours of the clock, in which it rained or did not. */
export function bowlAfter(
  { fills, drains, kept }: Pick<BowlRules, 'fills' | 'drains' | 'kept'>,
  { level, plugged }: Bowl,
  hours: number,
  rains: boolean,
): Bowl {
  const next = clamp(0, 1, level + (rains ? hours / fills : -hours / (plugged ? kept : drains)));
  // The stopper goes with the last of the water, for the next time.
  return { level: next, plugged: plugged && next > 0 };
}

export const isRainy = ({ weathers }: Pick<BowlRules, 'weathers'>, weather: Weather): boolean =>
  weathers.includes(weather);

/** The bowl within a distance of a spot, by its number. */
export function bowlAt(
  { bowls }: Pick<BowlRules, 'bowls'>,
  x: number,
  z: number,
  within: number,
): number | undefined {
  const at = bowls.findIndex((bowl) => Math.hypot(bowl.x - x, bowl.z - z) <= within);
  return at < 0 ? undefined : at;
}

/** Whether somebody stands so near a bowl that their cast has gone past it. */
export const isAtBowl = (
  rules: BowlRules,
  by: { x: number; z: number },
  lands: { x: number; z: number },
): boolean =>
  bowlAt(rules, by.x, by.z, rules.rim + 2) !== undefined &&
  bowlAt(rules, lands.x, lands.z, rules.inner) === undefined;

// ------------------------------------------------------------------ Doubtful Isle

export interface DoubtfulNow {
  hour: number;
  weather: Weather;
  /** The night, by its number (`late.ts`): it counts on at noon. */
  day: number;
  /** No moon is in the sky of this night. */
  moonless: boolean;
}

/** What was left on the plate, kept as a quest without an end: `count` is how often, `found` the night of the last. */
export const PLATE_RECORD = 'doubtful-plate';
export type PlateState = 'empty' | 'left' | 'answered';

/** Where the isle stands on a night. It is never twice in the same spot running. */
export function doubtfulSpot(
  { spots }: Pick<DoubtfulRules, 'spots'>,
  day: number,
): { x: number; z: number } {
  const [x, z] = spots[(((day * 3) % spots.length) + spots.length) % spots.length] ?? [0, 0];
  return { x, z };
}

/** Where the isle is now, or nothing while it is nowhere. */
export function doubtfulNow(
  rules: Pick<DoubtfulRules, 'spots' | 'hours' | 'weathers'>,
  { hour, weather, day, moonless }: DoubtfulNow,
): { x: number; z: number } | undefined {
  const { from, to } = rules.hours;
  if (hour < from && hour >= to) return undefined;
  return rules.weathers.includes(weather) || moonless ? doubtfulSpot(rules, day) : undefined;
}

/** Whether the morning is so near that it is said. */
export const isDoubtfulGoing = (
  { hours, warns }: Pick<DoubtfulRules, 'hours' | 'warns'>,
  hour: number,
): boolean => hour >= hours.to - warns && hour < hours.to;

/** Where a boat lies that sails out of the isle: so far off its spot, going the way it went. */
export const doubtfulOut = (
  { outside }: Pick<DoubtfulRules, 'outside'>,
  spot: { x: number; z: number },
  facing: number,
): Pose => ({
  x: spot.x + Math.sin(facing) * outside,
  z: spot.z + Math.cos(facing) * outside,
  facing,
});

/** How the plate stands for somebody on this night. */
export const plateState = (last: number | undefined, day: number): PlateState =>
  last === undefined ? 'empty' : day > last ? 'answered' : 'left';

// ------------------------------------------------------------------ Brightfoot

/** Which of its lights the pool of Brightfoot has, by its number. */
export const brightLightAt = ({ turns, lights }: BrightRules, hour: number): number =>
  Math.floor(hour / turns) % lights.length;

// ------------------------------------------------------------------ all of them

export interface FleetingNow {
  hour: number;
  /** The age of the wood. */
  age: number;
  /** How full each bowl is. */
  bowls: readonly number[];
}

/** What a water of theirs is now: another for the age or the hour, or nothing. Any other water is as it was. */
export function fleetingWater<W extends { area: AreaId; habitat: string }>(
  rules: FleetingRules,
  water: W,
  { x, z }: { x: number; z: number },
  now: FleetingNow,
): (W & { bites?: BiteRules }) | undefined {
  const { wood, bowls, bright } = rules;
  if (water.area === wood.area && isWoodWater(wood, water.habitat)) {
    return { ...water, ...woodWater(wood, now.age, now.hour) };
  }
  if (
    water.area === bright.area &&
    bright.lights.some(({ habitat }) => habitat === water.habitat)
  ) {
    return { ...water, habitat: bright.lights[brightLightAt(bright, now.hour)]?.habitat ?? '' };
  }
  if (water.area !== bowls.area || water.habitat !== bowls.habitat) return water;
  const at = bowlAt(bowls, x, z, bowls.rim);
  return at !== undefined && (now.bowls[at] ?? 0) >= bowls.least ? water : undefined;
}

/** Whether a water is there at times only, so that nobody is ever set a task in it for a week. */
export const isFleetingWater = (
  { wood, bowls, doubtful, bright }: FleetingRules,
  habitat: string,
): boolean =>
  habitat === bowls.habitat ||
  habitat === doubtful.habitat ||
  isWoodWater(wood, habitat) ||
  bright.lights.some((light) => light.habitat === habitat);
