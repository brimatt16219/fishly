// Coins in and out over the whole climb. Run: pnpm economy
//
// A stand-in player fishes from level 1 to the cap in steps of a few minutes,
// earns from fish, the aquarium, traps, nets and finds at sea, and spends at the real
// prices. It answers: does every hour have something to save for, where do the
// coins go, and what is left over? Two players are compared: a collector who goes to
// every place of their level in turn and buys one of everything, and a fisher who goes
// where coins and XP together are most, and buys only the main path.
//
// What is real: prices, levels, the XP curve, the aquarium's and the finds'
// rules, and every place that is built, fished through the catch rules and the reel
// (`places.mjs`), with what the player has mastered by then. What is assumed: the numbers
// under ASSUMED, the targets of the areas with no fish yet (targets.mjs), and that those
// will have fish like those of Coral Steps, at the price that their rarity has everywhere.
//
// A quest takes its time (`questTime.mjs`): its catches as long as they do with the rod of its
// level, and the talking, walking, sailing, looking and waiting as the game data guesses them.
// The player takes a quest from its level on, the lowest first, and gives half of the time to
// quests for as long as there is one, and the rest to fishing where they like. While a quest
// has them fish, the fish count as on any other day. Whoever does nothing but quests is
// quicker at first and slower later; nobody knows yet what people will do.
//
// `pnpm economy pace` prints only how the climb goes, and `pnpm economy quests` every quest with
// its level, minutes and prize. What was played stays on the disk (`kept.mjs`), so that a run
// after a change to prices or prizes takes a minute or two, and only the first of all several.
//
// `pnpm economy 2 xp` puts the enchants on the rod that bring most XP, in place of
// those that bring coins, and `pnpm economy 2 none` plays without any.
//
// `pnpm economy 1` plays one hour a day in place of two. The aquarium earns
// around the clock, so it counts for more the less a player plays.
//
// The last table is the first 20 hours with only the areas that are written,
// which is the game as a player finds it today.

import {
  ALTAR,
  AQUARIUM,
  BAGS,
  BOATS,
  BOBBERS,
  BOOK,
  ENCHANTS,
  FLOTSAM,
  homeLevel,
  LEVELS,
  levelAtSpot,
  MARKET,
  NETS,
  pageOf,
  placeNamed,
  QUESTS,
  RECIPES,
  RELICS,
  RODS,
  SEA,
  TRAPS,
  WEEK,
  WINCHES,
} from '../../packages/content/src/index.ts';
import { CONTENT, SEASONS } from '../../packages/content/src/secret.ts';
import {
  averageGrams,
  DAY_PARTS,
  deedFor,
  findingsOf,
  fishLength,
  hallRates,
  hoursKept,
  netFish,
  saleValue,
  totalRate,
  trapFish,
  unlocksReached,
  variantPrices,
} from '../../packages/shared/src/index.ts';
import { keep, playKept } from './kept.mjs';
import { tellLooks } from './looks.mjs';
import { hourOf, PLACES, watersOf } from './places.mjs';
import { NOTHING } from './play.mjs';
import { questTimes } from './questTime.mjs';
import { AREAS, isWritten, LEVEL_CAP, ROD_PRICES, TARGETS, xpToNext } from './targets.mjs';

/** What to print besides everything: `pace` or `quests`, which may stand anywhere. */
const ONLY = ['pace', 'quests'].find((word) => process.argv.includes(word));
const asked = process.argv.slice(2).filter((word) => word !== ONLY);

const ASSUMED = {
  /** Hours a player is in the game each day. */
  hoursADay: Number(asked[0] ?? 2),
  /** Of the hours in the game with a boat, how many go by under way. */
  sailing: 0.1,
  /** Of the time in the game, how much a trap out is not standing full. */
  trapsSeenTo: 0.8,
  /** Of the hours with a boat, how many are spent out in the open sea, and hauls of a net in one. */
  atSea: 0.3,
  hauls: 7,
  /** Of the casts, how many have a bait bought for them, and at what price. */
  baited: 0.25,
  baitPrice: 5,
  /** Jobs of the Tide Table done in a week. */
  jobs: 9,
  /** Fish brought in an hour to those who ask for one, and what each pays over the stall. */
  requests: 1.5,
  requestPays: 200,
  /** Of the time in the game, how much goes to quests while there is one to do. */
  questing: 0.5,
  /** Minutes the deed of a main rod that is not written yet takes. */
  deedToCome: 20,
  /** What the rod wears from the altar's level on, and from the level Silver Relics are sold. */
  enchants: {
    coins: ['quicktide', 'full-sail'],
    xp: ['old-hand', 'labour-of-love'],
    none: [],
  }[asked[1] ?? 'coins'],
  /** Relics bought and trips down paid for in a week, by the pool they are of, once each is for sale. */
  relicsAWeek: { plain: 1, strong: 0.5 },
  tripsAWeek: 2,
};
if (!(ASSUMED.hoursADay > 0 && ASSUMED.hoursADay <= 24)) {
  throw new Error('Give the hours played a day as a number from 1 to 24.');
}

if (!ASSUMED.enchants) throw new Error('Say coins, xp or none for the enchants.');

const STEP = 0.05;
/** How the bible would like spending to be shared out (section 11). */
const PLANNED = {
  'rods and crafting': 0.4,
  aquarium: 0.25,
  'boats, bags and gear': 0.15,
  offerings: 0.1,
  'bait, relics, travel, guilds': 0.1,
};

const fmt = (n) => Math.round(n).toLocaleString('en-US');
const share = (part, whole) => `${Math.round((100 * part) / Math.max(1, whole))}%`;

