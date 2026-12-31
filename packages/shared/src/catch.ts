import {
  type AreaId,
  type Bait,
  FESTIVAL_PAGE,
  type FishSpecies,
  type FruitId,
  isWonder,
  type OutlineId,
  type RarityId,
  type RodStats,
  type Season,
  type TimeOfDay,
  TRAVEL_PAGE,
  type Weather,
} from '@fishly/content';
import type { CatchRules, Content, FishSecret, Plenty } from '@fishly/content/secret';
import { likesNow, makeRoom } from './likings.ts';
import { luckMultiplier, tierChances, wonderChance } from './luck.ts';
import { kindsOf, outlineOf } from './passers.ts';
import { stream } from './random.ts';
import { catchXp, saleValue } from './reward.ts';
import { weatherKind } from './weather.ts';
import { canHook, type FishSize, rollWeight } from './weight.ts';

/**
 * Which fish bites, how heavy it is and what it is worth.
 *
 * These run on the server only: they need the secret half of the game data,
 * which a browser never has. The data is handed in rather than imported, so
 * this package can be used by the client for its other rules without
 * carrying the secrets along.
 */

/** Everything about a cast that changes what can bite. */
export interface CatchConditions {
  area: AreaId;
  /** Which of the area's waters the bobber is in. */
  habitat: string;
  time: TimeOfDay;
  weather: Weather;
  season: Season;
  /** With the bait's, the charms' and the weather's changes in it: see `loadoutStats`. */
  rod: RodStats;
  /** Luck from offerings and events, as a multiplier. 1 or left out for none. The weather's is added here. */
  temporaryLuck?: number;
  /** What the wait is multiplied by, such as in a shoal. 1 if left out. */
  wait?: number;
  /** The id of the bait on the hook, if any. What it does to the stats is already in `rod`. */
  bait?: string;
  /** An hour, a weather or a season that is there besides the real one, where the bobber lies. */
  borrowed?: { time?: TimeOfDay; weather?: Weather; season?: Season };
  /** What the gear does to all this (`gearOf`). Each is 1 if left out. */
  gear?: {
    heavier?: number;
    giants?: number;
    outOfHours?: number;
    baitStronger?: number;
    xp?: number;
    tinies?: number;
    asked?: number;
    /** One kind that is so many times as likely, beside the others of its rarity: a refrain. */
    refrain?: { fishId: string; times: number } | undefined;
  };
  /** The outline of a fish that swims by, if the bobber came down beside one (`passers.ts`). */
  seen?: OutlineId;
  /** Whether the Spirit Bell has the past standing, when three fish of Mistmere Fen bite that never do else. */
  past?: boolean;
  /** The machines of Burnishaw that are awake: some of its fish bite only then. */
  awake?: readonly string[];
  /** The fallen fruit the bobber lies among, in Windfall Orchard. */
  fruit?: FruitId;
  /** How many jugs' water came down together where the bobber lies, in the Basin of Swelter. */
  poured?: number;
  /** A fish that is in plenty here, as about a sea mark. */
  plenty?: Plenty;
  /** Nothing holds the line: a trap or a net, which no wonder ever goes into. */
  unheld?: true;
  /** Fish on their way that are in this water today, by id (`travellers.ts`). */
  visitors?: readonly string[];
  /** Fish that may come to this one cast, whatever else bites: each with its chance, 1 for certain. */
  comes?: readonly Coming[];
  /** Fish that somebody has asked this player for, by id. */
  asked?: readonly string[];
  /** Schools that swim about where the bobber is, which draw what lives on them. */
  prey?: readonly OutlineId[];
  /** Nobody knows what the sky was, as with a trap (`likings.ts`). */
  skyless?: true;
  /** The great fish of a hunt have a base XP each, in place of their area's. */
  hunt?: { baseXp: number };
}

/** A fish that may come to one cast. Short of certain it only ever takes the place of a Common one. */
export interface Coming {
  fishId: string;
  chance: number;
}

