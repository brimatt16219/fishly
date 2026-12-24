import {
  AREAS,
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
  type Earn,
  FISH,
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
  type RodKept,
  type RodShop,
  type SafeGear,
  SHOPS,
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
  type BookRecord,
  charmSlots,
  type Deeds,
  deedFor,
  earnProgress,
  type HookIndex,
  isNews,
  MOST_BAIT,
  type NetRequest,
  fishName as nameOf,
  rodGrowth,
  sellable,
  type TrapRequest,
  type TrapView,
} from '@fishly/shared';
import { restWords } from '../bird/birdWords';
import {
  BOAT_PICTURE,
  BOBBER_PICTURE,
  GEAR_PICTURE,
  ROD_PICTURE,
  TRAP_PICTURE,
} from '../character/ModelPortraits';
import { formatWeight } from '../fishing/format';
import type { TrapBook } from '../traps/TrapBook';
import { wornLines } from './altarWords';
import { BIRD_PICTURE } from './BirdPanel';
import { nextSort, reachWords, SORT_NAMES, type Sort, someOf, sorted, stepReach } from './bagList';
import { trapWords } from './benchWords';
import { coinCount, type Kept } from './GameWindow';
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
import { coins, type ListPage, ListPanel, type Row } from './ListPanel';
import { comesFrom } from './pouchWords';
import { keptWords, mealWords, nextMeal } from './rodAbility';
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
type Tab =
  | 'fish'
  | 'rods'
  | 'bait'
  | 'bobbers'
  | 'charms'
  | 'parts'
  | 'traps'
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
const TABS: Record<BagMode, readonly Tab[]> = {
  bag: [
    'fish',
    'rods',
    'bait',
    'bobbers',
    'charms',
    'parts',
    'traps',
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
const TAB_LOOKS: Record<Tab, { name: string; picture: TabPicture }> = {
  fish: { name: 'Fish', picture: 'fish' },
  rods: { name: 'Rods', picture: 'rods' },
  bait: { name: 'Bait', picture: 'bait' },
  bobbers: { name: 'Bobbers', picture: 'bobbers' },
  charms: { name: 'Charms', picture: 'charms' },
  parts: { name: 'Parts', picture: 'parts' },
  traps: { name: 'Traps', picture: 'traps' },
  bags: { name: 'Bags', picture: 'bags' },
  boats: { name: 'Boats', picture: 'boats' },
  weather: { name: 'Weather gear', picture: 'weather' },
};
const opensAt = (level: number): { words: string; as: 'todo' } => ({
  words: `Opens at level ${level}`,
  as: 'todo',
});

export interface BagPanelOptions {
  /** Sends a request to the room, which answers with a new bag. */
  request: (request: BagRequest) => void;
  /** Holds up a fish for others to see. */
  show: (itemId: string) => void;
  /** Takes up an owned rod. */
  equip: (rodId: string) => void;
  /** The rod in hand. */
  rodInUse: () => string | undefined;
  /** What the rod in hand remembers, if it does, and giving it a fish to eat. */
  rodKept: () => RodKept | undefined;
  feedRod: (itemId: string) => void;
  /** The player's level, which some baits and the charm slots wait for. */
  level: () => number;
  /** What the player has caught, to show how near each thing is to being earned. */
  book: () => Iterable<BookRecord>;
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

/** Rarity names by fish id, and whether selling one asks first. */
const RARITY_RANK = new Map(RARITIES.map((rarity, index) => [rarity.id, index]));
const ASK_FROM = RARITY_RANK.get(SHOPS.askBeforeSelling) ?? Number.POSITIVE_INFINITY;

/** Rare ones ask before they are sold, and so do Shiny, Blessed and the rarest coats. */
function asksFirst(fish: BagFish): boolean {
  if (isNews(fish, VARIANTS)) return true;
  const species = FISH.find((entry) => entry.id === fish.fishId);
  return (RARITY_RANK.get(species?.rarity ?? 'common') ?? 0) >= ASK_FROM;
}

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
  private tab: Tab = 'fish';
  /** The hook of a winch the next trap goes on. */
  private hook: HookIndex = 0;
  private bag: BagView | undefined;
  private sort: Sort;
  /** How far Sell all reaches: a rarity and those below it, or everything. */
  private upTo: string | undefined;

  constructor(options: BagPanelOptions) {
    super('bag');
    this.options = options;
    this.sort = options.sort;
  }

  protected override get page(): string {
    return this.tab;
  }

  protected override get purse(): number {
    return this.bag?.coins ?? 0;
  }

  get view(): BagView | undefined {
    return this.bag;
  }

  /** Opens in one of its modes. `shop` is the one stood at, whose wares are shown. */
  open(mode: BagMode, shop: RodShop | undefined = SHOPS.rodShops[0]): void {
    this.mode = mode;
    this.shop = mode === 'shop' ? shop : undefined;
    this.tab = TABS[mode][0] ?? 'fish';
    this.upTo = undefined;
    this.element.dataset.mode = mode;
    this.show();
  }

  /** Turns to a tab of what is open. */
  turnTo(tab: Tab): void {
    this.tab = tab;
    this.fromTop();
    this.render();
  }

  override close(): void {
    if (!this.isOpen) return;
    super.close();
    this.options.closed?.();
  }

  /** The room's latest word on what the player carries. */
  update(bag: BagView): void {
    this.bag = bag;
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
  private get shownTabs(): readonly Tab[] {
    return TABS[this.mode].filter((id) => id !== 'bags' || this.shop?.bags);
  }

  protected override draw(): ListPage {
    const { bag } = this;
    const place = this.shop?.name ?? TITLES[this.mode];
    if (!bag) return { title: place, body: [this.text('Not connected to the game server.')] };
    const hasTabs = this.shownTabs.length > 1;
    const isOfFish = this.tab !== 'boats' && this.mode !== 'weather';
    const worn = slotWords(bag.worn.length, this.options.level());
    return {
      title: hasTabs ? TAB_LOOKS[this.tab].name : place,
      of: hasTabs ? place : undefined,
      beside: this.tab === 'fish' && bag.fish.length > 1 ? this.sortButton() : undefined,
      tabs: this.turns(
        this.shownTabs.map((id) => ({ id, ...TAB_LOOKS[id] })),
        this.tab,
        (id) => {
          this.tab = id;
        },
      ),
      line:
        this.tab === 'charms'
          ? worn
          : isOfFish
            ? `${bag.fish.length} of ${bag.capacity} fish`
            : undefined,
      purse: bag.coins,
      pinned: this.mode === 'merchant' ? this.reachStepper() : undefined,
      body: this.rows(bag),
      hint: this.hint(bag),
      ...this.sidesOf(),
      foot: [...(this.mode === 'merchant' ? [this.sellAllButton(bag)] : []), this.closing()],
    };
  }

  /** What the rows of a tab keep room for, whatever of it there is at the moment. */
  private sidesOf(): Pick<ListPage, 'sides' | 'packed'> {
    if (this.tab === 'fish') return { sides: this.mode === 'merchant' ? 2 : 3 };
    if (this.tab === 'parts') return { sides: 0 };
    if (this.tab === 'bait') return { sides: 1, packed: this.isShop };
    if (this.tab === 'traps') return { sides: 2 };
    return { sides: 1 };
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

  /** Steps the list through its orders, starting again from the top. */
  private sortButton(): HTMLElement {
    const button = this.button(`Sort: ${SORT_NAMES[this.sort]}`, () => {
      this.sort = nextSort(this.sort);
      this.options.sorted(this.sort);
      this.fromTop();
      this.render();
      this.panel.querySelector<HTMLButtonElement>('.sort')?.focus({ preventScroll: true });
    });
    button.classList.add('sort');
    return button;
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
    const name = fishName(fish);
    const favourite = this.pictureButton(
      fish.favourite ? 'star' : 'star-off',
      fish.favourite ? 'No star' : 'Star',
      () => this.options.request({ type: 'favourite', itemId: fish.id, on: !fish.favourite }),
    );
    favourite.setAttribute('aria-pressed', String(fish.favourite));
    favourite.setAttribute('aria-label', `Favourite ${name}`);
    const buttons = [favourite];
    if (this.mode === 'merchant') {
      const sell = this.button('Sell', () => {
        const go = (): void => this.options.request({ type: 'sell', itemId: fish.id });
        if (!asksFirst(fish)) return go();
        this.ask(`Sell ${name} for ${coins(fish.value)}?`, go);
      });
      sell.disabled = fish.favourite;
      sell.setAttribute('aria-label', `Sell ${name}`);
      buttons.push(sell);
    } else {
      const release = this.pictureButton('let-go', 'Let go', () => {
        this.ask(`Let ${name} go? You get nothing for it.`, () =>
          this.options.request({ type: 'release', itemId: fish.id }),
        );
      });
      release.disabled = fish.favourite;
      release.setAttribute('aria-label', `Let ${name} go`);
      const show = this.pictureButton('show', 'Show', () => this.options.show(fish.id));
      show.setAttribute('aria-label', `Hold up ${name}`);
      buttons.push(show, release);
    }
    return {
      key: fish.id,
      name,
      fishId: fish.fishId,
      count: coinCount(fish.value),
      details: [
        formatWeight(fish.grams),
        ...(fish.catcher === undefined ? [] : [`Caught by ${fish.catcher}`]),
      ],
      buttons,
    };
  }

  /** What the tab in hand lists. */
  private rows(bag: BagView): (Row | HTMLElement)[] {
    switch (this.tab) {
      case 'fish':
        return bag.fish.length === 0
          ? [this.text('No fish yet.')]
          : sorted(bag.fish, this.sort).map((fish) => this.fishRow(fish));
      case 'rods':
        return RODS.filter((rod) =>
          this.isShop ? rod.soldIn === this.shop?.wares : bag.rods.includes(rod.id),
        ).map((rod) => this.rodRow(rod, bag));
      case 'bait': {
        if (this.isShop) {
          return BAITS.filter((bait) => bait.soldIn !== null).map((bait) =>
            this.baitRow(bait, bag),
          );
        }
        const held = BAITS.filter((bait) => bag.baits.some((entry) => entry.id === bait.id));
        return held.length === 0
          ? [this.text('No bait. The tackle shop sells it.')]
          : [this.bareHookRow(bag), ...held.map((bait) => this.baitRow(bait, bag))];
      }
      case 'bobbers':
        return BOBBERS.filter((bobber) =>
          this.isShop
            ? bobber.soldIn === this.shop?.wares
            : // There are hundreds to blow at the kiln, and only the player's own are worth a row.
              bag.bobbers.includes(bobber.id) || (bobber.earn !== undefined && !bobber.blown),
        ).map((bobber) => this.bobberRow(bobber, bag));
      case 'charms':
        return CHARMS.map((charm) => this.charmRow(charm, bag));
      case 'parts':
        return this.partRows(bag);
      case 'traps':
        return this.trapRows(bag);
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
    const picture = this.modelPicture(this.options.rod(rod.id), ROD_PICTURE);
    // What it does before what is told of it: a row has room for little.
    const does = [
      rodLine(rod),
      ...rodCoatWords(rod),
      ...wornLines(bag.enchants[rod.id]),
      ...(record ? [landedWords(record)] : []),
      rod.description,
    ];
    if (bag.rods.includes(rod.id)) {
      const use = (): void => this.options.equip(rod.id);
      const inUse = this.options.rodInUse() === rod.id;
      const kept = inUse ? this.options.rodKept() : undefined;
      const buttons = [this.useButton(rod.name, inUse, use)];
      const eats = kept && rod.gives?.grows?.coat;
      const hungry = eats && rodGrowth(rod.gives ?? {}, kept.meals).next !== undefined;
      const meal = nextMeal(rod.gives, kept, bag.fish);
      if (hungry) {
        const feed = this.button('Feed', () => {
          if (meal) this.options.feedRod(meal.id);
        });
        feed.disabled = !meal;
        feed.setAttribute('aria-label', `Feed the ${rod.name}`);
        buttons.push(feed);
      }
      return {
        picture,
        name: rod.name,
        details: [
          ...(hungry ? [mealWords(meal, eats)] : []),
          ...(kept ? keptWords(rod, kept) : []),
          ...does,
        ],
        buttons,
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
        picture,
        name: rod.name,
        count: coinCount(rod.price),
        // Before what it can do: this is what there is to do about it.
        details: [...todo.map((words) => ({ words, as: 'todo' as const })), ...does],
        buttons,
        locked: true,
      };
    }
    return {
      picture,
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

  /** Fishing with nothing on the hook. */
  private bareHookRow(bag: BagView): Row {
    return {
      name: 'No bait',
      details: ['Keep it for later'],
      buttons: [
        this.useButton('no bait', bag.bait === null, () =>
          this.options.request({ type: 'bait', baitId: null }),
        ),
      ],
    };
  }

  private baitRow(bait: Bait, bag: BagView): Row {
    const held = bag.baits.find((entry) => entry.id === bait.id)?.count ?? 0;
    const does = [baitWords(bait), bait.description];
    const use = this.useButton(bait.name, bag.bait === bait.id, () =>
      this.options.request({ type: 'bait', baitId: bait.id }),
    );
    const { name } = bait;
    const picture = this.icon(bait.id);
    if (!this.isShop) return { picture, name, count: `x${held}`, details: does, buttons: [use] };
    if (this.options.level() < bait.level) {
      const why = this.text(`Opens at level ${bait.level}`, 'why');
      const count = coinCount(bait.price);
      return { picture, name, count, details: does, packs: [why], locked: true };
    }
    if (held === 0) use.disabled = true;
    const have = `You have ${held}`;
    return {
      picture,
      name,
      count: coinCount(bait.price),
      details: held > 0 ? [have, ...does] : does,
      packs: [
        ...BAIT_PACKS.map((count) => {
          const buy = this.buyButton(
            `Buy ${count}`,
            `${count} ${bait.name}`,
            bait.price * count,
            () => this.options.request({ type: 'buyBait', baitId: bait.id, count }),
          );
          if (held + count > MOST_BAIT) buy.disabled = true;
          return buy;
        }),
        use,
      ],
    };
  }

  private bobberRow(bobber: Bobber, bag: BagView): Row {
    const picture = this.modelPicture(this.options.bobber(bobber.id), BOBBER_PICTURE);
    const { name, description } = bobber;
    if (bag.bobbers.includes(bobber.id)) {
      const use = this.useButton(name, bag.bobber === bobber.id, () =>
        this.options.request({ type: 'bobber', bobberId: bobber.id }),
      );
      return { picture, name, details: [description], buttons: [use] };
    }
    if (bobber.earn) return this.toEarn(picture, name, [description], bobber.earn);
    return {
      picture,
      name,
      count: coinCount(bobber.price),
      details: [description],
      buttons: [
        this.buyButton('Buy', name, bobber.price, () =>
          this.options.request({ type: 'buyBobber', bobberId: bobber.id }),
        ),
      ],
    };
  }

  /** The player's own boats first, then at a boatyard those for sale and those to earn. */
  private boatRows(bag: BagView): (Row | HTMLElement)[] {
    const mine = BOATS.filter((boat) => bag.boats.includes(boat.id));
    if (this.mode !== 'boatyard') {
      return mine.length === 0
        ? [this.text('You have no boat yet. Hattie sells them by the boat dock.')]
        : mine.map((boat) => this.boatRow(boat, bag));
    }
    const others = BOATS.filter((boat) => !bag.boats.includes(boat.id));
    const sold = others
      .filter((boat) => boat.soldIn !== null)
      .sort((a, b) => a.level - b.level || a.price - b.price);
    return [...mine, ...sold, ...others.filter((boat) => boat.soldIn === null)].map((boat) =>
      this.boatRow(boat, bag),
    );
  }

  private boatRow(boat: Boat, bag: BagView): Row {
    const picture = this.modelPicture(this.options.boat(boat.id), BOAT_PICTURE);
    const { name } = boat;
    const does = [boatWords(boat), boat.description];
    if (bag.boats.includes(boat.id)) {
      const out = this.options.boatOut() === boat.id;
      const call = this.goButton(out ? 'Bring here' : 'Call', () => this.options.callBoat(boat.id));
      call.setAttribute('aria-label', `Call the ${name}`);
      return { picture, name, details: does, buttons: [call] };
    }
    if (boat.earn) return this.toEarn(picture, name, does, boat.earn);
    const count = coinCount(boat.price);
    if (this.options.level() < boat.level) {
      return { picture, name, count, details: [opensAt(boat.level), ...does], locked: true };
    }
    const buy = this.buyButton('Buy', name, boat.price, () => {
      this.ask(`Buy the ${name} for ${coins(boat.price)}?`, () =>
        this.options.request({ type: 'buyBoat', boatId: boat.id }),
      );
    });
    return { picture, name, count, details: does, buttons: [buy] };
  }

  /** The bag in use, the next to buy, and those after it. Outgrown ones are left out. */
  private bagRows(bag: BagView): Row[] {
    const mine = BAGS.findIndex((size) => size.id === bag.bagId);
    return BAGS.slice(Math.max(mine, 0)).map((size, ahead, sizes) =>
      ahead === 0
        ? { name: size.name, details: [`Holds ${size.holds} fish`, 'In use'] }
        : this.largerBagRow(size, ahead > 1 ? sizes[ahead - 1] : undefined),
    );
  }

  /** A bag not bought yet. `after`: another that has to be bought before it. */
  private largerBagRow(size: BagSize, after: BagSize | undefined): Row {
    const { name, price } = size;
    const holds = `Holds ${size.holds} fish`;
    const count = coinCount(price);
    if (this.options.level() < size.level) {
      return { name, count, details: [opensAt(size.level), holds], locked: true };
    }
    if (after) return { name, count, details: [holds, `After the ${after.name}`], locked: true };
    const buy = this.buyButton('Buy', name, price, () =>
      this.options.request({ type: 'buyBag', bagId: size.id }),
    );
    return { name, count, details: [holds], buttons: [buy] };
  }

  private charmRow(charm: Charm, bag: BagView): Row {
    const picture = this.icon(charm.id);
    const { name } = charm;
    const does = [charmWords(charm), charm.description];
    if (!bag.charms.includes(charm.id)) return this.toEarn(picture, name, does, charm.earn);
    const on = bag.worn.includes(charm.id);
    const wear = this.button(on ? 'Take off' : 'Wear', () =>
      this.options.request({ type: 'charm', charmId: charm.id, on: !on }),
    );
    wear.setAttribute('aria-label', `${on ? 'Take off' : 'Wear'} ${name}`);
    if (on) wear.classList.add('go');
    else wear.disabled = bag.worn.length >= charmSlots(this.options.level(), LEVELS);
    return { picture, name, details: does, buttons: [wear] };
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
        picture: this.modelPicture(bird.picture(own.look), BIRD_PICTURE),
        name: own.name || 'The plummet',
        details: [own.out ? restWords(own, BIRD.dives) : 'At home'],
        buttons: [this.button('See to it', () => bird.open())],
      },
    ];
  }

  /** The places, one by one, then what can be let down here, and the nets. */
  private trapRows(bag: BagView): (Row | HTMLElement)[] {
    const { traps, level } = this.options;
    const { open, next } = traps.places(level());
    const rows: (Row | HTMLElement)[] = this.birdRow();
    if (open > 0) rows.push(this.group(`In the water: ${traps.all.length} of ${open}`));
    rows.push(...traps.all.map((trap) => this.trapRow(trap)));
    if (next !== undefined) rows.push(this.text(`One more place at level ${next}`, 'label'));
    if (bag.traps.length > 0) {
      const free = this.options.winch?.();
      rows.push(this.group(free ? 'Hang one on this winch' : 'Set one here'));
      if (free) rows.push(...this.hookRows(free));
      rows.push(this.trapBaitStepper(bag));
      const best = [...TRAPS.kinds].reverse().filter(({ id }) => bag.traps.includes(id));
      rows.push(...best.map((kind) => this.trapKindRow(kind, bag)));
    }
    if (bag.nets.length > 0) {
      rows.push(this.group('Nets, for the stern of your boat'));
      const nets = [...NETS.kinds].reverse().filter(({ id }) => bag.nets.includes(id));
      rows.push(...nets.map((net) => this.netRow(net, bag)));
    }
    return rows;
  }

  /** Gear against cold, storm and depth: all there is of it, or what this stall sells. */
  private weatherRows(bag: BagView): Row[] {
    const { sells } = this.options.weather;
    const stall = this.mode === 'weather' ? sells() : undefined;
    return HAZARDS.gear
      .filter(({ id }) => stall?.includes(id) ?? true)
      .map((gear) => this.gearRow(gear, bag));
  }

  private gearRow(gear: SafeGear, bag: BagView): Row {
    const { weather } = this.options;
    const { id, name, price } = gear;
    const picture = this.modelPicture(weather.picture(id), GEAR_PICTURE);
    const opens = gearOpens(gear);
    if (bag.keys.includes(id)) {
      const isWorn = weather.worn() === id;
      const wear = this.button(isWorn ? 'Put away' : 'Wear', () =>
        weather.wear(isWorn ? null : id),
      );
      wear.setAttribute('aria-label', isWorn ? `Put away the ${name}` : `Always wear the ${name}`);
      return { picture, name, details: [...opens, gear.description], buttons: [wear] };
    }
    const count = coinCount(price);
    if (this.mode !== 'weather') {
      const details = [...gearWays(gear), ...opens, gear.description];
      return { picture, name, count, details, locked: true };
    }
    return {
      picture,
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
      picture: this.modelPicture(this.options.trap(`trap-${kindId}`), TRAP_PICTURE),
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

  private trapKindRow(kind: TrapKind, bag: BagView): Row {
    const { traps, askTrap, level } = this.options;
    const free = this.options.winch?.();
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
      picture: this.modelPicture(this.options.trap(`trap-${kind.id}`), TRAP_PICTURE),
      name: kind.name,
      details: [trapWords(kind)],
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
    const wear = this.button(on ? 'Stow' : 'Hang', () =>
      this.options.askNet({ type: 'wear', netId: on ? null : net.id }),
    );
    wear.setAttribute('aria-label', `${on ? 'Take off' : 'Hang'} the ${net.name}`);
    if (on) wear.classList.add('go');
    return {
      picture: this.modelPicture(this.options.trap(`net-${net.id}`), TRAP_PICTURE),
      name: net.name,
      details: [`Holds ${net.holds} fish. Tow it through a shoal`],
      buttons: [wear],
    };
  }

  /** The pouch, area by area, then the relics. What was never found is only a shape. */
  private partRows(bag: BagView): (Row | HTMLElement)[] {
    const caught = new Set([...this.options.book()].map(({ fishId }) => fishId));
    const thingRow = (thing: Part | Relic, unknown: string): Row => {
      const held = bag.pouch[thing.id];
      const from = comesFrom(thing, bag, this.options.level(), (id) => caught.has(id));
      if (held === undefined) {
        const picture = this.iconPicture(darkIcon(thing.id));
        return { key: thing.id, picture, name: unknown, count: '', details: from, locked: true };
      }
      return {
        key: thing.id,
        picture: this.icon(thing.id),
        name: thing.name,
        count: `x${held.toLocaleString('en-GB')}`,
        details: [...from, thing.description],
      };
    };
    const areas = AREAS.filter(({ id }) => PARTS.some((part) => part.area === id));
    return [
      ...areas.flatMap(({ id, name }) => [
        this.group(name),
        ...PARTS.filter((part) => part.area === id).map((part) =>
          thingRow(part, `Something from ${id === 'open-sea' ? 'the ' : ''}${name}`),
        ),
      ]),
      this.group('Relics'),
      ...RELICS.map((relic) => thingRow(relic, 'A small old figure')),
    ];
  }

  private soFar(earn: Earn): { have: number; need: number } {
    const { book, deeds } = this.options;
    return earnProgress(earn, { fish: FISH, book: BOOK }, book(), deeds());
  }

  /** Something not earned yet: what earns it, and how far the player has come. */
  private toEarn(
    picture: HTMLElement | undefined,
    name: string,
    details: readonly string[],
    earn: Earn,
  ): Row {
    const { have, need } = this.soFar(earn);
    const so =
      need > 1 ? `: ${have.toLocaleString('en-GB')} of ${need.toLocaleString('en-GB')}` : '';
    const words = `To earn: ${earnWords(earn)}${so}`;
    return { picture, name, details: [{ words, as: 'todo' }, ...details], locked: true };
  }

  private icon(id: string): HTMLCanvasElement | undefined {
    return this.iconPicture(gearIcon(id));
  }
}
