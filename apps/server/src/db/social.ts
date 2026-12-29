import { type Privacy, readPrivacy } from '@fishly/shared';
import { and, eq, inArray } from 'drizzle-orm';
import type { WatchRecord } from '../watching/Watch.ts';
import type { Database } from './database.ts';
import { accounts, guildMembers, items, players } from './schema.ts';
import { limitedBeside, loadWatch } from './watch.ts';

/** What friends, trades and the watch need of a player as they sit down. */
export interface SavedSocial {
  privacy: Privacy;
  /** When their account was made, in milliseconds since 1970. */
  madeAt: number;
  watch: WatchRecord | undefined;
  /** The watch limits another character of the same account, which holds for this one too. */
  alsoLimited: boolean;
  /** The guild they are in, the points they have earned for guilds, and the looks and the flag they have from them. */
  guildId: string | undefined;
  guildPoints: number;
  guildThings: string[];
}

export async function loadSocial(db: Database, playerId: string): Promise<SavedSocial> {
  const [player] = await db
    .select({
      privacy: accounts.privacy,
      madeAt: accounts.createdAt,
      guildPoints: players.guildPoints,
      guildId: guildMembers.guildId,
    })
    .from(players)
    .innerJoin(accounts, eq(accounts.id, players.accountId))
    .leftJoin(guildMembers, eq(guildMembers.playerId, players.id))
    .where(eq(players.id, playerId));
  const things = await db
    .select({ id: items.contentId })
    .from(items)
    .where(and(eq(items.playerId, playerId), inArray(items.kind, ['look', 'flag'])));
  return {
    privacy: readPrivacy(player?.privacy),
    madeAt: player?.madeAt.getTime() ?? Date.now(),
    watch: await loadWatch(db, playerId),
    alsoLimited: (await limitedBeside(db, [playerId])).has(playerId),
    guildId: player?.guildId ?? undefined,
    guildPoints: player?.guildPoints ?? 0,
    guildThings: things.map(({ id }) => id),
  };
}
