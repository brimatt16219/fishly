import { type Word, type WordFor, wordLines } from '@fishly/shared';
import { GameWindow, type Kept } from '../ui/GameWindow';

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
export class WordPanel extends GameWindow {
  private readonly read: (id: string) => void;
  private showing: string | undefined;

  constructor(read: (id: string) => void) {
    super('word', 'half');
    this.read = read;
    this.panel.setAttribute('role', 'alertdialog');
    this.scroller.id = 'word-lines';
    this.panel.setAttribute('aria-describedby', 'word-lines');
  }

  protected override get kept(): Kept {
    return { news: 0 };
  }

  /** Escape does not shut it: the button says that it was read. */
  protected override key(): void {}

  open(word: Word, about: WordFor): void {
    const { title, lines } = wordLines(word, about, moment);
    this.showing = word.id;
    const done = this.goButton('I have read this', () => this.close());
    this.put({ title, body: lines.map((line) => this.text(line)), foot: [done], cross: false });
    this.element.hidden = false;
    this.scroller.scrollTop = 0;
    done.focus({ preventScroll: true });
  }

  close(): void {
    if (this.element.hidden) return;
    this.element.hidden = true;
    if (this.showing) this.read(this.showing);
    this.showing = undefined;
  }
}
