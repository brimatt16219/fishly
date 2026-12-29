import {
  AREAS,
  type AreaId,
  BAGS,
  BAITS,
  type BagSize,
  type Bait,
  BIRD,
  BOATS,
  BOBBERS,
  BOOK,
  type Boat,
  type Bobber,
  CHARMS,
  type Charm,
  COMFORTS,
  type Earn,
  FISH,
  type FishSpecies,
  HAZARDS,
  LEVELS,
  NETS,
  type NetKind,
  PARTS,
  type Part,
  QUESTS,
  type Quest,
  RARITIES,
  RELICS,
  type Relic,
  RODS,
  type Rod,
  type RodHead,
  type RodKept,
  type RodShop,
  type SafeGear,
  SHOPS,
  sellsRod,
  TACKLE,
  TOWNSFOLK,
  TRAPS,
  type TrapKind,
  VARIANTS,
  WINCHES,
} from '@fishly/content';
import {
  BAIT_PACKS,
  type BagFish,
  type BagProblem,
  type BagRequest,
  type BagView,
  type BirdView,
  type BookEntry,
  type BookRecord,
  charmSlots,
  type DarkShapes,
  type Deeds,
  deedFor,
  earnProgress,
  eats,
  type FishVariant,
  type HookIndex,
  isHungry,
  isLendable,
  isNews,
  isSpecial,
  MOST_BAIT,
  type NetRequest,
  fishName as nameOf,
  sellable,
  type TrapRequest,
  type TrapView,
  variantWords,
} from '@fishly/shared';
import { restWords } from '../bird/birdWords';
import {
  BOAT_PICTURE,
  BOBBER_PICTURE,
  GEAR_PICTURE,
  ROD_PICTURE,
  TRAP_PICTURE,
} from '../character/ModelPortraits';
import { PORTRAIT_HEIGHT, PORTRAIT_WIDTH, SMALL } from '../fish/FishPortraits';
import { formatWeight } from '../fishing/format';
import { jobLine } from '../tackle/jobWords';
import type { TackleDesk } from '../tackle/TackleDesk';
import type { TrapBook } from '../traps/TrapBook';
import { wornLines } from './altarWords';
import { BIRD_PICTURE } from './BirdPanel';
import {
  areasIn,
  type FishFilter,
  filtered,
  isFiltered,
  type Kind,
  NO_FILTER,
  raritiesIn,
  reachWords,
  SORT_NAMES,
  SORTS,
  type Sort,
  someOf,
  sorted,
  stepReach,
} from './bagList';
import { drawsLabel, drawsOf, drawsWords, shapeSprite } from './baitDraws';
import { trapWords } from './benchWords';
import { type CellPicture, cellMark, cellSprite, isCellPicture } from './cellPictures';
import { OWNED, shareWords, shortNumber, shortWeight } from './cellWords';
import { Fresh } from './Fresh';
import { coinCount, type Kept, tabCanvas } from './GameWindow';
import {
  baitWords,
  boatWords,
  charmWords,
  earnWords,
  landedWords,
  rodCoatWords,
  rodLine,
} from './gear';
import { darkIcon, gearIcon } from './gearIcons';
import { coins, type ListPage, ListPanel, ofThing, pictureScale, type Row } from './ListPanel';
import { PET_PICTURE } from './PetPanel';
import { comesFrom } from './pouchWords';
import { rate } from './rarity';
import { keptWords, mealWords, nextMeal } from './rodAbility';
import { ROD_SORT_NAMES, ROD_SORTS, type RodShelf, readRodShelf, shelved } from './rodShelf';
import type { Cell, Quick } from './ThingGrid';
import type { TabPicture } from './tabPictures';
import { trapLines, trapName } from './trapWords';
import { gearOpens, gearWays } from './weatherWords';

/**
 * Where the panel was opened. `bag`: anywhere, to mark favourites, let a fish
 * go or choose what to fish with. `merchant`: at a merchant, to sell. `shop`:
 * at a tackle shop, to buy. `bait`: at a trader who sells only bait. `boatyard`: at the shipwright's, to buy a boat or
 * call one. `dock`: at any other dock, to call one. `weather`: at a stall with gear against cold, storm and depth.
 */
export type BagMode = 'bag' | 'merchant' | 'shop' | 'bait' | 'boatyard' | 'dock' | 'weather';
export type BagTab =
  | 'fish'
  | 'rods'
  | 'bait'
  | 'bobbers'
  | 'charms'
  | 'parts'
  | 'traps'
  | 'drawers'
  | 'bags'
  | 'boats'
  | 'weather';

const TITLES: Record<BagMode, string> = {
  bag: 'Bag',
  merchant: 'Merchant',
  shop: 'Tackle shop',
  bait: 'Bait for sale',
  boatyard: 'Boatyard',
  dock: 'Your boats',
  weather: 'Weather gear',
};
/** The first of each is what opens. */
const TABS: Record<BagMode, readonly BagTab[]> = {
  bag: [
    'fish',
    'rods',
    'bait',
    'bobbers',
    'charms',
    'parts',
    'traps',
    'drawers',
    // While nothing in the sea asks for it, nobody is shown a page of what cannot be had.
    ...(HAZARDS.zones.length > 0 ? (['weather'] as const) : []),
  ],
  merchant: ['fish'],
  shop: ['rods', 'bait', 'bobbers', 'bags'],
  bait: ['bait'],
  boatyard: ['boats'],
  dock: ['boats'],
  weather: ['weather'],
};
const TAB_LOOKS: Record<BagTab, { name: string; picture: TabPicture }> = {
  fish: { name: 'Fish', picture: 'fish' },
  rods: { name: 'Rods', picture: 'rods' },
  bait: { name: 'Bait', picture: 'bait' },
  bobbers: { name: 'Bobbers', picture: 'bobbers' },
  charms: { name: 'Charms', picture: 'charms' },
  parts: { name: 'Parts', picture: 'parts' },
  traps: { name: 'Traps', picture: 'traps' },
  drawers: { name: 'Drawers', picture: 'drawers' },
  bags: { name: 'Bags', picture: 'bags' },
  boats: { name: 'Boats', picture: 'boats' },
  weather: { name: 'Weather gear', picture: 'weather' },
};
/** With more boats than this the bag puts them under headings, by how many people each carries. */
const FEW_BOATS = 8;
const BOAT_SIZES = [
  { words: 'For one or two', least: 1, most: 2 },
  { words: 'For three or four', least: 3, most: 4 },
  { words: 'For a crew', least: 5, most: Number.POSITIVE_INFINITY },
] as const;
/** What the filter of the fish chooses from, in place of the cells. */
type Filtering = 'rarity' | 'area' | 'order';
/** And, among the rods, whose gift another borrows. */
type Choosing = Filtering | 'lend' | 'head';
/** What stands open: a thing of a tab, for whoever pressed it where it lies in the world. */
export interface BagThing {
  tab: BagTab;
  id: string;
}

/** The pack of bait that a press in the corner of its cell buys. */
const TEN = 10;

const opensAt = (level: number): { words: string; as: 'todo' } => ({
  words: `Opens at level ${level}`,
  as: 'todo',
});

