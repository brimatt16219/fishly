import type { StageRules } from '@fishly/content';
import { type WoodStage, woodGrown, woodNeeds } from '@fishly/shared';
import { and, desc, eq, lt, sql } from 'drizzle-orm';
import type { Database } from './database.ts';
import { woodStages } from './schema.ts';

/** Milliseconds between two looks at what the other servers have been given. */
const FLUSH_MS = 15_000;
/** Stages gone by that are kept, to see how it went. */
const KEPT = 20;

/**
 * What it is that everybody makes: the Overnight Wood, the works of the Half-Made Island, and
 * the other half of it. Each has a count of its own. Saved: never change one.
 */
export type Shared = 'wood' | 'half-works' | 'half-upkeep';

export interface SharedOptions {
  of?: Shared;
  /**
   * There are only so many stages, and after them it stands still until the game has another one.
   * How many are over is then the number of the last, and nothing ever makes that smaller.
   */
  ends?: number;
  /** What was given to it after its last stage was over goes here. */
  spill?: (points: number) => void;
}

/**
 * How far something has got that every server of the game shares. What players give is counted
 * here for some seconds and then added in the database, which alone says when a stage is over:
 * whoever writes the next one down first has begun it for everybody. There is never anything
 * about a player in it.
 */
export class WoodStages {
  private kept: WoodStage | undefined;
  private pending = 0;
  private flushed = Number.NEGATIVE_INFINITY;
  private writing: Promise<void> | undefined;

  private readonly db: Database | undefined;
  private readonly rules: StageRules;
  private readonly now: () => number;
  private readonly of: Shared;
  private readonly ends: number;
  private readonly spill: ((points: number) => void) | undefined;

  constructor(
    db: Database | undefined,
    rules: StageRules,
    now: () => number = Date.now,
    { of = 'wood', ends = Number.POSITIVE_INFINITY, spill }: SharedOptions = {},
  ) {
    this.db = db;
    this.rules = rules;
    this.now = now;
    this.of = of;
    this.ends = ends;
    this.spill = spill;
  }

  /** The stage as it stands, with what this server has been given since it last looked. */
  get stage(): WoodStage {
    const kept = this.kept ?? this.first();
    return { ...kept, given: kept.given + this.pending };
  }

  /** Whether it has been read, or there is nothing to read. Until then nobody is told that it is new. */
  get isKnown(): boolean {
    return this.isRead || !this.db;
  }
  private isRead = false;

  give(points: number): void {
    this.pending += points;
  }

  /** Every so often: says what it is doing, so that a failure is told of, or nothing. */
  tick(): Promise<void> | undefined {
    if (this.writing || this.now() - this.flushed < FLUSH_MS) return undefined;
    return this.flush();
  }

  flush(): Promise<void> {
    this.flushed = this.now();
    this.writing = this.write().finally(() => {
      this.writing = undefined;
    });
    return this.writing;
  }

  /** Development tools: straight to a stage, and so much of the way to the next. Nothing is written. */
  set(n: number, share = 0): void {
    const { least } = this.rules.needs;
    const began = this.now() - this.rules.lasts.least * 3_600_000;
    const given = Math.max(
      0,
      Math.round((share - this.rules.lasts.least / this.rules.lasts.most) * least),
    );
    this.kept = { n, given, needs: this.needsOf(n, least), began };
    this.pending = 0;
    this.held = true;
    this.isRead = true;
  }
  /** Set by hand: from then on this server keeps it to itself. */
  private held = false;

  /** Past the last stage nothing is needed, which also tells that stage from one that has begun. */
  private needsOf(n: number, needs: number): number {
    return n < this.ends ? needs : 0;
  }

  private first(): WoodStage {
    this.kept = { n: 0, given: 0, needs: this.rules.needs.least, began: this.now() };
    return this.kept;
  }

  private after(stage: WoodStage): WoodStage | undefined {
    const now = this.now();
    if (stage.n >= this.ends || woodGrown(this.rules, stage, now) < 1) return undefined;
    const n = stage.n + 1;
    return {
      n,
      given: 0,
      needs: this.needsOf(n, woodNeeds(this.rules, stage, now)),
      began: now,
    };
  }

  private async write(): Promise<void> {
    const { db, of } = this;
    if (!db || this.held) {
      const { stage } = this;
      this.pending = 0;
      this.kept = this.after(stage) ?? stage;
      return;
    }
    let latest = await this.latest(db);
    if (!latest) {
      await db
        .insert(woodStages)
        .values({ of, n: 0, given: 0, needs: this.rules.needs.least })
        .onConflictDoNothing();
      latest = await this.latest(db);
      if (!latest) return;
    }
    latest = await this.opened(db, latest);
    const more = this.pending;
    if (more > 0) {
      this.pending = 0;
      if (latest.n >= this.ends) this.spill?.(more);
      else {
        try {
          const [row] = await db
            .update(woodStages)
            .set({ given: sql`${woodStages.given} + ${more}` })
            .where(and(eq(woodStages.of, of), eq(woodStages.n, latest.n)))
            .returning();
          if (row) latest = read(row);
        } catch (error) {
          // Given still, and goes with the next.
          this.pending += more;
          throw error;
        }
      }
    }
    const next = this.after(latest);
    if (next) {
      const { n, needs } = next;
      // Another server may have been first: then its row stands.
      await db.insert(woodStages).values({ of, n, given: 0, needs }).onConflictDoNothing();
      await db.delete(woodStages).where(and(eq(woodStages.of, of), lt(woodStages.n, n - KEPT)));
      latest = (await this.latest(db)) ?? next;
    }
    this.kept = latest;
    this.isRead = true;
  }

  /** The game has a stage more than it had when the last one was over: that one begins now, and once. */
  private async opened(db: Database, latest: WoodStage): Promise<WoodStage> {
    if (latest.needs > 0 || latest.n >= this.ends) return latest;
    await db
      .update(woodStages)
      .set({ needs: this.rules.needs.least, given: 0, beganAt: sql`now()` })
      .where(and(eq(woodStages.of, this.of), eq(woodStages.n, latest.n), eq(woodStages.needs, 0)));
    return (await this.latest(db)) ?? latest;
  }

  private async latest(db: Database): Promise<WoodStage | undefined> {
    const [row] = await db
      .select()
      .from(woodStages)
      .where(eq(woodStages.of, this.of))
      .orderBy(desc(woodStages.n))
      .limit(1);
    return row && read(row);
  }
}

const read = ({ beganAt, n, given, needs }: typeof woodStages.$inferSelect): WoodStage => ({
  n,
  given,
  needs,
  began: beganAt.getTime(),
});
