import { type Privacy, readPrivacy } from '@fishly/shared';
import { eq } from 'drizzle-orm';
import type { WatchRecord } from '../watching/Watch.ts';
import type { Database } from './database.ts';
import { players } from './schema.ts';
import { loadWatch } from './watch.ts';

/** What friends, trades and the watch need of a player as they sit down. */
export interface SavedSocial {
  privacy: Privacy;
  /** When their player was made, in milliseconds since 1970. */
  madeAt: number;
  watch: WatchRecord | undefined;
}

export async function loadSocial(db: Database, playerId: string): Promise<SavedSocial> {
  const [player] = await db
    .select({ privacy: players.privacy, madeAt: players.createdAt })
    .from(players)
    .where(eq(players.id, playerId));
  return {
    privacy: readPrivacy(player?.privacy),
    madeAt: player?.madeAt.getTime() ?? Date.now(),
    watch: await loadWatch(db, playerId),
  };
}
