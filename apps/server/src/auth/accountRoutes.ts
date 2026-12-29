import { randomUUID } from 'node:crypto';
import { matchMaker } from '@colyseus/core';
import { SOCIAL } from '@fishly/content';
import type { Content } from '@fishly/content/secret';
import { type CharacterLook, readLook, savedLook, unearnedParts } from '@fishly/shared';
import type { Application, Request, Response } from 'express';
import { type Character, choose, listCharacters, makeCharacter } from '../db/characters.ts';
import { listFriends } from '../db/friends.ts';
import { askCharacterToLeave, askToLeave, stay, takeBack } from '../db/leaving.ts';
import type { PlayerStore } from '../db/PlayerStore.ts';
import { fileInWords, playersFile } from '../db/playersFile.ts';
import { heldBy, standingOf } from '../db/sanctions.ts';
import { Allowance } from '../edge/Allowance.ts';
import { Social } from '../social/Social.ts';
import type { Auth, SignInMethods } from './auth.ts';
import { ageOn, checkName, YOUNGEST } from './names.ts';

/** Where the page asks about its player, on its own address. */
export const ACCOUNT_PATH = '/game/account';

/** A character, as the page shows it where one is chosen. */
export interface CharacterView {
  id: string;
  name: string;
  /** Nothing until they have been made in the creator. */
  look: CharacterLook | null;
  level: number;
  seen: string;
  /** When this one is deleted, if that was asked for: until then it can be taken back. */
  leaves: string | null;
}

/** What the page is told about whoever is signed in. */
export type Me =
  | { signedIn: false; methods: SignInMethods }
  | { signedIn: true; setUp: false }
  | {
      signedIn: true;
      setUp: true;
      /** All their characters, the oldest first, and which of them is played. None before one is chosen. */
      characters: CharacterView[];
      playing: string | null;
      /** Of the one that is played, as is what follows. Empty without one. */
      name: string;
      nextNameChange: string | null;
      /** Nothing until the player has made their character. */
      look: CharacterLook | null;
      /** Whether the body may be chosen once more, at the wardrobe. */
      canRemake: boolean;
      /** When the account is deleted, if that was asked for: until then it can be taken back. */
      leaves: string | null;
    };

export interface AccountRouteOptions {
  auth: Auth;
  methods: SignInMethods;
  /** Whether a request from this page address may change anything. */
  trusts: (origin: string | undefined) => boolean;
  store: PlayerStore;
  content: Content;
  /** The key that a ban is remembered by once its player is gone (`db/bars.ts`). */
  barKey: Buffer;
  /** The time now. Tests set it. */
  now?: () => Date;
}

