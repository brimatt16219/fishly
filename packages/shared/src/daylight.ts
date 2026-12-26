import type { Beast, BeastKind, BeastReach, Boat, Corner, DaylightRules } from '@fishly/content';
import type { QuestRecord } from './quests.ts';

/**
 * Old Daylight by the clock (`packages/content/src/daylight.ts`): where its twelve
 * beasts are at an hour, how far its light reaches, and the breathing in the
 * evening. All of it follows from the hour alone, so the room and every page have
 * it without a word. What the room does say is which beast somebody has made stop
 * (`BeastRun`), and whether the ring was full this evening.
 */

/** Kept as one more quest without an end: how many evenings a player has stood in the ring. */
export const EVENINGS_RECORD = 'daylight-evenings';

export const eveningsOf = (quests: readonly QuestRecord[] | undefined): number =>
  Math.max(0, quests?.find(({ quest }) => quest === EVENINGS_RECORD)?.count ?? 0);

const DAY = 24;
const RING = 'ring';
/** Hours after midnight, whatever is added or taken away. */
const wrap = (hour: number): number => ((hour % DAY) + DAY) % DAY;
const smooth = (t: number): number => {
  const at = Math.min(1, Math.max(0, t));
  return at * at * (3 - 2 * at);
};
const mix = (a: number, b: number, share: number): number => a + (b - a) * share;
/** Whether an hour is from one to another, which may lie after midnight. */
const isWithin = (hour: number, from: number, until: number): boolean =>
  wrap(hour - from) < wrap(until - from);

// ---------------------------------------------------------------- the light

/** How far the light reaches from its middle, with x squeezed as its line is (`outOfLight`). */
export function lightReach({ light, hours }: DaylightRules, hour: number, full: boolean): number {
  const { usual, dusk } = light;
  if (hour >= hours.sinks && hour < hours.rises)
    return mix(usual, dusk, smooth((hour - hours.sinks) / (hours.down - hours.sinks)));
  if (hour >= hours.rises && hour < hours.up) {
    const to = full ? light.full : usual;
    return mix(dusk, to, smooth((hour - hours.rises) / (hours.up - hours.rises)));
  }
  if (!full || (hour >= hours.dawn && hour < hours.sinks)) return usual;
  // It draws back again in the last half hour.
  return hour < hours.dawn
    ? mix(light.full, usual, smooth((hour - hours.dawn + 0.5) / 0.5))
    : light.full;
}

/** How far a spot in the sea is from the middle of the light, on the scale of its reach. */
export const outOfLight = ({ light }: DaylightRules, x: number, z: number): number =>
  Math.hypot((x - light.x) * light.across, z - light.z);

/** How full their chests are, from 0 to 1, or nothing while they do not breathe on it. */
export function ringBreath({ hours, breath, hour }: DaylightRules, at: number): number | undefined {
  if (at < hours.breathes || at >= hours.rises) return undefined;
  return (1 - Math.cos((((at - hours.breathes) * hour) / breath) * Math.PI * 2)) / 2;
}

export const inHollow = ({ hollow }: DaylightRules, x: number, z: number): boolean =>
  Math.abs(x - hollow.x) <= hollow.halfX && Math.abs(z - hollow.z) <= hollow.halfZ;

/** Whether what a full ring brought is there: from when the light is up again until dawn. */
export const isGreenNight = ({ hours }: DaylightRules, hour: number, full: boolean): boolean =>
  full && (hour >= hours.rises || hour < hours.dawn);

/** How many ferns at the line stay green for somebody who has been there so many evenings. */
export const fernsFor = ({ evenings, ferns }: DaylightRules, count: number): number =>
  Math.min(ferns.length, Math.max(0, count - evenings.ferns + 1));

// ---------------------------------------------------------------- their rounds

interface Place {
  x: number;
  z: number;
  y: number;
  /** Radians: 0 is towards +z, as a boat's bow is. */
  facing: number;
}

