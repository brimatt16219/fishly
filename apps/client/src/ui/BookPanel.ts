import {
  AREAS,
  type AreaId,
  BAITS,
  BOOK,
  BOSSES,
  type Boss,
  FISH,
  type FishOnly,
  type FishSpecies,
  GREAT_PAGE,
  handActOf,
  isWonder,
  MASTER_LINES,
  ONCE,
  ORCHARD,
  PASSERS,
  pageOf,
  RARITIES,
  SEA_ANIMALS,
  SHINY_OWN,
  seaAnimalOf,
  type TellsOf,
  TITLES,
  type TimeOfDay,
  TRAVELS,
  VARIANTS,
  WEATHER,
} from '@fishly/content';
import {
  type BookEntry,
  type BookMessage,
  type BookNumbers,
  type BossRecord,
  type DarkShapes,
  type FishVariant,
  type HuntRecord,
  masterTitle,
  onceDue,
  titleShimmers,
  titleWords,
  variantWords,
} from '@fishly/shared';
import { AuraPicture } from '../aura/AuraPicture';
import type { Aura } from '../aura/painter';
import { bossLines, bossPicture } from '../boss/bookPage';
import { dateWords, dayWords, firstsPage, KIND_NAMES } from '../firsts/words';
import { PORTRAIT_HEIGHT, PORTRAIT_WIDTH } from '../fish/FishPortraits';
import { type Rgb, silhouette } from '../fish/sprite';
import { auraOf } from '../fish/variant';
import { wonderOf } from '../fish/wonder';
import { formatWeight } from '../fishing/format';
import { huntLines, huntOfFish } from '../hunts/huntWords';
import { areaPicture } from './areaPictures';
import { numberRows, type RodsHeld, rodRows } from './bookPages';
import type { Kept } from './GameWindow';
import { type ListPage, ListPanel } from './ListPanel';
import { carriedWords } from './pouchWords';
import { rate } from './rarity';

export interface BookPanelOptions {
  /** The rods of the player, as the bag says them. */
  rods?: () => RodsHeld;
  rodPicture?: (id: string) => HTMLElement;
  /** Asks the room for the book again: the odds it shows are for now. */
  refresh: () => void;
  /** A still portrait of a species. */
  portrait: (
    species: FishSpecies,
    variant?: FishVariant,
    time?: TimeOfDay,
  ) => Promise<ImageData | undefined>;
  /** Asks the room to put a title under the player's name, or to take it off. */
  wear: (title: string | null) => void;
  /** Opens the board of the heaviest of a species. */
  records: (fishId: string) => void;
  /** Opens the window that says which of one's own fish bite now. */
  biting: () => void;
  /** Opens the board of the fullest books. */
  fullest: () => void;
  closed?: () => void;
  /** What the player has done against the great bosses. */
  bosses?: () => readonly BossRecord[];
  /** What they have done in the hunts. */
  hunts?: () => readonly HuntRecord[];
  /** The Firsts they have, by id, each with its day. */
  firsts?: () => ReadonlyMap<string, number>;
  /** How many of a part the player has. */
  partsHeld?: (id: string) => number;
}

/** A fish not yet caught: its shape in the interface's darkest colour, rimmed darker still. */
const SHADOW_BODY: Rgb = [16, 32, 43];
const SHADOW_RIM: Rgb = [6, 12, 18];
/** The portrait on a fish's own page is drawn this many times over, where it fits. */
const BIG_SCALE = 2;

/** Lines of an entry that say when and where a fish bites, which only its hunt says of a great one. */
const OF_WATERS =
  /^(It (comes|minds) |Its (bait|hour|weather|season): |Exact odds|Bites best|In weather|In season|Likes|Chance )/;

/** Pages of waters that the game says nothing of until something has been caught there. */
const UNTOLD: readonly string[] = [
  'room-below',
  'scullery',
  'mistmere-within',
  'emberjaw-within',
  'unpaid-bill',
  'undersold',
  'one-root',
  'the-swallow',
  'candlemouth',
  'half-pint',
  'hearsay',
  'lending-rocks',
];
/** The last page, which has no fish on it. */
const FIRSTS_PAGE = 'firsts';
/** The areas that have fish: each is a page of the book. */
const PAGES = AREAS.filter((area) => FISH.some((fish) => fish.area === area.id));