// ---------------------------------------------------------------------------
// What an hour of fishing gives.

const mainRods = RODS.filter((rod) => rod.path === 'main');
/** What the fish of an area with none yet are taken from. */
const LIKE = 'coral-steps';

/** Every place there is to fish: those that are built, and the areas to come as one place each. */
const ALL_PLACES = [
  ...PLACES,
  ...AREAS.filter(({ id }) => !isWritten(id)).map((area) => ({
    name: area.name,
    area: area.id,
    levels: [area.from, area.to],
    planned: area,
  })),
];

const fishing = new Map();
const keyOf = (place, rod, enchants) => `${place.name} ${rod.id} ${enchants.map(({ id }) => id)}`;
/** Plays these places with these rods, but for what has been played already. */
async function prepare(places, rods, enchants) {
  const jobs = places
    .filter(({ planned }) => !planned)
    .flatMap((place) => rods.map((rod) => ({ place, rod, key: keyOf(place, rod, enchants) })))
    .filter(({ key }) => !fishing.has(key));
  if (jobs.length === 0) return;
  const played = await playKept(
    jobs.map(({ place, rod }) => ({
      ...watersOf(place),
      rod,
      loadout: { ...NOTHING, enchants },
    })),
    0.02,
  );
  jobs.forEach(({ key }, i) => {
    fishing.set(key, played[i]);
  });
}

const QUICK_FROM = BOOK.mastery[BOOK.quickReel.tier - 1];
const quickIds = new Set(
  CONTENT.fish.filter(({ rarity }) => BOOK.quickReel.rarities.includes(rarity)).map(({ id }) => id),
);
/**
 * An hour at a place with one rod for somebody who has landed so many of each fish: between
 * what it brings with nothing mastered and with everything, by how many of the fish that
 * can be landed without a fight are mastered.
 */
function hourAt(place, rod, enchants, landed) {
  const rates = fishing.get(keyOf(place, rod, enchants));
  if (!rates) return undefined;
  const { fresh, mastered, chances } = rates;
  let [quick, known] = [0, 0];
  for (const [id, chance] of chances) {
    if (!quickIds.has(id)) continue;
    quick += chance;
    if ((landed.get(id) ?? 0) >= QUICK_FROM) known += chance;
  }
  const share = quick === 0 ? 0 : known / quick;
  const [none, all] = [hourOf(place, fresh), hourOf(place, mastered)];
  const between = (what) => none[what] + (all[what] - none[what]) * share;
  return { casts: between('casts'), xp: between('xp'), coins: between('coins'), chances };
}

/** The same for an area with no fish yet, at its target, with fish like those of Coral Steps. */
async function plannedHours(enchants) {
  if (ALL_PLACES.every(({ planned }) => !planned)) return undefined;
  const like = PLACES.find(({ area }) => area === LIKE);
  const rod = mainRods.at(-1);
  await prepare([like], [rod], []);
  await prepare([like], [rod], enchants);
  const bare = fishing.get(keyOf(like, rod, []));
  const worn = fishing.get(keyOf(like, rod, enchants));
  // The targets are for a bare rod. Enchants add as much as they do at Coral Steps.
  const times = (what) => worn.fresh[what] / bare.fresh[what];
  return ({ planned }) => ({
    casts: planned.catchesPerHour,
    xp: planned.catchesPerHour * planned.xpPerCatch * times('xpPerHour'),
    coins: planned.catchesPerHour * planned.coinsPerCatch * times('coinsPerHour'),
    chances: new Map([...bare.chances].map(([id, chance]) => [`${planned.id}:${id}`, chance])),
  });
}

/** What the rod wears at a level: a plain enchant first, and a rarer one once Silver Relics are sold. */
function enchantsAt(level) {
  const [plain, rarer] = ASSUMED.enchants;
  const from = RELICS.find(({ pool }) => pool === 'strong').sold.level;
  const worn = level >= from ? rarer : level >= ALTAR.level ? plain : undefined;
  return ENCHANTS.filter(({ id }) => id === worn);
}

/** An hour's share of a week of jobs, by the farthest area of the player's level. */
function weekIn(level) {
  if (level < WEEK.level) return { coins: 0, xp: 0 };
  const farthest = AREAS.filter(({ from }) => from <= level).at(-1);
  const band = WEEK.bands.find((one) => one.area === farthest.id) ?? WEEK.bands[0];
  const anHour = ASSUMED.jobs / (7 * ASSUMED.hoursADay);
  return { coins: band.coins * anHour, xp: band.xp * anHour };
}

/** From which level on a quest is done: what it asks for, or else the level of its place or its rod; and never before those it waits for. */
const questById = new Map(QUESTS.map((quest) => [quest.id, quest]));
const levelOf = (quest) =>
  Math.max(
    quest.needs?.level ?? homeLevel(quest),
    ...(quest.needs?.quests ?? []).map((id) => levelOf(questById.get(id))),
  );
const TIMES = await questTimes(levelOf);
/** Every quest in the order a player comes to them. */
const IN_ORDER = QUESTS.map((quest) => ({
  quest,
  level: levelOf(quest),
  ...TIMES.get(quest.id),
})).sort((a, b) => a.level - b.level);

/** What there is XP in that is only found: each place, from the level it is meant for on. */
const FOUND = findingsOf(
  { ...CONTENT, levels: LEVELS, sea: SEA },
  { visited: [...SEA.places, ...SEA.districts].map(({ id }) => id), rods: [], caught: [] },
).map(({ id, xp }) => ({ xp, level: levelAtSpot(placeNamed(SEA, id)) ?? 1 }));

