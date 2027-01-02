import { checkClothes } from './clothesPowers.ts';
import { checkCrates } from './crates.ts';
import { OLD_PLACES, placeNamed } from './districts.ts';
import { DRAWABLE, Entry, ID, MOST_COLOR, repeated, show } from './entry.ts';
import { FESTIVAL_PAGE } from './festivals.ts';
import { INSIDE_ROOMS } from './insides/index.ts';
import { MOTHS } from './moths.ts';
import { OFFERINGS } from './offerings.ts';
import { LARGE_PLACES } from './places/large.ts';
import { isWonder } from './rarities.ts';
import { sellsRod } from './shops.ts';
import { STORM_DEEDS } from './stormTypes.ts';
import { CAPS } from './toadstools.ts';
import { TRAVEL_PAGE } from './travellers.ts';
import {
  AREA_IDS,
  type AuraKind,
  type AuraLayer,
  BEHAVIOURS,
  BILL_SHAPES,
  BOAT_FLEETS,
  type Boat,
  type BoatDock,
  type ByTempo,
  type Content,
  type Corner,
  DECOR_KINDS,
  type Earn,
  type ExtraPart,
  FEELER_WAYS,
  FIN_SHAPES,
  type FinLook,
  type FishLook,
  type FishSecret,
  type FishSpecies,
  type FloorRect,
  GEAR_EFFECTS,
  type GearEffect,
  GUIDE_DONE_BY,
  GUIDE_MARKERS,
  LOOK_COLOUR_PARTS,
  LOOK_STYLE_PARTS,
  type LookPart,
  ORDINARY_WEATHERS,
  PATTERN_KINDS,
  type Place,
  QUEST_KINDS,
  QUEST_SIGHTS,
  type QuestTask,
  RARE_WEATHERS,
  RARITY_IDS,
  type RarityId,
  ROD_PATHS,
  type Rod,
  SEASONS,
  type SeaPlace,
  SHELL_SHAPES,
  SIDE_FIN_SHAPES,
  type Span,
  type StatChange,
  SWIMS,
  TAIL_SHAPES,
  TIMES_OF_DAY,
  type VariantLook,
  WEATHERS,
} from './types.ts';
import { NIGHT } from './unquietNight.ts';
import { checkAltarAndWeek } from './validateAltar.ts';
import { checkAsking } from './validateAsking.ts';
import { checkAsks } from './validateAsks.ts';
import { checkBellows } from './validateBellows.ts';
import { checkBillAndCases } from './validateBill.ts';
import { checkBird } from './validateBird.ts';
import { checkBosses } from './validateBosses.ts';
import { checkChoir } from './validateChoir.ts';
import { checkComforts } from './validateComforts.ts';
import { checkCrews } from './validateCrews.ts';
import { checkDangles } from './validateDangles.ts';
import { checkDaylight } from './validateDaylight.ts';
import { checkDeeds } from './validateDeeds.ts';
import { checkDrift } from './validateDrift.ts';
import { checkDrinks } from './validateDrinks.ts';
import { bloomWaters, checkEmber } from './validateEmber.ts';
import { checkFar } from './validateFar.ts';
import { checkDaily, checkFestivals } from './validateFestivals.ts';
import { checkFurniture } from './validateFurniture.ts';
import { checkGear, checkGives } from './validateGear.ts';
import { checkGliders } from './validateGliders.ts';
import { checkGodsdeep } from './validateGodsdeep.ts';
import { checkGuilds, guildThings } from './validateGuilds.ts';
import { checkHalfPint } from './validateHalfPint.ts';
import { checkHazards } from './validateHazards.ts';
import { checkHunts, GREAT_AREA } from './validateHunts.ts';
import { checkInsides } from './validateInsides.ts';
import { checkLamps } from './validateLamps.ts';
import { checkLargePlaces } from './validateLarge.ts';
import { checkLate } from './validateLate.ts';
import { checkLines, mostHooks } from './validateLines.ts';
import { checkMarket } from './validateMarket.ts';
import { checkPassers } from './validatePassers.ts';
import { checkPets } from './validatePets.ts';
import { checkPost } from './validatePost.ts';
import { checkPour } from './validatePour.ts';
import { checkQuay } from './validateQuay.ts';
import { checkReplies, checkSays, checkSomeFish } from './validateSays.ts';
import { checkSlagwater } from './validateSlagwater.ts';
import { checkSocial } from './validateSocial.ts';
import { checkStorm } from './validateStorm.ts';
import { checkSwallow } from './validateSwallow.ts';
import { checkTemple } from './validateTemple.ts';
import { checkTiers, checkWonders } from './validateTiers.ts';
import { checkTowns } from './validateTown.ts';
import { checkTrade } from './validateTrade.ts';
import { checkTravels } from './validateTravels.ts';
import { checkExams, checkTrial } from './validateTrials.ts';
import { checkUnlanded } from './validateUnlanded.ts';
import { checkWander } from './validateWander.ts';
import { checkWares } from './validateWares.ts';
import { checkWays } from './validateWays.ts';

/**
 * Checks the game data and returns every problem found, in plain words, each
 * naming the entry it is about. An empty list means the data is sound.
 *
 * The type checker already refuses a missing field or a misspelt rarity.
 * This catches what it cannot: numbers out of range, names that must match
 * between lists, and rules that span several entries.
 */
export function validate(content: Content): string[] {
  const problems: string[] = [];
  checkRarities(content, problems);
  checkWonders(content, problems);
  checkTiers(content, problems);
  checkAreas(content, problems);
  checkFish(content, problems);
  checkRods(content, problems);
  checkLoadout(content, problems);
  checkSecrets(content, problems);
  checkOdds(content, problems);
  checkRules(content, problems);
  checkBook(content, problems);
  checkVariants(content, problems);
  checkReel(content, problems);
  checkFight(content, problems);
  checkCast(content, problems);
  checkWorld(content, problems);
  checkWeather(content, problems);
  checkLooks(content, problems);
  checkCrates(content, problems);
  checkBags(content, problems);
  checkBoats(content, problems);
  checkShops(content, problems);
  checkTownsfolk(content, problems);
  checkSays(content, problems);
  checkGuide(content, problems);
  checkQuests(content, problems);
  checkDeeds(content, problems);
  checkExams(content, problems);
  checkMaps(content, problems);
  checkSea(content, problems);
  checkLava(content, problems);
  checkFlotsam(content, problems);
  checkLights(content, problems);
  checkQuickWaters(content, problems);
  checkFar(content, problems);
  checkPassers(content, problems);
  checkComforts(content, problems);
  checkGliders(content, problems);
  checkFestivals(content, problems);
  checkDaily(content, problems);
  checkDrinks(content, problems);
  checkAsking(content, problems);
  checkBird(content, problems);
  checkPets(content, problems);
  checkAsks(content, problems);
  for (const { id, earn } of content.pets.hats) {
    if (earn) checkEarn(new Entry(`Animal's hat ${show(id)}`, problems), earn, content);
  }
  checkInsides(content, problems);
  checkLate(content, problems);
  checkBillAndCases(content, problems);
  checkMarket(content, problems);
  checkUnlanded(content, problems);
  checkFurniture(content, problems);
  checkQuay(content, problems);
  checkLamps(content, problems);
  checkSlagwater(content, problems);
  checkPour(content, problems);
  checkDaylight(content, problems);
  checkDangles(content, problems);
  checkStorm(content, problems);
  checkChoir(content, problems);
  checkGodsdeep(content, problems);
  checkTemple(content, problems);
  checkBellows(content, problems);
  checkEmber(content, problems);
  checkAquarium(content, problems);
  checkBosses(content, problems);
  checkHunts(content, problems);
  checkGear(content, problems);
  checkClothes(content, problems);
  checkTravels(content, problems);
  checkAltarAndWeek(content, problems);
  for (const { id, needs } of content.recipes) {
    if (needs) checkEarn(new Entry(`Recipe ${show(id)}`, problems), needs, content);
  }
  checkSocial(content, (where) => new Entry(where, problems));
  checkGuilds(content, (where) => new Entry(where, problems));
  checkWander(content, problems);
  checkSwallow(content, problems);
  checkDrift(content, problems);
  checkLines(content, problems);
  checkHalfPint(content, problems);
  checkTrade(content, problems);
  checkLargePlaces(LARGE_PLACES, problems);
  checkHazards(content, problems);
  checkPost(content, problems);
  checkTowns(content, problems);
  checkWares(content, problems);
  return problems;
}

// ---------------------------------------------------------------- limits

/** Longest fish or rod name that fits a menu row on a phone. */
export const LONGEST_NAME = 24;
export const LONGEST_HINT = 60;
export const LONGEST_DESCRIPTION = 90;
/** A main-path rod costs this many times the one before it. */
export const ROD_PRICE_STEP = { least: 2, most: 5 } as const;

// ---------------------------------------------------------------- helpers

function sameList(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((value, index) => value === b[index]);
}

// ---------------------------------------------------------------- rarities

function checkRarities({ rarities }: Content, problems: string[]): void {
  const list = new Entry('Rarities', problems);
  if (
    !sameList(
      rarities.map((rarity) => rarity.id),
      RARITY_IDS,
    )
  ) {
    list.fail(`the list must be exactly these, in this order: ${RARITY_IDS.join(', ')}.`);
  }
  let last = 0;
  for (const rarity of rarities) {
    const entry = new Entry(`Rarity ${show(rarity.id)}`, problems);
    entry.text('name', rarity.name, LONGEST_NAME);
    if (entry.range('xp', rarity.xp, 0.1, 1000) && rarity.xp < last) {
      entry.fail(`xp is ${rarity.xp}, less than the rarity before it (${last}).`);
    }
    last = rarity.xp;
  }
}

// ---------------------------------------------------------------- areas

function checkAreas({ areas, fish, levels, rods }: Content, problems: string[]): void {
  const list = new Entry('Areas', problems);
  if (
    !sameList(
      areas.map((area) => area.id),
      AREA_IDS,
    )
  ) {
    list.fail(`the list must be exactly these, in this order: ${AREA_IDS.join(', ')}.`);
  }
  let reached = 1;
  for (const area of areas) {
    const entry = new Entry(`Area ${show(area.id)}`, problems);
    entry.text('name', area.name, LONGEST_NAME);
    // The sea is no stop on the way, so it has no band.
    const { from, to } = area.levels ?? { from: reached, to: 0 };
    const levelsSound =
      area.levels !== null &&
      entry.whole('levels.from', from, 1, levels.cap) &&
      entry.whole('levels.to', to, 1, levels.cap);
    if (levelsSound) {
      if (from >= to) entry.fail(`levels.from (${from}) must be below levels.to (${to}).`);
      if (from !== reached) {
        entry.fail(`levels.from is ${from} but the area before it ends at level ${reached}.`);
      }
      reached = to;
    }
    entry.range('baseXp', area.baseXp, 0, 100_000);
    for (const habitat of area.habitats) {
      entry.id('a habitat id', habitat.id);
      entry.text(`habitat ${show(habitat.id)} name`, habitat.name, LONGEST_NAME);
      if (habitat.baseXp !== undefined) entry.range('its own baseXp', habitat.baseXp, 1, 100_000);
      if (habitat.takes !== undefined && !rods.some(({ id }) => id === habitat.takes)) {
        entry.fail(`habitat ${show(habitat.id)} takes ${show(habitat.takes)}, which is no rod.`);
      }
    }
    const twice = repeated(area.habitats.map((habitat) => habitat.id));
    if (twice !== undefined) entry.fail(`habitat ${show(twice)} is listed twice.`);

    if (fish.some((species) => species.area === area.id)) {
      if (area.baseXp <= 0) entry.fail('it has fish, so baseXp must be above 0.');
      if (area.habitats.length === 0) entry.fail('it has fish, so it needs at least one habitat.');
    }
  }
}

// ---------------------------------------------------------------- fish

function checkFish({ fish, rods }: Content, problems: string[]): void {
  const list = new Entry('Fish', problems);
  const twiceId = repeated([...fish.map((species) => species.id), ...rods.map((rod) => rod.id)]);
  if (twiceId !== undefined)
    list.fail(`the id ${show(twiceId)} is used twice across fish and rods.`);
  const twiceName = repeated(fish.map((species) => species.name));
  if (twiceName !== undefined) list.fail(`two fish are both named ${show(twiceName)}.`);

  for (const species of fish)
    checkSpecies(species, new Entry(`Fish ${show(species.id)}`, problems));
}

function checkSpecies(species: FishSpecies, entry: Entry): void {
  entry.id('id', species.id);
  entry.text('name', species.name, LONGEST_NAME);
  entry.oneOf('area', species.area, AREA_IDS);
  entry.oneOf('rarity', species.rarity, RARITY_IDS);
  entry.text('hint', species.hint, LONGEST_HINT);

  const { min, max } = species.weight;
  // Only a wonder may be a giant: 120 tonnes, and about 200 when it comes up larger than its kind.
  const most = isWonder(species.rarity) ? 120_000 : 5000;
  const weightSound =
    entry.range('weight.min', min, 0.001, most) && entry.range('weight.max', max, 0.001, most);
  if (weightSound && min >= max) {
    entry.fail(`weight.min (${min} kg) must be below weight.max (${max} kg).`);
  }
  entry.range('pricePerKg', species.pricePerKg, 0.01, 1_000_000);
  checkLook(species.look, entry);
}

function checkLook(look: FishLook, entry: Entry): void {
  entry.range('look.length', look.length, 0.03, 8);
  entry.range('look.depth', look.depth, 0.05, 1.2);
  entry.range('look.girth', look.girth, 0.1, 3);
  entry.range('look.peak', look.peak, 0.15, 0.75);
  entry.range('look.snout', look.snout, 0, 1);
  entry.range('look.stalk', look.stalk, 0.05, 0.8);
  entry.range('look.belly', look.belly, 0.1, 0.9);
  entry.oneOf('look.tail.shape', look.tail.shape, TAIL_SHAPES);
  entry.range('look.tail.length', look.tail.length, 0.02, 1.2);
  entry.range('look.tail.spread', look.tail.spread, 0.02, 0.5);
  if (look.dorsal) checkFin('look.dorsal', look.dorsal, entry);
  if (look.secondDorsal) checkFin('look.secondDorsal', look.secondDorsal, entry);
  if (look.anal) checkFin('look.anal', look.anal, entry);
  entry.range('look.pectoral', look.pectoral, 0, 0.8);
  entry.range('look.pelvic', look.pelvic, 0, 0.3);
  if (look.tail.edge !== undefined) entry.color('look.tail.edge', look.tail.edge);
  if (look.sideFins) {
    entry.oneOf('look.sideFins.shape', look.sideFins.shape, SIDE_FIN_SHAPES);
    if (look.sideFins.edge !== undefined) entry.color('look.sideFins.edge', look.sideFins.edge);
  }
  checkRareParts(look, entry);
  if (look.eye !== 0) entry.range('look.eye', look.eye, 0.04, 0.5);
  for (const [part, color] of Object.entries(look.colors))
    entry.color(`look.colors.${part}`, color);

  const { pattern } = look;
  entry.color('look.pattern.color', pattern.color);
  if (!entry.oneOf('look.pattern.kind', pattern.kind, PATTERN_KINDS)) return;
  if (pattern.kind === 'bars') entry.whole('look.pattern.amount (bars)', pattern.amount, 1, 8);
  else if (pattern.kind === 'spots') {
    entry.range('look.pattern.amount (spots)', pattern.amount, 0.05, 1);
  } else entry.range('look.pattern.amount', pattern.amount, 0, 1);
  if (pattern.ring !== undefined) entry.color('look.pattern.ring', pattern.ring);
  for (const row of pattern.rows ?? []) entry.whole('look.pattern.rows', row, 0, 4);
}

