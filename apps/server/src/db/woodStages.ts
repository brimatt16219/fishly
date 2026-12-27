import type { WoodRules } from '@fishly/content';
import { type WoodStage, woodGrown, woodNeeds } from '@fishly/shared';
import { desc, eq, lt, sql } from 'drizzle-orm';
import type { Database } from './database.ts';
import { woodStages } from './schema.ts';

/** Milliseconds between two looks at what the other servers have been given. */
const FLUSH_MS = 15_000;
/** Ages gone by that are kept, to see how it went. */
const KEPT = 20;

/**
 * How far the Overnight Wood has grown, which every server of the game shares. What players
 * give is counted here for some seconds and then added in the database, which alone says when
 * an age is over: whoever writes the next one down first has begun it for everybody. There is
 * never anything about a player in it.
 */
export class WoodStages {
  private kept: WoodStage | undefined;
  private pending = 0;
  private flushed = Number.NEGATIVE_INFINITY;
  private writing: Promise<void> | undefined;

  private readonly db: Database | undefined;
  private readonly rules: WoodRules;
  private readonly now: () => number;

  constructor(db: Database | undefined, rules: WoodRules, now: () => number = Date.now) {
    this.db = db;
    this.rules = rules;
    this.now = now;
  }

  /** The age as it stands, with what this server has been given since it last looked. */
  get stage(): WoodStage {
    const kept = this.kept ?? this.first();
    return { ...kept, given: kept.given + this.pending };
  }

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

  /** Development tools: straight to an age, and so much of the way to the next. Nothing is written. */
  set(n: number, share = 0): void {
    const { least } = this.rules.needs;
    const began = this.now() - this.rules.lasts.least * 3_600_000;
    const given = Math.max(
      0,
      Math.round((share - this.rules.lasts.least / this.rules.lasts.most) * least),
    );
    this.kept = { n, given, needs: least, began };
    this.pending = 0;
    this.held = true;
  }
  /** Set by hand: from then on this server keeps the wood to itself. */
  private held = false;

  private first(): WoodStage {
    this.kept = { n: 0, given: 0, needs: this.rules.needs.least, began: this.now() };
    return this.kept;
  }

  private after(stage: WoodStage): WoodStage | undefined {
    const now = this.now();
    if (woodGrown(this.rules, stage, now) < 1) return undefined;
    return { n: stage.n + 1, given: 0, needs: woodNeeds(this.rules, stage, now), began: now };
  }

  private async write(): Promise<void> {
    const { db } = this;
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
        .values({ n: 0, given: 0, needs: this.rules.needs.least })
        .onConflictDoNothing();
      latest = await this.latest(db);
      if (!latest) return;
    }
    const more = this.pending;
    if (more > 0) {
      this.pending = 0;
      try {
        const [row] = await db
          .update(woodStages)
          .set({ given: sql`${woodStages.given} + ${more}` })
          .where(eq(woodStages.n, latest.n))
          .returning();
        if (row) latest = read(row);
      } catch (error) {
        // Given still, and goes with the next.
        this.pending += more;
        throw error;
      }
    }
    const next = this.after(latest);
    if (next) {
      const { n, needs } = next;
      // Another server may have been first: then its row stands.
      await db.insert(woodStages).values({ n, given: 0, needs }).onConflictDoNothing();
      await db.delete(woodStages).where(lt(woodStages.n, n - KEPT));
      latest = (await this.latest(db)) ?? next;
    }
    this.kept = latest;
  }

  private async latest(db: Database): Promise<WoodStage | undefined> {
    const [row] = await db.select().from(woodStages).orderBy(desc(woodStages.n)).limit(1);
    return row && read(row);
  }
}

const read = ({ beganAt, ...row }: typeof woodStages.$inferSelect): WoodStage => ({
  ...row,
  began: beganAt.getTime(),
});
