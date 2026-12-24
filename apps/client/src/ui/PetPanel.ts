import { BAITS, FISH, PETS, type PetHat, type PetKind, VARIANTS } from '@fishly/content';
import {
  type BagFish,
  type BagView,
  type FishVariant,
  fishName,
  type PetMessage,
  type PetRequest,
  type PetView,
  petEats,
  petGives,
  petKind,
  petLevel,
  variantOf,
} from '@fishly/shared';
import { SMALL } from '../fish/FishPortraits';
import { formatWeight } from '../fishing/format';
import { calledPet, PET_PROBLEMS, waitWords } from '../pets/petWords';
import { shortWeight } from './cellWords';
import type { Kept } from './GameWindow';
import { earnWords } from './gear';
import { gearIcon } from './gearIcons';
import { givesWords } from './givesWords';
import { type ListPage, ListPanel, pictureScale, type Row } from './ListPanel';

/** The size of an animal's small picture, in pixels. */
export const PET_PICTURE = { width: 28, height: 28 } as const;

type PetPage = 'animals' | 'food' | 'hats' | 'name';

export interface PetPanelOptions {
  pets: () => readonly PetView[];
  /** The hats the player has earned, by id. */
  hats: () => readonly string[];
  /** Milliseconds until a meal counts for one again, as of now. */
  full: (kind: string) => number;
  bag: () => BagView | undefined;
  picture: (kind: string, hat: string) => Promise<ImageData | undefined>;
  hatPicture: (hat: string) => Promise<ImageData | undefined>;
  fish: (fishId: string, variant: FishVariant) => Promise<ImageData | undefined>;
  ask: (request: PetRequest) => void;
}

/** The player's animals: which goes along, what they eat, what they are called and what they wear. */
export class PetPanel extends ListPanel {
  private shown: PetPage = 'animals';
  /** The one the pages after the first are about. */
  private kind = '';
  /** Kept from one drawing to the next, so that what is being typed is not lost. */
  private readonly typed = document.createElement('input');

  constructor(private readonly options: PetPanelOptions) {
    super('pet-panel');
    const { typed } = this;
    Object.assign(typed, { type: 'text', maxLength: PETS.longestName, autocomplete: 'off' });
    typed.spellcheck = false;
    typed.setAttribute('aria-label', 'Its name');
    typed.addEventListener('keydown', (event) => {
      event.stopPropagation();
      if (event.key === 'Enter') this.keepName();
      if (event.key === 'Escape') this.turnTo('animals');
    });
  }

  protected override get page(): string {
    return this.shown === 'animals' ? this.shown : `${this.shown} ${this.kind}`;
  }
  protected override get purse(): number {
    return 0;
  }
  protected override get kept(): Kept {
    return { line: true };
  }

  /** Opens it on all of them, with one chosen if one is named, or on what one eats. */
  open(kind?: string, food = false): void {
    if (kind) {
      this.kind = kind;
      this.chooseCell('animals', kind);
    }
    this.shown = food && kind ? 'food' : 'animals';
    this.show();
  }

  /** Opens it for the name of one that has just come to be theirs. */
  askName(kind: string): void {
    this.kind = kind;
    this.typed.value = '';
    this.shown = 'name';
    this.show();
    this.typed.focus();
  }

  /** What the room says of what was asked here. */
  hear(message: PetMessage): void {
    if (!this.isOpen) return;
    if (message.type === 'refused') this.say(PET_PROBLEMS[message.problem]);
    else if (message.type === 'fed' && !message.won) {
      const kind = petKind(PETS, message.kind);
      const pet = this.viewOf(message.kind);
      const left = (kind?.visits ?? 0) - (pet?.visits ?? 0);
      const more =
        left > 0
          ? `Come back ${left === 1 ? 'once more' : `${left} times more`}, another day.`
          : `It will remember that.${message.level ? ` Level ${message.level}.` : ''}`;
      this.say(`Gone in a moment. ${more}`);
    }
  }

  private viewOf(kind: string): PetView | undefined {
    return this.options.pets().find((pet) => pet.kind === kind);
  }
  private get called(): string {
    return calledPet(petKind(PETS, this.kind), this.viewOf(this.kind)?.name ?? '');
  }

  private turnTo(page: PetPage, kind = this.kind): void {
    this.shown = page;
    this.kind = kind;
    if (page === 'name') this.typed.value = this.viewOf(kind)?.name ?? '';
    this.note = '';
    this.fromTop();
    this.render();
    if (page === 'name') this.typed.focus();
  }

