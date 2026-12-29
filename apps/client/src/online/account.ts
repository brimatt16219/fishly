/**
 * Talks to sign-in on the game server, on the page's own address: Better
 * Auth's routes under /game/auth, and the player's account under
 * /game/account. Cookies carry the sign-in, so nothing is kept by the page.
 */

import type { CharacterLook } from '@fishly/content';

const AUTH = '/game/auth';
const ACCOUNT = '/game/account';

/** Which ways of signing in the server has switched on. */
export interface SignInMethods {
  email: boolean;
  google: boolean;
  discord: boolean;
}

/** One of the account's characters, as the list of them shows it. */
export interface CharacterView {
  id: string;
  name: string;
  /** Nothing until it is made. */
  look: CharacterLook | null;
  level: number;
  /** When it was last played. */
  seen: string;
  /** The day it goes, if its deletion was asked for: until then it can be taken back. */
  leaves: string | null;
}

/** Whoever is signed in on this browser, as the server sees it. */
export type Me =
  | { signedIn: false; methods: SignInMethods }
  | { signedIn: true; setUp: false }
  | {
      signedIn: true;
      setUp: true;
      characters: readonly CharacterView[];
      /** Which of them is played, or nobody until one is chosen. What follows is of that one. */
      playing: string | null;
      name: string;
      nextNameChange: string | null;
      /** Nothing until the character is made. */
      look: CharacterLook | null;
      /** Whether the body may be chosen once more, at the wardrobe. */
      canRemake: boolean;
      /** When the account is deleted, if that was asked for: until then it can be taken back. */
      leaves: string | null;
    };

/** Why the server refused something, for the page to explain. */
export type Problem =
  | 'length'
  | 'characters'
  | 'rude'
  | 'reserved'
  | 'taken'
  | 'date'
  | 'age'
  | 'wait'
  | 'code'
  | 'signed-out'
  | 'held'
  | 'look'
  | 'made'
  | 'many'
  | 'set-up'
  | 'typed'
  | 'gone'
  | 'most'
  | 'not-set-up'
  | 'files'
  | 'offline';

export type Answer<T = object> =
  ({ ok: true } & T) | { ok: false; problem: Problem; until?: string };

/** The server's routes, as the sign-in screens use them. Tests give their own. */
export interface AccountApi {
  me(): Promise<Me | undefined>;
  sendCode(email: string): Promise<Answer>;
  signInWithCode(email: string, code: string): Promise<Answer>;
  /** Leaves the page for the provider's sign-in, which sends the browser back here. */
  signInWith(provider: 'google' | 'discord'): Promise<Answer>;
  setUp(birthDate: string, name: string): Promise<Answer<{ name: string }>>;
  changeName(name: string): Promise<Answer<{ name: string }>>;
  /** Keeps the character made at sign-up. */
  makeLook(look: CharacterLook): Promise<Answer>;
  /** Everything held about the player, as a file to save. */
  data(): Promise<Answer<{ file: Blob; name: string }>>;
  /** Asks for the account to be deleted, with the player's name as they typed it. Signs them out. */
  leave(name: string): Promise<Answer<{ leaves: string }>>;
  /** Takes that back. */
  stay(): Promise<Answer>;
  /** Plays this character from now on. Whichever was played closes. */
  choose(id: string): Promise<Answer>;
  /** Another character, by its name. It is played from now on, and still needs its look. */
  makeCharacter(name: string): Promise<Answer>;
  /** Asks for one character to be deleted, with its name as they typed it. */
  leaveCharacter(id: string, name: string): Promise<Answer>;
  /** Takes that back. */
  keepCharacter(id: string): Promise<Answer>;
  signOut(): Promise<void>;
}

async function call(path: string, body?: unknown): Promise<{ status: number; data: unknown }> {
  const response = await fetch(path, {
    method: body === undefined ? 'GET' : 'POST',
    credentials: 'same-origin',
    headers: body === undefined ? {} : { 'content-type': 'application/json' },
    ...(body !== undefined && { body: JSON.stringify(body) }),
  });
  let data: unknown;
  try {
    data = await response.json();
  } catch {
    data = undefined;
  }
  return { status: response.status, data };
}

function problemOf(data: unknown, fallback: Problem): Problem {
  const problem = (data as { problem?: unknown } | undefined)?.problem;
  return typeof problem === 'string' ? (problem as Problem) : fallback;
}

/** Runs a call, turning a network failure into a refusal the page can show. */
async function attempt<T>(run: () => Promise<Answer<T>>): Promise<Answer<T>> {
  try {
    return await run();
  } catch {
    return { ok: false, problem: 'offline' };
  }
}

/** Asks for something that has no more answer than done or why not. */
const deed = (path: string, body: object): Promise<Answer> =>
  attempt<object>(async () => {
    const { status, data } = await call(`${ACCOUNT}/${path}`, body);
    return status === 200 ? { ok: true } : { ok: false, problem: problemOf(data, 'offline') };
  });