/** The parts of a look only a few fish have. */
function checkRareParts(look: FishLook, entry: Entry): void {
  for (const [index, band] of (look.marks ?? []).entries()) {
    const label = `look.marks[${index}]`;
    entry.color(`${label}.color`, band.color);
    entry.range(`${label}.from`, band.from, 0, 1);
    entry.range(`${label}.to`, band.to, 0, 1);
    if (band.from >= band.to) {
      entry.fail(`${label}.from (${band.from}) must be below ${label}.to (${band.to}).`);
    }
    for (const row of band.rows ?? []) entry.whole(`${label}.rows`, row, 0, 4);
  }
  if (look.eyesAt) {
    entry.range('look.eyesAt.along', look.eyesAt.along, 0.02, 0.98);
    entry.range('look.eyesAt.up', look.eyesAt.up, -1, 1.2);
    entry.range('look.eyesAt.out', look.eyesAt.out ?? 0, 0, 0.5);
    entry.range('look.eyesAt.stalk', look.eyesAt.stalk ?? 0, 0, 0.5);
  }
  if (look.boxy !== undefined) entry.range('look.boxy', look.boxy, 0, 1);
  if (look.profile) {
    const along = look.profile.map(([at]) => at);
    if (along[0] !== 0 || along.at(-1) !== 1) {
      entry.fail('look.profile must run from 0, the nose, to 1, the base of the tail.');
    }
    if (along.some((at, index) => index > 0 && at <= (along[index - 1] ?? 0))) {
      entry.fail('look.profile must list its places in order, from nose to tail.');
    }
    for (const [, tall] of look.profile) entry.range('look.profile height', tall, 0.01, 1);
  }
  if (look.hump) {
    entry.range('look.hump.at', look.hump.at, 0, 1);
    entry.range('look.hump.height', look.hump.height, 0.01, 1);
    entry.range('look.hump.reach', look.hump.reach, 0.01, 0.5);
  }
  if (look.horn) {
    entry.range('look.horn.at', look.horn.at, 0, 0.5);
    entry.range('look.horn.length', look.horn.length, 0.01, 0.6);
  }
  if (look.quills) {
    entry.range('look.quills.length', look.quills.length, 0.01, 0.4);
    entry.color('look.quills.color', look.quills.color);
  }
  if (look.spine && look.spine.length < 3) {
    entry.fail('look.spine needs at least 3 corners. Leave it out for a straight fish.');
  }
  if (look.arms) {
    entry.range('look.arms.length', look.arms.length, 0.1, 3);
    entry.color('look.arms.under', look.arms.under);
    entry.range('look.arms.curl', look.arms.curl ?? 1, 0, 1);
  }
  if (look.seeThrough !== undefined) entry.range('look.seeThrough', look.seeThrough, 0.05, 0.6);
  if (look.lean !== undefined) entry.range('look.lean', look.lean, 0, 80);
  if (look.turn !== undefined) entry.range('look.turn', look.turn, 0, 90);
  if (look.swim !== undefined) entry.oneOf('look.swim', look.swim, SWIMS);
  for (const [index, part] of (look.parts ?? []).entries()) {
    checkPart(`look.parts[${index}] (${part.part})`, part, entry);
  }
}

/** The smallest and largest of each size an extra part can have, as shares of the body's length. */
const PART_SIZES: Readonly<Record<string, readonly [number, number]>> = {
  at: [0, 1],
  from: [0, 1],
  to: [0, 1],
  up: [-1, 1],
  length: [0.01, 3],
  size: [0.02, 1.5],
  width: [0.01, 1.5],
  thick: [0.004, 0.2],
  bend: [-360, 360],
};
/** The most of anything there may be, so that no animal is dear to draw. */
const PART_COUNTS: Readonly<Record<string, readonly [number, number]>> = {
  pairs: [1, 8],
  count: [1, 16],
  points: [3, 12],
};
const PART_SHAPES: Readonly<Record<string, readonly string[]>> = {
  bill: BILL_SHAPES,
  shell: SHELL_SHAPES,
};

function checkPart(label: string, part: ExtraPart, entry: Entry): void {
  for (const [name, value] of Object.entries(part)) {
    if (name === 'color' || name === 'mark') entry.color(`${label}.${name}`, value);
    else if (typeof value === 'number') {
      const count = PART_COUNTS[name];
      const [least, most] = count ?? PART_SIZES[name] ?? [0, 1];
      if (count) entry.whole(`${label}.${name}`, value, least, most);
      else entry.range(`${label}.${name}`, value, least, most);
    }
  }
  if ('shape' in part) entry.oneOf(`${label}.shape`, part.shape, PART_SHAPES[part.part] ?? []);
  if ('way' in part) entry.oneOf(`${label}.way`, part.way, FEELER_WAYS);
  if ('to' in part && part.from >= part.to) {
    entry.fail(`${label}.from (${part.from}) must be below ${label}.to (${part.to}).`);
  }
}

function checkFin(label: string, fin: FinLook, entry: Entry): void {
  entry.oneOf(`${label}.shape`, fin.shape, FIN_SHAPES);
  const placed =
    entry.range(`${label}.from`, fin.from, 0, 1) && entry.range(`${label}.to`, fin.to, 0, 1);
  if (placed && fin.from >= fin.to) {
    entry.fail(`${label}.from (${fin.from}) must be below ${label}.to (${fin.to}).`);
  }
  entry.range(`${label}.height`, fin.height, 0.01, 0.6);
  if (fin.edge !== undefined) entry.color(`${label}.edge`, fin.edge);
}

// ---------------------------------------------------------------- loadout

/** Bait's luck is a small push beside a rod's, and never stacks into a luck event. */
const MOST_BAIT_LUCK = 50;
/** A charm is a small bonus: no stat of its moves by more than this. */
const MOST_CHARM_STAT = 20;
/**
 * The most a bait's own coat may add to the average fish's price. Bait costs
 * the same everywhere while fish are worth far more later, so a bait that
 * added more than this would be a must.
 */
const MOST_BAIT_WORTH = 0.15;
/**
 * The same for a rod's own coat. Raised on purpose from 0.25 with the rods of
 * Emberjaw Caldera: luck has reached its ceilings by then, so what a dear rod
 * does to a fish is what still makes it worth more.
 */
const MOST_ROD_WORTH = 0.4;
/** The most sparks a second that a rod or bobber gives off, so 20 players' stay cheap. */
const MOST_EFFECT = { rate: 4, burst: 16 } as const;

function checkEffect(entry: Entry, effect: GearEffect | undefined): void {
  if (!effect) return;
  entry.oneOf('effect.kind', effect.kind, GEAR_EFFECTS);
  entry.range('effect.rate', effect.rate, 0.1, MOST_EFFECT.rate);
  if (effect.burst !== undefined) entry.whole('effect.burst', effect.burst, 1, MOST_EFFECT.burst);
  if (effect.colors.length === 0) entry.fail('effect has no colours.');
  for (const color of effect.colors) entry.whole('effect colour', color, 0, MOST_COLOR);
}

function checkStats(entry: Entry, stats: StatChange | undefined, most: number): void {
  for (const [name, value] of Object.entries(stats ?? {})) {
    if (!(value !== 0 && Math.abs(value) <= most)) {
      entry.fail(`stats.${name} is ${value} but must be up to ${most} either way, and not 0.`);
    }
  }
}

function checkEarn(entry: Entry, earn: Earn, content: Content): void {
  switch (earn.by) {
    case 'book':
      break;
    case 'page':
      if (!content.fish.some((fish) => fish.area === earn.area)) {
        entry.fail(`earn names the page of ${earn.area}, which has no fish.`);
      }
      if (earn.share !== undefined) entry.range('earn.share', earn.share, 0.05, 1);
      break;
    case 'mastery':
      entry.whole('earn.tier', earn.tier, 1, content.book.mastery.length);
      entry.whole('earn.species', earn.species, 1, content.fish.length);
      break;
    case 'rarity':
      if (!content.fish.some((fish) => atLeastAsRare(fish.rarity, earn.rarity))) {
        entry.fail(`earn needs a fish of rarity ${earn.rarity} or rarer, and there is none.`);
      }
      break;
    case 'catches':
      entry.whole('earn.catches', earn.catches, 1, 1_000_000);
      break;
    case 'giant':
    case 'shiny':
      entry.whole('earn.species', earn.species, 1, content.fish.length);
      break;
    case 'coats':
      entry.whole('earn.coats', earn.coats, 1, content.variants.coats.length);
      break;
    case 'chests':
      // Up to the chest that brings the prize of the flotsam the odds of it have the say.
      if (!(earn.chests >= content.flotsam.prize.chests)) {
        entry.fail('earn.chests must be the chest its prize is certain by, or a later one.');
      }
      break;
    case 'lost':
      entry.whole('earn.fish', earn.fish, 1, 1000);
      break;
    case 'cards':
      entry.whole('earn.cards', earn.cards, 1, 500);
      break;
    case 'level':
      entry.whole('earn.level', earn.level, 2, content.levels.cap);
      break;
    case 'crate':
    case 'wardrobe':
      entry.id('earn.thing', earn.thing);
      entry.whole('earn.price', earn.price, 1, 1_000_000_000);
      break;
    // That a recipe makes it is checked with the recipes.
    case 'made':
    case 'grown':
    case 'blown':
      break;
    // That the hatch sells it is checked with the Reach (`validateFrost.ts`).
    case 'whiteout':
    // That a stall sells it is checked with Undersold (`validateMarket.ts`).
    case 'stall':
    // And that a festival gives it, with those (`validateFestivals.ts`).
    case 'festival':
      break;
    case 'post':
      entry.id('earn.thing', earn.thing);
      break;
    case 'fish':
      entry.text('earn.name', earn.name, 30);
      if (earn.fish.length < 2) entry.fail('earn names fewer than two fish.');
      for (const id of earn.fish) {
        if (!content.fish.some((fish) => fish.id === id))
          entry.fail(`earn names no fish ${show(id)}.`);
      }
      break;
    case 'species':
      if (!content.fish.some(({ id }) => id === earn.fish)) entry.fail('earn names no fish.');
      entry.whole('earn.catches', earn.catches, 1, 20);
      entry.whole('earn.level', earn.level, 1, 200);
      break;
    // That a stall gives it is checked with the stalls (`validateWander.ts`).
    case 'swap':
      break;
    case 'places':
      if (earn.ids.length === 0) entry.fail('earn names no hidden place.');
      for (const id of earn.ids) {
        if (!content.hidden.some((place) => place.id === id)) {
          entry.fail(`earn names the hidden place ${show(id)}, which does not exist.`);
        }
      }
      break;
    case 'stars':
      entry.whole('earn.pieces', earn.pieces, 1, 100);
      break;
    case 'whispers':
      entry.whole('earn.count', earn.count, 1, content.enchants.length);
      break;
    case 'cup':
      entry.whole('earn.waters', earn.waters, 1, content.cups.courses[0]?.legs.length ?? 0);
      break;
    case 'dreams':
      entry.whole('earn.count', earn.count, 1, content.dreams.words.length);
      break;
    case 'asked':
      entry.whole('earn.count', earn.count, 1, 1000);
      if (!content.requests.people.some(({ person }) => person === earn.person)) {
        entry.fail(`earn names ${show(earn.person)}, who asks for no fish.`);
      }
      break;
    case 'requests':
      entry.whole('earn.count', earn.count, 1, 1000);
      entry.whole('earn.level', earn.level, 1, content.levels.cap);
      break;
    case 'rods':
      entry.whole('earn.level', earn.level, 1, content.levels.cap);
      entry.whole('earn.rods', earn.rods, 2, content.rods.length - 1);
      break;
    case 'homes':
      entry.whole('earn.count', earn.count, 1, content.homes.houses.length);
      break;
    case 'lamps':
      break;
    case 'glides':
      entry.whole('earn.courses', earn.courses, 1, content.glides.courses.length);
      break;
    case 'chase':
      entry.whole('earn.wins', earn.wins, 1, 50);
      break;
    case 'together':
      break;
    case 'pod':
      entry.whole('earn.minutes', earn.minutes, 1, 200);
      break;
    case 'rounds':
    case 'evenings':
    case 'unlanded':
    case 'firsts':
      entry.whole('earn.count', earn.count, 1, 200);
      break;
    case 'quest':
      if (!content.quests.some((quest) => quest.id === earn.quest)) {
        entry.fail(`earn names the quest ${show(earn.quest)}, which does not exist.`);
      }
      break;
    case 'crew': {
      const crew = content.crews.crews.find(({ id }) => id === earn.crew);
      entry.whole('earn.rank', earn.rank, 1, crew?.ranks.length ?? 0);
      break;
    }
    case 'bargains':
      entry.whole('earn.count', earn.count, 1, 1_000);
      break;
    case 'guildPoints':
      entry.whole('earn.points', earn.points, 1, 10_000_000);
      break;
    case 'guild':
      if (!guildThings(content).has(earn.thing)) {
        entry.fail(`earn names ${show(earn.thing)}, which no guild gives.`);
      }
      break;
    case 'boss':
      if (!content.bosses.some((boss) => boss.id === earn.boss)) {
        entry.fail(`earn names the boss ${show(earn.boss)}, which does not exist.`);
      }
      entry.whole('earn.wins', earn.wins, 1, 100);
      break;
    case 'hunt':
      if (
        !NIGHT.watches.includes(earn.hunt) &&
        !content.hunts.hunts.some(({ id }) => id === earn.hunt)
      ) {
        entry.fail(`earn names the hunt ${show(earn.hunt)}, which does not exist.`);
      }
      entry.whole('earn.landings', earn.landings, 1, 100);
      break;
    case 'hunts':
      entry.whole('earn.kinds', earn.kinds, 1, content.hunts.hunts.length);
      break;
  }
}

const atLeastAsRare = (rarity: RarityId, than: RarityId): boolean =>
  RARITY_IDS.indexOf(rarity) >= RARITY_IDS.indexOf(than);

/** Whether something is sold at a stall of Undersold. */
const marketSells = ({ market }: Content, kind: string, id: string): boolean =>
  market.stalls.some(({ wares }) => wares.some((ware) => ware.kind === kind && ware.id === id));

function checkLoadout(content: Content, problems: string[]): void {
  const { baits, charms, bobbers, levels, variants, secrets, rules } = content;
  const list = new Entry('Loadout', problems);
  const things = [...baits, ...charms, ...bobbers];
  const twice = repeated(things.map((thing) => thing.id));
  if (twice !== undefined) list.fail(`the id ${show(twice)} is used twice.`);
  const twiceName = repeated(things.map((thing) => thing.name));
  if (twiceName !== undefined) list.fail(`two things are both named ${show(twiceName)}.`);

  const drawn = new Set(Object.values(secrets).flatMap((secret) => secret.prefers.bait ?? []));
  for (const id of drawn) {
    const bait = baits.find((entry) => entry.id === id);
    if (!bait) list.fail(`a fish prefers the bait ${show(id)}, which does not exist.`);
    else if (!bait.draw) list.fail(`a fish prefers ${show(id)}, but that bait has no draw.`);
  }
  for (const bait of baits) {
    const entry = new Entry(`Bait ${show(bait.id)}`, problems);
    entry.id('id', bait.id);
    entry.text('name', bait.name, LONGEST_NAME);
    entry.text('description', bait.description, LONGEST_DESCRIPTION);
    if (bait.soldIn !== null) entry.oneOf('soldIn', bait.soldIn, AREA_IDS);
    else if (
      !MOTHS.kinds.some((moth) => moth.bait === bait.id) &&
      !bait.only &&
      !marketSells(content, 'bait', bait.id)
    ) {
      entry.fail('it is not sold, and no moth is this bait.');
    }
    entry.whole('price', bait.price, 1, 1_000_000);
    entry.whole('level', bait.level, 1, levels.cap);
    checkStats(entry, bait.stats, MOST_BAIT_LUCK);
    if (bait.draw !== undefined) {
      entry.range('draw', bait.draw, 1, 100);
      if (!drawn.has(bait.id) && !bait.kin) {
        entry.fail('it has a draw, but no fish prefers it.');
      }
    }
    if (bait.kin && (drawn.has(bait.id) || !bait.draw)) {
      entry.fail('it draws a family, so it needs a draw and no fish may prefer it by name.');
    }
    if (bait.only !== undefined) {
      const loves = content.fish.find(({ id }) => id === bait.only);
      if (!loves) entry.fail(`the fish ${show(bait.only)} that wants it does not exist.`);
      else if (isWonder(loves.rarity)) entry.fail('no bait may call a wonder.');
      if (bait.soldIn !== null || bait.draw) entry.fail('for one fish alone: never sold, no draw.');
      if (!content.quests.some(({ prize }) => prize.bait?.id === bait.id)) {
        entry.fail('nobody gives it away.');
      }
    }
    if (bait.coats !== undefined) entry.range('coats', bait.coats, 1.01, 2);
    if (bait.coat) {
      const { id, chance } = bait.coat;
      const coat = variants.coats.find((one) => one.id === id);
      if (!coat) entry.fail(`its coat ${show(id)} does not exist.`);
      else if (!(chance > 0 && chance * (coat.price - 1) <= MOST_BAIT_WORTH + 1e-9)) {
        entry.fail(
          `its coat adds ${Math.round(chance * (coat.price - 1) * 100)}% to the average price but may add at most ${MOST_BAIT_WORTH * 100}%.`,
        );
      }
      if (rules.variants.coats[id]) entry.fail(`its coat ${show(id)} also comes without bait.`);
    }
    if (bait.plain !== undefined) entry.range('plain', bait.plain, 1, 200);
    if (bait.gives) checkGives(entry, bait.gives, content);
    const { stats, draw, coats, coat, gives, plain, lends, only } = bait;
    const helps = Boolean(stats || draw || coats || coat || gives || plain || lends || only);
    if (!helps && !bait.daft) entry.fail('it does nothing.');
    if (helps && bait.daft) entry.fail('it is daft, so it must do nothing else.');
  }

  for (const charm of charms) {
    const entry = new Entry(`Charm ${show(charm.id)}`, problems);
    entry.id('id', charm.id);
    entry.text('name', charm.name, LONGEST_NAME);
    entry.text('description', charm.description, LONGEST_DESCRIPTION);
    checkEarn(entry, charm.earn, content);
    checkStats(entry, charm.stats, MOST_CHARM_STAT);
    if (charm.time?.length === 0) entry.fail('time is empty: leave it out for every hour.');
    if (charm.area !== undefined && !content.fish.some((fish) => fish.area === charm.area)) {
      entry.fail(`area is ${charm.area}, which has no fish.`);
    }
    if (charm.coats !== undefined) entry.range('coats', charm.coats, 1.01, 1.5);
    if (charm.keepsBait !== undefined) entry.range('keepsBait', charm.keepsBait, 0.01, 0.5);
    if (!charm.stats && !charm.coats && !charm.keepsBait && !charm.gives) {
      entry.fail('it does nothing.');
    }
  }

  const first = bobbers[0];
  if (!first || first.soldIn !== null || first.earn) {
    list.fail('the first bobber must be the one everyone starts with: not sold, not earned.');
  }
  for (const bobber of bobbers) {
    const entry = new Entry(`Bobber ${show(bobber.id)}`, problems);
    entry.id('id', bobber.id);
    entry.text('name', bobber.name, LONGEST_NAME);
    entry.text('description', bobber.description, LONGEST_DESCRIPTION);
    if (bobber.soldIn !== null) {
      entry.oneOf('soldIn', bobber.soldIn, AREA_IDS);
      entry.whole('price', bobber.price, 1, 1_000_000_000);
    }
    if (bobber.earn) checkEarn(entry, bobber.earn, content);
    checkEffect(entry, bobber.effect);
  }

  let before = 1;
  levels.charmSlots.forEach((level, index) => {
    if (!list.whole(`charmSlots[${index}]`, level, 1, levels.cap)) return;
    if (level < before) list.fail('charmSlots must rise.');
    before = level;
    if (level > 1 && !levels.unlocks.some((unlock) => unlock.level === level)) {
      list.fail(`a charm slot opens at level ${level}, but no unlock says so.`);
    }
  });
}

