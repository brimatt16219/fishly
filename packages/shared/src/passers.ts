import {
  type AreaId,
  BIRD,
  type FishSpecies,
  isWonder,
  OUTLINE_IDS,
  type Outline,
  type OutlineId,
  type PasserRules,
} from '@fishly/content';
import type { Content, Kinds } from '@fishly/content/secret';
import { type CatchConditions, catchTable } from './catch.ts';
import { stream } from './random.ts';

/**
 * Fish one can see: outlines that swim about in every water for a few minutes, alone
 * or in a school. The room says when one comes and goes; where it is in between follows
 * from its seed and how long it has been there, so nothing is sent while it swims, and
 * the page, the room and whatever hunts them (`fishNear`) agree on every fish of a school.
 *
 * An outline is a shape and nothing more. No fish is chosen for it, so there is none to
 * be told: a cast beside one is rolled as any cast, with the fish of that shape likelier
 * beside the others of their rarity.
 */

// ------------------------------------------------------------ which fish an outline may be

/** Seen from above, a body this thin beside its length is a ribbon, and one this wide is round. */
const THIN = 0.115;
const WIDE = 0.5;
/** A flatfish lies on its side: this tall and no thicker than this. */
const FLAT = { depth: 0.5, girth: 0.2 };
/** At its heaviest a small one weighs no more than this, in kilograms, and a tiny one is small whatever its shape. */
const SMALL = 1;
const TINY = 0.25;
/** The most that one of the two lightest of a water may weigh to be small beside the rest. */
const SMALL_THERE = 5;

/** What a fish looks like from above, by its look and its weight alone. */
export function outlineOf({ area, look, weight }: FishSpecies): Exclude<OutlineId, 'great'> {
  if (area === BIRD.only.area) return 'skim';
  if (weight.max <= TINY) return 'fry';
  const across = look.depth * look.girth;
  const lies = look.depth >= FLAT.depth && look.girth <= FLAT.girth && look.eyesAt?.oneSide;
  if (across >= WIDE || look.sideFins?.shape === 'wings' || lies) return 'round';
  if (across <= THIN) return 'ribbon';
  return weight.max <= SMALL ? 'fry' : 'fish';
}

const known = new WeakMap<Content, Map<string, Kinds>>();

/**
 * Which species each outline of a water may be: always two or more, so that seeing one
 * never says which fish it is. A shape that only one fish of the water has is drawn as a
 * small or a fair-sized fish. The great ones are the heaviest of its rarer fish, whatever
 * shape else they have. Server only.
 */
export function kindsOf(content: Content, area: AreaId, habitat: string): Kinds {
  const waters = known.get(content) ?? new Map<string, Kinds>();
  known.set(content, waters);
  const key = `${area}/${habitat}`;
  const kinds = waters.get(key) ?? sortOut(content, area, habitat);
  waters.set(key, kinds);
  return kinds;
}

function sortOut(content: Content, area: AreaId, habitat: string): Kinds {
  const { bird, secrets } = content;
  const inWater = (water: string | undefined): string[] =>
    content.fish
      .filter(
        ({ area: its, id }) =>
          its === bird.only.area && secrets[id]?.habitats.includes(water ?? ''),
      )
      .map(({ id }) => id);
  // On their own page all are skimmers, and in an area's waters they come besides its own fish.
  if (area === bird.only.area) return { skim: inWater(habitat) };
  const own = sortOwn(content, area, habitat);
  const skim = inWater(bird.only.waters[area]);
  return Object.keys(own).length > 0 && skim.length > 1 ? { ...own, skim } : own;
}