/** What an hour takes for relics and candles, spread over the week. */
function altarIn(level) {
  if (level < ALTAR.level || ASSUMED.enchants.length === 0) return 0;
  const relics = RELICS.reduce((sum, { pool, sold }) => {
    const bought = sold && level >= sold.level ? (ASSUMED.relicsAWeek[pool] ?? 0) : 0;
    return sum + bought * (sold?.price ?? 0);
  }, 0);
  return (relics + ASSUMED.tripsAWeek * ALTAR.candle) / (7 * ASSUMED.hoursADay);
}

/** An average fish out of a trap, or of a haul: its coins and its XP. */
function averageOf(key, roll) {
  return keep(key, () => {
    let [coins, xp, count] = [0, 0, 0];
    for (let number = 0; number < 1200; number++) {
      const fish = roll(number);
      if (!fish) continue;
      const { pricePerKg } = CONTENT.fish.find(({ id }) => id === fish.fishId);
      const prices = variantPrices(fish, CONTENT.variants);
      coins += saleValue(pricePerKg, fish.grams, CONTENT.rules, prices);
      xp += fish.xp;
      count++;
    }
    return { coins: coins / count, xp: xp / count };
  });
}

/** The best of a kind of thing that the bench makes by a level. */
const bestMade = (kind, kinds, level) =>
  kinds
    .filter(({ id }) =>
      RECIPES.some(
        ({ makes, level: from }) => makes.kind === kind && makes.id === id && from <= level,
      ),
    )
    .at(-1);

/** Where a trap can lie: the waters of an area, or a hook of the winches at Long Legs. */
const DEEP = WINCHES.hooks.filter(({ area }) => area === TRAPS.only.area);
function trapAt(area, habitat, kind) {
  return averageOf(`trap ${area} ${habitat} ${kind.id}`, (number) => {
    const season = SEASONS[number % SEASONS.length];
    return trapFish(CONTENT, TRAPS, { seed: 7, area, habitat, kind }, number, { season });
  });
}

/** An hour of traps: every place the level opens, in the waters where the player is, seen to now and then and full each morning. */
function trapsIn(areaId, level) {
  const kind = bestMade('trap', TRAPS.kinds, level);
  const places = TRAPS.places.filter((from) => level >= from).length;
  if (!kind || places === 0) return { coins: 0, xp: 0 };
  const from = CONTENT.areas.find(({ id }) => id === (isWritten(areaId) ? areaId : LIKE));
  // No trap lies in lava, and a flower's pool is there for an hour.
  const once = CONTENT.beds.flowers.map(({ habitat }) => habitat);
  const waters = from.habitats.filter(({ id, liquid }) => !liquid && !once.includes(id));
  const each = waters.map(({ id }) => trapAt(from.id, id, kind));
  const average = (what) => each.reduce((sum, one) => sum + one[what], 0) / each.length;
  const fish =
    places * ((ASSUMED.trapsSeenTo * 60) / kind.minutes + kind.holds / ASSUMED.hoursADay);
  return { coins: fish * average('coins'), xp: fish * average('xp') };
}

/** An hour with a boat, of which some is spent hauling shoals. */
function netsIn(level) {
  const kind = bestMade('net', NETS.kinds, level);
  if (!kind) return { coins: 0, xp: 0 };
  const one = averageOf('net', (number) => {
    const habitat = CONTENT.shoals.waters[number % CONTENT.shoals.waters.length];
    const season = SEASONS[number % SEASONS.length];
    const time = DAY_PARTS[number % DAY_PARTS.length].id;
    const water = { area: 'open-sea', habitat, time, weather: 'clear', season };
    return netFish(CONTENT, NETS, water, number, 7);
  });
  const fish = ASSUMED.atSea * ASSUMED.hauls * kind.holds;
  return { coins: fish * one.coins, xp: fish * one.xp };
}

/** The game data with stand-in fish in the areas that have none. Their price goes by their rarity, as everywhere. */
const FULL = {
  ...CONTENT,
  areas: CONTENT.areas.map((area) =>
    area.levels && !isWritten(area.id)
      ? {
          ...area,
          baseXp:
            CONTENT.areas.find((entry) => entry.id === LIKE).baseXp *
            (TARGETS[area.id].xpPerCatch / TARGETS[LIKE].xpPerCatch),
        }
      : area,
  ),
  fish: [
    ...CONTENT.fish,
    ...AREAS.filter((area) => !isWritten(area.id)).flatMap((area) =>
      CONTENT.fish
        .filter((species) => species.area === LIKE)
        .map((species) => ({ ...species, id: `${area.id}:${species.id}`, area: area.id })),
    ),
  ],
};
const speciesById = new Map(FULL.fish.map((species) => [species.id, species]));
/** The fish on each page of the book. */
const PAGES = new Map(FULL.areas.map(({ id }) => [id, pageOf(FULL.fish, id)]));

/** What a hall with these tanks earns an hour, with a fish of each species landed, each in the smallest tank with room. */
function hallWith(tankIds, landed) {
  const room = AQUARIUM.tanks
    .filter(({ id }) => tankIds.includes(id))
    .map(({ holds, fits }) => ({ holds, fits }))
    .sort((a, b) => a.fits - b.fits);
  const fish = [...landed]
    .filter(([, count]) => count >= 1)
    .map(([id]) => {
      const species = speciesById.get(id);
      return { id, fishId: id, species, grams: averageGrams(species, FULL.rules), habitat: '' };
    })
    .sort((a, b) => b.species.pricePerKg * b.grams - a.species.pricePerKg * a.grams)
    // More than ever earn, but not the whole book for each step.
    .slice(0, 40);
  const put = fish.filter(({ species, grams }) => {
    const long = fishLength(species, grams);
    const tank = room.find(({ holds, fits }) => holds > 0 && long <= fits);
    if (tank) tank.holds--;
    return tank !== undefined;
  });
  return totalRate(hallRates(put, FULL, (id) => landed.get(id) ?? 0).values());
}