// ---------------------------------------------------------------- rods

function checkRods(content: Content, problems: string[]): void {
  const { rods, levels, variants, shops } = content;
  const list = new Entry('Rods', problems);
  const twiceName = repeated(rods.map((rod) => rod.name));
  if (twiceName !== undefined) list.fail(`two rods are both named ${show(twiceName)}.`);
  const twice = repeated(rods.map((rod) => rod.id));
  if (twice !== undefined) list.fail(`the id ${show(twice)} is used twice.`);
  for (const rod of rods) {
    const entry = new Entry(`Rod ${show(rod.id)}`, problems);
    checkRod(rod, levels.cap, entry);
    checkEffect(entry, rod.effect);
    if (rod.needs) checkEarn(entry, rod.needs, content);
    if (
      rod.soldIn !== null &&
      !shops.rodShops.some((shop) => shop.wares === rod.soldIn && sellsRod(shop, rod)) &&
      !marketSells(content, 'rod', rod.id)
    ) {
      entry.fail(`it is sold in ${rod.soldIn}, where no rod shop sells it.`);
    }
    if (rod.coat) {
      const { id, chance } = rod.coat;
      const coat = variants.coats.find((one) => one.id === id);
      if (!coat) entry.fail(`its coat ${show(id)} does not exist.`);
      else if (!(chance > 0 && chance * (coat.price - 1) <= MOST_ROD_WORTH + 1e-9)) {
        entry.fail(
          `its coat adds ${Math.round(chance * (coat.price - 1) * 100)}% to the average price but may add at most ${MOST_ROD_WORTH * 100}%.`,
        );
      }
    }
  }
  checkMainPath(rods, problems);
}

function checkRod(rod: Rod, levelCap: number, entry: Entry): void {
  entry.id('id', rod.id);
  entry.text('name', rod.name, LONGEST_NAME);
  entry.text('description', rod.description, LONGEST_DESCRIPTION);
  entry.oneOf('path', rod.path, ROD_PATHS);
  if (rod.soldIn !== null) entry.oneOf('soldIn', rod.soldIn, AREA_IDS);
  if (entry.whole('price', rod.price, 0, 1_000_000_000)) {
    if (rod.soldIn !== null && rod.price === 0) {
      entry.fail('it is sold in a shop, so its price must be above 0.');
    }
    if (rod.soldIn === null && rod.price > 0) {
      entry.fail(`it has a price (${rod.price}) but no shop. Set soldIn to an area.`);
    }
  }
  if (rod.soldIn === null && rod.path !== 'main' && !rod.worth) {
    entry.fail('it is not sold, so it must say what it is worth, for the altar.');
  }
  if (rod.worth !== undefined) entry.whole('worth', rod.worth, 1, 1_000_000_000);
  entry.whole('level', rod.level, 1, levelCap);
  entry.range('stats.lure', rod.stats.lure, -50, 90);
  entry.range('stats.luck', rod.stats.luck, -50, 340);
  entry.range('stats.control', rod.stats.control, -50, 100);
  entry.range('stats.calm', rod.stats.calm, -50, 90);
  entry.range('stats.strength', rod.stats.strength, 0.1, 400_000);
}

/**
 * The main path is a ladder: one free rod to start with, then each rod
 * costs a few times the last and is no worse at anything.
 */
function checkMainPath(rods: readonly Rod[], problems: string[]): void {
  const main = rods.filter((rod) => rod.path === 'main');
  const list = new Entry('Rods', problems);
  const [starter, ...paid] = main;
  if (!starter) {
    list.fail('there is no main-path rod. Every player needs one to start with.');
    return;
  }
  if (starter.price !== 0) {
    list.fail(
      `the first main-path rod, ${show(starter.id)}, must be free: it is the one every player starts with.`,
    );
  }
  let before = starter;
  for (const rod of paid) {
    const entry = new Entry(`Rod ${show(rod.id)}`, problems);
    if (rod.price === 0) {
      entry.fail('only the first main-path rod may be free.');
    } else if (before.price > 0) {
      const step = rod.price / before.price;
      if (step < ROD_PRICE_STEP.least || step > ROD_PRICE_STEP.most) {
        entry.fail(
          `its price (${rod.price}) is ${step.toFixed(1)} times that of ${show(before.id)} (${before.price}). ` +
            `Main-path rods must be listed in order, each ${ROD_PRICE_STEP.least} to ${ROD_PRICE_STEP.most} times the last.`,
        );
      }
    }
    for (const stat of ['lure', 'luck', 'control', 'calm', 'strength'] as const) {
      if (rod.stats[stat] < before.stats[stat]) {
        entry.fail(
          `stats.${stat} (${rod.stats[stat]}) is below that of ${show(before.id)} (${before.stats[stat]}). ` +
            'A main-path rod is never worse than the one before it.',
        );
      }
    }
    before = rod;
  }
}

// ---------------------------------------------------------------- secrets

function checkSecrets({ fish, areas, secrets, rods, beds }: Content, problems: string[]): void {
  const known = new Set(fish.map((species) => species.id));
  for (const id of Object.keys(secrets)) {
    if (!known.has(id)) {
      problems.push(`Secret ${show(id)}: there is no fish with this id.`);
    }
  }

  for (const species of fish) {
    const entry = new Entry(`Fish ${show(species.id)}`, problems);
    const secret = secrets[species.id];
    if (!secret) {
      entry.fail('it has no secret half. Add it to the secret file for its area.');
      continue;
    }
    const waters = areas.find((area) => area.id === species.area)?.habitats ?? [];
    checkLikings(species, secret, bloomWaters(beds), entry);
    checkSecret(
      secret,
      waters.map((habitat) => habitat.id),
      entry,
    );
  }

  // A cast must always have something to catch, whatever the hour, the weather
  // or the rod. A rod never hooks a species whose lightest fish is above its strength.
  const weakest = Math.min(...rods.map((rod) => rod.stats.strength));
  for (const area of areas) {
    const local = fish.filter((species) => species.area === area.id);
    if (local.length === 0) continue;
    for (const habitat of area.habitats) {
      if (area.id === beds.area && bloomWaters(beds).includes(habitat.id)) continue;
      // In a hunt there is nothing to catch but what came by.
      if ([GREAT_AREA, TRAVEL_PAGE, FESTIVAL_PAGE].includes(area.id)) continue;
      const always = local.some((species) => {
        const secret = secrets[species.id];
        return (
          species.rarity === 'common' &&
          secret?.habitats.includes(habitat.id) &&
          // Bait only ever helps, so liking one does not count.
          Object.keys(secret.prefers).every((key) => key === 'bait') &&
          !secret.only &&
          !secret.under &&
          !secret.poured &&
          species.weight.min <= weakest
        );
      });
      if (!always) {
        problems.push(
          `Area ${show(area.id)}: habitat ${show(habitat.id)} needs a Common fish with no preferences that the weakest rod (${weakest} kg) can hook, so a cast there always has something to catch.`,
        );
      }
    }
  }
}

/**
 * From Uncommon up a fish is a small riddle: at least two things that it likes, or one that it
 * cannot do without and one more. A great fish has the clock of its hunt instead.
 */
function checkLikings(
  { area, rarity }: FishSpecies,
  { prefers, only, under, poured, habitats }: FishSecret,
  blooms: readonly string[],
  entry: Entry,
): void {
  if (area === GREAT_AREA || rarity === 'common') return;
  const needs = only || under || poured || habitats.every((id) => blooms.includes(id)) ? 1 : 0;
  const likes = Object.values(prefers).filter((wish) => wish !== undefined).length + needs;
  if (likes < 2) entry.fail(`it likes ${likes} thing(s), but from Uncommon up a fish likes two.`);
}

function checkSecret(secret: FishSecret, waters: readonly string[], entry: Entry): void {
  if (secret.habitats.length === 0) entry.fail('habitats is empty, so it could never be caught.');
  else entry.choices('habitats', secret.habitats, waters);
  entry.range('share', secret.share, 0.01, 10);

  const preferences = [
    ['prefers.time', secret.prefers.time, TIMES_OF_DAY],
    ['prefers.weather', secret.prefers.weather, WEATHERS],
    ['prefers.season', secret.prefers.season, SEASONS],
  ] as const;
  for (const [label, chosen, all] of preferences) {
    if (chosen === undefined) continue;
    if (chosen.length === 0) {
      entry.fail(`${label} is empty. Leave it out for no preference.`);
    } else if (entry.choices(label, chosen, all) && chosen.length === all.length) {
      entry.fail(`${label} lists every choice, which is no preference. Leave it out.`);
    }
  }

  for (const liking of secret.even ?? []) {
    if (!secret.prefers[liking]) entry.fail(`even names ${show(liking)}, which it does not like.`);
  }

  const { behaviours, tempo, stamina } = secret.fight;
  if (behaviours.length < 1 || behaviours.length > 3) {
    entry.fail(`fight.behaviours has ${behaviours.length} entries but must have 1 to 3.`);
  }
  entry.choices('fight.behaviours', behaviours, BEHAVIOURS);
  entry.range('fight.tempo', tempo, 0, 1);
  entry.range('fight.stamina', stamina, 0, 1);
}

// ---------------------------------------------------------------- odds

function checkOdds({ odds }: Content, problems: string[]): void {
  const entry = new Entry('Catch odds', problems);
  let total = 0;
  let last = Number.POSITIVE_INFINITY;
  for (const id of RARITY_IDS) {
    const tier = odds.tiers[id];
    if (!tier) {
      entry.fail(`there is no entry for ${show(id)}.`);
      continue;
    }
    if (!entry.range(`${id}.chance`, tier.chance, 0.000001, 1)) continue;
    // A wonder takes its chance from the Common fish, only where it lives.
    if (!isWonder(id)) total += tier.chance;
    if (tier.chance >= last) {
      entry.fail(`${id}.chance (${tier.chance}) must be below the rarity before it (${last}).`);
    }
    last = tier.chance;
    if (entry.range(`${id}.most`, tier.most, 0, 1) && tier.most < tier.chance) {
      entry.fail(`${id}.most (${tier.most}) is below its plain chance (${tier.chance}).`);
    }
  }
  if (Math.abs(total - 1) > 1e-9) {
    entry.fail(`the plain chances add up to ${Number(total.toFixed(6))} but must add up to 1.`);
  }
  if (!(odds.offPreference > 0 && odds.offPreference < 1)) {
    entry.fail(`offPreference is ${show(odds.offPreference)} but must be between 0 and 1.`);
  }
  if (!(odds.offEven >= odds.offPreference && odds.offEven < 1)) {
    entry.fail(
      `offEven is ${show(odds.offEven)} but must be between offPreference (${odds.offPreference}) and 1.`,
    );
  }
  if (!(odds.borrowed > odds.offSeason && odds.borrowed < 1)) {
    entry.fail(`borrowed is ${show(odds.borrowed)} but must be above offSeason and under 1.`);
  }
  if (!(odds.offSeason >= odds.offPreference && odds.offSeason < 1)) {
    entry.fail(`offSeason is ${show(odds.offSeason)} but must be from offPreference to under 1.`);
  }
}

// ---------------------------------------------------------------- rules

function checkRules({ rules, levels, areas }: Content, problems: string[]): void {
  const entry = new Entry('Catch rules', problems);
  const { wait, weight } = rules;
  entry.range('wait.floor', wait.floor, 0.5, 60);
  const waitSound =
    entry.range('wait.least', wait.least, 0.5, 300) &&
    entry.range('wait.most', wait.most, 0.5, 300);
  if (waitSound && wait.least > wait.most) {
    entry.fail(`wait.least (${wait.least} s) must not be above wait.most (${wait.most} s).`);
  }
  if (waitSound && wait.floor > wait.least) {
    entry.fail(`wait.floor (${wait.floor} s) must not be above wait.least (${wait.least} s).`);
  }
  entry.range('weight.skew', weight.skew, 0.2, 5);
  entry.range('weight.tinyChance', weight.tinyChance, 0, 0.2);
  entry.range('weight.tinyLeast', weight.tinyLeast, 0.1, 1);
  entry.range('weight.giantChance', weight.giantChance, 0, 0.2);
  entry.range('weight.giantMost', weight.giantMost, 1, 5);
  // Project rule 6: temporary luck never passes 2 times, sale multipliers never pass 25.
  entry.range('mostTemporaryLuck', rules.mostTemporaryLuck, 1, 2);
  entry.range('mostSaleMultiplier', rules.mostSaleMultiplier, 1, 25);
  entry.range('cleanXp', rules.cleanXp, 1, 3);
  entry.range('bite.lateSeconds', rules.bite.lateSeconds, 0, 2);
  entry.range('bite.wary', rules.bite.wary, 0, 20);
  const { nibbles } = rules;
  entry.whole('nibbles.most', nibbles.most, 0, 5);
  entry.range('nibbles.gapSeconds', nibbles.gapSeconds, 0.5, 30);
  const shares =
    entry.range('nibbles.earliest', nibbles.earliest, 0.05, 0.95) &&
    entry.range('nibbles.latest', nibbles.latest, 0.05, 0.95);
  if (shares && nibbles.earliest > nibbles.latest) {
    entry.fail(
      `nibbles.earliest (${nibbles.earliest}) must not be above nibbles.latest (${nibbles.latest}).`,
    );
  }
  const [small, big] = rules.splashGrams;
  const splashes =
    entry.whole('splashGrams[0]', small, 1, 1_000_000) &&
    entry.whole('splashGrams[1]', big, 1, 1_000_000);
  if (splashes && small >= big) {
    entry.fail(`splashGrams must rise, but ${small} g is not below ${big} g.`);
  }

  const level = new Entry('Levels', problems);
  level.whole('cap', levels.cap, 2, 10_000);
  level.range('scale', levels.scale, 1, 1_000_000);
  level.range('ease.least', levels.ease.least, 0.1, 1);
  level.whole('ease.until', levels.ease.until, 2, levels.cap);
  const ends = Math.max(0, ...areas.map((area) => area.levels?.to ?? 0));
  if (ends !== levels.cap) {
    level.fail(`cap is ${levels.cap} but the last area ends at level ${ends}.`);
  }
  let before = 1;
  levels.unlocks.forEach((unlock, index) => {
    const label = `unlocks[${index}]`;
    if (!level.whole(`${label}.level`, unlock.level, 2, levels.cap)) return;
    if (unlock.level < before) {
      level.fail(`${label}.level is ${unlock.level} but must not be below the one before it.`);
    }
    before = unlock.level;
    const words = unlock.words.trim();
    if (words.length === 0 || words.length > UNLOCK_WORDS) {
      level.fail(`${label}.words must be 1 to ${UNLOCK_WORDS} letters, to fit the banner.`);
    }
  });
}

