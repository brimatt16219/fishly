import { GEAR_COLORS } from './gearIcons';
import { paint, type Sprite } from './pixelArt';

/** A space that no line is broken at. */
export const KEPT_SPACE = '\u00a0';

export function coins(amount: number): string {
  return `${amount.toLocaleString('en-GB')}${KEPT_SPACE}${amount === 1 ? 'coin' : 'coins'}`;
}

/** The same for a small picture drawn in letters (`gearIcons.ts`). */
const ICON_SCALE = 3;

/** Screen pixels, in CSS terms, to each pixel of a model's or a fish's picture. */
const PICTURE_SCALE = 2;

const nameOfButton = (button: Element): string =>
  button.getAttribute('aria-label') ?? button.textContent ?? '';

/** A question waiting for yes or no before something goes ahead. */
interface Asking {
  question: string;
  yes: () => void;
}

/**
 * A panel that lists things with buttons beside them: the bag and the shops,
 * and the tanks of an aquarium hall. Nothing is decided in one: each button
 * asks the room, and the panel is drawn again from what the room sends back.
 */
export abstract class ListPanel {
  readonly element = document.createElement('div');
  protected readonly panel = document.createElement('div');
  /** A short line, such as what a sale brought or why something was refused. */
  protected note = '';
  protected asking: Asking | undefined;
  /** The page last drawn, so that drawing it again keeps its place in the list. */
  private drawn: string | undefined;

  constructor(id: string) {
    this.element.id = id;
    this.element.className = 'screen list-panel';
    this.element.hidden = true;
    this.panel.className = 'panel';
    this.panel.setAttribute('role', 'dialog');
    this.element.append(this.panel);
    // Keys pressed here are for the panel, not for walking or fishing.
    for (const type of ['keydown', 'keyup'] as const) {
      this.element.addEventListener(type, (event) => {
        event.stopPropagation();
        if (type === 'keydown' && event.key === 'Escape') this.close();
      });
    }
  }

  /** Fills the empty panel. */
  protected abstract draw(): void;
  /** Names what is listed now, such as the tab in hand. */
  protected abstract get page(): string;
  /** The coins the player has to spend. */
  protected abstract get purse(): number;

  get isOpen(): boolean {
    return !this.element.hidden;
  }

  close(): void {
    this.element.hidden = true;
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
    this.panel.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus();
  }

  /** The next drawing starts at the top of the list. */
  protected fromTop(): void {
    this.drawn = undefined;
  }

  protected render(): void {
    // Drawing the panel again must not lose the place in a long list, nor the
    // button a keyboard was on.
    const { page } = this;
    const scrolled = this.drawn === page ? (this.panel.querySelector('.list')?.scrollTop ?? 0) : 0;
    const active = this.panel.contains(document.activeElement) ? document.activeElement : null;
    const focused = active && nameOfButton(active);
    this.panel.replaceChildren();
    this.draw();
    this.drawn = page;
    const list = this.panel.querySelector('.list');
    if (list) list.scrollTop = scrolled;
    if (!focused || this.asking) return;
    const buttons = [...this.panel.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')];
    const same = buttons.find((button) => nameOfButton(button) === focused) ?? buttons.at(-1);
    same?.focus({ preventScroll: true });
  }

  /** Asks yes or no before doing something. */
  protected ask(question: string, yes: () => void): void {
    this.asking = { question, yes };
    this.render();
  }

  /** The question that is waiting, with its two buttons. */
  protected drawAsking({ question, yes }: Asking): void {
    const no = this.button('No', () => {
      this.asking = undefined;
      this.render();
    });
    const sure = this.button('Yes', () => {
      this.asking = undefined;
      yes();
      this.render();
    });
    sure.className = 'go';
    this.panel.append(this.text(question, 'warning'), this.actions(no, sure));
    sure.focus();
  }

  /** The panel's title, with room beside it for a button. A screen reader calls the panel by it. */
  protected heading(words: string): HTMLElement {
    this.panel.setAttribute('aria-label', words);
    const title = document.createElement('h1');
    title.textContent = words;
    const top = document.createElement('div');
    top.className = 'top';
    top.append(title);
    return top;
  }

  protected tabs<T extends string>(
    ids: readonly T[],
    names: Readonly<Record<T, string>>,
    chosen: T,
    choose: (id: T) => void,
  ): HTMLElement {
    const tabs = document.createElement('div');
    tabs.className = 'tabs';
    tabs.setAttribute('role', 'tablist');
    for (const id of ids) {
      const tab = this.button(names[id], () => {
        choose(id);
        this.asking = undefined;
        this.note = '';
        this.render();
      });
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-selected', String(chosen === id));
      tabs.append(tab);
    }
    return tabs;
  }

  /** A row with a picture, a name, lines under it and buttons. */
  protected row(
    picture: HTMLElement | undefined,
    name: string,
    details: readonly string[],
    ...buttons: HTMLElement[]
  ): HTMLElement {
    const row = document.createElement('div');
    row.className = 'item';
    const words = document.createElement('div');
    words.className = 'words';
    words.append(this.text(name, 'name'), ...details.map((line) => this.text(line, 'detail')));
    row.append(...(picture ? [picture] : []), words, ...buttons);
    return row;
  }

  /** A row for something the player cannot have yet, and why. */
  protected lockedRow(
    picture: HTMLElement | undefined,
    name: string,
    details: readonly string[],
  ): HTMLElement {
    const row = this.row(picture, name, details);
    row.classList.add('locked');
    return row;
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
  ): HTMLCanvasElement | undefined {
    if (!sprite) return undefined;
    const canvas = document.createElement('canvas');
    canvas.className = 'picture';
    canvas.setAttribute('aria-hidden', 'true');
    const ratio = window.devicePixelRatio;
    paint(canvas, sprite, colors, Math.max(1, Math.round(ICON_SCALE * ratio)), ratio);
    return canvas;
  }

  /** A canvas for a small picture that is still being drawn. */
  protected modelPicture(
    picture: Promise<ImageData | undefined>,
    { width, height }: { width: number; height: number },
    scale = PICTURE_SCALE,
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
        canvas.getContext('2d')?.putImageData(image, 0, 0);
      },
      () => undefined,
    );
    return canvas;
  }

  protected actions(...buttons: HTMLButtonElement[]): HTMLElement {
    const box = document.createElement('div');
    box.className = 'actions';
    box.append(...buttons);
    return box;
  }

  protected listBox(): HTMLElement {
    const list = document.createElement('div');
    list.className = 'list';
    return list;
  }

  protected button(text: string, onPress: () => void): HTMLButtonElement {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = text;
    button.addEventListener('click', onPress);
    return button;
  }

  protected text(words: string, className?: string): HTMLParagraphElement {
    const line = document.createElement('p');
    line.textContent = words;
    if (className) line.className = className;
    return line;
  }
}
