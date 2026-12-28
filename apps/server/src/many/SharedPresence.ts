import { EventEmitter } from 'node:events';
import type { Presence } from '@colyseus/core';
import { and, eq, gt, isNull, lt, or, type SQL, sql } from 'drizzle-orm';
import type { Database, Listen } from '../db/database.ts';
import { serverNotes } from '../db/schema.ts';
import { sayFault } from '../edge/faults.ts';
import type { Notes } from '../social/Social.ts';
import { Wire } from './Wire.ts';

// biome-ignore lint/suspicious/noExplicitAny: what is told is as different as the topics, as in Colyseus's own
type Hear = (...told: any[]) => void;

const isLive = or(isNull(serverNotes.until), gt(serverNotes.until, sql`now()`));
const inSeconds = (seconds: number): SQL =>
  sql`now() + ${seconds}::double precision * interval '1 second'`;

/**
 * Colyseus's `presence` over the game's own database: what servers tell each
 * other goes over the `Wire`, and what they note for each other stands in
 * `server_notes`. Only what Colyseus and this game ask of a presence is here;
 * the lists and sets, which neither uses, say so if they ever do.
 */
export class SharedPresence implements Presence, Notes {
  private readonly db: Database;
  private readonly wire: Wire;
  private readonly ears = new EventEmitter();
  /** Notes with an end that wait to be written, by key. */
  private gathered = new Map<string, { value: string; seconds: number }>();
  /** Those on their way to the database, which cannot be read there yet. */
  private sending = new Map<string, { value: string; seconds: number }>();
  private isGathering = false;
  /** What is being written, so that a later word about a note comes after it. */
  private writing: Promise<void> = Promise.resolve();

  constructor(db: Database, listen: Listen) {
    this.db = db;
    this.ears.setMaxListeners(0);
    this.wire = new Wire(db, listen, (topic, told) => this.ears.emit(topic, told));
  }

  open(): Promise<void> {
    return this.wire.open();
  }

  async close(): Promise<void> {
    await this.flush();
    await this.wire.close();
  }

  // ------------------------------------------------------------ telling
  async subscribe(topic: string, hear: Hear): Promise<this> {
    this.ears.on(topic, hear);
    return this;
  }

  unsubscribe(topic: string, hear?: Hear): this {
    if (hear) this.ears.removeListener(topic, hear);
    else this.ears.removeAllListeners(topic);
    return this;
  }

  /** Those on this server hear it at once, as in one process, and the others over the wire. */
  publish(topic: string, told: unknown): this {
    this.wire.say(topic, told);
    this.ears.emit(topic, told);
    return this;
  }

  /** Which topics this server listens to. Colyseus then asks the other servers whether they live. */
  async channels(pattern = '*'): Promise<string[]> {
    const start = pattern.replace(/\*$/, '');
    return (this.ears.eventNames() as string[]).filter((name) => name.startsWith(start));
  }

  setMaxListeners(most: number): void {
    this.ears.setMaxListeners(most);
  }

  // ------------------------------------------------------------ noting
  /**
   * Written at once, with whatever else is noted in the same breath or while the write before it
   * is under way: a room says for all its players together that they are still there.
   */
  setex(key: string, value: string, seconds: number): void {
    this.gathered.set(key, { value, seconds });
    if (this.isGathering) return;
    this.isGathering = true;
    void this.writing.then(() => this.flush());
  }

  private flush(): Promise<void> {
    this.isGathering = false;
    // In one order always, so that two servers never wait for each other.
    const all = [...this.gathered].sort(([a], [b]) => (a < b ? -1 : 1));
    if (all.length === 0) return this.writing;
    const sending = this.gathered;
    this.sending = sending;
    this.gathered = new Map();
    return this.inTurn(async () => {
      await this.db
        .insert(serverNotes)
        .values(all.map(([key, { value, seconds }]) => ({ key, value, until: inSeconds(seconds) })))
        .onConflictDoUpdate({
          target: [serverNotes.key, serverNotes.field],
          set: { value: sql`excluded.value`, until: sql`excluded.until` },
        });
    })
      .catch((error: unknown) => sayFault('Writing notes for the other servers failed:', error))
      .finally(() => {
        if (this.sending === sending) this.sending = new Map();
      });
  }

  private inTurn<T>(run: () => Promise<T>): Promise<T> {
    const done = this.writing.then(run);
    this.writing = done.then(
      () => {},
      () => {},
    );
    return done;
  }

