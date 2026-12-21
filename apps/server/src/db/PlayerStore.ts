import type { CharacterLook } from '@fishly/content';
import type { CaughtFish } from '@fishly/shared';
import { and, eq, sql } from 'drizzle-orm';
import { nextNameChange } from '../auth/names.ts';
import type { Database } from './database.ts';
import { accounts, authUser, items, ledger, players, speciesProgress } from './schema.ts';

/** What the game needs of a saved player when they join. */
export interface SavedPlayer {
  id: string;
  /** The name they had last time, if any. */
  name: string | null;
  xp: number;
  coins: number;
  rodId: string;
  /** Every species they have caught. */
  species: string[];
  /** Their look as saved, unchecked; nothing until they have made their character. */
  look: unknown;
}

/** A change to a player's coins that would take them below nothing. */
export class NotEnoughCoins extends Error {}

/** Where a signed-in person stands: not set up yet, or a player. */
export type SignedIn = { state: 'new' } | { state: 'ready'; player: SavedPlayer };

/** The result of changing a name. */
export type NameChange =
  { ok: true } | { ok: false; problem: 'taken' } | { ok: false; problem: 'wait'; until: Date };

/** Whether an error is PostgreSQL refusing a second copy of a unique value. */
function isDuplicate(error: unknown): boolean {
  for (let at: unknown = error; at instanceof Object; at = (at as { cause?: unknown }).cause) {
    if ((at as { code?: unknown }).code === '23505') return true;
  }
  return false;
}

/**
 * Reads and writes players. Every write that changes more than one table is
 * one transaction, so a catch is either wholly saved or not at all.
 */
export class PlayerStore {
  private readonly db: Database;

  constructor(db: Database) {
    this.db = db;
  }

  /**
   * The development stand-in for sign-in (until task 1.8): the player whose
   * browser keeps this random key, made on first use with the given rod.
   */
  async devPlayer(key: string, firstRodId: string): Promise<SavedPlayer> {
    return this.forAccount('dev', key, firstRodId);
  }

  /** The player under an account, made on first use. For the development stand-in. */
  private async forAccount(
    provider: string,
    subject: string,
    firstRodId: string,
  ): Promise<SavedPlayer> {
    const id = await this.db.transaction(async (tx) => {
      const [account] = await tx
        .insert(accounts)
        .values({ provider, subject })
        .onConflictDoUpdate({
          target: [accounts.provider, accounts.subject],
          // Touch nothing that matters; the update only makes the row come back.
          set: { provider },
        })
        .returning({ id: accounts.id });
      if (!account) throw new Error('No account was made or found');
      await tx
        .insert(players)
        .values({ accountId: account.id, rodId: firstRodId })
        .onConflictDoNothing({ target: players.accountId });
      const [player] = await tx
        .update(players)
        .set({ lastSeenAt: sql`now()` })
        .where(eq(players.accountId, account.id))
        .returning({ id: players.id });
      if (!player) throw new Error('No player was made or found');
      return player.id;
    });
    return this.load(id);
  }

  async load(playerId: string): Promise<SavedPlayer> {
    const [player] = await this.db.select().from(players).where(eq(players.id, playerId));
    if (!player) throw new Error(`No player ${playerId}`);
    const caught = await this.db
      .select({ fishId: speciesProgress.fishId })
      .from(speciesProgress)
      .where(eq(speciesProgress.playerId, playerId));
    return {
      id: player.id,
      name: player.name,
      xp: player.xp,
      coins: player.coins,
      rodId: player.rodId,
      species: caught.map((row) => row.fishId).sort(),
      look: player.look ?? null,
    };
  }

  /** Keeps a player's look. The room and the account routes check it first. */
  async setLook(playerId: string, look: CharacterLook): Promise<void> {
    await this.db.update(players).set({ look }).where(eq(players.id, playerId));
  }

  /** Where a signed-in person, by their sign-in id, stands. */
  async signedIn(userId: string): Promise<SignedIn> {
    const [found] = await this.db
      .select({ id: players.id, name: players.name, checked: accounts.ageCheckedAt })
      .from(accounts)
      .innerJoin(players, eq(players.accountId, accounts.id))
      .where(and(eq(accounts.provider, 'auth'), eq(accounts.subject, userId)));
    if (!found || found.checked === null || found.name === null) return { state: 'new' };
    await this.db.update(players).set({ lastSeenAt: sql`now()` }).where(eq(players.id, found.id));
    return { state: 'ready', player: await this.load(found.id) };
  }

