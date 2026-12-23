import { FISH, VARIANTS } from '@fishly/content';
import { type CaughtFish, fishName } from '@fishly/shared';
import { formatWeight } from '../fishing/format';
import { coins, KEPT_SPACE, ListPanel } from './ListPanel';
import { rateRow } from './rarity';

export interface HaulPanelOptions {
  /** A small picture of a fish as it came out. */
  picture: (fish: CaughtFish) => HTMLElement | undefined;
  /** Puts the bait back that each of the traps had. */
  baitAgain: () => void;
}

/** What is said under one fish of a haul, such as "800 g   23 coins   +10 XP". */
export function haulLine(fish: CaughtFish): string {
  return [formatWeight(fish.grams), coins(fish.value), `+${fish.xp}${KEPT_SPACE}XP`].join('   ');
}

/** The heading of a haul: how many fish, and how many traps they came out of. */
export function haulTitle(fish: number, traps: number | undefined): string {
  const count = `${fish} fish`;
  if (traps === undefined) return `${count} in the net`;
  return traps === 1 ? `${count} from a trap` : `${count} from ${traps} traps`;
}

/**
 * One card for everything that came in at once, out of traps or a net: it is in the bag
 * already, and this only tells it.
 */
export class HaulPanel extends ListPanel {
  private fish: readonly CaughtFish[] = [];
  private title = '';
  private left = 0;
  private mayBait = false;

  constructor(private readonly options: HaulPanelOptions) {
    super('haul');
  }

  protected override get page(): string {
    return 'haul';
  }

  protected override get purse(): number {
    return 0;
  }

  /** `traps`: how many they came out of, or nothing for a net. `left`: still in them, for want of room. */
  open(
    fish: readonly CaughtFish[],
    { traps, left = 0, mayBait = false }: { traps?: number; left?: number; mayBait?: boolean } = {},
  ): void {
    this.fish = fish;
    this.title = haulTitle(fish.length, traps);
    this.left = left;
    this.mayBait = mayBait;
    this.show();
  }

  protected override draw(): void {
    this.panel.append(this.heading(this.title));
    const list = this.listBox();
    list.append(...this.fish.map((one) => this.fishRow(one)));
    this.panel.append(list);
    if (this.left > 0) {
      this.panel.append(
        this.text(`Your bag is full. ${this.left} more wait in the trap.`, 'warning'),
      );
    }
    const ok = this.button('OK', () => this.close());
    ok.classList.add('go');
    const again = this.button('Same bait again', () => {
      this.options.baitAgain();
      this.close();
    });
    this.panel.append(this.actions(...(this.mayBait ? [again] : []), ok));
  }

  private fishRow(fish: CaughtFish): HTMLElement {
    const name = fishName(fish, { fish: FISH, variants: VARIANTS });
    const news = [
      ...(fish.isNew ? ['New to your book!'] : []),
      ...(fish.tier === undefined ? [] : [`Mastery ${fish.tier}`]),
      ...(fish.pageDone ? ['A page of your book is finished!'] : []),
    ];
    const row = rateRow(this.row(this.options.picture(fish), name, [haulLine(fish)]), fish.fishId);
    const words = row.querySelector('.words');
    words?.append(...news.map((line) => this.text(line, 'news')));
    return row;
  }
}
