import { type CharacterLook, RULES } from '@fishly/content';
import { type AccountApi, explain, type Me, type Problem } from '../online/account';
import type { CharacterList } from './CharacterList';
import { dataButton, dayOf, justLeft, Leaving } from './leaving';

/** How the player comes into the game. */
export type Entry =
  | {
      mode: 'signed-in';
      name: string;
      nextNameChange: string | null;
      /** Nothing until the character is made, which comes next. */
      look: CharacterLook | null;
      /** Whether the body may be chosen once more, at the wardrobe. */
      canRemake: boolean;
    }
  /** Development only: a stand-in saved under a key this browser keeps. */
  | { mode: 'stand-in' };

export interface SignInOptions {
  api: AccountApi;
  /** "Who will you play?" */
  characters: CharacterList;
  /** A development server: offers playing as a stand-in, without signing in. */
  devTools: boolean;
  /** How long to wait before asking an unreachable server again. */
  retryMs?: number;
}

type SetUp = Extract<Me, { setUp: true }>;

/** A panel's title, its lines and what is typed or pressed in it. */
type Part = HTMLElement | string;

/**
 * The screens before play: sign in with Google, Discord or an emailed code;
 * then, the first time, the age check and a name, and later who is played. It resolves once there is
 * a player to join with. The island is drawn behind it.
 */
export class SignIn {
  readonly element: HTMLElement;
  private readonly options: SignInOptions;
  private finish: (entry: Entry) => void = () => {};

  constructor(options: SignInOptions) {
    this.options = options;
    this.element = document.createElement('div');
    this.element.id = 'signin';
    this.element.hidden = true;
    // Typing here must not cast, walk or change the rod.
    for (const type of ['keydown', 'keyup'] as const) {
      this.element.addEventListener(type, (event) => event.stopPropagation());
    }
  }

  /** Shows whatever this browser needs next, and resolves when it may play. */
  enter(): Promise<Entry> {
    return new Promise((resolve) => {
      this.finish = (entry) => {
        this.element.hidden = true;
        this.element.replaceChildren();
        resolve(entry);
      };
      void this.next();
    });
  }

  /** Play has stopped, for a reason given, until the player presses a button. */
  stopped(
    title: string,
    action: string,
    onPress: () => void,
    more: { lines?: readonly string[]; others?: readonly [string, () => void][] } = {},
  ): void {
    this.show(
      title,
      ...(more.lines ?? []).map(line),
      button(action, onPress),
      ...(more.others ?? []).map(([label, press]) => button(label, press)),
    );
  }

  /** Asks the server where this browser stands, and shows the matching screen. */
  private async next(hasChosen = false): Promise<void> {
    const me = await this.options.api.me();
    if (me === undefined) return this.unreachable();
    this.follow(me, hasChosen);
  }

  private follow(me: Me, hasChosen: boolean): void {
    if (!me.signedIn) this.start(me.methods);
    else if (!me.setUp) this.setUp();
    else if (me.leaves) this.leaving(me.leaves);
    // Somebody new goes straight on to make their first.
    else if (me.playing === null || !(hasChosen || isNew(me))) void this.choose(me);
    else {
      this.finish({
        mode: 'signed-in',
        name: me.name,
        nextNameChange: me.nextNameChange,
        look: me.look,
        canRemake: me.canRemake,
      });
    }
  }

  /** Which character it is to be, over an empty screen. */
  private async choose(me: SetUp): Promise<void> {
    this.element.replaceChildren();
    this.element.hidden = false;
    const chosen = await this.options.characters.open(me);
    if (chosen !== 'account') return this.next(chosen === 'play');
    // The word stands in where no character is left to name.
    const name = me.name || me.characters[0]?.name || 'delete';
    this.account(
      name,
      () => void this.next(),
      () => void this.next(),
    );
  }

  /** They asked for their account to be deleted, and the day has not come. */
  private leaving(at: string, problem?: Problem): void {
    this.show(
      'Your account is being deleted',
      line(
        `You asked for that. It will be gone on ${dayOf(at)}. Until then you can take it back, with everything as you left it.`,
      ),
      button('Keep my account', async () => {
        const kept = await this.options.api.stay();
        if (kept.ok) await this.next();
        else this.leaving(at, kept.problem);
      }),
      dataButton(this.options.api),
      button('Sign out', async () => {
        await this.options.api.signOut();
        await this.next();
      }),
      ...(problem ? [warning(explain(problem))] : []),
    );
  }

  /** For somebody who may not play: their data and their account are theirs all the same. */
  account(name: string, back: () => void, restart: () => void): void {
    const begin = (): void =>
      this.show('Your data and account', ...leaving.buttons(), button('Back', back));
    const leaving = new Leaving({
      api: this.options.api,
      name,
      show: (title, parts) => this.show(title, ...parts),
      back: begin,
      restart,
    });
    begin();
  }

  private unreachable(): void {
    this.show(
      'Fishly',
      line('The game server cannot be reached. Trying again.'),
      ...this.standInButton(),
    );
    setTimeout(() => void this.next(), this.options.retryMs ?? 2000);
  }

