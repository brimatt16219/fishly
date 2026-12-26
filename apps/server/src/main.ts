// First, so that it is known before the game data is read.
import './tools/proving.ts';

import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { BOOK, GUILDS } from '@fishly/content';
import { makeAuth, type OAuthKeys } from './auth/auth.ts';
import { standEverybody } from './db/boards.ts';
import { openDatabase } from './db/database.ts';
import { ErrorLog } from './db/ErrorLog.ts';
import { tendGuilds } from './db/guildMonth.ts';
import { deleteDue } from './db/leaving.ts';
import { PlayerStore } from './db/PlayerStore.ts';
import { readCountries } from './edge/country.ts';
import { faultSettings, sayFault } from './edge/faults.ts';
import { GAME_PORT, startGameServer } from './gameServer.ts';
import { readOwners } from './owner/ownerRoutes.ts';
import { islandSettings } from './room/IslandRoom.ts';

/**
 * Runs the game server for development: `pnpm dev` starts it beside the
 * client, and the page reaches it through the client's dev server. It
 * listens only on this computer. `watch.ts` starts it again when a file changes.
 *
 * Players are saved in a PGlite database in `apps/server/.data/dev`, which
 * git ignores. Delete that folder to start everyone afresh.
 *
 * Google and Discord sign-in switch on when their keys are in
 * `apps/server/.env` (see `.env.example`). Emailed sign-in codes are printed
 * here, as nothing sends email in development.
 */
const DATA = fileURLToPath(new URL('../.data/dev', import.meta.url));
const ENV_FILE = fileURLToPath(new URL('../.env', import.meta.url));
const SECRET_FILE = fileURLToPath(new URL('../.data/auth-secret', import.meta.url));

if (existsSync(ENV_FILE)) process.loadEnvFile(ENV_FILE);

faultSettings.whole = true;

// Its own name: tools that start the client set PORT for the client.
const port = Number(process.env.FISHLY_GAME_PORT ?? GAME_PORT);
const database = await openDatabase(DATA);
const store = new PlayerStore(database.db);
const signIn = makeAuth({
  db: database.db,
  baseURL: process.env.FISHLY_PUBLIC_URL ?? 'http://localhost:5173',
  secret: process.env.FISHLY_AUTH_SECRET ?? developmentSecret(),
  sendCode: async (email, code) => {
    console.log(`Sign-in code for ${email}: ${code}`);
  },
  google: keys('GOOGLE'),
  discord: keys('DISCORD'),
  devTools: true,
});
// For trying out joining a friend: with 1, everybody who plays starts in a sea of their own.
const strangers = Number(process.env.FISHLY_STRANGERS);
if (strangers >= 1) islandSettings.strangers = strangers;
const server = await startGameServer({
  port,
  devTools: true,
  store,
  signIn,
  errors: new ErrorLog(database.db),
  owners: readOwners(process.env.FISHLY_OWNERS),
  appeals: process.env.FISHLY_APPEALS_EMAIL,
  noCratesIn: readCountries(process.env.FISHLY_NO_CRATES_IN),
  huntClock: true,
  fishSwim: true,
});
// As the public server does, once an hour.
const tend = (): void => {
  tendGuilds(database.db, GUILDS).catch((error: unknown) => {
    sayFault('Tending the guilds failed:', error);
  });
  const failed = (error: unknown): void => sayFault('Deleting an account failed:', error);
  deleteDue(database.db, signIn.barKey, failed).catch(failed);
};
void standEverybody(database.db, BOOK.mastery);
tend();
setInterval(tend, 60 * 60 * 1000).unref();
const on = Object.entries(signIn.methods)
  .filter(([, enabled]) => enabled)
  .map(([method]) => method);
console.log(
  `Game server on port ${server.port}, development tools on, saving to ${DATA}, sign-in by ${on.join(', ')}`,
);

/** An OAuth app's keys from the environment, if both are there. */
function keys(provider: 'GOOGLE' | 'DISCORD'): OAuthKeys | undefined {
  const clientId = process.env[`${provider}_CLIENT_ID`];
  const clientSecret = process.env[`${provider}_CLIENT_SECRET`];
  return clientId && clientSecret ? { clientId, clientSecret } : undefined;
}

/** A secret made once on this computer and kept with the database, so sign-ins survive restarts. */
function developmentSecret(): string {
  if (existsSync(SECRET_FILE)) return readFileSync(SECRET_FILE, 'utf8').trim();
  const secret = randomBytes(32).toString('base64url');
  writeFileSync(SECRET_FILE, secret);
  return secret;
}

// The server stops to start again after a change: finish writing first.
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
// From `watch.ts`, as Windows has no signal that a program can answer. It goes when that goes.
process.on('message', (message) => {
  if (message === 'stop') void stop();
});
process.on('disconnect', () => void stop());
