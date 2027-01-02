import { BONES } from './bones.ts';
import { CLAMS } from './clams.ts';
import { DRINKS } from './drinks.ts';
import { Entry, repeated } from './entry.ts';
import { FEN_OPEN } from './fenGear.ts';
import { allMoments, type GearGives } from './gearTypes.ts';
import { GEMS } from './gems.ts';
import type { RodMoment } from './momentTypes.ts';
import type { Content, Earn } from './types.ts';

/** The checks of what gear gives and what a player gathers. `validate.ts` runs them with the rest. */
export function checkGear(content: Content, problems: string[]): void {
  checkStock(content, problems);
  checkRecipes(content, problems);
  checkTraps(content, problems);
  const giving = [
    ...content.rods.map(({ id, gives, stats }) => ({
      name: `Rod "${id}"`,
      gives,
      luck: stats.luck,
    })),
    ...content.charms.map(({ id, gives }) => ({ name: `Charm "${id}"`, gives, luck: 0 })),
  ];
  for (const { name, gives, luck } of giving) {
    if (gives) checkGives(new Entry(name, problems), gives, content);
    if (gives) checkMoods(new Entry(name, problems), gives, luck);
  }
}

const LONGEST_NAME = 24;
const LONGEST_DESCRIPTION = 90;

// ---------------------------------------------------------------- what gear gives

/** The least and most each thing gear gives may be. 1 or 0 changes nothing, so it is never written. */
const LIMITS = {
  strength: [1.1, 20],
  heavier: [0.5, 3],
  giants: [1.1, 4],
  coats: [1.1, 3],
  shiny: [1.1, 3],
  blessed: [1.1, 3],
  xp: [0.5, 2],
  second: [0.01, 0.25],
  follows: [0.05, 0.25],
  again: [0.01, 0.25],
  knock: [1.1, 4],
  nap: [0.5, 3],
  stands: [0.2, 1],
  swaps: [1.5, 5],
  spares: [1, 3],
  parts: [1.1, 2],
  // More would fill the pouch: relics are what the altar lives on.
  relics: [1.1, 2],
  // Longer, and nobody would look at the bobber any more.
  hook: [1.1, 2],
  tinies: [1.1, 10],
  asked: [1.1, 2.5],
  mastery: [2, 2],
  outOfHours: [1.1, 2],
  shoal: [0.2, 0.6],
  stir: [1.1, 2],
  plumb: [0.3, 0.9],
  hauls: [2, 2],
  asks: [3, 8],
} as const;
const REEL_LIMITS = { fill: [0.5, 2], start: [0.01, 0.3], drain: [0.3, 1], slack: [1, 3] } as const;

/** What a rod, a charm or an enchant gives: every number within its limits, and nothing empty. */
export function checkGives(
  entry: Entry,
  gives: GearGives,
  { variants, areas }: Pick<Content, 'variants' | 'areas'>,
): void {
  if (Object.keys(gives).length === 0) entry.fail('gives nothing.');
  if (gives.brick) {
    entry.range('gives.brick.wide', gives.brick.wide, 1.1, 2);
    entry.range('gives.brick.slow', gives.brick.slow, 0.4, 0.95);
  }
  if (gives.splice) {
    entry.range('gives.splice.seconds', gives.splice.seconds, 4, 12);
    entry.range('gives.splice.start', gives.splice.start, 0.05, 0.3);
  }
  if (gives.pieces) {
    entry.whole('gives.pieces', gives.pieces.length, 3, 7);
    for (const piece of gives.pieces) checkGives(entry, piece.gives, { variants, areas });
  }
  for (const [name, [least, most]] of Object.entries(LIMITS)) {
    const value = gives[name as keyof typeof LIMITS];
    if (value !== undefined) entry.range(`gives.${name}`, value, least, most);
  }
  for (const [name, [least, most]] of Object.entries(REEL_LIMITS)) {
    const value = gives.reel?.[name as keyof typeof REEL_LIMITS];
    if (value !== undefined) entry.range(`gives.reel.${name}`, value, least, most);
  }
  if (gives.frost) {
    const { area, coat, seconds, melts, quick } = gives.frost;
    if (!areas.some(({ id }) => id === area)) entry.fail(`its frost is of no area: ${area}.`);
    if (!variants.coats.some(({ id }) => id === coat)) entry.fail(`its frost is no coat: ${coat}.`);
    entry.range('gives.frost.seconds', seconds, 2, 15);
    entry.range('gives.frost.melts', melts, 0.5, 4);
    entry.range('gives.frost.quick', quick, 0, 0.5);
  }
  if (gives.strike) {
    entry.range('gives.strike.chance', gives.strike.chance, 0.05, 1);
    // A share of the fight would make the longest fights, for the rarest fish, the shortest.
    entry.range('gives.strike.seconds', gives.strike.seconds, 0.2, 1);
  }
  if (gives.hold) {
    entry.range('gives.hold.chance', gives.hold.chance, 0.05, 0.6);
    entry.range('gives.hold.seconds', gives.hold.seconds, 0.5, 3);
  }
  if (gives.breathes) {
    // Below 1 it would be a worse bar than the rod's own.
    entry.range('gives.breathes.wide', gives.breathes.wide, 1.1, 1.5);
    entry.range('gives.breathes.narrows', gives.breathes.narrows, 1, 8);
    entry.range('gives.breathes.swells', gives.breathes.swells, 0.3, 3);
  }
  if (gives.recalls) {
    const { chance, of } = gives.recalls;
    entry.range('gives.recalls.chance', chance, 0.01, 0.15);
    // A legendary fish or more is met, and not remembered.
    if (of.length === 0 || of.some((one) => !['uncommon', 'rare', 'epic'].includes(one))) {
      entry.fail('gives.recalls.of may bring back no fish rarer than an epic one');
    }
  }
  if (gives.glints) {
    const { every, stays, seconds } = gives.glints;
    entry.range('gives.glints.every', every, 2, 8);
    entry.range('gives.glints.stays', stays, 0.8, every);
    entry.range('gives.glints.seconds', seconds, 0.1, 1);
  }
  if (gives.peg) {
    entry.range('gives.peg.at', gives.peg.at, 0.25, 0.75);
    entry.range('gives.peg.dart', gives.peg.dart, 0.2, 1.5);
    entry.range('gives.peg.stops', gives.peg.stops, 0.4, 2);
    entry.whole('gives.peg.times', gives.peg.times, 1, 5);
  }
  if (gives.ends) {
    entry.range('gives.ends.within', gives.ends.within, 0.1, 0.3);
    entry.range('gives.ends.drain', gives.ends.drain, 0.3, 0.9);
  }
  if (gives.coat) {
    const coats = variants.coats.map(({ id }) => id);
    entry.oneOf('gives.coat.id', gives.coat.id, coats);
    entry.range('gives.coat.chance', gives.coat.chance, 0.01, 0.2);
  }
  if (gives.bait) {
    entry.range('gives.bait.kept', gives.bait.kept, 0, 0.5);
    entry.range('gives.bait.stronger', gives.bait.stronger, 1, 1.5);
  }
  checkAbility(entry, gives, { variants, areas });
  const { when } = gives;
  if (when && !when.time && !when.weather && !when.area) {
    entry.fail('gives.when never says when.');
  }
  if (when?.area) {
    const ids = areas.map(({ id }) => id);
    entry.oneOf('gives.when.area', when.area, ids);
  }
}