/**
 * The page's questions about its player, beside Better Auth's own routes:
 * who is signed in, the age check and first name, a name change, and which
 * of their characters they play.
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

  // What is said here is of one person: nobody on the way keeps a copy.
  app.use(ACCOUNT_PATH, (_request, response, next) => {
    response.setHeader('Cache-Control', 'no-store');
    next();
  });

  const levels = options.content.levels;
  const viewOf = ({ id, name, look, level, seenAt, leavesAt }: Character): CharacterView => ({
    id,
    name,
    look: savedLook(look, options.content.looks) ?? null,
    level,
    seen: seenAt.toISOString(),
    leaves: leavesAt?.toISOString() ?? null,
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
    const characters = (await listCharacters(store.db, standing.accountId, levels)).map(viewOf);
    if (standing.state === 'none') {
      return send(response, 200, {
        signedIn: true,
        setUp: true,
        characters,
        playing: null,
        name: '',
        nextNameChange: null,
        look: null,
        canRemake: false,
        leaves: standing.leavesAt?.toISOString() ?? null,
      } satisfies Me);
    }
    const next = await store.nextNameChange(standing.player.id);
    return send(response, 200, {
      signedIn: true,
      setUp: true,
      characters,
      playing: standing.player.id,
      name: standing.player.name ?? '',
      nextNameChange: next ? next.toISOString() : null,
      look: savedLook(standing.player.look, options.content.looks) ?? null,
      canRemake: standing.player.canRemake,
      leaves: standing.player.leavesAt?.toISOString() ?? null,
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
    const made = await store.setUp(userId, name, first.id, options.barKey);
    if (!made.ok) return send(response, 409, { problem: made.problem });
    return send(response, 200, { name });
  });

  // The character, made once after the name. Later changes of clothes are
  // made at a wardrobe in the room; the body stays as chosen here.
  app.post(`${ACCOUNT_PATH}/look`, async (request, response) => {
    const userId = await userOf(request);
    if (!userId) return send(response, 401, { problem: 'signed-out' });
    const standing = await store.signedIn(userId);
    if (standing.state !== 'ready') return send(response, 409, { problem: 'not-set-up' });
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
    if (standing.state !== 'ready') return send(response, 409, { problem: 'not-set-up' });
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

  /** Tells the page that plays the character of before, and the friends of the account. */
  async function switched(before: string | null, id: string): Promise<void> {
    if (before === null || before === id) return;
    const social = new Social(matchMaker.presence);
    social.tell(before, { kind: 'taken', turn: { at: now().getTime(), by: randomUUID() } });
    // Their friends see them by another name from here on.
    for (const { playerId } of await listFriends(store.db, id, SOCIAL.friends)) {
      social.tell(playerId, { kind: 'friends' });
    }
  }

  // Whom they play from now on. A page that plays another of theirs makes way, on whatever
  // server it is, and `claim` sees to it that it writes nothing more.
  app.post(`${ACCOUNT_PATH}/choose`, async (request, response) => {
    const userId = await userOf(request);
    if (!userId) return send(response, 401, { problem: 'signed-out' });
    const { id } = readBody(request);
    const chosen = isId(id) ? await choose(store.db, userId, id) : undefined;
    if (!chosen || !isId(id)) return send(response, 409, { problem: 'gone' });
    await switched(chosen.before, id);
    return send(response, 200, {});
  });

  // Another character. The age was checked with the first, and is not asked again.
  app.post(`${ACCOUNT_PATH}/character`, async (request, response) => {
    const userId = await userOf(request);
    if (!userId) return send(response, 401, { problem: 'signed-out' });
    const body = readBody(request);
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const problem = checkName(name);
    if (problem) return send(response, 400, { problem });
    const first = options.content.rods[0];
    if (!first) throw new Error('The game data has no rods');
    const made = await makeCharacter(store.db, userId, name, first.id);
    if (!made.ok) return send(response, made.problem === 'held' ? 403 : 409, made);
    await switched(made.before, made.id);
    return send(response, 200, { id: made.id, name });
  });

  // Asks for one character to be deleted. The account and the others stay, and so does the sign-in.
  app.post(`${ACCOUNT_PATH}/character/leave`, async (request, response) => {
    const userId = await userOf(request);
    if (!userId) return send(response, 401, { problem: 'signed-out' });
    const { id, name } = readBody(request);
    const typed = typeof name === 'string' ? name : '';
    const asked = isId(id)
      ? await askCharacterToLeave(store.db, userId, id, typed)
      : { ok: false as const, problem: 'gone' as const };
    if (!asked.ok || !isId(id)) return send(response, 409, asked);
    // It may be played at this moment, in another window.
    new Social(matchMaker.presence).tell(id, { kind: 'away' });
    return send(response, 200, { leaves: asked.at.toISOString() });
  });

  app.post(`${ACCOUNT_PATH}/character/stay`, async (request, response) => {
    const userId = await userOf(request);
    if (!userId) return send(response, 401, { problem: 'signed-out' });
    const { id } = readBody(request);
    if (isId(id)) await takeBack(store.db, userId, id);
    return send(response, 200, {});
  });

  // Everything held about them, as a file. Also for somebody who may not play.
  app.get(`${ACCOUNT_PATH}/data`, async (request, response) => {
    const userId = await userOf(request);
    if (!userId) return send(response, 401, { problem: 'signed-out' });
    if (!files.take(userId)) return send(response, 429, { problem: 'files' });
    const file = await playersFile(store.db, userId, now());
    const asData = request.query.as === 'data';
    response.setHeader(
      'Content-Disposition',
      `attachment; filename="fishly-${file.made.slice(0, 10)}.${asData ? 'json' : 'txt'}"`,
    );
    response.type(asData ? 'json' : 'text/plain; charset=utf-8');
    response.send(asData ? JSON.stringify(file, null, 1) : fileInWords(file));
    return undefined;
  });

  // Asks for the account to be deleted. It signs them out everywhere, this browser too.
  app.post(`${ACCOUNT_PATH}/leave`, async (request, response) => {
    const userId = await userOf(request);
    if (!userId) return send(response, 401, { problem: 'signed-out' });
    const { name } = readBody(request);
    const asked = await askToLeave(store.db, userId, typeof name === 'string' ? name : '');
    if (!asked.ok) {
      return send(response, 409, { problem: asked.problem === 'typed' ? 'typed' : 'not-set-up' });
    }
    // Whatever room has them, on this server or another, closes their page.
    const social = new Social(matchMaker.presence);
    for (const id of asked.playerIds) social.tell(id, { kind: 'away' });
    return send(response, 200, { leaves: asked.at.toISOString() });
  });

  app.post(`${ACCOUNT_PATH}/stay`, async (request, response) => {
    const userId = await userOf(request);
    if (!userId) return send(response, 401, { problem: 'signed-out' });
    await stay(store.db, userId);
    return send(response, 200, {});
  });
}

/** Whether it has the form of a player's id: the database refuses to look for anything else. */
const isId = (value: unknown): value is string =>
  typeof value === 'string' && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);

/** Files one person may ask for in a day: each reads every table. */
const files = new Allowance(6, 24 * 60 * 60_000).shared('files');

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
