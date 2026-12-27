/**
 * The keys that a player may change, kept in this browser (task 5.62). The rest of the page
 * goes on asking for a key by the one it always was, such as `KeyE` for using: `meant` turns
 * what is pressed into that, so nothing else has to know what was chosen. No two things are
 * ever on one key: a key that is taken changes places with the one it is given to.
 */

/** Each thing a key does, by the key it has until another is chosen. */
export const KEY_ACTIONS = [
  { code: 'KeyW', label: 'Walk up, or ahead' },
  { code: 'KeyS', label: 'Walk down, or astern' },
  { code: 'KeyA', label: 'Walk or steer left' },
  { code: 'KeyD', label: 'Walk or steer right' },
  { code: 'Space', label: 'Cast and reel' },
  { code: 'KeyE', label: 'Use what is in reach' },
  { code: 'KeyH', label: 'The second thing there' },
  { code: 'KeyC', label: 'What your boat does' },
  { code: 'KeyI', label: 'Bag' },
  { code: 'KeyJ', label: 'Book' },
  { code: 'KeyZ', label: 'Quests' },
  { code: 'KeyM', label: 'Chart' },
  { code: 'KeyF', label: 'People' },
  { code: 'KeyG', label: 'Emotes' },
  { code: 'KeyP', label: 'Take a picture' },
  { code: 'KeyR', label: 'Next rod' },
  { code: 'KeyB', label: 'Send the bird out' },
  { code: 'KeyQ', label: 'Set the view straight' },
] as const;

export type ActionCode = (typeof KEY_ACTIONS)[number]['code'];

/** Letters, the space bar and the signs. Numbers pick emotes; the rest work the page itself. */
export const isBindable = (code: string): boolean =>
  /^(Key[A-Z]|Space|Comma|Period|Semicolon|Quote|BracketLeft|BracketRight|Backquote|Minus|Equal|Slash|Backslash)$/.test(
    code,
  );

const SIGNS: Readonly<Record<string, string>> = {
  Space: 'Space',
  Comma: ',',
  Period: '.',
  Semicolon: ';',
  Quote: "'",
  BracketLeft: '[',
  BracketRight: ']',
  Backquote: '`',
  Minus: '-',
  Equal: '=',
  Slash: '/',
  Backslash: '\\',
};

/** The browser storage key. Only what was changed is kept. */
export const KEYS_STORE = 'fishly.keys';

const isAction = (code: string): code is ActionCode =>
  KEY_ACTIONS.some((action) => action.code === code);

export class Bindings {
  /** The key of each thing that is not on its own one. */
  private readonly chosen = new Map<ActionCode, string>();
  private readonly listeners: (() => void)[] = [];

  /** What is damaged, unknown or on a key twice falls back to every key as it was. */
  read(stored: string | null): void {
    this.chosen.clear();
    try {
      const found: unknown = stored ? JSON.parse(stored) : {};
      for (const [action, code] of Object.entries(found as Record<string, unknown>)) {
        if (isAction(action) && typeof code === 'string' && isBindable(code)) {
          this.chosen.set(action, code);
        }
      }
    } catch {
      // Damaged: every key is the one it was.
    }
    if (new Set(KEY_ACTIONS.map(({ code }) => this.keyOf(code))).size < KEY_ACTIONS.length) {
      this.chosen.clear();
    }
    this.tell();
  }

  text(): string {
    return JSON.stringify(Object.fromEntries(this.chosen));
  }

  get isChanged(): boolean {
    return this.chosen.size > 0;
  }

  keyOf(action: ActionCode): string {
    return this.chosen.get(action) ?? action;
  }

  /** Puts a thing on a key. What was on that key takes the one it leaves, and is returned. */
  bind(action: ActionCode, key: string): ActionCode | undefined {
    if (!isBindable(key)) return undefined;
    const left = this.keyOf(action);
    const other = KEY_ACTIONS.find(({ code }) => code !== action && this.keyOf(code) === key)?.code;
    this.put(action, key);
    if (other) this.put(other, left);
    this.tell();
    return other;
  }

  reset(): void {
    this.chosen.clear();
    this.tell();
  }

  /**
   * The key that a pressed one stands for, or nothing: a key that a thing has left does
   * nothing until something is put on it. A key that nobody may have means itself.
   */
  meant(pressed: string): string | undefined {
    const action = KEY_ACTIONS.find(({ code }) => this.keyOf(code) === pressed);
    if (action) return action.code;
    return isAction(pressed) ? undefined : pressed;
  }

  /** What a thing's key is called on the page, such as "E" or "Space". */
  name(action: ActionCode): string {
    const code = this.keyOf(action);
    return SIGNS[code] ?? code.replace(/^Key/, '');
  }

  /** Runs now, and again whenever a key changes: for hints that are written once. */
  onChange(listener: () => void): void {
    this.listeners.push(listener);
    listener();
  }

  private put(action: ActionCode, key: string): void {
    if (key === action) this.chosen.delete(action);
    else this.chosen.set(action, key);
  }

  private tell(): void {
    for (const listener of this.listeners) listener();
  }
}

/** The page's own keys. */
export const bindings = new Bindings();
export const keyName = (action: ActionCode): string => bindings.name(action);