/** What a rod can do of its own in the fight and after it. Each stays small: help, never a fight that wins itself. */
function checkAbility(
  entry: Entry,
  {
    beat,
    heat,
    hearts,
    falls,
    helper,
    seventh,
    home,
    byBait,
    grows,
    leaves,
    lends,
    sprouts,
    chill,
    cup,
    tow,
    company,
    waters,
    chord,
    rings,
    refrain,
    encore,
    returns,
    inCold,
    hearth,
    moments,
    forms,
    parcels,
    seasons,
    wakes,
    hand,
    copies,
    gifts,
    finds,
    tank,
    perfect,
    drinks,
    half,
  }: GearGives,
  content: Pick<Content, 'variants' | 'areas'>,
): void {
  const coats = content.variants.coats.map(({ id }) => id);
  if (beat) {
    entry.range('gives.beat.every', beat.every, 1.5, 6);
    entry.range('gives.beat.window', beat.window, 0.08, 0.25);
    // Whoever never misses one is through a fight a third sooner, and no more.
    if (beat.once) {
      entry.range('gives.beat.seconds', beat.seconds, 0, 1);
      entry.range('gives.beat.sleeps', beat.sleeps ?? 0, 1, 4);
    } else {
      entry.range('gives.beat.seconds', beat.seconds, 0.2, beat.every / 2);
      if (beat.sleeps) entry.fail('only a beat that comes once may send a fish to sleep.');
    }
  }
  if (heat) {
    entry.range('gives.heat.seconds', heat.seconds, 1, 6);
    entry.whole('gives.heat.most', heat.most, 1, 5);
    entry.range('gives.heat.fill', heat.fill * heat.most, 0.02, 0.3);
  }
  if (hearts) {
    entry.whole('gives.hearts.most', hearts.most, 1, 5);
    entry.range('gives.hearts.back', hearts.back, 0.1, 0.4);
  }
  if (chill) {
    entry.whole('gives.chill.seconds', chill.seconds, 20, 600);
    entry.whole('gives.chill.most', chill.most, 1, 5);
    for (const [stat, value] of Object.entries(chill.each)) {
      entry.range(`gives.chill.each.${stat}`, value * chill.most, 1, 100);
    }
  }
  if (tow) {
    if (tow.weather.length === 0) entry.fail('gives.tow never says in which weather.');
    entry.range('gives.tow.seconds', tow.seconds, 0.5, 3);
    entry.range('gives.tow.start', tow.start, 0.02, 0.2);
  }
  if (company) {
    entry.range('gives.company.each', company.each, 0.01, 0.06);
    entry.whole('gives.company.most', company.most, 1, 6);
    entry.range('gives.company.radius', company.radius, 2, 12);
  }
  if (waters) {
    entry.range('gives.waters.chance', waters.chance, 0.1, 0.5);
    entry.range('gives.waters.metres', waters.metres, 5, 80);
  }
  if (chord) {
    entry.whole('gives.chord.every', chord.every, 5, 20);
    entry.oneOf('gives.chord.coat', chord.coat, coats);
    if (helper || seventh || leaves || chill)
      entry.fail('counts for a chord and for something else.');
  }
  if (rings) {
    entry.range('gives.rings.share', rings.share, 0.25, 1);
    entry.range('gives.rings.strength', rings.strength, 1, 3);
    for (const id of rings.areas) {
      if (!content.areas.some((area) => area.id === id)) entry.fail(`a ring is of no area: ${id}.`);
    }
    for (const value of Object.values(rings.each)) {
      if (value <= 0) entry.fail('a ring makes it worse.');
    }
  }
  if (refrain !== undefined) entry.range('gives.refrain', refrain, 1.5, 4);
  if (encore) {
    entry.whole('gives.encore.every', encore.every, 3, 12);
    entry.range('gives.encore.wait', encore.wait, 0.1, 0.9);
    if (helper || seventh || leaves || chill || chord)
      entry.fail('counts for an encore and for something else.');
  }
  if (returns !== undefined) entry.range('gives.returns', returns, 0.1, 0.5);
  if ([refrain, returns, sprouts].filter((one) => one !== undefined).length > 1)
    entry.fail('remembers fish for two things at once.');
  if (inCold) checkGives(entry, inCold, content);
  if (hearth) {
    entry.range('gives.hearth.wait', hearth.wait, 0.85, 0.99);
    entry.range('gives.hearth.radius', hearth.radius, 2, 12);
  }
  if (lends && !lends.time && !lends.weather) entry.fail('gives.lends lends nothing.');
  if (sprouts) {
    entry.range('gives.sprouts.lure', sprouts.lure, 1, 12);
    entry.whole('gives.sprouts.most', sprouts.most, 2, 8);
  }
  if (cup) {
    entry.whole('gives.cup.fish', cup.fish, 2, 12);
    entry.range('gives.cup.heavier', cup.heavier, 1.2, 3);
    if (grows) entry.fail('a cup cannot grow as well: both count its meals.');
  }
  if (falls) {
    entry.whole('gives.falls.most', falls.most, 1, 5);
    entry.range('gives.falls.start', falls.start * falls.most, 0.05, 0.35);
  }
  if (home) {
    entry.oneOf('gives.home.coat', home.coat, coats);
    entry.range('gives.home.chance', home.chance, 0.05, 0.5);
    if (!content.areas.some(({ id }) => id === home.area)) entry.fail('gives.home is nowhere.');
  }
  if (seventh) {
    entry.whole('gives.seventh.every', seventh.every, 5, 12);
    if (helper) entry.fail('counts its fish for a helper and for itself: both are its turns.');
  }
  if (helper) {
    entry.whole('gives.helper.every', helper.every, 4, 20);
    entry.text('gives.helper.who', helper.who, LONGEST_NAME);
  }
  if (byBait) {
    for (const [name, gives] of Object.entries(byBait)) {
      if (gives.byBait || gives.grows) entry.fail(`its gift for ${name} bait gives another gift.`);
      checkGives(entry, gives, content);
    }
  }
  if (grows) {
    entry.oneOf('gives.grows.coat', grows.coat, coats);
    let last = 0;
    for (const { meals, name, gives } of grows.steps) {
      entry.whole('gives.grows.meals', meals, last + 1, 100);
      entry.text('gives.grows.name', name, LONGEST_NAME);
      // It only ever grows: nobody's rod gets worse by feeding it.
      for (const value of Object.values(gives.stats ?? {})) {
        if (value <= 0) entry.fail(`it gets worse at ${meals} meals.`);
      }
      checkGives(entry, gives, content);
      last = meals;
    }
  }
  if (hand) {
    entry.range('gives.hand.chance', hand.chance, 0.05, 0.35);
    entry.whole('gives.hand.most', hand.most, 1, 5);
    entry.text('gives.hand.who', hand.who, LONGEST_NAME);
    entry.whole('gives.hand.ship.clean', hand.ship.clean, 3, 10);
    // Two are twice the luck, and what is temporary may never come to more.
    entry.whole('gives.hand.ship.looks', hand.ship.looks, 2, 2);
    if (!moments?.some(({ kind }) => kind === 'hand')) entry.fail('its hand never snatches.');
    // Both count in what a rod keeps of its meals and its turns.
    if (helper || seventh || leaves || chill || chord || cup || grows)
      entry.fail('counts for a hand and for something else.');
  }
  if (drinks) {
    entry.range('gives.drinks.chance', drinks.chance, 0.05, 0.25);
    entry.whole('gives.drinks.of.length', drinks.of.length, 2, 8);
    for (const id of drinks.of) {
      if (!DRINKS.some((one) => one.id === id && one.byRod)) entry.fail(`pours ${id}, no drink.`);
    }
  }
  if (copies) {
    entry.whole('gives.copies.every', copies.every, 3, 12);
    entry.range('gives.copies.radius', copies.radius, 3, 40);
    if (helper || seventh || leaves || chill || chord || hand)
      entry.fail('counts for a copy and for something else.');
  }
  if (gifts) {
    entry.whole('gives.gifts.every', gifts.every, 4, 12);
    entry.range('gives.gifts.radius', gifts.radius, 3, 40);
    entry.whole('gives.gifts.most', gifts.most, 1, 6);
  }
  if (finds) {
    entry.whole('gives.finds.every', finds.every, 5, 20);
    entry.range('gives.finds.bottle', finds.bottle, 0, 0.4);
    entry.range('gives.finds.chest', finds.chest, 0, 0.15);
    for (const [from, { least, most }] of Object.entries(finds.coins)) {
      entry.whole(`gives.finds.coins.${from}.least`, least, 1, most);
      entry.whole(`gives.finds.coins.${from}.most`, most, 1, 3_000);
    }
  }
  const steam = moments?.find(({ kind }) => kind === 'steam');
  if ((tank === undefined) !== (steam === undefined)) {
    entry.fail('has a tank without steam, or steam without a tank.');
  }
  if (tank) {
    entry.whole('gives.tank.every', tank.every, 5, 20);
    entry.range('gives.tank.wait', tank.wait, 0.4, 1);
    entry.range('gives.tank.heavier', tank.heavier, 1, 1.4);
  }
  if ([copies, gifts, finds, tank].filter(Boolean).length > 1) {
    entry.fail('counts its catches for more than one thing.');
  }
  if (perfect) {
    checkGives(entry, perfect, content);
    // The page plays the reel by what the rod always gives: a cast may change who comes, and not the fight.
    if (Object.keys(perfect.stats ?? {}).some((stat) => stat !== 'lure' && stat !== 'luck')) {
      entry.fail('changes the fight after a perfect cast.');
    }
  }
  if (half) {
    entry.range('gives.half.radius', half.radius, 3, 40);
    for (const gives of [half.near, half.whole]) {
      if (Object.values(gives.stats ?? {}).some((by) => by <= 0)) entry.fail('company harms it.');
      checkGives(entry, gives, content);
    }
  }
  if (parcels) {
    entry.whole('gives.parcels.every', parcels.every, 5, 20);
    entry.range('gives.parcels.stays', parcels.stays, 60, 600);
    entry.whole('gives.parcels.coins.least', parcels.coins.least, 1, parcels.coins.most);
    entry.whole('gives.parcels.coins.most', parcels.coins.most, 1, 3_000);
    if (finds || tank || copies || gifts) entry.fail('counts its catches for more than one thing.');
  }
  for (const { name, gives: own } of Object.values(seasons ?? {})) {
    entry.text('gives.seasons.name', name, LONGEST_NAME);
    for (const by of Object.values(own.stats ?? {})) {
      if (by < 0) entry.fail(`has a season that harms it: ${name}.`);
    }
    if (own.moments?.length !== 1) entry.fail(`has nothing to show in one season: ${name}.`);
  }
  if (wakes) {
    checkGives(entry, wakes.gives, content);
    // It sleeps for nearly all of its days, and then it may be more than any other for a while.
    entry.range('gives.wakes.heavier', wakes.gives.heavier ?? 1, 1, 1.6);
  }
  const seen = allMoments({
    ...(moments && { moments }),
    ...(forms && { forms }),
    ...(seasons && { seasons }),
  });
  for (const [i, moment] of seen.entries()) checkMoment(entry, moment, `gives.moments.${i}`);
  if (new Set(seen.map(({ kind }) => kind)).size !== seen.length) {
    entry.fail('has two moments of one kind.');
  }
  if (leaves) {
    entry.whole('gives.leaves.every', leaves.every, 1, 20);
    entry.range('gives.leaves.seconds', leaves.seconds, 20, 180);
    entry.range('gives.leaves.radius', leaves.radius, 1.5, leaves.of === 'storm' ? 16 : 6);
    if (leaves.luck !== undefined) entry.range('gives.leaves.luck', leaves.luck, 1.05, 1.4);
    entry.range('gives.leaves.wait', leaves.wait, 0.7, 0.95);
    if (leaves.coat) {
      entry.oneOf('gives.leaves.coat.id', leaves.coat.id, coats);
      entry.range('gives.leaves.coat.chance', leaves.coat.chance, 0.01, 0.1);
    }
  }
}