export interface BagPanelOptions {
  /** Sends a request to the room, which answers with a new bag. */
  request: (request: BagRequest) => void;
  /** Holds up a fish for others to see. */
  show: (itemId: string) => void;
  /** The fish that go in the bucket with one, to call a shoal, or nothing if it is not for that; and doing so. */
  bucket?: {
    of: (fish: BagFish, carried: readonly BagFish[]) => BagFish[] | undefined;
    throwIn: (fish: readonly BagFish[]) => void;
  };
  /** Takes up an owned rod. */
  equip: (rodId: string) => void;
  /** The rod in hand. */
  rodInUse: () => string | undefined;
  /** What the rod in hand remembers, if it does, and giving it a fish to eat. */
  rodKept: () => RodKept | undefined;
  /** The rods whose exam is passed, by id. */
  examined?: () => readonly string[];
  /** The player's own order: drawers, the small jobs of the rods, and what opens the almanac. */
  tackle: {
    desk: Pick<TackleDesk, 'view' | 'jobsOf' | 'isGilded' | 'working' | 'ask'>;
    almanac: () => void;
  };
  feedRod: (itemId: string) => void;
  /** The player's level, which some baits and the charm slots wait for. */
  level: () => number;
  /** What the player has caught, to show how near each thing is to being earned. */
  book: () => Iterable<BookRecord>;
  /** The whole book with what it tells, the shapes of other fish that a bait draws, and the area the player is in. */
  draws: () => { book: readonly BookEntry[]; dark: DarkShapes; area: AreaId | undefined };
  /** A picture of a fish as it is, small or as large as its page in the book has it. */
  fish: (
    species: FishSpecies,
    variant: FishVariant,
    isBig: boolean,
  ) => Promise<ImageData | undefined>;
  /** A small picture of a rod. */
  rod: (id: string) => Promise<ImageData>;
  /** A small picture of a bobber. */
  bobber: (id: string) => Promise<ImageData>;
  /** The player's traps in the water, and what can be done about them from here. */
  traps: TrapBook;
  askTrap: (request: TrapRequest) => void;
  askNet: (request: NetRequest) => void;
  /** The traps near enough to see to. */
  trapsNear: () => readonly TrapView[];
  /** The animals won by kindness: how many are the player's, the one that goes along, and the panel where they are seen to. */
  pets?: {
    view: () => {
      count: number;
      along: { name: string; words: string; kind: string; hat: string } | undefined;
    };
    picture: (kind: string, hat: string) => Promise<ImageData | undefined>;
    open: () => void;
  };
  /** What helps without being held: clothes, a second rod, and what boats have of their own. */
  kit?: { words: () => string; open: () => void };
  /** The player's diving bird, if it is theirs, and the panel where it is seen to. */
  bird?: {
    view: () => BirdView | null;
    picture: (look: string) => Promise<ImageData>;
    open: () => void;
  };
  /** At a winch: the hooks of its rope with nothing of the player's on them. Nothing anywhere else. */
  winch?: () => readonly HookIndex[] | undefined;
  /** A small picture of a trap or a net, by its model. */
  trap: (model: string) => Promise<ImageData>;
  /** A small picture of a boat. */
  boat: (id: string) => Promise<ImageData>;
  /** Brings a boat round to the dock the player stands at. */
  callBoat: (id: string) => void;
  /** The boat the player has out on the water, if any. */
  boatOut: () => string | undefined;
  /** What the player has done besides catching fish, for things earned by it. */
  deeds: () => Deeds;
  /** Whether the way to a quest can be shown now, and showing it. */
  quests: { canLead: (quest: string) => boolean; lead: (quest: string) => void };
  /** The order the fish are shown in, as the player left it, and keeping a new one. */
  sort: Sort;
  sorted: (sort: Sort) => void;
  /** The starred rods and the order of the rods, and where a change is kept. */
  shelf?: RodShelf;
  shelved?: (shelf: RodShelf) => void;
  closed?: () => void;
  /** Gear against cold, storm and depth. */
  weather: {
    /** What the stall stood at sells, by id. */
    sells: () => readonly string[];
    buy: (id: string) => void;
    /** What is worn wherever the player is, by its id, or nothing. */
    worn: () => string | null;
    wear: (id: string | null) => void;
    picture: (id: string) => Promise<ImageData>;
  };
}

const PROBLEMS: Record<BagProblem, string> = {
  away: 'Stand closer to do that.',
  favourite: 'That fish has your star. Take that off first.',
  coins: 'Not enough coins.',
  level: 'Your level is too low for that.',
  owned: 'You already have that.',
  unknown: 'That is not here any more.',
  empty: 'Nothing to sell there: favourites are kept.',
  trading: 'Finish your trade first.',
  full: `You can hold ${MOST_BAIT} of one bait.`,
  slots: 'No charm slot is free. Take one off first.',
  order: 'Buy the smaller bag first.',
  needs: 'You have not done what that asks yet.',
  deed: 'That one asks for a deed first.',
};

const FISH_BY_ID = new Map(FISH.map((fish) => [fish.id, fish]));
/** Rarity names by fish id, and whether selling one asks first. */
const RARITY_RANK = new Map(RARITIES.map((rarity, index) => [rarity.id, index]));
const ASK_FROM = RARITY_RANK.get(SHOPS.askBeforeSelling) ?? Number.POSITIVE_INFINITY;

/** Rare ones ask before they are sold, and so do Shiny, Blessed and the rarest coats. */
function asksFirst(fish: BagFish): boolean {
  if (isNews(fish, VARIANTS)) return true;
  const species = FISH_BY_ID.get(fish.fishId);
  return (RARITY_RANK.get(species?.rarity ?? 'common') ?? 0) >= ASK_FROM;
}

/** What there is of a tab, by id, to tell what has come since. */
function idsOf(tab: BagTab, bag: BagView): string[] {
  switch (tab) {
    case 'fish':
      return bag.fish.map(({ id }) => id);
    case 'rods':
      return [...bag.rods];
    case 'bait':
      return bag.baits.map(({ id }) => id);
    case 'bobbers':
      return [...bag.bobbers];
    case 'charms':
      return [...bag.charms];
    case 'parts':
      return Object.keys(bag.pouch);
    default:
      return [];
  }
}

/** How far something to earn has come, as short as a cell needs it. Nothing for what is done at one go. */
const soFarWords = ({ have, need }: { have: number; need: number }): string | undefined =>
  need > 1 ? shareWords(have, need) : undefined;
export const levelWords = (level: number): string => `Lv ${level}`;

const lentWords = (rodId: string | undefined): string =>
  `Now it does what the ${RODS.find(({ id }) => id === rodId)?.name ?? 'other'} does`;

const headWords = (heads: readonly RodHead[], flower: string | undefined): string => {
  const head = heads.find((one) => one.flower === flower);
  return head ? `Now it wears a ${head.name}` : 'Now it is all buds, and does nothing besides';
};

function fishName(fish: BagFish): string {
  return nameOf(fish, { fish: FISH, variants: VARIANTS });
}

/** How charms are worn at this level, and when the next slot opens. */
export function slotWords(worn: number, level: number): string {
  const open = charmSlots(level, LEVELS);
  const next = LEVELS.charmSlots[open];
  const more = next === undefined ? '' : `${open === 0 ? 'First' : 'Next'} slot at level ${next}`;
  return [...(open > 0 ? [`Worn ${worn} of ${open}`] : []), more].filter(Boolean).join('   ');
}

/**
 * The bag, the merchant and the tackle shop: one panel in three modes.
 * Nothing is decided here; each button asks the room, and the panel shows
 * the bag the room sends back.
 */
export class BagPanel extends ListPanel {
  private readonly options: BagPanelOptions;
  private mode: BagMode = 'bag';
  /** The shop the player stands at, in `shop` mode. */
  private shop: RodShop | undefined;
  private tab: BagTab = 'fish';
  /** The hook of a winch the next trap goes on. */
  private hook: HookIndex = 0;
  private bag: BagView | undefined;
  private sort: Sort;
  private shelf: RodShelf;
  /** Where a rod is looked for. One field for good, so that typing keeps its place in it. */
  private readonly search = document.createElement('input');
  /** How far Sell all reaches: a rarity and those below it, or everything. */
  private upTo: string | undefined;
  /** Which fish are shown: kept for the visit. */
  private filter: FishFilter = NO_FILTER;
  private choosing: Choosing | undefined;
  private readonly fresh = new Fresh<BagTab>();

  constructor(options: BagPanelOptions) {
    super('bag', 'wide');
    this.options = options;
    this.sort = options.sort;
    this.shelf = options.shelf ?? readRodShelf(null);
    this.search.type = 'text';
    this.search.placeholder = 'Find a rod';
    this.search.setAttribute('aria-label', 'Find a rod by its name or what it does');
    this.search.autocomplete = 'off';
    this.search.addEventListener('input', () => {
      this.chooseNoCell('rods');
      this.fromTop();
      this.render();
    });
  }

  protected override get page(): string {
    return this.choosing ? `${this.tab} by ${this.choosing}` : this.tab;
  }

  protected override get purse(): number {
    return this.bag?.coins ?? 0;
  }

  get view(): BagView | undefined {
    return this.bag;
  }

  /** Opens in one of its modes. `shop` is the one stood at, whose wares are shown, and `thing` what is looked at first. */
  open(mode: BagMode, shop: RodShop | undefined = SHOPS.rodShops[0], thing?: BagThing): void {
    this.looked();
    this.mode = mode;
    this.shop = mode === 'shop' ? shop : undefined;
    this.tab = thing?.tab ?? TABS[mode][0] ?? 'fish';
    this.upTo = undefined;
    this.choosing = undefined;
    // Each tab begins with what is in use, or with the first there is.
    for (const tab of TABS[mode]) this.chooseNoCell(tab);
    if (thing) this.chooseCell(thing.tab, thing.id);
    this.element.dataset.mode = mode;
    this.show();
  }

  /** Turns to a tab of what is open. */
  turnTo(tab: BagTab): void {
    this.looked();
    this.tab = tab;
    this.choosing = undefined;
    this.fromTop();
    this.render();
  }

  override close(): void {
    if (!this.isOpen) return;
    this.looked();
    super.close();
    this.options.closed?.();
  }

  /** Back from the choices of a filter before the window is shut. */
  protected override key(event: KeyboardEvent): void {
    if (event.key === 'Escape' && this.choosing) this.choose(undefined);
    else super.key(event);
  }

  /** What the open tab showed is new no longer. */
  private looked(): void {
    if (this.isOpen && this.bag) this.fresh.looked(this.tab, idsOf(this.tab, this.bag));
  }

  /** The room's latest word on what the player carries. */
  update(bag: BagView): void {
    this.bag = bag;
    for (const tab of TABS.bag) this.fresh.hear(tab, idsOf(tab, bag));
    this.refresh();
  }

  refused(problem: BagProblem): void {
    this.say(PROBLEMS[problem]);
  }

  protected override get kept(): Kept {
    return {
      tabs: this.shownTabs.length > 1,
      line: true,
      ...(this.mode === 'merchant' && { pinned: 'max(48px, 2.5em)' }),
    };
  }

