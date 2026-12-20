import { fileURLToPath } from 'node:url';
import { openDatabase } from './db/database.ts';
import { PlayerStore } from './db/PlayerStore.ts';
import { GAME_PORT, startGameServer } from './gameServer.ts';

/**
 * Runs the game server for development: `pnpm dev` starts it beside the
 * client, and the page reaches it through the client's dev server. It
 * listens only on this computer. Restarted by Node when a file changes.
 *
 * Players are saved in a PGlite database in `apps/server/.data/dev`, which
 * git ignores. Delete that folder to start everyone afresh.
 */
const DATA = fileURLToPath(new URL('../.data/dev', import.meta.url));

// Its own name: tools that start the client set PORT for the client.
const port = Number(process.env.FISHLY_GAME_PORT ?? GAME_PORT);
const database = await openDatabase(DATA);
const server = await startGameServer({
  port,
  devTools: true,
  store: new PlayerStore(database.db),
});
console.log(`Game server on port ${server.port}, development tools on, saving to ${DATA}`);

// Node stops the server to restart it after a change: finish writing first.
let stopping = false;
const stop = async (): Promise<void> => {
  if (stopping) return;
  stopping = true;
  await server.close();
  await database.close();
  process.exit(0);
};
process.on('SIGINT', () => void stop());
process.on('SIGTERM', () => void stop());
