import type {
  Area,
  AreaId,
  FishSpecies,
  Part,
  StockRules,
  WeekKind,
  WeekNeed,
  WeekRules,
} from '@fishly/content';
import { GREAT_PAGE, RARITY_IDS } from '@fishly/content';
import type { CaughtFish } from './messages.ts';
import type { LandedIn } from './quests.ts';
import { pick, stream } from './random.ts';
import { isGreat } from './scales.ts';

/**
 * The Tide Table: nine jobs a week, dealt from a seed, and what moves each of them on.
 * Nothing in it depends on coming back tomorrow: a week that is missed costs nothing.
 */

/** Monday 5 January 1970, 00:00 UTC. */
const FIRST_MONDAY = 4 * 86_400_000;
const LENGTH = 7 * 86_400_000;

/** Which week it is, counted from the first one, and how long it still lasts. */
export function weekAt(milliseconds: number): { week: number; secondsLeft: number } {
  const week = Math.floor((milliseconds - FIRST_MONDAY) / LENGTH);
  const ends = FIRST_MONDAY + (week + 1) * LENGTH;
  return { week, secondsLeft: Math.ceil((ends - milliseconds) / 1000) };
}

// ---------------------------------------------------------------- the deal

/** What the dealer has to know of a player. */
export interface WeekPlayer {
  /** The areas their table is dealt from: `weekAreas`. */
  areas: ReadonlySet<AreaId>;
  /** Things and rights a kind can ask for. */
  has: ReadonlySet<WeekNeed>;
  /** Every water of those areas, and the fish of them they could be sent for. */
  waters: readonly { area: AreaId; habitat: string }[];
  fish: readonly string[];
}

/**
 * The areas a table is dealt from and paid by: those the player has landed a fish in, is
 * of the level for and can get to alone. Whoever has no boat of their own may have
 * ridden along with a friend once, so for them it is the first area only.
 */
export function weekAreas(
  areas: readonly Area[],
  who: { fished: ReadonlySet<AreaId>; level: number; boat: boolean },
): Set<AreaId> {
  const open = areas.filter(
    ({ id, levels }, index) =>
      who.fished.has(id) && who.level >= (levels?.from ?? 1) && (who.boat || index === 0),
  );
  return new Set(open.map(({ id }) => id));
}

/**
 * The fish a player may be sent for: Common and Uncommon ones they have caught before,
 * out of the areas of their table. `mayName` leaves out what bites only now and then.
 */
export const weekFish = (
  fish: readonly FishSpecies[],
  areas: ReadonlySet<AreaId>,
  caught: ReadonlySet<string>,
  mayName: (fishId: string) => boolean = () => true,
): string[] =>
  fish
    .filter(
      ({ id, area, rarity }) =>
        areas.has(area) &&
        caught.has(id) &&
        (rarity === 'common' || rarity === 'uncommon') &&
        mayName(id),
    )
    .map(({ id }) => id);

/** A job as it is dealt and saved. `about` is a water, written area/habitat, or a fish. */
export interface WeekTask {
  kindId: string;
  about: string | null;
  goal: number;
  coins: number;
  xp: number;
}

/** Which of the bands pays a player: the farthest one they fish in. */
export const bandOf = ({ areas }: Pick<WeekPlayer, 'areas'>, { bands }: WeekRules): number =>
  bands.reduce((best, { area }, index) => (areas.has(area) ? index : best), 0);

/** How many a job asks of a player in this band. */
const goalOf = ({ goal }: WeekKind, band: number): number =>
  typeof goal === 'number' ? goal : (goal[band] ?? goal[goal.length - 1] ?? 1);

function dealt(kind: WeekKind, who: WeekPlayer, rules: WeekRules, random: () => number): WeekTask {
  const band = bandOf(who, rules);
  const pay = rules.bands[band];
  if (!pay) throw new Error('The week has no bands');
  const { count } = kind;
  let about: string | null = null;
  if (count.on === 'landed' && count.water) {
    const { area, habitat } = pick(random, who.waters);
    about = `${area}/${habitat}`;
  }
  if (count.on === 'landed' && count.fish) about = pick(random, who.fish);
  return { kindId: kind.id, about, goal: goalOf(kind, band), coins: pay.coins, xp: pay.xp };
}

/** Whether a kind can be dealt to this player at all, and finished by them. */
function suits(kind: WeekKind, who: WeekPlayer, rules: WeekRules): boolean {
  const { needs, count } = kind;
  if (needs && !who.has.has(needs)) return false;
  if (count.on !== 'landed') return true;
  if (count.sum === 'waters' && who.waters.length < goalOf(kind, bandOf(who, rules))) return false;
  return (!count.water || who.waters.length > 0) && (!count.fish || who.fish.length > 0);
}

