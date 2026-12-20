import { GAME_PORT, startGameServer } from './gameServer.ts';

/**
 * Runs the game server for development: `pnpm dev` starts it beside the
 * client, and the page reaches it through the client's dev server. It
 * listens only on this computer. Restarted by Node when a file changes.
 */
// Its own name: tools that start the client set PORT for the client.
const port = Number(process.env.FISHLY_GAME_PORT ?? GAME_PORT);
const server = await startGameServer({ port, devTools: true });
console.log(`Game server on port ${server.port}, development tools on`);