/** A way from one stand to the next, with the time it takes to turn at both ends. */
interface Leg {
  points: readonly Corner[];
  /** How far along each point is, in metres. */
  marks: readonly number[];
  long: number;
  seconds: number;
  /** Metres a second. */
  speed: number;
}

/** Seconds a beast takes to turn round before it goes, and again where it comes to stand. */
const TURNS = 5;
/** So far before and behind it, in metres, its way is looked at for which way it faces. */
const STRIDE = 4;
/** A flyer climbs and comes down over so many metres. */
const CLIMBS = 16;

const legs = new WeakMap<DaylightRules, Map<string, Leg>>();

export const kindOf = (rules: DaylightRules, beast: Beast): BeastKind => rules.kinds[beast.kind];

/** The spot of the roads that a stand is at. */
const nodeOf = (rules: DaylightRules, beast: Beast, stand: string): string =>
  stand === RING ? `r${beast.ring}` : (rules.stands[stand]?.at ?? '');

/** Where a beast stands at one of its places. The oldest has its back to the lake, and looks out. */
export function standOf(rules: DaylightRules, beast: Beast, stand: string): Place {
  const [x, z] = rules.nodes[nodeOf(rules, beast, stand)] ?? [rules.light.x, rules.light.z];
  if (stand !== RING) {
    const { turn = 0, y = rules.ground } = rules.stands[stand] ?? {};
    return { x, z, y, facing: (turn * Math.PI) / 180 };
  }
  const inwards = Math.atan2(rules.light.x - x, rules.light.z - z);
  return { x, z, y: rules.ground, facing: beast.id === rules.oldest ? inwards + Math.PI : inwards };
}

/** The shortest way by the roads from one spot to another. */
export function wayBetween({ nodes, roads }: DaylightRules, from: string, to: string): Corner[] {
  const next = new Map<string, Map<string, number>>();
  const join = (a: string, b: string): void => {
    const [one, other] = [nodes[a], nodes[b]];
    if (!one || !other) return;
    const far = Math.hypot(one[0] - other[0], one[1] - other[1]);
    next.set(a, (next.get(a) ?? new Map()).set(b, far));
    next.set(b, (next.get(b) ?? new Map()).set(a, far));
  };
  for (const road of roads) road.slice(1).forEach((id, i) => void join(road[i] ?? id, id));
  const far = new Map([[from, 0]]);
  const back = new Map<string, string>();
  const open = new Set([from]);
  while (open.size > 0) {
    const at = [...open].sort((a, b) => (far.get(a) ?? 0) - (far.get(b) ?? 0))[0] ?? from;
    open.delete(at);
    if (at === to) break;
    for (const [id, more] of next.get(at) ?? []) {
      const total = (far.get(at) ?? 0) + more;
      if (total >= (far.get(id) ?? Number.POSITIVE_INFINITY)) continue;
      far.set(id, total);
      back.set(id, at);
      open.add(id);
    }
  }
  const way = [to];
  for (let at = back.get(to); at !== undefined; at = back.get(at)) way.unshift(at);
  if (way[0] !== from) way.unshift(from);
  return way.flatMap((id) => (nodes[id] ? [nodes[id]] : []));
}

function legOf(rules: DaylightRules, beast: Beast, from: string, to: string): Leg {
  const known = legs.get(rules) ?? new Map<string, Leg>();
  legs.set(rules, known);
  const key = `${beast.id} ${from} ${to}`;
  const had = known.get(key);
  if (had) return had;
  const kind = kindOf(rules, beast);
  const [a, b] = [standOf(rules, beast, from), standOf(rules, beast, to)];
  const points: Corner[] = kind.flies
    ? [
        [a.x, a.z],
        [b.x, b.z],
      ]
    : wayBetween(rules, nodeOf(rules, beast, from), nodeOf(rules, beast, to));
  const marks = [0];
  points.slice(1).forEach(([x, z], i) => {
    const [px, pz] = points[i] ?? [x, z];
    marks.push((marks[i] ?? 0) + Math.hypot(x - px, z - pz));
  });
  const long = marks.at(-1) ?? 0;
  const speed = rules.stands[to]?.pace ?? kind.speed;
  const leg = { points, marks, long, speed, seconds: long / speed + 2 * TURNS };
  known.set(key, leg);
  return leg;
}