/** What a rod of two forms is, what it stakes and what it dreams. */
function checkMoods(entry: Entry, { forms, risk, dreams, luckier }: GearGives, luck: number): void {
  if (forms) {
    const hours = forms.flatMap(({ times }) => times);
    if (forms.length !== 2 || hours.length !== 4 || new Set(hours).size !== 4) {
      entry.fail('has forms that do not share out the hours of the day between two of them.');
    }
  }
  if (risk) {
    entry.whole('gives.risk.most', risk.most, 2, 8);
    entry.range('gives.risk.heavier', risk.heavier, 1, 1.15);
    const control = (risk.each.control ?? 0) * risk.most;
    if (control >= 0 || control < -30) entry.fail('risks no bar, or all of it.');
    // What it wins is the rod's own, and still never more than half as much again.
    if ((risk.each.luck ?? 0) * risk.most > luck / 2) entry.fail('wins too much luck.');
  }
  if (dreams) {
    entry.whole('gives.dreams.length', dreams.length, 3, 8);
    for (const { id, of, gives } of dreams) {
      entry.text(`gives.dreams.${id}`, of, 44);
      const own = [...Object.values(gives.stats ?? {}), gives.nap ?? 0];
      const more = [gives.heavier ?? 1, gives.luckier ?? 1, gives.xp ?? 1];
      // A bad night is for people. A rod only ever dreams of more.
      if (own.some((by) => by < 0) || more.some((by) => by < 1 || by > 1.6)) {
        entry.fail(`dreams of too much or too little: ${id}.`);
      }
    }
  }
  if (luckier !== undefined) entry.range('gives.luckier', luckier, 1, 1.6);
}

