import {
  AQUARIUM,
  BAGS,
  BAITS,
  BOATS,
  BOBBERS,
  BOSSES,
  CHARMS,
  DECOR_KINDS,
  ENCHANTS,
  FISH,
  GUILDS,
  HAZARDS,
  HIDDEN_PLACES,
  NETS,
  PARTS,
  PRIZE_CHOICES,
  QUESTS,
  RELICS,
  REQUESTS,
  RODS,
  SEA,
  TITLES,
  TRAPS,
  VARIANTS,
  WEEK,
} from '@fishly/content';
import {
  type BagFish,
  type BagView,
  type BookEntry,
  type BossRecord,
  crestText,
  type GuildCard,
  type GuildView,
  type HallView,
  type QuestMessage,
  type TankPlaces,
  type TankView,
  type TrapView,
  type WeekView,
} from '@fishly/shared';

/**
 * Two made-up players for looking at the windows: one on the first day, and
 * one with everything, whose names and numbers are as long as they ever get.
 */
export interface MadeUp {
  level: number;
  bag: BagView;
  book: BookEntry[];
  bosses: BossRecord[];
  hall: HallView;
  guild: GuildView | null;
  traps: TrapView[];
  quests: Extract<QuestMessage, { type: 'quests' }>;
  landed: string[];
  week: WeekView;
}

const byLength = <T extends { name: string }>(all: readonly T[]): T[] =>
  [...all].sort((a, b) => b.name.length - a.name.length);

/** As long as a player's name can be. */
export const LONG_NAME = 'Wilhelmina Marrow';
const LONG_GUILD = 'The Lamplighters Reach'.slice(0, GUILDS.name.longest);

const DAY = 86_400_000;

const carried = (count: number): BagFish[] => {
  const coat = byLength(VARIANTS.coats)[0]?.id;
  return byLength(FISH)
    .slice(0, count)
    .map((species, i) => ({
      id: `fish-${i}`,
      fishId: species.id,
      grams: i === 0 ? 412_350_000 : 1_250 * (i + 1),
      size: 'normal' as const,
      value: i === 0 ? 1_234_567 : 17 * (i + 3),
      favourite: i % 5 === 1,
      ...(i % 6 === 0 && coat && { coat }),
      ...(i % 7 === 0 && { shiny: true as const }),
      ...(i % 4 === 2 && { catcher: LONG_NAME }),
      ...(i % 8 === 3 && { rests: 50_000_000 }),
    }));
};

const emptyBag: BagView = {
  coins: 0,
  bagId: BAGS[0]?.id ?? '',
  capacity: BAGS[0]?.holds ?? 30,
  fish: [],
  rods: [RODS[0]?.id ?? ''],
  baits: [],
  bait: null,
  bobbers: [BOBBERS[0]?.id ?? ''],
  bobber: BOBBERS[0]?.id ?? '',
  charms: [],
  worn: [],
  boats: [],
  pouch: {},
  since: {},
  traps: [],
  nets: [],
  keys: [],
  net: null,
  recipe: null,
  enchants: {},
  candle: 100,
  landedWith: {},
};

/** Every other one, so that a list has both what is owned and what is not. */
const half = (all: readonly { id: string }[]): string[] =>
  all.filter((_, i) => i % 2 === 0).map(({ id }) => id);

const fullBag = (): BagView => {
  const first = ENCHANTS.find(({ pool }) => pool !== 'second')?.id;
  const second = ENCHANTS.find(({ pool }) => pool === 'second')?.id;
  return {
    ...emptyBag,
    coins: 12_345_678,
    bagId: BAGS.at(-2)?.id ?? '',
    capacity: BAGS.at(-2)?.holds ?? 150,
    fish: carried(60),
    rods: half(RODS),
    landedWith: Object.fromEntries(
      half(RODS).map((id, i) => [
        id,
        { landed: 123_456, special: 12_345, grams: 4_200_000, fishId: FISH[i * 7]?.id ?? '' },
      ]),
    ),
    baits: BAITS.filter((_, i) => i % 3 !== 2).map(({ id }, i) => ({ id, count: i ? 7 : 999 })),
    bait: BAITS[0]?.id ?? null,
    bobbers: half(BOBBERS),
    charms: half(CHARMS),
    worn: half(CHARMS).slice(0, 2),
    boats: half(BOATS),
    pouch: Object.fromEntries(
      [...PARTS, ...RELICS].filter((_, i) => i % 4 !== 3).map(({ id }, i) => [id, i * 137]),
    ),
    traps: TRAPS.kinds.map(({ id }) => id),
    nets: NETS.kinds.map(({ id }) => id),
    net: NETS.kinds[0]?.id ?? null,
    keys: HAZARDS.gear.slice(0, 2).map(({ id }) => id),
    enchants: Object.fromEntries(
      half(RODS).map((id) => [id, { ...(first && { first }), ...(second && { second }) }]),
    ),
  };
};

