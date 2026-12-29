import { type CharacterLook, LOOKS } from '@fishly/content';
import { LEAVE_DAYS, MOST_CHARACTERS } from '@fishly/shared';
import { type AccountApi, type CharacterView, explain, type Problem } from '../online/account';
import { GameWindow, type Kept } from './GameWindow';
import { modelPicture, pictureScale } from './ListPanel';
import { dayOf } from './leaving';
import './characters.css';

/** What the player did on the list that leads away from it. */
export type Chosen =
  /** Somebody is chosen, and plays now. */
  | 'play'
  /** The sign-in is gone, or they signed out. */
  | 'signed-out'
  /** They want their data, or the whole account deleted. */
  | 'account';

export interface CharacterListOptions {
  api: AccountApi;
  /** Somebody standing, from head to foot. */
  picture: (look: CharacterLook) => Promise<ImageData>;
  shape: { width: number; height: number };
  now?: () => Date;
}

type Shown =
  | { page: 'list' }
  | { page: 'new' }
  /** `of`: whose name has to be typed. */
  | { page: 'delete'; of: CharacterView };

/** Where nobody stands yet: whoever would, as a shadow. */
const SHADOW = [0x2b, 0x42, 0x58] as const;
const FORM = 'character-form';
const DAY = 24 * 60 * 60_000;

/** When somebody was last played: "today", "yesterday", or the day. */
export function playedOn(seen: string, now: Date): string {
  const at = new Date(seen);
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  if (at.getTime() >= midnight) return 'Played today';
  if (at.getTime() >= midnight - DAY) return 'Played yesterday';
  const year = at.getFullYear() === now.getFullYear() ? {} : { year: 'numeric' as const };
  return `Played ${at.toLocaleDateString(undefined, { day: 'numeric', month: 'long', ...year })}`;
}

/** The same picture in one dark colour. */
export function shadowOf(image: ImageData): ImageData {
  const data = new Uint8ClampedArray(image.data);
  for (let i = 0; i < data.length; i += 4) if (data[i + 3]) data.set(SHADOW, i);
  return new ImageData(data, image.width, image.height);
}

/**
 * "Who will you play?" (task 5.130): the three characters of an account, after
 * signing in. One is chosen, made, deleted or taken back here. The server
 * decides all of it, and the list is asked for again after each.
 */
export class CharacterList extends GameWindow {
  private characters: readonly CharacterView[] = [];
  private playing: string | null = null;
  private shown: Shown = { page: 'list' };
  private problem = '';
  private busy = false;
  private answer: (chosen: Chosen) => void = () => {};

  constructor(private readonly options: CharacterListOptions) {
    super('characters', 'wide');
  }

  protected override get kept(): Kept {
    return { news: 2 };
  }

  /** Shows them, and resolves with what the player did. */
  open(
    { characters, playing }: { characters: readonly CharacterView[]; playing: string | null },
    problem?: Problem,
  ): Promise<Chosen> {
    this.characters = characters;
    this.playing = playing;
    this.shown = { page: 'list' };
    this.problem = problem ? explain(problem) : '';
    this.busy = false;
    this.element.hidden = false;
    this.draw();
    return new Promise((resolve) => {
      this.answer = resolve;
    });
  }

  close(): void {
    this.element.hidden = true;
  }

  /** Escape goes back to the list. There is nothing behind that. */
  protected override key(event: KeyboardEvent): void {
    if (event.key === 'Escape' && this.shown.page !== 'list' && !this.busy) this.go('list');
  }

  private finish(chosen: Chosen): void {
    this.close();
    this.answer(chosen);
  }

  private go(page: 'list' | 'new'): void {
    this.shown = { page };
    this.problem = '';
    this.draw();
  }

  private draw(): void {
    const { shown } = this;
    if (shown.page === 'new') this.drawNew();
    else if (shown.page === 'delete') this.drawDelete(shown.of);
    else this.drawList();
    // Where Enter does what is most likely wanted.
    const first = this.panel.querySelector<HTMLElement>('input, [data-first], .go');
    (first ?? this.panel).focus({ preventScroll: true });
  }

  // ------------------------------------------------------------------ the list

  private drawList(): void {
    const cards = document.createElement('ul');
    cards.className = 'cards';
    for (const one of this.characters) cards.append(this.card(one));
    for (let i = this.characters.length; i < MOST_CHARACTERS; i++) cards.append(this.empty());
    this.put({
      title: 'Who will you play?',
      // Somebody has to be chosen: there is nothing behind this window to go back to.
      cross: false,
      body: [cards],
      news: this.problem,
      hint: 'Each has their own fish, coins and level. Your friends are the same for all.',
      foot: [
        this.button('Your account', () => this.finish('account')),
        this.button('Sign out', () => {
          void this.run(async () => {
            await this.options.api.signOut();
            this.finish('signed-out');
          });
        }),
      ],
    });
  }

  private card(one: CharacterView): HTMLElement {
    const { api } = this.options;
    const { id, name, look, level, seen, leaves } = one;
    const now = this.options.now?.() ?? new Date();
    const lines = leaves
      ? [`Level ${level}`, `Goes on ${dayOf(leaves)}`]
      : look
        ? [`Level ${level}`, playedOn(seen, now)]
        : ['Not made yet'];
    const main = leaves
      ? this.goButton('Take back', () => this.ask(() => api.keepCharacter(id)))
      : this.goButton(look ? 'Play' : 'Make', () => {
          void this.run(async () => {
            const chosen = await api.choose(id);
            if (chosen.ok) this.finish('play');
            else await this.again(chosen.problem);
          });
        });
    main.setAttribute('aria-label', `${main.textContent} ${name}`);
    if (id === this.playing) main.dataset.first = '';
    const buttons = [main];
    if (!leaves) {
      const remove = this.button('Delete', () => {
        this.shown = { page: 'delete', of: one };
        this.problem = '';
        this.draw();
      });
      remove.className = 'small';
      remove.setAttribute('aria-label', `Delete ${name}`);
      buttons.push(remove);
    }
    return this.place(look, name, lines, buttons, Boolean(leaves));
  }

