import type { BirdProblem, BirdView, DiveEnd } from '@fishly/shared';

/** What it is called in a sentence: by its name, or by its office until it has one. */
export const nameOfBird = (bird: Pick<BirdView, 'name'> | null | undefined): string =>
  bird?.name || 'The lookout';

export const BIRD_PROBLEMS: Record<BirdProblem, (name: string) => string> = {
  tired: (name) => `${name} has had enough for now, and will say when.`,
  storm: (name) => `${name} does not go out in this.`,
  indoors: (name) => `${name} looks at the ceiling, and then at you.`,
  lava: (name) => `${name} is not a fool.`,
  water: (name) => `${name} wants water under it.`,
  far: () => 'That is too far out.',
  moving: () => 'Wait for the boat to stop first.',
  fishing: () => 'Bring your line in first. It minds hooks.',
  fight: () => 'Not here, and not now.',
  bag: () => 'Your bag is full.',
  trading: () => 'Finish your trade first.',
  unknown: () => 'There is no bird here to ask.',
};

export const DIVE_ENDS: Record<Exclude<DiveEnd, 'caught'>, (name: string) => string> = {
  nothing: (name) => `${name} comes up with nothing, and with its dignity.`,
  great: (name) => `${name} has seen what is down there, and thinks better of it.`,
  early: () => 'Too early. It had nothing yet.',
  eaten: (name) => `Too late. ${name} has eaten it, and looks at you.`,
};

/** What rests it, in a word or two: "4 of 6 dives", and when the next one comes. */
export function restWords(
  { left }: Pick<BirdView, 'left'>,
  most: number,
  minutes?: number,
): string {
  if (left >= most) return 'Rested, and looking at the water';
  const more = minutes === undefined ? '' : `. One more in ${Math.max(1, Math.ceil(minutes))} min`;
  return left === 0 ? `Wants to be left alone${more}` : `Good for ${left} of ${most} dives${more}`;
}
