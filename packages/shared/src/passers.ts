import {
  type AreaId,
  type FishSpecies,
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
export function outlineOf({ look, weight }: FishSpecies): Exclude<OutlineId, 'great'> {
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

function sortOut({ fish, secrets, passerOdds }: Content, area: AreaId, habitat: string): Kinds {
  if (passerOdds.without[habitat] !== undefined) return {};
  const local = fish.filter(({ area: its, id }) => {
    const secret = secrets[id];
    return its === area && secret?.habitats.includes(habitat) && !secret.only && !secret.under;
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
  const ids = OUTLINE_IDS.filter((id) => kinds[id]);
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
    members: Array.from({ length: passer.count }, (_, i) => ({
      // The first is the middle of it. The others lie before, behind and beside.
      lag: i === 0 ? 0 : random() * 2 - 1,
      side: i === 0 ? 0 : random() * 2 - 1,
      sway: angle(),
      rate: 0.25 + random() * 0.4,
      size: 0.82 + random() * 0.36,
    })),
  };
  ways.set(passer, way);
  return way;
}

/** The point a school goes by, so many seconds after it came: round its beat, now wide and now narrow, now slow and now quick. */
function pointAt(outline: Outline, passer: Passer, way: Way, seconds: number): [number, number] {
  const { x, z, roam } = passer;
  const rate = Math.min(ROUND, outline.speed / (roam * 0.75));
  const turn = way.from + way.turns * (rate * seconds + 0.8 * Math.sin(0.23 * seconds + way.slow));
  const out = roam * (0.74 + 0.26 * Math.sin(0.17 * seconds + way.wide));
  return [x + Math.sin(turn) * out, z + Math.cos(turn) * out];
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
  const rate = Math.min(ROUND, outline.speed / (passer.roam * 0.75));
  const pace = Math.max(0.1, rate * passer.roam * 0.75);
  // No wider than the beat it goes on, so that a school in a small pool stays in it.
  const half = Math.min(outline.spread, passer.roam * 1.1) / 2;
  const at = (when: number): [number, number] => {
    const loose = 0.8 + 0.3 * Math.sin(0.19 * when + way.slow);
    const [px, pz] = pointAt(outline, passer, way, when - (member.lag * half * loose) / pace);
    const side = member.side * half * loose + Math.sin(when * member.rate + member.sway) * 0.12;
    const dx = px - passer.x;
    const dz = pz - passer.z;
    const out = Math.hypot(dx, dz) || 1;
    // In and out from the middle of the beat is beside the way it goes.
    const kept = Math.min(passer.roam, Math.max(0.15, out + (index === 0 ? 0 : side)));
    return [passer.x + (dx / out) * kept, passer.z + (dz / out) * kept];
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
