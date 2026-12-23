import { sql } from 'drizzle-orm';
import type { Database } from './database.ts';
import { tallies } from './schema.ts';

/**
 * Counting what happens in the game (task 4.16), so that the owner can see
 * where players get stuck. A count is a day, one thing that happened and how
 * often, over everybody together: who it was, and at what hour, is never
 * written down, and nothing here is ever given a player's id.
 *
 * - `visit`: a visit ended; how long it lasted.
 * - `minute`: a minute played, by the range of levels, and `at` by place.
 * - `level`: a level reached.
 * - `landed`, `lost`: how a reel fight ended, by fish.
 * - `struck`, `missed`: a bite that was pressed at, or not.
 * - `guide`: a step of the guided first catch reached, `done` or `skipped`.
 */
export type TallyKind =
  'visit' | 'minute' | 'at' | 'level' | 'landed' | 'lost' | 'struck' | 'missed' | 'guide';

/** Where each range of levels begins. */
export const BANDS = [1, 5, 10, 20, 30, 40, 50, 60, 80, 100, 150, 200, 300] as const;

/** The range a level is in, such as "10 to 19". */
export function bandOf(level: number): string {
  const at = Math.max(0, BANDS.filter((from) => level >= from).length - 1);
  const from = BANDS[at] ?? 1;
  const next = BANDS[at + 1];
  return next === undefined ? `${from}` : `${from} to ${next - 1}`;
}

/** How long visits last, in the order they are shown. */
export const VISITS = ['under 5 min', '5 to 15 min', '15 to 60 min', 'over an hour'] as const;

export function visitOf(minutes: number): (typeof VISITS)[number] {
  if (minutes < 5) return VISITS[0];
  if (minutes < 15) return VISITS[1];
  return minutes < 60 ? VISITS[2] : VISITS[3];
}

const FLUSH_MS = 60_000;

/** The counts of this server, written to the database once a minute. A crash loses that minute at most. */
export class Tallies {
  private readonly db: Database;
  private readonly now: () => number;
  private counts = new Map<string, number>();
  private timer: NodeJS.Timeout | undefined;
  /** One write after another. */
  private writing: Promise<void> = Promise.resolve();

  constructor(db: Database, now: () => number = Date.now) {
    this.db = db;
    this.now = now;
  }

  add(kind: TallyKind, about = '', count = 1): void {
    if (!(count > 0)) return;
    const day = new Date(this.now()).toISOString().slice(0, 10);
    const key = `${day}\n${kind}\n${about}`;
    this.counts.set(key, (this.counts.get(key) ?? 0) + count);
  }

  /** Writes what was counted. If that fails, it is counted still and goes with the next. */
  flush(): Promise<void> {
    this.writing = this.writing.catch(() => {}).then(() => this.write());
    return this.writing;
  }

  start(failed: (error: unknown) => void): void {
    this.timer = setInterval(() => this.flush().catch(failed), FLUSH_MS);
    this.timer.unref();
  }

  async stop(): Promise<void> {
    clearInterval(this.timer);
    await this.flush();
  }

  private async write(): Promise<void> {
    const taken = this.counts;
    if (taken.size === 0) return;
    this.counts = new Map();
    // In one order always, so that two servers never wait for each other.
    const rows = [...taken]
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([key, count]) => {
        const [day = '', kind = '', about = ''] = key.split('\n');
        return { day, kind, about, count };
      });
    try {
      await this.db
        .insert(tallies)
        .values(rows)
        .onConflictDoUpdate({
          target: [tallies.day, tallies.kind, tallies.about],
          set: { count: sql`${tallies.count} + excluded.count` },
        });
    } catch (error) {
      for (const [key, count] of taken) {
        this.counts.set(key, (this.counts.get(key) ?? 0) + count);
      }
      throw error;
    }
  }
}