/** What a fish bites only during, for the line that says so and the shorter one by its hours. */
const ONLY_WORDS: Readonly<Record<FishOnly, string>> = {
  bell: 'while the Spirit Bell rings',
  lamps: 'while the great lamps of Burnishaw are awake',
  fountains: 'while the fountains of Burnishaw are up',
  outflow: 'while the warm valve of Burnishaw is open',
  turned: 'while the great lever of Longwhile has the seasons turned',
};

/** Words for a list of preferences: "dusk or night", or `any` for none. */
export function either(words: readonly string[], any: string): string {
  if (words.length === 0) return any;
  if (words.length === 1) return words[0] ?? any;
  return `${words.slice(0, -1).join(', ')} or ${words[words.length - 1]}`;
}

/** A chance as the book says it: "4.2%", "under 0.1%", or "none" with this rod. */
export function percent(chance: number): string {
  if (chance <= 0) return 'none';
  const shown = chance * 100;
  if (shown < 0.1) return 'under 0.1%';
  return `${shown < 10 ? shown.toFixed(1) : Math.round(shown)}%`;
}

/** The looks a species can be shown in: plain, and each variant the player has caught. */
export function looksCaught(entry: BookEntry): FishVariant[] {
  return [
    {},
    ...(entry.shiny ? [{ shiny: true as const }] : []),
    ...(entry.blessed ? [{ blessed: true as const }] : []),
    ...VARIANTS.coats
      .filter((coat) => entry.coats.includes(coat.id))
      .map(({ id }) => ({ coat: id })),
  ];
}

/** The Shiny odds and guarantee, the same whatever the mastery, and the coats caught. */
function variantLines(entry: BookEntry): string[] {
  const { shiny, coats } = VARIANTS;
  const left = Math.max(1, shiny.guarantee - entry.sinceShiny);
  const ordinary = coats.filter(({ famous }) => !famous);
  const found = ordinary.filter((coat) => entry.coats.includes(coat.id)).map((coat) => coat.name);
  return [
    `Shiny: ${entry.shiny ? 'caught' : 'not yet'}   Blessed: ${entry.blessed ? 'caught' : 'not yet'}`,
    `Shiny is 1 in ${Math.round(1 / shiny.chance)}, and certain ${
      left === 1 ? 'on the next one' : `within ${left} more`
    }`,
    `Coats: ${found.length} of ${ordinary.length}${found.length > 0 ? `. ${found.join(', ')}` : ''}`,
  ];
}

/** The one of its kind that has a name: that there is one, or who it is, once it has been caught. */
export function famousLines({ fishId, coats }: BookEntry): string[] {
  const one = VARIANTS.coats.find(({ famous }) => famous?.fish === fishId);
  if (!one?.famous) return [];
  return coats.includes(one.id)
    ? [`You have met ${one.name}, the famous one. ${one.famous.story}`]
    : ['One of them is famous. You will know it when you have it.'];
}

/** The names of the listed ids, in the order of the game data. */
const namesOf = (all: readonly { id: string; name: string }[], ids: readonly string[]): string[] =>
  all.filter((entry) => ids.includes(entry.id)).map((entry) => entry.name);

const fruitNames = (ids: readonly string[]): string[] =>
  namesOf(ORCHARD.fruits, ids).map((name) => name.toLowerCase());

const travellerOf = (fishId: string) => TRAVELS.travellers.find(({ fish }) => fish === fishId);
const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
/** Caught as often as this, its whole round is known. */
const KNOWS_ROUND = 3;

/** Where a fish that travels goes: that people hear of it at first, and in the end every day of its week. */
export function roundLines(fishId: string, catches: number): string[] {
  const traveller = travellerOf(fishId);
  if (!traveller) return [];
  if (catches < KNOWS_ROUND) {
    const more = catches > 0 ? ` Its round: told at ${KNOWS_ROUND} caught.` : '';
    return [`In another water every day of the week. People hear where it is.${more}`];
  }
  return traveller.round.map(({ where }, day) => `${WEEKDAYS[day] ?? ''}: ${where}`);
}