  /** The tabs of what is open. Not every tackle shop sells bags. */
  private get shownTabs(): readonly BagTab[] {
    return TABS[this.mode].filter((id) => id !== 'bags' || this.shop?.bags);
  }

  protected override draw(): ListPage {
    const { bag } = this;
    const place = this.shop?.name ?? TITLES[this.mode];
    if (!bag) return { title: place, body: [this.text('Not connected to the game server.')] };
    const hasTabs = this.shownTabs.length > 1;
    const isOfFish = this.tab !== 'boats' && this.tab !== 'drawers' && this.mode !== 'weather';
    const worn = slotWords(bag.worn.length, this.options.level());
    const { choosing } = this;
    const isPart = this.tab === 'fish' && isFiltered(this.filter);
    return {
      title: hasTabs ? TAB_LOOKS[this.tab].name : place,
      of: hasTabs ? place : undefined,
      tabs: this.turns(
        this.shownTabs.map((id) => ({ id, ...TAB_LOOKS[id] })),
        this.tab,
        (id) => {
          this.looked();
          this.tab = id;
          this.choosing = undefined;
        },
      ),
      line:
        this.tab === 'charms'
          ? worn
          : isOfFish
            ? isPart
              ? `${this.shownFish(bag).length} of ${bag.fish.length} fish shown`
              : `${bag.fish.length} of ${bag.capacity} fish`
            : undefined,
      purse: bag.coins,
      pinned: this.mode === 'merchant' ? this.reachStepper() : undefined,
      body: choosing ? [this.choicesFor(choosing, bag)] : this.rows(bag),
      hint: choosing ? undefined : this.hint(bag),
      sides: this.sidesOf(),
      ...(!choosing && {
        grid: {
          filters:
            this.tab === 'fish'
              ? this.filterBar()
              : this.tab === 'rods' && !this.isShop && bag.rods.length > 1
                ? this.rodBar()
                : undefined,
          start: this.start(bag),
        },
      }),
      foot: [
        ...(choosing ? [this.button('Back', () => this.choose(undefined))] : []),
        ...(this.mode === 'merchant' ? [this.sellAllButton(bag)] : []),
        ...(this.mode === 'bag' && this.tab === 'fish' && !choosing && this.options.bucket
          ? [this.button('Call a shoal', () => this.callShoal(bag))]
          : []),
      ],
    };
  }

  private sellsHere(rod: Rod): boolean {
    return this.shop !== undefined && sellsRod(this.shop, rod);
  }

  /** What a tab begins with: what is in use, or in a shop the first that can be had now. */
  private start(bag: BagView): string | undefined {
    switch (this.tab) {
      case 'rods': {
        if (!this.isShop) return this.options.rodInUse();
        const next = RODS.find(
          (rod) =>
            this.sellsHere(rod) &&
            !bag.rods.includes(rod.id) &&
            this.stillToDo(rod, deedFor(rod.id, QUESTS)).length === 0,
        );
        return next?.id;
      }
      case 'bait':
        return bag.bait ?? undefined;
      case 'bobbers':
        return bag.bobber;
      case 'charms':
        return bag.worn[0];
      default:
        return undefined;
    }
  }

  /** How many buttons the things of a tab have at most, for which there is always room. */
  private sidesOf(): NonNullable<ListPage['sides']> {
    if (this.tab === 'fish') return this.mode === 'merchant' ? 2 : 3;
    if (this.tab === 'bait' && this.isShop) return 4;
    // Use, a meal or a gift to borrow, and the gilding.
    // Use, a meal or a gift to borrow, the reel bar, the gilding and the star.
    if (this.tab === 'rods' && !this.isShop) return 4;
    if (this.tab === 'drawers') return 3;
    return this.tab === 'traps' ? 2 : 1;
  }

  private get isShop(): boolean {
    return this.mode === 'shop' || this.mode === 'bait';
  }

  private sellAllButton(bag: BagView): HTMLButtonElement {
    const { upTo } = this;
    const selling = sellable(bag.fish, upTo, { fish: FISH, rarities: RARITIES });
    const total = selling.reduce((sum, fish) => sum + fish.value, 0);
    const all = this.goButton(
      selling.length > 0 ? `Sell ${selling.length} for ${coins(total)}` : 'Nothing to sell',
      () => {
        const go = (): void =>
          this.options.request(upTo ? { type: 'sellAll', upTo } : { type: 'sellAll' });
        // The dearest are the ones named.
        const rare = sorted(selling.filter(asksFirst), 'value');
        if (rare.length === 0) return go();
        this.ask(
          `Sell ${selling.length} fish, including ${someOf(rare.map(fishName))}, for ${coins(total)}?`,
          go,
        );
      },
    );
    all.disabled = selling.length === 0;
    return all;
  }

  // ------------------------------------------------------------- which fish are shown

  private shownFish(bag: BagView): BagFish[] {
    const isFresh = (id: string): boolean => this.fresh.has('fish', id);
    return sorted(filtered(bag.fish, this.filter, isFresh), this.sort);
  }

  /** Three that are on or off, then three with a page of choices each. */
  private filterBar(): HTMLElement[] {
    const { filter, sort } = this;
    const flip = (part: 'favourite' | 'special' | 'fresh', picture: CellPicture, label: string) =>
      this.filterButton(picture, label, filter[part], () => {
        this.showOnly({ ...filter, [part]: !filter[part] });
      });
    const pages = (part: Choosing, picture: CellPicture, label: string, isOn: boolean) =>
      this.filterButton(picture, label, isOn, () => this.choose(part));
    const nameIn = (all: readonly { id: string; name: string }[], id: string | undefined): string =>
      all.find((one) => one.id === id)?.name ?? 'any';
    return [
      flip('favourite', 'star', 'Only favourites'),
      flip('special', 'sparkle', 'Only special fish'),
      flip('fresh', 'new-one', 'Only new ones'),
      pages(
        'rarity',
        'gem',
        `Rarity: ${nameIn(RARITIES, filter.rarity)}`,
        filter.rarity !== undefined,
      ),
      pages('area', 'isle', `From: ${nameIn(AREAS, filter.area)}`, filter.area !== undefined),
      pages('order', 'order', `Order: ${SORT_NAMES[sort]}`, sort !== 'newest'),
    ];
  }

  /** A field to look for a rod in, and the order, which a press moves on. */
  private rodBar(): HTMLElement[] {
    const { sort } = this.shelf;
    const order = this.button(ROD_SORT_NAMES[sort], () => {
      const next = ROD_SORTS[(ROD_SORTS.indexOf(sort) + 1) % ROD_SORTS.length] ?? 'usual';
      this.keepShelf({ ...this.shelf, sort: next });
    });
    order.setAttribute('aria-label', `Order: ${ROD_SORT_NAMES[sort]}. Next order`);
    return [this.search, order];
  }

  private keepShelf(shelf: RodShelf): void {
    this.shelf = shelf;
    this.options.shelved?.(shelf);
    this.render();
  }

  /** The rods of the bag as the search, the order and the stars have them. */
  private myRods(bag: BagView): Rod[] {
    return shelved(
      RODS.filter((rod) => bag.rods.includes(rod.id)),
      this.shelf,
      this.search.value,
      (rod) => `${rod.name} ${rod.description} ${rodLine(rod)} ${rodCoatWords(rod).join(' ')}`,
      (rod) => bag.landedWith[rod.id]?.landed ?? 0,
    );
  }

  private filterButton(
    picture: CellPicture,
    label: string,
    isOn: boolean,
    press: () => void,
  ): HTMLButtonElement {
    const button = this.button('', press);
    button.append(cellMark(picture));
    button.setAttribute('aria-pressed', String(isOn));
    button.setAttribute('aria-label', label);
    button.title = label;
    return button;
  }

  /** Shows other fish, from the first of them. */
  private showOnly(filter: FishFilter): void {
    this.filter = filter;
    this.choosing = undefined;
    this.chooseNoCell('fish');
    this.note = '';
    this.fromTop();
    this.render();
  }

  /** Opens the choices of a filter in place of the cells, or goes back to them. */
  private choose(choosing: Choosing | undefined): void {
    this.choosing = choosing;
    this.note = '';
    this.render();
    if (choosing) this.panel.querySelector<HTMLElement>('.list [aria-pressed="true"]')?.focus();
  }

  private choicesFor(choosing: Choosing, bag: BagView): HTMLElement {
    const option = (words: string, isOn: boolean, press: () => void, tier?: string) => {
      const button = this.button('', press);
      const said = document.createElement('span');
      said.textContent = words;
      button.append(rate(said, isOn ? undefined : tier));
      button.setAttribute('aria-pressed', String(isOn));
      return button;
    };
    if (choosing === 'order') {
      return this.choicesOf(
        ...SORTS.map((sort) =>
          option(SORT_NAMES[sort], sort === this.sort, () => {
            this.sort = sort;
            this.options.sorted(sort);
            this.showOnly(this.filter);
          }),
        ),
      );
    }
    if (choosing === 'lend') return this.lendChoices(bag, option);
    if (choosing === 'head') return this.headChoices(option);
    const now = this.filter[choosing];
    const kinds: readonly Kind[] = (choosing === 'rarity' ? raritiesIn : areasIn)(bag.fish);
    return this.choicesOf(
      option('Any', now === undefined, () =>
        this.showOnly({ ...this.filter, [choosing]: undefined }),
      ),
      ...kinds.map(({ id, name, count }) =>
        option(
          `${name}  ${count}`,
          id === now,
          () => this.showOnly({ ...this.filter, [choosing]: id }),
          choosing === 'rarity' ? id : undefined,
        ),
      ),
    );
  }