/** The spot so many metres along a way. */
function along({ points, marks, long }: Leg, metres: number): Corner {
  const at = Math.min(long, Math.max(0, metres));
  const i = Math.max(
    1,
    marks.findIndex((mark, k) => k > 0 && mark >= at),
  );
  const [a, b] = [points[i - 1] ?? [0, 0], points[i] ?? points[0] ?? [0, 0]];
  const [from = 0, to = 0] = [marks[i - 1], marks[i]];
  const share = to > from ? (at - from) / (to - from) : 0;
  return [mix(a[0], b[0], share), mix(a[1], b[1], share)];
}

/** What a beast is at, at an hour of its own. */
export interface BeastRound {
  /** Where it stands, or is going to, and where from. */
  stand: string;
  from: string;
  /** Seconds since it left there, while it is on its way; it is there after `of` of them. */
  walked?: number;
  of: number;
  /** Seconds until it leaves that stand. */
  leaves: number;
}

export function beastRound(rules: DaylightRules, beast: Beast, hour: number): BeastRound {
  const { round } = beast;
  for (const [i, { stand, until }] of round.entries()) {
    const before = round[(i + round.length - 1) % round.length];
    if (!before || !isWithin(hour, before.until, until)) continue;
    const { seconds } = legOf(rules, beast, before.stand, stand);
    const since = wrap(hour - before.until) * rules.hour;
    return {
      stand,
      from: before.stand,
      ...(since < seconds && { walked: since }),
      of: seconds,
      leaves: wrap(until - hour) * rules.hour,
    };
  }
  return { stand: RING, from: RING, of: 0, leaves: 0 };
}

const walkers = new WeakMap<DaylightRules, Beast>();
/** The oldest as it goes on the night of the walk (`DaylightRules.walk`); every other beast as it is. */
export function onTheWalk(rules: DaylightRules, beast: Beast): Beast {
  if (beast.id !== rules.oldest) return beast;
  const known = walkers.get(rules) ?? { ...beast, round: rules.walk.round };
  walkers.set(rules, known);
  return known;
}

/** Where the oldest has trodden on its walk by an hour, a spot for each few metres of it, the last first. */
export function walkTrail(rules: DaylightRules, beast: Beast, hour: number): Corner[] {
  const walker = onTheWalk(rules, beast);
  const at = beastRound(rules, walker, hour);
  if (at.stand !== rules.walk.stand) return [];
  const leg = legOf(rules, walker, at.from, at.stand);
  const gone = at.walked === undefined ? leg.long : (at.walked - TURNS) * leg.speed;
  const spots: Corner[] = [];
  for (let back = Math.min(leg.long, gone); back >= 0; back -= rules.walk.treads)
    spots.push(along(leg, back));
  return spots;
}

/** The place a beast stands at after the one it is at, or is going to. */
export function nextStand({ round }: Beast, stand: string, hour: number): string {
  const at = round.findIndex(
    (one, i) =>
      one.stand === stand &&
      isWithin(hour, round[(i + round.length - 1) % round.length]?.until ?? 0, one.until),
  );
  return round[(at + 1) % round.length]?.stand ?? RING;
}

const turnBetween = (from: number, to: number, share: number): number => {
  const by = Math.atan2(Math.sin(to - from), Math.cos(to - from));
  return from + by * share;
};

/** A beast as it is seen: where its feet are, which way it faces and how it goes. */
export interface BeastPose extends Place {
  /** Metres it has come on its way, for its legs. */
  gone: number;
  isWalking: boolean;
  /** From 0 to 1, how far it is off the ground. */
  aloft: number;
  /** From 0 on its way to 1 where it stands: its head is over the water there. */
  stands: number;
}

