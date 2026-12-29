// First, for what is loaded after it goes by it.
import './edge/production.ts';
import { BOOK, GUILDS, SOCIAL } from '@fishly/content';
import { makeAuth, type OAuthKeys } from './auth/auth.ts';
import { resendSender } from './auth/email.ts';
import { audit } from './db/audit.ts';
import { standEverybody } from './db/boards.ts';
import { openPostgres } from './db/database.ts';
import { ErrorLog } from './db/ErrorLog.ts';
import { pruneLinks } from './db/friendLinks.ts';
import { pruneFriends } from './db/friends.ts';
import { tendGuilds } from './db/guildMonth.ts';
import { deleteDue } from './db/leaving.ts';
import { pruneModeration } from './db/moderation.ts';
import { PlayerStore } from './db/PlayerStore.ts';
import { pruneWatch } from './db/watch.ts';
import { CAREFUL, readCountries } from './edge/country.ts';
import { sayFault } from './edge/faults.ts';
import { GAME_PORT, serverReport, serverVersion, startGameServer } from './gameServer.ts';
import { readOwners } from './owner/ownerRoutes.ts';

/**
 * Runs the public game server, as Railway starts it: `node apps/server/src/serve.ts`.
 * Everything it needs comes from the environment, which the host keeps;
 * `docs/hosting.md` lists each setting and where it comes from. Unlike the
 * development server it has no stand-ins, no clock keys and no printed codes,
 * and it listens on every address so the host can reach it.
 */

/** Settings it cannot run without. Their values are never printed. */
const REQUIRED = [
  'DATABASE_URL',
  'FISHLY_PUBLIC_URL',
  'FISHLY_AUTH_SECRET',
  'RESEND_API_KEY',
  'FISHLY_EMAIL_FROM',
] as const;

const missing = REQUIRED.filter((name) => !process.env[name]);
if (missing.length > 0) {
  console.error(`The game server cannot start without: ${missing.join(', ')}`);
  process.exit(1);
}
const env = (name: (typeof REQUIRED)[number]): string => process.env[name] ?? '';
if (env('FISHLY_AUTH_SECRET').length < 32) {
  console.error('FISHLY_AUTH_SECRET must be at least 32 characters');
  process.exit(1);
}
// Railway names the server's own address; another host can set it.
const publicAddress = process.env.FISHLY_PUBLIC_ADDRESS ?? process.env.RAILWAY_PUBLIC_DOMAIN;
if (!publicAddress) {
  console.error(
    'The game server needs its own public address: set FISHLY_PUBLIC_ADDRESS, or give it a Railway domain',
  );
  process.exit(1);
}

const database = await openPostgres(env('DATABASE_URL'));
const store = new PlayerStore(database.db);
const errors = new ErrorLog(database.db);
const report = (error: unknown, place: string): void => {
  errors.record(serverReport(error, place)).catch(() => {});
};
process.on('unhandledRejection', (error) => {
  sayFault('A promise failed with nothing to catch it:', error);
  report(error, 'unhandled rejection');
});

const sendEmail = resendSender({ apiKey: env('RESEND_API_KEY'), from: env('FISHLY_EMAIL_FROM') });
const signIn = makeAuth({
  db: database.db,
  baseURL: env('FISHLY_PUBLIC_URL'),
  secret: env('FISHLY_AUTH_SECRET'),
  sendCode: async (email, code) => {
    try {
      await sendEmail(email, code);
    } catch (error) {
      // Better Auth sends in the background, so a failure would otherwise only be logged.
      report(error, 'sending a sign-in code');
      throw error;
    }
  },
  google: keys('GOOGLE'),
  discord: keys('DISCORD'),
});
// One setting for all of it: without it this is the only server, and asks nothing of any other.
const many = process.env.FISHLY_SERVERS === 'many' && {
  listen: database.listen,
  // All servers of one deploy go together. The deploy's own id, for a changed setting makes one too.
  version: process.env.RAILWAY_DEPLOYMENT_ID ?? serverVersion(),
  ...(process.env.FISHLY_PRIVATE_ADDRESS && { address: process.env.FISHLY_PRIVATE_ADDRESS }),
};
const server = await startGameServer({
  port: Number(process.env.PORT ?? GAME_PORT),
  host: '::',
  store,
  signIn,
  errors,
  owners: readOwners(process.env.FISHLY_OWNERS),
  appeals: process.env.FISHLY_APPEALS_EMAIL,
  noCratesIn: readCountries(process.env.FISHLY_NO_CRATES_IN ?? CAREFUL),
  publicAddress,
  huntClock: true,
  fishSwim: true,
  ...(many && { many }),
});