  /** Chooses which fish the Sell button takes. */
  private reachStepper(): HTMLElement {
    return this.stepper(
      reachWords(this.upTo),
      { before: 'Sell the choice before', after: 'Sell the next choice' },
      (by) => {
        this.upTo = stepReach(this.upTo, by);
        this.note = '';
        this.render();
      },
    );
  }

  private fishRow(fish: BagFish): Row {
    const species = FISH_BY_ID.get(fish.fishId);
    return {
      key: fish.id,
      name: fishName(fish),
      fishId: fish.fishId,
      cell: species && this.fishCell(fish, species),
      tell: () => ({
        count: coinCount(fish.value),
        details: [
          formatWeight(fish.grams),
          AREAS.find(({ id }) => id === species?.area)?.name ?? '',
          ...(fish.catcher === undefined ? [] : [`Caught by ${fish.catcher}`]),
        ],
        buttons: this.fishButtons(fish),
      }),
    };
  }

  /** Three small ones of the chosen kind call a shoal of it. The button says what is missing. */
  private callShoal(bag: BagView): void {
    const { bucket } = this.options;
    const need = COMFORTS.bucket.fish;
    const fish = bag.fish.find(({ id }) => id === this.chosenKey);
    const them = fish && bucket?.of(fish, bag.fish);
    if (!fish || !them || them.length < need) {
      this.note = them
        ? `That takes ${need} small ones of a kind. You have ${them.length} of these.`
        : `Choose a small, plain fish. ${need} of a kind, thrown in, call a shoal.`;
      this.render();
      return;
    }
    this.ask(`Throw in ${need} ${fishName(fish)}? They call a shoal of their kind.`, () => {
      this.close();
      bucket?.throwIn(them);
    });
  }

  private fishButtons(fish: BagFish): HTMLButtonElement[] {
    const name = fishName(fish);
    const favourite = this.pictureButton(
      fish.favourite ? 'star' : 'star-off',
      fish.favourite ? 'No star' : 'Star',
      () => this.options.request({ type: 'favourite', itemId: fish.id, on: !fish.favourite }),
    );
    favourite.setAttribute('aria-pressed', String(fish.favourite));
    favourite.setAttribute('aria-label', `Favourite ${name}`);
    if (this.mode === 'merchant') {
      const sell = this.button('Sell', () => {
        const go = (): void => this.options.request({ type: 'sell', itemId: fish.id });
        if (!asksFirst(fish)) return go();
        this.ask(`Sell ${name} for ${coins(fish.value)}?`, go);
      });
      sell.disabled = fish.favourite;
      sell.setAttribute('aria-label', `Sell ${name}`);
      return [favourite, sell];
    }
    const release = this.pictureButton('let-go', 'Let go', () => {
      this.ask(`Let ${name} go? You get nothing for it.`, () =>
        this.options.request({ type: 'release', itemId: fish.id }),
      );
    });
    release.disabled = fish.favourite;
    release.setAttribute('aria-label', `Let ${name} go`);
    const show = this.pictureButton('show', 'Show', () => this.options.show(fish.id));
    show.setAttribute('aria-label', `Hold up ${name}`);
    return [favourite, show, release];
  }

  /** A fish among the others: what it brings where it is sold or put in order by that, and else its weight. */
  private fishCell(fish: BagFish, species: FishSpecies): Cell {
    const { id, fishId, shiny, blessed, coat, favourite, value, grams } = fish;
    const variant: FishVariant = {
      ...(shiny && { shiny }),
      ...(blessed && { blessed }),
      ...(coat !== undefined && { coat }),
    };
    const isFresh = this.fresh.has('fish', id);
    const words = variantWords(fish, VARIANTS);
    // At a stall those that the button below would sell have a coin before their price.
    const isSold = this.mode === 'merchant' && !favourite && this.reaches(species);
    return {
      art: JSON.stringify([fishId, variant]),
      draw: (isBig) => {
        const size = isBig ? { width: PORTRAIT_WIDTH, height: PORTRAIT_HEIGHT } : SMALL.shown;
        const ratio = window.devicePixelRatio;
        const scale = isBig ? Math.max(1, Math.floor(2 * ratio)) / ratio : pictureScale();
        return this.modelPicture(this.options.fish(species, variant, isBig), size, scale);
      },
      ...(isSold
        ? { price: { coins: value, short: false } }
        : {
            foot:
              this.mode === 'merchant' || this.sort === 'value'
                ? shortNumber(value)
                : shortWeight(grams),
          }),
      special: isSpecial(fish),
      fresh: isFresh,
      quick: {
        picture: favourite ? 'star' : 'star-off',
        press: () => this.options.request({ type: 'favourite', itemId: id, on: !favourite }),
      },
      said: [
        RARITIES.find((one) => one.id === species.rarity)?.name ?? '',
        ...(words.length > 0 ? ['special'] : []),
        ...(favourite ? ['favourite'] : []),
        ...(isFresh ? ['new'] : []),
      ],
    };
  }

  /** Whether Sell all, as it is set, takes fish of this rarity. */
  private reaches({ rarity }: FishSpecies): boolean {
    if (this.upTo === undefined) return true;
    return (RARITY_RANK.get(rarity) ?? 0) <= (RARITY_RANK.get(this.upTo as typeof rarity) ?? 0);
  }

  // ------------------------------------------------------------ what a cell of gear shows

  /** Something drawn in letters, by its id: a bait, a charm, a part, or a bag. */
  private drawnIcon(id: string, isDark = false): Pick<Cell, 'art' | 'draw' | 'now'> {
    const sprite = isCellPicture(id) ? cellSprite(id) : isDark ? darkIcon(id) : gearIcon(id);
    return {
      art: isDark ? `${id} unknown` : id,
      now: true,
      draw: (isBig) => this.iconPicture(sprite, undefined, isBig ? 8 : 4),
    };
  }

  /** The tick in the corner of what one has: pressed, it is taken up. */
  private tick(isOn: boolean, press: () => void, mayTakeOff = false): Pick<Cell, 'quick' | 'on'> {
    const quick: Quick = {
      picture: isOn ? 'tick' : 'tick-off',
      press,
      off: isOn && !mayTakeOff,
    };
    return { on: isOn, quick };
  }

  /** The foot of what one has: in a shop that it is one's own, and elsewhere what is given. */
  private ownFoot(foot?: string): Pick<Cell, 'foot' | 'own'> {
    return this.isShop || this.mode === 'boatyard' || this.mode === 'weather'
      ? { foot: OWNED, own: true }
      : { foot };
  }

  private fishRows(bag: BagView): (Row | HTMLElement)[] {
    const shown = this.shownFish(bag);
    if (shown.length > 0) return shown.map((fish) => this.fishRow(fish));
    return [this.text('None of your fish is like that.')];
  }

  /** What the tab in hand lists. */
  private rows(bag: BagView): (Row | HTMLElement)[] {
    switch (this.tab) {
      case 'fish':
        return bag.fish.length === 0 ? [this.text('No fish yet.')] : this.fishRows(bag);
      case 'rods': {
        const rods = this.isShop ? RODS.filter((rod) => this.sellsHere(rod)) : this.myRods(bag);
        return rods.length === 0 && !this.isShop
          ? [this.text('No rod by that.')]
          : rods.map((rod) => ofThing('rod', rod.id, this.rodRow(rod, bag)));
      }
      case 'bait': {
        if (this.isShop) {
          return BAITS.filter((bait) => bait.soldIn !== null).map((bait) =>
            ofThing('bait', bait.id, this.baitRow(bait, bag)),
          );
        }
        const held = BAITS.filter((bait) => bag.baits.some((entry) => entry.id === bait.id));
        return held.length === 0
          ? [this.text('No bait. The tackle shop sells it.')]
          : [
              this.bareHookRow(bag),
              ...held.map((bait) => ofThing('bait', bait.id, this.baitRow(bait, bag))),
            ];
      }
      case 'bobbers':
        return BOBBERS.filter((bobber) =>
          this.isShop
            ? bobber.soldIn === this.shop?.wares && !this.shop?.rods
            : // There are hundreds to blow at the kiln, and only the player's own are worth a row.
              bag.bobbers.includes(bobber.id) || (bobber.earn !== undefined && !bobber.blown),
        ).map((bobber) => ofThing('bobber', bobber.id, this.bobberRow(bobber, bag)));
      case 'charms':
        return CHARMS.map((charm) => ofThing('charm', charm.id, this.charmRow(charm, bag)));
      case 'parts':
        return this.partRows(bag);
      case 'traps':
        return this.trapRows(bag);
      case 'drawers':
        return this.drawerRows();
      case 'bags':
        return this.bagRows(bag);
      case 'boats':
        return this.boatRows(bag);
      case 'weather':
        return this.weatherRows(bag);
    }
  }

