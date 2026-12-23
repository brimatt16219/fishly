import { randomUUID } from 'node:crypto';
import type { OwnerAnswers, OwnerAsk, OwnerDeed } from '@fishly/shared/owner';
import { eq } from 'drizzle-orm';
import { ACCOUNT_PATH } from '../auth/accountRoutes.ts';
import { AUTH_PATH, makeAuth } from '../auth/auth.ts';
import type { Database } from '../db/database.ts';
import { authSession, authUser } from '../db/schema.ts';
import type { startGameServer } from '../gameServer.ts';
import { TestPages } from '../room/testPages.ts';
import { OWNER_PATH, readOwners } from './ownerRoutes.ts';

export const PAGE = 'http://localhost:5173';
export const OWNER = 'owner@example.test';
export const APPEALS = 'appeals@example.test';

type Without<T> = T extends { id: string } ? Omit<T, 'id'> & { id?: string } : T;

/** For tests: a game server with sign-in and an owner, and browsers to sign in on. */
export class TestOwner {
  readonly game = new TestPages();
  private readonly codes = new Map<string, string>();

  /** `more`: further settings of the server, such as no development tools. */
  async open(
    more: (db: Database) => Partial<Parameters<typeof startGameServer>[0]> = () => ({}),
  ): Promise<void> {
    await this.game.open((db) => ({
      signIn: makeAuth({
        db,
        baseURL: PAGE,
        secret: 'a-test-secret-that-is-long-enough-0123456789',
        sendCode: async (email, code) => {
          this.codes.set(email, code);
        },
      }),
      owners: readOwners(` ${OWNER.toUpperCase()}, second@example.test`),
      appeals: APPEALS,
      ...more(db),
    }));
  }

  close(): Promise<void> {
    return this.game.close();
  }

  /** A browser that keeps its cookies and says it is on the page. */
  browser() {
    const cookies = new Map<string, string>();
    const { game, codes } = this;
    const cookie = (): string => [...cookies].map(([name, value]) => `${name}=${value}`).join('; ');
    const request = async (
      path: string,
      body?: unknown,
      headers: Record<string, string> = {},
    ): Promise<{ status: number; text: string; headers: Headers; data: unknown }> => {
      const response = await fetch(`${game.endpoint}${path}`, {
        method: body === undefined ? 'GET' : 'POST',
        headers: {
          origin: PAGE,
          cookie: cookie(),
          ...(body !== undefined && { 'content-type': 'application/json' }),
          ...headers,
        },
        ...(body !== undefined && {
          body: typeof body === 'string' ? body : JSON.stringify(body),
        }),
      });
      for (const line of response.headers.getSetCookie()) {
        const [pair = ''] = line.split(';');
        const at = pair.indexOf('=');
        if (at > 0) cookies.set(pair.slice(0, at), pair.slice(at + 1));
      }
      const text = await response.text();
      let data: unknown;
      try {
        data = JSON.parse(text);
      } catch {
        data = undefined;
      }
      return { status: response.status, text, headers: response.headers, data };
    };
    return {
      cookie,
      request,
      async signIn(email: string): Promise<void> {
        await request(`${AUTH_PATH}/email-otp/send-verification-otp`, { email, type: 'sign-in' });
        const otp = codes.get(email);
        const { status } = await request(`${AUTH_PATH}/sign-in/email-otp`, { email, otp });
        if (status !== 200) throw new Error(`${email} could not sign in: ${status}`);
      },
      setUp: (name: string) => request(`${ACCOUNT_PATH}/setup`, { birthDate: '2001-05-04', name }),
      async ask<K extends OwnerAsk['ask']>(
        ask: Extract<OwnerAsk, { ask: K }>,
      ): Promise<OwnerAnswers[K]> {
        const { status, data } = await request(`${OWNER_PATH}/ask`, ask);
        if (status !== 200) throw new Error(`${ask.ask}: ${status} ${JSON.stringify(data)}`);
        return data as OwnerAnswers[K];
      },
      /** Does something, and gives 'done' or why not. */
      async do(deed: Without<OwnerDeed>): Promise<string> {
        const { data } = await request(`${OWNER_PATH}/do`, { id: randomUUID(), ...deed });
        return (data as { problem?: string } | undefined)?.problem ?? 'done';
      },
    };
  }

  /** Makes everybody's sign-ins under an address as old as so many minutes. */
  async age(email: string, minutes: number): Promise<void> {
    const { db } = this.game.database;
    const [user] = await db.select().from(authUser).where(eq(authUser.email, email));
    await db
      .update(authSession)
      .set({ createdAt: new Date(Date.now() - minutes * 60_000) })
      .where(eq(authSession.userId, user?.id ?? ''));
  }
}

export type Browser = ReturnType<TestOwner['browser']>;