function checkBook({ book, rarities, rules }: Content, problems: string[]): void {
  const entry = new Entry('Book', problems);
  let before = 0;
  book.mastery.forEach((catches, index) => {
    const label = `mastery[${index}]`;
    if (!entry.whole(label, catches, 1, 1_000_000)) return;
    if (catches <= before)
      entry.fail(`${label} is ${catches} but must be above the tier before it.`);
    before = catches;
  });
  if (book.mastery.length === 0) entry.fail('mastery has no tiers.');
  for (const [label, tier] of Object.entries(book.reveal)) {
    entry.whole(`reveal.${label}`, tier, 0, book.mastery.length);
  }
  // These are rewards: never handed out before any mastery.
  entry.whole('quickReel.tier', book.quickReel.tier, 1, book.mastery.length);
  entry.whole('sale.tier', book.sale.tier, 1, book.mastery.length);
  entry.whole('title', book.title, 1, book.mastery.length);
  for (const id of book.quickReel.rarities) {
    if (!rarities.some((rarity) => rarity.id === id)) {
      entry.fail(`quickReel.rarities names ${id}, which is not a rarity.`);
    }
  }
  const most = rules.mostSaleMultiplier;
  if (!(book.sale.multiplier >= 1 && book.sale.multiplier <= most)) {
    entry.fail(`sale.multiplier is ${book.sale.multiplier} but must be from 1 to ${most}.`);
  }
}

// ---------------------------------------------------------------- variants

/** The longest name of a coat: with two more words, it must fit a phone's catch card. */
const LONGEST_COAT = 12;

function checkVariants(content: Content, problems: string[]): void {
  const { fish, variants, rules, baits, charms, weather, areas, rods, enchants } = content;
  const most = rules.mostSaleMultiplier;
  const { shiny, blessed, coats } = variants;
  const odds = rules.variants;
  const price = (entry: Entry, label: string, value: number): void => {
    if (!(value > 1 && value <= most)) {
      entry.fail(`${label} is ${value} but must be above 1 and at most ${most}.`);
    }
  };
  const share = (entry: Entry, label: string, value: number): void => {
    if (!(value > 0 && value < 1)) {
      entry.fail(`${label} is ${value} but must be between 0 and 1.`);
    }
  };
  const all = new Entry('Variants', problems);
  price(all, 'shiny.price', shiny.price);
  price(all, 'blessed.price', blessed.price);
  share(all, 'shiny.chance', shiny.chance);
  share(all, 'blessed chance', odds.blessed);
  share(all, 'famous', odds.famous);
  all.whole('shiny.guarantee', shiny.guarantee, 2, 100_000);
  if (!(odds.clean >= 1 && odds.clean <= 2)) {
    all.fail(`clean is ${odds.clean} but must be from 1 to 2: a small boost.`);
  }
  checkVariantLook(new Entry('Blessed look', problems), blessed.look);
  checkAura(all, shiny.aura);

  const ids = new Set<string>();
  for (const coat of coats) {
    const entry = new Entry(`Coat ${coat.id}`, problems);
    if (!ID.test(coat.id)) entry.fail('id must be lower-case words joined by hyphens.');
    if (ids.has(coat.id)) entry.fail('is in the list twice.');
    ids.add(coat.id);
    if (coat.name.length < 1 || coat.name.length > LONGEST_COAT || !DRAWABLE.test(coat.name)) {
      entry.fail(`name must be 1 to ${LONGEST_COAT} plain letters, to fit the catch card.`);
    }
    price(entry, 'price', coat.price);
    checkVariantLook(entry, coat.look);
    const chance = odds.coats[coat.id];
    if (coat.famous) {
      const { fish: id, story } = coat.famous;
      if (!fish.some((one) => one.id === id)) entry.fail(`${show(id)} is not a fish.`);
      entry.text('story', story, LONGEST_DESCRIPTION);
      if (chance) entry.fail('it is a famous fish, so it has no odds as a coat.');
      if (coats.some((one) => one !== coat && one.famous?.fish === id)) {
        entry.fail(`${show(id)} has another famous fish.`);
      }
    } else if (!chance) {
      const given = [...baits, ...rods, ...enchants.map(({ gives }) => gives)];
      if (!given.some((gear) => gear.coat?.id === coat.id)) {
        entry.fail('has no odds, and no bait, rod or enchant gives it.');
      }
    } else {
      share(entry, 'chance', chance.chance);
      if (chance.area) {
        entry.oneOf(
          'area',
          chance.area,
          areas.map((area) => area.id),
        );
      }
      if (chance.place) {
        entry.oneOf('place', chance.place, [
          ...[...content.sea.places, ...content.sea.districts].map((one) => one.id),
          ...content.sea.wanderers,
        ]);
      }
      for (const [label, chosen, known] of [
        ['time', chance.time, TIMES_OF_DAY],
        ['weather', chance.weather, WEATHERS],
        ['season', chance.season, SEASONS],
        ['favours', chance.favours && Object.keys(chance.favours), WEATHERS],
      ] as const) {
        if (!chosen) continue;
        if (chosen.length === 0) entry.fail(`${label} is empty: leave it out for any.`);
        entry.choices(label, chosen, known);
      }
      for (const times of Object.values(chance.favours ?? {})) {
        entry.range('favours', times, 1.01, 50);
      }
    }
  }
  for (const id of Object.keys(odds.coats)) {
    if (!ids.has(id)) all.fail(`there are odds for ${id}, which is not a coat.`);
  }
  // The most that a bait and three charms can multiply the ordinary coats by.
  const mostBoost =
    Math.max(1, ...baits.map((bait) => bait.coats ?? 1)) *
    charms
      .map((charm) => charm.coats ?? 1)
      .sort((a, b) => b - a)
      .slice(0, 3)
      .reduce((product, one) => product * one, 1);
  // In the best season for it, with the bait and charms that help most. A fish
  // is in one area, so of the coats that belong to one it can wear only its own.
  // The same goes for a place: here the one whose coat is likeliest.
  const place = Object.values(odds.coats)
    .filter((one) => one.place)
    .sort((a, b) => b.chance - a.chance)[0]?.place;
  for (const time of TIMES_OF_DAY) {
    for (const sky of WEATHERS) {
      const inSeason = areas.flatMap(({ id }) =>
        SEASONS.map((season) =>
          Object.values(odds.coats)
            .filter((entry) => !entry.area || entry.area === id)
            .filter((entry) => !entry.place || entry.place === place)
            .filter((entry) => !entry.time || entry.time.includes(time))
            .filter((entry) => !entry.weather || entry.weather.includes(sky))
            .filter((entry) => !entry.season || entry.season.includes(season))
            .reduce((sum, entry) => sum + entry.chance * (entry.favours?.[sky] ?? 1), 0),
        ),
      );
      const boost = weather.kinds.find((kind) => kind.id === sky)?.effects.coats ?? 1;
      const share = Math.max(...inSeason) * odds.clean * mostBoost * boost;
      if (share > MOST_COATS) {
        all.fail(
          `coats come on ${Math.round(share * 100)}% of clean catches at ${time} in ${sky}: at most ${MOST_COATS * 100}%, or none is special.`,
        );
      }
    }
  }
}

/** The largest share of clean catches that may wear an ordinary coat, with the best of everything and in the area with one of its own. */
const MOST_COATS = 0.33;

function checkVariantLook(entry: Entry, look: VariantLook): void {
  const colors = [
    ...Object.values(look.colors),
    ...look.sparks,
    ...(look.patches?.colors ?? []),
    ...(look.shimmer ?? []),
    ...(look.mark === undefined ? [] : [look.mark]),
    ...(look.glow ? [look.glow.color] : []),
    ...(look.eye === undefined ? [] : [look.eye]),
  ];
  checkWorn(entry, look);
  checkAura(entry, look.aura);
  for (const color of colors) {
    if (!Number.isInteger(color) || color < 0 || color > MOST_COLOR) {
      entry.fail(`${color} is not a colour from 0x000000 to 0xffffff.`);
    }
  }
  if (look.patches?.colors.length === 0) entry.fail('patches have no colours.');
  for (const [label, value] of [
    ['blend', look.blend],
    ['patches.amount', look.patches?.amount],
    ['glow.strength', look.glow?.strength],
  ] as const) {
    if (value !== undefined && !(value >= 0 && value <= 1)) {
      entry.fail(`${label} is ${value} but must be from 0 to 1.`);
    }
  }
  // Past this the outline has too few pixels left to read as a fish.
  if (look.seeThrough !== undefined && !(look.seeThrough > 0 && look.seeThrough <= 0.6)) {
    entry.fail(`seeThrough is ${look.seeThrough} but must be above 0 and at most 0.6.`);
  }
}

/** What it wears, and that whatever it does to the fish's shape leaves a fish. */
function checkWorn(entry: Entry, { wears = [], shape }: VariantLook): void {
  if (wears.length > 2) entry.fail('it wears more than two things: too many to be made out.');
  for (const thing of wears) {
    for (const [name, value] of Object.entries(thing)) {
      if (/^(colors?|second|cork|wall|roof|light|wood|leaf|fruit)$/.test(name)) {
        const colors: unknown[] = Array.isArray(value) ? value : [value];
        const isColor = (one: unknown): boolean =>
          Number.isInteger(one) && Number(one) >= 0 && Number(one) <= MOST_COLOR;
        if (!colors.every(isColor)) entry.fail(`the ${name} of its ${thing.thing} is no colour.`);
      } else if (/^(from|to|at|wide)$/.test(name)) {
        entry.range(`${name} of its ${thing.thing}`, Number(value), 0, 1);
      } else if (/^(count|turns)$/.test(name)) entry.whole(name, Number(value), 1, 12);
    }
  }
  if (shape?.deep !== undefined) entry.range('shape.deep', shape.deep, 0.4, 2);
  if (shape?.wide !== undefined) entry.range('shape.wide', shape.wide, 0.4, 2);
}

/** The most of one thing an aura may hold, so that drawing it stays cheap. */
const MOST_IN_AURA = 12;
/** Kinds that need more than one colour, and how many. */
const AURA_COLORS: Partial<Record<AuraKind, number>> = {
  haze: 3,
  flames: 3,
  flares: 2,
  bolts: 2,
  curtain: 2,
  tendrils: 2,
  halo: 2,
  stars: 2,
};

function checkAura(entry: Entry, aura: readonly AuraLayer[]): void {
  if (aura.length === 0) entry.fail('aura is empty: every special fish has one.');
  for (const { kind, colors, count, shape } of aura) {
    const least = AURA_COLORS[kind] ?? 1;
    if (colors.length < least) {
      entry.fail(`aura ${kind} has ${colors.length} colours but needs at least ${least}.`);
    }
    for (const color of colors) {
      if (!Number.isInteger(color) || color < 0 || color > MOST_COLOR) {
        entry.fail(`aura ${kind}: ${color} is not a colour from 0x000000 to 0xffffff.`);
      }
    }
    if (count !== undefined) entry.whole(`aura ${kind} count`, count, 1, MOST_IN_AURA);
    if ((kind === 'motes' || kind === 'orbit') !== (shape !== undefined)) {
      entry.fail(`aura ${kind}: motes and orbit need a shape, and nothing else has one.`);
    }
  }
}

/** The most letters an unlock may have, to fit one line of the level-up banner on a phone. */
const UNLOCK_WORDS = 32;

// ---------------------------------------------------------------- reel

/** The design bible's limit: Control never makes the bar wider than this share of the track. */
const WIDEST_BAR = 0.6;

function checkReel({ reel }: Content, problems: string[]): void {
  const entry = new Entry('Reel rules', problems);
  entry.whole('stepsPerSecond', reel.stepsPerSecond, 20, 240);
  const { bar, progress } = reel;
  const widths =
    entry.range('bar.width', bar.width, 0.05, WIDEST_BAR) &&
    entry.range('bar.widest', bar.widest, 0.05, WIDEST_BAR);
  if (widths && bar.width > bar.widest) {
    entry.fail(`bar.width (${bar.width}) must not be above bar.widest (${bar.widest}).`);
  }
  entry.range('bar.perControl', bar.perControl, 0, 0.05);
  entry.range('bar.push', bar.push, 0.1, 50);
  entry.range('bar.drift', bar.drift, 0.1, 50);
  entry.range('bar.topSpeed', bar.topSpeed, 0.1, 10);
  entry.range('bar.bounce', bar.bounce, 0, 0.9);
  entry.range('progress.start', progress.start, 0.05, 0.95);
  entry.range('progress.graceSeconds', progress.graceSeconds, 0, 5);
  entry.range('progress.drain', progress.drain, 0.1, 5);
  const fill =
    entry.range('progress.fillSeconds.least', progress.fillSeconds.least, 1, 600) &&
    entry.range('progress.fillSeconds.most', progress.fillSeconds.most, 1, 600);
  if (fill && progress.fillSeconds.least > progress.fillSeconds.most) {
    entry.fail('progress.fillSeconds.least must not be above progress.fillSeconds.most.');
  }
  entry.range('cleanSlack.seconds', reel.cleanSlack.seconds, 0, 5);
  entry.range('cleanSlack.share', reel.cleanSlack.share, 0, 0.5);
  entry.range('mostSeconds', reel.mostSeconds, 10, 600);
  if (fill && progress.fillSeconds.most > reel.mostSeconds) {
    entry.fail(
      `progress.fillSeconds.most (${progress.fillSeconds.most} s) is longer than mostSeconds (${reel.mostSeconds} s), so the hardest fish could never be landed.`,
    );
  }
}

function checkFight({ fight, fish, secrets }: Content, problems: string[]): void {
  const entry = new Entry('Fight rules', problems);
  entry.range('calm.perPoint', fight.calm.perPoint, 0, 0.05);
  // Calm makes a fish move less; it never stops one.
  entry.range('calm.least', fight.calm.least, 0.3, 1);
  entry.range('calm.most', fight.calm.most, 1, 1.5);
  const spell =
    entry.range('spell.least', fight.spell.least, 0.5, 60) &&
    entry.range('spell.most', fight.spell.most, 0.5, 60);
  if (spell && fight.spell.least > fight.spell.most) {
    entry.fail('spell.least must not be above spell.most.');
  }
  const pair = (label: string, value: ByTempo, least: number, most: number): void => {
    entry.range(`${label}.slow`, value.slow, least, most);
    entry.range(`${label}.fast`, value.fast, least, most);
  };
  for (const [behaviour, move] of Object.entries(fight.moves)) {
    if (!entry.oneOf('moves entry', behaviour, BEHAVIOURS)) continue;
    pair(`moves.${behaviour}.speed`, move.speed, 0.01, 10);
    pair(`moves.${behaviour}.reach`, move.reach, 0.01, 1);
    pair(`moves.${behaviour}.pause`, move.pause, 0, 30);
  }
  pair('diverRest', fight.diverRest, 0, 30);
  entry.range('feint.share', fight.feint.share, 0, 1);
  // A false start longer than the real move would be the real move.
  entry.range('feint.reach', fight.feint.reach, 0.05, 0.9);
  entry.range('circle.quicken', fight.circle.quicken, 0, 1);
  entry.whole('circle.swings', fight.circle.swings, 1, 50);
  // Long enough to bring the bar to the mark, and never a rest from the fight.
  pair('leapSeconds', fight.leapSeconds, 0.3, 1.5);
  pair('shake.reach', fight.shake.reach, 0.01, 0.2);
  checkWays({ fight, fish, secrets }, problems);
  entry.range('shake.perSecond', fight.shake.perSecond, 1, 10);

  for (const species of fish) {
    for (const behaviour of secrets[species.id]?.fight.behaviours ?? []) {
      if (BEHAVIOURS.includes(behaviour) && !fight.moves[behaviour]) {
        problems.push(
          `Fish ${show(species.id)}: behaviour ${show(behaviour)} is not built yet. The built ones are: ${Object.keys(fight.moves).join(', ')}.`,
        );
      }
    }
  }
}

