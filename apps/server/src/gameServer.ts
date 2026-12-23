import { matchMaker, Server } from '@colyseus/core';
import { WebSocketTransport } from '@colyseus/ws-transport';
import { ROOM_NAME } from '@fishly/shared';
import { toNodeHandler } from 'better-auth/node';
import express from 'express';
import { ACCOUNT_PATH, addAccountRoutes } from './auth/accountRoutes.ts';
import { AUTH_PATH, type Auth, type SignInMethods } from './auth/auth.ts';
import type { ErrorLog, ErrorReport } from './db/ErrorLog.ts';
import type { PlayerStore } from './db/PlayerStore.ts';
import { Tallies } from './db/tallies.ts';
import { addErrorRoutes } from './errorRoutes.ts';
import { addOwnerRoutes } from './owner/ownerRoutes.ts';
import { IslandRoom, islandSettings } from './room/IslandRoom.ts';

/** The port the game server listens on in development. The page reaches it through Vite. */
export const GAME_PORT = 2567;

/** What the game server's own version is, for its error reports. */
export const serverVersion = (): string =>
  (process.env.RAILWAY_GIT_COMMIT_SHA ?? 'local').slice(0, 12);

/** An error on the server, as the error log keeps it. */
export function serverReport(error: unknown, place: string): ErrorReport {
  const message = error instanceof Error ? error.message : String(error);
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

/** Answers while the server is up, for the host's health check. */
export const HEALTH_PATH = '/health';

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
 */
export async function startGameServer(options: {
  port: number;
  host?: string;
  devTools?: boolean;
  store?: PlayerStore;
  signIn?: { auth: Auth; methods: SignInMethods; trusts: (origin: string | undefined) => boolean };
  errors?: ErrorLog;
  owners?: ReadonlySet<string>;
  appeals?: string | undefined;
  /** The great fish of the clock come by, as on every server of the game. */
  huntClock?: boolean;
  publicAddress?: string;
}): Promise<GameServer> {
  islandSettings.devTools = options.devTools === true;
  islandSettings.store = options.store;
  islandSettings.huntClock = options.huntClock === true;
  islandSettings.signIn = options.signIn;
  const { errors: log } = options;
  islandSettings.reportError = log
    ? (error, place) => {
        log.record(serverReport(error, place)).catch(() => {});
      }
    : undefined;
  islandSettings.appeals = options.appeals || undefined;
  const tallies = options.store && new Tallies(options.store.db);
  islandSettings.tallies = tallies;
  const countingFailed = (error: unknown): void => {
    console.error('Writing the counts failed:', error);
    islandSettings.reportError?.(error, 'writing the counts');
  };
  tallies?.start(countingFailed);
  const transport = new WebSocketTransport();
  const { signIn, store, errors } = options;
  const server = new Server({
    transport,
    greet: false,
    gracefullyShutdown: false,
    ...(options.publicAddress && { publicAddress: options.publicAddress }),
    ...(signIn &&
      store && {
        express: (app: express.Application) => {
          app.get(HEALTH_PATH, (_request, response) => {
            response.type('text').send('ok');
          });
          if (errors) addErrorRoutes(app, { log: errors, trusts: signIn.trusts });
          // Better Auth reads the request itself, so it comes before any body parser.
          app.all(`${AUTH_PATH}/{*rest}`, toNodeHandler(signIn.auth));
          app.use(ACCOUNT_PATH, express.json({ limit: '2kb' }));
          addAccountRoutes(app, {
            auth: signIn.auth,
            methods: signIn.methods,
            trusts: signIn.trusts,
            store,
            content: islandSettings.content,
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
        },
      }),
  });
  server.define(ROOM_NAME, IslandRoom);
  matchMaker.controller.exposedMethods = ASKED_OF_ROOMS;
  await server.listen(options.port, options.host ?? '127.0.0.1');
  const address = transport.server?.address();
  const port = typeof address === 'object' && address ? address.port : options.port;
  const close = async (): Promise<void> => {
    await server.gracefullyShutdown(false);
    // The last players have left by now, and their visits are counted.
    await tallies?.stop().catch(countingFailed);
  };
  return { port, close };
}
