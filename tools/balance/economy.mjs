// Coins in and out over the whole climb. Run: pnpm economy
//
// A stand-in player fishes from level 1 to the cap in steps of a few minutes,
// earns from fish, the aquarium, traps, nets and finds at sea, and spends at the real
// prices. It answers: does every hour have something to save for, where do the
// coins go, and what is left over? Two players are compared: a collector who
// buys one of everything, and a fisher who buys only the main path.
//
// What is real: prices, levels, the XP curve, the aquarium's and the finds'
// rules, and the fish of areas that are written, played through the catch
// rules and the reel. What is assumed: the numbers under ASSUMED, the targets
// of areas with no fish yet (targets.mjs), and that those areas will have fish
// like those of Coral Steps, priced by their target.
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
  AREAS as CONTENT_AREAS,
  ENCHANTS,
  FLOTSAM,
  LEVELS,
  NETS,
  RECIPES,
  RELICS,
  RODS,
  TRAPS,
  WEEK,
} from '../../packages/content/src/index.ts';
import { CONTENT, SEASONS } from '../../packages/content/src/secret.ts';
import {
  averageGrams,
  catchTable,
  DAY_PARTS,
  hallRates,
  hoursIn,
  hoursKept,
  loadoutStats,
  mayCastInto,
  netFish,
  saleValue,
  totalRate,
  trapFish,
  unlocksReached,
  variantPrices,
  weatherKind,
} from '../../packages/shared/src/index.ts';
import { HALF_OF, NOTHING, OTHER_SECONDS, play, SKIES } from './play.mjs';
import { AREAS, isWritten, LEVEL_CAP, ROD_PRICES, TARGETS, xpToNext } from './targets.mjs';