export interface CatchChance {
  fish: FishSpecies;
  /** From 0 to 1. The chances in one table add up to 1. */
  chance: number;
}

export interface Catch {
  fishId: string;
  rarity: RarityId;
  grams: number;
  size: FishSize;
  /** Coins from a merchant, with no variant. */
  value: number;
  xp: number;
  /** XP if the catch is clean. */
  cleanXp: number;
  /** Milliseconds from the bobber landing to the bite. */
  waitMs: number;
}

/** Whether what a fish bites only during goes on now. */
function isTimeFor(only: FishSecret['only'], { past, awake = [] }: CatchConditions): boolean {
  if (only === undefined) return true;
  return only === 'bell' ? past === true : awake.includes(only);
}

/**
 * The exact chance of every fish under these conditions. This is also what
 * the book shows a player who has mastered a fish.
 *
 * Each rarity starts with its plain chance, shifted by luck and held under
 * its ceiling, and the fish of that rarity in this water split it by their
 * shares. A fish outside one of its preferences then keeps only a fraction
 * of its part, for each preference it misses. Whatever is given up that
 * way, or by a rarity with no fish here, goes to all the other fish in
 * proportion, so the table always adds up to 1. A liking that is `even` takes
 * nothing away over the days (`likings.ts`).
 *
 * A bait then draws the fish that prefer it: each is up to twice as likely,
 * though a rarity as a whole is never drawn past the ceiling luck has. The
 * other fish are as likely as ever beside each other. A bait for plain fish makes
 * every Common one likelier.
 *
 * So does an outline that the bobber came down beside: the fish it may be are likelier
 * beside the others of their rarity, and no rarity is likelier for it. Only a great one
 * adds a little luck, which counts with all the other luck of the moment.
 *
 * Beside a school of small ones what lives on them is a little likelier, whatever its rarity.
 *
 * A bait that one fish alone wants has it bite out of its hours too, and as often as its rarity
 * may with all the luck there is. The other fish of that rarity are as likely as without it.
 *
 * A wonder is put into the finished table, and so is a traveller on its day there: its chance is out of all casts there, and comes
 * from the Common fish beside it alone. No other fish is a hair rarer for it.
 *
 * A species that bites only at some moment is left out at every other, and
 * one whose lightest fish is heavier than the rod's strength is left
 * out before any of this, as if it did not live here. If that leaves
 * nothing the table is empty: this rod cannot catch any fish in this water.
 */
export function catchTable(content: Content, conditions: CatchConditions): CatchChance[] {
  const living = content.fish.filter(
    (species) =>
      species.area === conditions.area &&
      secretOf(content, species).habitats.includes(conditions.habitat) &&
      isTimeFor(secretOf(content, species).only, conditions) &&
      !(conditions.unheld && isWonder(species.rarity)) &&
      isUnder(secretOf(content, species), conditions.fruit) &&
      (secretOf(content, species).poured ?? 0) <= (conditions.poured ?? 0),
  );
  if (living.length === 0) {
    throw new Error(`No fish live in ${conditions.habitat} of ${conditions.area}`);
  }
  const hooked = living.filter((species) => canHook(species, conditions.rod.strength));
  const local = hooked.filter(({ rarity }) => !isWonder(rarity));
  if (local.length === 0) return [];

  const { effects } = weatherKind(content.weather, conditions.weather);
  const temporary =
    (conditions.temporaryLuck ?? 1) * (effects.luck ?? 1) * greatly(content, conditions).luck;
  const luck = luckMultiplier(conditions.rod.luck, temporary, content.rules);
  const tiers = tierChances(content.odds, luck);

  // What each rarity's fish would share if every one of them were in season.
  const tierShare = new Map<RarityId, number>();
  for (const species of local) {
    const { share } = secretOf(content, species);
    tierShare.set(species.rarity, (tierShare.get(species.rarity) ?? 0) + share);
  }

  const wholes = local.map((species) => {
    const { share } = secretOf(content, species);
    return (tiers[species.rarity] * share) / (tierShare.get(species.rarity) ?? 1);
  });
  const parts = local.map((species, i) => (wholes[i] ?? 0) * suits(content, species, conditions));
  const without = local.map(
    (species, i) => (wholes[i] ?? 0) * suits(content, species, conditions, 'uneven'),
  );
  makeRoom(content, local, parts, without);
  drawWithBait(content, conditions.bait, conditions.gear?.baitStronger ?? 1, local, parts);
  drawAsked(content, conditions, local, parts);
  drawRefrain(content, conditions, local, parts);
  drawAsSeen(content, conditions, local, parts);
  drawPlenty(content, conditions.plenty, local, parts);
  drawHunters(content, conditions, local, parts);
  drawOnly(content, conditions.bait, local, parts);
  const all = parts.reduce((sum, part) => sum + part, 0);
  const table = local.map((fish, index) => ({ fish, chance: (parts[index] ?? 0) / all }));
  const wonders = hooked.filter(({ rarity }) => isWonder(rarity));
  const seldom = [
    ...wondersNow(content, conditions, luck, wonders),
    ...visitorsNow(content, conditions),
  ];
  return seldom.length === 0 ? table : withSeldom(table, seldom);
}