  private empty(): HTMLElement {
    const make = this.button('New character', () => this.go('new'));
    return this.place(null, 'Nobody yet', [], [make]);
  }

  private place(
    look: CharacterLook | null,
    name: string,
    lines: readonly string[],
    buttons: readonly HTMLElement[],
    isLeaving = false,
  ): HTMLElement {
    const { picture, shape } = this.options;
    const card = document.createElement('li');
    card.className = 'card';
    const drawn = picture(look ?? LOOKS.starting);
    const words = document.createElement('div');
    words.className = 'words';
    words.append(
      this.text(name, look || lines.length > 0 ? 'name' : 'name nobody'),
      ...lines.map((line, i) => this.text(line, isLeaving && i === 1 ? 'goes' : 'about')),
    );
    const does = document.createElement('div');
    does.className = 'does';
    does.append(...buttons);
    card.append(
      modelPicture(look && !isLeaving ? drawn : drawn.then(shadowOf), shape, pictureScale() * 2),
      words,
      does,
    );
    return card;
  }

  // -------------------------------------------------------------- a new one

  private drawNew(typed = ''): void {
    const { field, form } = this.nameForm(
      'Choose a name: 3 to 16 letters, numbers or _',
      typed,
      16,
      async () => {
        const made = await this.options.api.makeCharacter(field.value.trim());
        if (made.ok) return this.finish('play');
        if (made.problem === 'signed-out') return this.finish('signed-out');
        // A place is gone, or play is held: it is said over the list as it is now.
        if (made.problem === 'most' || made.problem === 'held') return this.again(made.problem);
        this.problem = explain(made.problem);
        this.busy = false;
        this.drawNew(field.value);
      },
    );
    this.put({
      title: 'New character',
      cross: false,
      body: [
        this.text(
          'They begin at the beginning, with a look, a level, coins, fish, rods and boats of their own.',
        ),
        form,
      ],
      news: this.problem,
      foot: [this.sender('Next', 'go'), this.button('Back', () => this.go('list'))],
    });
    field.focus();
  }

  // --------------------------------------------------------------- deleting

  private drawDelete(of: CharacterView): void {
    const { field, form } = this.nameForm(`Type the name to delete: ${of.name}`, '', 24, () =>
      this.options.api.leaveCharacter(of.id, field.value).then((asked) => {
        if (asked.ok) return this.again();
        if (asked.problem !== 'typed') return this.again(asked.problem);
        this.problem = 'That is not the name. Nothing has been deleted.';
        this.busy = false;
        this.draw();
      }),
    );
    this.put({
      title: `Delete ${of.name}?`,
      cross: false,
      body: [
        this.text(
          'Everything of this character goes: name, look, level, fish, coins, rods, boats, aquarium, quests, book and place in a guild. Fish they traded away stay with whoever has them.',
        ),
        this.text('Your other characters, your friends and how you sign in stay.'),
        this.text(
          `For ${LEAVE_DAYS} days you can take them back from the list. After that nobody can, not even us.`,
        ),
        form,
      ],
      news: this.problem,
      foot: [this.sender('Delete'), this.button('Keep', () => this.go('list'))],
    });
    field.focus();
  }

  // ----------------------------------------------------------------- pieces

  /** One line to type, which Enter sends as well as the button in the foot. */
  private nameForm(
    words: string,
    value: string,
    longest: number,
    send: () => Promise<unknown>,
  ): { field: HTMLInputElement; form: HTMLFormElement } {
    const field = document.createElement('input');
    Object.assign(field, { type: 'text', maxLength: longest, value, required: true });
    field.autocomplete = 'off';
    const label = document.createElement('label');
    label.append(words, field);
    const form = document.createElement('form');
    form.id = FORM;
    form.append(label);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      void this.run(send);
    });
    return { field, form };
  }

  private sender(words: string, className = ''): HTMLButtonElement {
    const button = document.createElement('button');
    button.type = 'submit';
    button.setAttribute('form', FORM);
    button.textContent = words;
    button.className = className;
    return button;
  }

  /** One thing at a time, with every button held while the server is asked. */
  private async run(does: () => Promise<unknown>): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    const buttons = [...this.panel.querySelectorAll('button')];
    for (const button of buttons) button.disabled = true;
    try {
      await does();
    } finally {
      this.busy = false;
      for (const button of buttons) button.disabled = false;
    }
  }

  private ask(does: () => Promise<{ ok: true } | { ok: false; problem: Problem }>): void {
    void this.run(async () => {
      const done = await does();
      await this.again(done.ok ? undefined : done.problem);
    });
  }

  /** The list as the server has it now, with what went wrong if anything did. */
  private async again(problem?: Problem): Promise<void> {
    if (problem === 'signed-out') return this.finish('signed-out');
    const me = await this.options.api.me();
    if (me && !(me.signedIn && me.setUp)) return this.finish('signed-out');
    if (me) {
      this.characters = me.characters;
      this.playing = me.playing;
    }
    this.shown = { page: 'list' };
    this.problem = me ? (problem ? explain(problem) : '') : explain('offline');
    this.draw();
  }
}