/** What is said of its kind: the line on its card, and from the second tier of mastery one more. */
export function ownLines(fishId: string, tier: number): string[] {
  const hint = FISH.find(({ id }) => id === fishId)?.hint;
  const second = MASTER_LINES[fishId];
  return [...(hint ? [hint] : []), ...(second && tier >= BOOK.secondLine ? [second] : [])];
}

/** What it looks like at some hours, and what a Shiny one has of its own, for whoever has landed one. */
export function sightLines({ fishId, shiny }: Pick<BookEntry, 'fishId' | 'shiny'>): string[] {
  const byHour = FISH.find(({ id }) => id === fishId)?.look.byHour;
  const own = SHINY_OWN[fishId];
  return [
    ...(byHour ? [byHour.book] : []),
    ...(own && shiny ? [`Its Shiny one: ${own.book}`] : []),
  ];
}

/** What it does in the hand, once it has been caught. */
export const handLines = (fishId: string): string[] => {
  const act = handActOf(fishId);
  return act ? [`In the hand: ${act.book}`] : [];
};

/** Of an animal of the sea: where it comes by, and that it is always let go. */
export function animalLines(fishId: string): string[] {
  const animal = seaAnimalOf(fishId);
  return animal ? [`${animal.where}.`, `${SEA_ANIMALS.letGo}. It is in no bag.`] : [];
}

/** Of one that comes once in a life: where that is, and by when it is certain, or that it has been. */
export function onceLines(
  fishId: string,
  book: ReadonlyMap<string, Pick<BookEntry, 'catches' | 'heaviestGrams'>>,
): string[] {
  const one = ONCE.fish.find(({ fish }) => fish === fishId);
  if (!one) return [];
  const has = book.get(fishId);
  if (has)
    return [
      'It came to you, once. It does not come twice.',
      `It weighed ${formatWeight(has.heaviestGrams)}`,
    ];
  const left = onceDue({ once: ONCE, fish: FISH }, one.area, book)?.left ?? 0;
  const where = AREAS.find(({ id }) => id === one.area)?.name ?? '';
  return [
    `Comes to everybody once in their life, in the waters of ${where}.`,
    left > 0
      ? `At the latest after ${left} more fish of that page.`
      : 'It is the next fish that bites for you there.',
  ];
}

/**
 * What it likes, one line for each thing the book tells, and after how many catches it
 * tells the next. Until all is told there is the riddle.
 */
export function likingLines({ prefers = {}, riddle }: BookEntry): string[] {
  const { tells } = BOOK;
  const baits = BAITS.filter((bait) => prefers.bait?.includes(bait.id)).map((bait) => bait.name);
  const { kinds, seasons } = WEATHER;
  const told: Readonly<Record<TellsOf, { says: string; what: string }>> = {
    bait: { says: `Likes: ${either(baits, 'no bait above another')}`, what: 'bait' },
    time: { says: `Bites best: ${either(prefers.time ?? [], 'at any time')}`, what: 'hour' },
    weather: {
      says: `In weather: ${either(namesOf(kinds, prefers.weather ?? []), 'any')}`,
      what: 'weather',
    },
    season: {
      says: `In season: ${either(namesOf(seasons, prefers.season ?? []), 'all year')}`,
      what: 'season',
    },
  };
  const order = (Object.keys(told) as TellsOf[]).sort((a, b) => tells[a] - tells[b]);
  const next = order.find((of) => !prefers[of]);
  return [
    ...(next && riddle ? [riddle] : []),
    ...order.flatMap((of) => (prefers[of] ? [told[of].says] : [])),
    ...(next ? [`Its ${told[next].what}: told at ${tells[next]} caught`] : []),
  ];
}

/**
 * What the book says of one caught species, line by line. What mastery has
 * not yet shown says how many catches will show it.
 */