  private start(methods: { google: boolean; discord: boolean }, problem?: Problem): void {
    const email = input('email', 'Email address', 'email');
    const providers: HTMLElement[] = [];
    for (const provider of ['google', 'discord'] as const) {
      if (!methods[provider]) continue;
      providers.push(
        button(`Continue with ${provider === 'google' ? 'Google' : 'Discord'}`, async () => {
          const sent = await this.options.api.signInWith(provider);
          if (!sent.ok) this.start(methods, sent.problem);
        }),
      );
    }
    const form = formOf(
      async () => {
        const address = email.value.trim();
        if (!address) return;
        const sent = await this.options.api.sendCode(address);
        if (sent.ok) this.code(address, methods);
        else this.start(methods, sent.problem);
      },
      label(
        providers.length > 0
          ? 'Or sign in with a code sent to your email'
          : 'Sign in with a code sent to your email',
        email,
      ),
      submit('Send code'),
    );
    const left = justLeft();
    this.show(
      'Sign in to Fishly',
      ...(left
        ? [line(`Your account will be deleted on ${dayOf(left)}. Sign in before then to keep it.`)]
        : []),
      ...providers,
      form,
      ...(problem ? [warning(explain(problem))] : []),
      ...this.standInButton(),
    );
    (providers[0] ?? email).focus();
  }

  private code(email: string, methods: { google: boolean; discord: boolean }, problem?: Problem) {
    const code = input('text', '6-digit code', 'one-time-code');
    code.inputMode = 'numeric';
    code.maxLength = 6;
    const form = formOf(
      async () => {
        const signedIn = await this.options.api.signInWithCode(email, code.value.trim());
        if (signedIn.ok) await this.next();
        else this.code(email, methods, signedIn.problem);
      },
      line(`We sent a code to ${email}. It lasts 10 minutes.`),
      label('Code', code),
      submit('Sign in'),
    );
    this.show(
      'Check your email',
      form,
      ...(problem ? [warning(explain(problem))] : []),
      button('Use another email', () => this.start(methods)),
    );
    code.focus();
  }

  /** The first time: the age check and a name, sent together. */
  private setUp(problem?: Problem, typed?: { birthDate: string; name: string }): void {
    const born = input('date', '', 'off');
    born.max = new Date().toISOString().slice(0, 10);
    born.value = typed?.birthDate ?? '';
    const name = input('text', 'Name', 'off');
    name.maxLength = 16;
    name.value = typed?.name ?? '';
    const form = formOf(
      async () => {
        const entered = { birthDate: born.value, name: name.value.trim() };
        const made = await this.options.api.setUp(entered.birthDate, entered.name);
        if (made.ok) return this.next();
        if (made.problem === 'age') return this.refused();
        if (made.problem === 'signed-out') return this.next();
        this.setUp(made.problem, entered);
      },
      label('Date of birth', born),
      label('Choose a name: 3 to 16 letters, numbers or _', name),
      line(`By playing you agree to the rules. ${RULES.short}`),
      button('Read the rules', () =>
        this.rules(() => this.setUp(problem, { birthDate: born.value, name: name.value })),
      ),
      submit('Next'),
    );
    this.show('Welcome to Fishly', form, ...(problem ? [warning(explain(problem))] : []));
    (typed ? name : born).focus();
  }

  /** The rules in full, with a way back to what was being filled in. */
  private rules(back: () => void): void {
    this.show(RULES.title, ...RULES.lines.map(line), button('Back', back));
  }

  /** Under 13. Nothing about them was kept, and they may go back to the start. */
  private refused(): void {
    this.show(
      'Sorry',
      line(explain('age')),
      line('Nothing you entered has been kept.'),
      button('Back', () => void this.next()),
    );
  }

  private standInButton(): HTMLElement[] {
    if (!this.options.devTools) return [];
    return [
      button('Play without signing in (development)', () => this.finish({ mode: 'stand-in' })),
    ];
  }

  private show(title: string, ...parts: Part[]): void {
    const panel = document.createElement('div');
    panel.className = 'panel';
    const heading = document.createElement('h1');
    heading.textContent = title;
    panel.append(heading, ...parts);
    this.element.replaceChildren(panel);
    this.element.hidden = false;
  }
}

/** Whether they have only the character of their sign-up, which is not made yet. */
const isNew = ({ characters: [first, second] }: SetUp): boolean =>
  first?.look === null && first.leaves === null && second === undefined;

function line(text: string): HTMLElement {
  const element = document.createElement('p');
  element.textContent = text;
  return element;
}

function warning(text: string): HTMLElement {
  const element = line(text);
  element.className = 'warning';
  element.setAttribute('role', 'alert');
  return element;
}

function input(type: string, placeholder: string, autocomplete: string): HTMLInputElement {
  const element = document.createElement('input');
  element.type = type;
  element.placeholder = placeholder;
  element.autocomplete = autocomplete as AutoFill;
  element.required = true;
  return element;
}

function label(text: string, field: HTMLInputElement): HTMLElement {
  const element = document.createElement('label');
  element.append(text, field);
  return element;
}

function submit(text: string): HTMLButtonElement {
  const element = document.createElement('button');
  element.type = 'submit';
  element.textContent = text;
  return element;
}

function button(text: string, onPress: () => unknown): HTMLButtonElement {
  const element = document.createElement('button');
  element.type = 'button';
  element.textContent = text;
  element.addEventListener('click', () => {
    element.disabled = true;
    void Promise.resolve(onPress()).finally(() => {
      element.disabled = false;
    });
  });
  return element;
}

/** A form that runs `onSend` once at a time, with its buttons held while it does. */
function formOf(onSend: () => Promise<unknown>, ...parts: Part[]): HTMLFormElement {
  const form = document.createElement('form');
  form.append(...parts);
  let sending = false;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (sending) return;
    sending = true;
    for (const element of form.querySelectorAll('button')) element.disabled = true;
    void onSend().finally(() => {
      sending = false;
      for (const element of form.querySelectorAll('button')) element.disabled = false;
    });
  });
  return form;
}