/**
 * Nine jobs, three from each group and no kind twice, the same for the same seed. A group
 * that is short, for somebody without a boat, is filled from the others.
 */
export function dealWeek(rules: WeekRules, who: WeekPlayer, seed: number): WeekTask[] {
  const left = rules.kinds.filter((kind) => suits(kind, who, rules));
  const groups = ['line', 'where', 'else'] as const;
  const chosen: WeekKind[] = [];
  for (let index = 0; index < rules.tasks && left.length > 0; index++) {
    // The first three are of the first group, and so on, as the table shows them.
    const wanted = groups[Math.floor((index * groups.length) / rules.tasks)];
    const own = left.filter(({ group }) => group === wanted);
    const kind = pick(stream(seed, `kind ${index}`), own.length > 0 ? own : left);
    chosen.push(kind);
    left.splice(left.indexOf(kind), 1);
  }
  return chosen.map((kind, index) => dealt(kind, who, rules, stream(seed, `about ${index}`)));
}

/** Another job in place of one, of the same group where there is one. Undefined if none is left. */
export function swapTask(
  rules: WeekRules,
  who: WeekPlayer,
  tasks: readonly WeekTask[],
  slot: number,
  seed: number,
): WeekTask | undefined {
  const held = new Set(tasks.map(({ kindId }) => kindId));
  const group = rules.kinds.find(({ id }) => id === tasks[slot]?.kindId)?.group;
  const free = rules.kinds.filter((kind) => !held.has(kind.id) && suits(kind, who, rules));
  const same = free.filter((kind) => kind.group === group);
  const from = same.length > 0 ? same : free;
  if (from.length === 0) return undefined;
  const random = stream(seed, 'swap');
  return dealt(pick(random, from), who, rules, random);
}

// ---------------------------------------------------------------- what moves a job on

/** Something the room saw a player do. */
export type WeekEvent =
  | {
      on: 'landed';
      fish: CaughtFish;
      water: LandedIn;
      shoal: boolean;
      baited: boolean;
      lava?: boolean;
    }
  /** Coins for fish the seller landed on the line themselves. */
  | { on: 'sold'; coins: number }
  | { on: 'trapped' | 'dived' | 'part'; count: number }
  | {
      on:
        | 'brought'
        | 'crate'
        | 'chest'
        | 'hauled'
        | 'made'
        | 'drawn'
        | 'lulled'
        | 'great'
        | 'helped';
    }
  /** Somebody else's hall, by who owns it: each counts once. */
  | { on: 'visited'; hall: string };

/** How far a job has come. `seen`: for jobs about different ones, those already counted. */
export interface WeekProgress {
  count: number;
  seen: readonly string[];
}

const rank = (rarity: string): number => (RARITY_IDS as readonly string[]).indexOf(rarity);

type Landed = Extract<WeekEvent, { on: 'landed' }>;
type OfLanded = Extract<WeekKind['count'], { on: 'landed' }>;

/** Whether a landed fish is one a job asks for. */
function fits(
  count: OfLanded,
  about: string | null,
  { fish, water, shoal, baited, lava }: Landed,
  rarityOf: (fishId: string) => string | undefined,
): boolean {
  if (count.water && about !== `${water.area}/${water.habitat}`) return false;
  if (count.fish && about !== fish.fishId) return false;
  if (count.rarity && rank(rarityOf(fish.fishId) ?? '') < rank(count.rarity)) return false;
  if (count.time && !count.time.includes(water.time)) return false;
  if (count.weather && !count.weather.includes(water.weather)) return false;
  if (count.clean && !fish.clean) return false;
  if (count.coat && !fish.coat) return false;
  if (count.sized && fish.size !== 'giant' && fish.size !== 'tiny') return false;
  if (count.lava && !lava) return false;
  // One great fish would weigh as much as a week's: those have jobs of their own.
  if (count.sum === 'kilos' && (water.area === GREAT_PAGE || isGreat(fish.fishId))) return false;
  if (count.bare && baited) return false;
  return !(count.shoal && !shoal) && !(count.baited && !baited);
}

/**
 * How far a job has come after something the player did, or nothing if it does not count.
 * It never passes the goal. `rarityOf` gives a species' rarity.
 */