  protected override draw(): ListPage {
    switch (this.shown) {
      case 'food':
        return this.drawFood();
      case 'hats':
        return this.drawHats();
      case 'name':
        return this.drawName();
      default:
        return this.drawAll();
    }
  }

  // ---------------------------------------------------------------- all of them

  private drawAll(): ListPage {
    const own = this.options.pets().filter(({ won }) => won);
    const along = own.find((pet) => pet.along);
    const name = along && calledPet(petKind(PETS, along.kind), along.name);
    return {
      title: 'Animals',
      line: `${own.length} of ${PETS.kinds.length}${name ? `, and ${name} is with you` : ''}`,
      sides: 4,
      grid: {},
      body: PETS.kinds.map((kind) => this.kindRow(kind)),
      hint: 'They live on your boat. One goes with you, and helps a little.',
    };
  }

  private cellOf({ id }: PetKind, hat = '') {
    return {
      art: `${id} ${hat}`,
      draw: this.modelCell(() => this.options.picture(id, hat), PET_PICTURE),
    };
  }

  private kindRow(kind: PetKind): Row {
    const pet = this.viewOf(kind.id);
    if (!pet) {
      return {
        key: kind.id,
        name: kind.name,
        details: [kind.clue],
        locked: true,
        cell: { ...this.cellOf(kind), foot: '?' },
      };
    }
    const full = this.options.full(kind.id);
    if (!pet.won) {
      const next =
        full > 0 ? `It is hungry again ${waitWords(full)}` : 'It would eat something now';
      return {
        key: kind.id,
        name: kind.name,
        details: [
          `Fed on ${pet.visits} of ${kind.visits} visits`,
          `It eats ${kind.eats.words}`,
          next,
          kind.clue,
        ],
        locked: true,
        cell: { ...this.cellOf(kind), foot: `${pet.visits} of ${kind.visits}` },
      };
    }
    const { level, into, of } = petLevel(PETS, pet.grown);
    const { ask } = this.options;
    const called = calledPet(kind, pet.name);
    const along = this.button(pet.along ? 'Leave' : 'Take', () =>
      ask({ type: 'along', kind: pet.along ? null : kind.id }),
    );
    along.setAttribute(
      'aria-label',
      `${pet.along ? 'Leave' : 'Take'} ${called} ${pet.along ? 'aboard' : 'along'}`,
    );
    const go = (words: string, page: PetPage): HTMLButtonElement => {
      const button = this.button(words, () => this.turnTo(page, kind.id));
      button.setAttribute('aria-label', `${words}: ${called}`);
      return button;
    };
    return {
      key: kind.id,
      name: pet.name || kind.name,
      details: [
        ...givesWords(petGives(PETS, kind, level)),
        `Level ${level}${of > 0 ? `, ${into} of ${of} to the next` : ', the last'}`,
        ...(pet.name ? [kind.name] : []),
        kind.tells,
        ...(pet.strokes > 0 ? [`Stroked by ${pet.strokes.toLocaleString('en-GB')} others`] : []),
      ],
      buttons: [along, go('Feed', 'food')],
      packs: [go('Hat', 'hats'), go('Name', 'name')],
      cell: { ...this.cellOf(kind, pet.hat), foot: `Lv ${level}`, own: true, on: pet.along },
    };
  }

  // ---------------------------------------------------------------- one of them

  private back(): HTMLButtonElement {
    return this.button('Back', () => this.turnTo('animals'));
  }

