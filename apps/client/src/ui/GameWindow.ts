import { iconButton } from './buttonIcons';
import { drawnWith, GEAR_COLORS } from './gearIcons';
import { coin } from './icons';
import { PALETTE } from './palette';
import { paint, type Sprite } from './pixelArt';
import { TAB_PICTURES, type TabPicture } from './tabPictures';
import { tabsAcross } from './tabsAcross';
import { Held, windowKey } from './windowKeys';
import './windows.css';
import './panels.css';

/**
 * The four sizes a window can have, whatever it shows (`windows.css`).
 * `half` leaves the world in sight beside or above it, for what is watched
 * while it is open. `tall` is for lists: a phone gives it the whole screen.
 * `wide` is for what is looked at closely, such as the book. `whole` is the map's
 * alone, and leaves only a rim of the world.
 */
export type WindowSize = 'half' | 'tall' | 'wide' | 'whole';

/**
 * What a page of a window shows. Each part goes to a place of its own that is
 * the same on every page, so nothing moves when a page is turned.
 */
export interface Page {
  /** The name of the page: that of the chosen tab, where there are tabs. */
  title: string;
  /** Quietly after it: whose window it is, such as "Tackle shop" after "Rods". */
  of?: string | undefined;
  /** A face, before the title and the line under it, in a window that keeps `faces`. */
  face?: HTMLElement | undefined;
  /** One button at the right end of the title. */
  beside?: HTMLElement | undefined;
  tabs?: readonly HTMLElement[] | undefined;
  /** One line under the tabs, such as how full a bag is. */
  line?: string | undefined;
  /** What the player has to spend, at the right end of that line. */
  purse?: number | undefined;
  /** Something over the list that is not scrolled away. */
  pinned?: HTMLElement | undefined;
  /** What the window is about. It gets all the room that is left, and scrolls. */
  body: readonly HTMLElement[];
  /** Answers to choose from, one under another, always in sight. */
  choices?: readonly HTMLElement[] | undefined;
  /** What has just happened. In its absence `hint` stands in the same place. */
  news?: string | undefined;
  hint?: string | undefined;
  /** The buttons along the foot, at most four, each as wide as the others. With none it takes no room. */
  foot?: readonly HTMLElement[] | undefined;
  /**
   * What the X at the top right is called where it does more than shut the window, and whether it
   * can be pressed. `false` where a button must be, such as before one has a character.
   */
  cross?: { name?: string; disabled?: boolean } | false | undefined;
}

/**
 * Which places a window keeps, also on pages that have nothing for them. It
 * must not change while the window is open. The title, the list and the foot
 * are always there.
 */
export interface Kept {
  tabs?: boolean;
  line?: boolean;
  /** Room for a face at the left of the title. */
  face?: boolean;
  /** How high the pinned part is, as a CSS length. */
  pinned?: string;
  /** Lines of text kept for news and hints. */
  news?: 0 | 1 | 2;
}

/** A tab: its picture says what it is, and its name is the title of its page. */
export interface TabLook<T extends string> {
  id: T;
  name: string;
  picture: TabPicture;
  /** How many wait there, or `true` for a mark with no number. */
  waiting?: number | boolean | undefined;
}

/** Screen pixels, in CSS terms, to each pixel of a tab's picture. */
const TAB_SCALE = 2;
/** As many tabs as fit in a row, on a phone and in a window as wide as `wide` is on a computer. */
const ACROSS = { phone: 8, wide: 16 } as const;

/** Paints a sprite at the screen's own pixels. */
export function spriteCanvas(
  sprite: Sprite,
  colors: readonly string[],
  scale: number,
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const ratio = window.devicePixelRatio;
  paint(canvas, sprite, colors, Math.max(1, Math.round(scale * ratio)), ratio);
  return canvas;
}

export const tabCanvas = (picture: TabPicture): HTMLCanvasElement =>
  spriteCanvas(drawnWith(TAB_PICTURES[picture], 'k'), GEAR_COLORS, TAB_SCALE);

const make = <K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
): HTMLElementTagNameMap[K] => {
  const element = document.createElement(tag);
  element.className = className;
  return element;
};

/** A number of coins, with a coin in place of the word. */
export function coinCount(amount: number): HTMLElement {
  const box = make('span', 'coins');
  box.append(spriteCanvas(coin(), PALETTE, TAB_SCALE), amount.toLocaleString('en-GB'));
  box.setAttribute('role', 'img');
  box.setAttribute('aria-label', `${amount.toLocaleString('en-GB')} coins`);
  return box;
}

