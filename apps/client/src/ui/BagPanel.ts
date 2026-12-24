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
import { coins, ListPanel } from './ListPanel';
import { comesFrom } from './pouchWords';
import { rateFish } from './rarity';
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
const TAB_NAMES: Record<Tab, string> = {
  fish: 'Fish',
  rods: 'Rods',
  bait: 'Bait',
  bobbers: 'Bobbers',
  charms: 'Charms',
  parts: 'Parts',
  traps: 'Traps',
  bags: 'Bags',
  boats: 'Boats',
  weather: 'Weather',
};

export interface BagPanelOptions {
  /** Sends a request to the room, which answers with a new bag. */
  request: (request: BagRequest) => void;
  /** Holds up a fish for others to see. */
  show: (itemId: string) => void;
  /** Takes up an owned rod. */
  equip: (rodId: string) => void;
  /** The rod in hand. */
  rodInUse: () => string | undefined;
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
  favourite: 'That fish is a favourite. Unmark it first.',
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

  protected override draw(): void {
    const bag = this.bag;
    const top = this.heading(this.shop?.name ?? TITLES[this.mode]);
    this.panel.append(top);
    if (!bag) {
      this.panel.append(this.text('Not connected to the game server.'));
      this.panel.append(this.actions(this.button('Close', () => this.close())));
      return;
    }
    if (this.tab === 'fish' && bag.fish.length > 1 && !this.asking) top.append(this.sortButton());
    const boats = this.tab === 'boats' || this.mode === 'weather';
    this.panel.append(
      this.text(
        `${boats ? '' : `${bag.fish.length} of ${bag.capacity} fish   `}${coins(bag.coins)}`,
        'summary',
      ),
    );
    // Not every tackle shop sells bags.
    const shown = TABS[this.mode].filter((id) => id !== 'bags' || this.shop?.bags);
    if (shown.length > 1) {
      this.panel.append(
        this.tabs(shown, TAB_NAMES, this.tab, (id) => {
          this.tab = id;
        }),
      );
    }

    if (this.asking) {
      this.drawAsking(this.asking);
      return;
    }

    const list = document.createElement('div');
    list.className = 'list';
    list.append(...this.rows(bag));
    if (this.tab === 'charms') {
      this.panel.append(this.text(slotWords(bag.worn.length, this.options.level()), 'hint'));
    }
    this.panel.append(list);
    const hint = this.hint(bag);
    // Rods take many lines each: what is said of them goes under the last one, to leave them the room.
    if (hint && !this.note)
      (this.tab === 'rods' ? list : this.panel).append(this.text(hint, 'hint'));
    if (this.note) this.panel.append(this.text(this.note, 'warning'));

    const buttons: HTMLButtonElement[] = [];
    if (this.mode === 'merchant') {
      if (bag.fish.length > 0) this.panel.append(this.reachStepper());
      const { upTo } = this;
      const selling = sellable(bag.fish, upTo, { fish: FISH, rarities: RARITIES });
      const total = selling.reduce((sum, fish) => sum + fish.value, 0);
      const all = this.button(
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
      all.className = 'go';
      all.disabled = selling.length === 0;
      buttons.push(all);
    }
    buttons.push(this.button('Close', () => this.close()));
    this.panel.append(this.actions(...buttons));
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
    const step = (by: 1 | -1, words: string): HTMLButtonElement => {
      const button = this.button(by < 0 ? '<' : '>', () => {
        this.upTo = stepReach(this.upTo, by);
        this.note = '';
        this.render();
      });
      button.setAttribute('aria-label', words);
      return button;
    };
    const box = document.createElement('div');
    box.className = 'stepper';
    const words = this.text(reachWords(this.upTo));
    words.setAttribute('aria-live', 'polite');
    box.append(step(-1, 'Sell the choice before'), words, step(1, 'Sell the next choice'));
    return box;
  }

  private fishRow(fish: BagFish): HTMLElement {
    const row = document.createElement('div');
    row.className = 'item fish';
    const name = fishName(fish);
    const words = document.createElement('div');
    words.className = 'words';
    words.append(
      rateFish(this.text(fish.favourite ? `* ${name}` : name, 'name'), fish.fishId),
      this.text(`${formatWeight(fish.grams)}   ${coins(fish.value)}`, 'detail'),
      ...(fish.catcher === undefined ? [] : [this.text(`Caught by ${fish.catcher}`, 'detail')]),
    );
    const favourite = this.button(fish.favourite ? 'Unmark' : 'Favourite', () =>
      this.options.request({ type: 'favourite', itemId: fish.id, on: !fish.favourite }),
    );
    favourite.setAttribute('aria-pressed', String(fish.favourite));
    favourite.setAttribute('aria-label', `Favourite ${name}`);
    row.append(words, favourite);
    if (this.mode === 'merchant') {
      const sell = this.button('Sell', () => {
        const go = (): void => this.options.request({ type: 'sell', itemId: fish.id });
        if (!asksFirst(fish)) return go();
        this.ask(`Sell ${name} for ${coins(fish.value)}?`, go);
      });
      sell.disabled = fish.favourite;
      sell.setAttribute('aria-label', `Sell ${name}`);
      row.append(sell);
    } else {
      const release = this.button('Let go', () => {
        this.ask(`Let ${name} go? You get nothing for it.`, () =>
          this.options.request({ type: 'release', itemId: fish.id }),
        );
      });
      release.disabled = fish.favourite;
      release.setAttribute('aria-label', `Let ${name} go`);
      const show = this.button('Show', () => this.options.show(fish.id));
      show.setAttribute('aria-label', `Hold up ${name}`);
      row.append(show, release);
    }
    return row;
  }

  /** What the tab in hand lists. */
  private rows(bag: BagView): HTMLElement[] {
    const inShop = this.mode === 'shop' || this.mode === 'bait';
    switch (this.tab) {
      case 'fish':
        return bag.fish.length === 0
          ? [this.text('No fish yet.')]
          : sorted(bag.fish, this.sort).map((fish) => this.fishRow(fish));
      case 'rods':
        return RODS.filter((rod) =>
          inShop ? rod.soldIn === this.shop?.wares : bag.rods.includes(rod.id),
        ).map((rod) => this.rodRow(rod, bag));
      case 'bait': {
        if (inShop) {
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
          inShop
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
          : 'Mark a fish as a favourite to keep it from being sold.';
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

  private rodRow(rod: Rod, bag: BagView): HTMLElement {
    const picture = this.modelPicture(this.options.rod(rod.id), ROD_PICTURE);
    const does = [
      rod.description,
      rodLine(rod),
      ...rodCoatWords(rod),
      ...wornLines(bag.enchants[rod.id]),
    ];
    const record = bag.landedWith[rod.id];
    if (bag.rods.includes(rod.id)) {
      if (record) does.push(landedWords(record));
      const use = (): void => this.options.equip(rod.id);
      const inUse = this.options.rodInUse() === rod.id;
      return this.row(picture, rod.name, does, this.useButton(rod.name, inUse, use));
    }
    const name = `${rod.name}   ${coins(rod.price)}`;
    const deed = deedFor(rod.id, QUESTS);
    const todo = this.stillToDo(rod, deed);
    if (todo.length > 0) {
      const row = this.lockedRow(picture, name, does);
      // Before what it can do: this is what there is to do about it.
      row.querySelector('.name')?.after(...todo.map((line) => this.text(line, 'todo')));
      if (deed && this.options.quests.canLead(deed.id)) {
        const show = this.button('Show me', () => {
          this.close();
          this.options.quests.lead(deed.id);
        });
        show.setAttribute('aria-label', `Show me the way to ${deed.name}`);
        // On a line of its own, as there is a good deal to read beside it.
        const line = document.createElement('div');
        line.className = 'packs';
        line.append(show);
        row.append(line);
      }
      return row;
    }
    return this.row(
      picture,
      name,
      does,
      this.buyButton('Buy', rod.name, rod.price, () =>
        this.options.request({ type: 'buy', rodId: rod.id }),
      ),
    );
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
  private bareHookRow(bag: BagView): HTMLElement {
    return this.row(
      undefined,
      'No bait',
      ['Keep it for later'],
      this.useButton('no bait', bag.bait === null, () =>
        this.options.request({ type: 'bait', baitId: null }),
      ),
    );
  }

  private baitRow(bait: Bait, bag: BagView): HTMLElement {
    const held = bag.baits.find((entry) => entry.id === bait.id)?.count ?? 0;
    const have = held > 0 ? `   x${held}` : '';
    const does = [bait.description, baitWords(bait)];
    const use = this.useButton(bait.name, bag.bait === bait.id, () =>
      this.options.request({ type: 'bait', baitId: bait.id }),
    );
    const picture = this.icon(bait.id);
    if (this.mode !== 'shop' && this.mode !== 'bait') {
      return this.row(picture, `${bait.name}${have}`, does, use);
    }
    const name = `${bait.name}   ${coins(bait.price)}${have}`;
    if (this.options.level() < bait.level) {
      return this.lockedRow(picture, name, [...does, `Opens at level ${bait.level}`]);
    }
    const packs = document.createElement('div');
    packs.className = 'packs';
    for (const count of BAIT_PACKS) {
      const buy = this.buyButton(`Buy ${count}`, `${count} ${bait.name}`, bait.price * count, () =>
        this.options.request({ type: 'buyBait', baitId: bait.id, count }),
      );
      if (held + count > MOST_BAIT) buy.disabled = true;
      packs.append(buy);
    }
    if (held > 0) packs.append(use);
    return this.row(picture, name, does, packs);
  }

  private bobberRow(bobber: Bobber, bag: BagView): HTMLElement {
    const picture = this.modelPicture(this.options.bobber(bobber.id), BOBBER_PICTURE);
    if (bag.bobbers.includes(bobber.id)) {
      return this.row(
        picture,
        bobber.name,
        [bobber.description],
        this.useButton(bobber.name, bag.bobber === bobber.id, () =>
          this.options.request({ type: 'bobber', bobberId: bobber.id }),
        ),
      );
    }
    if (bobber.earn) return this.toEarn(picture, bobber.name, [bobber.description], bobber.earn);
    return this.row(
      picture,
      `${bobber.name}   ${coins(bobber.price)}`,
      [bobber.description],
      this.buyButton('Buy', bobber.name, bobber.price, () =>
        this.options.request({ type: 'buyBobber', bobberId: bobber.id }),
      ),
    );
  }

  /** The player's own boats first, then at a boatyard those for sale and those to earn. */
  private boatRows(bag: BagView): HTMLElement[] {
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

  private boatRow(boat: Boat, bag: BagView): HTMLElement {
    const picture = this.modelPicture(this.options.boat(boat.id), BOAT_PICTURE);
    const does = [boat.description, boatWords(boat)];
    if (bag.boats.includes(boat.id)) {
      const out = this.options.boatOut() === boat.id;
      const call = this.button(out ? 'Bring here' : 'Call', () => this.options.callBoat(boat.id));
      call.setAttribute('aria-label', `Call the ${boat.name}`);
      call.classList.add('go');
      return this.row(picture, boat.name, does, call);
    }
    if (boat.earn) return this.toEarn(picture, boat.name, does, boat.earn);
    const name = `${boat.name}   ${coins(boat.price)}`;
    if (this.options.level() < boat.level) {
      return this.lockedRow(picture, name, [...does, `Opens at level ${boat.level}`]);
    }
    const buy = this.buyButton('Buy', boat.name, boat.price, () => {
      this.ask(`Buy the ${boat.name} for ${coins(boat.price)}?`, () =>
        this.options.request({ type: 'buyBoat', boatId: boat.id }),
      );
    });
    return this.row(picture, name, does, buy);
  }

  /** The bag in use, the next to buy, and those after it. Outgrown ones are left out. */
  private bagRows(bag: BagView): HTMLElement[] {
    const mine = BAGS.findIndex((size) => size.id === bag.bagId);
    return BAGS.slice(Math.max(mine, 0)).map((size, ahead, sizes) =>
      ahead === 0
        ? this.row(undefined, size.name, [`Holds ${size.holds} fish   In use`])
        : this.largerBagRow(size, ahead > 1 ? sizes[ahead - 1] : undefined),
    );
  }

  /** A bag not bought yet. `after`: another that has to be bought before it. */
  private largerBagRow(size: BagSize, after: BagSize | undefined): HTMLElement {
    const holds = `Holds ${size.holds} fish`;
    const name = `${size.name}   ${coins(size.price)}`;
    const waits =
      this.options.level() < size.level
        ? `Opens at level ${size.level}`
        : after && `After the ${after.name}`;
    if (waits) {
      return this.lockedRow(undefined, name, [holds, waits]);
    }
    return this.row(
      undefined,
      name,
      [holds],
      this.buyButton('Buy', size.name, size.price, () =>
        this.options.request({ type: 'buyBag', bagId: size.id }),
      ),
    );
  }

  private charmRow(charm: Charm, bag: BagView): HTMLElement {
    const picture = this.icon(charm.id);
    const does = [charm.description, charmWords(charm)];
    if (!bag.charms.includes(charm.id)) return this.toEarn(picture, charm.name, does, charm.earn);
    const on = bag.worn.includes(charm.id);
    const wear = this.button(on ? 'Take off' : 'Wear', () =>
      this.options.request({ type: 'charm', charmId: charm.id, on: !on }),
    );
    wear.setAttribute('aria-label', `${on ? 'Take off' : 'Wear'} ${charm.name}`);
    if (on) wear.classList.add('go');
    else wear.disabled = bag.worn.length >= charmSlots(this.options.level(), LEVELS);
    return this.row(picture, charm.name, does, wear);
  }

  /** The bait that goes into the next trap, if there is still any of it. */
  private trapBait(bag: BagView): string | null {
    const { baitId = null } = this.options.traps.last ?? {};
    return bag.baits.some(({ id }) => id === baitId) ? baitId : null;
  }

  /** The diving bird, for whoever has one: it is seen to in a panel of its own. */
  private birdRow(): HTMLElement[] {
    const { bird } = this.options;
    const own = bird?.view();
    if (!bird || own?.has !== 'own') return [];
    const see = this.button('See to it', () => bird.open());
    const picture = this.modelPicture(bird.picture(own.look), BIRD_PICTURE);
    const words = own.out ? restWords(own, BIRD.dives) : 'At home';
    return [this.row(picture, own.name || 'The plummet', [words], see)];
  }

  /** The places, one by one, then what can be let down here, and the nets. */
  private trapRows(bag: BagView): HTMLElement[] {
    const { traps, level } = this.options;
    const { open, next } = traps.places(level());
    const rows: HTMLElement[] = this.birdRow();
    if (open > 0) rows.push(this.text(`In the water: ${traps.all.length} of ${open}`, 'group'));
    rows.push(...traps.all.map((trap) => this.trapRow(trap)));
    if (next !== undefined) rows.push(this.text(`One more place at level ${next}`, 'detail'));
    if (bag.traps.length > 0) {
      const free = this.options.winch?.();
      rows.push(this.text(free ? 'Hang one on this winch' : 'Set one here', 'group'));
      if (free) rows.push(...this.hookRows(free));
      rows.push(this.trapBaitStepper(bag));
      const best = [...TRAPS.kinds].reverse().filter(({ id }) => bag.traps.includes(id));
      rows.push(...best.map((kind) => this.trapKindRow(kind, bag)));
    }
    if (bag.nets.length > 0) {
      rows.push(this.text('Nets, for the stern of your boat', 'group'));
      const nets = [...NETS.kinds].reverse().filter(({ id }) => bag.nets.includes(id));
      rows.push(...nets.map((net) => this.netRow(net, bag)));
    }
    return rows;
  }

  /** Gear against cold, storm and depth: all there is of it, or what this stall sells. */
  private weatherRows(bag: BagView): HTMLElement[] {
    const { sells } = this.options.weather;
    const stall = this.mode === 'weather' ? sells() : undefined;
    return HAZARDS.gear
      .filter(({ id }) => stall?.includes(id) ?? true)
      .map((gear) => this.gearRow(gear, bag));
  }

  private gearRow(gear: SafeGear, bag: BagView): HTMLElement {
    const { weather } = this.options;
    const picture = this.modelPicture(weather.picture(gear.id), GEAR_PICTURE);
    const does = [gear.description, ...gearOpens(gear)];
    const { id, name, price } = gear;
    if (bag.keys.includes(id)) {
      const isWorn = weather.worn() === id;
      const wear = this.button(isWorn ? 'Put away' : 'Wear', () =>
        weather.wear(isWorn ? null : id),
      );
      wear.setAttribute('aria-label', isWorn ? `Put away the ${name}` : `Always wear the ${name}`);
      return this.row(picture, name, does, wear);
    }
    const title = `${name}   ${coins(price)}`;
    if (this.mode !== 'weather') {
      return this.lockedRow(picture, title, [...does, ...gearWays(gear)]);
    }
    return this.row(
      picture,
      title,
      // Where it is sold is plain at the stall. The other way is still worth knowing.
      [...does, ...gearWays(gear, true)],
      this.buyButton('Buy', name, price, () => weather.buy(id)),
    );
  }

  private trapRow(trap: TrapView): HTMLElement {
    const { traps, trapsNear, askTrap } = this.options;
    const { place, kindId, fish } = trap;
    const holds = TRAPS.kinds.find(({ id }) => id === kindId)?.holds ?? fish;
    const name = `${trapName(kindId)}   ${fish}/${holds}`;
    const buttons: HTMLButtonElement[] = [];
    const ask = (label: string, request: TrapRequest): void => {
      const button = this.button(label, () => askTrap(request));
      button.setAttribute('aria-label', `${label}: ${trapName(kindId)} ${place}`);
      buttons.push(button);
    };
    if (trap.lost) ask('Bring it back', { type: 'lift', place });
    else if (trapsNear().some((one) => one.place === place)) {
      if (fish > 0) ask('Empty', { type: 'empty' });
      else {
        const bait = this.bag && this.trapBait(this.bag);
        if (bait) ask('Bait it', { type: 'bait', place, baitId: bait });
        ask('Take it up', { type: 'lift', place });
      }
    }
    const packs = document.createElement('div');
    packs.className = 'packs';
    packs.append(...buttons);
    return this.row(
      this.modelPicture(this.options.trap(`trap-${kindId}`), TRAP_PICTURE, 1),
      name,
      trapLines(trap, traps.minutesLeft(trap)),
      ...(buttons.length > 0 ? [packs] : []),
    );
  }

  /** Chooses the hook of a winch, from those that are free, and says how deep it hangs. */
  private hookRows(free: readonly HookIndex[]): HTMLElement[] {
    const [first] = free;
    if (first === undefined) return [this.text('All three hooks have a trap on them', 'detail')];
    if (!free.includes(this.hook)) this.hook = first;
    const step = (by: 1 | -1, words: string): HTMLButtonElement => {
      const button = this.button(by < 0 ? '<' : '>', () => {
        const at = (free.indexOf(this.hook) + by + free.length) % free.length;
        this.hook = free[at] ?? first;
        this.render();
      });
      button.setAttribute('aria-label', words);
      button.disabled = free.length < 2;
      return button;
    };
    const hook = WINCHES.hooks[this.hook];
    const words = this.text(hook?.name ?? '');
    words.setAttribute('aria-live', 'polite');
    const box = document.createElement('div');
    box.className = 'stepper';
    box.append(step(-1, 'The hook before'), words, step(1, 'The next hook'));
    return [box, this.text(hook?.words ?? '', 'detail')];
  }

  private trapKindRow(kind: TrapKind, bag: BagView): HTMLElement {
    const { traps, askTrap, level } = this.options;
    const free = this.options.winch?.();
    const set = this.button(free ? 'Hang it' : 'Set here', () => {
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
    set.classList.add('go');
    set.disabled = !traps.hasFreePlace(level()) || free?.length === 0;
    set.setAttribute('aria-label', `Set the ${kind.name} here`);
    const picture = this.modelPicture(this.options.trap(`trap-${kind.id}`), TRAP_PICTURE);
    return this.row(picture, kind.name, [trapWords(kind)], set);
  }

  /** Chooses the bait for the next trap: none, or any the player has. */
  private trapBaitStepper(bag: BagView): HTMLElement {
    const { traps } = this.options;
    const choices: (string | null)[] = [null, ...bag.baits.map(({ id }) => id)];
    const chosen = this.trapBait(bag);
    const step = (by: 1 | -1, words: string): HTMLButtonElement => {
      const button = this.button(by < 0 ? '<' : '>', () => {
        const at = (choices.indexOf(chosen) + by + choices.length) % choices.length;
        const kindId = traps.last?.kindId ?? bag.traps.at(-1) ?? '';
        traps.remember({ kindId, baitId: choices[at] ?? null });
        this.render();
      });
      button.setAttribute('aria-label', words);
      button.disabled = choices.length < 2;
      return button;
    };
    const held = bag.baits.find(({ id }) => id === chosen)?.count ?? 0;
    const name = BAITS.find(({ id }) => id === chosen)?.name;
    const words = this.text(name ? `Bait: ${name} x${held}` : 'Bait: none');
    words.setAttribute('aria-live', 'polite');
    const box = document.createElement('div');
    box.className = 'stepper';
    box.append(step(-1, 'The bait before'), words, step(1, 'The next bait'));
    return box;
  }

  private netRow(net: NetKind, bag: BagView): HTMLElement {
    const on = bag.net === net.id;
    const wear = this.button(on ? 'Take off' : 'Hang', () =>
      this.options.askNet({ type: 'wear', netId: on ? null : net.id }),
    );
    wear.setAttribute('aria-label', `${on ? 'Take off' : 'Hang'} the ${net.name}`);
    if (on) wear.classList.add('go');
    const picture = this.modelPicture(this.options.trap(`net-${net.id}`), TRAP_PICTURE);
    const does = [`Holds ${net.holds} fish. Tow it through a shoal`];
    return this.row(picture, net.name, does, wear);
  }

  /** The pouch, area by area, then the relics. What was never found is only a shape. */
  private partRows(bag: BagView): HTMLElement[] {
    const caught = new Set([...this.options.book()].map(({ fishId }) => fishId));
    const thingRow = (thing: Part | Relic, unknown: string): HTMLElement => {
      const held = bag.pouch[thing.id];
      const from = comesFrom(thing, bag, this.options.level(), (id) => caught.has(id));
      if (held === undefined)
        return this.lockedRow(this.iconPicture(darkIcon(thing.id)), unknown, from);
      const name = `${thing.name}   x${held.toLocaleString('en-GB')}`;
      return this.row(this.icon(thing.id), name, [thing.description, ...from]);
    };
    const areas = AREAS.filter(({ id }) => PARTS.some((part) => part.area === id));
    return [
      ...areas.flatMap(({ id, name }) => [
        this.text(name, 'group'),
        ...PARTS.filter((part) => part.area === id).map((part) =>
          thingRow(part, `Something from ${id === 'open-sea' ? 'the ' : ''}${name}`),
        ),
      ]),
      this.text('Relics', 'group'),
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
    label = 'To earn',
  ): HTMLElement {
    const { have, need } = this.soFar(earn);
    const so =
      need > 1 ? `: ${have.toLocaleString('en-GB')} of ${need.toLocaleString('en-GB')}` : '';
    return this.lockedRow(picture, name, [...details, `${label}: ${earnWords(earn)}${so}`]);
  }

  private icon(id: string): HTMLCanvasElement | undefined {
    return this.iconPicture(gearIcon(id));
  }
}