export function entryLines(entry: BookEntry): string[] {
  const { reveal, mastery } = BOOK;
  const at = (tier: number) => (mastery[tier - 1] ?? 0).toLocaleString('en-GB');
  const lines = [
    `Caught ${entry.catches.toLocaleString('en-GB')}`,
    ...(entry.firstAt === undefined ? [] : [`The first came on ${dateWords(entry.firstAt)}`]),
    `Heaviest ${formatWeight(entry.heaviestGrams)}`,
    ...carriedWords(entry.fishId),
    `Giant: ${entry.giant ? 'caught' : 'not yet'}   Tiny: ${entry.tiny ? 'caught' : 'not yet'}`,
    // An animal is never Shiny, and wears no coat.
    ...(seaAnimalOf(entry.fishId) ? [] : variantLines(entry)),
    ...famousLines(entry),
    entry.nextTier === undefined
      ? `Mastery ${entry.tier} of ${mastery.length}, the highest`
      : `Mastery ${entry.tier} of ${mastery.length}. Next at ${entry.nextTier.toLocaleString('en-GB')} caught`,
  ];
  // It bites at nothing in particular and is never sold.
  if (seaAnimalOf(entry.fishId)) return lines;
  const prefers = entry.prefers ?? {};
  if (prefers.only) lines.push(`Bites only ${ONLY_WORDS[prefers.only]}`);
  if (prefers.under)
    lines.push(`Comes up only for fallen fruit: ${either(fruitNames(prefers.under), '')}`);
  if (prefers.poured) lines.push(`Comes only with a pour of ${prefers.poured} jugs or more`);
  lines.push(...likingLines(entry));
  if (entry.outlines) {
    const names = PASSERS.outlines.filter(({ id }) => entry.outlines?.includes(id));
    const [first, ...more] = names.map(({ name }) => name);
    lines.push(`In the water it looks like ${either([first ?? '', ...more], '')}`);
  }
  if (entry.odds) {
    const area = AREAS.find(
      (place) => FISH.find((fish) => fish.id === entry.fishId)?.area === place.id,
    );
    const waters = entry.odds.map((row) => {
      const name =
        area?.habitats.find((habitat) => habitat.id === row.habitat)?.name ?? row.habitat;
      return `${name} ${percent(row.chance)}`;
    });
    const when = prefers.only
      ? prefers.only === 'bell'
        ? 'while it rings'
        : 'while it is awake'
      : prefers.under
        ? 'among its fruit'
        : prefers.poured
          ? 'in its pour'
          : 'now';
    lines.push(`Chance ${when}, with your gear: ${waters.join(', ')}`);
  } else if (!travellerOf(entry.fishId)) {
    lines.push(`Exact odds: shown at ${at(reveal.odds)} caught`);
  }
  const { quickReel, sale, title } = BOOK;
  const rarity = FISH.find((fish) => fish.id === entry.fishId)?.rarity;
  if (rarity && quickReel.rarities.includes(rarity)) {
    lines.push(
      entry.tier >= quickReel.tier
        ? 'Quick-reel: lands at once, as a clean catch'
        : `Quick-reel: at ${at(quickReel.tier)} caught`,
    );
  }
  const more = `${Math.round((sale.multiplier - 1) * 100)}% more`;
  lines.push(
    entry.tier >= sale.tier ? `Sells for ${more}` : `Sells for ${more}: at ${at(sale.tier)} caught`,
  );
  if (entry.tier < title) lines.push(`Golden entry and a title: at ${at(title)} caught`);
  return lines;
}

/**
 * The collection book: a page for each area, with every fish of it as a
 * portrait, or as a dark silhouette until it is caught. Choosing a fish opens
 * its own page. Everything shown comes from the room: the browser is sent
 * only the species the player has caught, and only what their mastery shows.
 */
/** The tabs of the book that are about the player. */
const RODS_PAGE = 'rods';
const NUMBERS_PAGE = 'numbers';