/** Each brings no more than 0.62 of the seconds on the fish that it takes, or it would be the fight. */
const MOST_BROUGHT = 0.62;

type OldKind =
  | 'works'
  | 'closes'
  | 'stairs'
  | 'ribbons'
  | 'pours'
  | 'stains'
  | 'wisps'
  | 'poles'
  | 'pricks'
  | 'foresees'
  | 'masks';

/** Those that only older rods have (`oldMoments.ts`). Says whether it was one of them. */
function checkOldMoment(
  entry: Entry,
  moment: RodMoment,
  name: string,
): moment is Extract<RodMoment, { kind: OldKind }> {
  const range = (key: string, value: number, least: number, most: number) =>
    entry.range(`${name}.${key}`, value, least, most);
  /** No more than its share of the seconds on the fish that it takes. */
  const brings = (seconds: number, takes: number): void => {
    range('seconds', seconds, 0, 5);
    if (seconds > takes * MOST_BROUGHT + 0.001) entry.fail(`${name} brings too much.`);
  };
  switch (moment.kind) {
    case 'works':
      range('holds', moment.holds, 1, 8);
      range('stops', moment.stops, 0.2, 2.5);
      range('slows', moment.slows ?? 0, 0, 4);
      brings(moment.seconds, moment.holds);
      return true;
    case 'closes':
      range('holds', moment.holds, 1, 10);
      range('to', moment.to, 0.1, 0.35);
      range('stops', moment.stops ?? 0, 0, 2.5);
      range('frosts', moment.frosts ?? 0, 0, 0.5);
      brings(moment.seconds, moment.holds);
      return true;
    case 'stairs':
      entry.whole(`${name}.count`, moment.count, 3, 8);
      // Any longer, and no fish would ever be lost on it.
      range('bears', moment.bears, 0.5, 4);
      brings(moment.seconds, 1);
      return true;
    case 'ribbons':
      range('every', moment.every, 1.5, 8);
      range('crosses', moment.crosses, 0.8, moment.every);
      range('stops', moment.stops, 0.2, 2.5);
      brings(moment.seconds, moment.every * 2);
      return true;
    case 'pours':
      range('lasts', moment.lasts, 1, 5);
      brings(moment.seconds, 1);
      return true;
    case 'stains':
      range('grows', moment.grows, 2, 12);
      brings(moment.seconds, 1);
      return true;
    case 'wisps':
      entry.whole(`${name}.most`, moment.most, 2, 9);
      brings(moment.seconds * moment.most, 1);
      return true;
    case 'poles':
      range('every', moment.every, 1.5, 8);
      range('pushes', moment.pushes, 0.05, 0.25);
      range('takes', moment.takes, 0.1, 0.5);
      brings(moment.seconds, moment.every);
      return true;
    case 'pricks':
      range('rests', moment.rests, 1, 6);
      range('stops', moment.stops, 0.2, 2);
      brings(moment.seconds, moment.rests);
      return true;
    case 'foresees':
      range('from', moment.from, 0.4, 0.95);
      range('ahead', moment.ahead, 0.2, 1);
      brings(moment.seconds, 1);
      return true;
    case 'masks':
      range('each', moment.each, 0.6, 4);
      range('quick', moment.quick, 0, MOST_BROUGHT);
      brings(moment.seconds, moment.each * 3);
      return true;
    default:
      return false;
  }
}

