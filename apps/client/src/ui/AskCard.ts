/** Something somebody asks of the player, with two answers. */
export interface Asked {
  words: string;
  yes: string;
  no: string;
  /** Seconds before it goes by itself, as an ask to trade does. Without it, it waits. */
  seconds?: number;
  answer: (yes: boolean) => void;
}

/**
 * A card at the top of the screen on which another player asks for something:
 * to be friends, to trade, to join a guild. Several wait their turn. It never
 * covers what the player is doing, and Escape is the quiet answer.
 */
export class AskCard {
  readonly element = document.createElement('div');
  private readonly words = document.createElement('p');
  private readonly yes = document.createElement('button');
  private readonly no = document.createElement('button');
  private readonly waiting: Asked[] = [];
  private showing: Asked | undefined;
  private timer: number | undefined;

  constructor() {
    this.element.id = 'ask';
    this.element.className = 'panel';
    this.element.hidden = true;
    this.element.setAttribute('role', 'alertdialog');
    this.element.setAttribute('aria-live', 'polite');
    this.yes.type = 'button';
    this.yes.className = 'go';
    this.no.type = 'button';
    this.yes.addEventListener('click', () => this.answer(true));
    this.no.addEventListener('click', () => this.answer(false));
    const buttons = document.createElement('div');
    buttons.className = 'actions';
    buttons.append(this.no, this.yes);
    this.element.append(this.words, buttons);
  }

  get isOpen(): boolean {
    return this.showing !== undefined;
  }

  ask(asked: Asked): void {
    this.waiting.push(asked);
    if (!this.showing) this.next();
  }

  /** Escape: the quiet answer. */
  dismiss(): void {
    if (this.showing) this.answer(false);
  }

  /** The connection went, and with it whoever asked. */
  clear(): void {
    this.waiting.length = 0;
    this.next();
  }

  private answer(yes: boolean): void {
    const { showing } = this;
    this.next();
    showing?.answer(yes);
  }

  private next(): void {
    window.clearTimeout(this.timer);
    this.showing = this.waiting.shift();
    this.element.hidden = !this.showing;
    if (!this.showing) return;
    const { words, yes, no, seconds } = this.showing;
    this.words.textContent = words;
    this.yes.textContent = yes;
    this.no.textContent = no;
    if (seconds !== undefined) this.timer = window.setTimeout(() => this.next(), seconds * 1000);
  }
}