  private drawFood(): ListPage {
    const kind = petKind(PETS, this.kind);
    const pet = this.viewOf(this.kind);
    const bag = this.options.bag();
    if (!kind || !pet || !bag) return { title: 'Animals', body: [], foot: [this.back()] };
    const full = this.options.full(kind.id);
    const give = (name: string, meal: { itemId: string } | { baitId: string }) => {
      const button = this.goButton('Give', () =>
        this.options.ask({ type: 'feed', kind: kind.id, ...meal }),
      );
      button.disabled = full > 0;
      button.setAttribute('aria-label', `Give ${name}`);
      return button;
    };
    const rows = [
      ...bag.fish.flatMap((fish) => this.fishRow(kind, fish, give)),
      ...bag.baits.flatMap(({ id, count }): Row[] => {
        const bait = BAITS.find((one) => one.id === id);
        if (!bait || count < 1 || !petEats(kind, { bait: id })) return [];
        const draw = (isBig: boolean) =>
          this.iconPicture(gearIcon(id), undefined, isBig ? 6 : undefined);
        const buttons = [give(bait.name, { baitId: id })];
        const thing = { kind: 'bait' as const, id };
        return [
          {
            key: id,
            name: bait.name,
            thing,
            buttons,
            cell: { art: id, draw, now: true, held: count },
          },
        ];
      }),
    ];
    const visits = pet.won ? '' : ` Fed on ${pet.visits} of ${kind.visits} visits.`;
    return {
      title: 'Feed',
      of: pet.name || kind.name,
      line: full > 0 ? `Full. Hungry again ${waitWords(full)}.` : `Hungry.${visits}`,
      sides: 1,
      ...(rows.length > 0 && { grid: {} }),
      body:
        rows.length > 0
          ? rows
          : [this.text(`It eats ${kind.eats.words}. There is nothing like that in your bag.`)],
      hint: `It eats ${kind.eats.words}.`,
      foot: [this.back(), this.closing()],
    };
  }

  private fishRow(
    kind: PetKind,
    fish: BagFish,
    give: (name: string, meal: { itemId: string }) => HTMLElement,
  ): Row[] {
    const species = FISH.find(({ id }) => id === fish.fishId);
    if (!species || fish.favourite) return [];
    if (!petEats(kind, { fish: { area: species.area, grams: fish.grams } })) return [];
    const variant = variantOf(fish);
    const name = fishName(fish, { fish: FISH, variants: VARIANTS });
    return [
      {
        key: fish.id,
        fishId: fish.fishId,
        name,
        details: [formatWeight(fish.grams)],
        buttons: [give(name, { itemId: fish.id })],
        cell: {
          art: JSON.stringify([fish.fishId, variant]),
          draw: (isBig) =>
            this.modelPicture(
              this.options.fish(fish.fishId, variant),
              SMALL.shown,
              pictureScale() * (isBig ? 2 : 1),
            ),
          foot: shortWeight(fish.grams),
        },
      },
    ];
  }

  private drawHats(): ListPage {
    const pet = this.viewOf(this.kind);
    const kind = petKind(PETS, this.kind);
    const own = this.options.hats();
    return {
      title: 'Hats',
      of: pet?.name || kind?.name,
      line: `${own.length} of ${PETS.hats.length} hats`,
      sides: 1,
      grid: { start: pet?.hat || undefined },
      body: PETS.hats.map((hat) => this.hatRow(hat, own.includes(hat.id), pet?.hat === hat.id)),
      hint: `One hat will do for all of them at once.`,
      foot: [this.back(), this.closing()],
    };
  }

  private hatRow({ id, name, earn }: PetHat, isOwn: boolean, isOn: boolean): Row {
    const cell = {
      art: `hat ${id}`,
      draw: this.modelCell(() => this.options.hatPicture(id), PET_PICTURE),
      on: isOn,
      own: isOwn,
      foot: isOn ? 'Worn' : isOwn ? 'Yours' : '?',
    };
    if (!isOwn)
      return { key: id, name, details: earn ? [earnWords(earn)] : [], locked: true, cell };
    const wear = this.button(isOn ? 'Take off' : 'Put on', () =>
      this.options.ask({ type: 'hat', kind: this.kind, hat: isOn ? '' : id }),
    );
    wear.setAttribute('aria-label', `${isOn ? 'Take off' : 'Put on'} the ${name}`);
    return { key: id, name, buttons: [wear], cell };
  }

  private drawName(): ListPage {
    const kind = petKind(PETS, this.kind);
    return {
      title: 'A name',
      of: kind?.name,
      line: this.viewOf(this.kind)?.name ? `Now: ${this.called}` : undefined,
      body: [this.text('What will it answer to? Others can read it.'), this.typed],
      hint: `Up to ${PETS.longestName} letters.`,
      foot: [this.back(), this.goButton('Keep it', () => this.keepName())],
    };
  }

  private keepName(): void {
    const name = this.typed.value.trim();
    if (!name) {
      this.say(PET_PROBLEMS.name);
      return;
    }
    this.options.ask({ type: 'name', kind: this.kind, name });
  }

  /** The room has said how things stand. A name that was asked for is there: back to all of them. */
  changed(): void {
    const isNamed =
      this.shown === 'name' && this.viewOf(this.kind)?.name === this.typed.value.trim();
    if (this.isOpen && isNamed && this.typed.value.trim() !== '') this.turnTo('animals');
    else this.refresh();
  }
}
