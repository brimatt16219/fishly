import { keepMoving } from '../effects/auras/picture';
import { OWNED } from './cellWords';
import {
  GameWindow,
  type Page as Laid,
  spriteCanvas,
  type TabLook,
  type WindowSize,
} from './GameWindow';
import { GEAR_COLORS } from './gearIcons';
import { KEPT_SPACE } from './keptSpace';
import type { Sprite } from './pixelArt';
import { type Named, rate, type ThingKind } from './rarity';
import { type Cell, ThingGrid, tierOf } from './ThingGrid';

export { KEPT_SPACE };

export function coins(amount: number): string {
  return `${amount.toLocaleString('en-GB')}${KEPT_SPACE}${amount === 1 ? 'coin' : 'coins'}`;
}

/** Screen pixels, in CSS terms, to each pixel of a small picture drawn in letters (`gearIcons.ts`). */
const ICON_SCALE = 3;
/** The same for a model's or a fish's picture. Whole on every screen: 1.5 on a phone's, 2 on most computers'. */
export const pictureScale = (): number => {
  const ratio = window.devicePixelRatio;
  return Math.max(1, Math.round(1.5 * ratio)) / ratio;
};
/** Pixels across and down the largest of the small pictures: a rod's, or a boat's. */
const CELL_PICTURE = 40;
/** Widths of the column at the right end by how many buttons stand in it side by side. Three are only pictures. */
const SIDES = ['4.6em', '5.2em', '8em', '142px'] as const;

/** A canvas for a small picture that is still being drawn. */
export function modelPicture(
  picture: Promise<ImageData | undefined>,
  { width, height }: { width: number; height: number },
  scale = pictureScale(),
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.className = 'picture';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.width = width;
  canvas.height = height;
  canvas.style.width = `${width * scale}px`;
  canvas.style.height = `${height * scale}px`;
  // A picture that could not be drawn leaves its place empty.
  picture.then(
    (image) => {
      if (!image) return;
      if (image.width !== width || image.height !== height) {
        canvas.width = image.width;
        canvas.height = image.height;
      }
      canvas.getContext('2d', { willReadFrequently: true })?.putImageData(image, 0, 0);
      keepMoving(canvas, image);
    },
    () => undefined,
  );
  return canvas;
}

const nameOfButton = (button: Element): string =>
  button.getAttribute('aria-label') ?? button.textContent ?? '';

/** A line under a name, with a class to colour it by. */
export interface Detail {
  words: string;
  as: 'todo' | 'taken' | 'taken short' | 'warning' | 'news-line' | 'owned';
  picture?: HTMLElement | undefined;
}

/**
 * One thing in a list. Every row of a list has the same height and columns:
 * what does not fit in three lines is read by pressing the words, which shows
 * the whole of it with its buttons in the foot. So put first what matters most.
 */
export interface Row extends Named {
  /** Tells it from others with the same name. */
  key?: string;
  picture?: HTMLElement | undefined;
  name: string;
  /** At the right end: a price, a weight, how many. */
  count?: string | HTMLElement | undefined;
  details?: readonly (string | Detail)[];
  /** Always whole at the foot of the words, however many of those there are: what something pays. */
  tail?: HTMLElement;
  /** Beside the words, at the right edge, at most three: the last is under the last of the rows above. */
  buttons?: readonly HTMLElement[];
  /** Only where the whole of the row is shown: for what is seldom wanted and never by accident. */
  more?: readonly HTMLElement[];
  /** On a line of their own under the words, for several amounts to choose from. */
  packs?: readonly HTMLElement[];
  /** Something the player cannot have yet, or is done with. */
  locked?: boolean;
  /** Had already, and of no more use here: it is grey. */
  spent?: boolean;
  /** What pressing the words does, in place of showing the whole. */
  press?: () => void;
  /** For what cannot be pressed now, where `press` is what the row is for. */
  off?: boolean;
  className?: string;
  /** How it looks as a picture among others, on a page that is a `grid`. */
  cell?: Cell;
  /** The rest of it, made only for the one that is chosen: a bag may hold 150 fish, each with its buttons. */
  tell?: () => Pick<Row, 'count' | 'details' | 'buttons'>;
  /** Something to choose with it, such as the bait for a trap, over its words beside the cells. */
  extra?: readonly HTMLElement[];
}

