import type {
  OrdinaryWeather,
  RareWeather,
  Season,
  Weather,
  WeatherKind,
  WeatherRules,
} from '@fishly/content';
import type { Content } from '@fishly/content/secret';
import { stream } from './random.ts';
import { DAY_PARTS } from './time.ts';

/**
 * The two slow clocks: the weather, which each island keeps for itself and
 * changes at every dawn and dusk, and the season, which follows real time and
 * is the same on every server. The real time is handed in: nothing here reads
 * a clock.
 */

export type HalfDay = 'day' | 'night';

const hourOf = (part: 'dawn' | 'dusk'): number =>
  DAY_PARTS.find((entry) => entry.id === part)?.from ?? 0;

/** The hours at which the weather turns. */
export const DAWN_HOUR = hourOf('dawn');
export const DUSK_HOUR = hourOf('dusk');

/** Which half of the day an hour falls in: day from dawn to dusk, night from dusk to dawn. */
export function halfDay(hour: number): HalfDay {
  const wrapped = ((hour % 24) + 24) % 24;
  return wrapped >= DAWN_HOUR && wrapped < DUSK_HOUR ? 'day' : 'night';
}

/** The entry for a weather: its name and what it does. */
export function weatherKind(rules: WeatherRules, id: Weather): WeatherKind {
  const kind = rules.kinds.find((entry) => entry.id === id);
  if (!kind) throw new Error(`Unknown weather: ${id}`);
  return kind;
}

/** An island's weather, and what the notice board says is coming, soonest first. */
export interface WeatherNow {
  weather: Weather;
  forecast: readonly OrdinaryWeather[];
}

/** The weather an island opens with. Never a rare one. */
export function startWeather(content: Content, seed: number): WeatherNow {
  const weather = rollOrdinary(content, undefined, stream(seed, 'first weather')());
  return { weather, forecast: fill(content, [], weather, seed) };
}

/**
 * The weather after a change. The one that was forecast comes, unless a rare
 * one takes its place; the forecast then has room for one more.
 */
export function turnWeather(
  content: Content,
  now: WeatherNow,
  half: HalfDay,
  seed: number,
): WeatherNow {
  const [due, ...later] = now.forecast;
  const ordinary = due ?? rollOrdinary(content, now.weather, stream(seed, 'first weather')());
  return {
    weather: rollRare(content, now.weather, half, stream(seed, 'rare weather')()) ?? ordinary,
    forecast: fill(content, later, ordinary, seed),
  };
}

function fill(
  content: Content,
  from: readonly OrdinaryWeather[],
  before: OrdinaryWeather,
  seed: number,
): OrdinaryWeather[] {
  const random = stream(seed, 'forecast');
  const list = [...from];
  while (list.length < content.weather.forecast) {
    list.push(rollOrdinary(content, list[list.length - 1] ?? before, random()));
  }
  return list;
}

/** One ordinary weather by its share. Only clear weather comes twice running. */
function rollOrdinary(
  content: Content,
  before: Weather | undefined,
  roll: number,
): OrdinaryWeather {
  const shares = (
    Object.entries(content.weatherOdds.ordinary) as [OrdinaryWeather, number][]
  ).filter(([id]) => id === 'clear' || id !== before);
  let left = roll * shares.reduce((sum, [, share]) => sum + share, 0);
  for (const [id, share] of shares) {
    left -= share;
    if (left < 0) return id;
  }
  return 'clear';
}

/** The rare weather that takes this change, if one does. */
function rollRare(
  content: Content,
  before: Weather,
  half: HalfDay,
  roll: number,
): RareWeather | undefined {
  let passed = 0;
  for (const kind of content.weather.kinds) {
    const odds = content.weatherOdds.rare[kind.id as RareWeather];
    if (!odds || odds.half !== half || kind.id === before) continue;
    if (odds.after && !odds.after.includes(before)) continue;
    passed += odds.chance;
    if (roll < passed) return kind.id as RareWeather;
  }
  return undefined;
}

const settled = new WeakMap<Content, Record<HalfDay, ReadonlyMap<Weather, number>>>();

/**
 * How often each weather is there in each half of the day, over a long time: the turns of
 * `turnWeather` followed until they settle. Server only, as the odds are.
 */
export function weatherShares(content: Content): Record<HalfDay, ReadonlyMap<Weather, number>> {
  const known = settled.get(content);
  if (known) return known;
  const { ordinary, rare } = content.weatherOdds;
  const plain = Object.entries(ordinary) as [OrdinaryWeather, number][];
  // The forecast goes by itself: only clear weather comes twice running in it.
  let due = new Map<Weather, number>(plain.map(([id]) => [id, 1 / plain.length]));
  for (let i = 0; i < 60; i++) {
    const next = new Map<Weather, number>();
    for (const [before, often] of due) {
      const may = plain.filter(([id]) => id === 'clear' || id !== before);
      const all = may.reduce((sum, [, share]) => sum + share, 0);
      for (const [id, share] of may) next.set(id, (next.get(id) ?? 0) + (often * share) / all);
    }
    due = next;
  }
  const found: Record<HalfDay, ReadonlyMap<Weather, number>> = { day: due, night: due };
  for (let i = 0; i < 20; i++) {
    for (const half of ['night', 'day'] as const) {
      const before = found[half === 'day' ? 'night' : 'day'];
      const now = new Map<Weather, number>();
      let left = 1;
      for (const { id } of content.weather.kinds) {
        const odds = rare[id as RareWeather];
        if (!odds || odds.half !== half) continue;
        const after = odds.after?.reduce((sum, one) => sum + (before.get(one) ?? 0), 0) ?? 1;
        now.set(id, odds.chance * after);
        left -= odds.chance * after;
      }
      for (const [id, share] of due) now.set(id, share * left);
      found[half] = now;
    }
  }
  settled.set(content, found);
  return found;
}

export interface SeasonNow {
  season: Season;
  next: Season;
  /** Seconds of real time until the next one. */
  secondsLeft: number;
}

/** The season at a moment, given in milliseconds since 1970. The same on every server. */
export function seasonAt(milliseconds: number, rules: WeatherRules): SeasonNow {
  const { seasons, seasonSeconds } = rules;
  const passed = milliseconds / 1000 / seasonSeconds;
  const index = Math.floor(passed);
  const at = (step: number): Season => {
    const found = seasons[(((index + step) % seasons.length) + seasons.length) % seasons.length];
    if (!found) throw new Error('There are no seasons');
    return found.id;
  };
  return { season: at(0), next: at(1), secondsLeft: (1 - (passed - index)) * seasonSeconds };
}
