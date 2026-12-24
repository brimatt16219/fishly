import { RAIN_IDS, type RainId, type TempleRules } from '@fishly/content';
import { stream } from './random.ts';

/**
 * The five rooms of the Asking, the temple of Swelter (`packages/content/src/temple.ts`).
 * The room on the server draws every answer by who somebody is and keeps how each room
 * stands for them. A page is told what can be seen and heard in there, a piece at a time.
 * None of it hurts, none of it is timed, and whatever goes wrong begins again.
 */

/** The record that keeps the rains a player has let back in, and as a last word where their wheel stands. */
export const TEMPLE_RECORD = 'temple-rains';
/** Before the rain that the wheel stands at. */
const WHEEL = 'wheel:';

export const isRain = (word: unknown): word is RainId => RAIN_IDS.includes(word as RainId);

export interface Rains {
  back: readonly RainId[];
  /** Nothing before all five are back. */
  wheel: RainId | null;
}

export const allBack = ({ back }: Pick<Rains, 'back'>): boolean =>
  RAIN_IDS.every((rain) => back.includes(rain));

export function readRains(found: readonly string[]): Rains {
  const back = RAIN_IDS.filter((rain) => found.includes(rain));
  const kept = found.find((word) => word.startsWith(WHEEL))?.slice(WHEEL.length);
  return { back, wheel: allBack({ back }) ? (isRain(kept) ? kept : 'drizzle') : null };
}

export const writeRains = ({ back, wheel }: Rains): string[] => [
  ...back,
  ...(wheel ? [`${WHEEL}${wheel}`] : []),
];

// ------------------------------------------------------------ what is drawn for each player

/** A source of chance that is a player's own, and the same whenever they come back. */
function drawnBy(owner: string, what: RainId): () => number {
  let seed = 2166136261;
  for (const letter of owner) seed = Math.imul(seed ^ letter.charCodeAt(0), 16777619) >>> 0;
  return stream(seed, `temple ${what}`);
}

/** Some of so many, none twice, in an order of their own. */
function some(random: () => number, count: number, of: readonly number[]): number[] {
  const left = [...of];
  return Array.from(
    { length: count },
    () => left.splice(Math.floor(random() * left.length), 1)[0] ?? 0,
  );
}

const upTo = (count: number): number[] => Array.from({ length: count }, (_, i) => i);

/** What each room asks of one player. */
export interface TempleAnswers {
  /** For each stone of the floor, row after row from the door, whether it rings. */
  rings: readonly boolean[];
  /** Which figures come by on the walls of the downpour, from the lowest up. */
  marks: readonly number[];
  /** What each dial has to show. */
  plates: readonly number[];
  /** To which end of each thread the next one hangs, 0 for the left, and how all of them hang at first. */
  hangs: readonly (0 | 1)[];
  tilts: readonly (0 | 1)[];
}

export function templeAnswers(rules: TempleRules, owner: string): TempleAnswers {
  const { drizzle, downpour, steam, dew, figures } = rules;
  const { columns, rows } = drizzle;
  const rings = Array.from({ length: columns * rows }, () => true);
  const drops = drawnBy(owner, 'drizzle');
  let column = Math.floor(drops() * columns);
  for (let row = 0; row < rows; row++) {
    // On from where the last row let one go, then sideways by one or two. No step is ever aslant.
    const wide = 1 + Math.floor(drops() * 2);
    const right = column + wide < columns && (column - wide < 0 || drops() < 0.5);
    const to = Math.max(0, right ? column + wide : column - wide);
    for (let one = Math.min(column, to); one <= Math.max(column, to); one++) {
      rings[row * columns + one] = false;
    }
    column = to;
  }
  const marks = some(drawnBy(owner, 'downpour'), downpour.marks, upTo(figures.length));
  // Every dial begins at the first figure, which is never the right one.
  const plates = some(drawnBy(owner, 'steam'), steam.dials.length, upTo(figures.length).slice(1));
  const threads = drawnBy(owner, 'dew');
  const hangs = dew.pegs.map((): 0 | 1 => (threads() < 0.5 ? 0 : 1));
  // The first of them always hangs wrong, so that there is something to do.
  const tilts = hangs.map((end, i): 0 | 1 => {
    if (i === 0) return end === 0 ? 1 : 0;
    return threads() < 0.5 ? 0 : 1;
  });
  return { rings, marks, plates, hangs, tilts };
}

// ------------------------------------------------------------ how the rooms stand

/** How each room stands for one player. */
export interface TempleState {
  /** Rows of the floor behind them. */
  rows: number;
  /** How far the room is filled, and the figures touched so far. */
  level: number;
  struck: number[];
  /** Which vents stand open, and what each dial shows. */
  open: boolean[];
  dials: number[];
  tilts: (0 | 1)[];
}

export const newTemple = (rules: TempleRules, { tilts }: TempleAnswers): TempleState => ({
  rows: 0,
  level: 0,
  struck: [],
  open: rules.steam.vents.map(() => false),
  dials: rules.steam.dials.map(() => 0),
  tilts: [...tilts],
});

