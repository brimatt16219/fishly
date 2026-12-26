/**
 * The keys (task 5.62): what each does, with the key that does it, and a press on one gives it
 * another. Kept in this browser. The lines under them say what the keys that stay do.
 */

import { type ActionCode, type Bindings, isBindable, KEY_ACTIONS } from '../input/bindings';
import { GameWindow } from './GameWindow';

export class KeysPanel extends GameWindow {
  /** The thing that waits for its new key. */
  private waiting: ActionCode | undefined;
  private said = '';

  constructor(
    private readonly keys: Bindings,
    /** What the keys that nobody changes do, with the ones chosen named in them. */
    private readonly lines: () => readonly string[],
  ) {
    super('keys', 'tall');
    // Heard before anything else, so that the key chosen does nothing of its own.
    window.addEventListener('keydown', (event) => this.hear(event), true);
  }

  open(): void {
    this.waiting = undefined;
    this.said = '';
    this.render();
    this.element.hidden = false;
    this.scroller.scrollTop = 0;
  }

  close(): void {
    this.waiting = undefined;
    this.element.hidden = true;
  }

  private hear(event: KeyboardEvent): void {
    const { waiting } = this;
    if (!waiting || !this.isOpen) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (event.repeat) return;
    if (event.code === 'Escape') {
      this.waiting = undefined;
      this.said = '';
    } else if (!isBindable(event.code)) {
      this.said = 'That key is kept for something else. Try a letter, Space or a sign.';
    } else {
      const other = this.keys.bind(waiting, event.code);
      this.waiting = undefined;
      const lost = KEY_ACTIONS.find(({ code }) => code === other)?.label;
      this.said = other ? `"${lost}" now has ${this.keys.name(other)}.` : '';
    }
    this.render();
  }

  private render(): void {
    const rows = KEY_ACTIONS.map(({ code, label }) => {
      const row = document.createElement('div');
      row.className = 'row key-row';
      const name = document.createElement('div');
      name.className = 'label';
      name.textContent = label;
      const waits = this.waiting === code;
      const button = this.button(waits ? 'Press a key' : this.keys.name(code), () => {
        this.waiting = waits ? undefined : code;
        this.said = waits ? '' : 'Press the new key, or Escape to leave it.';
        this.render();
      });
      button.setAttribute('aria-pressed', String(waits));
      button.setAttribute('aria-label', `${label}: ${this.keys.name(code)}. Change`);
      row.append(name, button);
      return row;
    });
    const reset = this.button('All as they were', () => {
      this.keys.reset();
      this.waiting = undefined;
      this.said = 'Every key is the one it was.';
      this.render();
    });
    reset.disabled = !this.keys.isChanged;
    const { scrollTop } = this.scroller;
    this.put({
      title: 'The keys',
      body: [...rows, ...this.lines().map((words) => this.text(words, 'hint'))],
      news: this.said,
      foot: [reset, this.closing()],
    });
    this.scroller.scrollTop = scrollTop;
  }
}