function checkMoment(entry: Entry, moment: RodMoment, name: string): void {
  if (checkOldMoment(entry, moment, name)) return;
  if (moment.kind === 'tiptoe') {
    entry.range(`${name}.from`, moment.from, 0.6, 0.95);
    return;
  }
  if (moment.kind === 'pair') {
    entry.range(`${name}.share`, moment.share, 0.4, 1);
    entry.range(`${name}.strays`, moment.strays, 0.15, 0.45);
    return;
  }
  // An echo comes many times in a fight, and so each may bring very little.
  entry.range(`${name}.seconds`, moment.seconds, moment.kind === 'echo' ? 0.02 : 0.05, 5);
  if (moment.kind === 'steam') {
    entry.range(`${name}.lasts`, moment.lasts, 20, 90);
    // It has to be earned with many fish, and so it may bring more than what is there all the time.
    if (moment.seconds > 1.5) entry.fail(`${name} brings too much.`);
    return;
  }
  if (moment.kind === 'ring') {
    entry.range(`${name}.closes`, moment.closes, 0.7, moment.every);
    entry.range(`${name}.window`, moment.window, 0.1, 0.25);
    entry.whole(`${name}.most`, moment.most, 2, 7);
    // With a full row, that is: whoever never misses one.
    if (moment.seconds * moment.most > moment.every * MOST_BROUGHT) {
      entry.fail(`${name} brings too much.`);
    }
    return;
  }
  if (moment.kind === 'bounce') {
    entry.range(`${name}.flies`, moment.flies, 0.9, 3);
    entry.range(`${name}.rests`, moment.rests, 0.5, 5);
    entry.whole(`${name}.most`, moment.most, 2, 8);
    entry.range(`${name}.near`, moment.near, 0, moment.far);
    entry.range(`${name}.far`, moment.far, 0.02, 0.25);
    // For whoever never lets it fall, that is.
    if (moment.seconds * moment.most > moment.flies * MOST_BROUGHT * 1.1) {
      entry.fail(`${name} brings too much.`);
    }
    return;
  }
  if (moment.kind === 'stabs') {
    entry.range(`${name}.holds`, moment.holds, 1, 8);
    entry.whole(`${name}.count`, moment.count, 2, 5);
    entry.range(`${name}.apart`, moment.apart, 0.2, 0.8);
    entry.range(`${name}.stops`, moment.stops, 0.2, 2.5);
    const round = moment.holds + moment.count * moment.apart;
    if (moment.seconds * moment.count > round * MOST_BROUGHT) {
      entry.fail(`${name} brings too much.`);
    }
    return;
  }
  if (moment.kind === 'signs') {
    entry.whole(`${name}.count`, moment.count, 3, 3);
    entry.range(`${name}.apart`, moment.apart, 0.1, 0.25);
    entry.range(`${name}.rests`, moment.rests, 1, 8);
    entry.range(`${name}.stays`, moment.stays, 3, 12);
    entry.range(`${name}.stops`, moment.stops, 0.2, 2.5);
    // Nobody touches three of them in less than a second and a half.
    if (moment.seconds > (moment.rests + 1.5) * MOST_BROUGHT)
      entry.fail(`${name} brings too much.`);
    return;
  }
  if (moment.kind === 'strikes') {
    entry.range(`${name}.holds`, moment.holds, 0.5, 5);
    entry.whole(`${name}.count`, moment.count, 2, 5);
    entry.range(`${name}.slips`, moment.slips, 0.2, 2);
    entry.range(`${name}.stops`, moment.stops, 0.2, 2.5);
    // One, two and so on up to all of them, and then again.
    if (moment.seconds * (moment.count + 1) > moment.holds * 2 * MOST_BROUGHT) {
      entry.fail(`${name} brings too much.`);
    }
    return;
  }
  if (moment.kind === 'bombs') {
    entry.range(`${name}.fuse`, moment.fuse, 0.5, 3);
    entry.range(`${name}.rests`, moment.rests, 0.5, 6);
    entry.range(`${name}.reach`, moment.reach, 0.05, 0.2);
    entry.range(`${name}.stops`, moment.stops, 0.2, 2.5);
    if (moment.seconds > (moment.fuse + moment.rests) * MOST_BROUGHT) {
      entry.fail(`${name} brings too much.`);
    }
    return;
  }
  if (moment.kind === 'middle') {
    entry.range(`${name}.from`, moment.from, 0.2, 0.6);
    entry.range(`${name}.to`, moment.to, moment.from, 1);
    entry.range(`${name}.grows`, moment.grows, 2, 20);
    if (moment.seconds > MOST_BROUGHT) entry.fail(`${name} brings too much.`);
    return;
  }
  if (moment.kind === 'kicks') {
    entry.range(`${name}.every`, moment.every, 2, 8);
    entry.range(`${name}.darts`, moment.darts, 0.25, 1);
    entry.range(`${name}.stays`, moment.stays, 0.3, 2);
    entry.range(`${name}.far`, moment.far, 0.08, 0.3);
    if (moment.darts * 2 + moment.stays > moment.every * 0.8) {
      entry.fail(`${name} has no time to come back.`);
    }
    if (moment.seconds > moment.every * MOST_BROUGHT) entry.fail(`${name} brings too much.`);
    return;
  }
  if (moment.kind === 'grates') {
    entry.range(`${name}.holds`, moment.holds, 1.5, 8);
    entry.range(`${name}.stays`, moment.stays, 0.5, 5);
    entry.range(`${name}.reach`, moment.reach, 0.01, 0.2);
    if (moment.seconds > (moment.holds + moment.stays) * MOST_BROUGHT) {
      entry.fail(`${name} brings too much.`);
    }
    return;
  }
  if (moment.kind === 'temper') {
    entry.range(`${name}.lasts`, moment.lasts, 1, 8);
    entry.range(`${name}.narrower`, moment.narrower, 0.1, 0.5);
    if (moment.seconds > MOST_BROUGHT * 2) entry.fail(`${name} brings too much.`);
    return;
  }
  if (moment.kind === 'spells') {
    entry.range(`${name}.every`, moment.every, 1.5, 8);
    entry.range(`${name}.stays`, moment.stays, 1, moment.every);
    entry.range(`${name}.costs`, moment.costs, 0.1, 2);
    entry.range(`${name}.stops`, moment.stops, 0, 2);
    entry.range(`${name}.near`, moment.near, 0.05, moment.far);
    entry.range(`${name}.far`, moment.far, moment.near, 0.5);
    if (moment.seconds > moment.every * MOST_BROUGHT) entry.fail(`${name} brings too much.`);
    return;
  }
  if (moment.kind === 'aurora') {
    entry.range(`${name}.holds`, moment.holds, 0.5, 5);
    entry.whole(`${name}.count`, moment.count, 2, 5);
    entry.range(`${name}.slips`, moment.slips, 0.2, 2);
    entry.range(`${name}.lasts`, moment.lasts, 1, 8);
    entry.range(`${name}.stops`, moment.stops, 0.2, 2.5);
    if (moment.seconds * moment.count > MOST_BROUGHT * 2) entry.fail(`${name} brings too much.`);
    return;
  }
  if (moment.kind === 'lines') {
    entry.range(`${name}.holds`, moment.holds, 0.4, 2);
    entry.whole(`${name}.count`, moment.count, 3, 6);
    entry.range(`${name}.slips`, moment.slips, 0.2, 2);
    entry.range(`${name}.stops`, moment.stops, 0.2, 2.5);
    if (moment.seconds > moment.holds * moment.count * MOST_BROUGHT) {
      entry.fail(`${name} brings too much.`);
    }
    return;
  }
  if (moment.kind === 'echo') {
    entry.range(`${name}.lags`, moment.lags, 0.3, 3);
    if (moment.seconds > MOST_BROUGHT) entry.fail(`${name} brings too much.`);
    return;
  }
  if (moment.kind === 'three') {
    entry.range(`${name}.every`, moment.every, 3, 10);
    entry.range(`${name}.warns`, moment.warns, 1, 3);
    entry.range(`${name}.costs`, moment.costs, 0.1, 1);
    entry.range(`${name}.stops`, moment.stops, 0.2, 2.5);
    // It is back where it was before the next.
    if (moment.warns * 2 > moment.every) entry.fail(`${name} leaves the fish no time.`);
    if (moment.seconds > moment.every * MOST_BROUGHT) entry.fail(`${name} brings too much.`);
    return;
  }
  if (moment.kind === 'stars') {
    entry.range(`${name}.holds`, moment.holds, 0.5, 5);
    entry.range(`${name}.drops`, moment.drops, 0.4, 2);
    entry.range(`${name}.stays`, moment.stays, 0.5, 4);
    entry.whole(`${name}.count`, moment.count, 2, 5);
    entry.range(`${name}.near`, moment.near, 0.02, 0.3);
    entry.range(`${name}.far`, moment.far, moment.near, 0.4);
    entry.range(`${name}.stops`, moment.stops, 0.2, 2.5);
    if (moment.seconds * (moment.count + 1) > moment.holds * moment.count * MOST_BROUGHT) {
      entry.fail(`${name} brings too much.`);
    }
    return;
  }
  if (moment.kind === 'hole') {
    entry.range(`${name}.holds`, moment.holds, 1, 8);
    entry.range(`${name}.lasts`, moment.lasts, 1, 5);
    entry.range(`${name}.pulls`, moment.pulls, 0.05, 0.4);
    entry.range(`${name}.stops`, moment.stops, 0.2, 2.5);
    const brings = moment.seconds * moment.lasts + moment.gulp;
    if (brings > (moment.holds + moment.lasts) * MOST_BROUGHT) {
      entry.fail(`${name} brings too much.`);
    }
    return;
  }
  if (moment.kind === 'upside') {
    entry.range(`${name}.every`, moment.every, 3, 12);
    entry.range(`${name}.lasts`, moment.lasts, 1, moment.every * 0.7);
    entry.range(`${name}.stops`, moment.stops, 0.2, 2.5);
    if (moment.seconds > moment.every * MOST_BROUGHT) entry.fail(`${name} brings too much.`);
    return;
  }
  if (moment.kind === 'seams') {
    entry.range(`${name}.every`, moment.every, 2, 10);
    entry.range(`${name}.stays`, moment.stays, 1, moment.every * 0.95);
    entry.whole(`${name}.stitches`, moment.stitches, 3, 6);
    entry.range(`${name}.apart`, moment.apart, 0.02, 0.08);
    entry.whole(`${name}.count`, moment.count, 2, 5);
    entry.range(`${name}.stops`, moment.stops, 0.2, 2.5);
    if (moment.seconds * (moment.count + 1) > moment.every * moment.count * MOST_BROUGHT) {
      entry.fail(`${name} brings too much.`);
    }
    return;
  }
  if (moment.kind === 'colours') {
    entry.range(`${name}.holds`, moment.holds, 0.5, 4);
    entry.range(`${name}.stops`, moment.stops, 0.2, 1.5);
    if (moment.seconds * 4 > moment.holds * 7 * MOST_BROUGHT) {
      entry.fail(`${name} brings too much.`);
    }
    return;
  }
  if (moment.kind === 'eclipse') {
    entry.range(`${name}.holds`, moment.holds, moment.look ? 1 : 2, 10);
    entry.range(`${name}.lasts`, moment.lasts, 1, 6);
    if (moment.seconds * moment.lasts > (moment.holds + moment.lasts) * MOST_BROUGHT) {
      entry.fail(`${name} brings too much.`);
    }
    return;
  }
  if (moment.kind === 'decoy') {
    entry.range(`${name}.holds`, moment.holds, 0.5, 5);
    entry.range(`${name}.strays`, moment.strays, 0.15, 0.45);
    entry.range(`${name}.fools`, moment.fools, 0.5, 2.5);
    entry.range(`${name}.costs`, moment.costs, 0.1, 2);
    // One is never on the light one alone all of the time, and being fooled costs.
    if (moment.seconds > moment.holds) entry.fail(`${name} brings too much.`);
    return;
  }
  if (moment.kind === 'bolt') {
    entry.range(`${name}.drifts`, moment.drifts, 0.05, 0.6);
    entry.range(`${name}.reach`, moment.reach, 0.05, 0.3);
    entry.range(`${name}.stops`, moment.stops, 0.2, 2.5);
    // The cloud is not always there, and so it may bring a little more than what is.
    if (moment.seconds > moment.holds * 0.8) entry.fail(`${name} brings too much.`);
    return;
  }
  if (moment.kind === 'parry') {
    entry.range(`${name}.flies`, moment.flies, 0.9, moment.every - 0.4);
    entry.range(`${name}.window`, moment.window, 0.1, 0.25);
    entry.range(`${name}.costs`, moment.costs, 0, 0.6);
    entry.range(`${name}.near`, moment.near, 0, moment.far);
    entry.range(`${name}.far`, moment.far, 0.02, 0.2);
    if (moment.seconds > moment.every * MOST_BROUGHT) entry.fail(`${name} brings too much.`);
    return;
  }
  if (moment.kind === 'breaks') {
    entry.whole(`${name}.blows`, moment.blows, 2, 5);
    entry.whole(`${name}.pieces`, moment.pieces, 2, 6);
    entry.range(`${name}.stays`, moment.stays, 1.5, 6);
    entry.range(`${name}.near`, moment.near, 0, moment.far);
    entry.range(`${name}.far`, moment.far, 0.1, 0.4);
    entry.range(`${name}.stops`, moment.stops, 0.2, 2.5);
    // It is whole for only a part of the fight, and its blows are great for that.
    if (moment.seconds > moment.holds * 0.9) entry.fail(`${name} brings too much.`);
    return;
  }
  if (moment.kind === 'dodge') {
    entry.range(`${name}.drops`, moment.drops, 1, moment.every);
    entry.range(`${name}.near`, moment.near, 0.05, moment.far);
    entry.range(`${name}.far`, moment.far, 0.1, 0.4);
    // One can always see it coming, and it costs less than the time between two of them.
    if (moment.seconds > moment.every * 0.3) entry.fail(`${name} costs too much.`);
    return;
  }
  if (moment.kind === 'tune') {
    const { beat, round, notes, window } = moment;
    entry.whole(`${name}.round`, round, 3, 16);
    entry.whole(`${name}.sleeps`, moment.sleeps, 4, 20);
    const gaps = notes.map((at, i) => (notes[i + 1] ?? round + (notes[0] ?? 0)) - at);
    // A thumb has to keep up with it, and two notes may never share a press.
    if (notes.length === 0 || Math.min(...gaps) * beat < 0.45 || window * 2 >= beat) {
      entry.fail(`${name} has notes that are too close together.`);
    }
    if (moment.seconds * notes.length > round * beat * MOST_BROUGHT)
      entry.fail(`${name} brings too much.`);
    return;
  }
  if (moment.kind === 'taps') {
    // Three a second at most: what a thumb can do without a thought, and for as long as it likes.
    entry.range(`${name}.apart`, moment.apart, 0.33, 1);
    entry.whole(`${name}.round`, moment.round, 5, 20);
    entry.range(`${name}.stops`, moment.stops, 0.2, 1.5);
    if (moment.seconds > moment.apart * MOST_BROUGHT) entry.fail(`${name} brings too much.`);
    return;
  }
  if (moment.kind === 'shots') {
    entry.whole(`${name}.most`, moment.most, 1, 5);
    entry.range(`${name}.aims`, moment.aims, 1, 6);
    entry.range(`${name}.stops`, moment.stops, 0.2, 1.5);
    // Each costs a fish, and there are only so many of them: they may bring more than they take.
    if (moment.seconds > 2.5) entry.fail(`${name} brings too much.`);
    return;
  }
  if (moment.kind === 'whirl') {
    entry.range(`${name}.turns`, moment.turns, 1, 5);
    entry.range(`${name}.pulls`, moment.pulls, 0.1, 0.45);
  }
  const takes =
    moment.kind === 'wave' || moment.kind === 'falls'
      ? moment.every
      : moment.kind === 'lamps'
        ? moment.count * moment.each
        : moment.holds;
  if (moment.seconds > takes * MOST_BROUGHT + 0.001) entry.fail(`${name} brings too much.`);
  if ('stops' in moment) entry.range(`${name}.stops`, moment.stops, 0.2, 2.5);
  switch (moment.kind) {
    case 'wave':
      entry.range(`${name}.crosses`, moment.crosses, 0.8, moment.every);
      entry.range(`${name}.carries`, moment.carries, 0.05, 0.25);
      break;
    case 'charge':
      entry.range(`${name}.burns`, moment.burns, 0, 4);
      break;
    case 'falls':
      entry.range(`${name}.drops`, moment.drops, 0.5, 2);
      entry.range(`${name}.stays`, moment.stays, 0.8, moment.every - moment.drops);
      entry.range(`${name}.near`, moment.near, 0, moment.far);
      entry.range(`${name}.far`, moment.far, 0.1, 0.4);
      break;
    case 'lamps':
      entry.whole(`${name}.count`, moment.count, 3, 12);
      break;
    case 'slam':
      entry.range(`${name}.rests`, moment.rests, 0, 10);
      break;
  }
}