/** Whether a bait draws a fish: by name, as one that likes it, or by the shape of its whole family. */
export const isDrawn = (content: Content, bait: Bait, fish: FishSpecies): boolean =>
  bait.only
    ? fish.id === bait.only
    : bait.kin
      ? outlineOf(fish) === bait.kin
      : (secretOf(content, fish).prefers.bait?.includes(bait.id) ?? false);

/** How much likelier the bait on the hook makes a fish: 1 for one that does not care for it. */
function drawnBy(content: Content, conditions: CatchConditions, fish: FishSpecies): number {
  const bait = content.baits.find(({ id }) => id === conditions.bait);
  if (!bait || !isDrawn(content, bait, fish)) return 1;
  return 1 + ((bait.draw ?? 0) * (conditions.gear?.baitStronger ?? 1)) / 100;
}

/** Each wonder that lives here, with its chance out of all casts. */
const wondersNow = (
  content: Content,
  conditions: CatchConditions,
  luck: number,
  wonders: readonly FishSpecies[],
): CatchChance[] =>
  wonders.map((fish) => {
    const { odds } = content;
    const plain = wonderChance(odds, fish.rarity, luck) * suits(content, fish, conditions);
    const chance = plain * drawnBy(content, conditions, fish);
    return { fish, chance: Math.min(odds.tiers[fish.rarity].most, chance) };
  });

/** The same of each traveller that is here today. Only a line brings one up. */
function visitorsNow(content: Content, conditions: CatchConditions): CatchChance[] {
  const { visitors = [], unheld, rod } = conditions;
  if (unheld) return [];
  return visitors.flatMap((id) => {
    const fish = content.fish.find((one) => one.id === id);
    if (!fish || !canHook(fish, rod.strength)) return [];
    // Those that go about with a stray weather have odds of their own.
    const isStray =
      fish.area === TRAVEL_PAGE && !content.travels.travellers.some((one) => one.fish === id);
    const odds =
      fish.area === FESTIVAL_PAGE
        ? content.festivalOdds
        : isStray
          ? content.strayOdds
          : content.travellerOdds;
    const plain = odds[fish.rarity] ?? 0;
    const chance = plain * suits(content, fish, conditions) * drawnBy(content, conditions, fish);
    return [{ fish, chance }];
  });
}

