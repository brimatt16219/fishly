import type {
  AreaId,
  Bait,
  BookRules,
  Charm,
  Earn,
  FishSpecies,
  Levels,
  RarityId,
  RodStats,
  StatChange,
  TimeOfDay,
  WeatherKind,
} from '@fishly/content';
import {
  FAMOUS,
  FESTIVAL_PAGE,
  GREAT_PAGE,
  pageOf,
  RARITY_IDS,
  TRAVEL_PAGE,
} from '@fishly/content';
import { type BookRecord, masteryTier } from './book.ts';
import type { CrewRanks } from './crews.ts';
import { isWatch } from './night.ts';
import { didTogether } from './together.ts';
import { HEARSAY_PAGE, type UnlandedDeeds } from './unlanded.ts';

/**
 * What a player fishes with besides the rod: one bait and up to three
 * charms. The room fixes it at the cast, so changing it while the bobber is
 * out counts from the next one.
 */
export interface Loadout {
  bait?: Bait;
  charms: readonly Charm[];
}

/** Past these a stat would run away: a bite at once, or a fish that hardly moves. */
const MOST = { lure: 90, calm: 90 } as const;

/** Whether a charm's stats count at this hour, in the waters of this area. */
const awake = (charm: Charm, time: TimeOfDay, area: AreaId | undefined): boolean =>
  (charm.time === undefined || charm.time.includes(time)) &&
  (charm.area === undefined || charm.area === area);

/** The rod's stats with the bait's, the charms' and the weather's added. Strength is the rod's alone. */
export function loadoutStats(
  rod: RodStats,
  loadout: Loadout,
  time: TimeOfDay,
  weather?: WeatherKind,
  area?: AreaId,
  more: readonly StatChange[] = [],
): RodStats {
  const total = { ...rod };
  const changes = [
    loadout.bait?.stats,
    ...loadout.charms.filter((charm) => awake(charm, time, area)).map((charm) => charm.stats),
    ...more,
  ];
  for (const change of changes) {
    total.lure += change?.lure ?? 0;
    total.luck += change?.luck ?? 0;
    total.control += change?.control ?? 0;
    total.calm += change?.calm ?? 0;
  }
  total.lure += weather?.effects.lure ?? 0;
  total.calm += weather?.effects.calm ?? 0;
  // A rod already past a limit keeps what it has.
  total.lure = Math.min(total.lure, Math.max(MOST.lure, rod.lure));
  total.calm = Math.min(total.calm, Math.max(MOST.calm, rod.calm));
  return total;
}

/** How many times likelier the ordinary coats are. */
export function coatBoost(loadout: Loadout): number {
  return loadout.charms.reduce(
    (product, charm) => product * (charm.coats ?? 1),
    loadout.bait?.coats ?? 1,
  );
}

/** The chance that a bite leaves the bait on the hook. */
export function baitKept(loadout: Loadout): number {
  return 1 - loadout.charms.reduce((spent, charm) => spent * (1 - (charm.keepsBait ?? 0)), 1);
}

/** How many charms a player of this level may wear at once. */
export function charmSlots(level: number, levels: Levels): number {
  return levels.charmSlots.filter((needed) => level >= needed).length;
}

/** The game data that earning a thing is measured by. All of it public. */
export interface EarnRules {
  fish: readonly FishSpecies[];
  book: BookRules;
}

/** What a player has done besides catching fish, for things earned by it. */
export interface Deeds {
  /** Their level. */
  level?: number;
  /** Buried chests dug up. */
  chests?: number;
  /** Fish that got away from them in the fight. */
  lost?: number;
  /** Weekly cards filled. */
  cards?: number;
  /** Quests finished, by id. */
  quests?: readonly string[];
  /** Hidden places found, by id. */
  places?: readonly string[];
  /** The most waters of one cup's way they have landed a fish on. */
  cup?: number;
  /** In how many of the giant's dreams they have landed a fish. */
  dreams?: number;
  /** Evenings in the ring of Old Daylight. */
  evenings?: number;
  /** What they have done with the Unlanded: the card picked up, and how many fish were told and landed there. */
  unlanded?: UnlandedDeeds;
  /** Whole minutes on a boat beside the travelling whales. */
  pod?: number;
  /** How many of the ways down by glider they have been. */
  glides?: number;
  /** How often they were first at the sea (`chase.ts`). */
  chases?: number;
  /** What they have done with somebody else (`together.ts`). */
  together?: readonly string[];
  /** How many Firsts they have (`firsts.ts`). */
  firsts?: number;
  /** To how many of the old houses of Mistmere Fen they have seen somebody home. */
  homes?: number;
  /** Whether they have ever walked the lamplighter's round in a quick time. */
  quickLamps?: boolean;
  /** Whole rounds served in the Unpaid Bill. */
  rounds?: number;
  /** What they have from guilds, by id, that is not kept with the bobbers, the rods or the decorations. */
  guild?: readonly string[];
  /** How many fish they have brought to people who ask for them. */
  brought?: readonly { person: string; done: number }[];
  /** How many rods they own, the first among them. */
  rods?: number;
  /** Points earned for guilds, over all months. */
  guildPoints?: number;
  /** Bosses beaten: how often, and whether ever nearly unhurt. */
  bosses?: readonly { boss: string; wins: number; unhurt: boolean }[];
  /** Their rank with each of the crews of Lashings, and what they have had of Jethro for the least he takes. */
  crews?: CrewRanks;
  bargains?: number;
  /** Great fish landed in the hunts. */
  hunts?: readonly { hunt: string; landings: number }[];
}