// ---------------------------------------------------------------- the pouch

/** The table `stock` holds this many of one thing. */
const MOST_HELD = 999;

function checkStock({ parts, relics, stock, fish, areas }: Content, problems: string[]): void {
  const areaIds = areas.map(({ id }) => id);
  const list = new Entry('Pouch', problems);
  list.whole('most', stock.most, 1, MOST_HELD);
  list.whole('sureAfter', stock.sureAfter, 1, 10);
  const all = [...parts, ...relics];
  const twice = repeated(all.map(({ id }) => id));
  if (twice) list.fail(`"${twice}" is the id of two things.`);
  const twiceName = repeated(all.map(({ name }) => name));
  if (twiceName) list.fail(`two things are both named "${twiceName}".`);
  for (const one of all) {
    const entry = new Entry(`Pouch thing "${one.id}"`, problems);
    entry.id('id', one.id);
    entry.text('name', one.name, LONGEST_NAME);
    entry.text('description', one.description, LONGEST_DESCRIPTION);
  }
  for (const part of parts) {
    const entry = new Entry(`Part "${part.id}"`, problems);
    entry.oneOf('area', part.area, areaIds);
    const { from } = part;
    if (from.by === 'boss') {
      entry.whole('from.count', from.count, 1, 5);
      if (part.worth !== 0) entry.fail('stands for a win and is never traded, so its worth is 0.');
      continue;
    }
    if (from.by === 'seam') {
      entry.whole('worth', part.worth, 1, 100_000);
      if (!GEMS.seams.some(({ gem }) => gem === part.id)) entry.fail('has no seam in any cave.');
      continue;
    }
    if (from.by === 'clam') {
      entry.whole('worth', part.worth, 1, 100_000);
      if (!CLAMS.pearls.some(({ pearl }) => pearl === part.id)) entry.fail('is in no clam.');
      continue;
    }
    if (from.by === 'pit') {
      entry.whole('worth', part.worth, 1, 100_000);
      if (!BONES.pits.some(({ bone }) => bone === part.id)) entry.fail('lies in no pit.');
      continue;
    }
    entry.whole('from.every', from.every, 2, 200);
    // Without a number, 999 of them would count as nothing in a trade.
    entry.whole('worth', part.worth, 1, 100_000);
    if (from.by === 'area') {
      if (!fish.some(({ area }) => area === part.area)) {
        entry.fail(`comes beside fish of ${part.area}, which has none.`);
      }
      continue;
    }
    if (from.fish.length < 2) {
      entry.fail('needs at least two fish, so that one empty water does not stop it.');
    }
    const carriers = from.fish.map((id) => fish.find((one) => one.id === id));
    carriers.forEach((species, index) => {
      if (!species) entry.fail(`names the fish "${from.fish[index]}", which does not exist.`);
      else if (species.area !== part.area) {
        entry.fail(`names ${species.id}, which lives in ${species.area}.`);
      }
    });
    if (carriers.every((one) => one?.rarity === 'legendary' || one?.rarity === 'mythic')) {
      entry.fail('comes only from Legendary and Mythic fish.');
    }
  }
  for (const relic of relics) {
    const entry = new Entry(`Relic "${relic.id}"`, problems);
    entry.whole('drop.every', relic.drop.every, 100, 20_000);
    if (relic.sold && relic.sold.price < 1_000) entry.fail('is sold for less than it is worth.');
  }
  const plainOf = (area: string) =>
    parts.filter(
      ({ area: at, from, junk }) =>
        at === area && from.by === 'area' && from.every <= stock.rare && !junk,
    );
  // What only a boss leaves, or a wall, makes no area one where parts are found.
  const found = parts.filter(({ from }) => !['boss', 'seam', 'pit', 'clam'].includes(from.by));
  for (const area of new Set(found.map((part) => part.area))) {
    const { length } = plainOf(area);
    if (length < 2) list.fail(`${area} has ${length} plain parts and needs two, for prizes.`);
  }
  const plain = relics.find(({ pool }) => pool === 'plain');
  if (!plain?.sold) {
    list.fail('the plain relic must be for sale: nobody waits on luck for a first enchant.');
  }
  if (relics.some(({ drop }) => drop.every < (plain?.drop.every ?? 0))) {
    list.fail('the plain relic must be the commonest.');
  }
  if (!relics.some(({ id }) => id === stock.chestRelic.relic)) {
    list.fail('the relic in the chests does not exist.');
  }
  list.whole('chestRelic.chests', stock.chestRelic.chests, 1, 1_000);
  list.whole('chestParts.count', stock.chestParts.count, 0, 10);
  if (plainOf(stock.chestParts.area).length === 0) {
    list.fail(`chests hold parts of ${stock.chestParts.area}, which has none.`);
  }
}

