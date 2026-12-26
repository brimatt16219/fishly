import {
  type AquariumRules,
  BAITS,
  type DecorKind,
  FISH,
  type Tank,
  type TankHabitat,
  VARIANTS,
} from '@fishly/content';
import {
  type BagFish,
  fishLength,
  fishName,
  type HallProblem,
  type HallView,
  shutBefore,
  statueFish,
} from '@fishly/shared';
import { monthWords, ordinal } from './guildWords';
import { KEPT_SPACE } from './ListPanel';

/** What the page says about aquarium halls, in words. */

export const HALL_PROBLEMS: Record<HallProblem, string> = {
  away: 'Stand closer to do that.',
  aboard: 'Step ashore first.',
  fishing: 'Bring your line in first.',
  level: 'Your level is too low for that.',
  coins: 'Not enough coins.',
  owned: 'You already have that.',
  unknown: 'That is not here any more.',
  full: 'That tank is full. Take a fish out first.',
  bag: 'Your bag is full. Sell some fish first.',
  size: 'That fish is too long for this tank.',
  none: 'Every one of those is already set out.',
  nothing: 'Nothing to collect yet.',
  fed: 'They still have food as good as that.',
  shut: 'That aquarium is shut to visitors.',
  signed: 'You left a sticker here today. Come back tomorrow.',
  trading: 'Finish your trade first.',
  plenty: 'You have as much furniture as you may own.',
  outside: 'It does not fit there.',
  way: 'That spot is kept clear: people come through there.',
  taken: 'Something else is there.',
  stood: 'Somebody is standing there.',
  shuts: 'That would shut the way to something, or somebody in.',
  many: 'There is enough in this room already.',
  sat: 'Somebody is sitting on it.',
  unearned: 'That is a prize, and not yours yet.',
};

export const metres = (length: number): string =>
  length < 1 ? `${Math.round(length * 100)} cm` : `${length.toFixed(1)} m`;

/** What was found, such as "Lugworm x12, Glow Grub x3". */
export const baitList = (bait: readonly { id: string; count: number }[]): string =>
  bait
    .map(({ id, count }) => `${BAITS.find((entry) => entry.id === id)?.name ?? id} x${count}`)
    .join(', ');

/** A stretch of hours, such as "7 h 20 min", rounded down to a minute. */
export function hoursLong(hours: number): string {
  const minutes = Math.floor(hours * 60 + 0.001);
  const parts = [Math.floor(minutes / 60), minutes % 60];
  const [whole, rest] = [`${parts[0]}${KEPT_SPACE}h`, `${parts[1]}${KEPT_SPACE}min`];
  if (parts[0] === 0) return rest;
  return parts[1] === 0 ? whole : `${whole} ${rest}`;
}

/** A day as the room writes it, such as "2026-12-22", in words: "22 December". */
export function dayWords(day: string): string {
  const date = new Date(`${day}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return day;
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });
}

/** What a tank takes, such as "Holds 6 fish up to 1.6 m". */
export const tankWords = (tank: Tank): string =>
  `Holds ${tank.holds} fish up to ${metres(tank.fits)}`;

/** Why a tank cannot be bought yet, or nothing if only coins are in the way. */
export function tankWaits(
  rules: AquariumRules,
  tank: Tank,
  hall: HallView,
  level: number,
): string | undefined {
  if (level < tank.level) return `Opens at level ${tank.level}`;
  const before = shutBefore(
    rules,
    tank,
    hall.tanks.map(({ id }) => id),
  );
  return before && `Open ${before.name} first`;
}

export function lengthOf(fish: BagFish): number {
  const species = FISH.find((entry) => entry.id === fish.fishId);
  return species ? fishLength(species, fish.grams) : 0;
}

export const nameOfFish = (fish: BagFish): string =>
  fishName(fish, { fish: FISH, variants: VARIANTS });

/** The name of a decoration, or of the gold statue of a fish. */
export function decorName(rules: AquariumRules, id: string): string {
  const fishId = statueFish(id);
  if (fishId === undefined) return rules.decor.find((entry) => entry.id === id)?.name ?? id;
  return `Gold ${FISH.find((entry) => entry.id === fishId)?.name ?? 'statue'}`;
}

/** How many of a decoration stand in the hall's tanks. */
export function setOut(hall: HallView, id: string): number {
  return hall.tanks
    .flatMap(({ places }) => [...places.plant, ...places.ornament, ...places.light])
    .filter((one) => one === id).length;
}

/**
 * What can go in one place of a tank, in the order the buttons step through:
 * nothing, then each decoration of its kind with one to spare, and whatever
 * is there now.
 */
export function choicesFor(
  rules: AquariumRules,
  hall: HallView,
  kind: 'plant' | 'ornament' | 'light',
  now: string | null,
): (string | null)[] {
  const ids = Object.keys(hall.decor).filter((id) =>
    statueFish(id) === undefined
      ? rules.decor.find((entry) => entry.id === id)?.kind === kind
      : kind === 'ornament',
  );
  const order = (id: string): number => {
    const at = rules.decor.findIndex((entry) => entry.id === id);
    return at < 0 ? rules.decor.length : at;
  };
  const spare = ids.filter((id) => id === now || (hall.decor[id] ?? 0) > setOut(hall, id));
  return [null, ...spare.sort((a, b) => order(a) - order(b))];
}

export const KIND_NAMES: Record<DecorKind, string> = {
  plant: 'Plant',
  ornament: 'Ornament',
  light: 'Light',
};

/** The size of a habitat's swatch, and CSS pixels to each of its pixels. */
const SWATCH = { width: 12, height: 14, scale: 4 } as const;

/** A habitat's colours: its water in bands from the top down, over its bed. */
export function swatch({ colors }: TankHabitat, times = 1): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.className = 'picture';
  canvas.setAttribute('aria-hidden', 'true');
  const { width, height, scale } = SWATCH;
  Object.assign(canvas, { width, height });
  canvas.style.width = `${width * scale * times}px`;
  canvas.style.height = `${height * scale * times}px`;
  const context = canvas.getContext('2d');
  if (!context) return canvas;
  const paint = (color: number, top: number, tall: number): void => {
    context.fillStyle = `#${color.toString(16).padStart(6, '0')}`;
    context.fillRect(0, top, width, tall);
  };
  colors.water.forEach((color, index) => {
    paint(color, index * 4, 4);
  });
  paint(colors.bed, 12, 2);
  return canvas;
}

/** The signs of a player's trophies of one kind, such as "3rd place, January 2027, Reedfolk". */
export const trophySigns = (hall: HallView, id: string): string[] =>
  (hall.trophies ?? [])
    .filter((trophy) => trophy.id === id)
    .map(({ month, place, guild }) => `${ordinal(place)} place, ${monthWords(month)}, ${guild}`);