/**
 * How far a player's book has come toward earning something: `have` of
 * `need`, and earned when they are equal. The room decides by it, and the
 * browser shows it.
 */
export function earnProgress(
  earn: Earn,
  rules: EarnRules,
  book: Iterable<BookRecord>,
  deeds: Deeds = {},
): { have: number; need: number } {
  const records = [...book];
  const out = (have: number, need: number) => ({ have: Math.min(have, need), need });
  const some = (test: (record: BookRecord) => boolean): number => records.filter(test).length;
  switch (earn.by) {
    case 'page':
      return ofPage(earn, rules.fish, records);
    case 'book': {
      const all = bookAreas(rules.fish).map((area) => ofPage({ area }, rules.fish, records));
      return {
        have: all.reduce((sum, { have }) => sum + have, 0),
        need: all.reduce((sum, { need }) => sum + need, 0),
      };
    }
    case 'mastery':
      return out(
        some((record) => masteryTier(record.catches, rules.book) >= earn.tier),
        earn.species,
      );
    case 'rarity': {
      const rare = new Set(
        rules.fish.filter((fish) => atLeast(fish.rarity, earn.rarity)).map((fish) => fish.id),
      );
      return out(
        some((record) => record.catches > 0 && rare.has(record.fishId)),
        1,
      );
    }
    case 'catches':
      return out(
        records.reduce((sum, record) => sum + record.catches, 0),
        earn.catches,
      );
    case 'giant':
      return out(
        some((record) => record.giant),
        earn.species,
      );
    case 'shiny':
      return out(
        some((record) => record.shiny),
        earn.species,
      );
    case 'coats':
      // A famous fish is kept as a coat is, and is none.
      return out(
        new Set(
          records.flatMap(({ coats }) =>
            coats.filter((id) => !FAMOUS.some((one) => one.id === id)),
          ),
        ).size,
        earn.coats,
      );
    case 'chests':
      return out(deeds.chests ?? 0, earn.chests);
    case 'lost':
      return out(deeds.lost ?? 0, earn.fish);
    // Handed over by the workbench, the stalls and the week, never by the book.
    case 'made':
    case 'grown':
    case 'blown':
    case 'swap':
    case 'stars':
    case 'whispers':
    case 'laid':
    case 'whiteout':
      return out(0, 1);
    // Clothes bought at Undersold or at the wardrobe are kept with a guild's gifts, and are told by them.
    case 'stall':
    case 'festival':
    case 'wardrobe':
    case 'crate':
      return out(deeds.guild?.includes(earn.thing) ? 1 : 0, 1);
    case 'level':
      return out(deeds.level ?? 1, earn.level);
    case 'fish':
      return out(
        some((record) => earn.fish.includes(record.fishId) && record.catches > 0),
        earn.fish.length,
      );
    case 'species': {
      const caught = records.find(({ fishId }) => fishId === earn.fish)?.catches ?? 0;
      // The last of them is kept back until they have the level for it.
      const isOld = (deeds.level ?? 1) >= earn.level;
      return out(isOld ? caught : Math.min(caught, earn.catches - 1), earn.catches);
    }
    case 'cards':
      return out(deeds.cards ?? 0, earn.cards);
    case 'cup':
      return out(deeds.cup ?? 0, earn.waters);
    case 'dreams':
      return out(deeds.dreams ?? 0, earn.count);
    case 'homes':
      return out(deeds.homes ?? 0, earn.count);
    case 'evenings':
      return out(deeds.evenings ?? 0, earn.count);
    case 'glides':
      return out(deeds.glides ?? 0, earn.courses);
    case 'chase':
      return out(deeds.chases ?? 0, earn.wins);
    case 'together':
      return didTogether(deeds.together ?? [], earn.did);
    case 'pod':
      return out(deeds.pod ?? 0, earn.minutes);
    case 'firsts':
      return out(deeds.firsts ?? 0, earn.count);
    case 'unlanded': {
      const { card = false, told = 0, landed = 0 } = deeds.unlanded ?? {};
      return out(
        earn.did === 'card' ? (card ? 1 : 0) : earn.did === 'told' ? told : landed,
        earn.count,
      );
    }
    case 'lamps':
      return out(deeds.quickLamps ? 1 : 0, 1);
    case 'rounds':
      return out(deeds.rounds ?? 0, earn.count);
    case 'places':
      return out(earn.ids.filter((id) => deeds.places?.includes(id)).length, earn.ids.length);
    case 'quest':
      return out(deeds.quests?.includes(earn.quest) ? 1 : 0, 1);
    case 'asked':
      return out(
        deeds.brought?.find(({ person }) => person === earn.person)?.done ?? 0,
        earn.count,
      );
    // One short of it until the level is there too.
    case 'requests':
    case 'rods': {
      const brought = deeds.brought?.reduce((sum, { done }) => sum + done, 0) ?? 0;
      const [have, need] =
        earn.by === 'rods' ? [deeds.rods ?? 1, earn.rods] : [brought, earn.count];
      return out((deeds.level ?? 1) < earn.level ? Math.min(have, need - 1) : have, need);
    }
    case 'guild':
    case 'post':
      return out(deeds.guild?.includes(earn.thing) ? 1 : 0, 1);
    case 'guildPoints':
      return out(deeds.guildPoints ?? 0, earn.points);
    case 'boss': {
      const beaten = deeds.bosses?.find(({ boss }) => boss === earn.boss);
      return out(earn.unhurt && !beaten?.unhurt ? 0 : (beaten?.wins ?? 0), earn.wins);
    }
    case 'hunt':
      return out(deeds.hunts?.find(({ hunt }) => hunt === earn.hunt)?.landings ?? 0, earn.landings);
    case 'hunts':
      return out(
        deeds.hunts?.filter(({ hunt, landings }) => landings > 0 && !isWatch(hunt)).length ?? 0,
        earn.kinds,
      );
    case 'crew':
      return out(deeds.crews?.[earn.crew] ?? 0, earn.rank);
    case 'bargains':
      return out(deeds.bargains ?? 0, earn.count);
  }
}