  /**
   * Makes the player for someone who has signed in, passed the age check and
   * picked a free name. Only now is anything about them kept besides sign-in.
   * The name must already have passed `checkName`.
   */
  async setUp(
    userId: string,
    name: string,
    firstRodId: string,
  ): Promise<{ ok: true; player: SavedPlayer } | { ok: false; problem: 'taken' }> {
    try {
      const id = await this.db.transaction(async (tx) => {
        const [account] = await tx
          .insert(accounts)
          .values({ provider: 'auth', subject: userId, ageCheckedAt: sql`now()` })
          .onConflictDoUpdate({
            target: [accounts.provider, accounts.subject],
            set: { ageCheckedAt: sql`now()` },
          })
          .returning({ id: accounts.id });
        if (!account) throw new Error('No account was made or found');
        const [player] = await tx
          .insert(players)
          .values({ accountId: account.id, rodId: firstRodId, name })
          .onConflictDoUpdate({ target: players.accountId, set: { name } })
          .returning({ id: players.id });
        if (!player) throw new Error('No player was made or found');
        return player.id;
      });
      return { ok: true, player: await this.load(id) };
    } catch (error) {
      if (isDuplicate(error)) return { ok: false, problem: 'taken' };
      throw error;
    }
  }

  /**
   * Gives a player a new name: the first change is free, then one each
   * NAME_CHANGE_DAYS. The name must already have passed `checkName`.
   */
  async changeName(playerId: string, name: string, now: Date): Promise<NameChange> {
    const [player] = await this.db
      .select({ changedAt: players.nameChangedAt })
      .from(players)
      .where(eq(players.id, playerId));
    if (!player) throw new Error(`No player ${playerId}`);
    const until = nextNameChange(player.changedAt);
    if (until && until > now) return { ok: false, problem: 'wait', until };
    try {
      await this.db
        .update(players)
        .set({ name, nameChangedAt: now })
        .where(eq(players.id, playerId));
      return { ok: true };
    } catch (error) {
      if (isDuplicate(error)) return { ok: false, problem: 'taken' };
      throw error;
    }
  }

  /** When a player may next change their name; undefined while the free change is unused. */
  async nextNameChange(playerId: string): Promise<Date | undefined> {
    const [player] = await this.db
      .select({ changedAt: players.nameChangedAt })
      .from(players)
      .where(eq(players.id, playerId));
    return player ? nextNameChange(player.changedAt) : undefined;
  }

  /**
   * Forgets someone who signed in but was turned away by the age check: their
   * sign-in record, sessions and anything under it.
   */
  async forgetSignIn(userId: string): Promise<void> {
    await this.db.transaction(async (tx) => {
      await tx
        .delete(accounts)
        .where(and(eq(accounts.provider, 'auth'), eq(accounts.subject, userId)));
      await tx.delete(authUser).where(eq(authUser.id, userId));
    });
  }

  async setRod(playerId: string, rodId: string): Promise<void> {
    await this.db.update(players).set({ rodId }).where(eq(players.id, playerId));
  }

  /**
   * Saves a landed fish: it goes into the player's items, counts in their
   * species book, and adds its XP, all at once or not at all.
   */
  async recordCatch(playerId: string, fish: CaughtFish): Promise<void> {
    await this.db.transaction(async (tx) => {
      await tx.insert(items).values({
        playerId,
        kind: 'fish',
        contentId: fish.fishId,
        grams: fish.grams,
        size: fish.size,
        clean: fish.clean,
      });
      await tx
        .insert(speciesProgress)
        .values({ playerId, fishId: fish.fishId, catches: 1, heaviestGrams: fish.grams })
        .onConflictDoUpdate({
          target: [speciesProgress.playerId, speciesProgress.fishId],
          set: {
            catches: sql`${speciesProgress.catches} + 1`,
            heaviestGrams: sql`greatest(${speciesProgress.heaviestGrams}, ${fish.grams})`,
          },
        });
      await tx
        .update(players)
        .set({ xp: sql`${players.xp} + ${fish.xp}` })
        .where(eq(players.id, playerId));
    });
  }

  /**
   * The only way a player's coins change: the balance and a ledger line in
   * one transaction. Refuses, changing nothing, a change that would leave the
   * player below nothing. Gives the new balance.
   */
  async changeCoins(playerId: string, change: number, reason: string): Promise<number> {
    if (!Number.isSafeInteger(change) || change === 0) {
      throw new Error(`A coin change must be a whole number other than 0, not ${change}`);
    }
    return this.db.transaction(async (tx) => {
      const [player] = await tx
        .update(players)
        .set({ coins: sql`${players.coins} + ${change}` })
        .where(and(eq(players.id, playerId), sql`${players.coins} + ${change} >= 0`))
        .returning({ coins: players.coins });
      if (!player) throw new NotEnoughCoins(`Player ${playerId} cannot change coins by ${change}`);
      await tx.insert(ledger).values({ playerId, change, balance: player.coins, reason });
      return player.coins;
    });
  }
}