// ---------------------------------------------------------------- cast

function checkCast({ cast }: Content, problems: string[]): void {
  const entry = new Entry('Cast rules', problems);
  const { perfect } = cast;
  entry.range('perfect.from', perfect.from, 0.5, 0.95);
  entry.range('perfect.to', perfect.to, perfect.from + 0.06, 0.99);
  entry.range('perfect.wait', perfect.wait, 0.8, 1);
  const { least, most } = cast.distance;
  const distances =
    entry.range('distance.least', least, 0.5, 30) && entry.range('distance.most', most, 0.5, 30);
  if (distances && least > most) {
    entry.fail(`distance.least (${least} m) must not be above distance.most (${most} m).`);
  }
  entry.range('chargeSeconds', cast.chargeSeconds, 0.2, 5);
  entry.range('flightSeconds', cast.flightSeconds, 0.1, 3);
  entry.range('hookSeconds', cast.hookSeconds, 0.5, 5);
}

function checkWorld({ world }: Content, problems: string[]): void {
  const entry = new Entry('World rules', problems);
  entry.range('dayLengthSeconds', world.dayLengthSeconds, 60, 24 * 60 * 60);
  entry.range('walkSpeed', world.walkSpeed, 0.5, 20);
}

/** Longest effect of a weather that fits two lines of the notice board on a phone. */
const LONGEST_WEATHER_NOTE = 50;

function checkWeather({ weather, weatherOdds, rules }: Content, problems: string[]): void {
  const entry = new Entry('Weather', problems);
  const ids = weather.kinds.map((kind) => kind.id);
  if (!sameList(ids, WEATHERS)) {
    entry.fail(`kinds must be, in order: ${WEATHERS.join(', ')}.`);
  }
  const seasons = weather.seasons.map((season) => season.id);
  if (!sameList(seasons, SEASONS)) entry.fail(`seasons must be, in order: ${SEASONS.join(', ')}.`);
  for (const season of weather.seasons) entry.text(`season ${season.id}`, season.name, 12);
  entry.whole('forecast', weather.forecast, 1, 6);
  entry.range('seasonSeconds', weather.seasonSeconds, 60 * 60, 7 * 24 * 60 * 60);

  for (const kind of weather.kinds) {
    const one = new Entry(`Weather ${show(kind.id)}`, problems);
    one.text('name', kind.name, 16);
    one.text('note', kind.note, LONGEST_WEATHER_NOTE);
    const rare = RARE_WEATHERS.some((id) => id === kind.id);
    if (rare) one.text('rare', kind.rare, LONGEST_WEATHER_NOTE);
    else if (kind.rare !== undefined)
      one.fail('it is an ordinary weather, so it is not announced.');
    const { lure, calm, luck, coats, giants, shiny } = kind.effects;
    if (Object.keys(kind.effects).length === 0) one.fail('it does nothing.');
    // Weather is for everyone and cannot be chosen, so no kind may spoil fishing.
    if (lure !== undefined) one.range('lure', lure, -20, 30);
    if (calm !== undefined) one.range('calm', calm, -30, 30);
    if (luck !== undefined) one.range('luck', luck, 1, rules.mostTemporaryLuck);
    if (coats !== undefined) one.range('coats', coats, 1, 2);
    if (giants !== undefined) one.range('giants', giants, 1, 3);
    if (shiny !== undefined) one.range('shiny', shiny, 1, 3);
  }

  const odds = new Entry('Weather odds', problems);
  for (const id of ORDINARY_WEATHERS)
    odds.range(`ordinary.${id}`, weatherOdds.ordinary[id], 1, 100);
  for (const id of RARE_WEATHERS) {
    const { chance, half, after } = weatherOdds.rare[id];
    odds.range(`rare.${id}.chance`, chance, 0.001, 0.25);
    odds.oneOf(`rare.${id}.half`, half, ['day', 'night']);
    if (after) odds.choices(`rare.${id}.after`, after, WEATHERS);
  }
}

// ---------------------------------------------------------------- looks

/** Longest style name that fits a creator button on a phone. */
export const LONGEST_STYLE_NAME = 12;

/** Parts of a look that every character has. */
const NEVER_NONE = ['build', 'face', 'topStyle', 'bottomStyle', 'shoeStyle', 'glider'];

function checkLooks(content: Content, problems: string[]): void {
  const { looks, areas } = content;
  for (const part of LOOK_STYLE_PARTS) {
    const styles = looks.styles[part];
    if (styles.length === 0) problems.push(`Look part ${part} has no styles`);
    const ids = new Set<string>();
    for (const style of styles) {
      if (!/^[a-z][a-z0-9]*$/.test(style.id)) {
        problems.push(`Look style ${part} "${style.id}": ids are lower-case letters and digits`);
      }
      if (ids.has(style.id)) problems.push(`Look style ${part} "${style.id}" is listed twice`);
      ids.add(style.id);
      if (style.name.length === 0 || style.name.length > LONGEST_STYLE_NAME) {
        problems.push(
          `Look style ${part} "${style.id}": its name must be 1 to ${LONGEST_STYLE_NAME} characters`,
        );
      }
      if (style.earn) {
        checkEarn(new Entry(`Look style ${part} "${style.id}"`, problems), style.earn, content);
        if (style.id === 'none' || looks.body.includes(part)) {
          problems.push(`Look style ${part} "${style.id}" cannot be one to earn`);
        }
      }
    }
    // Leaving out a part that everyone has is not a choice; the rest can be left off.
    if (NEVER_NONE.includes(part) === ids.has('none')) {
      const must = NEVER_NONE.includes(part) ? 'cannot' : 'must be able to';
      problems.push(`Look part ${part} ${must} be "none"`);
    }
  }
  for (const part of LOOK_COLOUR_PARTS) {
    const swatches = looks.swatches[part];
    if (swatches.length === 0) problems.push(`Look colour ${part} has no swatches`);
    if (new Set(swatches).size !== swatches.length)
      problems.push(`Look colour ${part} lists a swatch twice`);
    for (const colour of swatches) {
      if (!Number.isInteger(colour) || colour < 0 || colour > 0xffffff) {
        problems.push(`Look colour ${part}: ${colour} is not a colour`);
      }
    }
  }
  const all: LookPart[] = [...LOOK_STYLE_PARTS, ...LOOK_COLOUR_PARTS];
  for (const part of all) {
    const inBody = looks.body.includes(part);
    const inWorn = looks.worn.includes(part);
    if (inBody === inWorn) {
      problems.push(
        `Look part ${part} must be either body or worn, not ${inBody ? 'both' : 'neither'}`,
      );
    }
  }
  const start = looks.starting as Record<string, unknown>;
  for (const part of LOOK_STYLE_PARTS) {
    const style = looks.styles[part].find((one) => one.id === start[part]);
    if (!style) {
      problems.push(`The starting look's ${part} "${String(start[part])}" is not a style`);
    } else if (style.earn) {
      problems.push(`The starting look's ${part} "${style.id}" has to be earned`);
    }
  }
  for (const part of LOOK_COLOUR_PARTS) {
    if (!looks.swatches[part].includes(start[part] as number)) {
      problems.push(`The starting look's ${part} is not one of its swatches`);
    }
  }
  for (const { earn, id } of Object.values(looks.styles).flat()) {
    const at = earn?.by === 'wardrobe' ? earn.at : undefined;
    if (at !== undefined && !looks.wardrobes.some(({ of }) => of === at)) {
      problems.push(`The look "${id}" is sold at the wardrobe of "${at}", which stands nowhere`);
    }
  }
  for (const wardrobe of looks.wardrobes) {
    if (!areas.some((area) => area.id === wardrobe.area)) {
      problems.push(`A wardrobe stands in area ${wardrobe.area}, which does not exist`);
    }
    if ((wardrobe.of === undefined) !== (wardrobe.name === undefined)) {
      problems.push('A wardrobe that is somebody’s must say whose and where, or neither');
    }
  }
  if (!(looks.wardrobeReach > 0 && looks.wardrobeReach <= 5)) {
    problems.push('The wardrobe reach must be more than 0 and at most 5 metres');
  }
}

/** Whether every corner of a line or outline is a real place. */
function cornersFinite(corners: readonly Corner[]): boolean {
  return corners.every(
    (corner) => corner.length === 2 && Number.isFinite(corner[0]) && Number.isFinite(corner[1]),
  );
}

/**
 * Each island map: in a real area, with land, sensible wading, waters whose
 * habitats the area has, and every model it places with a known footprint.
 */
function checkMaps({ maps, areas, traps, bird }: Content, problems: string[]): void {
  // Pages of the book that are no place: for what comes up in traps, or with the bird, and for the great fish.
  const NO_PLACE: readonly string[] = [
    traps.only.area,
    bird.only.area,
    GREAT_AREA,
    TRAVEL_PAGE,
    FESTIVAL_PAGE,
  ];
  // An area is fished once it has waters, and from then on it needs a map.
  for (const area of areas) {
    const mapped = maps.some(
      (map) =>
        map.area === area.id ||
        map.beyond?.area === area.id ||
        [...map.waters, ...(map.pools ?? [])].some((water) => water.area === area.id),
    );
    if (area.habitats.length > 0 && !mapped && !NO_PLACE.includes(area.id)) {
      problems.push(`Maps: area ${area.id} has no map.`);
    }
  }
  for (const map of maps) {
    const name = `Map of ${map.area}`;
    const area = areas.find((entry) => entry.id === map.area);
    if (!area) {
      problems.push(`${name}: there is no such area.`);
      continue;
    }
    if (maps.filter((other) => other.area === map.area).length > 1) {
      problems.push(`${name}: the area has more than one map.`);
    }
    if (!(map.wade >= 0 && map.wade <= 3)) {
      problems.push(`${name}: wade is ${map.wade} but must be from 0 to 3 metres.`);
    }
    const habitats = new Set(area.habitats.map((habitat) => habitat.id));
    if (!habitats.has(map.openWater)) {
      problems.push(`${name}: openWater is ${map.openWater}, which is not a habitat of the area.`);
    }
    const outlines = Object.entries(map.land);
    if (outlines.length === 0) problems.push(`${name}: there is no land.`);
    for (const [land, outline] of outlines) {
      if (outline.length < 3 || !cornersFinite(outline)) {
        problems.push(`${name}: land ${land} needs at least 3 corners, each two numbers.`);
      }
    }
    map.walls.forEach((wall, index) => {
      if (wall.length < 2 || !cornersFinite(wall)) {
        problems.push(`${name}: wall ${index + 1} needs at least 2 corners, each two numbers.`);
      }
    });
    const has = (id: string, habitat: string): boolean =>
      areas.some((one) => one.id === id && one.habitats.some((entry) => entry.id === habitat));
    const { beyond } = map;
    for (const habitat of beyond ? [beyond.near, beyond.deep.habitat] : []) {
      if (beyond && !has(beyond.area, habitat)) {
        problems.push(`${name}: beyond it is ${habitat}, not a habitat of ${beyond.area}.`);
      }
    }
    for (const water of map.waters) {
      if (!has(water.area ?? map.area, water.habitat)) {
        problems.push(`${name}: water ${water.habitat} is not a habitat of the area.`);
      }
      if (water.outline.length < 3 || !cornersFinite(water.outline)) {
        problems.push(
          `${name}: water ${water.habitat} needs at least 3 corners, each two numbers.`,
        );
      }
    }
    // Only the halls that boats sail into, and the caverns under Glowering, lie as low as the sea itself.
    const lowest = map.basins?.length ? -0.4 : 0;
    for (const pool of map.pools ?? []) {
      if (!has(pool.area ?? map.area, pool.habitat)) {
        problems.push(`${name}: a pool's ${pool.habitat} is not a habitat of the area.`);
      }
      if (pool.outline.length < 3 || !cornersFinite(pool.outline) || !(pool.y > lowest)) {
        problems.push(
          `${name}: a pool needs at least 3 corners, each two numbers, and a height above the sea.`,
        );
      }
    }
    const heights = (map.terraces ?? []).map(({ y }) => y);
    if (heights.some((y, index) => index > 0 && y > (heights[index - 1] ?? y))) {
      problems.push(`${name}: its terraces must be listed from the highest down.`);
    }
    map.stillWaters.forEach((outline, index) => {
      if (outline.length < 3 || !cornersFinite(outline)) {
        problems.push(
          `${name}: still water ${index + 1} needs at least 3 corners, each two numbers.`,
        );
      }
    });
    for (const [model, share] of Object.entries(map.blocking)) {
      if (!(share > 0 && share <= 1)) {
        problems.push(
          `${name}: ${model} blocks ${share} of its box, but must block more than 0 and at most 1.`,
        );
      }
    }
    for (const spot of [...map.walkways, ...map.obstacles]) {
      const boxes = map.footprints[spot.model];
      if (!boxes?.[spot.variant ?? 0]) {
        problems.push(
          `${name}: ${spot.model} (version ${spot.variant ?? 0}) has no footprint. Run pnpm models.`,
        );
      }
    }
  }
}

/**
 * Lava: what comes up with the fish is within reason, there is a rod to fish in
 * it, and the giant's lullaby can be played with the anvils that there are.
 */
function checkLava({ areas, rods, rules, sleeper, sea }: Content, problems: string[]): void {
  const lava = areas.flatMap(({ habitats }) => habitats.filter(({ liquid }) => liquid === 'lava'));
  if (lava.length > 0 && !rods.some(({ heatproof }) => heatproof)) {
    problems.push('Lava: no rod is heat-proof, so nobody could fish in it.');
  }
  const slag = new Entry('Gold in the slag', problems);
  slag.range('chance', rules.slag.chance, 0, 0.5);
  const { least, most } = rules.slag.coins;
  if (slag.whole('coins.least', least, 1, 10_000) && slag.whole('coins.most', most, 1, 10_000)) {
    if (least > most) slag.fail(`coins.least (${least}) must not be above coins.most (${most}).`);
  }
  const entry = new Entry('Sleeper', problems);
  const { place, area, first, every, stirs, anvils, tune, breath, wait } = sleeper;
  if (!placeNamed(sea, place)) entry.fail(`there is no place ${show(place)}.`);
  if (!areas.some(({ id }) => id === area)) entry.fail(`there is no area ${show(area)}.`);
  if (24 % every !== 0) entry.fail('every must divide 24, or a day would end in the middle.');
  entry.range('first', first, 0, every);
  entry.range('stirs', stirs, 0.25, every / 2);
  entry.range('breath', breath, 0.25, every - stirs);
  entry.range('wait', wait, 0.3, 1);
  if (tune.length === 0 || tune.some((note) => anvils[note] === undefined)) {
    entry.fail('its tune must have strokes, each on an anvil that is there.');
  }
}

