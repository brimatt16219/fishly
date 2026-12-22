/**
 * A panel of lines to read: the notice board's tips, why a door is shut, or
 * what a townsperson says. It decides nothing, so it needs no word from the room.
 */
export class NoticePanel {
  readonly element = document.createElement('div');
  private readonly panel = document.createElement('div');
  /** Called when the panel shuts, so the game can take the keys back. */
  closed: (() => void) | undefined;

  constructor() {
    this.element.id = 'notice';
    this.element.hidden = true;
    this.panel.className = 'panel';
    this.panel.setAttribute('role', 'dialog');
    this.element.append(this.panel);
    // Keys pressed here are for the panel, not for walking or fishing.
    for (const type of ['keydown', 'keyup'] as const) {
      this.element.addEventListener(type, (event) => {
        event.stopPropagation();
        if (type === 'keydown' && (event.key === 'Escape' || event.key === 'Enter')) {
          event.preventDefault();
          this.close();
        }
      });
    }
  }

  get isOpen(): boolean {
    return !this.element.hidden;
  }

  /**
   * Shows a title and its lines, with a button to put it away. With `role`
   * the lines are a townsperson's, said one after another under their name
   * and what they do, rather than a list of notes. `above` goes over the lines.
   */
  open(title: string, lines: readonly string[], role?: string, above?: HTMLElement): void {
    const heading = document.createElement('h1');
    heading.textContent = title;
    const list = document.createElement(role === undefined ? 'ul' : 'div');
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
    const done = document.createElement('button');
    done.type = 'button';
    done.className = 'go';
    done.textContent = 'Close';
    done.addEventListener('click', () => this.close());
    const actions = document.createElement('div');
    actions.className = 'actions';
    actions.append(done);
    this.panel.replaceChildren(...header, list, actions);
    this.element.hidden = false;
    // Read from the top: on a phone the panel scrolls, and focusing the button would jump to it.
    this.element.scrollTop = 0;
    done.focus({ preventScroll: true });
  }

  close(): void {
    if (this.element.hidden) return;
    this.element.hidden = true;
    this.closed?.();
  }
}