  /** The line under the list. */
  private hint(bag: BagView): string | undefined {
    switch (this.tab) {
      case 'fish':
        // At a merchant, the choice of what to sell says it.
        return bag.fish.length === 0 || this.mode === 'merchant'
          ? undefined
          : 'A star keeps a fish from being sold.';
      case 'bait':
        return 'A bite takes one piece. Pulling in before a bite keeps it.';
      case 'bobbers':
        return 'A bobber is only for looks. Others see it too.';
      case 'rods':
        return this.shop?.bags ? 'Corin on Coral Steps, out at sea, makes others.' : undefined;
      case 'parts':
        return 'Parts and relics take no room, and are never sold.';
      case 'traps':
        return bag.traps.length > 0
          ? 'A trap keeps its fish for ever, also while you are away.'
          : 'Traps and nets are made at a workbench, the first at level 10.';
      case 'drawers':
        return 'A drawer remembers a whole set. All of it stays in your bag.';
      case 'weather':
        return 'It goes on by itself where it is needed. Wear keeps it on everywhere.';
      case 'bags':
        return 'Your fish move over by themselves.';
      case 'boats':
        return bag.boats.length > 0 ? 'A boat you call comes round to this dock.' : undefined;
      default:
        return undefined;
    }
  }

  private rodRow(rod: Rod, bag: BagView): Row {
    const record = bag.landedWith[rod.id];
    const key = rod.id;
    const { desk } = this.options.tackle;
    const isGilded = desk.isGilded(rod.id);
    const art = this.rodArt(rod.id);
    // What it does before what is told of it: a row has room for little.
    const isExamined = this.options.examined?.().includes(rod.id) === true;
    const borrows = rod.gives?.borrows === true;
    const heads = rod.gives?.heads;
    const works = (borrows && desk.working(rod.id)) || rod;
    const does = [
      rodLine(rod),
      ...(works.gives?.borrows || !borrows ? [] : [lentWords(desk.view.lent)]),
      ...(heads ? [headWords(heads, desk.view.head)] : []),
      ...rodCoatWords(works),
      ...wornLines(bag.enchants[rod.id]),
      ...(record ? [landedWords(record)] : []),
      rod.description,
    ];
    if (bag.rods.includes(rod.id)) {
      const use = (): void => this.options.equip(rod.id);
      const inUse = this.options.rodInUse() === rod.id;
      const kept = inUse ? this.options.rodKept() : undefined;
      if (isExamined) does.unshift('Its exam is passed');
      const small = desk.jobsOf(rod.id);
      if (small?.done) does.push('All three of its jobs are done: it can be worn gilded');
      else if (small) {
        does.push(
          `Three jobs gild it. ${small.jobs.map((job, i) => jobLine(job, small.counts[i] ?? 0)).join('. ')}`,
        );
      }
      const buttons = [this.useButton(rod.name, inUse, use)];
      const { gives = {} } = rod;
      const hungry = kept !== undefined && eats(gives) && isHungry(gives, kept.meals);
      const meal = nextMeal(rod.gives, kept, bag.fish);
      if (hungry) {
        const feed = this.button('Feed', () => {
          if (meal) this.options.feedRod(meal.id);
        });
        feed.disabled = !meal;
        feed.setAttribute('aria-label', `Feed the ${rod.name}`);
        buttons.push(feed);
      }
      if (borrows) buttons.push(this.button('Borrow', () => this.choose('lend')));
      if (heads) buttons.push(this.button('Flower', () => this.choose('head')));
      const isBar = desk.view.bar === rod.id;
      const bar = this.button(isBar ? 'Own bars' : 'Bar', () =>
        desk.ask({ type: 'bar', rod: isBar ? null : rod.id }),
      );
      bar.setAttribute(
        'aria-label',
        isBar
          ? 'Give each rod its own reel bar again'
          : `Keep the reel bar of the ${rod.name}, whichever rod you hold`,
      );
      buttons.push(bar);
      if (isBar) does.unshift('Its reel bar is on your reel, whichever rod you hold');
      if (small?.done) {
        const gild = this.button(isGilded ? 'Plain' : 'Gild', () =>
          desk.ask({ type: 'gild', rod: rod.id, on: !isGilded }),
        );
        gild.setAttribute('aria-label', `Wear the ${rod.name} ${isGilded ? 'plain' : 'gilded'}`);
        buttons.push(gild);
      }
      const isStarred = this.shelf.stars.has(rod.id);
      const star = this.button(isStarred ? 'Unstar' : 'Star', () => {
        const stars = new Set(this.shelf.stars);
        if (!stars.delete(rod.id)) stars.add(rod.id);
        this.keepShelf({ ...this.shelf, stars });
      });
      star.setAttribute('aria-label', `${isStarred ? 'Unstar' : 'Star'} the ${rod.name}`);
      buttons.push(star);
      if (isStarred) does.unshift('Starred: it stands among the first');
      return {
        key,
        name: rod.name,
        details: [
          ...(hungry ? [mealWords(meal, gives.grows?.coat)] : []),
          ...(kept ? keptWords(works, kept) : []),
          ...does,
        ],
        buttons,
        cell: {
          ...art,
          ...this.ownFoot(shortWeight(rod.stats.strength * 1000)),
          ...this.tick(inUse, use),
          fresh: this.fresh.has('rods', rod.id),
        },
      };
    }
    const deed = deedFor(rod.id, QUESTS);
    const todo = this.stillToDo(rod, deed);
    if (todo.length > 0) {
      const buttons: HTMLElement[] = [];
      if (deed && this.options.quests.canLead(deed.id)) {
        const show = this.button('Show me', () => {
          this.close();
          this.options.quests.lead(deed.id);
        });
        show.setAttribute('aria-label', `Show me the way to ${deed.name}`);
        buttons.push(show);
      }
      return {
        key,
        cell: { ...art, ...this.waits(rod) },
        name: rod.name,
        count: coinCount(rod.price),
        // Before what it can do: this is what there is to do about it.
        details: [...todo.map((words) => ({ words, as: 'todo' as const })), ...does],
        buttons,
        locked: true,
      };
    }
    return {
      key,
      cell: { ...art, ...this.priced(rod.price) },
      name: rod.name,
      count: coinCount(rod.price),
      details: does,
      buttons: [
        this.buyButton('Buy', rod.name, rod.price, () =>
          this.options.request({ type: 'buy', rodId: rod.id }),
        ),
      ],
    };
  }

  /** The first thing a rod waits for, in a word: a level, a count, or a deed. */
  private waits(rod: Rod): Pick<Cell, 'foot'> {
    if (this.options.level() < rod.level) return { foot: levelWords(rod.level) };
    const far = rod.needs && this.soFar(rod.needs);
    if (far && far.have < far.need) return { foot: soFarWords(far) ?? 'To do' };
    return { foot: 'A deed' };
  }

  /** What a rod still asks for beside its coins, each in a line of its own. */
  private stillToDo(rod: Rod, deed: Quest | undefined): string[] {
    const lines: string[] = [];
    const level = this.options.level();
    if (level < rod.level) lines.push(`Asks for level ${rod.level}. You are at ${level}`);
    if (rod.needs) {
      const { have, need } = this.soFar(rod.needs);
      if (have < need) lines.push(`${earnWords(rod.needs)}: ${have} of ${need}`);
    }
    if (deed && !this.options.deeds().quests?.includes(deed.id)) {
      const giver = TOWNSFOLK.people.find(({ id }) => id === deed.giver)?.name;
      lines.push(`Asks for a deed: "${deed.name}", with ${giver}`);
    }
    return lines;
  }

  private rodArt(id: string): Pick<Cell, 'art' | 'draw'> {
    const isGilded = this.options.tackle.desk.isGilded(id);
    return {
      art: isGilded ? `${id} gilded` : id,
      draw: this.modelCell(() => this.options.rod(id), ROD_PICTURE),
    };
  }

  /** The rods whose gift another may borrow. */
  private lendChoices(
    bag: BagView,
    option: (words: string, isOn: boolean, press: () => void) => HTMLElement,
  ): HTMLElement {
    const { desk } = this.options.tackle;
    const lend = (rod: string | null) => (): void => {
      desk.ask({ type: 'lend', rod });
      this.choose(undefined);
    };
    return this.choicesOf(
      option('Nothing', desk.view.lent === undefined, lend(null)),
      ...RODS.filter((rod) => bag.rods.includes(rod.id) && isLendable(rod)).map(({ id, name }) =>
        option(name, id === desk.view.lent, lend(id)),
      ),
    );
  }

