import './grid.css';
import { tierOf as tierOfThing } from '@fishly/content';
import { type CellPicture, cellMark, pixelMark } from './cellPictures';
import { OWNED, shortNumber, stepTo } from './cellWords';
import type { Row } from './ListPanel';
import { rarityOfFish, rate } from './rarity';

/** The one thing most often done with what a cell shows, in the cell's corner: it takes one press. */
export interface Quick {
  picture: CellPicture;
  press: () => void;
  /** Nothing to do now: the picture only shows how things stand. */
  off?: boolean;
}

/**
 * How a row looks as a cell among others: a picture, and at most one short
 * number under it. All there is to say of it stands in the place beside the
 * cells, which shows the row as `ListPanel` knows it.
 */
export interface Cell {
  /** Tells its picture from others: it is drawn anew only when this changes. */
  art: string;
  /** Draws the picture, at its usual size or for the place beside the cells. */
  draw?: ((isBig: boolean) => HTMLElement | undefined) | undefined;
  /** Drawn at once, as a small picture made of letters can be, and not when it comes in sight. */
  now?: boolean;
  /** Under the picture, about seven letters. Without one its name stands there, as much of it as fits. */
  foot?: string | undefined;
  /** The foot is what it costs, and whether the player has as much. */
  price?: { coins: number; short: boolean } | undefined;
  /** Its tier, by the id of a rarity. A fish has its own without this. */
  tier?: string | undefined;
  /** How many the player has, on the picture. */
  held?: number | undefined;
  quick?: Quick | undefined;
  /** In use, worn or followed. */
  on?: boolean | undefined;
  /** The player's own, where that is told apart from what is for sale. */
  own?: boolean | undefined;
  special?: boolean | undefined;
  fresh?: boolean | undefined;
  /** What the marks on it say, for whoever has the page read out. */
  said?: readonly string[] | undefined;
}

/** What the tier of a thing is, wherever a cell or its name shows one. */
export const tierOf = ({ cell, fishId, thing }: Row): string | undefined =>
  cell?.tier ??
  (fishId !== undefined ? rarityOfFish(fishId) : thing && tierOfThing(thing.kind, thing.id));

/** What a cell is called by, with all that its marks say. */
export function cellLabel({ name, locked, cell }: Row): string {
  const { price, foot, held, said = [], on, own } = cell ?? { art: '' };
  return [
    name,
    ...(price ? [`${price.coins.toLocaleString('en-GB')} coins`] : foot ? [foot] : []),
    ...(price?.short ? ['more than you have'] : []),
    ...(held === undefined ? [] : [`you have ${held.toLocaleString('en-GB')}`]),
    ...(on ? ['in use'] : own && foot !== 'Yours' && foot !== OWNED ? ['can be had now'] : []),
    ...(locked ? ['not yet yours'] : []),
    ...said,
  ].join(', ');
}

const span = (className: string, words = ''): HTMLSpanElement => {
  const element = document.createElement('span');
  element.className = className;
  element.textContent = words;
  return element;
};

/** The mark of a tier, as it stands before a name in its colour. */
const tierMark = (tier: string): HTMLElement =>
  pixelMark(`tier ${tier}`, () => rate(span(''), tier).querySelector('canvas') ?? undefined);

interface Made {
  box: HTMLElement;
  button: HTMLButtonElement;
  place: HTMLElement;
  row: Row;
  /** All that the cell shows, to tell whether it has to be made anew. */
  look: string;
  isDrawn: boolean;
}

/** Everything on a cell that can change, in one word. */
const lookOf = (row: Row): string => {
  const { cell, locked } = row;
  const { draw: _, quick, ...shown } = cell ?? { art: '' };
  return JSON.stringify([row.name, tierOf(row), locked, shown, quick?.picture, quick?.off]);
};

/**
 * Things as pictures, side by side. A cell that has not changed is kept as it
 * is from one drawing to the next, and a picture is asked for only when its
 * cell comes near the part in sight: a bag of 150 fish opens as fast as one
 * of ten.
 */
export class ThingGrid {
  readonly element = document.createElement('div');
  private readonly made = new Map<string, Made>();
  private readonly boxes = new WeakMap<Element, Made>();
  private order: string[] = [];
  private chosen: string | undefined;
  private readonly watch: IntersectionObserver;

  constructor(
    /** A cell was pressed or an arrow key led to it. */
    private readonly choose: (key: string) => void,
    /** Enter on the cell that is chosen already: on to what can be done with it. */
    private readonly enter: () => void,
    /** What scrolls the cells, where they do not by themselves. */
    root?: HTMLElement,
  ) {
    this.watch = new IntersectionObserver((seen) => this.came(seen), {
      root: root ?? this.element,
      rootMargin: '120px',
    });
    this.element.className = 'grid';
    this.element.setAttribute('role', 'listbox');
    this.element.addEventListener('keydown', (event) => this.key(event));
  }

  /** Lays out rows as cells, with what is no row, such as the name of a group, across them. */
  show(items: readonly (Row | HTMLElement)[], chosen: string | undefined, label: string): void {
    this.element.setAttribute('aria-label', label);
    const before = new Set(this.made.keys());
    this.order = [];
    const laid = items.map((item) => {
      if (item instanceof HTMLElement) return item;
      const key = item.key ?? item.name;
      before.delete(key);
      this.order.push(key);
      return this.boxOf(key, item);
    });
    for (const key of before) this.drop(key);
    const isSame =
      laid.length === this.element.childElementCount &&
      laid.every((one, at) => one === this.element.children[at]);
    if (!isSame) this.element.replaceChildren(...laid);
    this.mark(chosen);
  }