// ---------------------------------------------------------------------------
// What there is to buy.

/** `sink` is the row of PLANNED it belongs to; `main` things are all the fisher buys. */
const WARES = [
  ...RODS.filter((rod) => rod.price > 0).map((rod) => ({
    name: rod.name,
    price: rod.price,
    level: rod.level,
    area: rod.soldIn,
    page: rod.needs,
    sink: 'rods and crafting',
    main: rod.path === 'main',
    rod,
    deed: deedFor(rod.id, QUESTS)?.id,
  })),
  // The main path goes on past the rods that are written, one or two an area.
  ...plannedRods(),
  // What the bench asks beside its parts. The parts come up by themselves meanwhile.
  ...RECIPES.filter(({ coins }) => coins > 0).map(({ id, level, area, coins, xp }) => ({
    name: `the bench's ${id}`,
    price: coins,
    level,
    area,
    sink: 'rods and crafting',
    xp,
  })),
  ...BAGS.filter((bag) => bag.price > 0).map((bag) => ({
    name: bag.name,
    price: bag.price,
    level: bag.level,
    sink: 'boats, bags and gear',
    main: true,
  })),
  ...BOATS.filter((boat) => boat.price > 0).map((boat, index) => ({
    name: boat.name,
    price: boat.price,
    level: boat.level,
    sink: 'boats, bags and gear',
    main: index === 0,
    boat: true,
  })),
  ...BOBBERS.filter((bobber) => bobber.price > 0).map((bobber) => ({
    name: bobber.name,
    price: bobber.price,
    level: 1,
    area: bobber.soldIn,
    sink: 'boats, bags and gear',
  })),
  // The stalls of Undersold: its rods and bobbers are among the others, and its bait is small change.
  ...MARKET.stalls
    .flatMap(({ wares }) => wares)
    .filter(({ kind }) => ['relic', 'look', 'decor'].includes(kind))
    .map(({ kind, id, price, level = 20 }) => ({
      name: `${id} at Undersold`,
      price,
      level,
      sink: kind === 'decor' ? 'aquarium' : 'boats, bags and gear',
    })),
  ...AQUARIUM.tanks
    .filter((tank) => tank.price > 0)
    .map((tank) => ({
      name: `${tank.name} tank`,
      price: tank.price,
      level: tank.level,
      sink: 'aquarium',
      main: true,
      tank: tank.id,
    })),
  ...[...AQUARIUM.habitats, ...AQUARIUM.decor]
    .filter((entry) => entry.price > 0)
    .map((entry) => ({
      name: entry.name,
      price: entry.price,
      level: AQUARIUM.level,
      sink: 'aquarium',
    })),
];

function plannedRods() {
  const written = mainRods.filter((rod) => rod.price > 0).length;
  const areas = AREAS.filter((area) => !isWritten(area.id));
  const prices = ROD_PRICES.slice(written);
  // The first areas get two rods and the later ones one, until all are placed.
  const extra = prices.length - areas.length;
  return prices.map((price, index) => {
    const at = index < extra * 2 ? Math.floor(index / 2) : index - extra;
    const area = areas[Math.min(at, areas.length - 1)];
    return {
      name: `${area.name} rod${index < extra * 2 ? ` ${(index % 2) + 1}` : ''}`,
      price,
      level: 1,
      minutes: ASSUMED.deedToCome,
      area: area.id,
      sink: 'rods and crafting',
      main: true,
    };
  });
}

// ---------------------------------------------------------------------------
// The climb.

/** Rods that are given, for whoever goes where they are: from which level, and what else it takes. */
const GIVEN = [
  { rod: 'pothook-rod', level: 20 },
  { rod: 'held-breath-rod', level: 70, page: { area: 'emberjaw-caldera', share: 0.5 } },
];
const STAGES = AREAS.map(({ from, to }) => ({ from, to, name: `${from} to ${to}` }));