const ASSUMED = {
  /** Hours a player is in the game each day. */
  hoursADay: Number(process.argv[2] ?? 2),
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
  /** What the rod wears from the altar's level on, and from the level Silver Relics are sold. */
  enchants: {
    coins: ['quicktide', 'full-sail'],
    xp: ['old-hand', 'labour-of-love'],
    none: [],
  }[process.argv[3] ?? 'coins'],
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
const LIKE = 'coral-steps';

/** The chance of each species in one cast, over an area's waters, hours, weathers and seasons. */
function chancesIn(area, rod) {
  const chances = new Map();
  let whole = 0;
  for (const habitat of area.habitats) {
    if (!mayCastInto(rod, habitat.liquid ?? 'water')) continue;
    for (const part of DAY_PARTS) {
      const skies = SKIES[HALF_OF[part.id]];
      for (const weather of new Set(skies)) {
        const often = skies.filter((entry) => entry === weather).length / skies.length;
        const sky = weatherKind(CONTENT.weather, weather);
        for (const season of SEASONS) {
          const weight = hoursIn(part.id) * often;
          whole += weight;
          const table = catchTable(CONTENT, {
            area: area.id,
            habitat: habitat.id,
            time: part.id,
            weather,
            season,
            rod: loadoutStats(rod.stats, NOTHING, part.id, sky),
          });
          for (const { fish, chance } of table) {
            chances.set(fish.id, (chances.get(fish.id) ?? 0) + weight * chance);
          }
        }
      }
    }
  }
  return new Map([...chances].map(([id, sum]) => [id, sum / whole]));
}

/** Per hour with a rod: XP, coins, casts and the chances of each species. */
const fishing = new Map();
function fishingIn(areaId, rod, enchants) {
  const key = `${areaId} ${rod.id} ${enchants.map(({ id }) => id)}`;
  if (!fishing.has(key)) {
    const area = CONTENT_AREAS.find((entry) => entry.id === areaId);
    const { fresh, hours } = play(area, rod, 1000, { ...NOTHING, enchants }, 1, area.habitats, 60);
    const casts = 3600 / (fresh.busy / hours + OTHER_SECONDS);
    fishing.set(key, {
      casts,
      xp: (fresh.xp / hours) * casts,
      coins: (fresh.coins / hours) * casts,
      chances: chancesIn(area, rod),
    });
  }
  return fishing.get(key);
}

/** The same for an area with no fish yet, at its target, with fish like those of Coral Steps. */
function plannedIn(area) {
  if (!fishing.has(area.id)) {
    const chances = chancesIn(
      CONTENT_AREAS.find((entry) => entry.id === LIKE),
      mainRods.at(-1),
    );
    fishing.set(area.id, {
      casts: area.catchesPerHour,
      xp: area.catchesPerHour * area.xpPerCatch,
      coins: area.catchesPerHour * area.coinsPerCatch,
      chances: new Map([...chances].map(([id, chance]) => [`${area.id}:${id}`, chance])),
    });
  }
  return fishing.get(area.id);
}

/** What the rod wears at a level: a plain enchant first, and a rarer one once Silver Relics are sold. */
function enchantsAt(level) {
  const [plain, rarer] = ASSUMED.enchants;
  const from = RELICS.find(({ pool }) => pool === 'strong').sold.level;
  const worn = level >= from ? rarer : level >= ALTAR.level ? plain : undefined;
  return ENCHANTS.filter(({ id }) => id === worn);
}

/** What the enchants add to an area with no fish yet: as much as they do where the fish are like its own. */
function timesWith(enchants, what) {
  const rod = mainRods.at(-1);
  return fishingIn(LIKE, rod, enchants)[what] / fishingIn(LIKE, rod, [])[what];
}

/** An hour's share of a week of jobs, by the farthest area with a band of its own. */
function weekIn(area, level) {
  if (level < WEEK.level) return { coins: 0, xp: 0 };
  const band = WEEK.bands.find((one) => one.area === area.id) ?? WEEK.bands[0];
  const anHour = ASSUMED.jobs / (7 * ASSUMED.hoursADay);
  return { coins: band.coins * anHour, xp: band.xp * anHour };
}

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
const caught = new Map();
function averageOf(key, roll) {
  if (!caught.has(key)) {
    let [coins, xp, count] = [0, 0, 0];
    for (let number = 0; number < 4000; number++) {
      const fish = roll(number);
      if (!fish) continue;
      const { pricePerKg } = CONTENT.fish.find(({ id }) => id === fish.fishId);
      const prices = variantPrices(fish, CONTENT.variants);
      coins += saleValue(pricePerKg, fish.grams, CONTENT.rules, prices);
      xp += fish.xp;
      count++;
    }
    caught.set(key, { coins: coins / count, xp: xp / count });
  }
  return caught.get(key);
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

/** An hour of traps: every place the level opens, in the waters of the area, seen to now and then and full each morning. */
function trapsIn(area, level) {
  const kind = bestMade('trap', TRAPS.kinds, level);
  const places = TRAPS.places.filter((from) => level >= from).length;
  if (!kind || places === 0) return { coins: 0, xp: 0 };
  const written = isWritten(area.id);
  const from = CONTENT_AREAS.find(({ id }) => id === (written ? area.id : LIKE));
  const one = averageOf(`trap ${from.id} ${kind.id}`, (number) => {
    // No trap lies in lava.
    const waters = from.habitats.filter(({ liquid }) => !liquid);
    const habitat = waters[number % waters.length].id;
    const season = SEASONS[number % SEASONS.length];
    return trapFish(CONTENT, TRAPS, { seed: 7, area: from.id, habitat, kind }, number, { season });
  });
  // Where there are no fish yet, as much more as the area's own fish are to bring.
  const times = (what) => (written ? 1 : area[what] / TARGETS[LIKE][what]);
  const fish =
    places * ((ASSUMED.trapsSeenTo * 60) / kind.minutes + kind.holds / ASSUMED.hoursADay);
  return {
    coins: fish * one.coins * times('coinsPerCatch'),
    xp: fish * one.xp * times('xpPerCatch'),
  };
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

/** The game data with stand-in fish in the areas that have none. */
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
    ...CONTENT.fish.filter(({ area }) => isWritten(area)),
    ...AREAS.filter((area) => !isWritten(area.id)).flatMap((area) =>
      CONTENT.fish
        .filter((species) => species.area === LIKE)
        .map((species) => ({
          ...species,
          id: `${area.id}:${species.id}`,
          area: area.id,
          pricePerKg: species.pricePerKg * (area.coinsPerCatch / TARGETS[LIKE].coinsPerCatch),
        })),
    ),
  ],
};
const speciesById = new Map(FULL.fish.map((species) => [species.id, species]));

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
      area: area.id,
      sink: 'rods and crafting',
      main: true,
    };
  });
}

