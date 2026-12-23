import { FISH, RAFTMARKET, type Recipe, type Swap } from '@fishly/content';
import {
  type BagView,
  MOST_BAIT,
  type SwapMessage,
  type SwapProblem,
  type SwapRequest,
  toHandOver,
  wantOf,
  whyNoSwap,
} from '@fishly/shared';
import { doesWords, madeName } from '../ui/benchWords';
import { ListPanel } from '../ui/ListPanel';
import { minutesWords } from '../ui/ShrinePanel';

export const SWAP_PROBLEMS: Readonly<Record<SwapProblem, string>> = {
  away: 'Stand closer to the stall.',
  changed: 'The rafts have moved on, and it wants something else now.',
  fish: 'Not enough of those in your bag. Favourites and special ones stay.',
  owned: 'You have one, and nobody needs two.',
  full: 'No more of that fits in your bait box.',
  trading: 'Finish your trade first.',
  unknown: 'There is no such thing on the stall.',
};

export interface SwapPanelOptions {
  request: (request: SwapRequest) => void;
  /** The stay the rafts are on, where they go next, and in how many seconds. */
  stay: () => number;
  notice: () => { next: string; left: number } | undefined;
  /** A picture of what a stall gives, and of a fish. */
  picture: (makes: Pick<Recipe, 'makes'>) => HTMLElement | undefined;
  fish: (fishId: string) => HTMLElement | undefined;
  swapped: () => void;
}

const nameOf = (fishId: string): string => FISH.find(({ id }) => id === fishId)?.name ?? 'a fish';

/**
 * A stall of Raftmarket: what it gives, and which fish it wants for each today.
 * The room takes the fish and gives the thing.
 */
export class SwapPanel extends ListPanel {
  private bag: BagView | undefined;
  private person = '';
  /** The stay whose wants are shown. */
  private shown = 0;
  private due: number | undefined;

  constructor(private readonly options: SwapPanelOptions) {
    super('swaps');
  }

  protected override get page(): string {
    return this.person;
  }

  protected override get purse(): number {
    return 0;
  }

  open(person: string): void {
    this.person = person;
    this.show();
    // The rafts may move on, and the minutes run down, while it is open.
    window.clearInterval(this.due);
    this.due = window.setInterval(() => {
      if (this.shown !== this.options.stay()) this.say(SWAP_PROBLEMS.changed);
      else if (!this.asking) this.refresh();
    }, 5_000);
  }

  override close(): void {
    window.clearInterval(this.due);
    super.close();
  }

  setBag(bag: BagView): void {
    this.bag = bag;
    this.refresh();
  }

  hear(message: SwapMessage): void {
    if (message.type === 'refused') {
      this.say(SWAP_PROBLEMS[message.problem]);
      return;
    }
    const swap = RAFTMARKET.swaps.find(({ id }) => id === message.swap);
    this.options.swapped();
    if (swap) this.say(`Yours: ${madeName({ makes: swap.gives })}.`);
  }

  private problemOf(swap: Swap, bag: BagView) {
    return whyNoSwap(swap, this.shown, {
      carries: (fish) => toHandOver(bag.fish, fish).length,
      owns: (bobber) => bag.bobbers.includes(bobber),
      roomFor: (bait) => MOST_BAIT - (bag.baits.find(({ id }) => id === bait)?.count ?? 0),
    });
  }

  protected override draw(): void {
    this.shown = this.options.stay();
    const keeper = RAFTMARKET.people.find(({ id }) => id === this.person);
    this.panel.append(
      this.heading(keeper?.name ?? 'Raftmarket'),
      this.text('No coins here, only fish. What is wanted changes at every berth.', 'hint'),
    );
    if (this.asking) {
      this.drawAsking(this.asking);
      return;
    }
    const list = this.listBox();
    const { bag } = this;
    for (const swap of bag ? RAFTMARKET.swaps : []) {
      if (bag && swap.person === this.person) list.append(this.swapRow(swap, bag));
    }
    this.panel.append(list);
    const notice = this.options.notice();
    if (notice) {
      this.panel.append(
        this.text(`Here for ${minutesWords(notice.left)} more, then ${notice.next}.`, 'summary'),
      );
    }
    if (this.note) this.panel.append(this.text(this.note, 'warning'));
    this.panel.append(this.actions(this.button('Close', () => this.close())));
  }

  private swapRow(swap: Swap, bag: BagView): HTMLElement {
    const want = wantOf(swap, this.shown);
    const has = toHandOver(bag.fish, want.fish).length;
    const problem = this.problemOf(swap, bag);
    const makes = { makes: swap.gives };
    const name = madeName(makes);
    const picture = this.options.picture(makes);
    const does = swap.gives.kind === 'bait' ? doesWords(makes, bag) : [];
    if (problem === 'owned') return this.lockedRow(picture, name, [...does, 'Yours']);
    const row = this.row(picture, name, does);
    const words = row.querySelector('.words');
    const line = this.text(
      `${nameOf(want.fish)} ${Math.min(has, want.count)}/${want.count}`,
      has < want.count ? 'taken short' : 'taken',
    );
    words?.append(line);
    if (problem === 'full') words?.append(this.text(SWAP_PROBLEMS.full, 'detail'));
    const give = this.button('Swap', () => {
      const fish = `${want.count} ${nameOf(want.fish)}`;
      this.ask(`Give ${fish} for ${name}?`, () =>
        this.options.request({ swap: swap.id, stay: this.shown }),
      );
    });
    give.classList.add('go');
    give.disabled = problem !== undefined;
    give.setAttribute('aria-label', `Swap for ${name}`);
    row.append(give);
    return row;
  }
}