/** `places` are those the player can go to, and `until` is the hour to stop at. */
async function climb(
  { wants, chooses, tanksGiven },
  places = ALL_PLACES,
  until = Number.POSITIVE_INFINITY,
) {
  const player = {
    level: 1,
    into: 0,
    coins: 0,
    rod: mainRods[0],
    /** Every rod they have for lava, for places that ask for one. */
    heatproof: [],
    rods: new Set(mainRods.filter(({ price }) => price === 0).map(({ id }) => id)),
    owned: new Set(),
    tanks: AQUARIUM.tanks.filter((tank) => tank.price === 0).map((tank) => tank.id),
    /** How many of each species are expected to have been landed. */
    landed: new Map(),
    boat: false,
    /** Quests done, by id, and the one in hand with the minutes of it that are left. */
    done: new Set(),
    quest: undefined,
    found: new Set(),
    pages: new Set(),
  };
  const newSpend = () => Object.fromEntries(Object.keys(PLANNED).map((sink) => [sink, 0]));
  const newPart = ({ name }) => ({
    name,
    hours: 0,
    fish: 0,
    hall: 0,
    finds: 0,
    traps: 0,
    week: 0,
    quests: 0,
    done: 0,
    questing: 0,
    /** XP, by where it comes from. */
    xp: { fishing: 0, quests: 0, week: 0, rest: 0 },
    spent: newSpend(),
    left: 0,
  });
  const stages = new Map();
  /** Hours at each place, by its name. */
  const been = new Map();
  const log = [];
  /** The hour at which each level was reached. */
  const reachedAt = new Map();
  const bought = [];
  const mainPath = [];
  /** When they first had the coins for each main rod, and its page, whatever its level says. */
  const able = new Map();
  let hall = { coins: 0, xp: 0 };
  let hallAge = 1;
  let hours = 0;
  /** The places, rods and enchants that were last made ready. */
  let ready = '';

  const shareOf = (areaId) => {
    const local = PAGES.get(areaId);
    return (
      local.filter((species) => (player.landed.get(species.id) ?? 0) >= 1).length / local.length
    );
  };
  const isOpen = (place) =>
    place.levels[0] <= player.level && (place.area === 'lanternquay' || player.boat);
  const reached = (areaId) =>
    !areaId || places.some((place) => place.area === areaId && isOpen(place));
  const owns = (rod) => [...player.owned].some((ware) => ware.rod === rod);
  const hasPage = (page) => !page || shareOf(page.area) >= (page.share ?? 1);
  const onSale = (ware) =>
    !player.owned.has(ware) &&
    ware.level <= player.level &&
    reached(ware.area) &&
    hasPage(ware.page);
  // The next thing saved for: the cheapest, but a main rod is worth waiting four times as long for.
  const weigh = (ware) => (ware.rod?.path === 'main' || ware.name.includes(' rod') ? 0.25 : 1);
  const nextGoal = () =>
    WARES.filter((ware) => wants(ware) && onSale(ware)).sort(
      (a, b) => a.price * weigh(a) - b.price * weigh(b),
    )[0];
  /** The page that a main rod waits for, where the player can already fish for it. */
  const pageWanted = () =>
    WARES.find(
      (ware) =>
        ware.main &&
        ware.page &&
        !player.owned.has(ware) &&
        reached(ware.area) &&
        !hasPage(ware.page),
    )?.page.area;
  /** An hour at a place with the better of the rods in hand: for coins, or for a page that is wanted, for fish not yet landed. */
  const bestHour = (place, enchants, planned, page) => {
    if (place.planned) return planned(place);
    const fresh = ({ chances }) =>
      [...chances].reduce(
        (sum, [id, chance]) => sum + ((player.landed.get(id) ?? 0) < 1 ? chance : 0),
        0,
      );
    return [player.rod, ...player.heatproof]
      .map((rod) => hourAt(place, rod, enchants, player.landed))
      .filter((hour) => hour !== undefined)
      .sort((a, b) => (place.area === page && fresh(b) - fresh(a)) || b.coins - a.coins)[0];
  };

  /** The next quest there is to do: the lowest of those that are open. */
  const nextQuest = () =>
    IN_ORDER.find(
      ({ quest, level }) =>
        level <= player.level &&
        !player.done.has(quest.id) &&
        (player.boat || level < 5) &&
        (quest.exams === undefined || player.rods.has(quest.exams)) &&
        !(quest.opens && player.rods.has(quest.opens)) &&
        (quest.needs?.quests ?? []).every((id) => player.done.has(id)),
    );
  /** So many minutes of questing. Gives how many of them no line was in the water. */
  const doQuests = (minutes, part) => {
    let [left, off] = [minutes, 0];
    while (left > 1e-9) {
      player.quest ??= nextQuest() && { ...nextQuest() };
      const { quest } = player;
      if (!quest) break;
      const whole = quest.fishing + quest.other;
      const share = whole === 0 ? 1 : Math.min(1, left / whole);
      off += quest.other * share;
      left -= whole * share;
      quest.fishing *= 1 - share;
      quest.other *= 1 - share;
      if (share < 1) break;
      finish(quest.quest, part);
      player.quest = undefined;
    }
    part.questing += (minutes - left) / 60;
    return off;
  };
  const finish = ({ id, prize }, part) => {
    player.done.add(id);
    player.coins += prize.coins;
    player.into += prize.xp;
    part.quests += prize.coins;
    part.xp.quests += prize.xp;
    part.done++;
  };

  while (player.level < LEVEL_CAP && hours < until) {
    for (const { rod: id, level, page } of GIVEN) {
      const rod = RODS.find((one) => one.id === id);
      if (player.heatproof.includes(rod) || player.level < level || !player.boat) continue;
      if (hasPage(page)) player.heatproof.push(rod);
    }
    if (tanksGiven) {
      const theirs = AQUARIUM.tanks.filter((tank) => tank.level <= player.level);
      player.tanks = theirs.map((tank) => tank.id);
    }
    const enchants = enchantsAt(player.level);
    const open = places.filter(isOpen);
    const hands = [player.rod, ...player.heatproof];
    const inHand = [...hands, ...enchants].map(({ id }) => id).join(' ') + open.length;
    if (inHand !== ready) await prepare(open, hands, enchants);
    ready = inHand;
    const planned = await plannedHours(enchants);
    const page = pageWanted();
    const { place, water } = chooses(
      open.map((one) => ({ place: one, water: bestHour(one, enchants, planned, page) })),
      { level: player.level, been, page },
    );
    been.set(place.name, (been.get(place.name) ?? 0) + STEP);
    const stage = STAGES.find(({ to }) => player.level < to) ?? STAGES.at(-1);
    if (!stages.has(stage)) stages.set(stage, newPart(stage));
    const part = stages.get(stage);
    const hour = Math.floor(hours + 1e-9);
    log[hour] ??= { from: player.level, bought: [], opened: [], fresh: 0, places: new Set() };
    const now = log[hour];
    now.places.add(place.name);

    const sailing = player.boat ? ASSUMED.sailing * STEP : 0;
    const active = Math.max(0, STEP - sailing - doQuests(STEP * 60 * ASSUMED.questing, part) / 60);
    const casts = water.casts * active;
    for (const [id, chance] of water.chances) {
      const before = player.landed.get(id) ?? 0;
      player.landed.set(id, before + chance * casts);
      // The chance that the first of a species comes in this step.
      now.fresh += (1 - chance) ** (before / chance) * (1 - (1 - chance) ** casts);
    }

    // The aquarium, worked out again now and then: it changes slowly.
    if (player.level >= AQUARIUM.level && hallAge++ % 10 === 0) {
      hall = hallWith(player.tanks, player.landed);
    }
    // Earnings go on while the player is away, until the desk is full.
    const away = Math.min(24 - ASSUMED.hoursADay, hoursKept(AQUARIUM, player.tanks));
    const hallHours = STEP * (1 + away / ASSUMED.hoursADay);
    const foods = [{ multiplier: 1, price: 0, hours: 1 }, ...AQUARIUM.income.foods];
    const gain = (food) => hall.coins * food.multiplier - food.price / food.hours;
    const food = foods.reduce((a, b) => (gain(b) > gain(a) ? b : a));
    const fromHall = hall.coins * food.multiplier * hallHours;

    const { bottle, crate, chest } = CONTENT.flotsamOdds;
    const mid = ({ least, most }) => (least + most) / 2;
    const fromFinds =
      sailing * FLOTSAM.hourly * ((1 - bottle) * mid(crate.coins) + bottle * mid(chest.coins));
    const fromFish = water.coins * active;
    const traps = trapsIn(place.area, player.level);
    const nets = player.boat ? netsIn(player.level) : { coins: 0, xp: 0 };
    const fromTraps = (traps.coins + nets.coins) * STEP;
    const jobs = weekIn(player.level);
    const asked = player.level >= 5 ? ASSUMED.requests * ASSUMED.requestPays : 0;
    const fromWeek = (jobs.coins + asked) * STEP;
    const forAltar = Math.min(player.coins, altarIn(player.level) * STEP);
    const forBait = casts * ASSUMED.baited * ASSUMED.baitPrice;
    const forFood = (food.price / food.hours) * hallHours;

    player.coins +=
      fromFish + fromHall + fromFinds + fromTraps + fromWeek - forBait - forFood - forAltar;
    const fished = water.xp * active;
    let besides = hall.xp * food.multiplier * hallHours + (traps.xp + nets.xp) * STEP;
    // Each place once, as the level for it comes, and each page that is full.
    FOUND.forEach(({ xp, level }, at) => {
      if (player.found.has(at) || level > player.level || !player.boat) return;
      player.found.add(at);
      besides += xp;
    });
    for (const { area } of open) {
      if (player.pages.has(area) || shareOf(area) < 1) continue;
      player.pages.add(area);
      const { baseXp } = FULL.areas.find(({ id }) => id === area);
      besides += PAGES.get(area).length * baseXp * LEVELS.found.page.perFish;
    }
    player.into += fished + besides + jobs.xp * STEP;
    part.xp.fishing += fished;
    part.xp.week += jobs.xp * STEP;
    part.xp.rest += besides;
    part.hours += STEP;
    part.fish += fromFish;
    part.hall += fromHall;
    part.finds += fromFinds;
    part.traps += fromTraps;
    part.week += fromWeek;
    part.spent['bait, relics, travel, guilds'] += forBait + forAltar;
    part.spent.aquarium += forFood;
    hours += STEP;

    const before = player.level;
    while (player.level < LEVEL_CAP && player.into >= xpToNext(player.level)) {
      player.into -= xpToNext(player.level);
      player.level++;
    }
    if (player.level > before) {
      for (let at = before + 1; at <= player.level; at++) reachedAt.set(at, hours);
      now.opened.push(
        ...unlocksReached(before, player.level, {
          levels: LEVELS,
          rods: RODS,
          baits: CONTENT.baits,
          bags: BAGS,
          boats: BOATS,
        }),
        ...AQUARIUM.tanks
          .filter((tank) => tank.price > 0 && tank.level > before && tank.level <= player.level)
          .map((tank) => `${tank.name} tank`),
        ...places
          .filter(({ levels: [from] }) => from > before && from <= player.level)
          .map((one) => one.name),
      );
    }

    // The next rod of the path: whether its coins are there before its level is.
    const nextRod = WARES.find(({ rod }) => rod?.path === 'main' && !owns(rod));
    if (nextRod && !able.has(nextRod.rod.id) && nextRod.price <= player.coins) {
      if (reached(nextRod.area) && hasPage(nextRod.page)) {
        able.set(nextRod.rod.id, { at: hours, level: player.level });
      }
    }

    for (let goal = nextGoal(); goal && goal.price <= player.coins; goal = nextGoal()) {
      // Its deed first, if it is not done yet. Nothing is caught meanwhile.
      const deed = IN_ORDER.find(({ quest }) => quest.id === goal.deed);
      if (deed && !player.done.has(goal.deed)) {
        const minutes = (deed.fishing + deed.other) / 60;
        hours += minutes;
        part.hours += minutes;
        part.questing += minutes;
        finish(deed.quest, part);
      } else if (goal.minutes) hours += goal.minutes / 60;
      player.coins -= goal.price;
      player.owned.add(goal);
      part.spent[goal.sink] += goal.price;
      if (goal.rod?.heatproof) player.heatproof.push(goal.rod);
      if (goal.rod?.path === 'main') player.rod = goal.rod;
      if (goal.main && goal.sink === 'rods and crafting') {
        mainPath.push({
          name: goal.name,
          price: goal.price,
          level: player.level,
          at: hours,
          rod: goal.rod,
          able: able.get(goal.rod?.id),
        });
      }
      if (goal.boat) player.boat = true;
      if (goal.xp) {
        player.into += goal.xp;
        part.xp.rest += goal.xp;
      }
      if (goal.rod) {
        player.rods.add(goal.rod.id);
        const { least, perLevel } = LEVELS.found.rod;
        player.into += least + perLevel * goal.rod.level;
        part.xp.rest += least + perLevel * goal.rod.level;
      }
      if (goal.tank) player.tanks.push(goal.tank);
      bought.push({ at: hours, name: goal.name });
      now.bought.push(goal.name);
    }
    const goal = nextGoal();
    now.to = player.level;
    now.goal = goal ? `${goal.name}, ${share(player.coins, goal.price)} saved` : 'nothing';
    now.idle = !goal;
    part.left = player.coins;
    part.hallRate = hall.coins;
  }
  return {
    stages: [...stages.values()],
    been,
    log,
    bought,
    mainPath,
    reachedAt,
    done: player.done,
    hours,
    coins: player.coins,
    owned: player.owned,
  };
}