/** The table with what is seldom there in it, at the cost of the Common fish of the water alone. */
function withSeldom(table: readonly CatchChance[], seldom: readonly CatchChance[]): CatchChance[] {
  const isCommon = ({ fish }: CatchChance): boolean => fish.rarity === 'common';
  const sum = (list: readonly CatchChance[]): number =>
    list.reduce((total, { chance }) => total + chance, 0);
  const common = sum(table.filter(isCommon));
  // Where next to nothing Common bites there is as good as nothing seldom either.
  const share = Math.min(1, common / 2 / sum(seldom));
  const left = common > 0 ? 1 - (sum(seldom) * share) / common : 1;
  return [
    ...table.map((one) => (isCommon(one) ? { ...one, chance: one.chance * left } : one)),
    ...seldom.map((one) => ({ ...one, chance: one.chance * share })),
  ];
}

/** The fish that came to this cast in place of the usual one, if any did. */
function cameTo(
  content: Content,
  { comes = [], rod, unheld }: CatchConditions,
  usual: FishSpecies,
  seed: number,
): FishSpecies | undefined {
  if (unheld) return undefined;
  for (const { fishId, chance } of comes) {
    if (chance < 1 && usual.rarity !== 'common') continue;
    if (stream(seed, `comes ${fishId}`)() >= chance) continue;
    const fish = content.fish.find(({ id }) => id === fishId);
    if (fish && canHook(fish, rod.strength)) return fish;
  }
  return undefined;
}

/**
 * One catch, decided entirely by the seed: the same seed and conditions
 * always give the same fish, weight and wait. The server makes the seed
 * from real randomness for each cast and keeps it to itself.
 *
 * Gives nothing when every fish in the water is too heavy for the rod.
 */
export function rollCatch(
  content: Content,
  conditions: CatchConditions,
  seed: number,
): Catch | undefined {
  const table = catchTable(content, conditions);
  if (table.length === 0) return undefined;
  const usual = chooseFish(table, stream(seed, 'fish')());
  const come = cameTo(content, conditions, usual, seed);
  const fish = come ?? usual;
  const { grams, size } = rollWeight(
    fish,
    content.rules,
    stream(seed, 'size')(),
    stream(seed, 'weight')(),
    (weatherKind(content.weather, conditions.weather).effects.giants ?? 1) *
      (conditions.gear?.giants ?? 1) *
      greatly(content, conditions).giants,
    conditions.gear?.heavier,
    conditions.gear?.tinies,
  );

  const rarity = content.rarities.find((entry) => entry.id === fish.rarity);
  // A traveller is worth what the waters it is in are.
  const where = come || conditions.visitors?.includes(fish.id) ? conditions.area : fish.area;
  const area = content.areas.find((entry) => entry.id === where);
  if (!rarity || !area) throw new Error(`Fish ${fish.id} names a rarity or area that is missing`);

  const water = area.habitats.find(({ id }) => id === conditions.habitat);
  const baseXp = conditions.hunt?.baseXp ?? water?.baseXp ?? area.baseXp;
  return {
    fishId: fish.id,
    rarity: fish.rarity,
    grams,
    size,
    value: saleValue(fish.pricePerKg, grams, content.rules),
    xp: catchXp(baseXp, rarity.xp, false, content.rules, conditions.gear?.xp),
    cleanXp: catchXp(baseXp, rarity.xp, true, content.rules, conditions.gear?.xp),
    waitMs: rollWait(stream(seed, 'wait')(), conditions.rod.lure, content.rules, conditions.wait),
  };
}

/**
 * How long until the bite. A rod's lure takes a percentage off, and the
 * wait never drops below the floor in the rules. `times` shortens or lengthens
 * what is left, as a shoal does.
 */
export function rollWait(roll: number, lure: number, rules: CatchRules, times = 1): number {
  const { least, most, floor } = rules.wait;
  const plain = least + (most - least) * roll;
  return Math.round(Math.max(floor, plain * (1 - lure / 100) * times) * 1000);
}

/** Whether a fish that comes up only for fruit has the fruit it comes for. */
function isUnder({ under }: FishSecret, fruit: FruitId | undefined): boolean {
  return !under || (fruit !== undefined && under.includes(fruit));
}

