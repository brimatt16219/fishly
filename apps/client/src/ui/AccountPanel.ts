import { type AccountApi, explain } from '../online/account';
import { Leaving } from './leaving';
import type { Entry } from './SignIn';

/**
 * The account part of the Settings screen: play another character, change the name, sign out, get what
 * is held about one, and delete the account. A
 * development stand-in can go to the sign-in screens from here.
 */
export class AccountPanel {
  readonly element: HTMLElement;
  private readonly api: AccountApi;
  private entry: Entry;
  /** Called when the name changes, with the new one. The room learns it on the next join. */
  onRenamed: ((name: string) => void) | undefined;
  /** Leaves the game for the start: the page reloads. */
  private readonly restart: () => void;
  /** Goes to the list of characters: the page reloads. */
  private readonly change: () => void;

  constructor(api: AccountApi, entry: Entry, restart: () => void, change: () => void) {
    this.api = api;
    this.entry = entry;
    this.restart = restart;
    this.change = change;
    this.element = document.createElement('div');
    this.element.className = 'account';
    this.render();
  }

  /** The name shown to others. */
  get name(): string | undefined {
    return this.entry.mode === 'signed-in' ? this.entry.name : undefined;
  }

  /** Draws it afresh, with a line to say what happened if there is one. */
  render(problem?: string): void {
    const entry = this.entry;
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
          if (!changed.ok) return this.render(explain(changed.problem, changed.until));
          const until = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
          this.entry = { ...entry, name: changed.name, nextNameChange: until };
          this.onRenamed?.(changed.name);
          this.render('Name changed. Others see it in a moment.');
        });
      });
      const leaving = new Leaving({
        api: this.api,
        name: entry.name,
        show: (title, shown) => {
          const heading = text(title);
          heading.className = 'title';
          this.element.replaceChildren(heading, ...shown);
          this.element.scrollIntoView({ block: 'start' });
        },
        back: () => this.render(),
        restart: this.restart,
      });
      parts.push(
        text(`You are playing ${entry.name}.`),
        action('Change character', this.change),
        form,
        action('Sign out', async () => {
          await this.api.signOut();
          this.restart();
        }),
        ...leaving.buttons(),
      );
    }
    if (problem) {
      const note = text(problem);
      note.className = 'warning';
      note.setAttribute('role', 'status');
      parts.push(note);
    }
    this.element.replaceChildren(...parts);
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
