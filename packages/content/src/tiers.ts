import { CLAMS } from './clams.ts';
import { SMALL_PLACES } from './places/index.ts';
import { LARGE_PLACES } from './places/large.ts';
import { RARITIES } from './rarities.ts';
import {
  type AreaId,
  type Content,
  type Crew,
  type Earn,
  type LookStylePart,
  type Quest,
  RARITY_IDS,
} from './types.ts';

/**
 * The tier of every thing a player can own, in the names and colours that fish have. It
 * says what a thing is worth and changes nothing that it does.
 *
 * **Nobody writes a tier down.** It follows from one question: how far up the climb does
 * somebody come by this? The climb has eight areas, and each has one of the first eight
 * tiers, so what the shops of Mistmere Fen sell is Rare and what those of Frostspire Reach
 * sell is Legendary. What comes by luck, or for beating a boss, stands a step higher. A new
 * rod, bobber or recipe has its tier the moment it has its level, its price or its `earn`.
 */

/** Trash is for things alone: no fish is ever called that. */
export const TIER_IDS = ['trash', ...RARITY_IDS] as const;
export type TierId = (typeof TIER_IDS)[number];

export const TIERS: readonly { id: TierId; name: string }[] = [
  { id: 'trash', name: 'Trash' },
  ...RARITIES.map(({ id, name }) => ({ id, name })),
];

export const THING_KINDS = [
  'rod',
  'bait',
  'bobber',
  'charm',
  'part',
  'relic',
  'boat',
  'bag',
  'trap',
  'net',
  'decor',
  /** Named by its part and its style, such as `hat/crown`. */
  'look',
] as const;
export type TieredKind = (typeof THING_KINDS)[number];

/**
 * The climb as `pnpm pacing` prints it: the hours a player who only fishes spends in each
 * area, and the coins an hour brings there.
 */
export const CLIMB: Readonly<Partial<Record<AreaId, { hours: number; coins: number }>>> = {
  lanternquay: { hours: 5, coins: 2_000 },
  'coral-steps': { hours: 15, coins: 4_800 },
  'mistmere-fen': { hours: 28, coins: 11_700 },
  'emberjaw-caldera': { hours: 51, coins: 20_000 },
  'frostspire-reach': { hours: 74, coins: 30_000 },
  'stormcrown-isles': { hours: 103, coins: 42_000 },
  'sunken-choir': { hours: 151, coins: 58_000 },
  godsdeep: { hours: 218, coins: 80_000 },
};

/** What is only for looks is bought from this share of all the coins that have come in by then. */
const FOR_LOOKS = 0.1;
/** Catches in an hour. */
const CATCHES = 120;
/** One fish in so many is of the one species somebody masters. */
const OF_ONE = 6;
/** Catches until one is a Giant, a Shiny or in a new coat, on the whole. */
const UNTIL = { giant: 65, shiny: 130, coat: 27 } as const;
/**
 * Hours for a buried chest, a week's card, a landing at a hunt, one of trust with a crew, one good bargain
 * and one fish that somebody asked for.
 */
const HOURS = { chest: 1, card: 10, hunt: 4, trust: 0.1, bargain: 1, asked: 0.25 } as const;
/** Something that comes up less often than one fish in this many stands a step higher, and two. */
const SCARCE = { one: 100, two: 1_000 } as const;
/** The rating at which a guild may buy or is given a thing, for each step from Uncommon on. */
const GUILD_STEPS = [4_000, 10_000, 40_000] as const;
/** Trophies of a guild, by how good a month it was. */
const TROPHIES: Readonly<Record<string, TierId>> = {
  gold: 'legendary',
  silver: 'epic',
  bronze: 'rare',
  painted: 'uncommon',
};

/** The game data that tiers are worked out from. All of it public. */
export type TierContent = Pick<
  Content,
  | 'aquarium'
  | 'areas'
  | 'bags'
  | 'baits'
  | 'boats'
  | 'bobbers'
  | 'book'
  | 'bosses'
  | 'charms'
  | 'cups'
  | 'crews'
  | 'dreams'
  | 'festivals'
  | 'fish'
  | 'guilds'
  | 'hidden'
  | 'homes'
  | 'levels'
  | 'looks'
  | 'market'
  | 'nets'
  | 'parts'
  | 'quests'
  | 'raftmarket'
  | 'recipes'
  | 'relics'
  | 'rods'
  | 'townsfolk'
  | 'sea'
  | 'traps'
>;