function secretOf(content: Content, species: FishSpecies): FishSecret {
  const secret = content.secrets[species.id];
  if (!secret) throw new Error(`Fish ${species.id} has no secret half`);
  return secret;
}

/** How well the moment suits a fish (`likings.ts`). */
const suits = (
  content: Content,
  species: FishSpecies,
  conditions: CatchConditions,
  of?: 'uneven',
): number => likesNow(content, species, conditions, conditions.gear?.outOfHours, of);

/** Raises the parts of the fish that prefer the bait, in place. */
function drawWithBait(
  content: Content,
  baitId: string | undefined,
  stronger: number,
  local: readonly FishSpecies[],
  parts: number[],
): void {
  const bait = content.baits.find((entry) => entry.id === baitId);
  if (bait?.plain) {
    const times = 1 + (bait.plain * stronger) / 100;
    local.forEach(({ rarity }, i) => {
      if (rarity === 'common') parts[i] = (parts[i] ?? 0) * times;
    });
  }
  if (!bait?.draw) return;
  const times = 1 + (bait.draw * stronger) / 100;
  raise(content, local, parts, (species) => (isDrawn(content, bait, species) ? times : 1));
}

/** Fills up the rarity of the one fish that wants this bait with it, in place, to the ceiling luck has. */
function drawOnly(
  content: Content,
  baitId: string | undefined,
  local: readonly FishSpecies[],
  parts: number[],
): void {
  const only = content.baits.find(({ id }) => id === baitId)?.only;
  const at = local.findIndex(({ id }) => id === only);
  const wants = local[at];
  if (!wants) return;
  const { most } = content.odds.tiers[wants.rarity];
  let rest = 0;
  let others = 0;
  local.forEach(({ rarity }, i) => {
    if (i === at) return;
    rest += parts[i] ?? 0;
    if (rarity === wants.rarity) others += parts[i] ?? 0;
  });
  // With so much of it, all of that rarity together is `most` of the whole.
  parts[at] = Math.max(parts[at] ?? 0, (most * rest - others) / (1 - most));
}

/** Raises the parts of what somebody asked for, in place, for a rod that knows. */
function drawAsked(
  content: Content,
  { gear, asked = [] }: CatchConditions,
  local: readonly FishSpecies[],
  parts: number[],
): void {
  const times = gear?.asked ?? 1;
  if (times === 1 || asked.length === 0) return;
  raise(content, local, parts, ({ id }) => (asked.includes(id) ? times : 1));
}

/** Raises the part of the kind that a rod has just had, in place, for one that knows one tune. */
function drawRefrain(
  content: Content,
  { gear }: CatchConditions,
  local: readonly FishSpecies[],
  parts: number[],
): void {
  const refrain = gear?.refrain;
  if (!refrain) return;
  const at = local.findIndex(({ id }) => id === refrain.fishId);
  const same = local[at];
  if (!same) return;
  const of = (all: readonly number[]): number =>
    all.reduce((sum, part, i) => (local[i]?.rarity === same.rarity ? sum + part : sum), 0);
  const before = of(parts);
  const raised = parts.map((part, i) => (i === at ? part * refrain.times : part));
  // The rarity as a whole is no likelier for it.
  const share = before / Math.max(of(raised), Number.MIN_VALUE);
  local.forEach(({ rarity }, i) => {
    if (rarity === same.rarity) parts[i] = (raised[i] ?? 0) * share;
  });
}