export class BookPanel extends ListPanel {
  private readonly options: BookPanelOptions;
  private book: Map<string, BookEntry> | undefined;
  /** What else each bait draws, by its shape alone. */
  dark: DarkShapes = {};
  private numbers: BookNumbers | undefined;
  /** The title the room says the player wears. */
  private worn: string | undefined;
  /** The area whose page is open, or the boss. */
  private area: string = PAGES[0]?.id ?? 'lanternquay';
  private chosen: string | undefined;
  /** How far down its page was when a fish of it was opened. */
  private left = 0;
  /** Which of the looks caught the chosen fish is shown in. */
  private look: FishVariant = {};
  /** The hour that it is shown at, if not as it mostly looks. */
  private hour: TimeOfDay | undefined;
  /** Draws the aura on the page shown, as it is at a moment. */
  private moving: ((seconds: number, calm: boolean) => void) | undefined;

  constructor(options: BookPanelOptions) {
    super('book', 'wide');
    this.options = options;
  }

  protected override get page(): string {
    return this.chosen ? `fish ${this.chosen}` : this.area;
  }

  protected override get purse(): number {
    return 0;
  }

  /** From a fish back to its page, and from there out of the book. */
  protected override key(event: KeyboardEvent): void {
    if (event.key === 'Escape' && this.chosen) this.choose(undefined);
    else super.key(event);
  }

  /** The title worn now, by its id. */
  get title(): string | undefined {
    return this.worn;
  }

  /** Whether a species is in the book. */
  has(fishId: string): boolean {
    return this.book?.has(fishId) === true;
  }

  /** The species the room has said are caught, for tests. */
  get caught(): string[] {
    return [...(this.book?.keys() ?? [])];
  }

  /** The player's records, as the room last sent them. */
  get records(): BookEntry[] {
    return [...(this.book?.values() ?? [])];
  }

  /** Whether every fish of an area is in the book. */
  finished(area: AreaId): boolean {
    const page = pageOf(FISH, area);
    return area !== GREAT_PAGE && page.length > 0 && page.every((fish) => this.book?.has(fish.id));
  }

  /** Opens the page of Firsts. */
  openFirsts(): void {
    this.area = FIRSTS_PAGE;
    this.open();
  }

  open(fishId?: string): void {
    this.chosen = fishId;
    this.look = {};
    this.hour = undefined;
    const species = FISH.find((fish) => fish.id === fishId);
    if (species) this.area = species.area;
    this.options.refresh();
    this.show();
  }

  override close(): void {
    if (!this.isOpen) return;
    super.close();
    this.options.closed?.();
  }

  toggle(): void {
    if (this.isOpen) this.close();
    else this.open();
  }

  /** The room's latest book. */
  update(message: BookMessage): void {
    this.book = new Map(message.entries.map((entry) => [entry.fishId, entry]));
    this.worn = message.title;
    this.dark = message.dark ?? {};
    this.numbers = message.numbers;
    this.refresh();
  }

  /** Opens a fish of the page, or goes back to the page where it was left. */
  private choose(fishId: string | undefined): void {
    if (!this.chosen) this.left = this.scroller.scrollTop;
    this.chosen = fishId;
    this.look = {};
    this.hour = undefined;
    this.render();
    if (!fishId) this.scroller.scrollTop = this.left;
  }

  /** Call every frame while the book is open: moves the aura of the fish shown, if it has one. */
  animate(seconds: number, calm: boolean): void {
    this.moving?.(seconds, calm);
  }

  protected override get kept(): Kept {
    return { tabs: true, line: true, news: 0 };
  }

  protected override draw(): ListPage {
    this.moving = undefined;
    if (!this.book)
      return { title: 'Book', body: [this.text('Not connected to the game server.')] };
    // A page that nobody is told of is there once one of its fish is in the book.
    const pages = [
      ...PAGES.filter(
        ({ id }) =>
          !UNTOLD.includes(id) || FISH.some((fish) => fish.area === id && this.book?.has(fish.id)),
      ),
      ...BOSSES,
    ];
    const tabs = this.turns(
      [
        ...pages.map(({ id, name }) => ({ id: id as string, name, picture: areaPicture(id) })),
        { id: FIRSTS_PAGE, name: 'Firsts', picture: 'firsts' as const },
        { id: RODS_PAGE, name: 'Rods', picture: 'rods' as const },
        { id: NUMBERS_PAGE, name: 'Your numbers', picture: 'tallies' as const },
      ],
      this.area,
      (id) => {
        this.area = id;
        this.chosen = undefined;
        this.look = {};
        this.hour = undefined;
      },
    );
    const species = FISH.find((fish) => fish.id === this.chosen);
    const boss = BOSSES.find((entry) => entry.id === this.area);
    return {
      ...(species
        ? this.fishPage(species)
        : boss
          ? this.bossPage(boss)
          : this.area === FIRSTS_PAGE
            ? this.firstsPage()
            : this.area === RODS_PAGE
              ? this.rodsPage()
              : this.area === NUMBERS_PAGE
                ? this.numbersPage()
                : this.areaPage()),
      tabs,
    };
  }

