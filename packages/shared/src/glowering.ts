import type { CrystalColour, LightChain, OwnCrystalRules } from '@fishly/content';

/**
 * Glowering, the high cliffs with their caverns (task 5.143). The room says who touched which
 * crystal and when; which of them the light has come to, and whether the door hears of it, page and
 * room work out alike. Times of a chain are in seconds of the room's clock, those of a player's own
 * crystal in milliseconds since 1970, since it grows while they are away.
 */
interface Spot {
  x: number;
  z: number;
}
const between = (a: Spot, b: Spot): number => Math.hypot(a.x - b.x, a.z - b.z);

/** Until when each stone of a chain shines, by its place in the list. */
export type ChainLit = Readonly<Record<number, number>>;

/** The stones that shine now, touched by somebody, whether light has come to them or not. */
export const shining = ({ stones }: Pick<LightChain, 'stones'>, lit: ChainLit, now: number) =>
  stones.flatMap((_, i) => ((lit[i] ?? 0) > now ? [i] : []));

export interface ChainNow {
  /** The stones that light has come to, each with what it came from: another stone, or -1 for the source. */
  links: readonly { stone: number; from: number }[];
  /** The stone nearest the door that light goes on from to it, once it does. */
  door?: number;
}

/** How far the light goes: from the source over every stone that shines and is near enough. */
export function chainNow(chain: LightChain, lit: ChainLit, now: number): ChainNow {
  const { source, door, stones, jump } = chain;
  const waiting = new Set(shining(chain, lit, now));
  const links: { stone: number; from: number }[] = [];
  let edge: { from: number; at: Spot }[] = [{ from: -1, at: source }];
  while (edge.length > 0) {
    const next: typeof edge = [];
    for (const { from, at } of edge) {
      for (const stone of waiting) {
        const spot = stones[stone];
        if (!spot || between(at, spot) > jump) continue;
        waiting.delete(stone);
        links.push({ stone, from });
        next.push({ from: stone, at: spot });
      }
    }
    edge = next;
  }
  const away = (stone: number): number => {
    const spot = stones[stone];
    return spot ? between(spot, door) : Number.POSITIVE_INFINITY;
  };
  const near = links
    .map(({ stone }) => stone)
    .filter((stone) => away(stone) <= jump)
    .sort((a, b) => away(a) - away(b))[0];
  return near === undefined ? { links } : { links, door: near };
}

/** The stone somebody stands by, by its place in the list. */
export function stoneBy(
  { stones, reach }: Pick<LightChain, 'stones' | 'reach'>,
  at: Spot,
  slack = 0,
): number | undefined {
  const away = stones.map((stone) => between(stone, at));
  const least = Math.min(...away);
  return least <= reach + slack ? away.indexOf(least) : undefined;
}

// ---------------------------------------------------------------- a crystal of one's own

/** Under this name is saved what a player has in the bed, and which caverns they have been in. */
export const GLOWERING_RECORD = 'under-glowering';
const HOUR_MS = 3_600_000;

export interface OwnCrystal {
  /** When it was planted, in milliseconds since 1970. */
  at: number;
  /** What it was given on each of its days, if anything. */
  fed: readonly (string | undefined)[];
}
export interface GloweringDeeds {
  /** The caverns they have been in, by the id of the room. */
  seen: readonly string[];
  crystal?: OwnCrystal;
  /** How many have grown for them. */
  grown: number;
}

/** Which of its days it is, from 0, and as many as it has once it is grown. A clock that runs behind adds nothing. */
export const crystalDay = (
  { days, hours }: Pick<OwnCrystalRules, 'days' | 'hours'>,
  { at }: Pick<OwnCrystal, 'at'>,
  now: number,
): number => Math.min(days, Math.max(0, Math.floor((now - at) / (hours * HOUR_MS))));

/** Milliseconds until its next day begins, or 0 once it is grown. */
export function untilNextDay(
  rules: Pick<OwnCrystalRules, 'days' | 'hours'>,
  crystal: Pick<OwnCrystal, 'at'>,
  now: number,
): number {
  const day = crystalDay(rules, crystal, now);
  return day >= rules.days ? 0 : crystal.at + (day + 1) * rules.hours * HOUR_MS - now;
}

