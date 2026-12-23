import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { emailOTP } from 'better-auth/plugins/email-otp';
import { barKeyOf } from '../db/bars.ts';
import type { Database } from '../db/database.ts';
import { authAccount, authSession, authUser, authVerification } from '../db/schema.ts';
import { quietLog } from '../edge/faults.ts';

/** Where sign-in answers, on the page's own address. */
export const AUTH_PATH = '/game/auth';
/** Digits in an emailed code, and how long one lasts. */
const CODE_LENGTH = 6;
const CODE_SECONDS = 10 * 60;
const CODE_TRIES = 5;
/** How long a sign-in lasts on one browser without being used. */
const SESSION_DAYS = 30;
/** Better Auth needs a name for each person. The display name lives on the player. */
const PLACEHOLDER_NAME = 'player';

/** An OAuth app registered with a sign-in provider. */
export interface OAuthKeys {
  clientId: string;
  clientSecret: string;
}

export interface AuthOptions {
  db: Database;
  /** The page's address, such as http://localhost:5173. Providers send people back here. */
  baseURL: string;
  /** At least 32 random characters. Signs sessions; changing it signs everyone out. */
  secret: string;
  /** Sends a sign-in code. In development it is printed for the developer. */
  sendCode: (email: string, code: string) => Promise<void>;
  /** Google and Discord sign-in, each on only once its keys are given. */
  google?: OAuthKeys | undefined;
  discord?: OAuthKeys | undefined;
  /** In development, a page on another address, such as a phone, may sign in too. */
  devTools?: boolean;
}

/** Which ways of signing in are switched on, for the page to show. */
export interface SignInMethods {
  email: true;
  google: boolean;
  discord: boolean;
}

/**
 * Sign-in, by Better Auth: an emailed code, Google or Discord. Another
 * OAuth provider is one more entry in `socialProviders` (or Better Auth's
 * generic OAuth plugin, for one it does not know).
 *
 * Only what signing in needs is kept: the email address and the provider's
 * id for the person. Names and pictures from providers, OAuth tokens, IP
 * addresses and browser details are dropped before they are written.
 */
export function makeAuth(options: AuthOptions) {
  const keepNothingFromProvider = () => ({ name: PLACEHOLDER_NAME, image: undefined });
  const auth = betterAuth({
    appName: 'Fishly',
    baseURL: options.baseURL,
    basePath: AUTH_PATH,
    secret: options.secret,
    telemetry: { enabled: false },
    // Its errors can carry the address somebody signs in with.
    logger: { level: 'error', log: (_level, message, ...more) => quietLog.error(message, ...more) },
    database: drizzleAdapter(options.db, {
      provider: 'pg',
      schema: { authUser, authSession, authAccount, authVerification },
    }),
    user: { modelName: 'authUser' },
    session: { modelName: 'authSession', expiresIn: SESSION_DAYS * 24 * 60 * 60 },
    account: {
      modelName: 'authAccount',
      updateAccountOnSignIn: false,
      // One person, one player: Google, Discord and the emailed code agree
      // on who someone is when they share a verified email address. None is
      // "trusted", which would take its word for an address nobody has proved:
      // Discord hands those out too, and anybody could type in another player's.
      accountLinking: { enabled: true, trustedProviders: [] },
    },
    verification: { modelName: 'authVerification' },
    emailAndPassword: { enabled: false },
    socialProviders: {
      ...(options.google && {
        google: { ...options.google, mapProfileToUser: keepNothingFromProvider },
      }),
      ...(options.discord && {
        discord: { ...options.discord, mapProfileToUser: keepNothingFromProvider },
      }),
    },
    plugins: [
      emailOTP({
        otpLength: CODE_LENGTH,
        expiresIn: CODE_SECONDS,
        allowedAttempts: CODE_TRIES,
        storeOTP: 'hashed',
        sendVerificationOTP: async ({ email, otp, type }) => {
          if (type === 'sign-in') await options.sendCode(email, otp);
        },
      }),
    ],
    advanced: {
      ipAddress: { disableIpTracking: true },
      // Better Auth skips this check under tests unless told; the tests check it.
      disableOriginCheck: false,
    },
    trustedOrigins: async (request) => {
      if (!options.devTools) return [options.baseURL];
      return [options.baseURL, request?.headers.get('origin') ?? undefined];
    },
    databaseHooks: {
      user: {
        create: {
          // Nor is a person made from an address that is not proved: whoever it belongs to
          // would later sign in with a code, and share the player with a stranger.
          before: async (user) =>
            user.emailVerified ? { data: { ...user, name: PLACEHOLDER_NAME, image: null } } : false,
        },
      },
      session: {
        create: {
          before: async (session) => ({
            data: { ...session, ipAddress: null, userAgent: null },
          }),
        },
      },
      account: {
        create: { before: async (account) => ({ data: { ...account, ...NO_TOKENS } }) },
        update: { before: async (account) => ({ data: { ...account, ...NO_TOKENS } }) },
      },
    },
  });
  /** Whether a request from this page address may change anything. */
  const trusts = (origin: string | undefined): boolean =>
    origin !== undefined && (options.devTools === true || origin === options.baseURL);
  const methods: SignInMethods = {
    email: true,
    google: options.google !== undefined,
    discord: options.discord !== undefined,
  };
  return { auth, methods, trusts, barKey: barKeyOf(options.secret) };
}

export type Auth = ReturnType<typeof makeAuth>['auth'];

/** The game never calls Google or Discord for a player, so it keeps none of their tokens. */
const NO_TOKENS = {
  accessToken: null,
  refreshToken: null,
  idToken: null,
  accessTokenExpiresAt: null,
  refreshTokenExpiresAt: null,
};