  /** The flowers whose callers the player has landed, for the rod that takes one. */
  private headChoices(
    option: (words: string, isOn: boolean, press: () => void) => HTMLElement,
  ): HTMLElement {
    const { desk } = this.options.tackle;
    const caught = new Set([...this.options.book()].map(({ fishId }) => fishId));
    const all = RODS.flatMap(({ gives }) => gives?.heads ?? []);
    const put = (flower: string | null) => (): void => {
      desk.ask({ type: 'head', flower });
      this.choose(undefined);
    };
    return this.choicesOf(
      option('Only buds', desk.view.head === undefined, put(null)),
      ...all.map(({ flower, name, fish }) => {
        const isOpen = caught.has(fish);
        const words = isOpen ? name : `${name}: land its caller first`;
        const one = option(words, flower === desk.view.head, put(flower)) as HTMLButtonElement;
        one.disabled = !isOpen;
        return one;
      }),
    );
  }

  /** The almanac, and the drawers with what each of them holds. */
  private drawerRows(): Row[] {
    const { desk, almanac } = this.options.tackle;
    const level = this.options.level();
    const isOpen = level >= TACKLE.almanac;
    const read = this.button('Open', almanac);
    read.setAttribute('aria-label', 'Open the pocket almanac');
    return [
      {
        key: 'almanac',
        name: 'Pocket almanac',
        details: [
          ...(isOpen ? [] : [opensAt(TACKLE.almanac)]),
          'The sky to come, wherever you are, and one bell for whatever you wait for',
        ],
        buttons: isOpen ? [read] : [],
        locked: !isOpen,
        cell: {
          ...this.drawnIcon('almanac'),
          foot: isOpen ? 'Sky' : levelWords(TACKLE.almanac),
        },
      },
      ...TACKLE.drawers.map((from, at) => this.drawerRow(at, from, level)),
    ];
  }

  private drawerRow(at: number, from: number, level: number): Row {
    const { desk } = this.options.tackle;
    const [key, name] = [`drawer-${at}`, `Drawer ${at + 1}`];
    const icon = this.drawnIcon('drawer');
    if (level < from) {
      return {
        key,
        name,
        details: [opensAt(from)],
        locked: true,
        cell: { ...icon, foot: levelWords(from) },
      };
    }
    const held = desk.view.drawers[at];
    const keep = this.button('Keep', () => {
      const go = (): void => desk.ask({ type: 'keep', drawer: at });
      if (held) this.ask(`Keep what you use now in ${name}, in place of what it holds?`, go);
      else go();
    });
    keep.setAttribute('aria-label', `Keep what is in use in ${name}`);
    if (!held) {
      return {
        key,
        name,
        details: ['Empty. Keep puts the rod, bait, bobber and charms in it that you use now'],
        buttons: [keep],
        cell: { ...icon, foot: 'Empty' },
      };
    }
    const nameIn = (all: readonly { id: string; name: string }[], id: string): string =>
      all.find((one) => one.id === id)?.name ?? 'something';
    const take = (): void => desk.ask({ type: 'take', drawer: at });
    const use = this.goButton('Use', take);
    use.setAttribute('aria-label', `Use all that is in ${name}`);
    const empty = this.button('Empty', () => desk.ask({ type: 'empty', drawer: at }));
    empty.setAttribute('aria-label', `Empty ${name}`);
    const charms = held.charms.map((id) => nameIn(CHARMS, id)).join(', ');
    return {
      key,
      name: `${name}: ${nameIn(RODS, held.rod)}`,
      details: [
        `${held.bait ? nameIn(BAITS, held.bait) : 'No bait'}, ${nameIn(BOBBERS, held.bobber)}`,
        charms || 'No charms',
      ],
      buttons: [use, keep, empty],
      cell: { ...this.rodArt(held.rod), foot: `No. ${at + 1}` },
    };
  }

  /** Fishing with nothing on the hook. */
  private bareHookRow(bag: BagView): Row {
    const use = (): void => this.options.request({ type: 'bait', baitId: null });
    return {
      name: 'No bait',
      details: ['Keep it for later'],
      buttons: [this.useButton('no bait', bag.bait === null, use)],
      cell: { ...this.drawnIcon('no-bait'), foot: 'None', ...this.tick(bag.bait === null, use) },
    };
  }

  private baitRow(bait: Bait, bag: BagView): Row {
    const held = bag.baits.find((entry) => entry.id === bait.id)?.count ?? 0;
    // Whom it draws comes before what is told of it, so that the pictures are seen at once.
    const does = bait.draw ? [baitWords(bait)] : [baitWords(bait), bait.description];
    const inUse = bag.bait === bait.id;
    const take = (): void => this.options.request({ type: 'bait', baitId: bait.id });
    const use = this.useButton(bait.name, inUse, take);
    const { id: key, name } = bait;
    const art = this.drawnIcon(bait.id);
    const extra = bait.draw ? [this.whomDrawn(bait)] : [];
    if (!this.isShop) {
      const fresh = this.fresh.has('bait', bait.id);
      return {
        key,
        name,
        count: `x${held}`,
        details: does,
        buttons: [use],
        cell: { ...art, foot: `x${held}`, ...this.tick(inUse, take), fresh },
        extra,
      };
    }
    if (this.options.level() < bait.level) {
      return {
        key,
        name,
        count: coinCount(bait.price),
        details: [opensAt(bait.level), ...does],
        locked: true,
        cell: { ...art, foot: levelWords(bait.level) },
        extra,
      };
    }
    if (held === 0) use.disabled = true;
    const have = `You have ${held}`;
    const buy = (count: number) => (): void =>
      this.options.request({ type: 'buyBait', baitId: bait.id, count });
    const mayBuy = (count: number): boolean =>
      held + count <= MOST_BAIT && bait.price * count <= this.purse;
    return {
      key,
      cell: {
        ...art,
        ...this.priced(bait.price),
        on: inUse,
        ...(held > 0 && { held }),
        ...(mayBuy(TEN) && { quick: { picture: 'ten', press: buy(TEN) } }),
      },
      name,
      count: coinCount(bait.price),
      details: held > 0 ? [have, ...does] : does,
      extra,
      packs: [
        ...BAIT_PACKS.map((count) => {
          const pack = this.buyButton(
            `Buy ${count}`,
            `${count} ${bait.name}`,
            bait.price * count,
            buy(count),
          );
          if (!mayBuy(count)) pack.disabled = true;
          return pack;
        }),
        use,
      ],
    };
  }

  /** Whom a bait draws here: the fish that the player knows, and dark shapes of the others. */
  private whomDrawn({ id, description }: Bait): HTMLElement {
    const { book, dark, area } = this.options.draws();
    const draws = drawsOf(id, area, book, dark);
    const box = document.createElement('div');
    box.className = 'draws';
    const pictures = document.createElement('div');
    pictures.className = 'whom';
    pictures.setAttribute('role', 'img');
    pictures.setAttribute('aria-label', drawsLabel(draws));
    for (const species of draws.known) {
      const ratio = window.devicePixelRatio;
      const scale = Math.max(1, Math.floor(ratio)) / ratio;
      const picture = this.options.fish(species, {}, false);
      pictures.append(this.modelPicture(picture, SMALL.shown, scale));
    }
    for (const { shape, count } of draws.dark) {
      const one = document.createElement('span');
      one.className = 'shape';
      const drawing = this.iconPicture(shapeSprite(shape), undefined, 2);
      if (drawing) one.append(drawing);
      if (count > 1) one.append(`x${count}`);
      pictures.append(one);
    }
    const words = drawsWords(draws);
    if (pictures.childElementCount > 0) box.append(pictures);
    if (words) box.append(this.text(words, 'label'));
    box.append(this.text(description, 'detail'));
    return box;
  }

  private bobberRow(bobber: Bobber, bag: BagView): Row {
    const { id: key, name, description } = bobber;
    const draw = this.modelCell(() => this.options.bobber(key), BOBBER_PICTURE);
    const art = { art: key, draw };
    if (bag.bobbers.includes(key)) {
      const inUse = bag.bobber === key;
      const take = (): void => this.options.request({ type: 'bobber', bobberId: key });
      return {
        key,
        name,
        details: [description],
        buttons: [this.useButton(name, inUse, take)],
        cell: {
          ...art,
          ...this.ownFoot(),
          ...this.tick(inUse, take),
          fresh: this.fresh.has('bobbers', key),
        },
      };
    }
    if (bobber.earn) return this.toEarn({ key, name }, art, [description], bobber.earn);
    return {
      key,
      name,
      count: coinCount(bobber.price),
      details: [description],
      buttons: [
        this.buyButton('Buy', name, bobber.price, () =>
          this.options.request({ type: 'buyBobber', bobberId: key }),
        ),
      ],
      cell: { ...art, ...this.priced(bobber.price) },
    };
  }

