/**
 * Milliseconds in which new choices take no press of a finger or a mouse.
 * They come up where the last ones stood, so the second tap of two quick ones
 * would answer something that nobody has read.
 */
const UNREAD = 400;

/** What a screen reader knows the title and the lines by. */
const TITLE_ID = 'notice-title';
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
export class NoticePanel {
  readonly element = document.createElement('div');
  private readonly panel = document.createElement('div');
  private opened = 0;
  private hasChoices = false;
  /** Called when the panel shuts, so the game can take the keys back. */
  closed: (() => void) | undefined;

  constructor() {
    this.element.id = 'notice';
    this.element.className = 'screen';
    this.element.hidden = true;
    this.panel.className = 'panel';
    this.panel.setAttribute('role', 'dialog');
    this.panel.setAttribute('aria-labelledby', TITLE_ID);
    // A click on its words leaves the keys here, so that Escape still shuts it.
    this.panel.tabIndex = -1;
    this.element.append(this.panel);
    // Keys pressed here are for the panel, not for walking or fishing.
    for (const type of ['keydown', 'keyup'] as const) {
      this.element.addEventListener(type, (event) => {
        event.stopPropagation();
        if (type === 'keydown') this.press(event);
      });
    }
  }

  get isOpen(): boolean {
    return !this.element.hidden;
  }

  /**
   * How many times something has been opened here. Whoever opened something can
   * tell by it whether that is still what shows.
   */
  get openings(): number {
    return this.opened;
  }

  /**
   * Shows a title and its lines, with a button to put it away. With `role`
   * the lines are a townsperson's, said one after another under their name
   * and what they do, rather than a list of notes. `above` goes over the
   * lines, and a button for each of `choices` under them, before the one to
   * put it away, which reads `closeLabel`.
   */
  open(
    title: string,
    lines: readonly string[],
    role?: string,
    above?: HTMLElement,
    choices: readonly Choice[] = [],
    closeLabel = 'Close',
  ): void {
    const heading = document.createElement('h1');
    heading.id = TITLE_ID;
    heading.textContent = title;
    const list = document.createElement(role === undefined ? 'ul' : 'div');
    list.id = LINES_ID;
    list.className = role === undefined ? 'notes' : 'said';
    for (const line of lines) {
      const item = document.createElement(role === undefined ? 'li' : 'p');
      item.textContent = line;
      list.append(item);
    }
    const header: HTMLElement[] = [heading];
    if (role !== undefined) {
      const what = document.createElement('p');
      what.className = 'role';
      what.textContent = role;
      header.push(what);
    }
    if (above) header.push(above);
    const shown = performance.now();
    const answers = choices.map(({ label, use, icon }) => {
      const button = this.button(label, ({ detail }) => {
        // A key is for the button in hand, however soon, and comes with no count of clicks.
        if (detail === 0 || performance.now() - shown > UNREAD) use();
      });
      if (icon) {
        button.classList.add('pictured');
        button.prepend(icon);
      }
      return button;
    });
    const done = this.button(closeLabel, () => this.close());
    const start = answers[choices.findIndex(({ main }) => main)] ?? done;
    start.classList.add('go');
    // The button that gets the keys has the lines read out with it. On the panel
    // they would be read once, on coming in, and not as one page follows another.
    start.setAttribute('aria-describedby', LINES_ID);
    const actions = document.createElement('div');
    actions.className = answers.length > 0 ? 'actions choices' : 'actions';
    actions.append(...answers, done);
    this.panel.replaceChildren(...header, list, actions);
    this.hasChoices = answers.length > 0;
    this.opened += 1;
    this.element.hidden = false;
    // Read from the top: on a phone the panel scrolls, and focusing the button would jump to it.
    this.panel.scrollTop = 0;
    start.focus({ preventScroll: true });
  }

  close(): void {
    if (this.element.hidden) return;
    this.element.hidden = true;
    this.closed?.();
  }

  private button(label: string, use: (event: MouseEvent) => void): HTMLButtonElement {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', use);
    return button;
  }

  /** Escape shuts the panel. So does Enter, but with choices it is for the button in hand. */
  private press(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      // With choices the browser presses that button, as it does anywhere.
      if (this.hasChoices && !event.repeat) return;
      event.preventDefault();
      // Held down since before the panel opened, it is no answer to what is on it.
      if (!event.repeat) this.close();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      this.close();
    }
  }
}