// ---------------------------------------------------------------------------
// What it prints.

/** The one with the most of something. */
const most = (list, of) => list.reduce((a, b) => (of(b) > of(a) ? b : a));
const players = [
  {
    name: 'The collector, who goes to every place of their level and buys one of everything',
    wants: () => true,
    /** The place of their level where they have been least. */
    chooses: (hours, { level, been }) => {
      const near = hours.filter(({ place }) => level <= place.levels[1]);
      return most(near.length ? near : hours, ({ place }) => -(been.get(place.name) ?? 0));
    },
  },
  {
    name: 'The fisher, who goes where it pays and buys main rods, bags, tanks and one boat',
    wants: (ware) => ware.main,
    /** Wherever coins and XP together are most, but for a page that the next rod asks for. */
    chooses: (hours, { page }) => {
      const wanted = hours.filter(({ place }) => place.area === page);
      return most(wanted.length ? wanted : hours, ({ water }) => water.coins + water.xp);
    },
  },
];
if (ONLY === 'quests') {
  console.table(
    IN_ORDER.map(({ quest, level, fishing, other, guessed }) => ({
      quest: quest.id,
      kind: quest.kind,
      level,
      asks: quest.needs?.level ?? '',
      fishing: fishing.toFixed(1),
      guessed: guessed.toFixed(1),
      'all else': other.toFixed(1),
      XP: quest.prize.xp,
      coins: quest.prize.coins,
    })),
  );
  process.exit();
}
const climbs = [];
for (const player of players) climbs.push({ ...player, ...(await climb(player)) });