// ---------------------------------------------------------------------------
// The climb.

/** `areas` are those the player can go to, and `until` is the hour to stop at. */
function climb(wants, areas = AREAS, until = Number.POSITIVE_INFINITY) {
  const player = {
    level: 1,
    into: 0,
    coins: 0,
    rod: mainRods[0],
    owned: new Set(),
    tanks: AQUARIUM.tanks.filter((tank) => tank.price === 0).map((tank) => tank.id),
    /** How many of each species are expected to have been landed. */
    landed: new Map(),
    boat: false,
  };
  const newSpend = () => Object.fromEntries(Object.keys(PLANNED).map((sink) => [sink, 0]));
  const newPart = (name) => ({
    name,
    hours: 0,
    fish: 0,
    hall: 0,
    finds: 0,
    traps: 0,
    week: 0,
    spent: newSpend(),
    left: 0,
  });
  const byArea = new Map();
  const log = [];
  const bought = [];
  let hall = { coins: 0, xp: 0 };
  let hallAge = 1;
  let hours = 0;

  const pageOf = (areaId) => {
    const local = FULL.fish.filter((species) => species.area === areaId);
    return (
      local.filter((species) => (player.landed.get(species.id) ?? 0) >= 1).length / local.length
    );
  };
  const reached = (areaId) =>
    !areaId ||
    ((areas.find((area) => area.id === areaId)?.from ?? Number.POSITIVE_INFINITY) <= player.level &&
      (areaId === areas[0].id || player.boat));
  const onSale = (ware) =>
    !player.owned.has(ware) &&
    ware.level <= player.level &&
    reached(ware.area) &&
    (!ware.page || pageOf(ware.page.area) >= (ware.page.share ?? 1));
  // The next thing saved for: the cheapest, but a main rod is worth waiting twice as long for.
  const weigh = (ware) => (ware.rod?.path === 'main' || ware.name.includes(' rod') ? 0.5 : 1);
  const nextGoal = () =>
    WARES.filter((ware) => wants(ware) && onSale(ware)).sort(
      (a, b) => a.price * weigh(a) - b.price * weigh(b),
    )[0];

  while (player.level < LEVEL_CAP && hours < until) {
    const area = areas.filter((entry) => reached(entry.id)).at(-1);
    if (!byArea.has(area.id)) byArea.set(area.id, newPart(area.name));
    const part = byArea.get(area.id);
    const hour = Math.floor(hours + 1e-9);
    log[hour] ??= { area: area.name, from: player.level, bought: [], opened: [], fresh: 0 };
    const now = log[hour];

    const enchants = enchantsAt(player.level);
    const water = isWritten(area.id) ? fishingIn(area.id, player.rod, enchants) : plannedIn(area);
    // The targets of an area with no fish yet are for a bare rod.
    const times = (what) => (isWritten(area.id) ? 1 : timesWith(enchants, what));
    const sailing = player.boat ? ASSUMED.sailing * STEP : 0;
    const active = STEP - sailing;
    const casts = water.casts * active;
    for (const [id, chance] of water.chances) {
      const before = player.landed.get(id) ?? 0;
      player.landed.set(id, before + chance * casts);
      // The chance that the first of a species comes in this step.
      now.fresh += (1 - chance) ** (before / chance) * (1 - (1 - chance) ** casts);
    }

    // The aquarium, worked out again now and then: it changes slowly.
    if (player.level >= AQUARIUM.level && hallAge++ % 10 === 0) {
      const room = AQUARIUM.tanks
        .filter((tank) => player.tanks.includes(tank.id))
        .reduce((sum, tank) => sum + tank.holds, 0);
      const fish = [...player.landed]
        .filter(([, count]) => count >= 1)
        .map(([id]) => {
          const species = speciesById.get(id);
          return { id, fishId: id, grams: averageGrams(species, FULL.rules), habitat: '' };
        });
      const best = [...hallRates(fish, FULL, (id) => player.landed.get(id) ?? 0).values()];
      hall = totalRate(best.slice(0, room));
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
    const fromFish = water.coins * times('coins') * active;
    const traps = trapsIn(area, player.level);
    const nets = player.boat ? netsIn(player.level) : { coins: 0, xp: 0 };
    const fromTraps = (traps.coins + nets.coins) * STEP;
    const jobs = weekIn(area, player.level);
    const fromWeek = jobs.coins * STEP;
    const forAltar = Math.min(player.coins, altarIn(player.level) * STEP);
    const forBait = casts * ASSUMED.baited * ASSUMED.baitPrice;
    const forFood = (food.price / food.hours) * hallHours;

    player.coins +=
      fromFish + fromHall + fromFinds + fromTraps + fromWeek - forBait - forFood - forAltar;
    player.into +=
      water.xp * times('xp') * active +
      hall.xp * food.multiplier * hallHours +
      (traps.xp + nets.xp + jobs.xp) * STEP;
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
        ...areas
          .filter((entry) => entry.from > before && entry.from <= player.level)
          .map((entry) => entry.name),
      );
    }

    for (let goal = nextGoal(); goal && goal.price <= player.coins; goal = nextGoal()) {
      player.coins -= goal.price;
      player.owned.add(goal);
      part.spent[goal.sink] += goal.price;
      if (goal.rod?.path === 'main') player.rod = goal.rod;
      if (goal.boat) player.boat = true;
      if (goal.xp) player.into += goal.xp;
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
    byArea: [...byArea.values()],
    log,
    bought,
    hours,
    coins: player.coins,
    owned: player.owned,
  };
}