export function weekAfter(
  kind: WeekKind,
  task: Pick<WeekTask, 'about' | 'goal'>,
  progress: WeekProgress,
  event: WeekEvent,
  rarityOf: (fishId: string) => string | undefined,
): WeekProgress | undefined {
  const { count } = kind;
  if (count.on !== event.on || progress.count >= task.goal) return undefined;
  const upTo = (value: number, seen = progress.seen): WeekProgress | undefined => {
    const now = Math.min(task.goal, value);
    return now === progress.count ? undefined : { count: now, seen };
  };
  const once = (what: string): WeekProgress | undefined =>
    progress.seen.includes(what) ? undefined : upTo(progress.count + 1, [...progress.seen, what]);
  switch (event.on) {
    case 'landed': {
      if (count.on !== 'landed') return undefined;
      if (!fits(count, task.about, event, rarityOf)) {
        return count.inARow && !event.fish.clean ? upTo(0) : undefined;
      }
      const { fish, water } = event;
      if (count.sum === 'species') return once(fish.fishId);
      if (count.sum === 'waters') return once(`${water.area}/${water.habitat}`);
      if (count.sum === 'rods') return water.rod === undefined ? undefined : once(water.rod);
      if (count.sum === 'xp') return upTo(progress.count + fish.xp);
      if (count.sum === 'kilos') return kilos(progress, fish.grams, upTo);
      return upTo(progress.count + 1);
    }
    case 'visited':
      return once(event.hall);
    case 'sold':
      return upTo(progress.count + event.coins);
    case 'trapped':
    case 'dived':
    case 'part':
      return upTo(progress.count + event.count);
    default:
      return upTo(progress.count + 1);
  }
}

/** Whole kilograms are counted, and the grams left over are kept in `seen`, so that small fish count too. */
function kilos(
  { count, seen }: WeekProgress,
  grams: number,
  upTo: (value: number, seen: readonly string[]) => WeekProgress | undefined,
): WeekProgress | undefined {
  const all = Number(seen[0] ?? 0) + Math.round(grams);
  const left = [String(all % 1000)];
  return upTo(count + Math.floor(all / 1000), left) ?? { count, seen: left };
}

// ---------------------------------------------------------------- prizes

/** The parts of a prize: common ones, from the areas the player fishes in. */
export function prizeParts(
  parts: readonly Part[],
  { rare }: StockRules,
  { areas }: Pick<WeekPlayer, 'areas'>,
  count: number,
  seed: number,
): Record<string, number> {
  const common = parts.filter(
    ({ area, from, junk }) => from.by === 'area' && from.every <= rare && areas.has(area) && !junk,
  );
  const out: Record<string, number> = {};
  const random = stream(seed, 'prize parts');
  for (let i = 0; i < count && common.length > 0; i++) {
    const { id } = pick(random, common);
    out[id] = (out[id] ?? 0) + 1;
  }
  return out;
}

/**
 * The part a full table gives several of: the one the player has fewest of, among those
 * they have found before that are neither rare nor a boss's.
 */
export function scarcest(
  parts: readonly Part[],
  { rare }: StockRules,
  held: ReadonlyMap<string, number>,
): string | undefined {
  const plain = parts.filter(
    ({ id, from }) => held.has(id) && 'every' in from && from.every <= rare,
  );
  return plain.sort((a, b) => (held.get(a.id) ?? 0) - (held.get(b.id) ?? 0))[0]?.id;
}

// ---------------------------------------------------------------- messages

/** From the browser. */
export type WeekRequest =
  /** The table as it stands, dealt if this week's is not yet. */
  | { type: 'look' }
  /** Another job in place of one not yet done. `kindId` is the one the page shows there. */
  | { type: 'swap'; slot: number; kindId: string };

/** Why a request was turned down. `none`: nothing is left to change it for. `changed`: that job is not there now. */
export type WeekProblem = 'level' | 'done' | 'swaps' | 'none' | 'changed' | 'unknown';

export interface WeekView {
  secondsLeft: number;
  swapsLeft: number;
  tasks: (WeekTask & { count: number })[];
  /** Full tables in all. */
  cards: number;
}

/** What a third, sixth or ninth job done brings. */
export interface WeekPrize {
  bait?: Record<string, number>;
  /** Parts and relics, by id. */
  stock?: Record<string, number>;
  card?: true;
}

/** From the room. */
export type WeekMessage =
  | { type: 'week'; view: WeekView }
  /** One done and paid, by its words, and the prize if it was the third, sixth or ninth. */
  | { type: 'done'; task: WeekTask; coins: number; xp: number; done: number; prize?: WeekPrize }
  | { type: 'refused'; problem: WeekProblem };

const CONTENT_ID = /^[a-z0-9-]{1,40}$/;

/** A request from a browser, or nothing if it is not one. */
export function readWeekRequest(value: unknown): WeekRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, slot, kindId } = value as Record<string, unknown>;
  if (type === 'look') return { type };
  if (type !== 'swap' || typeof kindId !== 'string' || !CONTENT_ID.test(kindId)) return undefined;
  const at = Number.isInteger(slot) ? (slot as number) : -1;
  return at >= 0 && at <= 8 ? { type, slot: at, kindId } : undefined;
}
