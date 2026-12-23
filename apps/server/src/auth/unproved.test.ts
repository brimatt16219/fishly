import { afterAll, beforeAll, expect, it, vi } from 'vitest';
import { type OpenDatabase, openDatabase } from '../db/database.ts';
import { authAccount, authUser } from '../db/schema.ts';
import { AUTH_PATH, makeAuth } from './auth.ts';

/**
 * Discord also signs in people who never proved that their email address is
 * theirs, and says so. Such an address must open nobody's player, and make none
 * that its real owner would later share: least of all the game's owner.
 */
const PAGE = 'http://localhost:5173';
const THEIRS = 'victim@example.test';
let database: OpenDatabase;
let discord = { id: '1', email: THEIRS, verified: false };
const real = globalThis.fetch;

beforeAll(async () => {
  database = await openDatabase();
  vi.stubGlobal('fetch', async (input: string | URL | Request, init?: RequestInit) => {
    const url = String(input instanceof Request ? input.url : input);
    if (url.includes('discord.com/api/oauth2/token')) {
      return Response.json({ access_token: 'x', token_type: 'Bearer', scope: 'identify email' });
    }
    if (url.includes('discord.com/api/users/')) {
      return Response.json({ ...discord, username: 'x', avatar: null, discriminator: '0' });
    }
    return real(input, init);
  });
}, 30_000);
afterAll(async () => {
  vi.unstubAllGlobals();
  await database.close();
});

function signIn() {
  const codes = new Map<string, string>();
  const { auth } = makeAuth({
    db: database.db,
    baseURL: PAGE,
    secret: 'a-test-secret-that-is-long-enough-0123456789',
    sendCode: async (email, code) => {
      codes.set(email, code);
    },
    discord: { clientId: 'id', clientSecret: 'secret' },
  });
  const cookies = new Map<string, string>();
  const ask = async (path: string, body?: object) => {
    const response = await auth.handler(
      new Request(`${PAGE}${AUTH_PATH}${path}`, {
        method: body ? 'POST' : 'GET',
        headers: {
          origin: PAGE,
          cookie: [...cookies].map(([name, value]) => `${name}=${value}`).join('; '),
          ...(body && { 'content-type': 'application/json' }),
        },
        ...(body && { body: JSON.stringify(body) }),
      }),
    );
    for (const line of response.headers.getSetCookie()) {
      const [pair = ''] = line.split(';');
      cookies.set(pair.slice(0, pair.indexOf('=')), pair.slice(pair.indexOf('=') + 1));
    }
    return response;
  };
  return {
    async byDiscord(): Promise<string | undefined> {
      const start = await ask('/sign-in/social', { provider: 'discord', callbackURL: PAGE });
      const { url } = (await start.json()) as { url: string };
      const state = new URL(url).searchParams.get('state');
      await ask(`/callback/discord?code=x&state=${state}`);
      return this.who();
    },
    async byCode(email: string): Promise<string | undefined> {
      await ask('/email-otp/send-verification-otp', { email, type: 'sign-in' });
      await ask('/sign-in/email-otp', { email, otp: codes.get(email) });
      return this.who();
    },
    async who(): Promise<string | undefined> {
      const session = (await (await ask('/get-session')).json()) as {
        user: { email: string };
      } | null;
      return session?.user.email;
    },
  };
}

it('does not make a person from an address that Discord says is not proved', async () => {
  expect(await signIn().byDiscord()).toBeUndefined();
  expect(await database.db.$count(authUser)).toBe(0);
});

it('does not let one into the player whose address it is', async () => {
  expect(await signIn().byCode(THEIRS)).toBe(THEIRS);
  expect(await signIn().byDiscord()).toBeUndefined();
  expect(await database.db.$count(authAccount)).toBe(0);
});

it('takes a proved one, for the same person as the emailed code', async () => {
  discord = { ...discord, verified: true };
  expect(await signIn().byDiscord()).toBe(THEIRS);
  expect(await database.db.$count(authUser)).toBe(1);
});
