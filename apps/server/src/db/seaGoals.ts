import type { ComfortRules } from '@fishly/content';
import { calendarDay, seaGoalOf, seaNeeds } from '@fishly/shared';
import { and, eq, gte, inArray, lt, sql } from 'drizzle-orm';
import type { Database } from './database.ts';
import { idOf, moving, type Who } from './moving.ts';
import { dayCatches, seaGoals } from './schema.ts';

/** How the goal of one week stands, over every sea there is. */
export interface SeaGoalRow {
  week: number;
  count: number;
  helpers: number;
  needs: number;
  reachedAt?: number;
}

/** Weeks back that are still known: whoever helped is thanked at a visit up to then. */
export const WEEKS_KNOWN = 8;
/** Milliseconds between two looks at what the other servers have counted. */
const FLUSH_MS = 15_000;
/** The boards of a day are read on that day alone. */
const DAYS_KEPT = 2;
const DAY_MS = 86_400_000;

interface Counted {
  count: number;
  helpers: number;
}

/**
 * What all players land together towards the goal of the week, on every server
 * of the game: counted here for some seconds and then added in the database,
 * which alone says when it is reached. There is never anything about a player in it.
 */
export class SeaGoals {
  private readonly rows = new Map<number, SeaGoalRow>();
  private pending = new Map<number, Counted>();
  private flushed = Number.NEGATIVE_INFINITY;
  private writing: Promise<void> | undefined;

  private readonly db: Database | undefined;
  private readonly rules: ComfortRules['everySea'];
  private readonly now: () => number;

  constructor(
    db: Database | undefined,
    rules: ComfortRules['everySea'],
    now: () => number = Date.now,
  ) {
    this.db = db;
    this.rules = rules;
    this.now = now;
  }

  /** A week as it stands, with what this server has counted since it last looked. */
  row(week: number): SeaGoalRow {
    const kept = this.rows.get(week) ?? { week, count: 0, helpers: 0, needs: this.needs(week) };
    const more = this.pending.get(week);
    if (!more) return kept;
    return { ...kept, count: kept.count + more.count, helpers: kept.helpers + more.helpers };
  }

  /** The good day under way or the last one there was, by when it began. */
  get lastReached(): number | undefined {
    const all = [...this.rows.values()].flatMap(({ reachedAt }) => reachedAt ?? []);
    return all.length > 0 ? Math.max(...all) : undefined;
  }

  add(week: number, count: number, isNewHelper: boolean): void {
    const now = this.pending.get(week) ?? { count: 0, helpers: 0 };
    this.pending.set(week, {
      count: now.count + count,
      helpers: now.helpers + (isNewHelper ? 1 : 0),
    });
  }

  /** Development tools: as if this much were still missing. */
  leave(week: number, missing: number): void {
    const { count, needs } = this.row(week);
    this.add(week, needs - missing - count, false);
    this.flushed = Number.NEGATIVE_INFINITY;
  }

  /** Every so often: says what it is doing, so that a failure is told of, or nothing. */
  tick(week: number): Promise<void> | undefined {
    if (this.writing || this.now() - this.flushed < FLUSH_MS) return undefined;
    return this.flush(week);
  }

  flush(week: number): Promise<void> {
    this.flushed = this.now();
    this.writing = this.write(week).finally(() => {
      this.writing = undefined;
    });
    return this.writing;
  }

  private needs(week: number): number {
    const before = this.rows.get(week - 1)?.helpers ?? 0;
    return seaNeeds(this.rules, seaGoalOf(this.rules, week), before);
  }

  private async write(week: number): Promise<void> {
    const { db } = this;
    if (!db) {
      for (const [one] of this.pending) {
        const row = this.row(one);
        const reachedAt = row.reachedAt ?? (row.count >= row.needs ? this.now() : undefined);
        this.rows.set(one, { ...row, ...(reachedAt !== undefined && { reachedAt }) });
      }
      this.pending.clear();
      return;
    }
    await this.read(db, week);
    const taken = this.pending;
    this.pending = new Map();
    try {
      // In one order always, so that two servers never wait for each other.
      for (const [one, { count, helpers }] of [...taken].sort(([a], [b]) => a - b)) {
        await this.addTo(db, one, count, helpers);
        taken.delete(one);
      }
    } catch (error) {
      // Counted still, and goes with the next.
      for (const [one, { count, helpers }] of taken) {
        const since = this.pending.get(one) ?? { count: 0, helpers: 0 };
        this.pending.set(one, { count: since.count + count, helpers: since.helpers + helpers });
      }
      throw error;
    }
    await db
      .delete(dayCatches)
      .where(lt(dayCatches.day, calendarDay(this.now() - DAYS_KEPT * DAY_MS)));
  }

  private async addTo(db: Database, week: number, count: number, helpers: number): Promise<void> {
    const needs = this.needs(week);
    const whole = sql`${seaGoals.count} + excluded.count`;
    const [row] = await db
      .insert(seaGoals)
      .values({ week, count, helpers, needs, reachedAt: count >= needs ? sql`now()` : null })
      .onConflictDoUpdate({
        target: seaGoals.week,
        set: {
          count: whole,
          helpers: sql`${seaGoals.helpers} + excluded.helpers`,
          reachedAt: sql`coalesce(${seaGoals.reachedAt}, case when ${whole} >= ${seaGoals.needs} then now() end)`,
        },
      })
      .returning();
    if (row) this.keep(row);
  }

  private async read(db: Database, week: number): Promise<void> {
    const rows = await db
      .select()
      .from(seaGoals)
      .where(gte(seaGoals.week, week - WEEKS_KNOWN));
    for (const row of rows) this.keep(row);
  }

  private keep({ reachedAt, ...row }: typeof seaGoals.$inferSelect): void {
    this.rows.set(row.week, { ...row, ...(reachedAt && { reachedAt: reachedAt.getTime() }) });
  }
}

/** Writes down the heaviest a player has landed on a day, if it is that. */
export async function keepDayCatch(
  db: Database,
  who: Who,
  day: string,
  { fishId, grams }: { fishId: string; grams: number },
): Promise<void> {
  const playerId = idOf(who);
  await moving(db, [who], async (tx) => {
    await tx
      .insert(dayCatches)
      .values({ day, playerId, fishId, grams })
      .onConflictDoUpdate({
        target: [dayCatches.day, dayCatches.playerId],
        set: { fishId, grams, at: sql`now()` },
        setWhere: lt(dayCatches.grams, grams),
      });
  });
}

/** What each of these players landed that day, which their rows on the board are for. */
export async function fishOfDay(
  db: Database,
  day: string,
  players: readonly string[],
): Promise<ReadonlyMap<string, string>> {
  if (players.length === 0) return new Map();
  const rows = await db
    .select({ playerId: dayCatches.playerId, fishId: dayCatches.fishId })
    .from(dayCatches)
    .where(and(eq(dayCatches.day, day), inArray(dayCatches.playerId, [...players])));
  return new Map(rows.map(({ playerId, fishId }) => [playerId, fishId]));
}