/** Makes some fish so many times as likely, in place, each rarity never past its ceiling. */
function raise(
  content: Content,
  local: readonly FishSpecies[],
  parts: number[],
  times: (species: FishSpecies) => number,
): void {
  const drawn = local.map((species, index) => (parts[index] ?? 0) * times(species));
  for (const rarity of new Set(local.map((species) => species.rarity))) {
    const sum = (from: readonly number[]): number =>
      from.reduce((total, part, i) => (local[i]?.rarity === rarity ? total + part : total), 0);
    const before = sum(parts);
    const after = sum(drawn);
    const most = Math.max(before, content.odds.tiers[rarity].most);
    const held = after > most ? most / after : 1;
    local.forEach((species, i) => {
      if (species.rarity === rarity) parts[i] = (drawn[i] ?? 0) * held;
    });
  }
}

/** What a great outline adds to a cast beside it, over what every outline does. */
function greatly(
  { passerOdds }: Content,
  { seen }: CatchConditions,
): { luck: number; giants: number } {
  return seen === 'great' ? passerOdds.greatGives : { luck: 1, giants: 1 };
}

/** Raises the parts of the fish that an outline may be, in place. What a rarity has in all stays as it was. */
function drawAsSeen(
  content: Content,
  { seen, area, habitat }: CatchConditions,
  local: readonly FishSpecies[],
  parts: number[],
): void {
  const kind = seen && kindsOf(content, area, habitat)[seen];
  if (!kind) return;
  const { clear, draw: usual } = content.passerOdds;
  const draw = clear[habitat]?.draw ?? usual;
  const sums = new Map<RarityId, { before: number; after: number }>();
  local.forEach(({ id, rarity }, i) => {
    const before = parts[i] ?? 0;
    const after = before * (kind.includes(id) ? draw : 1);
    const sum = sums.get(rarity) ?? { before: 0, after: 0 };
    sums.set(rarity, { before: sum.before + before, after: sum.after + after });
    parts[i] = after;
  });
  local.forEach(({ rarity }, i) => {
    const { before, after } = sums.get(rarity) ?? { before: 1, after: 1 };
    if (after > 0) parts[i] = ((parts[i] ?? 0) * before) / after;
  });
}

/**
 * Has one fish crowd out the others of its rarity where it is in plenty, in
 * place. The rarity as a whole is only so much likelier, and never past its
 * ceiling, so this is no luck to speak of.
 */
function drawPlenty(
  content: Content,
  plenty: Plenty | undefined,
  local: readonly FishSpecies[],
  parts: number[],
): void {
  const one = plenty && local.findIndex(({ id }) => id === plenty.fish);
  const rarity = one === undefined ? undefined : local[one]?.rarity;
  if (!plenty || one === undefined || !rarity) return;
  const sum = (): number =>
    local.reduce((total, fish, i) => (fish.rarity === rarity ? total + (parts[i] ?? 0) : total), 0);
  const before = sum();
  parts[one] = (parts[one] ?? 0) * plenty.times;
  const after = sum();
  if (after <= 0) return;
  const most = Math.max(before, content.odds.tiers[rarity].most);
  const whole = Math.min(most, before * plenty.lift);
  local.forEach((fish, i) => {
    if (fish.rarity === rarity) parts[i] = ((parts[i] ?? 0) * whole) / after;
  });
}

/** Raises the parts of the fish that live on a school that is about, in place: it is a little likelier, and all others a hair less so. */
function drawHunters(
  { hunters }: Content,
  { prey = [] }: CatchConditions,
  local: readonly FishSpecies[],
  parts: number[],
): void {
  if (prey.length === 0) return;
  local.forEach(({ id }, i) => {
    if (hunters.eats[id]?.some((one) => prey.includes(one))) {
      parts[i] = (parts[i] ?? 0) * hunters.likelier;
    }
  });
}

/** The fish at a point from 0 to 1 along the table's chances laid end to end. */
function chooseFish(table: readonly CatchChance[], roll: number): FishSpecies {
  let passed = 0;
  for (const entry of table) {
    passed += entry.chance;
    if (roll < passed) return entry.fish;
  }
  // Rounding can leave the last sliver uncovered; it belongs to the last fish.
  const last = table[table.length - 1];
  if (!last) throw new Error('The catch table is empty');
  return last.fish;
}