/** Where on the climb something is come by, and how many steps over the tier of that place it stands. */
interface At {
  level: number;
  steps?: number;
}

/** The tier of a thing by its kind and id, `rod/moonrake-rod` and the like. */
export type Tiers = ReadonlyMap<string, TierId>;

/** The tiers of everything in the game data. */
export function tiersOf(content: TierContent): Tiers {
  const bands = content.areas.flatMap(({ id, levels }) => {
    const climb = CLIMB[id];
    return levels && climb ? [{ ...levels, ...climb }] : [];
  });
  const last = bands.length - 1;

  /** Walks the areas until `need` of what each holds has been passed, and gives the level there. */
  const levelAfter = (need: number, holds: (band: (typeof bands)[number]) => number): number => {
    let left = need;
    for (const band of bands) {
      const all = holds(band);
      if (left < all) return band.from + ((band.to - band.from) * left) / all;
      left -= all;
    }
    return content.levels.cap;
  };
  const byHours = (hours: number): number => levelAfter(hours, (band) => band.hours);
  const byCatches = (catches: number): number => byHours(catches / CATCHES);
  /** For what has a price and no level: only looks. */
  const byPrice = (coins: number): number =>
    levelAfter(coins / FOR_LOOKS, (band) => band.hours * band.coins);

  const tierAt = ({ level, steps = 0 }: At): TierId => {
    // At the very end of the climb there is one step more.
    const area = bands.findIndex(({ to }) => level < to);
    const step = (area < 0 ? last + 1 : area) + steps;
    return RARITY_IDS[Math.min(step, RARITY_IDS.length - 1)] ?? 'common';
  };

  /**
   * The levels an area is for. A region of small places has none of its own: it goes with
   * the first area of the climb whose fish bring as much XP.
   */
  const levelsOf = (id: AreaId | undefined): { from: number; to: number } => {
    const area = content.areas.find((one) => one.id === id);
    const like = content.areas.find(
      ({ levels, baseXp }) => levels && baseXp >= (area?.baseXp ?? 0),
    );
    return area?.levels ?? like?.levels ?? { from: 1, to: 2 };
  };
  const placeArea = (placeId: string | undefined): AreaId | undefined =>
    content.areas.find(({ id }) => id === placeId)?.id ??
    [...SMALL_PLACES, ...LARGE_PLACES].find(({ sea }) => sea.id === placeId)?.area;

  /** A quest is met by the level, the quests and the place it asks for, or else where its giver is. */
  const levelOfQuest = ({ needs, giver }: Quest): number => {
    const before = (needs?.quests ?? []).flatMap((id) => {
      const quest = content.quests.find((one) => one.id === id);
      return quest ? [levelOfQuest(quest)] : [];
    });
    const known = [
      ...before,
      ...(needs?.level === undefined ? [] : [needs.level]),
      ...(needs?.visited === undefined ? [] : [levelsOf(placeArea(needs.visited)).from]),
    ];
    if (known.length > 0) return Math.max(...known);
    const who = content.townsfolk.people.find(({ id }) => id === giver);
    // Whoever is on none of the islands goes about on one that walks or floats.
    if (!who || who.area === 'open-sea') return levelsOf(content.raftmarket.area).from;
    const away = (place: { x: number; z: number }): number =>
      Math.hypot(place.x - who.x, place.z - who.z);
    const [place] = [...content.sea.places].sort((a, b) => away(a) - away(b));
    return levelsOf(placeArea(place?.id)).from;
  };

  const madeAt = (kind: string, id: string): At => ({
    level: Math.min(
      ...content.recipes
        .filter(({ makes }) => makes.kind === kind && makes.id === id)
        .map(({ level }) => level),
      content.levels.cap,
    ),
  });

  const guildThing = (thing: string): TierId => {
    const finish = /^trophy-[a-z]+-([a-z]+)$/.exec(thing)?.[1];
    if (finish) return TROPHIES[finish] ?? 'uncommon';
    const { gear, gifts } = content.guilds;
    const { rating = 0 } =
      [...gear, ...gifts].find(({ id }) => id === thing || thing.endsWith(id)) ?? {};
    return RARITY_IDS[1 + GUILD_STEPS.filter((least) => rating >= least).length] ?? 'uncommon';
  };

  const earned = (kind: string, id: string, earn: Earn | undefined): TierId => {
    // Everybody's from the first day.
    if (!earn) return 'common';
    if (earn.by === 'guild') return guildThing(earn.thing);
    // A step under the fish that it takes: one of them is enough.
    if (earn.by === 'rarity') {
      return RARITY_IDS[Math.max(0, RARITY_IDS.indexOf(earn.rarity) - 1)] ?? 'common';
    }
    return tierAt(earnedAt(kind, id, earn));
  };
  const earnedAt = (kind: string, id: string, earn: Earn): At => {
    const share = (area: AreaId, part: number): At => {
      const { from, to } = levelsOf(area);
      return { level: from + (to - from) * part };
    };
    switch (earn.by) {
      case 'page':
        return share(earn.area, earn.share ?? 1);
      // The last page of all is of the last waters.
      case 'book':
        return share('godsdeep', 1);
      case 'fish': {
        const area = content.fish.find((fish) => earn.fish.includes(fish.id))?.area;
        const page = content.fish.filter((fish) => fish.area === area).length;
        return area ? share(area, earn.fish.length / page) : { level: 1 };
      }
      case 'mastery':
        return {
          level: byCatches(earn.species * OF_ONE * (content.book.mastery[earn.tier - 1] ?? 0)),
        };
      case 'catches':
        return { level: byCatches(earn.catches) };
      case 'giant':
        return { level: byCatches(earn.species * UNTIL.giant), steps: 1 };
      case 'shiny':
        return { level: byCatches(earn.species * UNTIL.shiny), steps: 1 };
      case 'coats':
        return { level: byCatches(earn.coats * UNTIL.coat), steps: 1 };
      case 'chests':
        return { level: byHours(earn.chests * HOURS.chest) };
      case 'cards':
        return { level: byHours(earn.cards * HOURS.card) };
      case 'hunt':
        return { level: byHours(earn.landings * HOURS.hunt), steps: 1 };
      case 'hunts':
        return { level: byHours(earn.kinds * HOURS.hunt), steps: 1 };
      case 'level':
      case 'species':
        return { level: earn.level };
      // Whoever loses many is seldom far on.
      case 'lost':
        return { level: 1, steps: 1 };
      // Only ever sent by the maker of the game.
      case 'post':
        return { level: 1, steps: 2 };
      case 'quest': {
        const quest = content.quests.find((one) => one.id === earn.quest);
        return { level: quest ? levelOfQuest(quest) : 1 };
      }
      // By the count alone: whoever asks lives where one begins, or does by the time one has come so far.
      case 'asked':
        return { level: byHours(earn.count * HOURS.asked) };
      case 'requests':
        return { level: byHours(earn.count * HOURS.asked) };
      // Whoever has a dozen has been to every shop on the way.
      case 'rods':
        return { level: byHours(earn.rods * 10), steps: 1 };
      case 'boss': {
        const area = content.bosses.find((boss) => boss.id === earn.boss)?.area;
        const hard = earn.unhurt === true || earn.wins > 2;
        return { level: levelsOf(area).from, steps: hard ? 2 : 1 };
      }
      case 'places': {
        const island = content.hidden.find((place) => place.id === earn.ids[0])?.island;
        return { level: levelsOf(placeArea(island)).from };
      }
      case 'cup':
        return { level: levelsOf(content.cups.area).from };
      case 'homes':
        return { level: levelsOf(content.homes.lit.area).from };
      case 'dreams':
        return { level: levelsOf(content.dreams.area).from };
      // The lamplighter's old lamps, down in the low harbour.
      case 'lamps':
        return { level: levelsOf('low-harbour').from };
      // The window of the Unpaid Bill, which both living crews have to swear for.
      case 'rounds':
        return { level: levelsOf('unpaid-bill').from };
      case 'whiteout':
        return { level: levelsOf('frostspire-reach').from };
      // Evenings in the ring of Old Daylight, one to a day of the game.
      case 'evenings':
        return { level: 140 };
      // By then nearly everybody has lost a great fish (`pnpm unlanded`).
      case 'unlanded':
      // They cross once an hour, far out, where the first boats seldom go.
      case 'pod':
      case 'glides':
      case 'chase':
      case 'firsts':
      case 'stars':
      case 'whispers':
        return { level: 40 };
      // Nothing but company, on Lanternquay.
      case 'together':
        return { level: 1 };
      case 'laid':
        return { level: levelsOf('old-daylight').from };
      case 'swap':
        return { level: levelsOf(content.raftmarket.area).from };
      // As anything else for coins and looks: by what it costs.
      case 'stall': {
        const wares = content.market.stalls.flatMap((stall) => stall.wares);
        return { level: byPrice(wares.find((ware) => ware.id === earn.thing)?.price ?? 1) };
      }
      case 'festival': {
        // What is given there for days of help counts as the dearest of what is sold there.
        const wares = content.festivals.flatMap(({ stall }) => stall.wares);
        const dearest = Math.max(...wares.map(({ price }) => price));
        return { level: byPrice(wares.find((ware) => ware.id === earn.thing)?.price ?? dearest) };
      }
      case 'wardrobe':
      case 'crate':
        return { level: byPrice(earn.price) };
      case 'blown':
        return { level: levelsOf('ember-isles').from };
      case 'crew': {
        // The hours of work until then, for the third crew with those of both others before it.
        const last = (crew: Crew): number => crew.ranks.at(-1)?.trust ?? 0;
        const crew = content.crews.crews.find((one) => one.id === earn.crew);
        const before = content.crews.crews.filter(({ id: one }) => crew?.after?.includes(one));
        const trust = before.reduce((sum, one) => sum + last(one), 0);
        const own = crew?.ranks[earn.rank - 1]?.trust ?? 0;
        // A ship is a step over the hours that went into it.
        return { level: byHours((trust + own) * HOURS.trust), steps: earn.rank === 5 ? 1 : 0 };
      }
      case 'bargains':
        return { level: byHours(earn.count * HOURS.bargain) };
      case 'guildPoints':
        return { level: byHours(earn.points / 100) };
      case 'made':
        return madeAt(kind, id);
      // Under the high cliffs, for whoever comes back on five days.
      case 'grown':
        return share('far-isles', 0.6);
      case 'rarity':
      case 'guild':
        return { level: 1 };
    }
  };
  const scarce = (every: number): number => (every >= SCARCE.two ? 2 : every >= SCARCE.one ? 1 : 0);

  const tiers = new Map<string, TierId>();
  const put = (kind: TieredKind, id: string, tier: TierId): void =>
    void tiers.set(`${kind}/${id}`, tier);
  /** Something for looks: by its price if it is sold, or else by what earns it. */
  const forLooks = (kind: TieredKind, id: string, price: number, earn: Earn | undefined): void =>
    put(kind, id, price > 0 ? tierAt({ level: byPrice(price) }) : earned(kind, id, earn));

  for (const { id, level, path } of content.rods) {
    put('rod', id, tierAt({ level, steps: path === 'boss' ? 1 : 0 }));
  }
  for (const { id, level, soldIn } of content.baits) {
    // A moth is caught, by whoever has the net for it.
    const caught = soldIn === null ? levelsOf(placeArea('mothwick-wood')).from : 1;
    put('bait', id, tierAt({ level: Math.max(level, caught) }));
  }
  for (const { id, price, earn } of content.bobbers) forLooks('bobber', id, price, earn);
  for (const { id, price, earn } of content.aquarium.decor) forLooks('decor', id, price, earn);
  for (const { id, earn } of content.charms) put('charm', id, earned('charm', id, earn));
  for (const { id, level, earn } of content.boats) {
    put('boat', id, earn ? earned('boat', id, earn) : tierAt({ level }));
  }
  for (const { id, level } of content.bags) put('bag', id, tierAt({ level }));
  for (const { id } of content.traps.kinds) put('trap', id, tierAt(madeAt('trap', id)));
  for (const { id } of content.nets.kinds) put('net', id, tierAt(madeAt('net', id)));
  for (const { id, area, from, junk } of content.parts) {
    const steps =
      from.by === 'clam'
        ? scarce(1 / (CLAMS.pearls.find(({ pearl }) => pearl === id)?.chance ?? 1))
        : from.by === 'boss' || from.by === 'seam' || from.by === 'pit'
          ? 1
          : scarce(from.by === 'area' ? from.every : 1);
    put('part', id, junk ? 'trash' : tierAt({ level: levelsOf(area).from, steps }));
  }
  for (const { id, drop } of content.relics) {
    put('relic', id, tierAt({ level: drop.level ?? 1, steps: scarce(drop.every) }));
  }
  for (const [part, styles] of Object.entries(content.looks.styles)) {
    for (const { id, earn } of styles) {
      put('look', lookId(part as LookStylePart, id), earned('look', id, earn));
    }
  }
  return tiers;
}

/** What a look is called among the tiers. */
export const lookId = (part: LookStylePart, style: string): string => `${part}/${style}`;