  private rodsPage(): ListPage {
    const held = this.options.rods?.() ?? { owned: [], landedWith: {} };
    const { line, rows } = rodRows(
      held,
      UNTOLD,
      (id) => this.options.rodPicture?.(id) ?? this.text(''),
    );
    return { title: 'Rods', of: 'Book', line, body: rows };
  }

  private numbersPage(): ListPage {
    const owned = this.options.rods?.().owned.length ?? 0;
    const body = this.numbers
      ? numberRows(this.records, this.numbers, owned)
      : [this.text('Not counted yet.')];
    return {
      title: 'Your numbers',
      of: 'Book',
      line: 'Only you see these',
      body,
    };
  }

  /** Small things done one time, each with its day. Nothing here says how many there are in all. */
  private firstsPage(): ListPage {
    const has = this.options.firsts?.() ?? new Map<string, number>();
    const body = firstsPage(has).flatMap(({ kind, had, hints }) => [
      this.group(had.length > 0 ? `${KIND_NAMES[kind]}: ${had.length}` : KIND_NAMES[kind]),
      ...had.map(({ first, day }) => this.first(first.name, first.words, dayWords(day))),
      ...hints.map(({ hint }) => this.first('Not yet', hint)),
    ]);
    return {
      title: 'Firsts',
      of: 'Book',
      line: has.size === 0 ? 'None so far' : `You have ${has.size}`,
      body,
    };
  }

  private first(name: string, words: string, day?: string): HTMLElement {
    const one = document.createElement('div');
    one.className = `first${day === undefined ? ' hint' : ''}`;
    one.append(this.text(name, 'name'), this.text(words));
    if (day !== undefined) one.append(this.text(day, 'label'));
    return one;
  }

  private areaPage(): ListPage {
    const area = PAGES.find((entry) => entry.id === this.area);
    const fish = pageOf(FISH, this.area);
    const wonders = FISH.filter(({ area: its, rarity }) => its === this.area && isWonder(rarity));
    const caught = fish.filter((entry) => this.book?.has(entry.id)).length;
    let stamp: HTMLElement | undefined;
    if (area && this.finished(area.id)) {
      // Said in words, not by colour alone.
      stamp = document.createElement('span');
      stamp.className = 'stamp';
      stamp.textContent = 'Finished';
    }
    const grid = document.createElement('div');
    grid.className = 'cells';
    grid.append(...fish.map((species) => this.cell(species)));
    // Nobody has to find these, so they stand under the page and are not counted on it.
    const beside: HTMLElement[] = [];
    if (wonders.length > 0) {
      const more = document.createElement('div');
      more.className = 'cells';
      more.append(...wonders.map((species) => this.cell(species)));
      beside.push(this.group('Wonders, not needed for the page'), more);
    }
    const later = FISH.filter((one) => one.area === this.area && one.later);
    if (later.length > 0) {
      const more = document.createElement('div');
      more.className = 'cells';
      more.append(...later.map((species) => this.cell(species)));
      beside.unshift(this.group('Came later, not needed for the page'), more);
    }
    return {
      title: area?.name ?? 'Book',
      of: 'Book',
      beside: stamp,
      line: `${caught} of ${fish.length} caught`,
      body: [grid, ...beside],
      foot: [
        this.button('Biting now', () => this.options.biting()),
        this.button('Fullest books', () => this.options.fullest()),
      ],
    };
  }

