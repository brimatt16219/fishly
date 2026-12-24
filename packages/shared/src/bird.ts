import type {
  AreaId,
  BirdOdds,
  BirdRules,
  OutlineId,
  Season,
  TimeOfDay,
  Weather,
} from '@fishly/content';
import type { Content } from '@fishly/content/secret';
import { type CatchChance, type CatchConditions, catchTable } from './catch.ts';
import type { HauledFish } from './haul.ts';
import type { CaughtFish } from './messages.ts';
import { kindsOf } from './passers.ts';
import { newQuest, type QuestRecord } from './quests.ts';
import { stream, streamSeed } from './random.ts';
import { catchXp } from './reward.ts';
import { rollVariant } from './variants.ts';
import { rollWeight } from './weight.ts';

/**
 * The plummet, a diving bird (`packages/content/src/bird.ts`). The page flies it out
 * while a button is held and says where it was let go; everything after that is the
 * room's: which fish it comes down on, when the water shines, whether a press came in
 * time and what it has in its bill. All of one dive follows from its seed.
 */

// ------------------------------------------------------------ the hand

/**
 * How far out the bird is after the button has been held for so long: out at a steady
 * pace, back again, and out once more, so that whoever missed a fish may wait for it.
 */
export function birdOut({ reach }: Pick<BirdRules, 'reach'>, held: number): number {
  const { least, most, speed } = reach;
  const long = most - least;
  const gone = (held * speed) % (long * 2);
  return least + (gone <= long ? gone : long * 2 - gone);
}

/** Seconds under water until it shines. Server only: the page hears of it when it does. */
export function diveUnder({ under }: BirdOdds, seed: number): number {
  return under.least + (under.most - under.least) * stream(seed, 'under')();
}

/** How a press came, so many seconds after the shine began, or nothing pressed yet. Before it, `after` is negative. */
export function callFell(
  { shines }: Pick<BirdRules, 'shines'>,
  { late }: Pick<BirdOdds, 'late'>,
  after: number,
): 'early' | 'caught' | 'late' {
  if (after < 0) return 'early';
  return after <= shines + late ? 'caught' : 'late';
}

// ------------------------------------------------------------ what it brings

/** The water it went into, as everybody there has it. */
export interface DivedInto {
  area: AreaId;
  habitat: string;
  time: TimeOfDay;
  weather: Weather;
  season: Season;
  past?: boolean;
  borrowed?: CatchConditions['borrowed'];
}

/**
 * The chance of every fish that a bird may have from under an outline: of the water's own,
 * none whose species grows heavier than it can carry, each rarity as likely as on a line
 * without luck, and within a rarity those of that outline alone, if it has any. Under a
 * skimmer it is what no hook takes. Empty if there is nothing there for it. Server only.
 */
export function birdTable(
  content: Content,
  { area, habitat, ...sky }: DivedInto,
  seen: OutlineId,
): CatchChance[] {
  const { bird } = content;
  const own = seen === 'skim' ? bird.only.waters[area] : undefined;
  if (seen === 'great' || (seen === 'skim' && !own)) return [];
  const water = own ? { area: bird.only.area, habitat: own } : { area, habitat };
  const rod = { lure: 0, luck: 0, control: 0, calm: 0, strength: bird.carries };
  const table = catchTable(content, { ...water, ...sky, rod, unheld: true }).filter(
    ({ fish }) => fish.weight.max <= bird.carries,
  );
  const kind = new Set(kindsOf(content, water.area, water.habitat)[seen] ?? []);
  const parts = table.map(({ fish, chance }) => {
    const all = table.filter((one) => one.fish.rarity === fish.rarity);
    const such = all.filter((one) => kind.has(one.fish.id));
    if (such.length === 0) return chance;
    if (!kind.has(fish.id)) return 0;
    const sum = (list: readonly CatchChance[]) =>
      list.reduce((total, one) => total + one.chance, 0);
    return (chance * sum(all)) / (sum(such) || 1);
  });
  const all = parts.reduce((total, part) => total + part, 0);
  if (!(all > 0)) return [];
  return table.flatMap(({ fish }, i) => {
    const chance = (parts[i] ?? 0) / all;
    return chance > 0 ? [{ fish, chance }] : [];
  });
}