/**
 * A window over the game: a title, tabs, a list and a foot of buttons, each
 * always at the same place, in one of three sizes, and shut by an X at its top
 * right. Whoever builds one hands
 * `put` a page and never adds to the panel by itself. How to use it is in
 * `docs/architecture.md`, "Windows".
 */
export abstract class GameWindow {
  readonly element = document.createElement('div');
  protected readonly panel = make('div', 'panel');
  private readonly parts = {
    face: make('div', 'face'),
    title: document.createElement('h1'),
    of: make('p', 'of'),
    beside: make('div', 'beside'),
    tabs: make('div', 'tabs'),
    line: make('div', 'line'),
    pinned: make('div', 'pinned'),
    choices: make('div', 'choices'),
    news: make('p', 'news'),
    foot: make('div', 'actions'),
  };
  /** The X. It comes last among the buttons, so that opening a window gives the keys to what it is for. */
  protected readonly cross = iconButton('shut', 'Close', () => this.shut());
  /** What scrolls. */
  protected readonly scroller = make('div', 'list');

  constructor(id: string, size: WindowSize) {
    this.element.id = id;
    this.element.className = 'screen';
    this.element.hidden = true;
    this.size = size;
    const { panel, parts } = this;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    // A click on its words leaves the keys here, so that Escape still shuts it.
    panel.tabIndex = -1;
    parts.tabs.setAttribute('role', 'tablist');
    parts.news.setAttribute('role', 'status');
    const top = make('div', 'top');
    top.append(parts.title, parts.of, parts.beside);
    panel.append(
      parts.face,
      top,
      parts.tabs,
      parts.line,
      parts.pinned,
      this.scroller,
      parts.choices,
      parts.news,
      parts.foot,
      this.cross,
    );
    this.cross.classList.add('cross');
    this.element.append(panel);
    // Keys pressed here are for the window, not for walking or fishing.
    for (const type of ['keydown', 'keyup'] as const) {
      this.element.addEventListener(type, (event) => {
        event.stopPropagation();
        if (type !== 'keydown') return;
        if (!windowKey(event, panel, this.rolls)) this.key(event);
      });
    }
    // Once it has opened, unless it gave them to something in it, the keys are the window's own.
    new MutationObserver(() => {
      if (this.isOpen && !panel.contains(document.activeElement)) {
        panel.focus({ preventScroll: true });
      }
    }).observe(this.element, { attributes: true, attributeFilter: ['hidden'] });
  }

  /** A window that opens for different things may take another size for each, before it is shown. */
  protected set size(size: WindowSize) {
    this.element.dataset.size = size;
  }

  /** The places this window keeps. */
  protected get kept(): Kept {
    return {};
  }

  get isOpen(): boolean {
    return !this.element.hidden;
  }

  abstract close(): void;

  /** The X was pressed. A window that must undo something then does it here. */
  protected shut(): void {
    this.close();
  }

  /** What the arrow keys roll. */
  protected get rolls(): HTMLElement {
    return this.scroller;
  }

  protected key(event: KeyboardEvent): void {
    if (event.key === 'Escape') this.close();
  }

  /** Lays a page out. What a place shows is changed, and never where it is. */
  protected put(page: Page): void {
    const { kept } = this;
    const held = new Held(this.panel);
    const { face, title, of, beside, tabs, line, pinned, choices, news, foot } = this.parts;
    this.panel.setAttribute('aria-label', page.of ? `${page.title}, ${page.of}` : page.title);
    face.hidden = !kept.face;
    face.replaceChildren(...(page.face ? [page.face] : []));
    title.textContent = page.title;
    title.title = page.title;
    of.textContent = page.of ?? '';
    beside.replaceChildren(...(page.beside ? [page.beside] : []));

    const count = page.tabs?.length ?? 0;
    tabs.hidden = !kept.tabs;
    tabs.replaceChildren(...(page.tabs ?? []));
    if (count > 0) {
      tabs.style.setProperty('--across', `${tabsAcross(count, ACROSS.phone)}`);
      tabs.style.setProperty('--across-wide', `${tabsAcross(count, ACROSS.wide)}`);
    }

    line.hidden = !kept.line;
    const words = make('p', 'summary');
    words.textContent = page.line ?? '';
    line.replaceChildren(words, ...(page.purse === undefined ? [] : [coinCount(page.purse)]));

    pinned.hidden = !kept.pinned;
    pinned.style.height = kept.pinned ?? '';
    pinned.replaceChildren(...(page.pinned ? [page.pinned] : []));
    this.scroller.replaceChildren(...page.body);
    choices.hidden = !page.choices?.length;
    choices.replaceChildren(...(page.choices ?? []));

    const { news: lines = 2 } = kept;
    news.hidden = lines === 0;
    news.style.setProperty('--lines', `${lines}`);
    news.textContent = page.news || page.hint || '';
    news.classList.toggle('hint', !page.news);
    foot.hidden = !page.foot?.length;
    foot.replaceChildren(...(page.foot ?? []));
    const { name = 'Close', disabled = false } = page.cross || {};
    this.cross.hidden = page.cross === false;
    this.cross.setAttribute('aria-label', name);
    this.cross.title = name;
    this.cross.disabled = disabled;
    held.giveBack();
  }