/** The places in the sea are apart, inside it, and hold every dock, shop and person. */
function checkSea(content: Content, problems: string[]): void {
  const { sea, maps, boatDocks, shops, townsfolk } = content;
  const list = new Entry('Sea', problems);
  const twice = repeated(sea.places.map((p) => p.id)) ?? repeated(sea.places.map((p) => p.name));
  if (twice) list.fail(`two places are called "${twice}".`);
  if (sea.places.length === 0) list.fail('there is no place in it.');
  for (const map of maps) {
    if (map.reach !== sea.reach) list.fail(`the map of ${map.area} has a different reach.`);
  }
  sea.places.forEach((place, index) => {
    const entry = new Entry(`Place ${show(place.id)}`, problems);
    entry.id('id', place.id);
    entry.text('name', place.name, LONGEST_NAME);
    entry.text('note', place.note, LONGEST_DESCRIPTION);
    entry.range('radius', place.radius, 5, 240);
    if (Math.hypot(place.x, place.z) + place.radius > sea.reach - 40) {
      entry.fail('it is too near the edge of the sea to sail round.');
    }
    for (const other of sea.places.slice(index + 1)) {
      // A long place is a box, and not the circle about it: `half` says how far it goes each way.
      const [px, pz] = place.half ?? [0, 0];
      const [ox, oz] = other.half ?? [0, 0];
      const apart = Math.hypot(
        Math.max(0, Math.abs(place.x - other.x) - px - ox),
        Math.max(0, Math.abs(place.z - other.z) - pz - oz),
      );
      const round = (place.half ? 0 : place.radius) + (other.half ? 0 : other.radius);
      if (apart < round + 60) entry.fail(`it is too near ${other.name}.`);
    }
    const docks = boatDocks.filter((dock) => holdsSpot(place, dock));
    if (docks.length === 0) entry.fail('no boat can be called there.');
  });
  for (const { id, name, note, of, x, z, radius, trap } of sea.districts) {
    const entry = new Entry(`District ${show(id)}`, problems);
    entry.text('name', name, LONGEST_NAME);
    entry.text('note', note, LONGEST_DESCRIPTION);
    if (sea.places.some((place) => place.id === id))
      entry.fail('it is a place of its own as well.');
    const island = sea.places.find((place) => place.id === of);
    if (!island) entry.fail(`there is no island ${show(of)}.`);
    else {
      if (Math.hypot(x - island.x, z - island.z) + radius > island.radius + 10) {
        entry.fail(`it reaches past ${island.name}.`);
      }
      if (OLD_PLACES[id] && !trap) entry.fail('it was a place, and has no water for its traps.');
      if (trap && Math.hypot(trap[0], trap[1]) > island.radius)
        entry.fail('its water for traps is far off.');
    }
  }
  for (const { place, quest, from } of sea.mists) {
    const entry = new Entry(`Mist of ${show(place)}`, problems);
    if (!placeNamed(sea, place)) entry.fail('there is no such place.');
    const steps = content.quests.find(({ id }) => id === quest)?.steps;
    if (!steps) entry.fail(`its quest ${show(quest)} does not exist.`);
    else entry.whole('from', from, 1, steps.length);
  }
  const rooms = INSIDE_ROOMS.map((one) => one.sea);
  const spots: [string, { x: number; z: number }][] = [
    ...boatDocks.map((dock) => [`The ${dock.name}`, dock] as [string, BoatDock]),
    ...[...shops.merchants, ...shops.rodShops, ...shops.baitShops].map(
      (shop) => ['A shop', shop] as [string, Place],
    ),
    ...townsfolk.people.map((person) => [person.name, person] as [string, Place]),
  ];
  for (const [what, spot] of spots) {
    // Whoever lives indoors stands in a room, or in the Bellows, which are on no chart.
    const { x, z } = content.breath.entrance;
    const isBelow = Math.hypot(spot.x - x, spot.z - z) < 50;
    if (!isBelow && ![...sea.places, ...rooms].some((place) => holdsSpot(place, spot))) {
      list.fail(`${what} at ${spot.x}, ${spot.z} is in none of its places.`);
    }
  }
}

function holdsSpot(place: SeaPlace, { x, z }: { x: number; z: number }): boolean {
  return Math.hypot(x - place.x, z - place.z) <= place.radius;
}

/** Finds and shoals: sound numbers, in waters and on places that exist, with the prize a real bobber. */
function checkFlotsam(content: Content, problems: string[]): void {
  const { flotsam, flotsamOdds: odds, shoals, bobbers, sea, areas } = content;
  const entry = new Entry('Flotsam', problems);
  const span = (on: Entry, label: string, { least, most }: Span, low: number, high: number) => {
    const sound = on.range(`${label}.least`, least, low, high);
    if (on.range(`${label}.most`, most, low, high) && sound && least > most) {
      on.fail(`${label}.least must not be above ${label}.most.`);
    }
  };
  entry.range('reach', flotsam.reach, 1, 10);
  entry.whole('hourly', flotsam.hourly, 1, 100);
  entry.range('digReach', flotsam.digReach, 0.5, 5);
  entry.range('prize.chance', flotsam.prize.chance, 0.001, 0.5);
  entry.whole('prize.chests', flotsam.prize.chests, 2, 200);
  const prize = bobbers.find((bobber) => bobber.id === flotsam.prize.bobber);
  if (prize?.earn?.by !== 'chests') entry.fail('its prize must be a bobber earned by chests.');
  span(entry, 'every', odds.every, 5, 600);
  span(entry, 'ahead', odds.ahead, 10, 60);
  entry.range('aside', odds.aside, 0, 30);
  entry.range('lasts', odds.lasts, 10, 600);
  entry.range('bottle', odds.bottle, 0.01, 0.5);
  for (const [label, held] of [
    ['crate', odds.crate],
    ['chest', odds.chest],
  ] as const) {
    span(entry, `${label}.coins`, held.coins, 1, 10_000);
    entry.range(`${label}.baitWorth`, held.baitWorth, 1, 1000);
  }
  entry.whole('mostBait', odds.mostBait, 1, 100);
  const spots = Object.entries(odds.spots);
  if (spots.length === 0) entry.fail('there is nowhere for a chest to be buried.');
  for (const [id, list] of spots) {
    const place = placeNamed(sea, id);
    if (!place) entry.fail(`spots names ${id}, which is not a place in the sea.`);
    else if (list.some(([x, z]) => Math.hypot(x, z) > place.radius)) {
      entry.fail(`a chest of ${id} is buried off it.`);
    }
  }

  const shoal = new Entry('Shoals', problems);
  const habitats = areas.find((area) => area.id === 'open-sea')?.habitats ?? [];
  shoal.choices(
    'waters',
    [...new Set(shoals.waters)],
    habitats.map((habitat) => habitat.id),
  );
  shoal.range('radius', shoals.radius, 5, 40);
  shoal.range('wait', shoals.wait, 0.3, 0.95);
  span(shoal, 'lasts', shoals.lasts, 30, 7200);
  span(shoal, 'rest', shoals.rest, 0, 7200);
  span(shoal, 'drift', shoals.drift, 0, 1);
  shoal.range('fromPlaces', shoals.fromPlaces, shoals.radius, 200);
  shoal.range('fromEdge', shoals.fromEdge, shoals.radius, 300);
}

/** The longest line about a tank or a habitat, to fit two lines of a row on a phone. */
const LONGEST_TANK_LINE = 80;

/** Every water in which fish always bite sooner is there, and none is so quick that a rod's Lure no longer matters. */
function checkQuickWaters({ quickWaters, areas }: Content, problems: string[]): void {
  const entry = new Entry('Quick waters', problems);
  const waters = new Set(areas.flatMap(({ habitats }) => habitats.map(({ id }) => id)));
  for (const [id, wait] of Object.entries(quickWaters)) {
    if (!waters.has(id)) entry.fail(`${show(id)} is no water.`);
    // Over 1 is a water that keeps one waiting, such as tar.
    entry.range(id, wait, 0.3, 1.6);
  }
}

/** The drifting light: sound numbers, on waters its area has, with another water to go to each time. */
function checkLights({ lights, areas, cast }: Content, problems: string[]): void {
  const entry = new Entry('Drifting light', problems);
  entry.range('radius', lights.radius, 1, 10);
  entry.range('wait', lights.wait, 0.3, 0.95);
  entry.range('lasts', lights.lasts, 30, 7200);
  entry.range('rest.least', lights.rest.least, 0, lights.rest.most);
  entry.range('rest.most', lights.rest.most, 0, 7200);
  const waters = areas.find(({ id }) => id === lights.area)?.habitats ?? [];
  const twice = repeated(lights.spots.map(({ id }) => id));
  if (twice !== undefined) entry.fail(`two of its places are called ${show(twice)}.`);
  if (new Set(lights.spots.map(({ habitat }) => habitat)).size < 2) {
    entry.fail('it needs places on at least two waters.');
  }
  for (const { id, words, habitat, x, z, stand } of lights.spots) {
    entry.id('the id of a place', id);
    entry.text('the words for a place', words, LONGEST_NAME);
    if (!waters.some((water) => water.id === habitat)) {
      entry.fail(`${habitat} is not a water of ${lights.area}.`);
    }
    if (Math.hypot(x - stand.x, z - stand.z) > cast.distance.most + lights.radius) {
      entry.fail(`no cast reaches ${id} from where it is said to be fished.`);
    }
  }
}

/** Rooms that join up, tanks that stand in them clear of each other, and prices that rise. */
function checkAquarium(content: Content, problems: string[]): void {
  const { aquarium, levels, areas, townsfolk } = content;
  const { rooms, tanks, habitats, decor, keeper, entrance } = aquarium;
  const all = new Entry('Aquarium', problems);
  all.whole('level', aquarium.level, 1, levels.cap);
  all.range('exitReach', aquarium.exitReach, 0.5, 5);
  all.range('tankReach', aquarium.tankReach, 0.5, 5);
  if (!areas.some((area) => area.id === aquarium.doors.area)) all.fail('its doors are in no area.');
  if (!levels.unlocks.some((unlock) => unlock.level === aquarium.level)) {
    all.fail(`level ${aquarium.level} does not tell the player that it opens.`);
  }
  for (const [what, list] of [
    ['rooms', rooms],
    ['tanks', tanks],
    ['habitats', habitats],
    ['decorations', decor],
  ] as const) {
    const twice =
      repeated(list.map((one: { id: string }) => one.id)) ??
      repeated(list.map((one: { name: string }) => one.name));
    if (twice) all.fail(`two ${what} are called "${twice}".`);
  }
  const holds = ([minX, minZ, maxX, maxZ]: FloorRect, x: number, z: number, edge = 0): boolean =>
    x - edge >= minX && x + edge <= maxX && z - edge >= minZ && z + edge <= maxZ;
  const meet = (a: FloorRect, b: FloorRect): boolean =>
    a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];

  const first = rooms[0];
  if (!first || first.from) all.fail('its first room must be the one players come in by.');
  else if (!holds(first.floor, entrance.x, entrance.z, 0.5)) {
    all.fail('players come in outside its first room.');
  }
  if (first && !holds(first.floor, keeper.x, keeper.z, 0.5)) {
    all.fail('its keeper stands outside its first room.');
  }
  if (!townsfolk.people.some((person) => person.id === keeper.person)) {
    all.fail(`its keeper ${keeper.person} is not one of the townsfolk.`);
  }
  for (const line of [...keeper.welcome, ...keeper.lines]) {
    all.text('a line of its keeper', line, LONGEST_TALK_LINE);
  }
  rooms.forEach((room, index) => {
    const entry = new Entry(`Aquarium room ${show(room.id)}`, problems);
    entry.id('id', room.id);
    entry.text('name', room.name, LONGEST_NAME);
    if (rooms.slice(0, index).some((other) => meet(room.floor, other.floor))) {
      entry.fail('its floor lies over another.');
    }
    if (index > 0) {
      const from = rooms.slice(0, index).find((other) => other.id === room.from?.room);
      if (!room.from || !from) entry.fail('it must be reached from a room before it.');
      else if (!meet(room.from.doorway, room.floor) || !meet(room.from.doorway, from.floor)) {
        entry.fail('its doorway does not join the two rooms.');
      }
      if (!tanks.some((tank) => tank.room === room.id)) entry.fail('it has no tank to open it.');
    }
  });

  if (tanks[0]?.price !== 0 || tanks[0].room !== first?.id) {
    all.fail('its first tank must be a gift, in the first room.');
  }
  const foot = (tank: (typeof tanks)[number]): FloorRect => {
    const [width, depth] = tank.size;
    return [tank.x - width / 2, tank.z - depth / 2, tank.x + width / 2, tank.z + depth / 2];
  };
  tanks.forEach((tank, index) => {
    const entry = new Entry(`Tank ${show(tank.id)}`, problems);
    entry.id('id', tank.id);
    entry.text('name', tank.name, LONGEST_NAME);
    entry.text('description', tank.description, LONGEST_TANK_LINE);
    entry.whole('holds', tank.holds, 1, 12);
    entry.whole('price', tank.price, index === 0 ? 0 : 1, 1_000_000_000);
    entry.whole('level', tank.level, aquarium.level, levels.cap);
    entry.whole('places.plant', tank.places.plant, 1, 12);
    entry.whole('places.ornament', tank.places.ornament, 1, 12);
    entry.range('decorSize', tank.decorSize, 0.5, 4);
    const [width, depth, height] = tank.size;
    // Room to turn round: across, a fish needs hardly more than its own length.
    entry.range('fits', tank.fits, 0.2, Math.max(width, depth) * 0.7);
    entry.range('size height', height, 0.5, 8);
    const room = rooms.find((one) => one.id === tank.room);
    const rect = foot(tank);
    if (!room) entry.fail(`its room ${tank.room} does not exist.`);
    else if (!holds(room.floor, rect[0], rect[1], 0) || !holds(room.floor, rect[2], rect[3], 0)) {
      entry.fail('it does not stand inside its room.');
    }
    if (tanks.slice(0, index).some((other) => meet(rect, foot(other)))) {
      entry.fail('it stands in another tank.');
    }
    const before = tanks[index - 1];
    if (!before) return;
    if (tank.price <= before.price) entry.fail('must cost more than the one before it.');
    if (tank.level < before.level) entry.fail('must not open before the one before it.');
  });

  checkIncome(content, problems);
  if (habitats[0]?.price !== 0) all.fail('its first habitat must be free.');
  habitats.forEach((habitat, index) => {
    const entry = new Entry(`Tank habitat ${show(habitat.id)}`, problems);
    entry.id('id', habitat.id);
    entry.text('name', habitat.name, LONGEST_NAME);
    entry.text('description', habitat.description, LONGEST_TANK_LINE);
    entry.whole('price', habitat.price, index === 0 ? 0 : 1, 1_000_000_000);
    if (habitat.area && !areas.some((area) => area.id === habitat.area)) {
      entry.fail(`its area ${habitat.area} does not exist.`);
    }
    for (const color of [habitat.colors.bed, habitat.colors.bedDark, ...habitat.colors.water]) {
      entry.whole('a colour', color, 0, MOST_COLOR);
    }
  });
  for (const one of decor) {
    const entry = new Entry(`Decoration ${show(one.id)}`, problems);
    entry.id('id', one.id);
    entry.text('name', one.name, LONGEST_NAME);
    entry.oneOf('kind', one.kind, DECOR_KINDS);
    if (one.earn) checkEarn(entry, one.earn, content);
    entry.whole('price', one.price, one.earn ? 0 : 1, one.earn ? 0 : 1_000_000_000);
    if ((one.kind === 'light') !== (one.tint !== undefined)) {
      entry.fail('a light must have a tint, and nothing else may.');
    }
  }
}

/** What fish earn in a hall, the food for them, and the guest book. */
function checkIncome({ aquarium, baits, book }: Content, problems: string[]): void {
  const { income, guestBook, rooms } = aquarium;
  const entry = new Entry('Aquarium income', problems);
  entry.whole('earners', income.earners, 1, 50);
  // More than a quarter of a fish's price an hour would leave fishing behind.
  for (const share of ['coins', 'xp', 'special', 'weight'] as const) {
    entry.range(share, income[share], 0, 0.25);
  }
  entry.whole('great', income.great, 1, 1000);
  entry.range('duplicate', income.duplicate, 0.1, 1);
  entry.range('habitat', income.habitat, 1, 2);
  entry.whole('mastery.tier', income.mastery.tier, 1, book.mastery.length);
  entry.range('mastery.multiplier', income.mastery.multiplier, 1, 2);
  entry.whole('hours.first', income.hours.first, 1, 24);
  entry.whole('hours.wing', income.hours.wing, 0, 24);
  if (income.hours.first + income.hours.wing * (rooms.length - 1) > 24) {
    entry.fail('earnings must not wait for more than a day.');
  }
  for (const rarity of RARITY_IDS) {
    const { hourly, kinds } = income.bait[rarity];
    entry.range(`bait.${rarity}.hourly`, hourly, 0, 10);
    if (kinds.length === 0) entry.fail(`a ${rarity} fish brings no kind of bait.`);
    for (const id of kinds) {
      if (!baits.some((bait) => bait.id === id)) entry.fail(`its bait ${id} does not exist.`);
    }
  }
  income.foods.forEach((food, index) => {
    const one = new Entry(`Fish food ${show(food.id)}`, problems);
    one.id('id', food.id);
    one.text('name', food.name, LONGEST_NAME);
    one.text('description', food.description, LONGEST_TANK_LINE);
    one.whole('price', food.price, 1, 1_000_000_000);
    one.range('multiplier', food.multiplier, 1, 2);
    one.whole('hours', food.hours, 1, 24);
    const before = income.foods[index - 1];
    if (!before) return;
    if (food.price <= before.price) one.fail('must cost more than the one before it.');
    if (food.multiplier <= before.multiplier) one.fail('must do more than the one before it.');
  });
  const stickers = new Entry('Guest book', problems);
  if (guestBook.stickers.length === 0) stickers.fail('it has no stickers.');
  const twice =
    repeated(income.foods.map(({ id }) => id)) ?? repeated(guestBook.stickers.map(({ id }) => id));
  if (twice) stickers.fail(`two foods or stickers are called "${twice}".`);
  for (const { id, name } of guestBook.stickers) {
    stickers.id('id', id);
    stickers.text('name', name, LONGEST_NAME);
  }
}