  /** One fish of a page: its portrait and its name, or its shadow. */
  private cell(species: FishSpecies): HTMLElement {
    const entry = this.book?.get(species.id);
    const golden = entry !== undefined && entry.tier >= BOOK.title;
    const cell = this.button('', () => this.choose(species.id));
    cell.className = `cell fish${entry ? ' caught' : ''}${golden ? ' golden' : ''}`;
    const name = entry ? species.name : 'Not yet caught';
    const said = entry ? `${name}, caught ${entry.catches}` : name;
    cell.setAttribute('aria-label', golden ? `${said}, golden entry` : said);
    const label = document.createElement('span');
    label.className = 'name';
    label.textContent = entry ? species.name : '???';
    if (entry && !golden) label.dataset.rarity = species.rarity;
    const place = document.createElement('span');
    place.className = 'place';
    place.append(this.portrait(species, Boolean(entry), 1));
    cell.append(place, label);
    return cell;
  }

  /** A great boss has a page to itself. */
  private bossPage(boss: Boss): ListPage {
    const record = this.options.bosses?.().find((one) => one.boss === boss.id);
    const met = record !== undefined && record.wins > 0;
    const ratio = window.devicePixelRatio;
    const picture = bossPicture(boss, met, ratio >= 2 ? 10 : 5, ratio);
    picture.classList.add('big');
    return {
      title: met ? boss.title : 'Not yet beaten',
      of: 'Book',
      line: 'Primordial',
      body: [
        picture,
        ...bossLines(boss, record, this.options.partsHeld?.(boss.shard.id)).map((words) =>
          this.text(words),
        ),
      ],
    };
  }

  /** How well its player knows a species, as far as the page has been told. */
  tierOf(fishId: string): number {
    return this.book?.get(fishId)?.tier ?? 0;
  }

  private fishPage(species: FishSpecies): ListPage {
    const entry = this.book?.get(species.id);
    const rarity = RARITIES.find((one) => one.id === species.rarity)?.name ?? '';
    const scale = window.innerWidth >= PORTRAIT_WIDTH * BIG_SCALE + 80 ? BIG_SCALE : 1;
    const aura = entry && auraOf(this.look, wonderOf(species.id)?.wonder);
    const picture = aura
      ? this.surrounded(species, aura, scale)
      : this.portrait(species, Boolean(entry), scale, this.look);
    picture.classList.add('big');
    const golden = entry !== undefined && entry.tier >= BOOK.title;
    if (golden) picture.classList.add('golden');
    const body: HTMLElement[] = [
      picture,
      // Said in words, not by colour alone.
      rate(this.text(golden ? `${rarity}, golden entry` : rarity, 'rarity'), species.rarity),
    ];
    const great = this.great(species);
    if (golden) body.push(this.titleRow(species));
    if (entry) {
      body.push(...ownLines(species.id, entry.tier).map((words) => this.text(words, 'own-line')));
      const looks = looksCaught(entry);
      if (looks.length > 1) body.push(this.lookRow(looks));
      const other = species.look.byHour?.time[0];
      if (other) body.push(this.hourRow(other));
      const once = onceLines(species.id, this.book ?? new Map());
      const own =
        once.length > 0
          ? once
          : [
              ...entryLines(entry),
              ...sightLines(entry),
              ...handLines(species.id),
              ...roundLines(species.id, entry.catches),
              ...animalLines(species.id),
            ];
      // A great fish has a page of its own to read, and nothing to say of hours, baits and odds.
      const rest = great.length > 0 ? own.filter((words) => !OF_WATERS.test(words)) : own;
      body.push(...[...great, ...rest].map((words) => this.text(words)));
      if (species.fact) body.push(this.text(species.fact, 'label'));
    } else {
      const once = onceLines(species.id, this.book ?? new Map());
      const more = [...great, ...roundLines(species.id, 0), ...animalLines(species.id), ...once];
      body.push(this.text(species.hint), ...more.map((words) => this.text(words, 'label')));
    }
    return {
      title: entry ? species.name : 'Not yet caught',
      of: AREAS.find(({ id }) => id === species.area)?.name,
      line: entry ? `Caught ${entry.catches.toLocaleString('en-GB')}` : undefined,
      body,
      foot: [
        this.button('Back', () => this.choose(undefined)),
        ...(entry ? [this.button('Records', () => this.options.records(species.id))] : []),
      ],
    };
  }

