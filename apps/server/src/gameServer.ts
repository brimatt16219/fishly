import type { Server as HttpServer } from 'node:http';
import { performance } from 'node:perf_hooks';
import { matchMaker, Server } from '@colyseus/core';
import { Encoder } from '@colyseus/schema';
import { WebSocketTransport } from '@colyseus/ws-transport';
import { ROOM_NAME } from '@fishly/shared';
import express from 'express';
import { ACCOUNT_PATH, addAccountRoutes } from './auth/accountRoutes.ts';
import type { makeAuth } from './auth/auth.ts';
import { addAuthRoutes } from './auth/authRoutes.ts';
import type { Listen } from './db/database.ts';
import type { ErrorLog, ErrorReport } from './db/ErrorLog.ts';
import type { PlayerStore } from './db/PlayerStore.ts';
import { Tallies } from './db/tallies.ts';
import { messageOf, quietLog, sayFault } from './edge/faults.ts';
import { closeToOtherSites, guard } from './edge/guard.ts';
import { addErrorRoutes } from './errorRoutes.ts';
import { ownAddress, passOn } from './many/doorway.ts';
import { HEALTH_PATH, healthRoutes } from './many/health.ts';
import type { Load } from './many/Roster.ts';
import { Together } from './many/together.ts';
import { addOwnerRoutes } from './owner/ownerRoutes.ts';
import { IslandRoom, islandSettings } from './room/IslandRoom.ts';

/** The port the game server listens on in development. The page reaches it through Vite. */
export const GAME_PORT = 2567;

/**
 * Room for the whole state of an island as a browser is given it on joining. Colyseus keeps
 * 16 KB for it and says so in the log each time that is too little; a full island of 20
 * players needs some 20 KB. A room takes its buffer as it opens, so this stands before any does.
 */
Encoder.BUFFER_SIZE = 96 * 1024;

/** What the game server's own version is, for its error reports. */
export const serverVersion = (): string =>
  (process.env.RAILWAY_GIT_COMMIT_SHA ?? 'local').slice(0, 12);

/** An error on the server, as the error log keeps it. */
export function serverReport(error: unknown, place: string): ErrorReport {
  const message = messageOf(error);
  const stack = error instanceof Error ? (error.stack ?? '') : '';
  // The stack starts with the message again; keep only the lines below it.
  const lines = stack.split('\n').filter((line) => line.trim().startsWith('at '));
  return {
    source: 'server',
    message,
    place: [place, ...lines].join('\n'),
    version: serverVersion(),
  };
}

/**
 * What a browser may ask of Colyseus: a place on whichever island has room,
 * and its own place back. It cannot open rooms or choose one.
 */
const ASKED_OF_ROOMS = ['joinOrCreate', 'reconnect'];

export interface GameServer {
  port: number;
  close: () => Promise<void>;
}

/**
 * Starts the game server: one kind of room, the island, filled before a new
 * one opens. `devTools` lets browsers change the clock and stand in for
 * signed-in players with a key of their own, and must stay off on a public
 * server. Players are saved to `store`, if there is one.
 *
 * With `signIn`, sign-in answers on the same server and only signed-in
 * players may join (and, with `devTools`, stand-ins). Without it the room is
 * open to anyone, for tests. With `errors`, the page's error reports are kept.
 *
 * `owners` are the email addresses that open the owner's page, and `appeals`
 * the one players are told to write to; without them there is no such page, and
 * players are told to ask whoever invited them.
 *
 * `publicAddress` is the server's own address, such as
 * `game.example.com`, when the page reaches the rest of it through another
 * address: browsers then open the live game connection straight to it.
 *
 * With `many` this is one of several servers over the same database: `listen`
 * hears the database, `version` is the deploy it belongs to, and `address`
 * is where the others reach it, without the port, found by itself if it is left out.
 */
