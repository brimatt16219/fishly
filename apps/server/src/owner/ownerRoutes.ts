import { matchMaker } from '@colyseus/core';
import { SEA_EVENTS, STALLS } from '@fishly/content';
import type { OwnerAnswers, OwnerAsk, OwnerDeed, OwnerProblem } from '@fishly/shared/owner';
import type { Application, NextFunction, Request, Response } from 'express';
import express from 'express';
import { headersOf } from '../auth/accountRoutes.ts';
import type { Auth } from '../auth/auth.ts';
import { charactersBeside } from '../db/characters.ts';
import {
  dismiss,
  gainsOf,
  give,
  guildOf,
  isNamed,
  joke,
  judge,
  lift,
  NotDone,
  playersOf,
  putAway,
  resetGuild,
  resetName,
  takeGains,
  wordNamed,
} from '../db/moderation.ts';
import type { SeatKey } from '../db/moving.ts';
import { readOddSales } from '../db/oddSales.ts';
import {
  findPlayers,
  flaggedNow,
  heldNow,
  openCases,
  playerFile,
  readNotes,
  readNumbers,
  readRecord,
  unreadNotes,
} from '../db/ownerViews.ts';
import type { PlayerStore } from '../db/PlayerStore.ts';
import { jokeCalled } from '../db/switches.ts';
import { sayFault } from '../edge/faults.ts';
import { forgetBoards } from '../room/Boards.ts';
import { Often } from '../social/Often.ts';
import { Social } from '../social/Social.ts';
import { type PageFile, pageHtml, readPageFiles } from './pageFiles.ts';
import { readAsk, readDeed } from './readOwner.ts';

/**
 * The owner's page (task 4.14), and all it asks and does.
 *
 * - **Who the owner is** is asked of the sign-in for every single request: a
 *   verified email address that stands in the server's own settings. Nothing
 *   a page says counts for anything.
 * - **To everybody else there is nothing here.** They are passed on, and get the
 *   very answer the server gives for an address it does not know.
 * - **A stolen sign-in is worth little.** To see anything the owner must have
 *   signed in within half a day, and for whatever weighs heavily within a
 *   quarter of an hour. A sign-in kept by a browser for a month does neither.
 * - **No other site can use the owner's browser.** Everything is a POST, with
 *   the page's own address as its origin.
 */

/** Where the game server answers. On the page's side it is under /game, as everything of Colyseus's is. */
export const OWNER_PATH = '/owner';
const PAGE_BASE = '/game/owner';

const MINUTE = 60_000;
/** How long after signing in the page shows anything, and does what weighs heavily. */
export const LOOK_MINUTES = 12 * 60;
export const HEAVY_MINUTES = 15;
/** What can be done in an hour: far more than anybody needs, and an end to what a thief could. */
const deeds = new Often(120, 60 * MINUTE).shared('deeds of the owner');
const heavyDeeds = new Often(20, 60 * MINUTE).shared('heavy deeds of the owner');

export interface OwnerRouteOptions {
  auth: Auth;
  /** Whether a request from this page address may change anything. */
  trusts: (origin: string | undefined) => boolean;
  store: PlayerStore;
  /** Email addresses of the owners, in small letters (`FISHLY_OWNERS`). */
  owners: ReadonlySet<string>;
  /** The address appeals go to, to show what a player will read. */
  appeals?: string | undefined;
  /** Reads the page's files again each time, so that a change to them shows. */
  devTools?: boolean;
  report?: ((error: unknown, place: string) => void) | undefined;
  now?: () => number;
}

/** The addresses in `FISHLY_OWNERS`, parted by commas. */
export const readOwners = (setting: string | undefined): ReadonlySet<string> =>
  new Set(
    (setting ?? '')
      .split(',')
      .map((address) => address.trim().toLowerCase())
      .filter((address) => address.includes('@')),
  );

/** An owner, by the id of their sign-in, and when they last signed in on this browser. */
interface Owner {
  id: string;
  signedInAt: number;
}

class Again extends Error {}

