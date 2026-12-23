import { type Word, type WordFor, wordLines } from '@fishly/shared';

/** A moment as the player's own browser writes it: "Fri, 25 Dec, 14:30". */
export const moment = (at: number): string =>
  new Date(at).toLocaleString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });

/**
 * Something the owner of the game has said to this player: a warning, a
 * pause of chat, or a thing taken back. It shows by itself, one after
 * another, and only once: the button says that it was read.
 */
export class WordPanel {
  readonly element = document.createElement('div');
  private readonly panel = document.createElement('div');
  private readonly read: (id: string) => void;
  private showing: string | undefined;

  constructor(read: (id: string) => void) {
    this.read = read;
    this.element.id = 'word';
    this.element.className = 'screen';
    this.element.hidden = true;
    this.panel.className = 'panel';
    this.panel.setAttribute('role', 'alertdialog');
    this.panel.setAttribute('aria-labelledby', 'word-title');
    this.panel.setAttribute('aria-describedby', 'word-lines');
    this.element.append(this.panel);
    // Keys pressed here are for the panel, not for walking or fishing.
    for (const type of ['keydown', 'keyup'] as const) {
      this.element.addEventListener(type, (event) => event.stopPropagation());
    }
  }

  get isOpen(): boolean {
    return !this.element.hidden;
  }

  open(word: Word, about: WordFor): void {
    const { title, lines } = wordLines(word, about, moment);
    this.showing = word.id;
    const heading = document.createElement('h1');
    heading.id = 'word-title';
    heading.textContent = title;
    const said = document.createElement('div');
    said.id = 'word-lines';
    said.append(...lines.map(paragraph));
    const done = document.createElement('button');
    done.type = 'button';
    done.className = 'go';
    done.textContent = 'I have read this';
    done.addEventListener('click', () => this.close());
    const actions = document.createElement('div');
    actions.className = 'actions';
    actions.append(done);
    this.panel.replaceChildren(heading, said, actions);
    this.element.hidden = false;
    this.panel.scrollTop = 0;
    done.focus({ preventScroll: true });
  }

  close(): void {
    if (this.element.hidden) return;
    this.element.hidden = true;
    if (this.showing) this.read(this.showing);
    this.showing = undefined;
  }
}

export function paragraph(text: string): HTMLElement {
  const element = document.createElement('p');
  element.textContent = text;
  return element;
}