const entry = (fishId: string, i: number): BookEntry => ({
  fishId,
  catches: i % 3 === 0 ? 2_641 : 12,
  heaviestGrams: 1_234_500,
  giant: true,
  tiny: false,
  shiny: true,
  blessed: i % 2 === 0,
  coats: VARIANTS.coats.slice(0, i % 3 === 0 ? 30 : 2).map(({ id }) => id),
  sinceShiny: 41,
  tier: i % 3 === 0 ? 5 : 1,
  ...(i % 3 !== 0 && { nextTier: 25 }),
  prefers: {
    time: ['dawn', 'night'],
    weather: ['rain', 'storm'],
    season: ['autumn'],
    bait: BAITS.slice(0, 3).map(({ id }) => id),
  },
});

const placesOf = (isFilled: boolean): TankPlaces =>
  Object.fromEntries(
    DECOR_KINDS.map((kind) => {
      const own = AQUARIUM.decor.find((one) => one.kind === kind)?.id ?? null;
      return [kind, [isFilled ? own : null, null]];
    }),
  ) as TankPlaces;

const tankOf = (id: string, fish: BagFish[]): TankView => ({
  id,
  habitat: AQUARIUM.habitats[0]?.id ?? '',
  places: placesOf(fish.length > 0),
  fish: fish.map((one) => ({
    ...one,
    moves: 'steady' as TankView['fish'][number]['moves'],
  })),
});

const hallOf = (full: boolean): HallView => {
  const kept = full ? carried(9).map((fish) => ({ ...fish, id: `kept-${fish.id}` })) : [];
  return {
    key: 'made-up',
    owner: LONG_NAME,
    mine: true,
    tanks: AQUARIUM.tanks
      .slice(0, full ? 5 : 1)
      .map(({ id }, i) => tankOf(id, i === 0 ? kept : [])),
    habitats: AQUARIUM.habitats.slice(0, full ? 5 : 1).map(({ id }) => id),
    pieces: AQUARIUM.pieces.kinds.slice(0, full ? 9 : 0).map(({ id, paint }, i) => ({
      id: `placed-${id}`,
      kind: id,
      paint,
      at: { x: -6 + i * 1.5, z: 2, turn: i % 8 },
    })),
    stored: AQUARIUM.pieces.kinds
      .slice(0, full ? 14 : 0)
      .map(({ id }, i) => ({ id: `stored-${id}`, kind: id, paint: i % 10 })),
    decor: full ? Object.fromEntries(half(AQUARIUM.decor).map((id) => [id, 12])) : {},
    choices: full ? PRIZE_CHOICES.slice(0, 2).map(({ quest }) => quest) : [],
    income: {
      coins: full ? 1_234_567 : 0,
      xp: full ? 234_567 : 0,
      bait: full ? BAITS.slice(0, 4).map(({ id }) => ({ id, count: 12 })) : [],
      hours: full ? 23.4 : 0,
      most: full ? 24 : 12,
      hourly: { coins: full ? 102_345 : 0, xp: full ? 12_345 : 0, bait: full ? 3 : 0 },
      food: full ? { id: AQUARIUM.income.foods[1]?.id ?? '', hours: 11.5 } : null,
      each: Object.fromEntries(kept.map(({ id }) => [id, 12_345])),
    },
    about: {
      title: full ? (byLength(TITLES)[0]?.id ?? null) : null,
      species: full ? FISH.length : 1,
      best: full ? (byLength(FISH)[0]?.id ?? null) : null,
    },
    guests: full
      ? AQUARIUM.guestBook.stickers.map(({ id }, i) => ({
          name: i % 2 ? LONG_NAME : 'Bo',
          sticker: id,
          day: '2026-12-22',
        }))
      : [],
    maySign: full,
  };
};

const crest = crestText({
  shape: GUILDS.crest.shapes[0]?.id ?? '',
  symbol: GUILDS.crest.symbols[0]?.id ?? '',
  field: 9,
  mark: 0,
});