/** Metres before a place in the sea in which a beast wades out to it. */
const SHORE = 11;
export function poseAt(rules: DaylightRules, beast: Beast, hour: number): BeastPose {
  const at = beastRound(rules, beast, hour);
  const to = standOf(rules, beast, at.stand);
  if (at.walked === undefined) return { ...to, gone: 0, isWalking: false, aloft: 0, stands: 1 };
  const kind = kindOf(rules, beast);
  const leg = legOf(rules, beast, at.from, at.stand);
  const from = standOf(rules, beast, at.from);
  const metres = Math.max(0, Math.min(leg.long, (at.walked - TURNS) * leg.speed));
  const [x, z] = along(leg, metres);
  const [bx, bz] = along(leg, metres - STRIDE);
  const [ax, az] = along(leg, metres + STRIDE);
  const ahead = Math.atan2(ax - bx, az - bz);
  const [first, last] = [at.walked / TURNS, (at.of - at.walked) / TURNS];
  const facing =
    first < 1
      ? turnBetween(from.facing, ahead, smooth(first))
      : last < 1
        ? turnBetween(to.facing, ahead, smooth(last))
        : ahead;
  const aloft = kind.flies ? smooth(Math.min(metres, leg.long - metres) / CLIMBS) : 0;
  // Down into the sea and up out of it only at the shore.
  const [down, up] = [to.y < rules.ground, from.y < rules.ground];
  const share = down
    ? 1 - Math.min(1, (leg.long - metres) / SHORE)
    : up
      ? Math.min(1, metres / SHORE)
      : leg.long > 0
        ? metres / leg.long
        : 1;
  return {
    x,
    z,
    y: mix(from.y, to.y, smooth(share)) + aloft * (kind.flies ?? 0),
    facing,
    gone: metres,
    isWalking: first >= 1 && last >= 1,
    aloft,
    stands: 1 - smooth(Math.min(first, last)),
  };
}

// ---------------------------------------------------------------- being lifted

export const BEAST_MOODS = ['bows', 'waits', 'lifts', 'lowers', 'keeps', 'shies'] as const;
/**
 * What a beast does that somebody has made stop. `keeps`: it came here early, and waits
 * for its hour. `shies`: somebody ran at it, and it has turned its head away.
 */
export type BeastMood = (typeof BEAST_MOODS)[number];

/** A beast that is not by the clock. While it has a mood its own hour stands still. */
export interface BeastRun {
  /** Hours that it is late, or early if they are below 0. */
  lag: number;
  mood?: BeastMood;
  /** Its own hour, and the second at which the mood began. */
  hour: number;
  since: number;
}

/** The hour that a beast is at, which is the clock's but for one that has been made to stop. */
export const ownHour = (run: BeastRun | undefined, hour: number): number =>
  run?.mood ? run.hour : wrap(hour - (run?.lag ?? 0));

/** The hours that one is late, from its own and the clock's: never by more than half a day. */
export const lagOf = (own: number, hour: number): number => {
  const late = wrap(hour - own);
  return late > DAY / 2 ? late - DAY : late;
};

/** How far down it is, from 0 to 1, so many seconds into a mood. */
export function bowed({ lift }: DaylightRules, mood: BeastMood | undefined, past: number): number {
  switch (mood) {
    case 'bows':
      return smooth(past / lift.bows);
    case 'waits':
      return 1;
    case 'lifts':
      return 1 - smooth(past / lift.lifts);
    case 'lowers':
      return smooth(past / lift.lowers);
    default:
      return 0;
  }
}

/** How far its head is turned away from somebody who ran at it, from 0 to 1. */
export function shied({ lift }: DaylightRules, run: BeastRun | undefined, now: number): number {
  if (run?.mood !== 'shies') return 0;
  const past = now - run.since;
  return Math.min(smooth(past / 0.8), smooth((lift.shies.seconds - past) / 1.4));
}