/** What it becomes: the piece by how many different colours it had, and the paint by the one it had most, the first of several. */
export function crystalBecomes(
  { becomes, colours }: Pick<OwnCrystalRules, 'becomes' | 'colours'>,
  { fed }: Pick<OwnCrystal, 'fed'>,
): { piece: string; paint: number } | undefined {
  const count = (id: string): number => fed.filter((one) => one === id).length;
  const had = colours.filter(({ id }) => count(id) > 0);
  const best = had.reduce<CrystalColour | undefined>(
    (most, one) => (most && count(most.id) >= count(one.id) ? most : one),
    undefined,
  );
  const shape = becomes.filter((one) => one.colours <= had.length).at(-1);
  return shape && { piece: shape.piece, paint: (best ?? colours[3] ?? colours[0])?.paint ?? 0 };
}

export function writeGlowering({ seen, crystal, grown }: GloweringDeeds): string[] {
  return [
    ...seen.map((room) => `seen:${room}`),
    ...(grown > 0 ? [`grown:${grown}`] : []),
    ...(crystal
      ? [
          `planted:${crystal.at}`,
          ...crystal.fed.flatMap((id, day) => (id ? [`day:${day}:${id}`] : [])),
        ]
      : []),
  ];
}

/** What was saved, without what is no longer in the game. */
export function readGlowering(
  { days, colours }: Pick<OwnCrystalRules, 'days' | 'colours'>,
  found: readonly string[] = [],
): GloweringDeeds {
  const after = (word: string): string[] =>
    found.flatMap((one) => (one.startsWith(`${word}:`) ? [one.slice(word.length + 1)] : []));
  const at = Number(after('planted')[0] ?? Number.NaN);
  const fed: (string | undefined)[] = Array.from({ length: days }, () => undefined);
  for (const one of after('day')) {
    const [day = '', id] = one.split(':');
    const isKnown = colours.some((colour) => colour.id === id);
    if (isKnown && Number(day) in fed) fed[Number(day)] = id;
  }
  const grown = Number(after('grown')[0] ?? 0);
  return {
    seen: [...new Set(after('seen'))],
    grown: Number.isInteger(grown) && grown > 0 ? grown : 0,
    ...(Number.isFinite(at) && { crystal: { at, fed } }),
  };
}

// ---------------------------------------------------------------- what is said of it

/** From the page: to touch the stone one stands by, or to plant, feed or take up one's own crystal. */
export type GloweringRequest =
  { type: 'touch' } | { type: 'plant' } | { type: 'feed'; colour: string } | { type: 'take' };

/** A crystal as its owner's page is told of it: `next` is in milliseconds, 0 once it is grown. */
export interface CrystalView {
  day: number;
  next: number;
  fed: (string | null)[];
}
export type GloweringProblem = 'away' | 'fishing' | 'empty' | 'fed' | 'young' | 'had' | 'plenty';

/**
 * From the room. `chain`: its clock, until when each stone of a chain shines, until when its door is
 * open, and which stone was touched just now. `own`: what this player has in the bed, and the
 * caverns they have been in.
 */
export type GloweringMessage =
  | {
      type: 'chain';
      chain: string;
      clock: number;
      lit: Record<number, number>;
      open?: number;
      touched?: number;
    }
  | { type: 'own'; crystal: CrystalView | null; seen: string[]; grown: number }
  | { type: 'took'; piece: string }
  | { type: 'refused'; problem: GloweringProblem };

export const crystalView = (
  rules: OwnCrystalRules,
  crystal: OwnCrystal | undefined,
  now: number,
): CrystalView | null =>
  crystal
    ? {
        day: crystalDay(rules, crystal, now),
        next: untilNextDay(rules, crystal, now),
        fed: Array.from({ length: rules.days }, (_, i) => crystal.fed[i] ?? null),
      }
    : null;

/** What a page may ask, or nothing if it makes no sense. */
export function readGloweringRequest(value: unknown): GloweringRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, colour } = value as Record<string, unknown>;
  if (type === 'touch' || type === 'plant' || type === 'take') return { type };
  return type === 'feed' && typeof colour === 'string' && colour.length <= 12
    ? { type, colour }
    : undefined;
}
