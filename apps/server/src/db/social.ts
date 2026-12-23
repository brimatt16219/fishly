import type { WatchRecord } from '../watching/Watch.ts';
import type { Database } from './database.ts';
import { loadWatch } from './watch.ts';

/** What the friends, trades, guilds and the watch need of a player as they sit down. */
export interface SavedSocial {
  watch: WatchRecord | undefined;
}

export async function loadSocial(db: Database, playerId: string): Promise<SavedSocial> {
  return { watch: await loadWatch(db, playerId) };
}
