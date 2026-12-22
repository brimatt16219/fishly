import {
  BAGS,
  BAITS,
  type BagSize,
  type Bait,
  BOATS,
  BOBBERS,
  BOOK,
  type Boat,
  type Bobber,
  CHARMS,
  type Charm,
  type Earn,
  FISH,
  LEVELS,
  RARITIES,
  RODS,
  type Rod,
  type RodShop,
  SHOPS,
  VARIANTS,
} from '@fishly/content';
import {
  BAIT_PACKS,
  type BagFish,
  type BagProblem,
  type BagRequest,
  type BagView,
  type BookRecord,
  charmSlots,
  earnProgress,
  isNews,
  MOST_BAIT,
  fishName as nameOf,
  sellable,
} from '@fishly/shared';
import { BOAT_PICTURE, BOBBER_PICTURE, ROD_PICTURE } from '../character/ModelPortraits';
import { formatWeight } from '../fishing/format';
import { nextSort, reachWords, SORT_NAMES, type Sort, someOf, sorted, stepReach } from './bagList';
import { baitWords, boatWords, charmWords, earnWords, rodCoatWords } from './gear';
import { GEAR_COLORS, gearIcon } from './gearIcons';
import { paint } from './pixelArt';

/**
 * Where the panel was opened. `bag`: anywhere, to mark favourites, let a fish
 * go or choose what to fish with. `merchant`: at a merchant, to sell. `shop`:
 * at a tackle shop, to buy. `bait`: at a trader who sells only bait. `boatyard`: at the shipwright's, to buy a boat or
 * call one. `dock`: at any other dock, to call one.
 */
export type BagMode = 'bag' | 'merchant' | 'shop' | 'bait' | 'boatyard' | 'dock';
type Tab = 'fish' | 'rods' | 'bait' | 'bobbers' | 'charms' | 'bags' | 'boats';

const TITLES: Record<BagMode, string> = {
  bag: 'Bag',
  merchant: 'Merchant',
  shop: 'Tackle shop',
  bait: 'Bait for sale',
  boatyard: 'Boatyard',
  dock: 'Your boats',
};
/** The first of each is what opens. */
const TABS: Record<BagMode, readonly Tab[]> = {
  bag: ['fish', 'rods', 'bait', 'bobbers', 'charms'],
  merchant: ['fish'],
  shop: ['rods', 'bait', 'bobbers', 'bags'],
  bait: ['bait'],
  boatyard: ['boats'],
  dock: ['boats'],
};
const TAB_NAMES: Record<Tab, string> = {
  fish: 'Fish',
  rods: 'Rods',
  bait: 'Bait',
  bobbers: 'Bobbers',
  charms: 'Charms',
  bags: 'Bags',
  boats: 'Boats',
};
/** CSS pixels to each pixel of a bait's or charm's picture, and of a bobber's. */
const ICON_SCALE = 3;
const MODEL_SCALE = 2;

export interface BagPanelOptions {
  /** Sends a request to the room, which answers with a new bag. */
  request: (request: BagRequest) => void;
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
  /** A small picture of a boat. */
  boat: (id: string) => Promise<ImageData>;
  /** Brings a boat round to the dock the player stands at. */
  callBoat: (id: string) => void;
  /** The boat the player has out on the water, if any. */
  boatOut: () => string | undefined;
  /** The order the fish are shown in, as the player left it, and keeping a new one. */
  /** How many buried chests the player has dug up. */
  chests: () => number;
  sort: Sort;
  sorted: (sort: Sort) => void;
  closed?: () => void;
}