// ---------------------------------------------------------------------------
// What it prints.

const players = [
  { name: 'The collector, who buys one of everything', wants: () => true },
  { name: 'The fisher, who buys main rods, bags, tanks and one boat', wants: (ware) => ware.main },
];
const climbs = players.map((player) => ({ ...player, ...climb(player.wants) }));

console.log(
  `Playing ${ASSUMED.hoursADay} hours a day. Areas after Emberjaw Caldera have no fish yet: their numbers are targets.`,
);
for (const { name, byArea, hours, coins, owned, wants } of climbs) {
  console.log(`\n${name}. Coins an hour in the game.`);
  console.table(
    byArea.map((part) => {
      const spent = Object.values(part.spent).reduce((sum, one) => sum + one, 0);
      const earned = part.fish + part.hall + part.finds + part.traps + part.week;
      return {
        area: part.name,
        hours: part.hours.toFixed(1),
        fish: fmt(part.fish / part.hours),
        aquarium: fmt(part.hall / part.hours),
        finds: fmt(part.finds / part.hours),
        'traps, nets': fmt(part.traps / part.hours),
        'the week': fmt(part.week / part.hours),
        'coins in': fmt(earned / part.hours),
        'coins out': fmt(spent / part.hours),
        'aquarium share': share(part.hall, earned),
        'left at the end': fmt(part.left),
      };
    }),
  );
  const sums = Object.keys(PLANNED).map((sink) =>
    byArea.reduce((sum, part) => sum + part.spent[sink], 0),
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
}

const FIRST = 20;
const today = climb(
  () => true,
  AREAS.filter((area) => isWritten(area.id)),
  FIRST - STEP / 2,
);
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