export const accountApi: AccountApi = {
  async me() {
    try {
      const { status, data } = await call(`${ACCOUNT}/me`);
      return status === 200 ? (data as Me) : undefined;
    } catch {
      return undefined;
    }
  },
  sendCode: (email) =>
    attempt<object>(async () => {
      const { status } = await call(`${AUTH}/email-otp/send-verification-otp`, {
        email,
        type: 'sign-in',
      });
      if (status === 429) return { ok: false, problem: 'many' };
      return status === 200 ? { ok: true } : { ok: false, problem: 'code' };
    }),
  signInWithCode: (email, code) =>
    attempt<object>(async () => {
      const { status } = await call(`${AUTH}/sign-in/email-otp`, { email, otp: code });
      return status === 200 ? { ok: true } : { ok: false, problem: 'code' };
    }),
  signInWith: (provider) =>
    attempt<object>(async () => {
      const { status, data } = await call(`${AUTH}/sign-in/social`, {
        provider,
        callbackURL: window.location.href,
      });
      const url = (data as { url?: unknown } | undefined)?.url;
      if (status !== 200 || typeof url !== 'string') return { ok: false, problem: 'offline' };
      window.location.assign(url);
      return { ok: true };
    }),
  setUp: (birthDate, name) =>
    attempt<{ name: string }>(async () => {
      const { status, data } = await call(`${ACCOUNT}/setup`, { birthDate, name });
      if (status === 200) return { ok: true, name: (data as { name: string }).name };
      return { ok: false, problem: problemOf(data, 'offline') };
    }),
  changeName: (name) =>
    attempt<{ name: string }>(async () => {
      const { status, data } = await call(`${ACCOUNT}/name`, { name });
      if (status === 200) return { ok: true, name: (data as { name: string }).name };
      const until = (data as { until?: unknown } | undefined)?.until;
      return {
        ok: false,
        problem: problemOf(data, 'offline'),
        ...(typeof until === 'string' && { until }),
      };
    }),
  makeLook: (look) =>
    attempt<object>(async () => {
      const { status, data } = await call(`${ACCOUNT}/look`, { look });
      if (status === 200) return { ok: true };
      return { ok: false, problem: problemOf(data, 'offline') };
    }),
  data: () =>
    attempt<{ file: Blob; name: string }>(async () => {
      const response = await fetch(`${ACCOUNT}/data`, { credentials: 'same-origin' });
      if (!response.ok) {
        const data: unknown = await response.json().catch(() => undefined);
        return { ok: false, problem: problemOf(data, 'offline') };
      }
      const given = /filename="([^"]+)"/.exec(response.headers.get('content-disposition') ?? '');
      return { ok: true, file: await response.blob(), name: given?.[1] ?? 'fishly.txt' };
    }),
  leave: (name) =>
    attempt<{ leaves: string }>(async () => {
      const { status, data } = await call(`${ACCOUNT}/leave`, { name });
      if (status === 200) return { ok: true, leaves: (data as { leaves: string }).leaves };
      return { ok: false, problem: problemOf(data, 'offline') };
    }),
  stay: () =>
    attempt<object>(async () => {
      const { status, data } = await call(`${ACCOUNT}/stay`, {});
      if (status === 200) return { ok: true };
      return { ok: false, problem: problemOf(data, 'offline') };
    }),
  choose: (id) => deed('choose', { id }),
  makeCharacter: (name) => deed('character', { name }),
  leaveCharacter: (id, name) => deed('character/leave', { id, name }),
  keepCharacter: (id) => deed('character/stay', { id }),
  async signOut() {
    try {
      await call(`${AUTH}/sign-out`, {});
    } catch {
      // Signed out or not, the page reloads to the start.
    }
  },
};

/** What each refusal means, in the game's words. */
export function explain(problem: Problem, until?: string): string {
  switch (problem) {
    case 'length':
      return 'Names are 3 to 16 characters long.';
    case 'characters':
      return 'Names use only letters, numbers and _.';
    case 'rude':
      return 'That name is not allowed. Try another.';
    case 'reserved':
      return 'Names cannot look like staff or the game itself.';
    case 'taken':
      return 'Someone already has that name.';
    case 'date':
      return 'That date does not look right.';
    case 'age':
      return 'Fishly is for players aged 13 and over.';
    case 'wait':
      return until
        ? `You can change your name again on ${new Date(until).toLocaleDateString()}.`
        : 'You changed your name recently.';
    case 'code':
      return 'That did not work. Check the code, or ask for a new one.';
    case 'signed-out':
      return 'You were signed out. Please sign in again.';
    case 'held':
      return 'You cannot play for now, so this stays as it is.';
    case 'look':
      return 'That look is not one the game has.';
    case 'made':
      return 'Your character is already made.';
    case 'many':
      return 'Too many codes were asked for. The last one may still work, or try again in a quarter of an hour.';
    case 'set-up':
      return 'Your player is made already. Load the page again.';
    case 'typed':
      return 'That is not your name. Nothing has been deleted.';
    case 'gone':
      return 'That character cannot be played now.';
    case 'most':
      return 'You have three characters already. One that is being deleted keeps its place until it is gone.';
    case 'not-set-up':
      return 'Load the page again to set up your account first.';
    case 'files':
      return 'You have had it a few times today. Try again tomorrow.';
    case 'offline':
      return 'The game server cannot be reached. Try again in a moment.';
  }
}