/** A spot of a beast out in the sea: metres ahead of the middle of its body. */
const before = ({ x, z, facing }: Place, metres: number): Corner => [
  x + Math.sin(facing) * metres,
  z + Math.cos(facing) * metres,
];
const reachOf = (a: BeastReach, b: BeastReach, share: number): BeastReach => ({
  ahead: mix(a.ahead, b.ahead, share),
  up: mix(a.up, b.up, share),
});

/** Whether one is carried on its head, which comes down to them, and not on its back. */
export const byItsHead = ({ bows, walks }: BeastKind): boolean => bows.ahead > walks.ahead + 0.1;

/** What players stand on, on a head or a back, as a boat has it. Nobody steers it, buys it or calls it. */
export function deckOf(rules: DaylightRules, beast: Beast): Boat {
  const { top } = kindOf(rules, beast);
  return {
    id: beast.id,
    name: beast.name,
    description: 'None smaller than a house.',
    fleet: 'odd',
    level: 1,
    places: rules.lift.places,
    speed: 0,
    turn: 0,
    gather: 1,
    length: top.z * 2,
    beam: top.x * 2,
    helm: { x: 0, z: 0 },
    deck: [[-top.x, -top.z, top.x, top.z, 0]],
    posts: [],
    soldIn: null,
    price: 0,
    earn: { by: 'made' },
  };
}

/** Where those that a beast carries stand: the middle of its head or of its back, and which way it looks. */
export interface Perch {
  x: number;
  z: number;
  y: number;
  facing: number;
}

export function perchAt(
  rules: DaylightRules,
  beast: Beast,
  run: BeastRun | undefined,
  hour: number,
  now: number,
): Perch {
  const own = ownHour(run, hour);
  const pose = poseAt(rules, beast, own);
  const kind = kindOf(rules, beast);
  const { scale } = beast;
  const rest = reachOf(kind.walks, kind.carries, pose.stands);
  const [x, z] = before(pose, rest.ahead * scale);
  const up = pose.y + rest.up * scale;
  const low = bowed(rules, run?.mood, now - (run?.since ?? now));
  const away = byItsHead(kind) ? shied(rules, run, now) * scale : 0;
  if (away > 0) {
    const [ax, az] = before(pose, rest.ahead * scale - away * 1.5);
    const [cos, sin] = [Math.cos(pose.facing), Math.sin(pose.facing)];
    return { x: ax + cos * away * 3, z: az - sin * away * 3, y: up + away, facing: pose.facing };
  }
  if (low === 0) return { x, z, y: up, facing: pose.facing };
  const [bx, bz] = bowSpot(rules, beast, own);
  return {
    x: byItsHead(kind) ? mix(x, bx, low) : x,
    z: byItsHead(kind) ? mix(z, bz, low) : z,
    y: mix(up, pose.y + kind.bows.up * (byItsHead(kind) ? 1 : scale), low),
    facing: pose.facing,
  };
}

/** How far a spot is from a beast by the clock, from its middle to its head. */
export function farFrom(
  rules: DaylightRules,
  beast: Beast,
  hour: number,
  spot: { x: number; z: number },
): number {
  const { x, z } = poseAt(rules, beast, hour);
  const head = perchAt(rules, beast, undefined, hour, 0);
  const [dx, dz] = [head.x - x, head.z - z];
  const long = dx * dx + dz * dz;
  const share = long > 0 ? ((spot.x - x) * dx + (spot.z - z) * dz) / long : 0;
  const by = Math.min(1, Math.max(0, share));
  return Math.hypot(spot.x - x - dx * by, spot.z - z - dz * by);
}

/** Where one gets on it at its own hour: beside the place it stands at, or before it on its way. */
export function bowSpot(rules: DaylightRules, beast: Beast, own: number): Corner {
  const at = beastRound(rules, beast, own);
  const down = rules.stands[at.stand]?.down;
  if (at.walked === undefined && down) return down;
  const kind = kindOf(rules, beast);
  return before(poseAt(rules, beast, own), byItsHead(kind) ? kind.bows.ahead * beast.scale : 0);
}