/** Hours that the owner wants the climb to take, by level (`docs/design-bible.md`). */
const PACE = [15, 35, 60, 100, 300];
console.log('When each level is reached, in hours.');
console.table(
  Object.fromEntries(
    climbs.map(({ name, reachedAt }) => [
      name.split(',')[0],
      Object.fromEntries(PACE.map((level) => [level, reachedAt.get(level)?.toFixed(1)])),
    ]),
  ),
);
for (const { name, stages } of climbs) {
  console.log(
    `\n${name.split(',')[0]}: where XP and coins come from, and the time that goes to quests.`,
  );
  console.table(
    stages.map((part) => {
      const xp = Object.values(part.xp).reduce((sum, one) => sum + one, 0);
      const coins = part.fish + part.hall + part.finds + part.traps + part.week + part.quests;
      return {
        levels: part.name,
        hours: part.hours.toFixed(1),
        'XP an hour': fmt(xp / part.hours),
        'XP fishing': share(part.xp.fishing, xp),
        'XP quests': share(part.xp.quests, xp),
        'XP week': share(part.xp.week, xp),
        'XP else': share(part.xp.rest, xp),
        'coins an hour': fmt(coins / part.hours),
        'coins quests': share(part.quests, coins),
        'coins aquarium': share(part.hall, coins),
        'quests done': part.done,
        'time for quests': share(part.questing, part.hours),
      };
    }),
  );
}
if (ONLY === 'pace') process.exit();

console.log(
  `Playing ${ASSUMED.hoursADay} hours a day. Areas after Emberjaw Caldera have no fish yet: what fishing brings there is a target.`,
);
for (const { name, stages, been, mainPath, hours, coins, owned, wants } of climbs) {
  console.log(`\n${name}. Coins an hour in the game.`);
  console.table(
    stages.map((part) => {
      const spent = Object.values(part.spent).reduce((sum, one) => sum + one, 0);
      const earned = part.fish + part.hall + part.finds + part.traps + part.week + part.quests;
      return {
        levels: part.name,
        hours: part.hours.toFixed(1),
        fish: fmt(part.fish / part.hours),
        aquarium: fmt(part.hall / part.hours),
        finds: fmt(part.finds / part.hours),
        'traps, nets': fmt(part.traps / part.hours),
        'week, requests': fmt(part.week / part.hours),
        quests: fmt(part.quests / part.hours),
        'coins in': fmt(earned / part.hours),
        'coins out': fmt(spent / part.hours),
        'aquarium share': share(part.hall, earned),
        'quests share': share(part.quests, earned),
        'left at the end': fmt(part.left),
      };
    }),
  );
  const sums = Object.keys(PLANNED).map((sink) =>
    stages.reduce((sum, part) => sum + part.spent[sink], 0),
  );
  const spent = sums.reduce((sum, one) => sum + one, 0);
  const wanted = WARES.filter(wants);
  console.log(
    `Level ${LEVEL_CAP} after ${hours.toFixed(0)} hours. Earned ${fmt(spent + coins)}, spent ${fmt(spent)}, ${fmt(coins)} left. Bought ${owned.size} of ${wanted.length} things.`,
  );
  console.table(
    Object.entries(PLANNED).map(([sink, plan], index) => ({
      sink,
      coins: fmt(sums[index]),
      'of spending': share(sums[index], spent),
      'of income': share(sums[index], spent + coins),
      planned: `${plan * 100}%`,
    })),
  );
  console.log('Main rods:');
  console.table(
    mainPath.map(({ name: rod, price, level, at }, i) => ({
      rod,
      price: fmt(price),
      'bought at level': level,
      hour: at.toFixed(1),
      'hours after the last': (at - (mainPath[i - 1]?.at ?? 0)).toFixed(1),
    })),
  );
  const where = [...been].filter(([, spentThere]) => spentThere >= 1).sort((a, b) => b[1] - a[1]);
  console.log(
    `Hours at each place: ${where.map(([place, n]) => `${place} ${n.toFixed(0)}`).join(', ')}.`,
  );
}