  /** The player's own boats, the one that is out first; at a boatyard those for sale and to earn before them. */
  private boatRows(bag: BagView): (Row | HTMLElement)[] {
    const row = (boat: Boat) => ofThing('boat', boat.id, this.boatRow(boat, bag));
    const under = (words: string, boats: readonly Boat[]): (Row | HTMLElement)[] =>
      boats.length > 0 ? [this.group(words), ...boats.map(row)] : [];
    const mine = BOATS.filter((boat) => bag.boats.includes(boat.id));
    const out = this.options.boatOut();
    if (this.mode !== 'boatyard') {
      if (mine.length === 0) {
        return [this.text('You have no boat yet. Hattie sells them by the boat dock.')];
      }
      // A few are seen at a glance. More of them stand by how many people they carry.
      if (mine.length <= FEW_BOATS) {
        return [...mine].sort((a, b) => Number(b.id === out) - Number(a.id === out)).map(row);
      }
      const home = mine.filter(({ id }) => id !== out);
      return [
        ...under(
          'Out now',
          mine.filter(({ id }) => id === out),
        ),
        ...BOAT_SIZES.flatMap(({ words, least, most }) =>
          under(
            words,
            home.filter(({ places }) => places >= least && places <= most),
          ),
        ),
      ];
    }
    const others = BOATS.filter((boat) => !bag.boats.includes(boat.id));
    const sold = others
      .filter((boat) => boat.soldIn !== null)
      .sort((a, b) => a.level - b.level || a.price - b.price);
    // What is nearest to being earned comes first.
    const share = ({ earn }: Boat): number => {
      if (!earn) return 0;
      const { have, need } = this.soFar(earn);
      return have / Math.max(1, need);
    };
    const toEarn = others
      .filter((boat) => boat.soldIn === null)
      .map((boat) => ({ boat, share: share(boat) }))
      .sort((a, b) => b.share - a.share)
      .map(({ boat }) => boat);
    return [
      ...under('For coins', sold),
      ...under('To be earned', toEarn),
      ...under(`Yours: ${mine.length} of ${BOATS.length}`, mine),
    ];
  }

  private boatRow(boat: Boat, bag: BagView): Row {
    const { id: key, name } = boat;
    const art = { art: key, draw: this.modelCell(() => this.options.boat(key), BOAT_PICTURE) };
    const does = [boatWords(boat), boat.description];
    if (bag.boats.includes(boat.id)) {
      const out = this.options.boatOut() === boat.id;
      const call = this.goButton(out ? 'Bring here' : 'Call', () => this.options.callBoat(boat.id));
      call.setAttribute('aria-label', `Call the ${name}`);
      const cell = { ...art, ...this.ownFoot(`For ${boat.places}`), on: out };
      return { key, name, details: does, buttons: [call], cell };
    }
    if (boat.earn) return this.toEarn({ key, name }, art, does, boat.earn);
    const count = coinCount(boat.price);
    if (this.options.level() < boat.level) {
      const cell = { ...art, foot: levelWords(boat.level) };
      return { key, name, count, details: [opensAt(boat.level), ...does], locked: true, cell };
    }
    const buy = this.buyButton('Buy', name, boat.price, () => {
      this.ask(`Buy the ${name} for ${coins(boat.price)}?`, () =>
        this.options.request({ type: 'buyBoat', boatId: boat.id }),
      );
    });
    const cell = { ...art, ...this.priced(boat.price) };
    return { key, name, count, details: does, buttons: [buy], cell };
  }

  /** The bag in use, the next to buy, and those after it. Outgrown ones are left out. */
  private bagRows(bag: BagView): Row[] {
    const mine = BAGS.findIndex((size) => size.id === bag.bagId);
    return BAGS.slice(Math.max(mine, 0)).map((size, ahead, sizes) =>
      ofThing(
        'bag',
        size.id,
        ahead === 0
          ? {
              name: size.name,
              details: [`Holds ${size.holds} fish`, 'In use'],
              cell: { ...this.drawnIcon(size.id), foot: OWNED, own: true, on: true },
            }
          : this.largerBagRow(size, ahead > 1 ? sizes[ahead - 1] : undefined),
      ),
    );
  }

  /** A bag not bought yet. `after`: another that has to be bought before it. */
  private largerBagRow(size: BagSize, after: BagSize | undefined): Row {
    const { name, price } = size;
    const holds = `Holds ${size.holds} fish`;
    const count = coinCount(price);
    const art = this.drawnIcon(size.id);
    if (this.options.level() < size.level) {
      const cell = { ...art, foot: levelWords(size.level) };
      return { name, count, details: [opensAt(size.level), holds], locked: true, cell };
    }
    const cell = { ...art, ...this.priced(price) };
    if (after) {
      const first = { words: `After the ${after.name}`, as: 'todo' as const };
      return { name, count, details: [first, holds], locked: true, cell };
    }
    const buy = this.buyButton('Buy', name, price, () =>
      this.options.request({ type: 'buyBag', bagId: size.id }),
    );
    return { name, count, details: [holds], buttons: [buy], cell };
  }

  private charmRow(charm: Charm, bag: BagView): Row {
    const art = this.drawnIcon(charm.id);
    const { id: key, name } = charm;
    const does = [charmWords(charm), charm.description];
    if (!bag.charms.includes(charm.id)) return this.toEarn({ key, name }, art, does, charm.earn);
    const on = bag.worn.includes(charm.id);
    const change = (): void => this.options.request({ type: 'charm', charmId: charm.id, on: !on });
    const wear = this.button(on ? 'Take off' : 'Wear', change);
    wear.setAttribute('aria-label', `${on ? 'Take off' : 'Wear'} ${name}`);
    if (on) wear.classList.add('go');
    else wear.disabled = bag.worn.length >= charmSlots(this.options.level(), LEVELS);
    const fresh = this.fresh.has('charms', key);
    const cell = { ...art, ...this.tick(on, change, true), foot: on ? 'Worn' : undefined, fresh };
    return { key, name, details: does, buttons: [wear], cell };
  }

  /** The bait that goes into the next trap, if there is still any of it. */
  private trapBait(bag: BagView): string | null {
    const { baitId = null } = this.options.traps.last ?? {};
    return bag.baits.some(({ id }) => id === baitId) ? baitId : null;
  }

  /** The diving bird, for whoever has one: it is seen to in a panel of its own. */
  private birdRow(): Row[] {
    const { bird } = this.options;
    const own = bird?.view();
    if (!bird || own?.has !== 'own') return [];
    return [
      {
        key: 'bird',
        name: own.name || 'The plummet',
        cell: {
          art: `bird ${own.look}`,
          draw: this.modelCell(() => bird.picture(own.look), BIRD_PICTURE),
          foot: own.out ? 'Out' : 'Home',
        },
        details: [own.out ? restWords(own, BIRD.dives) : 'At home'],
        buttons: [this.button('See to it', () => bird.open())],
      },
    ];
  }

  /** The way to what helps by itself, for everybody. */
  private kitRow(): Row[] {
    const { kit } = this.options;
    if (!kit) return [];
    return [
      {
        key: 'kit',
        name: 'What helps by itself',
        cell: { art: 'kit', draw: () => tabCanvas('hat'), foot: 'Clothes' },
        details: [kit.words()],
        buttons: [this.button('Look', () => kit.open())],
      },
    ];
  }

  /** The animals, for whoever has met one. */
  private petRow(): Row[] {
    const { pets } = this.options;
    const view = pets?.view();
    if (!pets || !view || view.count === 0) return [];
    const { along, count } = view;
    const { kind = 'cat', hat = '' } = along ?? {};
    return [
      {
        key: 'pets',
        name: along?.name ?? 'Your animals',
        cell: {
          art: `pet ${kind} ${hat}`,
          draw: this.modelCell(() => pets.picture(kind, hat), PET_PICTURE),
          foot: along ? 'With you' : 'Aboard',
        },
        details: along ? [along.words] : [`${count} on your boat`],
        buttons: [this.button('See to them', () => pets.open())],
      },
    ];
  }

  /** The places, one by one, then what can be let down here, and the nets. */
  private trapRows(bag: BagView): (Row | HTMLElement)[] {
    const { traps, level } = this.options;
    const { open, next } = traps.places(level());
    const rows: (Row | HTMLElement)[] = [...this.kitRow(), ...this.birdRow(), ...this.petRow()];
    if (open > 0) rows.push(this.group(`In the water: ${traps.all.length} of ${open}`));
    rows.push(...traps.all.map((trap) => ofThing('trap', trap.kindId, this.trapRow(trap))));
    if (next !== undefined) rows.push(this.text(`One more place at level ${next}`, 'label'));
    if (bag.traps.length > 0) {
      const free = this.options.winch?.();
      rows.push(this.group(free ? 'Hang one on this winch' : 'Set one here'));
      const best = [...TRAPS.kinds].reverse().filter(({ id }) => bag.traps.includes(id));
      rows.push(...best.map((kind) => ofThing('trap', kind.id, this.trapKindRow(kind, bag, free))));
    }
    if (bag.nets.length > 0) {
      rows.push(this.group('Nets, for the stern of your boat'));
      const nets = [...NETS.kinds].reverse().filter(({ id }) => bag.nets.includes(id));
      rows.push(...nets.map((net) => ofThing('net', net.id, this.netRow(net, bag))));
    }
    return rows;
  }

  /** Gear against cold, storm and depth: all there is of it, or what this stall sells. */
  private weatherRows(bag: BagView): Row[] {
    const { sells } = this.options.weather;
    const stall = this.mode === 'weather' ? sells() : undefined;
    return (
      HAZARDS.gear
        // What is picked wilts, and is no thing to own.
        .filter(({ id, picked }) => !picked && (stall?.includes(id) ?? true))
        .map((gear) => this.gearRow(gear, bag))
    );
  }