/** The same for the water's own fish. */
function sortOwn({ fish, secrets, passerOdds }: Content, area: AreaId, habitat: string): Kinds {
  if (passerOdds.without[habitat] !== undefined) return {};
  const local = fish.filter(({ area: its, id, rarity }) => {
    // No outline is ever a wonder's: it would say that one is there.
    if (isWonder(rarity)) return false;
    const secret = secrets[id];
    const isAlways = !secret?.only && !secret?.under && !secret?.poured;
    return its === area && secret?.habitats.includes(habitat) && isAlways;
  });
  const groups = new Map<OutlineId, FishSpecies[]>(OUTLINE_IDS.map((id) => [id, []]));
  const put = (id: OutlineId, species: FishSpecies): void => void groups.get(id)?.push(species);
  for (const species of local) put(outlineOf(species), species);
  const move = (from: OutlineId, to: (species: FishSpecies) => OutlineId): void => {
    const moved = groups.get(from) ?? [];
    groups.set(from, []);
    for (const species of moved) put(to(species), species);
  };
  for (const id of ['ribbon', 'round'] as const) {
    if (groups.get(id)?.length !== 1) continue;
    move(id, ({ weight }) => (weight.max <= SMALL ? 'fry' : 'fish'));
  }
  if (groups.get('fry')?.length === 1) move('fry', () => 'fish');
  if (groups.get('fish')?.length === 1) {
    // One fair-sized fish swims with whatever else there is.
    move('fish', () => OUTLINE_IDS.find((id) => (groups.get(id)?.length ?? 0) > 1) ?? 'fish');
  }
  // Where all are of a size, the two lightest are the small ones there.
  const fair = groups.get('fish') ?? [];
  if (fair.length >= 4 && groups.get('fry')?.length === 0) {
    const [first, second] = [...fair].sort((a, b) => a.weight.max - b.weight.max);
    if (first && second && second.weight.max <= SMALL_THERE) {
      groups.set('fry', [first, second]);
      groups.set(
        'fish',
        fair.filter((one) => one !== first && one !== second),
      );
    }
  }
  const { kg, most } = passerOdds.greatFrom;
  const great = local
    .filter(
      ({ rarity, weight }) => rarity !== 'common' && rarity !== 'uncommon' && weight.max >= kg,
    )
    .sort((a, b) => b.weight.max - a.weight.max)
    .slice(0, most);
  groups.set('great', great);
  return Object.fromEntries(
    [...groups]
      .filter(([, all]) => all.length > 1)
      .map(([id, all]) => [id, all.map((one) => one.id)]),
  );
}

/** How often each outline comes in a water, under this sky, beside the others. Those with fish out of season come less. Server only. */
export function outlineShares(
  content: Content,
  now: Omit<CatchConditions, 'rod' | 'seen'>,
): { id: OutlineId; share: number }[] {
  const kinds = kindsOf(content, now.area, now.habitat);
  // Skimmers come at times of their own (`Birds.ts` in the room).
  const ids = OUTLINE_IDS.filter((id) => id !== 'skim' && kinds[id]);
  if (ids.length === 0) return [];
  // What bites for a rod that can hook everything, and has no luck.
  const table = catchTable(content, { ...now, rod: PLAIN_ROD });
  const often = new Map(table.map(({ fish, chance }) => [fish.id, chance]));
  const plain = ids.map((id) => {
    const chance = (kinds[id] ?? []).reduce((sum, fishId) => sum + (often.get(fishId) ?? 0), 0);
    // The root of it, so that the rarer shapes are seen as well.
    return { id, share: id === 'great' ? 0 : Math.sqrt(chance) };
  });
  const all = plain.reduce((sum, { share }) => sum + share, 0);
  const great = kinds.great ? (all > 0 ? content.passerOdds.great : 1) : 0;
  return plain.map(({ id, share }) => ({
    id,
    share: id === 'great' ? great : all > 0 ? (share / all) * (1 - great) : 0,
  }));
}

const PLAIN_ROD = { lure: 0, luck: 0, control: 0, calm: 0, strength: 1e9 };

// ------------------------------------------------------------ how they swim

/** One that swims about, or a school of them. */
export interface Passer {
  /** New for each, so that a page tells one from the next. */
  id: number;
  kind: OutlineId;
  /** How many came. */
  count: number;
  /** The middle of its beat, and how far from there it goes, in metres. */
  x: number;
  z: number;
  roam: number;
  /** Its way and how a school of it lies follow from this. Nothing else does. */
  seed: number;
}

/** Where one fish is, and which way it points: 0 is to +z, and a quarter turn to +x. */
export interface SwimsAt {
  x: number;
  z: number;
  heading: number;
}

/** It goes round no faster than this, in radians a second: in a small pool it is slow, not dizzy. */
const ROUND = 0.42;
/** Over this many seconds the way it points is told. */
const AHEAD = 0.12;

interface Way {
  turns: 1 | -1;
  from: number;
  slow: number;
  wide: number;
  members: readonly { lag: number; side: number; sway: number; rate: number; size: number }[];
}

const ways = new WeakMap<Passer, Way>();

/** What the seed says of a school, worked out once. */
function wayOf(passer: Passer): Way {
  const made = ways.get(passer);
  if (made) return made;
  const random = stream(passer.seed, 'passer');
  const angle = (): number => random() * Math.PI * 2;
  const way: Way = {
    turns: random() < 0.5 ? 1 : -1,
    from: angle(),
    slow: angle(),
    wide: angle(),
    members: Array.from({ length: passer.count }, (_, i) => {
      // Laid out as the seeds of a sunflower, a little astray: a school keeps its distance within itself.
      const out = Math.sqrt(i / Math.max(1, passer.count - 1));
      const turn = i * 2.4 + (random() - 0.5) * 0.5;
      return {
        lag: Math.sin(turn) * out,
        side: Math.cos(turn) * out,
        sway: angle(),
        rate: 0.25 + random() * 0.4,
        size: 0.82 + random() * 0.36,
      };
    }),
  };
  ways.set(passer, way);
  return way;
}

