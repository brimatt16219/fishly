import {
  type AreaId,
  type GearGives,
  MARK_PICTURES,
  type MarkPicture,
  RARITY_IDS,
  type RarityId,
  type Rod,
  type RodHead,
  type RodJob,
  type RodJobs,
  type TimeOfDay,
  type Weather,
} from '@fishly/content';
import type { FishSize } from './weight.ts';

/**
 * A player's own order (tasks 5.31 and 5.32): drawers that hold a set of tackle, marks on the
 * sea chart, the small jobs of every rod with the gilding they end in, and the rod that does
 * what another does. The room keeps all of it as two records beside the quests, so nothing
 * here needs a table, and tells it to nobody but its player.
 */

/** The record of the drawers, the marks and the lent gift, one line for each. */
export const TACKLE_RECORD = 'tackle';
/** And of the jobs, one line for each rod that has begun them. */
export const JOBS_RECORD = 'rod-jobs';

/** What one drawer holds, by id. What its player has no more of is left out as it is taken. */
export interface Drawer {
  rod: string;
  bait?: string;
  bobber: string;
  charms: readonly string[];
}

/** Whole metres. */
export interface ChartMark {
  picture: MarkPicture;
  x: number;
  z: number;
}

export interface Tackle {
  /** By place, with a gap for one that is empty. */
  drawers: (Drawer | null)[];
  marks: (ChartMark | null)[];
  /** The rod whose gift another borrows. */
  lent?: string;
  /** The flower on the rod that takes one. */
  head?: string;
  /** The rod whose reel bar its player has on the reel, whichever they hold. */
  bar?: string;
}

/** How far a rod's three jobs have come, and whether it is worn gilded. */
export interface JobsDone {
  counts: readonly [number, number, number];
  gilded?: true;
}

export const noTackle = (): Tackle => ({ drawers: [], marks: [] });

/** How many of a kind are open at a level. */
export const openAt = (levels: readonly number[], level: number): number =>
  levels.filter((one) => one <= level).length;

// ------------------------------------------------------------------ the records

/** Metres from the middle of the sea to its edge, and more. */
const FARTHEST = 5_000;
const isSpot = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && Math.abs(value) <= FARTHEST;
const isPicture = (value: unknown): value is MarkPicture =>
  (MARK_PICTURES as readonly unknown[]).includes(value);

export function writeTackle({ drawers, marks, lent, head, bar }: Tackle): string[] {
  return [
    ...drawers.flatMap((one, i) =>
      one ? [['drawer', i, one.rod, one.bait ?? '', one.bobber, one.charms.join()].join(':')] : [],
    ),
    ...marks.flatMap((one, i) => (one ? [['mark', i, one.picture, one.x, one.z].join(':')] : [])),
    ...(lent ? [`lent:${lent}`] : []),
    ...(head ? [`head:${head}`] : []),
    ...(bar ? [`bar:${bar}`] : []),
  ];
}

/** Whatever a line says that it cannot is as if it were not there. */
export function readTackle(found: readonly string[]): Tackle {
  const tackle = noTackle();
  const put = <T>(list: (T | null)[], at: number, one: T): void => {
    if (!Number.isInteger(at) || at < 0 || at > 20) return;
    while (list.length < at) list.push(null);
    list[at] = one;
  };
  for (const line of found) {
    const [kind, first = '', ...rest] = line.split(':');
    if ((kind === 'lent' || kind === 'head' || kind === 'bar') && first) tackle[kind] = first;
    if (kind === 'drawer') {
      const [rod, bait, bobber, charms = ''] = rest;
      if (!rod || !bobber) continue;
      const held = charms.split(',').filter((id) => id !== '');
      put(tackle.drawers, Number(first), { rod, bobber, charms: held, ...(bait && { bait }) });
    }
    if (kind === 'mark') {
      const [picture, x, z] = [rest[0], Number(rest[1]), Number(rest[2])];
      if (isPicture(picture) && isSpot(x) && isSpot(z)) {
        put(tackle.marks, Number(first), { picture, x, z });
      }
    }
  }
  return tackle;
}

export function writeJobs(jobs: ReadonlyMap<string, JobsDone>): string[] {
  return [...jobs].map(([rod, { counts, gilded }]) =>
    [rod, ...counts, ...(gilded ? ['gilded'] : [])].join(':'),
  );
}

export function readJobs(found: readonly string[]): Map<string, JobsDone> {
  const count = (text: string | undefined): number => {
    const value = Number(text);
    return Number.isInteger(value) && value > 0 ? value : 0;
  };
  return new Map(
    found.map((line) => {
      const [rod = '', a, b, c, gilded] = line.split(':');
      const counts = [count(a), count(b), count(c)] as const;
      return [rod, { counts, ...(gilded === 'gilded' && { gilded: true as const }) }];
    }),
  );
}

// ------------------------------------------------------------------ the jobs of a rod

/** A fish as it was landed on a rod, as far as a job cares. */
export interface LandedOn {
  area: AreaId;
  time: TimeOfDay;
  weather: Weather;
  rarity: RarityId;
  grams: number;
  size: FishSize;
  coat: boolean;
  clean: boolean;
  baited: boolean;
  shoal: boolean;
  lava: boolean;
}

/** Whether a landed fish is one that a job asks for. */
export function suitsJob(job: RodJob, fish: LandedOn): boolean {
  if (job.time && !job.time.includes(fish.time)) return false;
  if (job.weather && !job.weather.includes(fish.weather)) return false;
  if (job.area && job.area !== fish.area) return false;
  if (job.rarity && RARITY_IDS.indexOf(fish.rarity) < RARITY_IDS.indexOf(job.rarity)) return false;
  if (job.size && job.size !== fish.size) return false;
  return (['clean', 'coat', 'baited', 'shoal', 'lava'] as const).every(
    (what) => !job[what] || fish[what],
  );
}