// What is kept only for a while is deleted, now and then every six hours.
const prune = (): void => {
  for (const [what, run] of [
    ['error reports', () => errors.prune()],
    ['what the watch noticed', () => pruneWatch(database.db)],
    ['asks between players', () => pruneFriends(database.db, SOCIAL.friends)],
    ['links for friends', () => pruneLinks(database.db, SOCIAL.friends)],
    ['old reports, notes and counts', () => pruneModeration(database.db)],
  ] as const) {
    run().catch((error: unknown) => {
      sayFault(`Pruning ${what} failed:`, error);
      report(error, `pruning ${what}`);
    });
  }
};
prune();
const pruning = setInterval(prune, 6 * 60 * 60 * 1000);

// Once a day, and as it starts, the database is searched for what cannot be: a copied thing, coins
// that nothing explains. Whatever it finds is for a person to put right.
const searchForFaults = (): void => {
  audit(database.db).then(
    (found) => {
      for (const { what, count, ids } of found) {
        const words = `Found ${count} of what cannot be: ${what}`;
        // By their ids, which mean nothing without the database: a person has to look them up in it.
        console.error(`${words}. Such as ${ids.join(', ')}`);
        report(new Error(words), 'the daily look for faults');
      }
    },
    (error: unknown) => report(error, 'the daily look for faults'),
  );
};
searchForFaults();
const searching = setInterval(searchForFaults, 24 * 60 * 60 * 1000);

// Once an hour the months of guilds that are over are closed. A month missed while the server was down
// is closed when it is back, and two servers at once close it once.
const tend = (): void => {
  tendGuilds(database.db, GUILDS).then(
    (closed) => {
      if (closed.length > 0) console.log(`Closed the guilds' months ${closed.join(', ')}`);
    },
    (error: unknown) => {
      sayFault('Tending the guilds failed:', error);
      report(error, 'tending the guilds');
    },
  );
};
// Accounts whose players asked for it, and whose day has come. Two servers at once delete each once.
const letGo = (): void => {
  const failed = (error: unknown): void => {
    sayFault('Deleting an account failed:', error);
    report(error, 'deleting an account');
  };
  deleteDue(database.db, signIn.barKey, failed).then((gone) => {
    if (gone > 0) console.log(`Deleted accounts: ${gone}`);
  }, failed);
};
standEverybody(database.db, BOOK.mastery).catch((error: unknown) => {
  sayFault('Counting the books failed:', error);
  report(error, 'counting the books');
});
tend();
letGo();
const tending = setInterval(
  () => {
    tend();
    letGo();
  },
  60 * 60 * 1000,
);

const on = Object.entries(signIn.methods)
  .filter(([, enabled]) => enabled)
  .map(([method]) => method);
console.log(
  `Game server ${serverVersion()} on port ${server.port}, reached at ${publicAddress}, ${many ? 'one of many' : 'the only one'}, sign-in by ${on.join(', ')}`,
);

/** An OAuth app's keys from the environment, if both are there. */
function keys(provider: 'GOOGLE' | 'DISCORD'): OAuthKeys | undefined {
  const clientId = process.env[`${provider}_CLIENT_ID`];
  const clientSecret = process.env[`${provider}_CLIENT_SECRET`];
  return clientId && clientSecret ? { clientId, clientSecret } : undefined;
}

// The host stops the server to start a new version: finish writing first.
let stopping = false;
const stop = async (): Promise<void> => {
  if (stopping) return;
  stopping = true;
  clearInterval(pruning);
  clearInterval(searching);
  clearInterval(tending);
  await server.close();
  await database.close();
  process.exit(0);
};
process.on('SIGINT', () => void stop());
process.on('SIGTERM', () => void stop());