/** The row with the name of what it is about in the colour of its tier. */
export const ofThing = (kind: ThingKind, id: string, row: Row): Row => ({
  ...row,
  thing: { kind, id },
});

/** What a list panel shows: a page whose body may hold rows. */
export interface ListPage extends Omit<Laid, 'body' | 'news' | 'foot'> {
  body: readonly (Row | HTMLElement)[];
  /** The foot, without which there is only a button to close it. */
  foot?: readonly HTMLElement[];
  /** Buttons side by side for which the rows keep room, where that differs between moments of one tab. */
  sides?: 0 | 1 | 2 | 3 | 4;
  /** Lines of words to a row: three, or fewer where no row has that much to say. */
  lines?: 1 | 2 | 4 | 5;
  /** The rows keep a line for `packs`, also while none has any. */
  packed?: boolean;
  /**
   * The rows are cells, side by side, and the one chosen stands beside them
   * with all its words and buttons, in a place that is always there.
   */
  grid?: {
    /** Buttons over the cells that choose which are shown, and in what order. */
    filters?: readonly HTMLElement[];
    /** The one chosen as the page opens, by its key. The first without it. */
    start?: string | undefined;
  };
}

/** After a thing has gone and the next stands in its place, this long nothing is done to that one: milliseconds. */
const UNREAD = 350;
/** Text above this, in CSS pixels, leaves no room for a large picture over the words. */
const LARGE_TEXT = 30;
/** Whether the thing chosen has a tall place beside the cells, as on a computer, and small enough letters. */
const isRoomy = (): boolean =>
  window.matchMedia('(min-aspect-ratio: 1 / 1)').matches &&
  Number.parseFloat(document.documentElement.style.getPropertyValue('--text')) <= LARGE_TEXT;
const keyOf = (row: Row): string => row.key ?? row.name;

/** A question waiting for yes or no before something goes ahead. */
interface Asking {
  question: string;
  yes: () => void;
}

const isRow = (one: Row | HTMLElement): one is Row => !(one instanceof HTMLElement);

const pixels = (element: HTMLElement | undefined, side: 'width' | 'height'): number =>
  Number.parseFloat(element?.style[side] ?? '') || 0;

/**
 * A window that lists things with buttons beside them: the bag and the shops,
 * and the tanks of an aquarium hall. Nothing is decided in one: each button
 * asks the room, and the page is drawn again from what the room sends back.
 */
export abstract class ListPanel extends GameWindow {
  /** A short line, such as what a sale brought or why something was refused. */
  protected note = '';
  protected asking: Asking | undefined;
  /** The page last drawn, so that drawing it again keeps its place in the list. */
  private drawn: string | undefined;
  /** The row whose whole text is shown in place of the list, and where the list was. */
  private reading: { key: string; page: string; scrolled: number } | undefined;

  /** The cells of each page, kept from one opening to the next. */
  private readonly grids = new Map<string, ThingGrid>();
  /** The cell chosen on each page, and which one it was in the order of the page. */
  private readonly picked = new Map<string, { key: string; at: number }>();
  /** The place beside the cells, and since when it shows what nobody chose. */
  private readonly thing = document.createElement('div');
  private movedOn = Number.NEGATIVE_INFINITY;
  private shownRows: readonly Row[] = [];

  constructor(id: string, size: WindowSize = 'tall') {
    super(id, size);
    this.element.classList.add('list-panel');
    this.thing.className = 'thing';
    this.thing.addEventListener(
      'click',
      (event) => {
        // The second of two quick presses would sell the fish after the one that was meant.
        if (event.detail > 0 && performance.now() - this.movedOn < UNREAD) event.stopPropagation();
      },
      true,
    );
  }