/**
 * The fish of one dive, or nothing if there is none it could carry. It may be Shiny, Blessed
 * or in a coat at the plain odds, as one out of a trap may, and is never a Giant. Server only.
 */
export function birdFish(
  content: Content,
  into: DivedInto,
  seen: OutlineId,
  seed: number,
): HauledFish | undefined {
  const table = birdTable(content, into, seen);
  let left = stream(seed, 'fish')();
  const fish = (
    table.find(({ chance }) => {
      left -= chance;
      return left < 0;
    }) ?? table.at(-1)
  )?.fish;
  const area = content.areas.find(({ id }) => id === fish?.area);
  const rarity = content.rarities.find(({ id }) => id === fish?.rarity);
  if (!fish || !area || !rarity) return undefined;
  const { grams, size } = rollWeight(
    fish,
    content.rules,
    stream(seed, 'size')(),
    stream(seed, 'weight')(),
    0,
  );
  const variant = rollVariant(
    content,
    {
      area: into.area,
      time: into.time,
      weather: into.weather,
      season: into.season,
      clean: false,
      sinceShiny: 0,
      coatBoost: 1,
    },
    streamSeed(seed, 'variant'),
  );
  const xp = catchXp(area.baseXp, rarity.xp, false, content.rules);
  return {
    fishId: fish.id,
    grams,
    size,
    xp: Math.max(1, Math.round(xp * content.bird.xp)),
    ...variant,
  };
}

// ------------------------------------------------------------ what is kept of it

/** The record among a player's quests that keeps the bird. Whether they have one is a key thing of theirs. */
export const BIRD_RECORD = 'bird';

/** One player's bird. Times are milliseconds of the real clock. */
export interface BirdKept {
  /** Out of the list, or empty until one is picked. */
  name: string;
  look: string;
  /** It comes along, or has been left at home. */
  out: boolean;
  /** Fish it has brought up. */
  brought: number;
  /** Dives it was good for at `since`. */
  left: number;
  since: number;
}

/** What the record says, and a rested bird without a name where it says nothing. */
export function readBird(rules: BirdRules, record: QuestRecord | undefined): BirdKept {
  const said = new Map(
    (record?.found ?? []).map((word) => {
      const at = word.indexOf(':');
      return at < 0 ? [word, ''] : [word.slice(0, at), word.slice(at + 1)];
    }),
  );
  const name = said.get('name') ?? '';
  const look = said.get('look') ?? '';
  const left = Number(said.get('left') ?? rules.dives);
  const since = Number(said.get('since') ?? 0);
  return {
    name: rules.names.includes(name) ? name : '',
    look: rules.looks.some(({ id }) => id === look) ? look : (rules.looks[0]?.id ?? ''),
    out: !said.has('home'),
    brought: Math.max(0, record?.count ?? 0),
    left: Number.isInteger(left) ? Math.max(0, Math.min(rules.dives, left)) : rules.dives,
    since: Number.isFinite(since) ? Math.max(0, since) : 0,
  };
}

export function birdRecord({ name, look, out, brought, left, since }: BirdKept): QuestRecord {
  const found = [
    ...(name ? [`name:${name}`] : []),
    `look:${look}`,
    ...(out ? [] : ['home']),
    `left:${left}`,
    `since:${since}`,
  ];
  return { ...newQuest(BIRD_RECORD), count: brought, found };
}

