import { FISH, VARIANTS } from '@fishly/content';
import { type CaughtFish, fishName } from '@fishly/shared';
import { formatWeight } from '../fishing/format';
import { coins, KEPT_SPACE, type ListPage, ListPanel, type Row } from './ListPanel';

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

  protected override draw(): ListPage {
    const ok = this.goButton('OK', () => this.close());
    const again = this.button('Same bait again', () => {
      this.options.baitAgain();
      this.close();
    });
    return {
      title: this.title,
      body: this.fish.map((one, i) => this.fishRow(one, i)),
      hint: this.left > 0 ? `Your bag is full. ${this.left} more wait in the trap.` : undefined,
      foot: [...(this.mayBait ? [again] : []), ok],
    };
  }

  private fishRow(fish: CaughtFish, i: number): Row {
    const news = [
      ...(fish.isNew ? ['New to your book!'] : []),
      ...(fish.tier === undefined ? [] : [`Mastery ${fish.tier}`]),
      ...(fish.pageDone ? ['A page of your book is finished!'] : []),
    ];
    return {
      key: `${i}`,
      picture: this.options.picture(fish),
      name: fishName(fish, { fish: FISH, variants: VARIANTS }),
      fishId: fish.fishId,
      details: [...news.map((words) => ({ words, as: 'news-line' as const })), haulLine(fish)],
    };
  }
}
