import { BEDS, FISH, RARITIES } from '@fishly/content';
import { type BagView, type BedView, type EmberRequest, flowerFor } from '@fishly/shared';
import { bedLines, growsWords } from '../ui/emberWords';
import { ListPanel } from '../ui/ListPanel';
import { rateRow } from '../ui/rarity';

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

  protected override draw(): void {
    this.panel.append(this.heading('Your bed'));
    const bed = this.options.bed();
    if (bed) this.drawGrowing(bed);
    else this.drawEmpty();
  }

  private drawGrowing(bed: BedView): void {
    const picture = this.options.picture(bed.fishId);
    const [is, then] = bedLines(bed);
    const list = this.listBox();
    list.append(this.row(picture, is, [then]));
    this.panel.append(list);
    if (this.asking) {
      this.drawAsking(this.asking);
      return;
    }
    if (this.note) this.panel.append(this.text(this.note, 'warning'));
    const dig = this.button('Dig it up', () =>
      this.ask('Dig it up? What has grown so far is lost.', () =>
        this.options.ask({ type: 'dig' }),
      ),
    );
    this.panel.append(
      this.actions(
        dig,
        this.button('Close', () => this.close()),
      ),
    );
  }

  private drawEmpty(): void {
    this.panel.append(
      this.text('Any fish has a loose scale, and keeps the rest. Which shall it be?', 'summary'),
    );
    const list = this.listBox();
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
    for (const { species, flower, itemId } of rows) {
      const plant = this.button('Plant', () => this.options.ask({ type: 'plant', fish: itemId }));
      plant.classList.add('go');
      plant.setAttribute('aria-label', `Plant a scale of ${species.name}`);
      const rarity = RARITIES.find(({ id }) => id === species.rarity)?.name ?? '';
      const words = `${flower.name}, in ${growsWords(flower)}`;
      const picture = this.options.picture(species.id);
      list.append(rateRow(this.row(picture, species.name, [rarity, words], plant), species.id));
    }
    if (rows.length === 0) list.append(this.text('Your bag has no fish in it to ask.'));
    this.panel.append(list);
    if (this.note) this.panel.append(this.text(this.note, 'warning'));
    else this.panel.append(this.text('The rarer the fish, the rarer who comes.', 'hint'));
    this.panel.append(this.actions(this.button('Close', () => this.close())));
  }
}