/** How many more times it will dive now, and milliseconds until it feels like one more, or null when it is rested. */
export function birdRested(
  { dives, rests }: Pick<BirdRules, 'dives' | 'rests'>,
  { left, since }: Pick<BirdKept, 'left' | 'since'>,
  now: number,
): { left: number; next: number | null } {
  const each = rests * 1000;
  // A clock set back gives it nothing and takes nothing.
  const passed = Math.max(0, now - since);
  const more = Math.floor(passed / each);
  if (left + more >= dives) return { left: dives, next: null };
  return { left: left + more, next: each - (passed - more * each) };
}

/** The same bird after one dive. What it had rested toward the next is kept. */
export function birdSpent(
  rules: Pick<BirdRules, 'dives' | 'rests'>,
  bird: BirdKept,
  now: number,
): BirdKept | undefined {
  const { left, next } = birdRested(rules, bird, now);
  if (left < 1) return undefined;
  return { ...bird, left: left - 1, since: next === null ? now : now + next - rules.rests * 1000 };
}

/** The plumages it may wear: by the fish it has brought up, and by the species of its own page in the book. */
export function birdLooks(rules: BirdRules, brought: number, page: number): string[] {
  return rules.looks
    .filter(({ earn }) => !earn || ('fish' in earn ? brought >= earn.fish : page >= earn.page))
    .map(({ id }) => id);
}

// ------------------------------------------------------------ what is said

/** From the browser. */
export type BirdRequest =
  /** It was let go over this spot. */
  | { type: 'dive'; x: number; z: number }
  /** Call it up, now. */
  | { type: 'call' }
  | { type: 'name'; name: string }
  | { type: 'look'; look: string }
  /** Take it along, or leave it at home. */
  | { type: 'along'; out: boolean };

/**
 * Why it stays where it is. `fishing`: a line is out, and it minds hooks.
 */
export type BirdProblem =
  | 'tired'
  | 'storm'
  | 'indoors'
  | 'lava'
  | 'water'
  | 'far'
  | 'moving'
  | 'fishing'
  | 'fight'
  | 'bag'
  | 'trading'
  | 'unknown';

/** What a dive came to. `great`: it saw what was down there, and thought better of it. `early`: called before anything shone. `eaten`: called too late, or never. */
export type DiveEnd = 'caught' | 'nothing' | 'great' | 'early' | 'eaten';

/** A player's own bird, as their page is told of it. */
export interface BirdView {
  /** Theirs, or only with them for as long as an errand lasts. */
  has: 'own' | 'lent';
  name: string;
  look: string;
  looks: string[];
  out: boolean;
  brought: number;
  /** Dives it is good for, and milliseconds until one more, or null. */
  left: number;
  next: number | null;
}

/** From the room. */
export type BirdMessage =
  | { type: 'bird'; bird: BirdView | null }
  /** Somebody's bird drops, and is in the water in so many seconds. */
  | { type: 'dives'; by: string; x: number; z: number }
  /** The player's own has something: press now. */
  | { type: 'shines' }
  /** It comes up. Of others' only whether it has something. */
  | { type: 'up'; by: string; end: DiveEnd }
  /** What the player's own brought, in the bag already. */
  | { type: 'brought'; fish: CaughtFish }
  | { type: 'refused'; problem: BirdProblem };

const isSpot = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && Math.abs(value) < 100_000;
const isWord = (value: unknown): value is string =>
  typeof value === 'string' && value.length > 0 && value.length <= 24;

/** A request from a browser, or nothing if it is not one. */
export function readBirdRequest(value: unknown): BirdRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, x, z, name, look, out } = value as Record<string, unknown>;
  switch (type) {
    case 'dive':
      return isSpot(x) && isSpot(z) ? { type, x, z } : undefined;
    case 'call':
      return { type };
    case 'name':
      return isWord(name) ? { type, name } : undefined;
    case 'look':
      return isWord(look) ? { type, look } : undefined;
    case 'along':
      return typeof out === 'boolean' ? { type, out } : undefined;
    default:
      return undefined;
  }
}