const NONE: JobsDone = { counts: [0, 0, 0] };

/** After a fish is landed, or after one got away, with `undefined`. The same object if nothing changed. */
export function jobsAfter(
  jobs: RodJobs,
  before: JobsDone = NONE,
  fish: LandedOn | undefined,
): JobsDone {
  const after = jobs.map((job, i) => {
    const count = before.counts[i] ?? 0;
    // What is done stays done.
    if (count >= job.goal) return count;
    if (!fish || !suitsJob(job, fish)) return job.inARow ? 0 : count;
    const more = job.kilos ? Math.floor(fish.grams / 1000) : 1;
    return Math.min(job.goal, count + more);
  });
  if (after.every((count, i) => count === (before.counts[i] ?? 0))) return before;
  const [a = 0, b = 0, c = 0] = after;
  return { ...before, counts: [a, b, c] };
}

export const allDone = (jobs: RodJobs, { counts }: JobsDone = NONE): boolean =>
  jobs.every((job, i) => (counts[i] ?? 0) >= job.goal);

// ------------------------------------------------------------------ the rod that borrows

/** Whether a rod has a gift that another can do in its place. */
export const isLendable = ({ gives, coat }: Pick<Rod, 'gives' | 'coat'>): boolean =>
  Boolean(coat || gives) && !gives?.borrows && !gives?.rings && !gives?.heads;

/** A rod with the gift of the one it is shown. Its strength and its stats stay its own. */
export function borrowing(rod: Rod, from: Rod | undefined): Rod {
  if (!rod.gives?.borrows || !from || !isLendable(from)) return rod;
  const { gives: _, coat: __, ...own } = rod;
  return {
    ...own,
    ...(from.gives && { gives: from.gives }),
    ...(from.coat && { coat: from.coat }),
  };
}

// ------------------------------------------------------------------ the rod that takes a flower

/** The flowers that sit on a rod for whoever has landed the fish that comes to each. */
export const headsFor = (
  { gives }: Pick<Rod, 'gives'>,
  caught: (fishId: string) => boolean,
): readonly RodHead[] => gives?.heads?.filter(({ fish }) => caught(fish)) ?? [];

/** A rod with this flower on it. With none it gives nothing, and any other rod stays as it is. */
export function headed(rod: Rod, flower: string | undefined): Rod {
  const head = rod.gives?.heads?.find((one) => one.flower === flower);
  return head ? { ...rod, gives: head.gives } : rod;
}

// ------------------------------------------------------------------ the rod with rings

/** How many of its areas have left a ring on it, by who has caught what. */
export function ringsOn(
  { areas, share }: Pick<NonNullable<GearGives['rings']>, 'areas' | 'share'>,
  fish: readonly { id: string; area: AreaId }[],
  caught: (fishId: string) => boolean,
): number {
  return areas.filter((area) => {
    const page = fish.filter((one) => one.area === area);
    return page.length > 0 && page.filter(({ id }) => caught(id)).length >= page.length * share;
  }).length;
}

// ------------------------------------------------------------------ on the wire

/** From a page. `keep` puts all that is in use now into a drawer, and `take` puts all of a drawer to use. */
export type TackleRequest =
  | { type: 'keep' | 'take' | 'empty'; drawer: number }
  | { type: 'mark'; mark: number; picture: MarkPicture; x: number; z: number }
  | { type: 'unmark'; mark: number }
  | { type: 'gild'; rod: string; on: boolean }
  /** With no rod it is plain again. */
  | { type: 'lend'; rod: string | null }
  /** Without a flower it is all buds again. */
  | { type: 'head'; flower: string | null }
  /** Without a rod each has its own. */
  | { type: 'bar'; rod: string | null };

/** Why not. `level`: it is not open yet. `gone`: the rod in the drawer is theirs no more. `jobs`: not all three are done. `flower`: its caller has not been landed. */
export type TackleProblem = 'level' | 'busy' | 'trading' | 'gone' | 'jobs' | 'rod' | 'flower';

export interface TackleView extends Tackle {
  jobs: Readonly<Record<string, JobsDone>>;
}

export type TackleMessage =
  | { type: 'all'; tackle: TackleView }
  /** One rod's jobs have come further. `finished` are those that this fish ended, by place. */
  | { type: 'jobs'; rod: string; done: JobsDone; finished: number[]; gilds?: true }
  | { type: 'taken'; drawer: number; missing: number }
  | { type: 'refused'; problem: TackleProblem };

export function readTackleRequest(value: unknown): TackleRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, drawer, mark, picture, x, z, rod, on, flower } = value as Record<string, unknown>;
  const isPlace = (at: unknown): at is number =>
    typeof at === 'number' && Number.isInteger(at) && at >= 0 && at < 20;
  const isId = (id: unknown): id is string =>
    typeof id === 'string' && id.length > 0 && id.length <= 64;
  switch (type) {
    case 'keep':
    case 'take':
    case 'empty':
      return isPlace(drawer) ? { type, drawer } : undefined;
    case 'mark':
      return isPlace(mark) && isPicture(picture) && isSpot(x) && isSpot(z)
        ? { type, mark, picture, x, z }
        : undefined;
    case 'unmark':
      return isPlace(mark) ? { type, mark } : undefined;
    case 'gild':
      return isId(rod) && typeof on === 'boolean' ? { type, rod, on } : undefined;
    case 'head':
      return flower === null || isId(flower) ? { type, flower } : undefined;
    case 'bar':
    case 'lend':
      return rod === null || isId(rod) ? { type, rod } : undefined;
    default:
      return undefined;
  }
}
