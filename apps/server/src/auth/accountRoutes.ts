import type { Content } from '@fishly/content/secret';
import { type CharacterLook, readLook, savedLook, unearnedParts } from '@fishly/shared';
import type { Application, Request, Response } from 'express';
import type { PlayerStore } from '../db/PlayerStore.ts';
import { heldBy, standingOf } from '../db/sanctions.ts';
import type { Auth, SignInMethods } from './auth.ts';
import { ageOn, checkName, YOUNGEST } from './names.ts';

/** Where the page asks about its player, on its own address. */
export const ACCOUNT_PATH = '/game/account';

/** What the page is told about whoever is signed in. */
export type Me =
  | { signedIn: false; methods: SignInMethods }
  | { signedIn: true; setUp: false }
  | {
      signedIn: true;
      setUp: true;
      name: string;
      nextNameChange: string | null;
      /** Nothing until the player has made their character. */
      look: CharacterLook | null;
      /** Whether the body may be chosen once more, at the wardrobe. */
      canRemake: boolean;
    };

export interface AccountRouteOptions {
  auth: Auth;
  methods: SignInMethods;
  /** Whether a request from this page address may change anything. */
  trusts: (origin: string | undefined) => boolean;
  store: PlayerStore;
  content: Content;
  /** The time now. Tests set it. */
  now?: () => Date;
}

/**
 * The page's questions about its player, beside Better Auth's own routes:
 * who is signed in, the age check and first name, and a name change.
 */
export function addAccountRoutes(app: Application, options: AccountRouteOptions): void {
  const { auth, methods, store } = options;
  const now = options.now ?? (() => new Date());

  // A change must come from the game's own page, never from another site
  // using this browser's sign-in.
  app.post(`${ACCOUNT_PATH}/{*rest}`, (request, response, next) => {
    if (options.trusts(request.headers.origin)) next();
    else send(response, 403, { problem: 'origin' });
  });

  const userOf = async (request: Request): Promise<string | undefined> => {
    const session = await auth.api.getSession({ headers: headersOf(request) });
    return session?.user.id;
  };

  app.get(`${ACCOUNT_PATH}/me`, async (request, response) => {
    const userId = await userOf(request);
    if (!userId) return send(response, 200, { signedIn: false, methods } satisfies Me);
    const standing = await store.signedIn(userId);
    if (standing.state === 'new') return send(response, 200, { signedIn: true, setUp: false });
    const next = await store.nextNameChange(standing.player.id);
    return send(response, 200, {
      signedIn: true,
      setUp: true,
      name: standing.player.name ?? '',
      nextNameChange: next ? next.toISOString() : null,
      look: savedLook(standing.player.look, options.content.looks) ?? null,
      canRemake: standing.player.canRemake,
    } satisfies Me);
  });

  // The age check and the first name, in one step. Someone under 13 is
  // turned away and their sign-in forgotten; they may try again.
  app.post(`${ACCOUNT_PATH}/setup`, async (request, response) => {
    const userId = await userOf(request);
    if (!userId) return send(response, 401, { problem: 'signed-out' });
    // Only once: past here a name changes under its own rules, and nobody's sign-in is forgotten.
    if ((await store.signedIn(userId)).state !== 'new') {
      return send(response, 409, { problem: 'set-up' });
    }
    const body = readBody(request);
    const birthDate = typeof body.birthDate === 'string' ? body.birthDate : '';
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const age = ageOn(birthDate, now().toISOString().slice(0, 10));
    if (age === undefined) return send(response, 400, { problem: 'date' });
    if (age < YOUNGEST) {
      await store.forgetSignIn(userId);
      return send(response, 403, { problem: 'age' });
    }
    const problem = checkName(name);
    if (problem) return send(response, 400, { problem });
    const first = options.content.rods[0];
    if (!first) throw new Error('The game data has no rods');
    const made = await store.setUp(userId, name, first.id);
    if (!made.ok) return send(response, 409, { problem: made.problem });
    return send(response, 200, { name });
  });

  // The character, made once after the name. Later changes of clothes are
  // made at a wardrobe in the room; the body stays as chosen here.
  app.post(`${ACCOUNT_PATH}/look`, async (request, response) => {
    const userId = await userOf(request);
    if (!userId) return send(response, 401, { problem: 'signed-out' });
    const standing = await store.signedIn(userId);
    if (standing.state === 'new') return send(response, 409, { problem: 'not-set-up' });
    const looks = options.content.looks;
    if (savedLook(standing.player.look, looks)) return send(response, 409, { problem: 'made' });
    const look = readLook(readBody(request).look, looks);
    // Nobody has earned anything yet.
    if (!look || unearnedParts(look, looks, options.content, []).length > 0) {
      return send(response, 400, { problem: 'look' });
    }
    await store.setLook(standing.player.id, look);
    return send(response, 200, { look });
  });

  app.post(`${ACCOUNT_PATH}/name`, async (request, response) => {
    const userId = await userOf(request);
    if (!userId) return send(response, 401, { problem: 'signed-out' });
    const standing = await store.signedIn(userId);
    if (standing.state === 'new') return send(response, 409, { problem: 'not-set-up' });
    // Nor may somebody who cannot play choose what others would read.
    const { id } = standing.player;
    const words = (await standingOf(store.db, [id])).get(id)?.words ?? [];
    if (heldBy(words)) return send(response, 403, { problem: 'held' });
    const body = readBody(request);
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const problem = checkName(name);
    if (problem) return send(response, 400, { problem });
    const changed = await store.changeName(standing.player.id, name, now());
    if (!changed.ok) {
      return send(response, 409, {
        problem: changed.problem,
        ...(changed.problem === 'wait' && { until: changed.until.toISOString() }),
      });
    }
    return send(response, 200, { name });
  });
}

/** A Node request's headers as the Fetch `Headers` Better Auth reads. */
export function headersOf(request: { headers: Record<string, string | string[] | undefined> }) {
  const headers = new Headers();
  for (const [key, value] of Object.entries(request.headers)) {
    if (typeof value === 'string') headers.set(key, value);
    else if (Array.isArray(value)) for (const one of value) headers.append(key, one);
  }
  return headers;
}

function readBody(request: Request): Record<string, unknown> {
  const body: unknown = request.body;
  return typeof body === 'object' && body !== null ? (body as Record<string, unknown>) : {};
}

function send(response: Response, status: number, body: unknown): void {
  response.status(status).json(body);
}
