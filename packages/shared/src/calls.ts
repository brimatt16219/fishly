import {
  CALL_TIERS,
  CALLS,
  type Call,
  type CallEvent,
  type CallKind,
  type DaftId,
  type FishSpecies,
  type TimeOfDay,
  type VariantRules,
  type Weather,
} from '@fishly/content';
import type { CaughtFish } from './messages.ts';
import { stream } from './random.ts';

/**
 * What the catcher calls out over a fish (`packages/content/src/calls.ts`). The room picks,
 * so that everybody near reads the same, and sends the number of the line with the catch,
 * which nobody hears of before the reveal.
 */

/** The sort of animal a fish is, for whoever has it in their hands. */
export function callKindOf({ look }: Pick<FishSpecies, 'look'>): CallKind | undefined {
  const has = (part: string): boolean => (look.parts ?? []).some((one) => one.part === part);
  if (look.arms) return 'arms';
  if (has('claws')) return 'crab';
  if (has('shell')) return 'shell';
  if (look.sideFins?.shape === 'wings') return 'ray';
  if (has('tentacles') && look.tail.shape === 'none') return 'jelly';
  if (look.depth * look.girth <= 0.115 && look.depth <= 0.14) return 'eel';
  return undefined;
}

/** From this weight on it is heavy, in grams: more than a strong person lifts. */
const HEAVY = 60_000;

/** What there is to call out about, besides the fish itself. */
export interface CallMoment {
  time: TimeOfDay;
  weather: Weather;
  liquid?: 'lava' | undefined;
  daft?: DaftId | undefined;
}

type Landed = Pick<
  CaughtFish,
  'grams' | 'size' | 'clean' | 'isNew' | 'shiny' | 'blessed' | 'coat'
> & {
  second?: unknown;
};

/** All that is so about a catch, the most telling first. */
function eventsOf(
  fish: Landed,
  { time, weather, liquid }: CallMoment,
  variants: VariantRules,
): CallEvent[] {
  const isFamous = variants.coats.some(({ id, famous }) => famous && id === fish.coat);
  const so: Readonly<Record<CallEvent, boolean>> = {
    famous: isFamous,
    shiny: fish.shiny === true || fish.blessed === true,
    new: fish.isNew,
    giant: fish.size === 'giant',
    tiny: fish.size === 'tiny',
    coat: fish.coat !== undefined && !isFamous,
    second: fish.second !== undefined,
    lava: liquid === 'lava',
    heavy: fish.grams >= HEAVY,
    clean: fish.clean,
    rain: weather === 'rain' || weather === 'storm',
    night: time === 'night',
  };
  return (Object.keys(so) as CallEvent[]).filter((event) => so[event]);
}

/** These are worth a word before anything else is. */
const FIRST: readonly CallEvent[] = ['famous', 'shiny'];
/** How often one of the rest is called out about, where it is so. The first that comes up is taken. */
const OFTEN: Readonly<Partial<Record<CallEvent, number>>> = {
  new: 0.5,
  giant: 0.8,
  tiny: 0.8,
  coat: 0.6,
  second: 0.7,
  lava: 0.25,
  heavy: 0.4,
  clean: 0.1,
  rain: 0.08,
  night: 0.08,
};
const KIND = 0.45;
/** Of the fish that are landed at once, without a fight, not each is worth a word. */
const QUICK = 0.3;

/**
 * The number of the line that is called out, or nothing where nobody says a word. `last`
 * is the one before, which does not come twice running.
 */
export function pickCall(
  species: FishSpecies,
  fish: Landed & { quick?: true },
  now: CallMoment,
  variants: VariantRules,
  seed: number,
  last?: number,
): number | undefined {
  const random = stream(seed, 'call');
  const pick = (fits: (call: Call) => boolean): number | undefined => {
    const lines = CALLS.flatMap((call, i) => (i !== last && fits(call) ? [i] : []));
    return lines[Math.floor(random() * lines.length)];
  };
  const events = eventsOf(fish, now, variants);
  const first = events.find((event) => FIRST.includes(event));
  if (first) return pick(({ event }) => event === first);
  const { daft } = now;
  if (daft) return pick((call) => call.daft === daft);
  if (fish.quick && !fish.isNew && random() >= QUICK) return undefined;
  const tier = CALL_TIERS[species.rarity];
  // Something nobody has seen in years is shouted about for itself.
  if (tier === 'wonder') return pick((call) => call.tier === tier);
  for (const event of events) {
    if (random() < (OFTEN[event] ?? 0)) return pick((call) => call.event === event);
  }
  const kind = callKindOf(species);
  if (kind && tier !== 'grand' && random() < KIND) return pick((call) => call.kind === kind);
  return pick((call) => call.tier === tier);
}