  /** Shows which one is chosen, and leaves everything else as it is. */
  mark(chosen: string | undefined): void {
    const show = (key: string | undefined, isChosen: boolean): void => {
      const button = key === undefined ? undefined : this.made.get(key)?.button;
      button?.setAttribute('aria-selected', String(isChosen));
      // One stop for the Tab key: arrows go on from there.
      if (button) button.tabIndex = isChosen ? 0 : -1;
    };
    if (chosen !== this.chosen) show(this.chosen, false);
    show(chosen, true);
    this.chosen = chosen;
  }

  focus(): void {
    this.buttonOf(this.chosen)?.focus({ preventScroll: true });
  }

  /** Brings the chosen one into sight, if it is not. */
  reveal(): void {
    this.buttonOf(this.chosen)?.scrollIntoView({ block: 'nearest' });
  }

  private buttonOf(key: string | undefined): HTMLButtonElement | undefined {
    return key === undefined ? undefined : this.made.get(key)?.button;
  }

  private drop(key: string): void {
    const old = this.made.get(key);
    if (old) this.watch.unobserve(old.box);
    this.made.delete(key);
  }

  private boxOf(key: string, row: Row): HTMLElement {
    const look = lookOf(row);
    const old = this.made.get(key);
    if (old?.look === look) {
      // What it does may have changed with the bag, though it looks the same.
      old.row = row;
      return old.box;
    }
    const made = this.make(key, row, look);
    // The same picture stays, so that nothing blinks when only a number changes.
    if (old?.isDrawn && !row.cell?.now && old.row.cell?.art === row.cell?.art) {
      made.place.prepend(...old.place.querySelectorAll('.picture'));
      made.isDrawn = true;
    }
    if (old) this.watch.unobserve(old.box);
    this.made.set(key, made);
    this.boxes.set(made.box, made);
    if (!made.isDrawn) this.watch.observe(made.box);
    return made.box;
  }

  private make(key: string, row: Row, look: string): Made {
    const { cell = { art: '' } } = row;
    const box = document.createElement('div');
    box.className = 'cell-box';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `cell thing-cell${row.locked ? ' locked' : ''}${row.spent ? ' spent' : ''}${cell.own ? ' own' : ''}`;
    button.setAttribute('role', 'option');
    button.setAttribute('aria-selected', 'false');
    button.setAttribute('aria-label', cellLabel(row));
    button.tabIndex = -1;
    button.addEventListener('click', ({ detail }) => {
      // A key gives no count of clicks.
      if (detail === 0 && this.chosen === key) this.enter();
      else this.choose(key);
    });
    const place = span('place');
    if (cell.held !== undefined) place.append(span('held', shortNumber(cell.held)));
    const tier = tierOf(row);
    const foot = span(cell.foot === OWNED ? 'foot owned' : 'foot');
    // The one place on a cell for a tier: its mark on the picture, and its colour on the line under it.
    const marks = span('marks');
    if (tier !== undefined) {
      foot.dataset.rarity = tier;
      marks.append(tierMark(tier));
    }
    if (cell.special) marks.append(cellMark('special'));
    if (cell.price) {
      const { coins, short } = cell.price;
      foot.append(cellMark(short ? 'coin-short' : 'coin'), span('number', shortNumber(coins)));
      foot.classList.toggle('short', short);
    } else foot.append(span(cell.foot ? 'number' : 'title', cell.foot || row.name));
    button.append(place, foot, marks);
    const inUse = cell.on && cell.quick?.picture !== 'tick';
    if (cell.fresh || inUse) {
      const lead = span('lead');
      lead.append(cellMark(inUse ? 'tick' : 'fresh'));
      button.append(lead);
    }
    box.append(button);
    const picture = cell.now ? cell.draw?.(false) : undefined;
    if (picture) place.prepend(picture);
    const made: Made = { box, button, place, row, look, isDrawn: !cell.draw || cell.now === true };
    const corner = this.cornerOf(made);
    if (corner) box.append(corner);
    return made;
  }

  /** The corner: a button of its own, or only a mark. The same can be done beside the cells, with words on it. */
  private cornerOf(made: Made): HTMLElement | undefined {
    const { cell, locked } = made.row;
    const picture = locked ? 'lock' : cell?.quick?.picture;
    if (!picture) return undefined;
    const isButton = !locked && !cell?.quick?.off;
    const corner = document.createElement(isButton ? 'button' : 'span');
    corner.className = 'corner';
    corner.setAttribute('aria-hidden', 'true');
    corner.append(cellMark(picture));
    if (corner instanceof HTMLButtonElement) {
      corner.type = 'button';
      corner.tabIndex = -1;
      corner.addEventListener('click', () => made.row.cell?.quick?.press());
    }
    return corner;
  }

  /** Cells that came near: their pictures are drawn now. */
  private came(seen: readonly IntersectionObserverEntry[]): void {
    for (const { isIntersecting, target } of seen) {
      if (!isIntersecting) continue;
      this.watch.unobserve(target);
      const made = this.boxes.get(target);
      if (!made || made.isDrawn) continue;
      made.isDrawn = true;
      const picture = made.row.cell?.draw?.(false);
      if (picture) made.place.prepend(picture);
    }
  }

  private key(event: KeyboardEvent): void {
    const cell = (event.target as HTMLElement).closest('.thing-cell');
    if (!cell) return;
    const at = this.chosen === undefined ? -1 : this.order.indexOf(this.chosen);
    const spots = this.order.map((one) => {
      const box = this.made.get(one)?.box;
      return { x: box?.offsetLeft ?? 0, y: box?.offsetTop ?? 0 };
    });
    const to = stepTo(event.key, at, spots);
    if (to === undefined) return;
    event.preventDefault();
    const key = this.order[to];
    if (key === undefined || to === at) return;
    this.choose(key);
    this.focus();
    this.reveal();
  }
}
