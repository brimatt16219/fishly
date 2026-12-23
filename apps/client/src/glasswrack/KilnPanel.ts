import { BAITS, BOBBERS, type Bobber, FISH, KILN, PARTS } from '@fishly/content';
import {
  type BagView,
  blow,
  type EmberRequest,
  glassOf,
  heartOf,
  isSpecial,
  kilnPrice,
  shapeOf,
} from '@fishly/shared';
import { coins, ListPanel } from '../ui/ListPanel';

type Slot = 'fish' | 'part' | 'bait';
const SLOTS: readonly Slot[] = ['fish', 'part', 'bait'];
const SLOT_NAMES: Readonly<Record<Slot, string>> = {
  fish: 'Colour',
  part: 'Shape',
  bait: 'Inside',
};
const SLOT_HINTS: Readonly<Record<Slot, string>> = {
  fish: 'A fish gives its colour. It goes into the fire.',
  part: 'A crafting part gives the shape.',
  bait: 'A bait gives what sits in the bubble.',
};
const EMPTY: Readonly<Record<Slot, string>> = {
  fish: 'No fish in your bag that could go in. Favourites and special ones never do.',
  part: 'No parts in your pouch. They come up beside the fish you land.',
  bait: 'No bait in your box.',
};

export interface KilnPanelOptions {
  ask: (request: EmberRequest) => void;
  /** The quests the player has finished: one of them put a coal of theirs in the fire. */
  quests: () => readonly string[];
  /** A small picture of a species, of a bait or part, and of a bobber. */
  fishPicture: (fishId: string) => HTMLElement | undefined;
  stuffPicture: (id: string) => HTMLElement | undefined;
  bobberPicture: (id: string) => HTMLElement;
}

/**
 * The kiln of Glasswrack: a fish, a part and a bait are chosen one after
 * another, and what will come out is drawn at the top all along. Nothing is
 * paid until the player has seen it and said so; the room does the rest.
 */
export class KilnPanel extends ListPanel {
  private bag: BagView | undefined;
  private slot: Slot = 'fish';
  private readonly chosen: Record<Slot, string | undefined> = {
    fish: undefined,
    part: undefined,
    bait: undefined,
  };

  constructor(private readonly options: KilnPanelOptions) {
    super('kiln');
  }

  protected override get page(): string {
    return this.slot;
  }

  protected override get purse(): number {
    return this.bag?.coins ?? 0;
  }

  open(): void {
    this.slot = 'fish';
    this.show();
  }

  update(bag: BagView): void {
    this.bag = bag;
    // Whatever has gone since is not in the fire any more.
    const { fish, part, bait } = this.chosen;
    if (!bag.fish.some(({ id }) => id === fish)) this.chosen.fish = undefined;
    if (!part || (bag.pouch[part] ?? 0) < 1) this.chosen.part = undefined;
    if (!bag.baits.some(({ id }) => id === bait)) this.chosen.bait = undefined;
    this.refresh();
  }

  /** It came out: the next one begins with a new fish. */
  blown(bobberId: string): void {
    this.slot = 'fish';
    const name = BOBBERS.find(({ id }) => id === bobberId)?.name ?? 'It';
    this.say(`${name}. It is on your line.`);
  }

  private get species() {
    const fish = this.bag?.fish.find(({ id }) => id === this.chosen.fish);
    return FISH.find(({ id }) => id === fish?.fishId);
  }

  /** What the three together make. */
  private get outcome(): Bobber | undefined {
    const { species } = this;
    const { part, bait } = this.chosen;
    if (!species || !part || !bait) return undefined;
    return blow({ kiln: KILN, bobbers: BOBBERS }, { fish: species, partId: part, baitId: bait });
  }

  protected override draw(): void {
    const { bag, outcome } = this;
    const price = kilnPrice(KILN, this.options.quests());
    this.panel.append(this.heading('The kiln'));
    if (!bag) {
      this.panel.append(this.text('Not connected to the game server.'));
      this.panel.append(this.actions(this.button('Close', () => this.close())));
      return;
    }
    this.panel.append(this.drawPreview(outcome, price));
    if (this.asking) {
      this.drawAsking(this.asking);
      return;
    }
    this.panel.append(
      this.tabs(SLOTS, this.tabNames(), this.slot, (slot) => {
        this.slot = slot;
      }),
    );
    const list = this.listBox();
    const rows = this.rowsOf(this.slot, bag);
    list.append(...(rows.length > 0 ? rows : [this.text(EMPTY[this.slot])]));
    this.panel.append(list);
    if (this.note) this.panel.append(this.text(this.note, 'warning'));
    else this.panel.append(this.text(SLOT_HINTS[this.slot], 'hint'));
    const go = this.button('Blow it', () => this.askToBlow(price));
    go.classList.add('go');
    const isOwned = outcome !== undefined && bag.bobbers.includes(outcome.id);
    go.disabled = !outcome || isOwned || bag.coins < price;
    this.panel.append(
      this.actions(
        this.button('Close', () => this.close()),
        go,
      ),
    );
  }