/** Whether somebody stands near enough to where it bows. A back is reached from anywhere round it. */
export function isNear(
  rules: DaylightRules,
  beast: Beast,
  own: number,
  spot: { x: number; z: number },
  slack = 0,
): boolean {
  const [x, z] = bowSpot(rules, beast, own);
  const kind = kindOf(rules, beast);
  const isWay = beastRound(rules, beast, own).walked !== undefined;
  const more = isWay && !byItsHead(kind) ? (kind.body.wide / 2) * beast.scale : 0;
  return Math.hypot(spot.x - x, spot.z - z) <= rules.lift.near + more + slack;
}

/** Whether a beast would bow at all now: it has time left, and is not wanted at the ring. */
export function wouldBow(
  rules: DaylightRules,
  beast: Beast,
  run: BeastRun | undefined,
  hour: number,
): boolean {
  const { lift } = rules;
  if (isWithin(hour, ...lift.evening)) return false;
  if (run?.mood && run.mood !== 'keeps') return false;
  const own = ownHour(run, hour);
  const at = beastRound(rules, beast, own);
  if (at.stand === RING || poseAt(rules, beast, own).aloft > 0) return false;
  // How long it will still stand there, once it has come, bowed, waited and gone on.
  const stop = lift.bows + lift.waits + lift.others + lift.lifts;
  const comes = at.walked === undefined ? 0 : at.of - at.walked;
  // The hours it is late already were taken from that stand too.
  const late = Math.max(0, run?.lag ?? 0) * rules.hour;
  return at.leaves - comes - late - stop >= lift.spare * rules.hour;
}

/** Whether a beast stands so that one may cast from it, and get down: at its place, with nothing else to do. */
export const isStill = (
  rules: DaylightRules,
  beast: Beast,
  run: BeastRun | undefined,
  hour: number,
): boolean =>
  (!run?.mood || run.mood === 'keeps') &&
  beastRound(rules, beast, ownHour(run, hour)).walked === undefined;

/** The next place with a ledge on a flyer's round, which it takes whoever gets on it to at once. */
export function ledgeAfter(rules: DaylightRules, beast: Beast, stand: string): string | undefined {
  if (!kindOf(rules, beast).flies || (rules.stands[stand]?.y ?? 0) > rules.ground) return undefined;
  const at = beast.round.findIndex((one) => one.stand === stand);
  const next = beast.round[at + 1]?.stand;
  return next && (rules.stands[next]?.y ?? 0) > rules.ground ? next : undefined;
}

// ---------------------------------------------------------------- what is said

/** A beast that is not by the clock, as the pages are told: how many seconds ago its mood began. */
export interface BeastNow extends Omit<BeastRun, 'since'> {
  beast: number;
  ago: number;
}

export type DaylightProblem = 'away' | 'busy' | 'full' | 'moving' | 'trading' | 'unknown';

export type DaylightMessage =
  /** All that is not as the clock has it. */
  | { type: 'now'; full: boolean; beasts: readonly BeastNow[]; walk?: true }
  /** How many evenings a player has stood in the ring, and whether that was one of them. */
  | { type: 'evenings'; count: number; stood?: true }
  /** The oldest stands in the surf, and this player was too far behind to have gone with it. */
  | { type: 'lagged' }
  | { type: 'refused'; problem: DaylightProblem };

export type DaylightRequest =
  /** Gets up on a beast that bows. */
  | { type: 'up'; beast: number }
  /** Asks to be put down, from one that stands. */
  | { type: 'down' }
  /** Climbs down the roots off the High Shelf. */
  | { type: 'roots' };

export function readDaylightRequest(raw: unknown): DaylightRequest | undefined {
  if (typeof raw !== 'object' || raw === null) return undefined;
  const { type, beast } = raw as Record<string, unknown>;
  if (type === 'down' || type === 'roots') return { type };
  if (type !== 'up' || typeof beast !== 'number') return undefined;
  return Number.isInteger(beast) && beast >= 0 && beast < 64 ? { type, beast } : undefined;
}