  /** What there is to say of a great fish besides: when one was met, with how many, and what is still to come of it. */
  private great(species: FishSpecies): string[] {
    const hunt = huntOfFish(species.id);
    if (!hunt) return [];
    return huntLines(
      hunt,
      this.options.hunts?.().find((record) => record.hunt === hunt.id),
    );
  }

  /** A button for each look the player has caught it in, to see it so again. */
  private lookRow(looks: readonly FishVariant[]): HTMLDivElement {
    const row = document.createElement('div');
    row.className = 'look-row';
    const shown = JSON.stringify(this.look);
    for (const look of looks) {
      const words = variantWords(look, VARIANTS).join(' ') || 'Plain';
      const button = this.button(words, () => {
        this.look = look;
        this.render();
      });
      button.setAttribute('aria-pressed', String(JSON.stringify(look) === shown));
      row.append(button);
    }
    return row;
  }

  /** A button that shows it as it looks at its other hours. */
  private hourRow(time: TimeOfDay): HTMLDivElement {
    const row = document.createElement('div');
    row.className = 'look-row';
    const button = this.button(`At ${time === 'day' ? 'midday' : time}`, () => {
      this.hour = this.hour ? undefined : time;
      this.render();
    });
    button.setAttribute('aria-pressed', String(this.hour !== undefined));
    row.append(button);
    return row;
  }

  /** The title a golden entry gives, and a button to wear it or take it off. */
  private titleRow(species: FishSpecies): HTMLDivElement {
    const title = masterTitle(species.id);
    const worn = this.worn === title;
    const row = document.createElement('div');
    row.className = 'title-row';
    row.append(
      this.text(
        titleWords(title, { fish: FISH, titles: TITLES }) ?? '',
        titleShimmers(title, { fish: FISH, titles: TITLES })
          ? 'title-words shimmers'
          : 'title-words',
      ),
      this.button(worn ? 'Take off' : 'Wear title', () => this.options.wear(worn ? null : title)),
    );
    return row;
  }

  /** A canvas that shows the species in the look chosen, inside its aura. `animate` moves it. */
  private surrounded(species: FishSpecies, aura: Aura, scale: number): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    const picture = new AuraPicture(aura);
    canvas.width = picture.width;
    canvas.height = picture.height;
    canvas.style.width = `${picture.width * scale}px`;
    canvas.style.height = `${picture.height * scale}px`;
    canvas.setAttribute('aria-hidden', 'true');
    const context = canvas.getContext('2d');
    void this.options.portrait(species, this.look, this.hour).then((image) => {
      // By the time it is drawn, another fish or look may have been chosen.
      if (!image || !context || !canvas.isConnected) return;
      this.moving = (seconds, calm) => {
        const drawn = picture.draw(image, seconds, calm);
        if (drawn) context.putImageData(drawn, 0, 0);
      };
    });
    return canvas;
  }

  /** A canvas that shows the species' portrait, or its silhouette, once it is drawn. */
  private portrait(
    species: FishSpecies,
    caught: boolean,
    scale: number,
    look: FishVariant = {},
  ): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = PORTRAIT_WIDTH;
    canvas.height = PORTRAIT_HEIGHT;
    canvas.style.width = `${PORTRAIT_WIDTH * scale}px`;
    canvas.style.height = `${PORTRAIT_HEIGHT * scale}px`;
    canvas.setAttribute('aria-hidden', 'true');
    void this.options.portrait(species, look, this.hour).then((image) => {
      const context = canvas.getContext('2d');
      if (!image || !context) return;
      const shown = caught
        ? image
        : new ImageData(
            silhouette(image.data, image.width, image.height, SHADOW_BODY, SHADOW_RIM),
            image.width,
            image.height,
          );
      context.putImageData(shown, 0, 0);
    });
    return canvas;
  }
}