  async set(key: string, value: string): Promise<void> {
    await this.hset(key, '', value);
  }

  async expire(key: string, seconds: number): Promise<void> {
    await this.db
      .update(serverNotes)
      .set({ until: inSeconds(seconds) })
      .where(eq(serverNotes.key, key));
  }

  /** A note of this server's own that the database may not have yet. */
  private own(key: string): { value: string } | undefined {
    return this.gathered.get(key) ?? this.sending.get(key);
  }

  async get(key: string): Promise<string | null> {
    return this.own(key)?.value ?? this.hget(key, '');
  }

  async exists(key: string): Promise<boolean> {
    return this.own(key) !== undefined || (await this.hlen(key)) > 0;
  }

  async del(key: string): Promise<void> {
    this.gathered.delete(key);
    this.sending.delete(key);
    await this.inTurn(async () => {
      await this.db.delete(serverNotes).where(eq(serverNotes.key, key));
    });
  }

  /** In one statement: another server may write its own note between a look and a deletion. */
  async delIf(key: string, value: string): Promise<void> {
    for (const notes of [this.gathered, this.sending]) {
      if (notes.get(key)?.value === value) notes.delete(key);
    }
    await this.inTurn(async () => {
      await this.db
        .delete(serverNotes)
        .where(and(eq(serverNotes.key, key), eq(serverNotes.value, value)));
    });
  }

  /** Forgets notes whose time is over. */
  async tidy(): Promise<void> {
    await this.db.delete(serverNotes).where(lt(serverNotes.until, sql`now()`));
  }

  // ------------------------------------------------------------ notes with fields
  async hset(key: string, field: string, value: string): Promise<boolean> {
    await this.db
      .insert(serverNotes)
      .values({ key, field, value })
      .onConflictDoUpdate({
        target: [serverNotes.key, serverNotes.field],
        set: { value, until: null },
      });
    return true;
  }

  hincrby(key: string, field: string, by: number): Promise<number> {
    return this.add(key, field, by, sql`null::timestamptz`);
  }

  hincrbyex(key: string, field: string, by: number, seconds: number): Promise<number> {
    return this.add(key, field, by, inSeconds(seconds));
  }

  private async add(key: string, field: string, by: number, until: SQL): Promise<number> {
    const before = sql`case when ${serverNotes.until} < now() then 0 else ${serverNotes.value}::integer end`;
    const [row] = await this.db
      .insert(serverNotes)
      .values({ key, field, value: String(Math.max(0, by)), until })
      .onConflictDoUpdate({
        target: [serverNotes.key, serverNotes.field],
        // Never below nothing: what began before the count lapsed takes itself off after it.
        set: { value: sql`greatest(0, ${before} + ${by}::integer)::text`, until },
      })
      .returning({ value: serverNotes.value });
    return Number(row?.value ?? 0);
  }

  async hget(key: string, field: string): Promise<string | null> {
    const [row] = await this.db
      .select({ value: serverNotes.value })
      .from(serverNotes)
      .where(and(eq(serverNotes.key, key), eq(serverNotes.field, field), isLive));
    return row?.value ?? null;
  }

  async hgetall(key: string): Promise<Record<string, string>> {
    const rows = await this.db
      .select({ field: serverNotes.field, value: serverNotes.value })
      .from(serverNotes)
      .where(and(eq(serverNotes.key, key), isLive));
    return Object.fromEntries(rows.map(({ field, value }) => [field, value]));
  }

  async hdel(key: string, field: string): Promise<boolean> {
    const gone = await this.db
      .delete(serverNotes)
      .where(and(eq(serverNotes.key, key), eq(serverNotes.field, field)))
      .returning({ key: serverNotes.key });
    return gone.length > 0;
  }

  async hlen(key: string): Promise<number> {
    return Object.keys(await this.hgetall(key)).length;
  }

  incr(key: string): Promise<number> {
    return this.hincrby(key, '', 1);
  }

  decr(key: string): Promise<number> {
    return this.hincrby(key, '', -1);
  }

  // ------------------------------------------------------------ not used here
  sadd = unused;
  smembers = unused;
  sismember = unused;
  srem = unused;
  scard = unused;
  sinter = unused;
  llen = unused;
  rpush = unused;
  lpush = unused;
  rpop = unused;
  lpop = unused;
  brpop = unused;

  /** Closed by whoever opened it, once the last word is said. */
  shutdown(): void {}
}

function unused(): never {
  throw new Error('Servers of the game keep no lists and no sets for each other');
}
