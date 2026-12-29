import { bindings } from '../input/bindings';
import { GameWindow, type Kept } from './GameWindow';

/**
 * Milliseconds in which new choices take no press of a finger or a mouse.
 * They come up where the last ones stood, so the second tap of two quick ones
 * would answer something that nobody has read.
 */
const UNREAD = 400;

const CLOSE = 'Close';

/** What a screen reader knows the lines by. */
const LINES_ID = 'notice-lines';

/** A button under the lines, such as an answer to what somebody asks. */
export interface Choice {
  label: string;
  /** What it does. The panel stays as it is unless this shuts it or opens it again. */
  use: () => void;
  /** The one a keyboard starts on, drawn as the main button. */
  main?: boolean;
  /** A small picture on the button, before its words. */
  icon?: HTMLElement;
}

/**
 * A panel of lines to read: the notice board's tips, why a door is shut, or
 * what a townsperson says, with a button for each thing there is to answer.
 * It decides nothing, so it needs no word from the room.
 */
export class NoticePanel extends GameWindow {
  private opened = 0;
  private hasChoices = false;
  /** Draws the face of whoever speaks, by the name in the title. */
  faceOf: ((name: string) => HTMLElement | undefined) | undefined;
  private isSaid = false;
  /** Called when the panel shuts, so the game can take the keys back. */
  closed: (() => void) | undefined;

  constructor() {
    super('notice', 'half');
  }

  /** The line says who somebody is, and the notice board leaves it empty. */
  protected override get kept(): Kept {
    return { line: true, news: 0, face: this.isSaid };
  }

  /**
   * How many times something has been opened here. Whoever opened something can
   * tell by it whether that is still what shows.
   */
  get openings(): number {
    return this.opened;
  }

  /**
   * Shows a title and its lines, with an X to put it away. With `role`
   * the lines are a townsperson's, said one after another under their name
   * and what they do, rather than a list of notes. `above` goes over the
   * lines, and a button for each of `choices` under them, before the one to
   * put it away, where `closeLabel` says more than the X does.
   */
  open(
    title: string,
    lines: readonly string[],
    role?: string,
    above?: HTMLElement,
    choices: readonly Choice[] = [],
    closeLabel = CLOSE,
  ): void {
    this.isSaid = role !== undefined;
    const list = document.createElement(role === undefined ? 'ul' : 'div');
    list.id = LINES_ID;
    list.className = role === undefined ? 'notes' : 'said';
    for (const line of lines) {
      const item = document.createElement(role === undefined ? 'li' : 'p');
      item.textContent = line;
      list.append(item);
    }
    const shown = performance.now();
    const answers = choices.map(({ label, use, icon }) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.addEventListener('click', ({ detail }) => {
        // A key is for the button in hand, however soon, and comes with no count of clicks.
        if (detail === 0 || performance.now() - shown > UNREAD) use();
      });
      if (icon) {
        button.classList.add('with-picture');
        button.prepend(icon);
      }
      return button;
    });
    // To shut it is what the X is for. An answer that shuts it, such as "Goodbye", is a button.
    const done = closeLabel === CLOSE ? undefined : this.button(closeLabel, () => this.close());
    const start = answers[choices.findIndex(({ main }) => main)] ?? done ?? this.cross;
    if (start !== this.cross) start.classList.add('go');
    this.cross.removeAttribute('aria-describedby');
    // The button that gets the keys has the lines read out with it. On the panel
    // they would be read once, on coming in, and not as one page follows another.
    start.setAttribute('aria-describedby', LINES_ID);
    this.put({
      title,
      face: role === undefined ? undefined : this.faceOf?.(title),
      line: role,
      body: [...(above ? [above] : []), list],
      choices: answers,
      foot: done && [done],
    });
    this.hasChoices = answers.length > 0;
    this.opened += 1;
    this.element.hidden = false;
    // Read from the top, whatever was read before it.
    this.scroller.scrollTop = 0;
    start.focus({ preventScroll: true });
  }

  close(): void {
    if (this.element.hidden) return;
    this.element.hidden = true;
    this.closed?.();
  }

  /** Escape shuts the panel. So do E and Enter, but with choices they are for the button in hand. */
  protected override key(event: KeyboardEvent): void {
    const isUse = bindings.meant(event.code) === 'KeyE';
    if (event.key === 'Enter' || isUse) {
      // With choices the browser presses that button for Enter, as it does anywhere.
      if (this.hasChoices && !event.repeat) {
        const inHand = document.activeElement;
        if (isUse && inHand instanceof HTMLButtonElement) inHand.click();
        return;
      }
      event.preventDefault();
      // Held down since before the panel opened, it is no answer to what is on it.
      if (!event.repeat) this.close();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      this.close();
    }
  }
}