export async function startGameServer(options: {
  port: number;
  host?: string;
  devTools?: boolean;
  store?: PlayerStore;
  signIn?: ReturnType<typeof makeAuth>;
  errors?: ErrorLog;
  owners?: ReadonlySet<string>;
  appeals?: string | undefined;
  /** Countries, by their two letters, where no crate of looks may be opened. */
  noCratesIn?: readonly string[];
  /** The great fish of the clock come by, as on every server of the game. */
  huntClock?: boolean;
  /** Fish that one can see come by themselves, as on every server of the game. */
  fishSwim?: boolean;
  publicAddress?: string;
  many?: { listen: Listen; version: string; address?: string };
}): Promise<GameServer> {
  islandSettings.devTools = options.devTools === true;
  islandSettings.store = options.store;
  islandSettings.huntClock = options.huntClock === true;
  islandSettings.fishSwim = options.fishSwim === true;
  islandSettings.signIn = options.signIn;
  const { errors: log } = options;
  islandSettings.reportError = log
    ? (error, place) => {
        log.record(serverReport(error, place)).catch(() => {});
      }
    : undefined;
  islandSettings.appeals = options.appeals || undefined;
  islandSettings.noCratesIn = options.noCratesIn ?? [];
  const tallies = options.store && new Tallies(options.store.db);
  islandSettings.tallies = tallies;
  const countingFailed = (error: unknown): void => {
    sayFault('Writing the counts failed:', error);
    islandSettings.reportError?.(error, 'writing the counts');
  };
  tallies?.start(countingFailed);
  const transport = new WebSocketTransport();
  const { signIn, store, errors, many } = options;
  if (many && !store) throw new Error('Several servers need the database they share');
  const load = loadSince();
  const together =
    many && store && new Together({ ...many, db: store.db, load, healthPath: HEALTH_PATH });
  const server = new Server({
    transport,
    greet: false,
    logger: quietLog,
    gracefullyShutdown: false,
    ...together?.settings,
    ...(options.publicAddress && { publicAddress: options.publicAddress }),
    // Without sign-in there are no routes, but for the health of one among several.
    ...((signIn || many) &&
      store && {
        express: (app: express.Application) => {
          app.disable('x-powered-by');
          healthRoutes(app, load, together);
          if (!signIn) return;
          if (errors) addErrorRoutes(app, { log: errors, trusts: signIn.trusts });
          // Better Auth reads the request itself, so it comes before any body parser.
          addAuthRoutes(app, { auth: signIn.auth, report: islandSettings.reportError });
          app.use(ACCOUNT_PATH, express.json({ limit: '2kb' }));
          addAccountRoutes(app, {
            auth: signIn.auth,
            methods: signIn.methods,
            trusts: signIn.trusts,
            store,
            content: islandSettings.content,
            barKey: signIn.barKey,
          });
          addOwnerRoutes(app, {
            auth: signIn.auth,
            trusts: signIn.trusts,
            store,
            owners: options.owners ?? new Set(),
            appeals: islandSettings.appeals,
            devTools: options.devTools === true,
            report: islandSettings.reportError,
          });
          // Nothing else is there, and nothing that goes wrong is told in Express's own words.
          app.use((_request, response) => {
            response.status(404).end();
          });
          app.use(
            (
              error: unknown,
              _request: express.Request,
              response: express.Response,
              _next: express.NextFunction,
            ) => {
              const { status } = (error ?? {}) as { status?: unknown };
              const theirs = typeof status === 'number' && status >= 400 && status < 500;
              if (!theirs) {
                sayFault('Answering a request failed:', error);
                islandSettings.reportError?.(error, 'answering a request');
              }
              if (response.headersSent) response.end();
              else response.status(theirs ? status : 500).json({ problem: 'failed' });
            },
          );
        },
      }),
  });
  server.define(ROOM_NAME, IslandRoom);
  matchMaker.controller.exposedMethods = ASKED_OF_ROOMS;
  closeToOtherSites();
  await together?.open();
  await server.listen(options.port, options.host ?? '127.0.0.1');
  if (transport.server) guard(transport.server as HttpServer);
  const address = transport.server?.address();
  const port = typeof address === 'object' && address ? address.port : options.port;
  if (together) {
    const { roster } = together;
    if (transport.server) {
      passOn(transport.server as HttpServer, matchMaker.processId, (id) => roster.addressOf(id));
    }
    await together.join(many?.address ? `${many.address}:${port}` : ownAddress(port));
  }
  const close = async (): Promise<void> => {
    await together?.leave();
    await server.gracefullyShutdown(false);
    await together?.close();
    // The last players have left by now, and their visits are counted.
    await tallies?.stop().catch(countingFailed);
  };
  return { port, close };
}

/** How full this server is, and how busy it was since it was last asked. */
function loadSince(): () => Load {
  let before = performance.eventLoopUtilization();
  return () => {
    const { roomCount, ccu } = matchMaker.stats.local;
    const busy = Math.round(performance.eventLoopUtilization(before).utilization * 100);
    before = performance.eventLoopUtilization();
    return { players: Math.max(0, ccu), rooms: Math.max(0, roomCount), busy };
  };
}