  private gearRow(gear: SafeGear, bag: BagView): Row {
    const { weather } = this.options;
    const { id, name, price } = gear;
    const art = { art: id, draw: this.modelCell(() => weather.picture(id), GEAR_PICTURE) };
    const opens = gearOpens(gear);
    if (bag.keys.includes(id)) {
      const isWorn = weather.worn() === id;
      const change = (): void => weather.wear(isWorn ? null : id);
      const wear = this.button(isWorn ? 'Put away' : 'Wear', change);
      wear.setAttribute('aria-label', isWorn ? `Put away the ${name}` : `Always wear the ${name}`);
      const cell = { ...art, ...this.ownFoot(), ...this.tick(isWorn, change, true) };
      return { key: id, name, details: [...opens, gear.description], buttons: [wear], cell };
    }
    const count = coinCount(price);
    if (this.mode !== 'weather') {
      const details = [...gearWays(gear), ...opens, gear.description];
      const cell = { ...art, ...this.priced(price) };
      return { key: id, name, count, details, locked: true, cell };
    }
    return {
      key: id,
      cell: { ...art, ...this.priced(price) },
      name,
      count,
      // Where it is sold is plain at the stall. The other way is still worth knowing.
      details: [...opens, ...gearWays(gear, true), gear.description],
      buttons: [this.buyButton('Buy', name, price, () => weather.buy(id))],
    };
  }

  private trapRow(trap: TrapView): Row {
    const { traps, trapsNear, askTrap } = this.options;
    const { place, kindId, fish } = trap;
    const holds = TRAPS.kinds.find(({ id }) => id === kindId)?.holds ?? fish;
    const buttons: HTMLButtonElement[] = [];
    const ask = (label: string, words: string, request: TrapRequest): void => {
      const button = this.button(label, () => askTrap(request));
      button.setAttribute('aria-label', `${words}: ${trapName(kindId)} ${place}`);
      buttons.push(button);
    };
    if (trap.lost) ask('Lift', 'Bring it back', { type: 'lift', place });
    else if (trapsNear().some((one) => one.place === place)) {
      if (fish > 0) ask('Empty', 'Empty', { type: 'empty' });
      else {
        const bait = this.bag && this.trapBait(this.bag);
        if (bait) ask('Bait it', 'Bait it', { type: 'bait', place, baitId: bait });
        ask('Lift', 'Take it up', { type: 'lift', place });
      }
    }
    return {
      key: `trap ${place}`,
      cell: {
        art: `trap-${kindId}`,
        draw: this.modelCell(() => this.options.trap(`trap-${kindId}`), TRAP_PICTURE),
        foot: `${fish}/${holds}`,
      },
      name: trapName(kindId),
      count: `${fish}/${holds}`,
      details: trapLines(trap, traps.minutesLeft(trap)),
      buttons,
    };
  }

  /** Chooses the hook of a winch, from those that are free, and says how deep it hangs. */
  private hookRows(free: readonly HookIndex[]): HTMLElement[] {
    const [first] = free;
    if (first === undefined) return [this.text('All three hooks have a trap on them', 'label')];
    if (!free.includes(this.hook)) this.hook = first;
    const hook = WINCHES.hooks[this.hook];
    const many = free.length > 1;
    const step = this.stepper(
      hook?.name ?? '',
      { before: 'The hook before', after: 'The next hook' },
      (by) => {
        const at = (free.indexOf(this.hook) + by + free.length) % free.length;
        this.hook = free[at] ?? first;
        this.render();
      },
      { before: many, after: many },
    );
    return [step, this.text(hook?.words ?? '', 'label')];
  }

  private trapKindRow(kind: TrapKind, bag: BagView, free: readonly HookIndex[] | undefined): Row {
    const { traps, askTrap, level } = this.options;
    const set = this.goButton(free ? 'Hang' : 'Set', () => {
      const baitId = this.trapBait(bag);
      traps.remember({ kindId: kind.id, baitId });
      const hook = free && this.hook;
      askTrap({
        type: 'set',
        kindId: kind.id,
        ...(baitId && { baitId }),
        ...(hook !== undefined && { hook }),
      });
    });
    set.disabled = !traps.hasFreePlace(level()) || free?.length === 0;
    set.setAttribute('aria-label', `Set the ${kind.name} here`);
    return {
      key: `kind ${kind.id}`,
      cell: {
        art: `trap-${kind.id}`,
        draw: this.modelCell(() => this.options.trap(`trap-${kind.id}`), TRAP_PICTURE),
        foot: `Holds ${kind.holds}`,
      },
      name: kind.name,
      details: [trapWords(kind)],
      extra: [...(free ? this.hookRows(free) : []), this.trapBaitStepper(bag)],
      buttons: [set],
    };
  }

  /** Chooses the bait for the next trap: none, or any the player has. */
  private trapBaitStepper(bag: BagView): HTMLElement {
    const { traps } = this.options;
    const choices: (string | null)[] = [null, ...bag.baits.map(({ id }) => id)];
    const chosen = this.trapBait(bag);
    const held = bag.baits.find(({ id }) => id === chosen)?.count ?? 0;
    const name = BAITS.find(({ id }) => id === chosen)?.name;
    const many = choices.length > 1;
    return this.stepper(
      name ? `Bait: ${name} x${held}` : 'Bait: none',
      { before: 'The bait before', after: 'The next bait' },
      (by) => {
        const at = (choices.indexOf(chosen) + by + choices.length) % choices.length;
        const kindId = traps.last?.kindId ?? bag.traps.at(-1) ?? '';
        traps.remember({ kindId, baitId: choices[at] ?? null });
        this.render();
      },
      { before: many, after: many },
    );
  }

  private netRow(net: NetKind, bag: BagView): Row {
    const on = bag.net === net.id;
    const change = (): void => this.options.askNet({ type: 'wear', netId: on ? null : net.id });
    const wear = this.button(on ? 'Stow' : 'Hang', change);
    wear.setAttribute('aria-label', `${on ? 'Take off' : 'Hang'} the ${net.name}`);
    if (on) wear.classList.add('go');
    return {
      key: `net ${net.id}`,
      cell: {
        art: `net-${net.id}`,
        draw: this.modelCell(() => this.options.trap(`net-${net.id}`), TRAP_PICTURE),
        foot: `Holds ${net.holds}`,
        ...this.tick(on, change, true),
      },
      name: net.name,
      details: [`Holds ${net.holds} fish. Tow it through a shoal`],
      buttons: [wear],
    };
  }

  /** The pouch, area by area, then the relics. What was never found is only a shape. */
  private partRows(bag: BagView): (Row | HTMLElement)[] {
    const caught = new Set([...this.options.book()].map(({ fishId }) => fishId));
    const thingRow = (thing: Part | Relic, unknown: string, kind: 'part' | 'relic'): Row => {
      const held = bag.pouch[thing.id];
      const from = comesFrom(thing, bag, this.options.level(), (id) => caught.has(id));
      if (held === undefined) {
        const cell = { ...this.drawnIcon(thing.id, true), foot: '?' };
        return { key: thing.id, name: unknown, details: from, cell };
      }
      return {
        key: thing.id,
        name: thing.name,
        thing: { kind, id: thing.id },
        count: `x${held.toLocaleString('en-GB')}`,
        cell: {
          ...this.drawnIcon(thing.id),
          foot: `x${shortNumber(held)}`,
          fresh: this.fresh.has('parts', thing.id),
        },
        details: [...from, thing.description],
      };
    };
    const areas = AREAS.filter(({ id }) => PARTS.some((part) => part.area === id));
    return [
      ...areas.flatMap(({ id, name }) => [
        this.group(name),
        ...PARTS.filter((part) => part.area === id).map((part) =>
          thingRow(part, `Something from ${id === 'open-sea' ? 'the ' : ''}${name}`, 'part'),
        ),
      ]),
      this.group('Relics'),
      ...RELICS.map((relic) => thingRow(relic, 'A small old figure', 'relic')),
    ];
  }

  private soFar(earn: Earn): { have: number; need: number } {
    const { book, deeds } = this.options;
    return earnProgress(earn, { fish: FISH, book: BOOK }, book(), deeds());
  }

  /** Something not earned yet: what earns it, and how far the player has come. */
  private toEarn(
    thing: { key: string; name: string },
    art: Pick<Cell, 'art' | 'draw' | 'now'>,
    details: readonly string[],
    earn: Earn,
  ): Row {
    const { have, need } = this.soFar(earn);
    const so =
      need > 1 ? `: ${have.toLocaleString('en-GB')} of ${need.toLocaleString('en-GB')}` : '';
    const words = `To earn: ${earnWords(earn)}${so}`;
    const foot = earn.by === 'level' ? levelWords(earn.level) : soFarWords({ have, need });
    return {
      ...thing,
      details: [{ words, as: 'todo' }, ...details],
      locked: true,
      cell: { ...art, foot },
    };
  }
}
