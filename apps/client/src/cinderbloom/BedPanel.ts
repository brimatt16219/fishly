import { BEDS, FISH, RARITIES } from '@fishly/content';
import { type BagView, type BedView, type EmberRequest, flowerFor } from '@fishly/shared';
import { bedLines, growsWords } from '../ui/emberWords';
import { type ListPage, ListPanel, type Row } from '../ui/ListPanel';

export interface BedPanelOptions {
  ask: (request: EmberRequest) => void;
  /** What is in the bed now. */
  bed: () => BedView | null;
  /** A small picture of a species. */
  picture: (fishId: string) => HTMLElement | undefined;
}

/**
 * The player's own bed at Cinderbloom Beds: which fish may give a scale, what
 * each would grow into and how long it takes, or what is growing now.
 */
export class BedPanel extends ListPanel {
  private bag: BagView | undefined;

  constructor(private readonly options: BedPanelOptions) {
    super('own-bed');
  }

  protected override get page(): string {
    return this.options.bed() ? 'grows' : 'empty';
  }

  protected override get purse(): number {
    return 0;
  }

  open(): void {
    this.show();
  }

  update(bag: BagView): void {
    this.bag = bag;
    this.refresh();
  }

  protected override draw(): ListPage {
    const bed = this.options.bed();
    return bed ? this.drawGrowing(bed) : this.drawEmpty();
  }

  private drawGrowing(bed: BedView): ListPage {
    const [is, then] = bedLines(bed);
    const dig = this.button('Dig it up', () =>
      this.ask('Dig it up? What has grown so far is lost.', () =>
        this.options.ask({ type: 'dig' }),
      ),
    );
    return {
      title: 'Your bed',
      body: [{ picture: this.options.picture(bed.fishId), name: is, details: [then] }],
      foot: [dig, this.closing()],
    };
  }

  private drawEmpty(): ListPage {
    const rank = (rarity: string): number => RARITIES.findIndex(({ id }) => id === rarity);
    // One of each kind: a scale is a scale.
    const kinds = new Map(this.bag?.fish.map((fish) => [fish.fishId, fish.id]));
    const rows = [...kinds]
      .flatMap(([fishId, itemId]) => {
        const species = FISH.find(({ id }) => id === fishId);
        const flower = flowerFor(BEDS, species?.rarity);
        return species && flower ? [{ species, flower, itemId }] : [];
      })
      .sort((a, b) => rank(b.species.rarity) - rank(a.species.rarity));
    return {
      title: 'Your bed',
      sides: 1,
      body:
        rows.length === 0
          ? [this.text('Your bag has no fish in it to ask.')]
          : rows.map(({ species, flower, itemId }): Row => {
              const { id, name } = species;
              const plant = this.goButton('Plant', () =>
                this.options.ask({ type: 'plant', fish: itemId }),
              );
              plant.setAttribute('aria-label', `Plant a scale of ${name}`);
              return {
                key: id,
                picture: this.options.picture(id),
                name,
                fishId: id,
                details: [`${flower.name}, in ${growsWords(flower)}`],
                buttons: [plant],
              };
            }),
      hint: 'Any fish has a loose scale, and keeps the rest. The rarer the fish, the rarer who comes.',
    };
  }
}