/** The bags grow, and cost and ask more, from a free first one. */
function checkBags({ bags, levels }: Content, problems: string[]): void {
  const list = new Entry('Bags', problems);
  const twice = repeated(bags.map((bag) => bag.id));
  if (twice) list.fail(`two have the id "${twice}".`);
  const first = bags[0];
  if (first?.price !== 0 || first.level !== 1) {
    list.fail('the first must be the one everyone starts with: free, from level 1.');
  }
  bags.forEach((bag, index) => {
    const entry = new Entry(`Bag ${show(bag.id)}`, problems);
    entry.id('id', bag.id);
    entry.text('name', bag.name, LONGEST_NAME);
    entry.whole('holds', bag.holds, 1, 1000);
    entry.whole('price', bag.price, index === 0 ? 0 : 1, 1_000_000_000);
    entry.whole('level', bag.level, 1, levels.cap);
    const before = bags[index - 1];
    if (!before) return;
    if (bag.holds <= before.holds) entry.fail('must hold more than the one before it.');
    if (bag.price <= before.price) entry.fail('must cost more than the one before it.');
    if (bag.level < before.level) entry.fail('must not open before the one before it.');
  });
}

/** The fastest boat there may be, in metres a second, so that a phone can draw what comes into view. */
export const FASTEST_BOAT = 12;

function checkBoats(content: Content, problems: string[]): void {
  const { boats, boatDocks, levels, areas } = content;
  const list = new Entry('Boats', problems);
  const twice = repeated(boats.map((boat) => boat.id)) ?? repeated(boats.map((boat) => boat.name));
  if (twice) list.fail(`two are called "${twice}".`);
  for (const boat of boats) {
    const entry = new Entry(`Boat ${show(boat.id)}`, problems);
    entry.id('id', boat.id);
    entry.text('name', boat.name, LONGEST_NAME);
    entry.text('description', boat.description, LONGEST_DESCRIPTION);
    entry.oneOf('fleet', boat.fleet, BOAT_FLEETS);
    entry.whole('level', boat.level, 1, levels.cap);
    entry.whole('places', boat.places, 1, 20);
    entry.range('speed', boat.speed, content.world.walkSpeed, FASTEST_BOAT);
    entry.range('turn', boat.turn, 20, 270);
    entry.range('gather', boat.gather, 0.3, 8);
    entry.range('length', boat.length, 1, 20);
    entry.range('beam', boat.beam, 0.5, boat.length);
    if (boat.soldIn !== null) {
      entry.whole('price', boat.price, 1, 1_000_000_000);
      const sold = boatDocks.some((dock) => dock.sells && dock.area === boat.soldIn);
      if (!sold) entry.fail(`it is sold in ${boat.soldIn}, where no dock sells boats.`);
    } else {
      checkEarn(entry, boat.earn, content);
    }
    checkDeck(entry, boat);
    // A joke is paid for the joke: some usual boat that costs no more is as good at everything.
    const isMatched = (other: Boat): boolean =>
      other.fleet !== 'joke' &&
      other.soldIn !== null &&
      other.price <= boat.price &&
      other.level <= boat.level &&
      other.speed >= boat.speed &&
      other.turn >= boat.turn &&
      other.gather <= boat.gather &&
      other.places >= boat.places;
    if (boat.fleet === 'joke' && !boats.some(isMatched)) {
      entry.fail('it is better than every usual boat of its price.');
    }
    for (const dock of boatDocks) {
      // Where only some boats get to, the others are not called.
      const { length, beam } = dock.most ?? boat;
      if (boat.length > length || boat.beam > beam) continue;
      const fits = dock.moorings.some((m) => boat.length <= m.length && boat.beam <= m.beam);
      if (!fits) entry.fail(`no mooring at the ${dock.name} is large enough for it.`);
    }
  }
  if (boatDocks.length === 0) list.fail('there is no dock to call one to.');
  for (const dock of boatDocks) {
    const entry = new Entry(`Boat dock ${show(dock.name)}`, problems);
    entry.text('name', dock.name, LONGEST_NAME);
    if (!areas.some((area) => area.id === dock.area)) {
      entry.fail(`it is in area ${dock.area}, which does not exist.`);
    }
    entry.range('reach', dock.reach, 0.5, 5);
  }
}

/** A deck is in one piece, inside the hull, with the helm on it. */
function checkDeck(entry: Entry, boat: Boat): void {
  const { deck, helm } = boat;
  const holds = (x: number, z: number): boolean =>
    deck.some(([minX, minZ, maxX, maxZ]) => x >= minX && x <= maxX && z >= minZ && z <= maxZ);
  if (!holds(helm.x, helm.z)) entry.fail('its helm is not on its deck.');
  for (const [minX, minZ, maxX, maxZ, height] of deck) {
    if (!(minX < maxX && minZ < maxZ)) entry.fail('a piece of its deck has no size.');
    if (!(height > 0 && height < 5)) entry.fail('a piece of its deck is not above the sea.');
    const wide = Math.max(-minX, maxX) > boat.beam / 2;
    if (wide || Math.max(-minZ, maxZ) > boat.length / 2) {
      entry.fail('a piece of its deck is outside its hull.');
    }
  }
  // Every piece is reached from the first by steps between pieces that touch.
  const reached = new Set(deck.slice(0, 1));
  for (const at of reached) {
    for (const piece of deck) {
      const touch =
        piece[0] <= at[2] && piece[2] >= at[0] && piece[1] <= at[3] && piece[3] >= at[1];
      if (touch && Math.abs(piece[4] - at[4]) <= 0.4) reached.add(piece);
    }
  }
  if (reached.size < deck.length) entry.fail('part of its deck cannot be walked to.');
}

/** Every merchant and rod shop stands in a real area. */
function checkShops({ shops, areas, rarities, rods }: Content, problems: string[]): void {
  if (shops.merchants.length === 0) problems.push('Shops: there is no merchant to sell fish to.');
  if (shops.rodShops.length === 0) problems.push('Shops: there is no rod shop.');
  for (const shop of shops.rodShops) {
    const { name, wares, behind } = shop;
    if (!rods.some((rod) => rod.soldIn === wares && sellsRod(shop, rod))) {
      problems.push(`Shops: "${name}" sells the rods of ${wares}, and there are none.`);
    }
    for (const id of shop.rods ?? []) {
      if (!rods.some((rod) => rod.id === id && rod.soldIn === wares)) {
        problems.push(`Shops: "${name}" sells ${id}, which is not a rod sold in ${wares}.`);
      }
    }
    if (behind !== undefined && !OFFERINGS.some(({ id }) => id === behind)) {
      problems.push(`Shops: "${name}" lies behind ${behind}, which is no door.`);
    }
  }
  for (const [kind, places] of [
    ['merchant', shops.merchants],
    ['rod shop', shops.rodShops],
    ['bait shop', shops.baitShops],
  ] as const) {
    for (const place of places) {
      if (!areas.some((area) => area.id === place.area)) {
        problems.push(`Shops: a ${kind} stands in area ${place.area}, which does not exist.`);
      }
      if (!Number.isFinite(place.x) || !Number.isFinite(place.z)) {
        problems.push(`Shops: a ${kind} in ${place.area} has no proper place.`);
      }
      if (!(place.reach > 0 && place.reach <= 5)) {
        problems.push(`Shops: a ${kind}'s reach must be more than 0 and at most 5 metres.`);
      }
    }
  }
  if (!rarities.some((rarity) => rarity.id === shops.askBeforeSelling)) {
    problems.push(`Shops: askBeforeSelling is ${shops.askBeforeSelling}, which is not a rarity.`);
  }
}

/** Longest line a townsperson says over their head, to fit a bubble on a phone. */
export const LONGEST_GREETING = 32;
/** Longest line in their talk, to fit a few lines in the panel on a phone. */
export const LONGEST_TALK_LINE = 110;

function checkTownsfolk({ townsfolk, areas, quests }: Content, problems: string[]): void {
  if (!(townsfolk.greetReach > 0 && townsfolk.greetReach <= 12)) {
    problems.push('Townsfolk: greetReach must be more than 0 and at most 12 metres.');
  }
  const twice = repeated(townsfolk.people.map((person) => person.id));
  if (twice) problems.push(`Townsfolk: two people are called ${twice}.`);
  for (const person of townsfolk.people) {
    const who = `Townsfolk ${person.id}`;
    if (!/^[a-z][a-z0-9-]*$/.test(person.id)) {
      problems.push(`${who}: the id must be lower-case letters, digits and dashes.`);
    }
    if (!areas.some((area) => area.id === person.area)) {
      problems.push(`${who}: stands in area ${person.area}, which does not exist.`);
    }
    if (![person.x, person.y, person.z, person.turn].every(Number.isFinite)) {
      problems.push(`${who}: has no proper place.`);
    }
    if (!(person.reach > 0 && person.reach < townsfolk.greetReach)) {
      problems.push(`${who}: reach must be more than 0 and less than greetReach.`);
    }
    if (!person.name || person.name.length > LONGEST_NAME) {
      problems.push(`${who}: the name must have 1 to ${LONGEST_NAME} letters.`);
    }
    if (!person.role || person.role.length > LONGEST_NAME) {
      problems.push(`${who}: the role must have 1 to ${LONGEST_NAME} letters.`);
    }
    if (person.gone && !quests.some(({ id }) => id === person.gone)) {
      problems.push(`${who}: is gone after ${person.gone}, which is not a quest.`);
    }
    if (person.later && !quests.some(({ id }) => id === person.later?.quest)) {
      problems.push(`${who}: goes elsewhere after ${person.later.quest}, which is not a quest.`);
    }
    if (!person.greeting || person.greeting.length > LONGEST_GREETING) {
      problems.push(`${who}: the greeting must have 1 to ${LONGEST_GREETING} letters.`);
    }
    if (person.lines.length === 0 || person.lines.length > 6) {
      problems.push(`${who}: must have 1 to 6 lines.`);
    }
    for (const line of person.lines) {
      if (!line || line.length > LONGEST_TALK_LINE) {
        problems.push(`${who}: a line must have 1 to ${LONGEST_TALK_LINE} letters: "${line}".`);
      }
    }
  }
}

/** Longest goal line, to fit across a phone held upright. */
export const LONGEST_GOAL = 48;

function checkGuide({ guide, townsfolk, rods }: Content, problems: string[]): void {
  if (!townsfolk.people.some((person) => person.id === guide.guide)) {
    problems.push(`Guide: the guide ${guide.guide} is not one of the townsfolk.`);
  }
  if (!rods.some((rod) => rod.id === guide.rod)) {
    problems.push(`Guide: the rod ${guide.rod} is not a rod.`);
  }
  if (guide.steps.length === 0) problems.push('Guide: there are no steps.');
  const twice = repeated(guide.steps.map((step) => step.id));
  if (twice) problems.push(`Guide: two steps are called ${twice}.`);
  const rodName = rods.find((rod) => rod.id === guide.rod)?.name ?? '';
  const ids = new Set(guide.steps.map(({ id }) => id));
  const named = [guide.opens, ...Object.entries(guide.ashore).flat()];
  for (const id of [...named, ...guide.steps.flatMap(({ next }) => next ?? [])]) {
    if (!ids.has(id)) problems.push(`Guide: there is no step ${id}.`);
  }
  for (const step of guide.steps) {
    const which = `Guide step ${step.id}`;
    if ((step.doneBy === 'look') !== (step.looks !== undefined)) {
      problems.push(`${which}: looks and doneBy look go together.`);
    }
    if (step.aboard && guide.ashore[step.id] === undefined) {
      problems.push(`${which}: nothing says where it goes on ashore.`);
    }
    if (!GUIDE_DONE_BY.includes(step.doneBy)) {
      problems.push(`${which}: doneBy ${step.doneBy} is not one of ${GUIDE_DONE_BY.join(', ')}.`);
    }
    if (step.marker !== undefined && !GUIDE_MARKERS.includes(step.marker)) {
      problems.push(`${which}: marker ${step.marker} is not one of ${GUIDE_MARKERS.join(', ')}.`);
    }
    for (const [label, goal] of [
      ['goal', step.goal],
      ['ready', step.ready],
    ] as const) {
      if (goal === undefined) continue;
      // The longest it can be once filled in, with up to five digits of coins.
      const filled = goal.replace('{coins}', '99999').replace('{rod}', rodName);
      if (!goal || filled.length > LONGEST_GOAL) {
        problems.push(
          `${which}: the ${label} line must have 1 to ${LONGEST_GOAL} letters once filled in.`,
        );
      }
      if (/\{(?!coins\}|rod\})/.test(goal)) {
        problems.push(`${which}: the ${label} line may hold only {coins} and {rod}.`);
      }
    }
    if (step.doneBy === 'bought' && step.ready === undefined) {
      problems.push(`${which}: a step done by buying the rod needs a ready line.`);
    }
    if (step.lines.length === 0 || step.lines.length > 6) {
      problems.push(`${which}: must have 1 to 6 lines.`);
    }
    for (const line of step.lines) {
      if (!line || line.length > LONGEST_TALK_LINE) {
        problems.push(`${which}: a line must have 1 to ${LONGEST_TALK_LINE} letters: "${line}".`);
      }
    }
  }
}

/** Longest goal line of a quest, which may have a count such as " 12/20" after it. */
export const LONGEST_QUEST_GOAL = 46;
/** Longest name of a button by something in the world. */
const LONGEST_LABEL = 24;
/** How far off to the side a phone held upright still shows something, in metres. */
const SEEN_ON_A_PHONE = 6;