export function addOwnerRoutes(app: Application, options: OwnerRouteOptions): void {
  const { auth, store, owners, trusts } = options;
  if (owners.size === 0) return;
  const now = options.now ?? Date.now;
  const readJson = express.json({ limit: '16kb' });
  const report = options.report ?? (() => {});
  let files: Map<string, PageFile> | undefined;

  const ownerOf = async (request: Request): Promise<Owner | undefined> => {
    // Without a cookie there is nobody to ask about.
    if (!request.headers.cookie) return undefined;
    const session = await auth.api.getSession({ headers: headersOf(request) });
    if (!session?.user.emailVerified) return undefined;
    if (!owners.has(session.user.email.toLowerCase())) return undefined;
    return { id: session.user.id, signedInAt: new Date(session.session.createdAt).getTime() };
  };

  /** Stops here unless they signed in lately enough. */
  const lately = ({ signedInAt }: Owner, minutes: number): void => {
    if (now() - signedInAt > minutes * MINUTE) throw new Again();
  };

  const page = (request: Request, response: Response, next: NextFunction): void => {
    if (!files || options.devTools) files = readPageFiles();
    if (request.path === '/') {
      response.type('html').send(pageHtml(PAGE_BASE));
      return;
    }
    const file = files.get(request.path.replace(/^\/code\//, ''));
    if (request.path.startsWith('/code/') && file) response.type(file.type).send(file.text);
    else next();
  };

  const handle = async (request: Request, response: Response, next: NextFunction) => {
    const owner = await ownerOf(request).catch((error: unknown) => {
      report(error, 'asking who the owner is');
      return undefined;
    });
    if (!owner) return next();
    const reading = request.method === 'GET';
    const posting =
      request.method === 'POST' &&
      trusts(request.headers.origin) &&
      ['same-origin', undefined].includes(
        request.headers['sec-fetch-site'] as string | undefined,
      ) &&
      (request.path === '/ask' || request.path === '/do');
    if (!reading && !posting) return next();
    for (const [name, value] of Object.entries(HEADERS)) response.setHeader(name, value);
    if (reading) return page(request, response, next);
    const refuse = (status: number, problem: OwnerProblem): void => {
      response.status(status).json({ problem });
    };
    try {
      await new Promise<void>((done, failed) =>
        readJson(request, response, (error?: unknown) => (error ? failed(error) : done())),
      ).catch(() => {
        throw new NotDone('bad');
      });
      lately(owner, LOOK_MINUTES);
      if (request.path === '/ask') {
        const ask = readAsk(request.body, now());
        if (!ask) throw new NotDone('bad');
        response.json(await answer(ask));
        return;
      }
      const deed = readDeed(request.body, now());
      if (!deed) throw new NotDone('bad');
      const heavy = await weighsHeavily(deed);
      if (heavy) lately(owner, HEAVY_MINUTES);
      const counts = deed.do !== 'noted';
      if ((counts && !deeds.did(owner.id)) || (heavy && !heavyDeeds.did(owner.id))) {
        throw new NotDone('many');
      }
      await run(owner, deed);
      response.json({ ok: true });
    } catch (error) {
      if (error instanceof Again) return refuse(401, 'again');
      if (error instanceof NotDone) return refuse(error.why === 'bad' ? 400 : 409, error.why);
      sayFault("Something on the owner's page failed:", error);
      report(error, "the owner's page");
      response.status(500).json({ problem: 'failed' });
    }
  };
  app.use(OWNER_PATH, (request, response, next) => {
    // Such as the page's files missing on the host: that must never stop the game.
    handle(request, response, next).catch((error: unknown) => {
      sayFault("The owner's page could not be sent:", error);
      report(error, "the owner's page");
      if (!response.headersSent) response.status(500).end();
    });
  });

  // ---------------------------------------------------------- asking

  const social = (): Social => new Social(matchMaker.presence);
  const isPlaying = async (playerId: string): Promise<boolean> =>
    (await social().where(playerId)) !== undefined;

  async function answer(ask: OwnerAsk): Promise<OwnerAnswers[OwnerAsk['ask']]> {
    const { db } = store;
    const written = options.appeals ? { appeals: options.appeals } : {};
    switch (ask.ask) {
      case 'inbox':
        return {
          cases: await openCases(db, isPlaying),
          flagged: await flaggedNow(db),
          notes: await unreadNotes(db),
          held: await heldNow(db),
          ...written,
        };
      case 'find':
        return { players: await findPlayers(db, ask.name) };
      case 'player': {
        const file = await playerFile(db, ask.id);
        if (!file) throw new NotDone('gone');
        const mine = await playersOf(db, owners);
        return { ...file, playing: await isPlaying(ask.id), owner: mine.has(ask.id), ...written };
      }
      case 'gains':
        return gainsOf(db, ask.id, new Date(ask.since));
      case 'notes':
        return readNotes(db, ask.read);
      case 'numbers':
        return readNumbers(db, ask.days);
      case 'record':
        return readRecord(db, ask.before);
      case 'sales':
        return readOddSales(db, STALLS);
      case 'joke': {
        const on = await jokeCalled(db);
        const { jokes } = SEA_EVENTS.joke;
        return {
          jokes: jokes.map(({ id, name, line, luck }) => ({ id, name, line, luck })),
          ...(on && { on }),
        };
      }
    }
  }

  // ----------------------------------------------------------- doing

  /** What puts somebody out of the game, or moves what they have. */
  async function weighsHeavily(deed: OwnerDeed): Promise<boolean> {
    // A joke reaches every player there is.
    if (deed.do === 'gains' || deed.do === 'joke') return true;
    const kind =
      deed.do === 'give'
        ? deed.kind
        : deed.do === 'lift'
          ? (await wordNamed(store.db, deed.id))?.kind
          : undefined;
    return kind === 'suspension' || kind === 'ban' || kind === 'gains';
  }

  /** Has a player's page go for a moment, so that nobody else writes what they have, and holds their place until `task` is done. */
  async function inTheirPlace<T>(
    playerId: string,
    task: (seat: SeatKey) => Promise<T>,
  ): Promise<T> {
    social().tell(playerId, { kind: 'away' });
    const seat = await store.claim(playerId);
    try {
      return await task(seat);
    } finally {
      await store.giveUp(seat);
    }
  }

  /** What was said of one character holds for whichever of the account's is played. */
  async function tellAll(playerId: string): Promise<void> {
    for (const id of await charactersBeside(store.db, playerId)) {
      social().tell(id, { kind: 'words' });
    }
  }

  /** Fish that went may have swum in the hall of their guild: whoever stands there sees them gone. */
  async function showHall(playerId: string): Promise<void> {
    const guildId = await guildOf(store.db, playerId);
    if (guildId) social().tellGuild(guildId, { kind: 'hall' });
  }

  async function run({ id: byId }: Owner, deed: OwnerDeed): Promise<void> {
    const { db } = store;
    const about = 'playerId' in deed ? deed.playerId : undefined;
    if (about && (await playersOf(db, owners)).has(about)) throw new NotDone('own');
    switch (deed.do) {
      case 'give':
        await give(db, byId, deed);
        break;
      case 'gains':
        // Asked before the player's page is made to go.
        if (!(await isNamed(db, deed.playerId, deed.typed))) throw new NotDone('typed');
        await inTheirPlace(deed.playerId, (seat) => takeGains(db, byId, seat, deed));
        await showHall(deed.playerId);
        break;
      case 'name':
        await resetName(db, byId, deed);
        break;
      case 'lift': {
        const word = await wordNamed(db, deed.id);
        // Of a character who is gone, with no other in the account, nothing can be undone until there is one.
        if (!word?.playerId || word.liftedAt) throw new NotDone('gone');
        const { playerId, kind } = word;
        if (kind === 'gains') {
          await inTheirPlace(playerId, (seat) => lift(db, byId, seat, deed.id));
        } else await lift(db, byId, playerId, deed.id);
        await tellAll(playerId);
        break;
      }
      case 'close':
        await dismiss(db, byId, deed.reports);
        break;
      case 'guild':
        await resetGuild(db, deed.guildId, byId, deed.reports);
        social().tellGuild(deed.guildId, { kind: 'changed' });
        break;
      case 'watch':
        await judge(db, byId, deed);
        break;
      case 'noted':
        await putAway(db, deed.noteId, deed.read);
        break;
      case 'joke':
        await joke(db, byId, deed.joke);
        break;
    }
    if (about) await tellAll(about);
    forgetBoards(db);
  }
}

/**
 * On everything the owner is sent: kept by nobody, shown inside no other
 * page, and running no code but its own even if a player found a way to
 * write some into a name.
 */
const HEADERS: Readonly<Record<string, string>> = {
  'Cache-Control': 'no-store',
  'Content-Security-Policy':
    "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-Robots-Tag': 'noindex',
};
