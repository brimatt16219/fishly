import type {
  AreaId,
  NetRules,
  Season,
  TimeOfDay,
  TrapKind,
  TrapRules,
  Weather,
} from '@fishly/content';
import type { Content } from '@fishly/content/secret';
import { type Catch, type CatchConditions, catchTable, rollCatch } from './catch.ts';
import type { CaughtFish } from './messages.ts';
import { stream, streamSeed } from './random.ts';
import { catchXp } from './reward.ts';
import { DAY_PARTS, hoursIn } from './time.ts';
import { type FishVariant, rollVariant } from './variants.ts';
import { rollWeight } from './weight.ts';

/** Fish that come some other way than on the line, or beside it. Server only: it reads the catch tables. */

/**
 * The second fish that gear may bring up with the first: another roll of the same
 * cast, from a seed of its own, or nothing.
 */
export function rollSecond(
  content: Content,
  conditions: CatchConditions,
  chance: number,
  seed: number,
): Catch | undefined {
  if (stream(seed, 'second')() >= chance) return undefined;
  return rollCatch(content, conditions, streamSeed(seed, 'second fish'));
}

/** A fish out of a trap or a net, before the room says whether it is new to the book. */
export type HauledFish = Pick<CaughtFish, 'fishId' | 'grams' | 'size' | 'xp'> & FishVariant;

/** What a trap or a net has instead of a rod: no luck, no lure, and only so much strength. */
const gearless = (strength: number) => ({ lure: 0, luck: 0, control: 0, calm: 0, strength });

/** An hour of the day at random, each part as likely as it is long: a trap lies there day and night. */
function anyHour(roll: number): TimeOfDay {
  let passed = 0;
  for (const { id } of DAY_PARTS) {
    passed += hoursIn(id) / 24;
    if (roll < passed) return id;
  }
  return 'night';
}

/** At least 1, so that no fish is worth nothing. */
const shareOf = (xp: number, share: number): number => Math.max(1, Math.round(xp * share));

/**
 * The fish of a number out of a trap, decided when it is taken out, from the seed the
 * trap got when it was let down. The hour is drawn, the sky is clear, and the season is
 * the one it got in under. It can be Shiny, Blessed or in a coat at the plain odds, but
 * the count toward a certain Shiny neither helps it nor moves. Nothing when every fish
 * of the water is too heavy for the trap.
 */
export function trapFish(
  content: Content,
  rules: TrapRules,
  trap: { seed: number; area: AreaId; habitat: string; kind: TrapKind },
  number: number,
  at: { season: Season; bait?: string },
): HauledFish | undefined {
  const seed = streamSeed(trap.seed, `fish ${number}`);
  const time = anyHour(stream(seed, 'hour')());
  const now = { area: trap.area, time, weather: 'clear', season: at.season } as const;
  const from = (area: AreaId, habitat: string) =>
    rollCatch(
      content,
      {
        ...now,
        area,
        habitat,
        rod: gearless(trap.kind.heaviest),
        unheld: true,
        skyless: true,
        ...(at.bait && { bait: at.bait }),
      },
      seed,
    );
  // Now and then something that no hook ever brings, where such a thing lives.
  const { only } = rules;
  const hasOwn = content.areas
    .find(({ id }) => id === only.area)
    ?.habitats.some(({ id }) => id === trap.area);
  const strange = hasOwn && stream(seed, 'only in traps')() < only.chance;
  const fish = (strange && from(only.area, trap.area)) || from(trap.area, trap.habitat);
  if (!fish) return undefined;
  const bait = content.baits.find(({ id }) => id === at.bait);
  const variant = rollVariant(
    content,
    {
      ...now,
      clean: false,
      sinceShiny: 0,
      coatBoost: bait?.coats ?? 1,
      ...(bait?.coat && { own: [{ from: 'bait', ...bait.coat }] }),
    },
    seed,
  );
  const { fishId, grams, size, xp } = fish;
  return { fishId, grams, size, xp: shareOf(xp, rules.xp), ...variant };
}

/**
 * One fish of a haul. The net takes only the rarities in its rules, in the measure they
 * swim there now, and what it takes is plain: never Shiny, Blessed or in a coat.
 * Nothing when none of them lives in this water. A net holds any weight.
 */
export function netFish(
  content: Content,
  rules: NetRules,
  water: { area: AreaId; habitat: string; time: TimeOfDay; weather: Weather; season: Season },
  number: number,
  seed: number,
): HauledFish | undefined {
  const from = streamSeed(seed, `net ${number}`);
  const cast = { ...water, rod: gearless(Number.POSITIVE_INFINITY), unheld: true } as const;
  const table = catchTable(content, cast).filter(({ fish }) => rules.takes.includes(fish.rarity));
  const all = table.reduce((total, { chance }) => total + chance, 0);
  let left = stream(from, 'fish')() * all;
  const fish = (
    table.find(({ chance }) => {
      left -= chance;
      return left < 0;
    }) ?? table.at(-1)
  )?.fish;
  const area = content.areas.find(({ id }) => id === water.area);
  const rarity = content.rarities.find(({ id }) => id === fish?.rarity);
  if (!fish || !area || !rarity) return undefined;
  const { grams, size } = rollWeight(
    fish,
    content.rules,
    stream(from, 'size')(),
    stream(from, 'weight')(),
  );
  const xp = catchXp(area.baseXp, rarity.xp, false, content.rules);
  return { fishId: fish.id, grams, size, xp: shareOf(xp, rules.xp) };
}
