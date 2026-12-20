import { Server } from '@colyseus/core';
import { WebSocketTransport } from '@colyseus/ws-transport';
import { ROOM_NAME } from '@fishly/shared';
import { toNodeHandler } from 'better-auth/node';
import express from 'express';
import { ACCOUNT_PATH, addAccountRoutes } from './auth/accountRoutes.ts';
import { AUTH_PATH, type Auth, type SignInMethods } from './auth/auth.ts';
import type { PlayerStore } from './db/PlayerStore.ts';
import { IslandRoom, islandSettings } from './room/IslandRoom.ts';

/** The port the game server listens on in development. The page reaches it through Vite. */
export const GAME_PORT = 2567;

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
 * open to anyone, for tests.
 */
export async function startGameServer(options: {
  port: number;
  host?: string;
  devTools?: boolean;
  store?: PlayerStore;
  signIn?: { auth: Auth; methods: SignInMethods; trusts: (origin: string | undefined) => boolean };
}): Promise<GameServer> {
  islandSettings.devTools = options.devTools === true;
  islandSettings.store = options.store;
  islandSettings.signIn = options.signIn;
  const transport = new WebSocketTransport();
  const { signIn, store } = options;
  const server = new Server({
    transport,
    greet: false,
    gracefullyShutdown: false,
    ...(signIn &&
      store && {
        express: (app: express.Application) => {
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
        },
      }),
  });
  server.define(ROOM_NAME, IslandRoom);
  await server.listen(options.port, options.host ?? '127.0.0.1');
  const address = transport.server?.address();
  const port = typeof address === 'object' && address ? address.port : options.port;
  return { port, close: () => server.gracefullyShutdown(false) };
}
