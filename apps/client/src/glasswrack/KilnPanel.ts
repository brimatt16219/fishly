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
import type { Kept, TabLook } from '../ui/GameWindow';
import { coins, type ListPage, ListPanel, ofThing, type Row } from '../ui/ListPanel';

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

  protected override get kept(): Kept {
    return { tabs: true, line: true, pinned: 'max(3.7em, 80px)' };
  }

  protected override draw(): ListPage {
    const { bag, outcome } = this;
    if (!bag) {
      return { title: 'The kiln', body: [this.text('Not connected to the game server.')] };
    }
    const price = kilnPrice(KILN, this.options.quests());
    const rows = this.rowsOf(this.slot, bag);
    const go = this.goButton('Blow it', () => this.askToBlow(price));
    const isOwned = outcome !== undefined && bag.bobbers.includes(outcome.id);
    go.disabled = !outcome || isOwned || bag.coins < price;
    return {
      title: SLOT_NAMES[this.slot],
      of: 'The kiln',
      tabs: this.turns(this.slotTabs(), this.slot, (slot) => {
        this.slot = slot;
      }),
      line: isOwned ? 'You have one just like it' : `It costs ${coins(price)}`,
      purse: bag.coins,
      pinned: this.drawPreview(outcome),
      sides: 1,
      body: rows.length > 0 ? rows : [this.text(EMPTY[this.slot])],
      hint: SLOT_HINTS[this.slot],
      foot: [this.closing(), go],
    };
  }

  /** The tabs, each with a mark once something of it is in. */
  private slotTabs(): TabLook<Slot>[] {
    const pictures = { fish: 'fish', part: 'parts', bait: 'bait' } as const;
    return SLOTS.map((id) => ({
      id,
      name: SLOT_NAMES[id],
      picture: pictures[id],
      waiting: this.chosen[id] !== undefined,
    }));
  }

  /** What comes out as things stand: whole once all three are in, and in words until then. */
  private drawPreview(outcome: Bobber | undefined): HTMLElement {
    const { species, chosen } = this;
    const color = species && glassOf(KILN, species)?.name;
    const shape = chosen.part && shapeOf(KILN, chosen.part)?.name;
    const heart = chosen.bait && heartOf(KILN, chosen.bait)?.name;
    const said = [color, heart, shape].filter(Boolean).join(' ');
    const box = document.createElement('div');
    box.className = 'preview';
    const place = document.createElement('div');
    place.className = 'place';
    if (outcome) place.append(this.options.bobberPicture(outcome.id));
    const words = document.createElement('div');
    words.append(
      this.text(outcome?.name ?? (said || 'Nothing in it yet'), 'name'),
      this.text(
        outcome
          ? outcome.description.replace('You blew this yourself. ', '')
          : 'Choose a fish, a part and a bait.',
        'label',
      ),
    );
    box.append(place, words);
    return box;
  }

  private rowsOf(slot: Slot, bag: BagView): Row[] {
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
        const row = this.choice(slot, fish.id, species.name, gives, fishPicture(species.id));
        return [{ ...row, fishId: species.id }];
      });
    }
    if (slot === 'part') {
      return PARTS.filter(({ id }) => (bag.pouch[id] ?? 0) > 0).flatMap(({ id, name }) => {
        const shape = shapeOf(KILN, id);
        const held = `${name}  ${bag.pouch[id]}`;
        if (!shape) return [];
        return [ofThing('part', id, this.choice(slot, id, held, shape.name, stuffPicture(id)))];
      });
    }
    return BAITS.flatMap(({ id, name }) => {
      const count = bag.baits.find((one) => one.id === id)?.count ?? 0;
      const heart = heartOf(KILN, id);
      if (count < 1 || !heart) return [];
      const row = this.choice(slot, id, `${name}  ${count}`, heart.name, stuffPicture(id));
      return [ofThing('bait', id, row)];
    });
  }

  private choice(
    slot: Slot,
    id: string,
    name: string,
    gives: string,
    picture: HTMLElement | undefined,
  ): Row {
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
    return { key: id, picture, name, details: [gives], buttons: [button] };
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
