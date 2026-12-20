import { Server } from '@colyseus/core';
import { WebSocketTransport } from '@colyseus/ws-transport';
import { ROOM_NAME } from '@fishly/shared';
import { IslandRoom, islandSettings } from './room/IslandRoom.ts';

/** The port the game server listens on in development. The page reaches it through Vite. */
export const GAME_PORT = 2567;

export interface GameServer {
  port: number;
  close: () => Promise<void>;
}

/**
 * Starts the game server: one kind of room, the island, filled before a new
 * one opens. `devTools` lets browsers change the clock, and must stay off on
 * a public server.
 */
export async function startGameServer(options: {
  port: number;
  host?: string;
  devTools?: boolean;
}): Promise<GameServer> {
  islandSettings.devTools = options.devTools === true;
  const transport = new WebSocketTransport();
  const server = new Server({ transport, greet: false, gracefullyShutdown: false });
  server.define(ROOM_NAME, IslandRoom);
  await server.listen(options.port, options.host ?? '127.0.0.1');
  const address = transport.server?.address();
  const port = typeof address === 'object' && address ? address.port : options.port;
  return { port, close: () => server.gracefullyShutdown(false) };
}