/** Quests, the puzzles in the world, and what people ask for. */
function checkQuests(content: Content, problems: string[]): void {
  const { quests, puzzles, answers, requests, townsfolk, fish, areas, baits, levels, pastFolk } =
    content;
  /** Somebody of the past is there only while the bell rings, so only such a step may end with them. */
  const isThere = (id: string, bell: number | undefined): boolean =>
    isPerson(id) || (bell !== undefined && pastFolk.some((person) => person.id === id));
  const isPerson = (id: string): boolean =>
    [
      ...townsfolk.people,
      ...content.dawdler.people,
      ...content.raftmarket.people,
      ...content.drift.people,
    ].some((person) => person.id === id);
  const twice = repeated(quests.map((quest) => quest.id));
  if (twice) problems.push(`Quests: two quests are called ${twice}.`);
  const twiceName = repeated(quests.map((quest) => quest.name));
  if (twiceName) problems.push(`Quests: two quests are both named ${twiceName}.`);
  const checkBait = (entry: Entry, bait: { id: string; count: number } | undefined): void => {
    if (!bait) return;
    if (!baits.some(({ id }) => id === bait.id)) entry.fail(`${show(bait.id)} is not a bait.`);
    entry.whole('the count of bait', bait.count, 1, 100);
  };
  const checkLines = (entry: Entry, label: string, lines: readonly string[]): void => {
    if (lines.length === 0 || lines.length > 6) entry.fail(`${label} must have 1 to 6 lines.`);
    for (const line of lines) entry.text(label, line, LONGEST_TALK_LINE);
  };

  const checkTask = (entry: Entry, where: string, task: QuestTask): void => {
    switch (task.by) {
      case 'talk':
      case 'bring':
        if (!isThere(task.person, task.bell)) {
          entry.fail(`${task.person} is not one of the townsfolk.`);
        }
        checkLines(entry, `the lines of ${where}`, task.lines);
        if (task.by === 'talk') {
          if (task.coins !== undefined) entry.whole('coins', task.coins, 1, 1_000_000);
          if (task.replies) checkReplies(entry, `the lines of ${where}`, task.replies);
          break;
        }
        entry.whole('the count of fish', task.count, 1, 20);
        if (!fish.some(({ id }) => id === task.fish)) entry.fail(`${task.fish} is not a fish.`);
        break;
      case 'catch': {
        entry.whole('the count of fish', task.count, 1, 100);
        if (task.fish !== undefined && !fish.some(({ id }) => id === task.fish)) {
          entry.fail(`${task.fish} is not a fish.`);
        }
        const { rod } = task;
        if (rod !== undefined && !content.rods.some(({ id }) => id === rod)) {
          entry.fail(`${show(rod)} is not a rod.`);
        }
        const area = areas.find(({ id }) => id === task.area);
        if (task.habitat !== undefined && !area?.habitats.some(({ id }) => id === task.habitat)) {
          entry.fail(`${task.habitat} is not a water of its area.`);
        }
        break;
      }
      case 'find': {
        entry.text('the label', task.label, LONGEST_LABEL);
        entry.range('reach', task.reach, 0.5, 5);
        if (task.spots.length === 0) entry.fail('there is nothing to find.');
        for (const { id, tells } of task.spots) {
          entry.id('the id of a spot', id);
          if (tells) checkLines(entry, `what is read at ${show(id)}`, tells);
        }
        if (task.reads) checkLines(entry, `what is read in ${where}`, task.reads);
        break;
      }
      case 'visit': {
        entry.range('reach', task.reach, 0.5, 20);
        if (task.reads) checkLines(entry, `what is read in ${where}`, task.reads);
        if (!task.sight) break;
        const { kind, x, y, z } = task.sight;
        entry.oneOf('the kind of its sight', kind, QUEST_SIGHTS);
        entry.range('the height of its sight', y, 0, 30);
        const away = Math.hypot(x - task.x, z - task.z);
        entry.range('the distance to its sight', away, 0, SEEN_ON_A_PHONE);
        break;
      }
      case 'ride': {
        const who = townsfolk.people.find(({ id }) => id === task.person);
        if (!who) entry.fail(`${task.person} is not one of the townsfolk.`);
        else if (!who.travels && !who.called) entry.fail(`${task.person} does not travel.`);
        entry.range('the reach of its end', task.to.reach, 6, 24);
        const way = Math.hypot(task.to.x - task.from.x, task.to.z - task.from.z);
        entry.range('the length of its way', way, 30, 3_000);
        entry.text('the goal line aboard', task.aboard, LONGEST_QUEST_GOAL);
        checkLines(
          entry,
          'what is said on the way',
          task.says.map(({ line }) => line),
        );
        if (task.says.some(({ at }, i, all) => at < (all[i - 1]?.at ?? 0) || at >= 1)) {
          entry.fail('what is said on the way must be in its order, before the end.');
        }
        if (task.fast)
          entry.text('what is said when it goes too fast', task.fast, LONGEST_TALK_LINE);
        if (task.reads) checkLines(entry, `what is read in ${where}`, task.reads);
        break;
      }
      case 'lead': {
        entry.text('the name of what is led', task.name, LONGEST_NAME);
        entry.text('the label of its button', task.label, 24);
        entry.text('the goal line on the way', task.along, LONGEST_QUEST_GOAL);
        entry.range('the reach of its end', task.to.reach, 1, 6);
        const way = Math.hypot(task.to.x - task.from.x, task.to.z - task.from.z);
        entry.range('the length of its way', way, 10, 120);
        checkLines(
          entry,
          'what is said on the way',
          task.says.map(({ line }) => line),
        );
        if (task.says.some(({ at }, i, all) => at < (all[i - 1]?.at ?? 0) || at >= 1)) {
          entry.fail('what is said on the way must be in its order, before the end.');
        }
        entry.text('what is read once it is wet', task.wet, LONGEST_TALK_LINE);
        if (task.reads) checkLines(entry, `what is read in ${where}`, task.reads);
        break;
      }
      case 'shelter':
        entry.whole('the count of tired animals', task.count, 1, content.hunts.hunts.length);
        break;
      case 'post':
        entry.range('reach', task.reach, 0.8, 4);
        break;
      case 'net':
        entry.whole('the count of moths', task.count, 1, 50);
        break;
      case 'dive':
        entry.whole('the count of fish brought up', task.count, 1, 6);
        break;
      case 'sail':
      case 'lull':
      case 'lamps':
        break;
      case 'rains':
        entry.whole('the count of rains', task.count, 1, content.temple.rains.length);
        break;
      case 'ring':
        entry.whole('the count of evenings', task.count, 1, content.daylight.evenings.title);
        break;
      case 'act':
        entry.whole('how often', task.count, 1, 20);
        break;
      case 'walk':
      case 'cloud':
        break;
      case 'snatch':
        entry.whole('what is snatched', task.count, 1, mostHooks(content));
        break;
      case 'pour':
        entry.whole('the jugs of a pour', task.water, 2, content.pour.whole);
        break;
      case 'song':
        if (
          !content.choir.song.pools.length ||
          !content.insides.some(({ rooms }) => rooms.some(({ id }) => id === task.room))
        ) {
          entry.fail(`${task.room} is no room.`);
        }
        entry.whole('how often', task.count, 1, 6);
        break;
      case 'storm':
        entry.oneOf('what the storm is asked for', task.what, STORM_DEEDS);
        entry.whole('how often', task.count, 1, 30);
        break;
      case 'trial':
        checkTrial(entry, task, content);
        break;
      case 'solve':
        if (!puzzles.some(({ id }) => id === task.puzzle)) {
          entry.fail(`${show(task.puzzle)} is not a puzzle.`);
        }
        break;
      case 'persuade':
        if (!isPerson(task.person)) entry.fail(`${task.person} is not one of the townsfolk.`);
        checkLines(entry, `the lines of ${where}`, task.lines);
        break;
      case 'show':
        if (!isPerson(task.person)) entry.fail(`${task.person} is not one of the townsfolk.`);
        checkLines(entry, `the lines of ${where}`, task.lines);
        entry.text('what is said of another fish', task.wrong, LONGEST_TALK_LINE);
        checkSomeFish(entry, 'the fish to show', task.wants, content);
        break;
      case 'wait':
        entry.whole('days', task.days, 1, 14);
        break;
      case 'emote':
        entry.range('reach', task.reach, 0.5, 8);
        if (!content.social.emotes.some(({ id }) => id === task.emote)) {
          entry.fail(`${show(task.emote)} is not an emote.`);
        }
        if (task.reads) checkLines(entry, `what is read in ${where}`, task.reads);
        break;
      case 'still':
        entry.range('reach', task.reach, 0.5, 20);
        // Longer is no longer a moment.
        entry.whole('seconds', task.seconds, 5, 110);
        if (task.reads) checkLines(entry, `what is read in ${where}`, task.reads);
        break;
      case 'gather': {
        if (task.parts.length < 2 || task.parts.length > 8) {
          entry.fail(`${where} must have 2 to 8 parts.`);
        }
        const people = task.parts.flatMap((part) =>
          'person' in part.task ? [part.task.person] : [],
        );
        const again = repeated(task.parts.map(({ id }) => id)) ?? repeated(people);
        if (again !== undefined) entry.fail(`two parts of ${where} are for ${show(again)}.`);
        for (const part of task.parts) {
          entry.id('the id of a part', part.id);
          entry.text(`the goal of ${show(part.id)}`, part.goal, LONGEST_QUEST_GOAL);
          checkTask(entry, `the part ${show(part.id)}`, part.task);
        }
        break;
      }
    }
  };

  quests.forEach((quest, index) => {
    const entry = new Entry(`Quest ${show(quest.id)}`, problems);
    entry.id('id', quest.id);
    entry.text('name', quest.name, LONGEST_NAME);
    entry.oneOf('kind', quest.kind, QUEST_KINDS);
    if (!isPerson(quest.giver)) entry.fail(`its giver ${quest.giver} is not one of the townsfolk.`);
    checkLines(entry, 'ask', quest.ask);
    if (quest.soon !== undefined) {
      entry.text('what is said before it', quest.soon, LONGEST_TALK_LINE);
      if (!quest.needs) entry.fail('it has a line for before it, but needs nothing first.');
    }
    if (quest.replies) checkReplies(entry, 'its offer', quest.replies);
    if (quest.no !== undefined) entry.text('what is said to a no', quest.no, LONGEST_TALK_LINE);
    if (quest.off !== undefined) {
      entry.text('what is called after them', quest.off, LONGEST_GREETING);
    }
    if (quest.needs?.level !== undefined)
      entry.whole('needs.level', quest.needs.level, 2, levels.cap);
    for (const before of quest.needs?.quests ?? []) {
      // Only quests higher up the list, so that none can wait for itself.
      if (!quests.slice(0, index).some(({ id }) => id === before)) {
        entry.fail(`it needs ${show(before)}, which is not a quest before it in the list.`);
      }
    }
    const { visited } = quest.needs ?? {};
    const { places, districts, wanderers } = content.sea;
    const known = [...[...places, ...districts].map(({ id }) => id), ...wanderers];
    if (visited !== undefined && !known.includes(visited)) {
      entry.fail(`needs.visited is ${show(visited)}, which is no place in the sea.`);
    }
    entry.whole('prize.coins', quest.prize.coins, 0, 1_000_000);
    entry.whole('prize.xp', quest.prize.xp, 0, 1_000_000);
    checkBait(entry, quest.prize.bait);
    const { rod, trap } = quest.prize;
    if (trap !== undefined && !content.traps.kinds.some(({ id }) => id === trap)) {
      entry.fail(`its trap ${show(trap)} is no kind of trap.`);
    }
    if (rod !== undefined && content.rods.find(({ id }) => id === rod)?.path !== 'quest') {
      entry.fail(`its rod ${show(rod)} must be one on the quest path.`);
    }

    if (quest.keepsFrom !== undefined) {
      entry.whole('the step it is kept from', quest.keepsFrom, 1, quest.steps.length - 1);
    }
    const last = quest.steps.at(-1)?.task;
    // A riddle keeps to itself where it ends.
    const beside =
      last?.by === 'talk' ||
      last?.by === 'bring' ||
      last?.by === 'show' ||
      last?.by === 'persuade' ||
      last?.by === 'trial';
    if (!beside && quest.kind !== 'riddle') {
      entry.fail('its last step must end beside a person, who gives the prize.');
    }
    // The page knows a thing in the world by its quest and its spot, whatever the step.
    const spots = quest.steps.flatMap(({ task }) => (task.by === 'find' ? task.spots : []));
    const same = repeated(spots.map(({ id }) => id));
    if (same !== undefined) entry.fail(`two of its spots are called ${show(same)}.`);
    quest.steps.forEach((step, at) => {
      const { task } = step;
      entry.text(`the goal of step ${at + 1}`, step.goal, LONGEST_QUEST_GOAL);
      if (step.waiting !== undefined) {
        entry.text(`what is said during step ${at + 1}`, step.waiting, LONGEST_TALK_LINE);
      }
      // A step the giver ends needs no other word from them.
      const endsHere =
        (task.by === 'talk' ||
          task.by === 'bring' ||
          task.by === 'show' ||
          task.by === 'persuade' ||
          task.by === 'trial') &&
        task.person === quest.giver;
      if (!endsHere && step.waiting === undefined) {
        entry.fail(`step ${at + 1} must say what the giver answers meanwhile.`);
      }
      if ('bell' in task && task.bell !== undefined) {
        entry.range('the second of the bell', task.bell, 0, content.bell.rings - 20);
      }
      for (const { person } of step.stands ?? []) {
        const who = townsfolk.people.find(({ id }) => id === person);
        if (!who?.travels && !who?.called)
          entry.fail(`${person} is put elsewhere, but does not travel.`);
      }
      checkTask(entry, `step ${at + 1}`, task);
    });
  });

  for (const puzzle of puzzles) {
    const entry = new Entry(`Puzzle ${show(puzzle.id)}`, problems);
    entry.id('id', puzzle.id);
    entry.text('label', puzzle.label, LONGEST_LABEL);
    entry.range('reach', puzzle.reach, 0.5, 5);
    if (puzzle.pieces.length < 2) entry.fail('it needs at least two pieces.');
    if (
      !quests.some(({ steps }) =>
        steps.some(({ task }) => task.by === 'solve' && task.puzzle === puzzle.id),
      )
    ) {
      entry.fail('no quest asks for it.');
    }
    const answer = answers[puzzle.id]?.pieces;
    if (answer?.length !== puzzle.pieces.length) {
      entry.fail('its answer must say something of every piece.');
    } else if (puzzle.kind === 'order') {
      if (new Set(answer).size !== answer.length || answer.some((at) => !puzzle.pieces[at])) {
        entry.fail('its answer must name each piece once.');
      }
    } else {
      for (const face of answer) entry.whole('a face in its answer', face, 0, 7);
      for (const { turn = 0 } of puzzle.pieces) entry.whole('the turn of a piece', turn, 0, 7);
      if (puzzle.pieces.some(({ turn = 0 }, at) => turn === answer[at])) {
        entry.fail('every piece must begin turned the wrong way.');
      }
    }
  }

  for (const { id, label, quest, reach } of content.passages) {
    const entry = new Entry(`Passage ${show(id)}`, problems);
    entry.id('id', id);
    entry.text('label', label, LONGEST_LABEL);
    entry.range('reach', reach, 0.5, 5);
    if (!quests.some((one) => one.id === quest)) entry.fail(`${show(quest)} is not a quest.`);
  }

  const twicePlace = repeated(content.hidden.map(({ id }) => id));
  if (twicePlace) problems.push(`Hidden places: two are called ${twicePlace}.`);
  for (const place of content.hidden) {
    const entry = new Entry(`Hidden place ${show(place.id)}`, problems);
    entry.id('id', place.id);
    entry.text('name', place.name, LONGEST_NAME);
    entry.text('hint', place.hint, LONGEST_HINT);
    entry.range('reach', place.reach, 0.5, 5);
    if (place.label !== undefined) entry.text('label', place.label, LONGEST_LABEL);
    if (place.hours) {
      entry.range('hours.from', place.hours.from, 0, 24);
      entry.range('hours.to', place.hours.to, place.hours.from + 0.5, 24);
      entry.text('hours.else', place.hours.else, LONGEST_TALK_LINE);
    }
    if (place.low) {
      const { cap, steps } = place.low;
      if (!CAPS.caps.some(({ id }) => id === cap)) entry.fail(`${show(cap)} is no cap that sinks.`);
      entry.whole('low.steps', steps, 1, CAPS.most);
      entry.text('low.else', place.low.else, LONGEST_TALK_LINE);
    }
    if (place.shows && !place.hours) entry.fail('it shows something, but at no hour.');
    if (place.leads && place.label === undefined) entry.fail('it leads on, but has no button.');
    checkLines(entry, 'what is read there', place.lines);
    const { places, districts, wanderers } = content.sea;
    if (
      ![...places, ...districts].some(({ id }) => id === place.island) &&
      !wanderers.includes(place.island)
    ) {
      entry.fail(`${show(place.island)} is no place in the sea.`);
    }
    if (place.on !== undefined && place.on !== content.drift.id) {
      entry.fail(`${show(place.on)} carries no hidden place.`);
    }
    if (place.prize) {
      entry.whole('prize.coins', place.prize.coins, 0, 1_000_000);
      entry.whole('prize.xp', place.prize.xp, 0, 1_000_000);
      checkBait(entry, place.prize.bait);
    }
  }
  for (const title of content.titles) {
    const entry = new Entry(`Title ${show(title.id)}`, problems);
    entry.id('id', title.id);
    entry.text('name', title.name, LONGEST_NAME);
    checkEarn(entry, title.earn, content);
  }

  const asked = new Entry('Requests', problems);
  asked.whole('pays', requests.pays, 1, 5);
  for (const [rarity, coins] of Object.entries(requests.least)) {
    asked.oneOf('a rarity in least', rarity, RARITY_IDS);
    asked.whole(`least.${rarity}`, coins, 1, 10_000);
  }
  asked.whole('shows', requests.shows, 1, 5);
  asked.whole('gift.every', requests.gift.every, 1, 100);
  checkBait(asked, requests.gift.bait);
  if (requests.rungs[0]?.from !== 0) asked.fail('the first rung must be from 0.');
  for (const { person, area, ask, thanks } of requests.people) {
    if (!isPerson(person)) asked.fail(`${person} is not one of the townsfolk.`);
    checkLines(asked, `what ${person} asks`, ask);
    checkLines(asked, `the thanks of ${person}`, thanks);
    for (const { from, rarities } of requests.rungs) {
      const fits = fish.filter((one) => one.area === area && rarities.includes(one.rarity));
      if (fits.length < requests.shows)
        asked.fail(`${person} has too few fish to ask for from ${from}.`);
    }
  }

  checkCrews(content, problems, checkTask);
}
