import { LEAVE_DAYS } from '@fishly/shared';
import { type AccountApi, explain, type Problem } from '../online/account';

/** The day an account goes, as it is said: "30 December". */
export const dayOf = (at: string): string =>
  new Date(at).toLocaleDateString(undefined, { day: 'numeric', month: 'long' });

/** Where the page remembers, over its own reload, when the account that just left goes. */
const LEFT = 'fishly.left';

/** The day somebody on this tab has just asked for, told once. */
export function justLeft(): string | undefined {
  const at = window.sessionStorage.getItem(LEFT) ?? undefined;
  window.sessionStorage.removeItem(LEFT);
  return at;
}

export interface LeavingOptions {
  api: AccountApi;
  /** The name that has to be typed, or the word where nobody is left to have one. */
  name: string;
  /** Shows these in place of what stands there now. */
  show: (title: string, parts: HTMLElement[]) => void;
  /** Goes back to what stood there before. */
  back: () => void;
  /** Leaves the game for the start: the page reloads. */
  restart: () => void;
}

/**
 * Getting one's data and deleting one's account (task 5.39): from the Settings
 * screen, and from the screen of somebody who may not play. It says what goes
 * and what stays, asks once, and then has the name typed.
 */
export class Leaving {
  private readonly options: LeavingOptions;

  constructor(options: LeavingOptions) {
    this.options = options;
  }

  /** The two buttons it all begins with. */
  buttons(): HTMLElement[] {
    return [dataButton(this.options.api), press('Delete my account', () => this.explain())];
  }

  private explain(): void {
    const { api, show, back } = this.options;
    show('Delete your account', [
      line(
        'Everything of yours goes for good: all your characters with their names, fish, coins, rods, boats, aquarium, quests, book and friends, and how you sign in.',
      ),
      line(
        'Some things stay, without your name on them: fish you have traded away and the record of the trade, your guild, which another member takes over, and reports you have sent.',
      ),
      line(
        `You will be signed out at once. For ${LEAVE_DAYS} days you can sign in again and take it back. After that nobody can, not even us.`,
      ),
      dataButton(api),
      press('Go on', () => this.confirm()),
      press('Keep my account', back),
    ]);
  }

  private confirm(problem?: Problem): void {
    const { api, name, show, back, restart } = this.options;
    const field = document.createElement('input');
    field.type = 'text';
    field.maxLength = 24;
    field.autocomplete = 'off';
    field.required = true;
    const label = document.createElement('label');
    label.append(`To delete your account, type your name: ${name}`, field);
    const send = document.createElement('button');
    send.type = 'submit';
    // Not in the gold of what one is meant to press.
    send.className = 'plain';
    send.textContent = 'Delete my account';
    const form = document.createElement('form');
    form.append(label, send);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      send.disabled = true;
      void api.leave(field.value).then((asked) => {
        if (!asked.ok) return this.confirm(asked.problem);
        window.sessionStorage.setItem(LEFT, asked.leaves);
        restart();
      });
    });
    show('Are you sure?', [
      form,
      ...(problem ? [warn(explain(problem))] : []),
      press('Keep my account', back),
    ]);
    field.focus();
  }
}

/** Fetches the file and has the browser save it. What went wrong is said on the button. */
export function dataButton(api: AccountApi): HTMLButtonElement {
  const label = 'Get my data';
  const button = press(label, async () => {
    button.disabled = true;
    button.textContent = 'Gathering...';
    const file = await api.data();
    button.disabled = false;
    button.textContent = file.ok ? 'Saved. Get it again' : explain(file.problem);
    if (!file.ok) return;
    const link = document.createElement('a');
    link.href = URL.createObjectURL(file.file);
    link.download = file.name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
  });
  return button;
}

function line(words: string): HTMLElement {
  const element = document.createElement('p');
  element.textContent = words;
  return element;
}

function warn(words: string): HTMLElement {
  const element = line(words);
  element.className = 'warning';
  element.setAttribute('role', 'alert');
  return element;
}

function press(words: string, run: () => unknown): HTMLButtonElement {
  const element = document.createElement('button');
  element.type = 'button';
  element.textContent = words;
  element.addEventListener('click', () => void run());
  return element;
}
