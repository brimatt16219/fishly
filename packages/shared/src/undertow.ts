import {
  type AreaId,
  type FleetRules,
  NOTES,
  type Note,
  type PlugRules,
  type UndertowRules,
} from '@fishly/content';

/**
 * The rules of the Plughole, the Rehearsal and the Upright Fleet
 * (`packages/content/src/undertow.ts`), for the room and every page alike. What a water is
 * follows from what the room says: how far the chain is up, which voice is loud for a player,
 * and which deck of each ship is at the water.
 */

type Spot = { x: number; z: number };
export type Voice = Note | 'chord';

// ------------------------------------------------------------------ the plug

/** What the chain is after a fish has been landed: up by a link, if it came out of the wall and the plug is in. */
export function chainAfter(
  { falls, links }: Pick<PlugRules, 'falls' | 'links'>,
  { up, isOut }: { up: number; isOut: boolean },
  habitat: string,
): number {
  if (isOut || !falls.includes(habitat)) return up;
  return Math.min(links, up + 1);
}

// ------------------------------------------------------------------ the tune

/** What somebody at the pipes has been asked, and how far they are. */
export interface Rehearsed {
  asks: readonly Note[];
  /** So many of them they have played back. */
  played: number;
  /** The last few notes they struck, whether they were right or not. */
  struck: readonly Note[];
}

export type Heard = 'asks' | 'right' | 'wrong' | 'voice' | 'chord';

const noteBy = (roll: number): Note =>
  NOTES[Math.min(NOTES.length - 1, Math.floor(roll * NOTES.length))] ?? 'low';

/** The tune that the pool makes of a first note: `rolls` are from 0 to 1, one for each note more. */
export const tuneFrom = (first: Note, rolls: readonly number[]): Note[] => [
  first,
  ...rolls.map(noteBy),
];

/**
 * What comes of a note. The first asks the pool for a tune, and the others play it back. The
 * tune off the wall is heard at any time, whatever the pool has asked for.
 */
export function strikePipe(
  before: Rehearsed | undefined,
  note: Note,
  wall: readonly Note[],
  rolls: readonly number[],
): { heard: Heard; now: Rehearsed | undefined; voice?: Voice } {
  const struck = [...(before?.struck ?? []), note].slice(-wall.length);
  if (struck.length === wall.length && struck.every((one, i) => one === wall[i])) {
    return { heard: 'chord', now: undefined, voice: 'chord' };
  }
  if (!before) {
    return { heard: 'asks', now: { asks: tuneFrom(note, rolls), played: 0, struck } };
  }
  if (before.asks[before.played] !== note) {
    return { heard: 'wrong', now: { ...before, played: 0, struck } };
  }
  const played = before.played + 1;
  const [voice] = before.asks;
  if (played === before.asks.length && voice) return { heard: 'voice', now: undefined, voice };
  return { heard: 'right', now: { ...before, played, struck } };
}

// ------------------------------------------------------------------ the fleet

const isIn = (outline: readonly (readonly [number, number])[], { x, z }: Spot): boolean => {
  const xs = outline.map(([one]) => one);
  const zs = outline.map(([, one]) => one);
  return (
    x >= Math.min(...xs) && x <= Math.max(...xs) && z >= Math.min(...zs) && z <= Math.max(...zs)
  );
};

/** The ship whose water a spot is in, by its number. */
export function shipAt({ ships }: Pick<FleetRules, 'ships'>, spot: Spot): number | undefined {
  const i = ships.findIndex(({ outline }) => isIn(outline, spot));
  return i < 0 ? undefined : i;
}

/** The next window comes down to the water, and after the last of them the first. */
export const shipHauled = (
  { decks }: Pick<FleetRules, 'decks'>,
  now: readonly number[],
  ship: number,
): number[] => now.map((deck, i) => (i === ship ? (deck + 1) % decks.length : deck));

export const isLevel = (now: readonly number[]): boolean => now.every((deck) => deck === now[0]);

/** How they swing apart again: never level, and none where it was. */
export const swung = ({ decks }: Pick<FleetRules, 'decks'>, now: readonly number[]): number[] =>
  now.map((deck, i) => (deck + 1 + (i % (decks.length - 1))) % decks.length);

// ------------------------------------------------------------------ what a water is

export interface UndertowNow {
  /** Which voice is loud for whoever casts. */
  voice?: Voice;
  decks: readonly number[];
  isDressed: boolean;
}

/** What a water of theirs is now. Every other water is what it was. */
export function undertowWater<W extends { area: AreaId; habitat: string }>(
  { area, tune, fleet }: UndertowRules,
  water: W,
  spot: Spot,
  { voice, decks, isDressed }: UndertowNow,
): W {
  if (water.area !== area) return water;
  if (water.habitat === tune.water && voice) {
    const pipe = tune.pipes.find(({ note }) => note === voice);
    return { ...water, habitat: pipe?.habitat ?? tune.chord };
  }
  if (!fleet.decks.some(({ habitat }) => habitat === water.habitat)) return water;
  const ship = shipAt(fleet, spot);
  if (ship === undefined) return water;
  if (isDressed) return { ...water, habitat: fleet.dressed };
  return { ...water, habitat: fleet.decks[decks[ship] ?? 0]?.habitat ?? water.habitat };
}

/** What is left of the wait in a water of theirs. */
export function undertowWait(
  { plug, tune, fleet }: UndertowRules,
  habitat: string,
  isOut: boolean,
): number | undefined {
  if (habitat === plug.bedWater) return plug.wait.bed;
  if (isOut && plug.falls.includes(habitat)) return plug.wait.falls;
  if (habitat === tune.chord || tune.pipes.some((pipe) => pipe.habitat === habitat)) {
    return tune.wait;
  }
  return habitat === fleet.dressed ? fleet.wait : undefined;
}

/** Whether a water is there only after somebody has done something for it: no job of the week asks for one. */
export const isUndertowFleeting = (
  { plug, tune, fleet }: UndertowRules,
  habitat: string,
): boolean =>
  [
    plug.bedWater,
    tune.chord,
    fleet.dressed,
    ...tune.pipes.map((pipe) => pipe.habitat),
    ...fleet.decks.map((deck) => deck.habitat),
  ].includes(habitat);