// Where a trap earns most: beside a dock, or on a hook of the winches, deeper than a line goes.
const pot = bestMade('trap', TRAPS.kinds, 45);
const anHour = 60 / pot.minutes;
console.log(`\nA ${pot.name} for an hour that never stands full, by where it lies.`);
console.table(
  [
    ...PLACES.filter(({ waters }) => !waters).flatMap(({ area }) => {
      const { habitats } = CONTENT.areas.find(({ id }) => id === area);
      return habitats
        .filter(({ liquid }) => !liquid)
        .map(({ id, name }) => ({ name: `${name}, ${area}`, one: trapAt(area, id, pot) }));
    }),
    ...DEEP.map(({ name, area, habitat }) => ({ name, one: trapAt(area, habitat, pot) })),
  ].map(({ name, one }) => ({
    water: name,
    coins: Math.round(one.coins * anHour),
    xp: Math.round(one.xp * anHour),
  })),
);

// ---------------------------------------------------------------------------
// Whether the level on a rod holds anybody up who has the coins for it.

/** Four ways to come by the coins, from fishing alone to tanks that earn day and night. */
const SAVERS = [
  {
    name: 'Fishes, no tanks',
    hoursADay: 2,
    wants: ({ rod, boat }) => rod?.path === 'main' || boat,
  },
  { name: 'The fisher', hoursADay: 2 },
  { name: 'An hour of an evening', hoursADay: 1 },
  // Nobody has it so good: this is as far as coins out of tanks can run ahead of fishing.
  {
    name: 'An hour, tanks for nothing',
    hoursADay: 1,
    tanksGiven: true,
    wants: (ware) => ware.main && !ware.tank,
  },
];
const waits = [];
const usual = ASSUMED.hoursADay;
for (const { name, hoursADay, ...how } of SAVERS) {
  ASSUMED.hoursADay = hoursADay;
  const { mainPath } = await climb({ ...players[1], ...how }, PLACES, 130);
  waits.push({ name, mainPath });
}
ASSUMED.hoursADay = usual;
console.log(
  '\nThe level each kind of player is at with the coins for a main rod, and how long its level then holds them up.',
);
console.table(
  mainRods
    .filter(({ price }) => price > 0)
    .map((rod) => ({
      rod: rod.name,
      asks: rod.level,
      ...Object.fromEntries(
        waits.map(({ name, mainPath }) => {
          const got = mainPath.find((one) => one.rod === rod);
          if (!got?.able) return [name, '-'];
          const minutes = Math.round((got.at - got.able.at) * 60);
          return [name, `${got.able.level}${minutes > 3 ? `, ${minutes} min` : ''}`];
        }),
      ),
    })),
);

const FIRST = 20;
const today = await climb(players[0], PLACES, FIRST - STEP / 2);
const quiet = today.log.filter((hour) => hour.opened.length + hour.bought.length === 0).length;
for (const { name, log, bought, hours } of climbs) {
  const gaps = bought.map(({ at, name: what }, index) => ({
    from: index === 0 ? 0 : bought[index - 1].at,
    to: at,
    what,
  }));
  gaps.push({ from: bought.at(-1).at, to: hours, what: 'the level cap' });
  const longest = gaps.sort((a, b) => b.to - b.from - (a.to - a.from)).slice(0, 3);
  const idle = log.filter((hour) => hour.idle).length;
  console.log(
    `\n${name}:\n  ${idle} of ${log.length} hours end with nothing left on sale to save for.\n  Longest waits between purchases: ${longest
      .map(
        ({ from, to, what }) =>
          `${(to - from).toFixed(0)} hours before ${what} (hour ${from.toFixed(0)})`,
      )
      .join('; ')}.`,
  );
}

console.log(`\nThe collector's first ${FIRST} hours in the areas that are written, hour by hour.`);
console.table(
  today.log.map((hour, index) => ({
    hour: index + 1,
    levels: `${hour.from}-${hour.to}`,
    'new fish': hour.fresh.toFixed(1),
    opened: hour.opened.length > 2 ? `${hour.opened.length} things` : hour.opened.join(', '),
    bought: hour.bought.length > 2 ? `${hour.bought.length} things` : hour.bought.join(', '),
    'saving for': hour.goal,
  })),
);
console.log(
  `${today.log.filter((hour) => hour.idle).length} of these hours end with nothing to save for, and in ${quiet} nothing opened and nothing was bought.`,
);

const [collector] = climbs;
tellLooks(
  Object.fromEntries(
    collector.stages.map((part) => [
      part.name,
      (part.fish + part.hall + part.finds + part.traps + part.week + part.quests) / part.hours,
    ]),
  ),
);
