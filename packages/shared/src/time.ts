import type { TimeOfDay } from '@fishly/content';

/** The hour each part of the day starts, on the game's 24-hour clock. */
export const DAY_PARTS: readonly { id: TimeOfDay; from: number }[] = [
  { id: 'dawn', from: 5 },
  { id: 'day', from: 8 },
  { id: 'dusk', from: 18 },
  { id: 'night', from: 21 },
];

/** Which part of the day an hour falls in. Night runs past midnight to dawn. */
export function timeOfDay(hour: number): TimeOfDay {
  const wrapped = ((hour % 24) + 24) % 24;
  let part: TimeOfDay = 'night';
  for (const band of DAY_PARTS) {
    if (wrapped >= band.from) part = band.id;
  }
  return part;
}

/** How many of the 24 hours each part of the day lasts. */
export function hoursIn(part: TimeOfDay): number {
  const at = DAY_PARTS.findIndex((band) => band.id === part);
  const band = DAY_PARTS[at];
  const next = DAY_PARTS[(at + 1) % DAY_PARTS.length];
  if (!band || !next) throw new Error(`Unknown part of the day: ${part}`);
  return (next.from - band.from + 24) % 24;
}