// ---------------------------------------------------------------- the workbench

/** How few recipes may use one part, so that none is ever useless: fewer while the Fen's are still to come. */
const FEWEST_USES = FEN_OPEN ? 3 : 1;
/** Owned once, by the index `items_owned_once` in the database: a bench can never make a second one. */
const OWNED_ONCE: readonly string[] = ['rod', 'charm', 'bobber', 'trap', 'net', 'key'];

/** Things that come from nowhere else. */
const ALWAYS_MADE: readonly string[] = ['trap', 'net', 'key'];

function checkRecipes(content: Content, problems: string[]): void {
  const { recipes, parts, relics, baits, keyThings, bench, areas, levels, fish, variants } =
    content;
  const list = new Entry('Workbench', problems);
  const twice = repeated(recipes.map(({ id }) => id));
  if (twice) list.fail(`the recipe "${twice}" is there twice.`);
  for (const kind of bench.again) {
    if (OWNED_ONCE.includes(kind)) {
      list.fail(`a ${kind} is owned once, so the bench cannot make it again.`);
    }
  }
  const things: { kind: string; id: string; earn?: Earn | undefined; path?: string }[] = [
    ...content.rods.map(({ id, path }) => ({ kind: 'rod', id, path })),
    ...content.charms.map(({ id, earn }) => ({ kind: 'charm', id, earn })),
    ...content.bobbers.map(({ id, earn }) => ({ kind: 'bobber', id, earn })),
    ...content.aquarium.decor.map(({ id, earn }) => ({ kind: 'decor', id, earn })),
    ...keyThings.map(({ id }) => ({ kind: 'key', id })),
    ...baits.map(({ id }) => ({ kind: 'bait', id })),
    ...relics.map(({ id }) => ({ kind: 'relic', id })),
    ...content.traps.kinds.map(({ id }) => ({ kind: 'trap', id })),
    ...content.nets.kinds.map(({ id }) => ({ kind: 'net', id })),
  ];
  const areaIds = areas.map(({ id }) => id);
  const pouch = new Map<string, string | undefined>([
    ...parts.map(({ id, area }) => [id, area] as const),
    ...relics.map(({ id }) => [id, undefined] as const),
  ]);
  const made = new Map<string, string>();
  for (const recipe of recipes) {
    const entry = new Entry(`Recipe "${recipe.id}"`, problems);
    const { kind, id, count = 1 } = recipe.makes;
    entry.id('id', recipe.id);
    entry.whole('level', recipe.level, bench.level, levels.cap);
    entry.oneOf('area', recipe.area, areaIds);
    entry.whole('coins', recipe.coins, 0, 100_000_000);
    if (recipe.parts.length === 0 || recipe.parts.length > 6) {
      entry.fail('has no parts, or more than a phone shows.');
    }
    const same = repeated(recipe.parts.map((part) => part.id));
    if (same) entry.fail(`asks for ${same} twice.`);
    for (const part of recipe.parts) {
      if (!pouch.has(part.id)) entry.fail(`asks for "${part.id}", which does not exist.`);
      entry.whole(`count of ${part.id}`, part.count, 1, 99);
      // A key opens a place, and has no level that would tell where its parts may be from.
      const from = areas.find((area) => area.id === pouch.get(part.id))?.levels?.from ?? 1;
      if (kind !== 'key' && from > recipe.level) {
        entry.fail(`asks for ${part.id}, from an area above its level.`);
      }
    }
    if (recipe.fish) {
      const { species, coat, count: many } = recipe.fish;
      entry.whole('fish.count', many, 1, 5);
      if ((species === undefined) === (coat === undefined)) {
        entry.fail('asks for fish of one species or in one coat, and for only one of the two.');
      }
      if (species !== undefined && !fish.some((one) => one.id === species)) {
        entry.fail(`asks for the fish "${species}", which does not exist.`);
      }
      if (coat !== undefined && !variants.coats.some((one) => one.id === coat)) {
        entry.fail(`asks for the coat "${coat}", which does not exist.`);
      }
    }
    entry.whole('makes.count', count, 1, 999);
    if (!things.some((one) => one.kind === kind && one.id === id)) {
      entry.fail(`makes the ${kind} "${id}", which does not exist.`);
    }
    if (kind !== 'bait' && kind !== 'relic') {
      if (count !== 1) entry.fail('makes one thing, so its count is 1.');
      const other = made.get(`${kind} ${id}`);
      if (other) entry.fail(`makes the same as ${other}.`);
      made.set(`${kind} ${id}`, recipe.id);
    }
    if (recipe.xp !== undefined) {
      entry.whole('xp', recipe.xp, 1, 1_000_000);
      if (bench.again.includes(kind)) entry.fail('is made again and again, so it gives no XP.');
    }
    if (kind === 'charm' && !recipe.needs) {
      entry.fail('makes a charm, which must be earned: give it needs.');
    }
    if (kind === 'relic' && recipe.parts.some((part) => part.id === id)) {
      entry.fail('asks for the relic it makes.');
    }
    if (kind === 'key' && recipe.level > bench.level) {
      entry.fail('opens a place, and places are never closed by a level.');
    }
  }
  for (const { kind, id, earn, path } of things) {
    // The altar's keeper sells her lantern, and gear against cold, storm and depth is sold where
    // it is needed; its other way is looked at by `checkHazards`.
    const guards = content.hazards.gear.some((one) => one.id === id);
    // The diving bird comes along of its own accord, which `checkBird` looks at.
    if (kind === 'key' && (guards || id === content.bird.id)) continue;
    const bought = kind === 'key' && id === content.altar.lantern.id;
    const byHand =
      earn?.by === 'made' || path === 'crafted' || (ALWAYS_MADE.includes(kind) && !bought);
    const isMade = made.has(`${kind} ${id}`);
    if (byHand && !isMade)
      list.fail(`the ${kind} "${id}" is made by hand, but no recipe makes it.`);
    if (!byHand && isMade && path !== 'boss') {
      list.fail(`the ${kind} "${id}" has a recipe but is not marked as made.`);
    }
  }
  for (const { id, junk } of parts) {
    const uses = recipes.filter((recipe) => recipe.parts.some((part) => part.id === id)).length;
    const fewest = junk ? 1 : FEWEST_USES;
    if (uses < fewest) {
      list.fail(`${id} is used by ${uses} recipes and must be by at least ${fewest}.`);
    }
  }
}

