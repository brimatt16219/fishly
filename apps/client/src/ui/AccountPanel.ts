import { type AccountApi, explain } from '../online/account';
import type { Entry } from './SignIn';

/**
 * A small button in a corner with the player's name, which opens their
 * account: change the name and sign out. A development stand-in can go to
 * the sign-in screens from here.
 */
export class AccountPanel {
  readonly element: HTMLElement;
  private readonly api: AccountApi;
  private readonly toggle: HTMLButtonElement;
  private readonly body: HTMLElement;
  private entry: Entry;
  /** Called when the name changes, with the new one. The room learns it on the next join. */
  onRenamed: ((name: string) => void) | undefined;
  /** Leaves the game for the start: the page reloads. */
  private readonly restart: () => void;

  constructor(api: AccountApi, entry: Entry, restart: () => void) {
    this.api = api;
    this.entry = entry;
    this.restart = restart;
    this.element = document.createElement('div');
    this.element.id = 'account';
    for (const type of ['keydown', 'keyup'] as const) {
      this.element.addEventListener(type, (event) => event.stopPropagation());
    }
    this.toggle = document.createElement('button');
    this.toggle.type = 'button';
    this.toggle.className = 'toggle';
    this.toggle.addEventListener('click', () => this.setOpen(!this.open));
    this.body = document.createElement('div');
    this.body.className = 'panel';
    this.body.hidden = true;
    this.element.append(this.toggle, this.body);
    this.render();
  }

  get open(): boolean {
    return !this.body.hidden;
  }

  setOpen(open: boolean, problem?: string): void {
    this.body.hidden = !open;
    if (open) this.render(problem);
  }

  private render(problem?: string): void {
    const entry = this.entry;
    this.toggle.textContent = entry.mode === 'signed-in' ? entry.name : 'Stand-in';
    this.toggle.setAttribute('aria-expanded', String(this.open));
    const parts: HTMLElement[] = [];
    if (entry.mode === 'stand-in') {
      parts.push(
        text('You are playing as a development stand-in.'),
        action('Sign in', () => this.restart()),
      );
    } else {
      const field = document.createElement('input');
      field.type = 'text';
      field.maxLength = 16;
      field.value = entry.name;
      field.autocomplete = 'off';
      const form = document.createElement('form');
      const label = document.createElement('label');
      label.append(
        entry.nextNameChange === null
          ? 'Change your name (your first change is free)'
          : 'Change your name (one change each 30 days)',
        field,
      );
      const save = document.createElement('button');
      save.type = 'submit';
      save.textContent = 'Save name';
      form.append(label, save);
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const name = field.value.trim();
        if (name === entry.name) return;
        save.disabled = true;
        void this.api.changeName(name).then((changed) => {
          save.disabled = false;
          if (!changed.ok) return this.setOpen(true, explain(changed.problem, changed.until));
          const until = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
          this.entry = { mode: 'signed-in', name: changed.name, nextNameChange: until };
          this.onRenamed?.(changed.name);
          this.setOpen(true, 'Name changed. Others see it next time you join.');
        });
      });
      parts.push(
        text(`Signed in as ${entry.name}.`),
        form,
        action('Sign out', async () => {
          await this.api.signOut();
          this.restart();
        }),
      );
    }
    if (problem) {
      const note = text(problem);
      note.className = 'warning';
      note.setAttribute('role', 'status');
      parts.push(note);
    }
    this.body.replaceChildren(...parts);
  }
}

function text(words: string): HTMLElement {
  const element = document.createElement('p');
  element.textContent = words;
  return element;
}

function action(words: string, onPress: () => unknown): HTMLButtonElement {
  const element = document.createElement('button');
  element.type = 'button';
  element.textContent = words;
  element.addEventListener('click', () => void onPress());
  return element;
}