  /** What scrolls now: the cells, where a page has them. */
  protected override get rolls(): HTMLElement {
    return this.scroller.querySelector<HTMLElement>(':scope > .grid') ?? this.scroller;
  }

  /** Chooses a cell of a page, by its key, before the page is shown or while it is. */
  protected chooseCell(page: string, key: string): void {
    this.picked.set(page, { key, at: 0 });
  }

  /** Has a page begin with its own first choice again. */
  protected chooseNoCell(page: string): void {
    this.picked.delete(page);
  }

  /** What there is to show now. */
  protected abstract draw(): ListPage;
  /** Names what is listed now, such as the tab in hand. */
  protected abstract get page(): string;
  /** The coins the player has to spend. */
  protected abstract get purse(): number;

  close(): void {
    this.element.hidden = true;
  }

  protected override key(event: KeyboardEvent): void {
    if (event.key === 'Escape' && this.reading) this.stopReading();
    else super.key(event);
  }

  /** Shows a short line, such as what a sale brought or why it was refused. */
  say(words: string): void {
    this.note = words;
    this.refresh();
  }

  /** Re-draws, as after the rod in hand changes. */
  refresh(): void {
    if (this.isOpen) this.render();
  }

  /** Opens it afresh, at the top of its list. */
  protected show(): void {
    this.fromTop();
    this.note = '';
    this.asking = undefined;
    this.element.hidden = false;
    this.render();
    const grid = this.scroller.classList.contains('split') && this.grids.get(this.page);
    if (grid) {
      grid.focus();
      grid.reveal();
    } else this.panel.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus();
  }

  /** The next drawing starts at the top of the list. */
  protected fromTop(): void {
    this.drawn = undefined;
    this.reading = undefined;
  }