// ---------------------------------------------------------------- traps and nets

/** Four of the best traps at once are what the economy can bear, in fish an hour. */
const MOST_TRAPPED = 36;

function checkTraps({ traps, nets, levels }: Content, problems: string[]): void {
  const entry = new Entry('Traps', problems);
  if (traps.places.length !== 4) {
    entry.fail('must have four places: the table in the database has four.');
  }
  for (const level of traps.places) entry.whole('places', level, 1, levels.cap);
  if (traps.reach < traps.ahead + 0.5) {
    entry.fail('are let down where whoever stands at the edge cannot reach them.');
  }
  entry.range('xp', traps.xp, 0.1, 0.5);
  entry.whole('mostBait', traps.mostBait, 1, 20);
  entry.range('only.chance', traps.only.chance, 0, 0.5);
  let before = 0;
  for (const kind of traps.kinds) {
    const one = new Entry(`Trap "${kind.id}"`, problems);
    one.id('id', kind.id);
    one.text('name', kind.name, LONGEST_NAME);
    one.text('description', kind.description, LONGEST_DESCRIPTION);
    one.whole('holds', kind.holds, 1, 6);
    if ((traps.places.length * 60) / kind.minutes > MOST_TRAPPED) {
      one.fail(`takes in more than ${MOST_TRAPPED} fish an hour with four out.`);
    }
    if (kind.heaviest <= before) one.fail('is no better than the one before it.');
    before = kind.heaviest;
  }
  if (nets.takes.some((rarity) => rarity !== 'common' && rarity !== 'uncommon')) {
    problems.push('Nets take only Common and Uncommon fish.');
  }
  let held = 0;
  for (const kind of nets.kinds) {
    const one = new Entry(`Net "${kind.id}"`, problems);
    one.id('id', kind.id);
    one.text('name', kind.name, LONGEST_NAME);
    one.text('description', kind.description, LONGEST_DESCRIPTION);
    one.whole('holds', kind.holds, held + 1, 8);
    held = kind.holds;
  }
}
