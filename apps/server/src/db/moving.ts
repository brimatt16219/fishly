import { randomUUID } from 'node:crypto';
import { and, asc, eq, inArray, sql } from 'drizzle-orm';
import { accountOf } from './characters.ts';
import type { Database, Transaction } from './database.ts';
import { accounts, players } from './schema.ts';

/**
 * One player, one place, also when two servers run at once: for some seconds
 * each time a new version goes up, or always once there are several. A page
 * that sits down leaves a key of its own on the player's row, and a write that
 * comes with another key changes nothing.
 *
 * Of an account's characters only one is played (task 5.130): the page that sits
 * down also takes the key off every other of them, in the same transaction.
 */

/** Another page has this player now: the one that wrote must let go of them. */
export class LostSeat extends Error {
  readonly playerId: string;
  constructor(playerId: string) {
    super(`Another page has player ${playerId}`);
    this.playerId = playerId;
  }
}

/**
 * What was asked cannot be done, and nothing was changed: the coins, the parts or the
 * thing are not as whoever asked believed. The room puts back what it had set aside
 * and tells the player why. Any other error means that something is wrong.
 */
export class Refused extends Error {
  readonly why: string;
  constructor(why: string, message = why) {
    super(message);
    this.why = why;
  }
}

/** A player as a room holds them: with the key made when they sat down. */
export interface SeatKey {
  playerId: string;
  key: string;
}

/**
 * Whose things a write changes. A room gives the key it holds; an id alone is
 * for the account routes, tools and tests, and is only locked.
 */
export type Who = string | SeatKey;

export const idOf = (who: Who): string => (typeof who === 'string' ? who : who.playerId);

/** How long a page waits for one on another server to finish, and how often it looks. */
const PATIENCE_MS = 5_000;
const LOOK_AGAIN_MS = 100;
/** How often the other page is asked again: the word for it may be lost. */
const ASK_AGAIN_MS = 1_000;

/**
 * Makes a page that sits down the only one that may write for its player.
 * While a page on another server still has them, this waits for that one to
 * finish and `giveUp`, and `ask`s it to; past `patience` it takes them all the same. Load the
 * player only after it, so that the last fish landed over there is not missing.
 *
 * A page told to go while it waits (`gone`) must not take the seat from the newer one that
 * told it: this throws `LostSeat`. `forced` hears that the player was taken from a page that
 * never let go, which may not know it yet.
 *
 * With `plays` it is a page: it waits for pages of the account's other characters
 * too, and takes their keys. `ask` and `forced` hear which characters are meant. If the
 * player has chosen another character meanwhile, this throws `LostSeat`.
 */
export async function claim(
  db: Database,
  playerId: string,
  {
    patience = PATIENCE_MS,
    ask,
    gone,
    forced,
    plays = false,
  }: {
    patience?: number;
    ask?: (playerIds: readonly string[]) => void;
    gone?: () => boolean;
    forced?: (playerIds: readonly string[]) => void;
    plays?: boolean;
  } = {},
): Promise<SeatKey> {
  const key = randomUUID();
  const until = performance.now() + patience;
  let asked = Number.NEGATIVE_INFINITY;
  for (;;) {
    if (gone?.()) throw new LostSeat(playerId);
    const late = performance.now() >= until;
    const { taken, held } = await tryToTake(db, playerId, key, plays, late);
    if (taken) {
      if (late) forced?.(held);
      return { playerId, key };
    }
    if (late) throw new Error(`There is no player ${playerId}`);
    if (ask && performance.now() - asked >= ASK_AGAIN_MS) {
      asked = performance.now();
      ask(held);
    }
    await new Promise((resolve) => setTimeout(resolve, LOOK_AGAIN_MS));
  }
}

/** Takes a player if nobody has them, or whoever does if it is `late`. `held`: the characters that a page has. */
function tryToTake(
  db: Database,
  playerId: string,
  key: string,
  plays: boolean,
  late: boolean,
): Promise<{ taken: boolean; held: string[] }> {
  return db.transaction(async (tx) => {
    // In the order of their ids, as every write that holds more than one.
    const rows = await tx
      .select({ id: players.id, key: players.seatKey })
      .from(players)
      .where(plays ? eq(players.accountId, accountOf(playerId)) : eq(players.id, playerId))
      .orderBy(asc(players.id))
      .for('update');
    const held = rows.flatMap((row) => (row.key === null ? [] : [row.id]));
    if (rows.length === 0) return { taken: false, held };
    if (plays) {
      // Read only now, with the rows held: whoever chose last is right.
      const [account] = await tx
        .select({ playing: accounts.playing })
        .from(accounts)
        .where(eq(accounts.id, accountOf(playerId)));
      if (account?.playing && account.playing !== playerId) throw new LostSeat(playerId);
    }
    if (held.length > 0 && !late) return { taken: false, held };
    await tx
      .update(players)
      .set({ seatKey: sql`case when ${players.id} = ${playerId} then ${key}::uuid end` })
      .where(
        inArray(
          players.id,
          rows.map(({ id }) => id),
        ),
      );
    return { taken: true, held };
  });
}

/**
 * The last write of a page that is going: whoever sits down next need not wait. With it
 * goes where the player was, so that this costs no write of its own (`whereabouts.ts`).
 */
export async function giveUp(
  db: Database,
  { playerId, key }: SeatKey,
  whereabouts?: object,
): Promise<void> {
  await db
    .update(players)
    .set({ seatKey: null, ...(whereabouts && { whereabouts }) })
    .where(and(eq(players.id, playerId), eq(players.seatKey, key)));
}

/** Locks the players' rows, always in the order of their ids, and checks the keys that came. */
async function lockPlayers(tx: Transaction, all: readonly Who[]): Promise<void> {
  const rows = await tx
    .select({ id: players.id, key: players.seatKey })
    .from(players)
    .where(inArray(players.id, all.map(idOf)))
    .orderBy(asc(players.id))
    .for('update');
  for (const who of all) {
    const id = idOf(who);
    const row = rows.find((one) => one.id === id);
    if (!row) throw new Error(`There is no player ${id}`);
    if (typeof who !== 'string' && row.key !== who.key) throw new LostSeat(id);
  }
}

/** PostgreSQL's code for what went wrong, under whatever wraps it. */
export function databaseCode(error: unknown): string | undefined {
  for (let at: unknown = error; at instanceof Object; at = (at as { cause?: unknown }).cause) {
    const { code } = at as { code?: unknown };
    if (typeof code === 'string' && /^[0-9A-Z]{5}$/.test(code)) return code;
  }
  return undefined;
}

/** Two writes crossed, or a lock was waited for too long. Nothing was changed, so it can be tried again. */
const CROSSED = ['40001', '40P01', '55P03'];
const TRIES = 3;

/**
 * The one way in for a write that changes what players have: a transaction
 * that holds their rows before it touches anything else. Everything is locked
 * in one order, or two writes could each hold what the other waits for:
 * players by id, then items, then bait. Inside it use only `tx`.
 */
export async function moving<T>(
  db: Database,
  all: readonly Who[],
  run: (tx: Transaction) => Promise<T>,
): Promise<T> {
  for (let tried = 1; ; tried++) {
    try {
      return await db.transaction(async (tx) => {
        await tx.execute(sql`set local lock_timeout = '3s'`);
        await lockPlayers(tx, all);
        return run(tx);
      });
    } catch (error) {
      if (tried >= TRIES || !CROSSED.includes(databaseCode(error) ?? '')) throw error;
      await new Promise((resolve) => setTimeout(resolve, 100 * tried));
    }
  }
}
