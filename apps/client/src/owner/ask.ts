import type { OwnerAnswers, OwnerAsk, OwnerDeed, OwnerProblem } from '@fishly/shared/owner';
import { button, el } from './parts';

/** Talks to the game server about everything on this page. It decides all of it afresh each time. */

const HERE = '/game/owner';
const AUTH = '/game/auth';

/** Why something was not done, in words to show. */
export class Refusal extends Error {}

const PROBLEMS: Record<OwnerProblem, string> = {
  again: 'Sign in again first.',
  typed: 'That is not the name of this player. Nothing was done.',
  own: "That is an owner's own player. Nothing was done.",
  gone: 'It is not there any more, or was undone already.',
  taken: 'Somebody else has the old name now, so it cannot go back.',
  many: 'That is a great deal for one hour. Wait a little.',
  on: 'One is on already. End it first, or let it run out.',
  bad: 'The server did not understand that. Load the page again.',
};

async function call(url: string, body: object): Promise<{ status: number; data: unknown }> {
  const response = await fetch(url, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  }).catch(() => undefined);
  if (!response) throw new Refusal('The game server cannot be reached.');
  return { status: response.status, data: await response.json().catch(() => undefined) };
}

async function send(path: '/ask' | '/do', body: object): Promise<unknown> {
  for (;;) {
    const { status, data } = await call(`${HERE}${path}`, body);
    if (status === 200) return data;
    const problem = (data as { problem?: string } | undefined)?.problem;
    // Signed in too long ago for this: once that is done, it is asked again.
    if (problem === 'again') await signInAgain();
    else if (status === 404) {
      throw new Refusal(
        'You are not signed in as the owner here. Sign in to the game, then come back.',
      );
    } else {
      throw new Refusal(
        PROBLEMS[problem as OwnerProblem] ?? 'The server failed. It is among the error reports.',
      );
    }
  }
}

export const ask = <K extends OwnerAsk['ask']>(
  about: Extract<OwnerAsk, { ask: K }>,
): Promise<OwnerAnswers[K]> => send('/ask', about) as Promise<OwnerAnswers[K]>;

export const act = async (deed: OwnerDeed): Promise<void> => {
  await send('/do', deed);
};

/** One sign-in at a time, whatever waits for it. */
let signing: Promise<void> | undefined;

function signInAgain(): Promise<void> {
  signing ??= new Promise<void>((done, given) => show(done, given)).finally(() => {
    signing = undefined;
  });
  return signing;
}

/** Asks for a fresh sign-in, over whatever is on the page, which stays as it is. */
function show(done: () => void, given: (why: Refusal) => void): void {
  const layer = el('div', 'layer');
  const panel = el('div', 'panel');
  panel.setAttribute('role', 'dialog');
  layer.append(panel);
  document.body.append(layer);
  const end = (run: () => void): void => {
    layer.remove();
    run();
  };
  const cancel = button('Not now', () =>
    end(() => given(new Refusal('Nothing was done: it needs a fresh sign-in.'))),
  );
  const start = (problem?: string): void => {
    panel.replaceChildren(
      el('h1', '', 'Is it you?'),
      el(
        'p',
        '',
        'You signed in a while ago on this browser. Before this goes on, show once more that it is you.',
      ),
      ...(problem ? [el('p', 'warning', problem)] : []),
      button(
        'Send me a code',
        async () => {
          const email = await address();
          if (!email) return start('You are signed out. Sign in to the game first.');
          const { status } = await call(`${AUTH}/email-otp/send-verification-otp`, {
            email,
            type: 'sign-in',
          });
          if (status !== 200)
            return start('No code could be sent. Try again in a quarter of an hour.');
          code(email);
        },
        'go',
      ),
      ...(['google', 'discord'] as const).map((provider) =>
        button(`Use ${provider === 'google' ? 'Google' : 'Discord'}`, async () => {
          const { data } = await call(`${AUTH}/sign-in/social`, {
            provider,
            callbackURL: window.location.href,
          });
          const url = (data as { url?: unknown } | undefined)?.url;
          if (typeof url === 'string') window.location.assign(url);
          else start('That way of signing in is not switched on.');
        }),
      ),
      cancel,
    );
  };
  const code = (email: string, problem?: string): void => {
    const field = el('input');
    field.inputMode = 'numeric';
    field.maxLength = 6;
    field.autocomplete = 'one-time-code';
    field.setAttribute('aria-label', 'Code');
    const form = el(
      'form',
      '',
      field,
      Object.assign(el('button', 'go', 'Sign in'), { type: 'submit' }),
    );
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const { status } = await call(`${AUTH}/sign-in/email-otp`, {
        email,
        otp: field.value.trim(),
      });
      if (status === 200) end(done);
      else code(email, 'That was not the code.');
    });
    panel.replaceChildren(
      el('h1', '', 'Your code'),
      el('p', '', 'A code is on its way to the address you signed in with. It lasts 10 minutes.'),
      ...(problem ? [el('p', 'warning', problem)] : []),
      form,
      cancel,
    );
    field.focus();
  };
  start();
}

/** The address this browser is signed in with: a code goes there and nowhere else. */
async function address(): Promise<string | undefined> {
  const response = await fetch(`${AUTH}/get-session`, { credentials: 'same-origin' });
  const session = (await response.json().catch(() => null)) as { user?: { email?: string } } | null;
  return session?.user?.email;
}