/** The stone of the floor that a foot is surely on: its row from the door, and its place in the list. */
export function stoneAt(
  { drizzle }: TempleRules,
  x: number,
  z: number,
): { row: number; stone: number } | undefined {
  const { columns, rows, size, heart, first } = drizzle;
  const column = Math.round((x - first.x) / size);
  const row = Math.round((first.z - z) / size);
  if (column < 0 || column >= columns || row < 0 || row >= rows) return undefined;
  if (Math.abs(first.x + column * size - x) > heart) return undefined;
  if (Math.abs(first.z - row * size - z) > heart) return undefined;
  return { row, stone: row * columns + column };
}

/**
 * Somebody stands on the floor of the drizzle. `rang` has them start again. Rows count
 * only one after another, so that nobody gets over along the seams or from behind.
 */
export function tread(
  rules: TempleRules,
  { rings }: TempleAnswers,
  state: TempleState,
  x: number,
  z: number,
): 'rang' | 'over' | 'on' | undefined {
  const { rows, over } = rules.drizzle;
  if (state.rows >= rows && z < over) return 'over';
  const on = stoneAt(rules, x, z);
  if (!on) return undefined;
  if (rings[on.stone]) {
    state.rows = 0;
    return 'rang';
  }
  if (on.row !== state.rows) return undefined;
  state.rows++;
  return 'on';
}

/** One of the six stones on the raft is touched. */
export function strike(
  { marks }: TempleAnswers,
  state: TempleState,
  figure: number,
): 'wrong' | 'on' | 'done' {
  if (state.struck.includes(figure)) return 'on';
  if (marks[state.struck.length] !== figure) {
    // It may be a new beginning.
    state.struck = marks[0] === figure ? [figure] : [];
    return 'wrong';
  }
  state.struck.push(figure);
  return state.struck.length === marks.length ? 'done' : 'on';
}

/** The figure on the walls at the height a player floats at. None at the bottom. */
export const markAt = ({ marks }: TempleAnswers, { level }: TempleState): number | null =>
  marks[level - 1] ?? null;

/** What can be read on each plate: only one that lies in the steam of one vent, and not of two. */
export function platesRead(
  { plates }: TempleAnswers,
  { open }: Pick<TempleState, 'open'>,
): (number | null)[] {
  return plates.map((figure, i) =>
    (open[i] ?? false) !== (open[(i + 1) % open.length] ?? false) ? figure : null,
  );
}

export const dialsRight = ({ plates }: TempleAnswers, { dials }: TempleState): boolean =>
  plates.every((figure, i) => dials[i] === figure);

/** A thread is tilted, and takes the one that hangs from it along. */
export function tiltThread(state: TempleState, thread: number): void {
  for (const one of [thread, thread + 1]) {
    const now = state.tilts[one];
    if (now !== undefined) state.tilts[one] = now === 0 ? 1 : 0;
  }
}

export const threadsRight = ({ hangs }: TempleAnswers, { tilts }: TempleState): boolean =>
  hangs.every((end, i) => tilts[i] === end);

/** The water in the cave under the temple, for whoever's wheel stands at a rain. Any other water stays what it is. */
export function wheelWater<W extends { area: string; habitat: string }>(
  { area, rains }: TempleRules,
  water: W,
  wheel: RainId | null | undefined,
): W {
  const isOne = water.area === area && rains.some(({ habitat }) => habitat === water.habitat);
  const now = rains.find(({ id }) => id === (wheel ?? 'drizzle'));
  return isOne && now ? { ...water, habitat: now.habitat } : water;
}

// ------------------------------------------------------------ messages

/** From the browser: a hand on something in one of the rooms. */
export type TempleRequest =
  /** Lets water in or out of the downpour. */
  | { type: 'chain'; up: boolean }
  | { type: 'stone' | 'vent' | 'dial' | 'thread'; at: number }
  | { type: 'wheel'; rain: RainId };

export function readTempleRequest(value: unknown): TempleRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, at, up, rain } = value as Record<string, unknown>;
  switch (type) {
    case 'chain':
      return typeof up === 'boolean' ? { type, up } : undefined;
    case 'wheel':
      return isRain(rain) ? { type, rain } : undefined;
    case 'stone':
    case 'vent':
    case 'dial':
    case 'thread':
      return Number.isInteger(at) && (at as number) >= 0 && (at as number) < 12
        ? { type, at: at as number }
        : undefined;
    default:
      return undefined;
  }
}

/** `shut`: the wheel does not turn before all five are back. */
export type TempleProblem = 'away' | 'busy' | 'trading' | 'shut';

/** From the room, to one player: what is to be seen and heard in there. */
export type TempleMessage =
  /** On joining, and whenever it changes. */
  | { type: 'rains'; back: readonly RainId[]; wheel: RainId | null }
  /** `rings` says of each stone whether it does, as the drops tell whoever listens. */
  | { type: 'drizzle'; rings: boolean[]; rows: number; rang?: true }
  | { type: 'downpour'; level: number; mark: number | null; struck: number[]; wrong?: true }
  | { type: 'steam'; open: boolean[]; reads: (number | null)[]; dials: number[] }
  | { type: 'dew'; hangs: (0 | 1)[]; tilts: (0 | 1)[] }
  /** This rain is back, and what lay in its room. */
  | { type: 'back'; rain: RainId; coins: number; xp: number }
  | { type: 'refused'; problem: TempleProblem };