  /** The tabs, each with a mark once something of it is in. */
  private tabNames(): Record<Slot, string> {
    const name = (slot: Slot): string => `${SLOT_NAMES[slot]}${this.chosen[slot] ? ' *' : ''}`;
    return { fish: name('fish'), part: name('part'), bait: name('bait') };
  }

  /** What comes out as things stand: whole once all three are in, and in words until then. */
  private drawPreview(outcome: Bobber | undefined, price: number): HTMLElement {
    const { species, chosen } = this;
    const color = species && glassOf(KILN, species)?.name;
    const shape = chosen.part && shapeOf(KILN, chosen.part)?.name;
    const heart = chosen.bait && heartOf(KILN, chosen.bait)?.name;
    const isOwned = outcome !== undefined && this.bag?.bobbers.includes(outcome.id) === true;
    const said = [color, heart, shape].filter(Boolean).join(' ');
    const name = outcome?.name ?? (said || 'Nothing in it yet');
    const costs = `${coins(price)}, and what you put in`;
    const stands = isOwned ? 'You have one just like it.' : costs;
    const empty = document.createElement('div');
    empty.className = 'picture empty';
    const picture = outcome ? this.options.bobberPicture(outcome.id) : empty;
    const row = this.row(picture, name, [
      outcome ? outcome.description.replace('You blew this yourself. ', '') : 'Choose all three.',
      stands,
    ]);
    row.classList.add('preview');
    return row;
  }

  private rowsOf(slot: Slot, bag: BagView): HTMLElement[] {
    const { fishPicture, stuffPicture } = this.options;
    if (slot === 'fish') {
      // One of each kind, the least of them: all give the same.
      const plain = bag.fish
        .filter((fish) => !fish.favourite && !isSpecial(fish))
        .sort((a, b) => b.value - a.value);
      return [...new Map(plain.map((fish) => [fish.fishId, fish])).values()].flatMap((fish) => {
        const species = FISH.find(({ id }) => id === fish.fishId);
        const glass = species && glassOf(KILN, species);
        if (!species || !glass) return [];
        const gives = `${glass.name} glass`;
        return [this.choice(slot, fish.id, species.name, gives, fishPicture(species.id))];
      });
    }
    if (slot === 'part') {
      return PARTS.filter(({ id }) => (bag.pouch[id] ?? 0) > 0).flatMap(({ id, name }) => {
        const shape = shapeOf(KILN, id);
        const held = `${name}  ${bag.pouch[id]}`;
        return shape ? [this.choice(slot, id, held, shape.name, stuffPicture(id))] : [];
      });
    }
    return BAITS.flatMap(({ id, name }) => {
      const count = bag.baits.find((one) => one.id === id)?.count ?? 0;
      const heart = heartOf(KILN, id);
      if (count < 1 || !heart) return [];
      return [this.choice(slot, id, `${name}  ${count}`, heart.name, stuffPicture(id))];
    });
  }

  private choice(
    slot: Slot,
    id: string,
    name: string,
    gives: string,
    picture: HTMLElement | undefined,
  ): HTMLElement {
    const isIn = this.chosen[slot] === id;
    const button = this.button(isIn ? 'In' : 'Put in', () => {
      this.chosen[slot] = isIn ? undefined : id;
      this.note = '';
      // On to whatever is still missing.
      const next = SLOTS.find((one) => !this.chosen[one]);
      if (!isIn && next) this.slot = next;
      this.render();
    });
    button.setAttribute('aria-pressed', String(isIn));
    button.setAttribute('aria-label', `${isIn ? 'Take out' : 'Put in'} ${name}: ${gives}`);
    if (!isIn) button.classList.add('go');
    return this.row(picture, name, [gives], button);
  }

  private askToBlow(price: number): void {
    const { fish, part, bait } = this.chosen;
    const { species } = this;
    if (!fish || !part || !bait || !species) return;
    const names = [
      `the ${species.name}`,
      `a ${PARTS.find(({ id }) => id === part)?.name}`,
      `a ${BAITS.find(({ id }) => id === bait)?.name}`,
    ];
    this.ask(`Into the fire go ${names.join(', ')} and ${coins(price)}. Blow it?`, () =>
      this.options.ask({ type: 'blow', fish, partId: part, baitId: bait }),
    );
  }
}