/** A school is this many times as long, the way it goes, as it is wide, and never shorter than this each way, in metres. */
const LONG = 1.8;
const LEAST_LONG = 1.2;

/** Half as wide as a school lies: no wider than there is room for on its beat. */
const halfOf = (outline: Outline, { count, roam }: Passer): number =>
  count > 1 ? Math.min(outline.spread, roam * 1.1) / 2 : 0;

/** How far from the middle of the beat a school goes by, on the whole, so that all of it keeps to the beat. */
const wayOut = (outline: Outline, passer: Passer): number =>
  (passer.roam - halfOf(outline, passer) * 1.1) / 1.02;

/** The point a school goes by, so many seconds after it came: round its beat, now wide and now narrow, now slow and now quick. */
function pointAt(
  outline: Outline,
  passer: Passer,
  way: Way,
  seconds: number,
): { turn: number; out: number } {
  const most = wayOut(outline, passer);
  const rate = Math.min(outline.round ?? ROUND, outline.speed / (most * 0.75));
  return {
    turn: way.from + way.turns * (rate * seconds + 0.8 * Math.sin(0.23 * seconds + way.slow)),
    out: most * (0.74 + 0.26 * Math.sin(0.17 * seconds + way.wide)),
  };
}

/** Where the middle of it is, so many seconds after it came. */
export function passerAt(rules: PasserRules, passer: Passer, seconds: number): SwimsAt {
  return memberAt(rules, passer, 0, seconds);
}

/** Where one fish of a school is. A school draws together and spreads out again as it goes. */
export function memberAt(
  rules: PasserRules,
  passer: Passer,
  index: number,
  seconds: number,
): SwimsAt {
  const outline = outlineRule(rules, passer.kind);
  const way = wayOf(passer);
  const member = way.members[index] ?? way.members[0];
  if (!member) return { x: passer.x, z: passer.z, heading: way.from };
  const most = wayOut(outline, passer);
  const pace = Math.max(
    0.1,
    Math.min(outline.round ?? ROUND, outline.speed / (most * 0.75)) * most * 0.75,
  );
  const half = halfOf(outline, passer);
  const long = Math.max(LEAST_LONG, half * LONG);
  const at = (when: number): [number, number] => {
    const loose = 0.85 + 0.25 * Math.sin(0.19 * when + way.slow);
    const { turn, out } = pointAt(outline, passer, way, when - (member.lag * long * loose) / pace);
    // In and out from the middle of the beat is beside the way it goes.
    const side = member.side * half * loose + Math.sin(when * member.rate + member.sway) * 0.1;
    const kept = Math.min(passer.roam, Math.max(0.15, out + side));
    return [passer.x + Math.sin(turn) * kept, passer.z + Math.cos(turn) * kept];
  };
  const [x, z] = at(seconds);
  const [toX, toZ] = at(seconds + AHEAD);
  return { x, z, heading: Math.atan2(toX - x, toZ - z) };
}

/** How long one fish of a school is, beside the others. */
export const lengthOf = (passer: Passer, index: number): number =>
  wayOf(passer).members[index]?.size ?? 1;

export function outlineRule(rules: PasserRules, id: OutlineId): Outline {
  const outline = rules.outlines.find((one) => one.id === id);
  if (!outline) throw new Error(`There is no outline ${id}`);
  return outline;
}

/** Whether a bobber that comes down at a spot does so beside one whose middle is there. */
export function isBeside(
  rules: PasserRules,
  kind: OutlineId,
  at: { x: number; z: number },
  x: number,
  z: number,
): boolean {
  return Math.hypot(x - at.x, z - at.z) <= outlineRule(rules, kind).near;
}

// ------------------------------------------------------------ what the room says of them

/** One that a page is told of: what it draws, and nothing it does not. */
export interface PasserSeen extends Passer {
  /** Seconds since it came. */
  age: number;
  /** Fish of the school that are there no more. */
  taken: number[];
  /** Those that have turned to a bobber, and where that lies. */
  turned: { fish: number; x: number; z: number }[];
}

/** Room to browser, of those near the player. */
export interface PassersMessage {
  type: 'passers';
  came?: PasserSeen[];
  /** They have gone under: in fright, as from a boat, or as they came. */
  gone?: { id: number; fright?: true }[];
  /** One fish turned to a bobber, went back to the rest, or was taken. */
  fish?: { id: number; fish: number; to?: { x: number; z: number }; taken?: true }[];
}