const PROBLEMS: Record<BagProblem, string> = {
  away: 'Stand closer to do that.',
  favourite: 'That fish is a favourite. Unmark it first.',
  coins: 'Not enough coins.',
  level: 'Your level is too low for that.',
  owned: 'You already have that.',
  unknown: 'That is not here any more.',
  empty: 'Nothing to sell there: favourites are kept.',
  full: `You can hold ${MOST_BAIT} of one bait.`,
  slots: 'No charm slot is free. Take one off first.',
  order: 'Buy the smaller bag first.',
  needs: 'You have not done what that asks yet.',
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

/** A space that no line is broken at. */
const KEPT_SPACE = '\u00a0';

function coins(amount: number): string {
  return `${amount.toLocaleString('en-GB')}${KEPT_SPACE}${amount === 1 ? 'coin' : 'coins'}`;
}

function rodLine(rod: Rod): string {
  const { lure, luck, control, calm, strength } = rod.stats;
  // Each number stays on the line of its name.
  return [
    `Lure ${lure}`,
    `Luck ${luck}`,
    `Control ${control}`,
    `Calm ${calm}`,
    `Strength ${strength.toLocaleString('en-GB')} kg`,
  ]
    .map((words) => words.replaceAll(' ', KEPT_SPACE))
    .join('  ');
}

const nameOfButton = (button: Element): string =>
  button.getAttribute('aria-label') ?? button.textContent ?? '';

/** How charms are worn at this level, and when the next slot opens. */
export function slotWords(worn: number, level: number): string {
  const open = charmSlots(level, LEVELS);
  const next = LEVELS.charmSlots[open];
  const more = next === undefined ? '' : `${open === 0 ? 'First' : 'Next'} slot at level ${next}`;
  return [...(open > 0 ? [`Worn ${worn} of ${open}`] : []), more].filter(Boolean).join('   ');
}

/** A question waiting for yes or no before a sale goes ahead. */
interface Asking {
  question: string;
  yes: () => void;
}

/**
 * The bag, the merchant and the tackle shop: one panel in three modes.
 * Nothing is decided here; each button asks the room, and the panel shows
 * the bag the room sends back.
 */
export class BagPanel {
  readonly element = document.createElement('div');
  private readonly panel = document.createElement('div');
  private readonly options: BagPanelOptions;
  private mode: BagMode = 'bag';
  /** The shop the player stands at, in `shop` mode. */
  private shop: RodShop | undefined;
  private tab: Tab = 'fish';
  /** The tab last drawn, so that drawing it again keeps its place in the list. */
  private drawn: Tab | undefined;
  private bag: BagView | undefined;
  private note = '';
  private asking: Asking | undefined;
  private sort: Sort;
  /** How far Sell all reaches: a rarity and those below it, or everything. */
  private upTo: string | undefined;

  constructor(options: BagPanelOptions) {
    this.options = options;
    this.sort = options.sort;
    this.element.id = 'bag';
    this.element.hidden = true;
    this.panel.className = 'panel';
    this.panel.setAttribute('role', 'dialog');
    this.element.append(this.panel);
    // Keys pressed here are for the panel, not for walking or fishing.
    for (const type of ['keydown', 'keyup'] as const) {
      this.element.addEventListener(type, (event) => {
        event.stopPropagation();
        if (type === 'keydown' && event.key === 'Escape') this.close();
      });
    }
  }

  get isOpen(): boolean {
    return !this.element.hidden;
  }

  get view(): BagView | undefined {
    return this.bag;
  }

  /** Opens in one of its modes. `shop` is the one stood at, whose wares are shown. */
  open(mode: BagMode, shop: RodShop | undefined = SHOPS.rodShops[0]): void {
    this.mode = mode;
    this.shop = mode === 'shop' ? shop : undefined;
    this.tab = TABS[mode][0] ?? 'fish';
    this.drawn = undefined;
    this.note = '';
    this.asking = undefined;
    this.upTo = undefined;
    this.element.hidden = false;
    this.element.dataset.mode = mode;
    this.render();
    this.panel.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus();
  }

  close(): void {
    if (this.element.hidden) return;
    this.element.hidden = true;
    this.options.closed?.();
  }

  /** The room's latest word on what the player carries. */
  update(bag: BagView): void {
    this.bag = bag;
    if (this.isOpen) this.render();
  }

  /** Shows a short line, such as what a sale brought or why it was refused. */
  say(words: string): void {
    this.note = words;
    if (this.isOpen) this.render();
  }

  refused(problem: BagProblem): void {
    this.say(PROBLEMS[problem]);
  }

  /** Re-draws, as after the rod in hand changes. */
  refresh(): void {
    if (this.isOpen) this.render();
  }

  private render(): void {
    // Drawing the panel again must not lose the place in a long list, nor the
    // button a keyboard was on.
    const scrolled =
      this.drawn === this.tab ? (this.panel.querySelector('.list')?.scrollTop ?? 0) : 0;
    const active = this.panel.contains(document.activeElement) ? document.activeElement : null;
    const focused = active && nameOfButton(active);
    this.draw();
    this.drawn = this.tab;
    const list = this.panel.querySelector('.list');
    if (list) list.scrollTop = scrolled;
    if (!focused || this.asking) return;
    const buttons = [...this.panel.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')];
    const same = buttons.find((button) => nameOfButton(button) === focused) ?? buttons.at(-1);
    same?.focus({ preventScroll: true });
  }

  private draw(): void {
    const bag = this.bag;
    this.panel.replaceChildren();
    const title = document.createElement('h1');
    title.textContent = this.shop?.name ?? TITLES[this.mode];
    const top = document.createElement('div');
    top.className = 'top';
    top.append(title);
    this.panel.append(top);
    if (!bag) {
      this.panel.append(this.text('Not connected to the game server.'));
      this.panel.append(this.actions(this.button('Close', () => this.close())));
      return;
    }
    if (this.tab === 'fish' && bag.fish.length > 1 && !this.asking) top.append(this.sortButton());
    const boats = this.tab === 'boats';
    this.panel.append(
      this.text(
        `${boats ? '' : `${bag.fish.length} of ${bag.capacity} fish   `}${coins(bag.coins)}`,
        'summary',
      ),
    );
    // Not every tackle shop sells bags.
    const shown = TABS[this.mode].filter((id) => id !== 'bags' || this.shop?.bags);
    if (shown.length > 1) {
      const tabs = document.createElement('div');
      tabs.className = 'tabs';
      tabs.setAttribute('role', 'tablist');
      for (const id of shown) {
        const tab = this.button(TAB_NAMES[id], () => {
          this.tab = id;
          this.asking = undefined;
          this.note = '';
          this.render();
        });
        tab.setAttribute('role', 'tab');
        tab.setAttribute('aria-selected', String(this.tab === id));
        tabs.append(tab);
      }
      this.panel.append(tabs);
    }

    if (this.asking) {
      const { question, yes } = this.asking;
      const no = this.button('No', () => {
        this.asking = undefined;
        this.render();
      });
      const sure = this.button('Yes', () => {
        this.asking = undefined;
        yes();
        this.render();
      });
      sure.className = 'go';
      this.panel.append(this.text(question, 'warning'), this.actions(no, sure));
      sure.focus();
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
    if (hint && !this.note) this.panel.append(this.text(hint, 'hint'));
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
          this.asking = {
            question: `Sell ${selling.length} fish, including ${someOf(rare.map(fishName))}, for ${coins(total)}?`,
            yes: go,
          };
          this.render();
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
      this.drawn = undefined;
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
    row.className = 'item';
    const name = fishName(fish);
    const words = document.createElement('div');
    words.className = 'words';
    words.append(
      this.text(fish.favourite ? `* ${name}` : name, 'name'),
      this.text(`${formatWeight(fish.grams)}   ${coins(fish.value)}`, 'detail'),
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
        this.asking = { question: `Sell ${name} for ${coins(fish.value)}?`, yes: go };
        this.render();
      });
      sell.disabled = fish.favourite;
      sell.setAttribute('aria-label', `Sell ${name}`);
      row.append(sell);
    } else {
      const release = this.button('Let go', () => {
        this.asking = {
          question: `Let ${name} go? You get nothing for it.`,
          yes: () => this.options.request({ type: 'release', itemId: fish.id }),
        };
        this.render();
      });
      release.disabled = fish.favourite;
      release.setAttribute('aria-label', `Let ${name} go`);
      row.append(release);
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
            : bag.bobbers.includes(bobber.id) || bobber.earn !== undefined,
        ).map((bobber) => this.bobberRow(bobber, bag));
      case 'charms':
        return CHARMS.map((charm) => this.charmRow(charm, bag));
      case 'bags':
        return this.bagRows(bag);
      case 'boats':
        return this.boatRows(bag);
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
      case 'bags':
        return 'Your fish move over by themselves.';
      case 'boats':
        return bag.boats.length > 0 ? 'A boat you call comes round to this dock.' : undefined;
      default:
        return undefined;
    }
  }

  /** A row with a picture, a name, lines under it and buttons. */
  private row(
    picture: HTMLElement | undefined,
    name: string,
    details: readonly string[],
    ...buttons: HTMLElement[]
  ): HTMLElement {
    const row = document.createElement('div');
    row.className = 'item';
    const words = document.createElement('div');
    words.className = 'words';
    words.append(this.text(name, 'name'), ...details.map((line) => this.text(line, 'detail')));
    row.append(...(picture ? [picture] : []), words, ...buttons);
    return row;
  }

  /** The button that takes something up, or says it is in use. */
  private useButton(name: string, inUse: boolean, use: () => void): HTMLButtonElement {
    const button = this.button(inUse ? 'In use' : 'Use', use);
    button.disabled = inUse;
    button.setAttribute('aria-label', inUse ? `${name} in use` : `Use ${name}`);
    return button;
  }

  private buyButton(label: string, name: string, price: number, buy: () => void) {
    const button = this.button(label, buy);
    const short = price - (this.bag?.coins ?? 0);
    button.disabled = short > 0;
    if (short > 0) button.title = `${coins(short)} more needed`;
    button.setAttribute('aria-label', `Buy ${name} for ${coins(price)}`);
    return button;
  }

  private rodRow(rod: Rod, bag: BagView): HTMLElement {
    const picture = this.modelPicture(this.options.rod(rod.id), ROD_PICTURE);
    const does = [rod.description, rodLine(rod), ...rodCoatWords(rod)];
    if (bag.rods.includes(rod.id)) {
      const use = (): void => this.options.equip(rod.id);
      const inUse = this.options.rodInUse() === rod.id;
      return this.row(picture, rod.name, does, this.useButton(rod.name, inUse, use));
    }
    const name = `${rod.name}   ${coins(rod.price)}`;
    if (rod.needs) {
      const { have, need } = this.soFar(rod.needs);
      if (have < need) return this.toEarn(picture, name, does, rod.needs, 'First');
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
      const row = this.row(picture, name, [...does, `Opens at level ${bait.level}`]);
      row.classList.add('locked');
      return row;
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
        [],
        this.useButton(bobber.name, bag.bobber === bobber.id, () =>
          this.options.request({ type: 'bobber', bobberId: bobber.id }),
        ),
      );
    }
    if (bobber.earn) return this.toEarn(picture, bobber.name, [], bobber.earn);
    return this.row(
      picture,
      `${bobber.name}   ${coins(bobber.price)}`,
      [],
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
      const row = this.row(picture, name, [...does, `Opens at level ${boat.level}`]);
      row.classList.add('locked');
      return row;
    }
    const buy = this.buyButton('Buy', boat.name, boat.price, () => {
      this.asking = {
        question: `Buy the ${boat.name} for ${coins(boat.price)}?`,
        yes: () => this.options.request({ type: 'buyBoat', boatId: boat.id }),
      };
      this.render();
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
      const row = this.row(undefined, name, [holds, waits]);
      row.classList.add('locked');
      return row;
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

  private soFar(earn: Earn): { have: number; need: number } {
    return earnProgress(
      earn,
      { fish: FISH, book: BOOK },
      this.options.book(),
      this.options.chests(),
    );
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
    const row = this.row(picture, name, [...details, `${label}: ${earnWords(earn)}${so}`]);
    row.classList.add('locked');
    return row;
  }

  private icon(id: string): HTMLCanvasElement | undefined {
    const sprite = gearIcon(id);
    if (!sprite) return undefined;
    const canvas = document.createElement('canvas');
    canvas.className = 'picture';
    canvas.setAttribute('aria-hidden', 'true');
    const ratio = window.devicePixelRatio;
    paint(canvas, sprite, GEAR_COLORS, Math.max(1, Math.round(ICON_SCALE * ratio)), ratio);
    return canvas;
  }

  private modelPicture(
    picture: Promise<ImageData>,
    { width, height }: { width: number; height: number },
  ): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.className = 'picture';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.width = width;
    canvas.height = height;
    canvas.style.width = `${width * MODEL_SCALE}px`;
    canvas.style.height = `${height * MODEL_SCALE}px`;
    // A picture that could not be drawn leaves its place empty.
    picture.then(
      (image) => canvas.getContext('2d')?.putImageData(image, 0, 0),
      () => undefined,
    );
    return canvas;
  }

  private actions(...buttons: HTMLButtonElement[]): HTMLElement {
    const box = document.createElement('div');
    box.className = 'actions';
    box.append(...buttons);
    return box;
  }

  private button(text: string, onPress: () => void): HTMLButtonElement {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = text;
    button.addEventListener('click', onPress);
    return button;
  }

  private text(words: string, className?: string): HTMLParagraphElement {
    const line = document.createElement('p');
    line.textContent = words;
    if (className) line.className = className;
    return line;
  }
}