  /** Writes the title afresh, and what stands quietly after it. */
  protected titled(title: string, of = ''): void {
    if (this.parts.title.textContent !== title) {
      this.parts.title.textContent = title;
      this.parts.title.title = title;
      this.panel.setAttribute('aria-label', title);
    }
    if (this.parts.of.textContent !== of) this.parts.of.textContent = of;
  }

  /** Writes the line under the tabs afresh, and leaves the rest as it is: for while something is typed. */
  protected set lineWords(words: string) {
    const summary = this.parts.line.querySelector('.summary');
    if (summary) summary.textContent = words;
  }

  /** The same for the news. */
  protected set newsWords(words: string) {
    this.parts.news.textContent = words;
    this.parts.news.classList.toggle('hint', words === '');
  }

  // ------------------------------------------------------------------- pieces

  /** The tabs of a page, for its `tabs`. */
  protected tabs<T extends string>(
    all: readonly TabLook<T>[],
    chosen: T | undefined,
    choose: (id: T) => void,
  ): HTMLElement[] {
    return all.map(({ id, name, picture, waiting }) => {
      const tab = this.button('', () => choose(id));
      tab.className = 'tab';
      tab.append(tabCanvas(picture));
      const isCount = typeof waiting === 'number' && waiting > 0;
      if (isCount || waiting === true) {
        const mark = make('i', 'waiting');
        mark.textContent = isCount ? `${waiting}` : '';
        tab.append(mark);
      }
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-selected', String(id === chosen));
      tab.setAttribute('aria-label', isCount ? `${name}, ${waiting} waiting` : name);
      tab.title = name;
      return tab;
    });
  }

  protected button(text: string, onPress: () => void): HTMLButtonElement {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = text;
    button.addEventListener('click', onPress);
    return button;
  }

  /** The main button of a page or a row. */
  protected goButton(text: string, onPress: () => void): HTMLButtonElement {
    const button = this.button(text, onPress);
    button.className = 'go';
    return button;
  }

  /** A button that is only its picture in a row, and has its words beside it wherever there is room. */
  protected pictureButton(
    picture: TabPicture,
    words: string,
    onPress: () => void,
  ): HTMLButtonElement {
    const button = this.button('', onPress);
    const said = document.createElement('span');
    said.textContent = words;
    button.className = 'pictured';
    button.append(tabCanvas(picture), said);
    button.title = words;
    return button;
  }

  protected text(words: string, className?: string): HTMLParagraphElement {
    const line = document.createElement('p');
    line.textContent = words;
    if (className) line.className = className;
    return line;
  }

  /** Between two arrows: one of several to choose from. */
  protected stepper(
    shown: string,
    labels: { before: string; after: string },
    step: (by: 1 | -1) => void,
    can: { before?: boolean; after?: boolean } = {},
  ): HTMLElement {
    const arrow = (by: 1 | -1, words: string, enabled: boolean): HTMLButtonElement => {
      const button = this.button(by < 0 ? '<' : '>', () => step(by));
      button.setAttribute('aria-label', words);
      button.disabled = !enabled;
      return button;
    };
    const box = make('div', 'stepper');
    const words = this.text(shown);
    words.setAttribute('aria-live', 'polite');
    box.append(
      arrow(-1, labels.before, can.before ?? true),
      words,
      arrow(1, labels.after, can.after ?? true),
    );
    return box;
  }
}
