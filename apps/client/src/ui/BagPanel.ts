import { FISH, RARITIES, RODS, type Rod, SHOPS, VARIANTS } from '@fishly/content';
import {
  type BagFish,
  type BagProblem,
  type BagRequest,
  type BagView,
  isNews,
  fishName as nameOf,
} from '@fishly/shared';
import { formatWeight } from '../fishing/format';

/**
 * Where the panel was opened. `bag`: anywhere, to mark favourites, let a fish
 * go or take up a rod. `merchant`: at a merchant, to sell. `shop`: at a rod
 * shop, to buy.
 */
export type BagMode = 'bag' | 'merchant' | 'shop';

export interface BagPanelOptions {
  /** Sends a request to the room, which answers with a new bag. */
  request: (request: BagRequest) => void;
  /** Takes up an owned rod. */
  equip: (rodId: string) => void;
  /** The rod in hand. */
  rodInUse: () => string | undefined;
  closed?: () => void;
}

const PROBLEMS: Record<BagProblem, string> = {
  away: 'Stand closer to do that.',
  favourite: 'That fish is a favourite. Unmark it first.',
  coins: 'Not enough coins.',
  level: 'Your level is too low for that rod.',
  owned: 'You already have that rod.',
  unknown: 'That is not here any more.',
  empty: 'Nothing to sell: every fish is a favourite.',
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

function coins(amount: number): string {
  return `${amount.toLocaleString('en-GB')} ${amount === 1 ? 'coin' : 'coins'}`;
}

function rodLine(rod: Rod): string {
  const { lure, luck, control, calm, strength } = rod.stats;
  return `Lure ${lure}  Luck ${luck}  Control ${control}  Calm ${calm}  Strength ${strength} kg`;
}

/** A question waiting for yes or no before a sale goes ahead. */
interface Asking {
  question: string;
  yes: () => void;
}

/**
 * The fish bag, the merchant and the rod shop: one panel in three modes.
 * Nothing is decided here; each button asks the room, and the panel shows
 * the bag the room sends back.
 */
export class BagPanel {
  readonly element = document.createElement('div');
  private readonly panel = document.createElement('div');
  private readonly options: BagPanelOptions;
  private mode: BagMode = 'bag';
  private tab: 'fish' | 'rods' = 'fish';
  private bag: BagView | undefined;
  private note = '';
  private asking: Asking | undefined;

  constructor(options: BagPanelOptions) {
    this.options = options;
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

  open(mode: BagMode): void {
    this.mode = mode;
    this.tab = mode === 'shop' ? 'rods' : 'fish';
    this.note = '';
    this.asking = undefined;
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
    const bag = this.bag;
    this.panel.replaceChildren();
    const title = document.createElement('h1');
    title.textContent = { bag: 'Bag', merchant: 'Merchant', shop: 'Rod shop' }[this.mode];
    this.panel.append(title);
    if (!bag) {
      this.panel.append(this.text('Not connected to the game server.'));
      this.panel.append(this.actions(this.button('Close', () => this.close())));
      return;
    }
    this.panel.append(
      this.text(`${bag.fish.length} of ${bag.capacity} fish   ${coins(bag.coins)}`, 'summary'),
    );
    if (this.mode === 'bag') {
      const tabs = document.createElement('div');
      tabs.className = 'tabs';
      tabs.setAttribute('role', 'tablist');
      for (const [id, label] of [
        ['fish', 'Fish'],
        ['rods', 'Rods'],
      ] as const) {
        const tab = this.button(label, () => {
          this.tab = id;
          this.asking = undefined;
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
    if (this.mode === 'shop') {
      for (const rod of RODS.filter((entry) => entry.soldIn !== null))
        list.append(this.shopRow(rod, bag));
    } else if (this.tab === 'rods') {
      for (const rodId of bag.rods) {
        const rod = RODS.find((entry) => entry.id === rodId);
        if (rod) list.append(this.ownedRow(rod));
      }
    } else if (bag.fish.length === 0) {
      list.append(this.text('No fish yet.'));
    } else {
      // Newest first: the fish just caught is at the top.
      for (const fish of [...bag.fish].reverse()) list.append(this.fishRow(fish));
    }
    this.panel.append(list);
    if (this.mode !== 'shop' && this.tab === 'fish' && bag.fish.length > 0) {
      this.panel.append(
        this.text(
          this.mode === 'merchant'
            ? 'Favourites are never sold by Sell all.'
            : 'Mark a fish as a favourite to keep it from being sold.',
          'hint',
        ),
      );
    }
    if (this.note) this.panel.append(this.text(this.note, 'warning'));

    const buttons: HTMLButtonElement[] = [];
    if (this.mode === 'merchant') {
      const selling = bag.fish.filter((fish) => !fish.favourite);
      const total = selling.reduce((sum, fish) => sum + fish.value, 0);
      const all = this.button(
        selling.length > 0 ? `Sell all for ${coins(total)}` : 'Sell all',
        () => {
          const go = (): void => this.options.request({ type: 'sellAll' });
          const rare = selling.filter(asksFirst);
          if (rare.length === 0) return go();
          this.asking = {
            question: `Sell ${selling.length} fish, including ${rare.map(fishName).join(', ')}, for ${coins(total)}?`,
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

  private ownedRow(rod: Rod): HTMLElement {
    const row = document.createElement('div');
    row.className = 'item';
    const words = document.createElement('div');
    words.className = 'words';
    words.append(this.text(rod.name, 'name'), this.text(rodLine(rod), 'detail'));
    const inUse = this.options.rodInUse() === rod.id;
    const use = this.button(inUse ? 'In use' : 'Use', () => this.options.equip(rod.id));
    use.disabled = inUse;
    row.append(words, use);
    return row;
  }

  private shopRow(rod: Rod, bag: BagView): HTMLElement {
    const row = document.createElement('div');
    row.className = 'item';
    const words = document.createElement('div');
    words.className = 'words';
    words.append(
      this.text(`${rod.name}   ${coins(rod.price)}`, 'name'),
      this.text(rodLine(rod), 'detail'),
    );
    const owned = bag.rods.includes(rod.id);
    const short = rod.price - bag.coins;
    const buy = this.button(owned ? 'Owned' : 'Buy', () =>
      this.options.request({ type: 'buy', rodId: rod.id }),
    );
    buy.disabled = owned || short > 0;
    if (!owned && short > 0) buy.title = `${coins(short)} more needed`;
    buy.setAttribute('aria-label', owned ? `${rod.name} owned` : `Buy ${rod.name}`);
    row.append(words, buy);
    return row;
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