  protected render(): void {
    // Drawing the panel again must not lose the place in a long list, nor the
    // button a keyboard was on.
    const { page } = this;
    if (this.reading && this.reading.page !== page) this.reading = undefined;
    const scrolled = this.drawn === page ? this.rolls.scrollTop : 0;
    const active = this.panel.contains(document.activeElement) ? document.activeElement : null;
    const focused = active && active !== this.panel && nameOfButton(active);
    const wasOnCell = active?.classList.contains('thing-cell') === true;
    this.lay(this.draw());
    this.drawn = page;
    this.rolls.scrollTop = scrolled;
    if (!focused || this.asking) return;
    // A field that is still there is still being typed in.
    if (active instanceof HTMLInputElement && active.isConnected) {
      active.focus({ preventScroll: true });
      return;
    }
    if (wasOnCell && this.scroller.classList.contains('split')) {
      this.grids.get(page)?.focus();
      return;
    }
    const buttons = [...this.panel.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')];
    const same = buttons.find((button) => nameOfButton(button) === focused) ?? buttons.at(-1);
    same?.focus({ preventScroll: true });
  }

  /** Puts a page in its places: as it is, or the question that waits, or one row of it in full. */
  private lay(page: ListPage): void {
    const { body, foot = [this.closing()] } = page;
    const rows = body.filter(isRow);
    this.setColumns(rows, page);
    const news = this.note;
    const isGrid = page.grid !== undefined && !this.asking;
    this.scroller.classList.toggle('split', isGrid);
    if (this.asking) {
      this.put({ ...page, ...this.question(this.asking) });
      this.panel.querySelector<HTMLElement>(':scope > .actions > .go')?.focus();
      return;
    }
    if (isGrid) {
      this.put({ ...page, news, body: this.split(page, rows), foot });
      return;
    }
    const read = rows.find((row) => (row.key ?? row.name) === this.reading?.key);
    if (this.reading && !read) this.reading = undefined;
    if (read) {
      const back = this.button('Back', () => this.stopReading());
      this.put({
        ...page,
        beside: undefined,
        news,
        body: [this.whole(read)],
        foot: [back, ...(read.more ?? []), ...(read.buttons ?? [])],
      });
      return;
    }
    this.put({
      ...page,
      news,
      body: body.map((one) => (isRow(one) ? this.rowOf(one) : one)),
      foot,
    });
  }

  /** Asks yes or no before doing something. */
  protected ask(question: string, yes: () => void): void {
    this.asking = { question, yes };
    this.render();
  }

  /** The question that waits in place of the list, with its two buttons in the foot. */
  private question({ question, yes }: Asking): Pick<Laid, 'body' | 'foot' | 'news' | 'hint'> {
    const answer = (then?: () => void) => (): void => {
      this.asking = undefined;
      then?.();
      this.render();
    };
    return {
      body: [this.text(question, 'warning')],
      foot: [this.button('No', answer()), this.goButton('Yes', answer(yes))],
      news: '',
      hint: '',
    };
  }

  // -------------------------------------------------------------------- the cells

  /** The filters, the cells and the place beside them. */
  private split(page: ListPage, rows: readonly Row[]): HTMLElement[] {
    const { page: name } = this;
    let grid = this.grids.get(name);
    if (!grid) {
      grid = new ThingGrid(
        (key) => this.chose(key),
        () => this.thing.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus(),
      );
      this.grids.set(name, grid);
    }
    this.shownRows = rows;
    const buttons = page.sides ?? Math.max(1, ...rows.map(countButtons));
    this.scroller.style.setProperty('--does', `${Math.max(1, buttons)}`);
    this.scroller.classList.toggle('many', buttons > 2);
    this.scroller.classList.toggle('roomy', isRoomy());
    this.element.style.setProperty('--cell-picture', `${CELL_PICTURE * pictureScale()}px`);
    const chosen = this.chosenOf(rows, page.grid?.start);
    grid.show(page.body, chosen && keyOf(chosen), page.title);
    this.showThing(chosen);
    const { filters } = page.grid ?? {};
    const bar = document.createElement('div');
    bar.className = 'filters';
    bar.append(...(filters ?? []));
    return [...(filters ? [bar] : []), grid.element, this.thing];
  }

  /** The key of the thing that is chosen on this page. */
  protected get chosenKey(): string | undefined {
    return this.picked.get(this.page)?.key;
  }

  /** The row chosen: the same as before, or whatever stands where it stood. */
  private chosenOf(rows: readonly Row[], start: string | undefined): Row | undefined {
    const before = this.picked.get(this.page);
    const has = (key: string | undefined): number => rows.findIndex((row) => keyOf(row) === key);
    let at = has(before?.key);
    if (at < 0) {
      at = before ? Math.min(before.at, rows.length - 1) : Math.max(0, has(start));
      if (before && rows.length > 0) this.movedOn = performance.now();
    }
    const row = rows[at];
    if (row) this.picked.set(this.page, { key: keyOf(row), at });
    return row;
  }

  /** A cell was pressed. Only the place beside the cells changes. */
  private chose(key: string): void {
    const at = this.shownRows.findIndex((row) => keyOf(row) === key);
    this.picked.set(this.page, { key, at });
    this.movedOn = Number.NEGATIVE_INFINITY;
    this.grids.get(this.page)?.mark(key);
    this.showThing(this.shownRows[at]);
  }

  /** All there is to say of one thing, and what can be done with it. */
  private showThing(chosen: Row | undefined): void {
    const row = chosen && { ...chosen, ...chosen.tell?.() };
    const does = document.createElement('div');
    does.className = 'does';
    const told = document.createElement('div');
    told.className = 'told';
    if (row) {
      const { count, extra = [], buttons = [], more = [], packs = [] } = row;
      told.append(this.linesOf(row), ...extra);
      if (count !== undefined) told.querySelector('.name')?.after(countOf(row));
      does.append(...more, ...packs, ...buttons);
    }
    this.thing.classList.toggle('locked', row?.locked === true);
    this.thing.classList.toggle('spent', row?.spent === true);
    this.thing.replaceChildren(place(row?.cell?.draw?.(isRoomy())), told, does);
  }

  // --------------------------------------------------------------------- the rows

  /** Shows all there is to say of a row, in place of the list. */
  private read(row: Row): void {
    this.reading = {
      key: row.key ?? row.name,
      page: this.page,
      scrolled: this.scroller.scrollTop,
    };
    this.note = '';
    this.render();
    this.scroller.scrollTop = 0;
  }

  private stopReading(): void {
    const scrolled = this.reading?.scrolled ?? 0;
    this.reading = undefined;
    this.note = '';
    this.render();
    this.scroller.scrollTop = scrolled;
  }

  /** The columns, for the list as a whole: as wide as the widest picture and the most buttons need. */
  private setColumns(rows: readonly Row[], page: ListPage): void {
    const { scroller: list } = this;
    const most = (of: (row: Row) => number): number => Math.max(0, ...rows.map(of));
    // Rounded up, so that the column is the same for pictures nearly of one size.
    const wide = Math.ceil(most(({ picture }) => pixels(picture, 'width')) / 12) * 12;
    const high = most(({ picture }) => pixels(picture, 'height'));
    const buttons = page.sides ?? most((row) => row.buttons?.length ?? 0);
    const hasSide = buttons > 0 || rows.some(({ count }) => count !== undefined);
    list.classList.toggle('pictures', wide > 0);
    list.classList.toggle('sides', hasSide);
    list.classList.toggle('close', buttons > 1);
    list.classList.toggle(
      'tailed',
      rows.some(({ tail }) => tail !== undefined),
    );
    list.classList.toggle('packed', page.packed ?? rows.some(({ packs }) => packs !== undefined));
    list.style.setProperty('--row-lines', `${page.lines ?? 3}`);
    list.style.setProperty('--picture', `${wide}px`);
    list.style.setProperty('--picture-high', `${high}px`);
    list.style.setProperty(
      '--packs',
      `${Math.max(
        1,
        most((row) => row.packs?.length ?? 0),
      )}`,
    );
    list.style.setProperty('--buttons', `${Math.max(1, buttons)}`);
    list.style.setProperty('--side', SIDES[Math.min(3, buttons)] ?? SIDES[1]);
  }

  /** A row as it stands in the list. */
  private rowOf(row: Row): HTMLElement {
    const { scroller: list } = this;
    const box = document.createElement('div');
    box.className = `item${row.locked ? ' locked' : ''}${row.spent ? ' spent' : ''}${row.className ? ` ${row.className}` : ''}`;
    if (list.classList.contains('pictures')) box.append(place(row.picture));
    const words = this.button('', row.press ?? (() => this.read(row)));
    words.className = 'words';
    words.disabled = row.off === true;
    words.append(this.linesOf(row));
    box.append(words);
    if (list.classList.contains('sides')) {
      const side = document.createElement('div');
      side.className = 'side';
      const does = document.createElement('div');
      does.className = 'does';
      does.append(...(row.buttons ?? []));
      side.append(countOf(row), ...(row.buttons?.length ? [does] : []));
      box.append(side);
    }
    if (row.tail) box.append(row.tail);
    if (row.packs) box.append(this.packs(...row.packs));
    return box;
  }

  /** All of a row: its picture, its name, every line whole and its amounts to choose from. */
  private whole(row: Row): HTMLElement {
    const box = document.createElement('div');
    box.className = 'whole';
    if (row.picture) box.append(place(row.picture));
    const lines = this.linesOf(row);
    box.append(lines);
    if (row.count !== undefined) lines.querySelector('.name')?.after(countOf(row));
    if (row.tail) box.append(row.tail);
    if (row.packs) box.append(this.packs(...row.packs));
    return box;
  }

  private linesOf(row: Row): HTMLElement {
    const { name, details = [] } = row;
    const lines = document.createElement('span');
    lines.className = 'lines';
    const title = document.createElement('span');
    title.className = 'name';
    title.textContent = name;
    rate(title, tierOf(row));
    lines.append(
      title,
      ...details.map((one) => {
        const line = document.createElement('span');
        line.className = typeof one === 'string' ? 'detail' : one.as;
        if (typeof one === 'string') line.textContent = one;
        else line.append(...(one.picture ? [one.picture] : []), one.words);
        return line;
      }),
    );
    return lines;
  }

  // --------------------------------------------------------------------- pieces

  /** Tabs that turn a page of this panel, with nothing left of the page before. */
  protected turns<T extends string>(
    all: readonly TabLook<T>[],
    chosen: T | undefined,
    choose: (id: T) => void,
  ): HTMLElement[] {
    return this.tabs(all, chosen, (id) => {
      choose(id);
      this.asking = undefined;
      this.reading = undefined;
      this.note = '';
      this.render();
    });
  }

  /** The name of a part of the list, over its rows. */
  protected group(words: string): HTMLElement {
    const line = document.createElement('h2');
    line.className = 'group';
    line.textContent = words;
    return line;
  }

  /** The button that takes something up, or says it is in use. */
  protected useButton(name: string, inUse: boolean, use: () => void): HTMLButtonElement {
    const button = this.button(inUse ? 'In use' : 'Use', use);
    button.disabled = inUse;
    button.setAttribute('aria-label', inUse ? `${name} in use` : `Use ${name}`);
    return button;
  }

  protected buyButton(
    label: string,
    name: string,
    price: number,
    buy: () => void,
  ): HTMLButtonElement {
    const button = this.button(label, buy);
    const short = price - this.purse;
    button.disabled = short > 0;
    if (short > 0) button.title = `${coins(short)} more needed`;
    button.setAttribute('aria-label', `Buy ${name} for ${coins(price)}`);
    return button;
  }

  /** A small picture drawn in letters, at the screen's own pixels. */
  protected iconPicture(
    sprite: Sprite | undefined,
    colors: readonly string[] = GEAR_COLORS,
    scale = ICON_SCALE,
  ): HTMLCanvasElement | undefined {
    if (!sprite) return undefined;
    const canvas = spriteCanvas(sprite, colors, scale);
    canvas.className = 'picture';
    return canvas;
  }

  /** A canvas for a small picture that is still being drawn. */
  protected modelPicture = modelPicture;

  /** How a cell draws a model's picture, and twice as large beside the cells. */
  protected modelCell(
    picture: () => Promise<ImageData | undefined>,
    shape: { width: number; height: number },
  ): NonNullable<Cell['draw']> {
    return (isBig) => this.modelPicture(picture(), shape, pictureScale() * (isBig ? 2 : 1));
  }

  /** The foot of a cell for something to buy. */
  protected priced(price: number): Pick<Cell, 'price'> {
    return { price: { coins: price, short: price > this.purse } };
  }

  /** Buttons one under another across the list, for things to do that need a few words each. */
  protected choicesOf(...buttons: readonly HTMLElement[]): HTMLElement {
    const box = document.createElement('div');
    box.className = 'choices';
    box.append(...buttons);
    return box;
  }

  /** Buttons side by side, each as wide as the others. */
  protected packs(...buttons: readonly HTMLElement[]): HTMLElement {
    const box = document.createElement('div');
    box.className = 'packs';
    box.append(...buttons);
    return box;
  }
}

const countButtons = ({ buttons = [], more = [], packs = [] }: Row): number =>
  buttons.length + more.length + packs.length;

/** The place of a picture, kept also for a row that has none. */
function place(picture: HTMLElement | undefined): HTMLElement {
  const box = document.createElement('div');
  box.className = 'place';
  if (picture) box.append(picture);
  return box;
}

function countOf({ count }: Row): HTMLElement {
  const box = document.createElement('div');
  box.className = count === OWNED ? 'count owned' : 'count';
  if (count !== undefined) box.append(count);
  return box;
}