export const guildCards: readonly [GuildCard, GuildCard] = [
  {
    id: 'long',
    name: LONG_GUILD,
    tag: 'LAMPS'.slice(0, GUILDS.tag.longest),
    crest,
    words: [...GUILDS.words]
      .sort((a, b) => b.words.length - a.words.length)
      .slice(0, GUILDS.mostWords)
      .map(({ id }) => id),
    joining: 'request',
    members: 41,
    places: 50,
    rating: 1_234_567,
  },
  {
    id: 'short',
    name: 'Reed',
    tag: 'RD',
    crest,
    words: [],
    joining: 'open',
    members: 1,
    places: 10,
    rating: 0,
  },
];

const guildOf = (): GuildView => {
  const now = Date.now();
  return {
    ...guildCards[0],
    rank: 'founder',
    roll: [
      { ref: 'me', name: 'Tester', rank: 'founder', here: true, online: true, mine: true },
      ...Array.from({ length: 14 }, (_, i) => ({
        ref: `m${i}`,
        name: i % 3 === 0 ? LONG_NAME : `Bo${i}`,
        rank: i < 3 ? ('officer' as const) : ('member' as const),
        here: i % 4 === 0,
        online: i % 2 === 0,
        ...(i < 9 && { points: 123_456 - i * 9_999 }),
      })),
    ],
    best: 2_345_678,
    purse: 250_000,
    mine: { points: 12_345, left: 6_789 },
    since: now - 90 * DAY,
    goal: { id: GUILDS.goals[0]?.id ?? '', target: 1_200, done: 734, mine: 31 },
    prizes: 1,
    gifts: [
      { month: '2026-12', rating: 1_234_567, mine: 12_345, taken: [] },
      { month: '2026-11', rating: 2_345_678, mine: 9_000, taken: [] },
    ],
    successor: LONG_NAME,
    asks: [
      { id: 'a1', name: LONG_NAME, kind: 'request' },
      { id: 'a2', name: 'Bo', kind: 'request' },
      { id: 'a3', name: 'Marigold', kind: 'invite' },
    ],
    news: Array.from({ length: 12 }, (_, i) => ({
      at: now - i * 7_200_000,
      name: i % 2 ? LONG_NAME : 'Bo',
      kind: (['joined', 'goal', 'left', 'grew'] as const)[i % 4] ?? 'joined',
    })),
  };
};

const trapsOf = (): TrapView[] =>
  TRAPS.kinds.slice(0, 4).map((kind, i) => ({
    place: i,
    kindId: kind.id,
    area: 'lanternquay',
    habitat: 'harbour',
    x: 60 + i * 4,
    z: 10,
    fish: i === 1 ? 0 : kind.holds,
    nextIn: i === 1 ? 5_000_000 : null,
    baitId: BAITS[0]?.id ?? null,
    baitLeft: 12,
    ...(i === 3 && { lost: true as const }),
  }));

const questsOf = (full: boolean): MadeUp['quests'] => ({
  type: 'quests',
  quests: full
    ? QUESTS.map(({ id }, i) => ({ quest: id, step: 0, count: 1, found: [], done: i % 3 !== 0 }))
    : [],
  requests: full
    ? (REQUESTS.people.map(({ person }, i) => ({
        person,
        done: 1_234,
        wants: byLength(FISH)
          .slice(i, i === 1 ? 1 : i + 3)
          .map(({ id }) => ({ fish: id, coins: 123_456, xp: 23_456 })),
      })) as unknown as MadeUp['quests']['requests'])
    : [],
  places: full ? half(HIDDEN_PLACES) : [],
  now: Date.now(),
});

const weekOf = (): WeekView => ({
  secondsLeft: 520_000,
  swapsLeft: 3,
  cards: 12,
  tasks: WEEK.kinds.slice(0, 9).map((kind, i) => ({
    kindId: kind.id,
    about: null,
    goal: 12_000,
    coins: 123_456,
    xp: 23_456,
    count: i % 4 === 0 ? 12_000 : 1_234,
  })),
});

export type Who = 'new' | 'old';

export const PLAYERS: Readonly<Record<Who, () => MadeUp>> = {
  new: () => ({
    level: 1,
    bag: emptyBag,
    book: [],
    bosses: [],
    hall: hallOf(false),
    guild: null,
    traps: [],
    quests: questsOf(false),
    landed: ['lanternquay'],
    week: weekOf(),
  }),
  old: () => ({
    level: 112,
    bag: fullBag(),
    book: FISH.filter((_, i) => i % 4 !== 3).map(({ id }, i) => entry(id, i)),
    bosses: BOSSES.map(({ id }) => ({ boss: id, wins: 12, fewestHits: 0, firstWon: Date.now() })),
    hall: hallOf(true),
    guild: guildOf(),
    traps: trapsOf(),
    quests: questsOf(true),
    landed: SEA.places.map(({ id }) => id),
    week: weekOf(),
  }),
};