export function isEarned(
  earn: Earn,
  rules: EarnRules,
  book: Iterable<BookRecord>,
  deeds: Deeds = {},
): boolean {
  const { have, need } = earnProgress(earn, rules, book, deeds);
  return need > 0 && have >= need;
}

const atLeast = (rarity: RarityId, than: RarityId): boolean =>
  RARITY_IDS.indexOf(rarity) >= RARITY_IDS.indexOf(than);

/**
 * The areas whose pages make the whole book: what travels comes when it comes, a festival's fish
 * once a year, of the great fish there are always more, and nobody is made to lose one for Hearsay.
 */
const bookAreas = (fish: readonly FishSpecies[]): AreaId[] =>
  [...new Set(fish.map(({ area }) => area))].filter(
    (area) =>
      area !== GREAT_PAGE &&
      area !== TRAVEL_PAGE &&
      area !== FESTIVAL_PAGE &&
      area !== HEARSAY_PAGE,
  );

/** Whether the page just finished, whether or not the records have its last fish yet, was the last of the whole book. */
export function finishesBook(
  finished: AreaId,
  fish: readonly FishSpecies[],
  records: readonly BookRecord[],
): boolean {
  const areas = bookAreas(fish);
  if (!areas.includes(finished)) return false;
  return areas.every((area) => {
    const { have, need } = ofPage({ area }, fish, records);
    return area === finished || have >= need;
  });
}

function ofPage(
  { area, share = 1 }: { area: AreaId; share?: number },
  fish: readonly FishSpecies[],
  records: readonly BookRecord[],
) {
  const page = pageOf(fish, area);
  const need = Math.ceil(page.length * share);
  const caught = new Set(
    records.filter((record) => record.catches > 0).map((record) => record.fishId),
  );
  const have = page.filter((species) => caught.has(species.id)).length;
  return { have: Math.min(have, need), need };
}
