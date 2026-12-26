import { and, asc, eq, lt, sql } from 'drizzle-orm';
import type { Database } from '../db/database.ts';
import { serverRooms, servers } from '../db/schema.ts';

/** How often a server says that it is there, in milliseconds. */
export const BEAT_MS = 2_000;
/** One that has been silent for so long gets nobody any more: it fell over, or is stuck. */
export const SILENT_SECONDS = 8;
/** And after so long it is forgotten, with its rooms. */
const FORGOTTEN_SECONDS = 60;

export type ServerRow = typeof servers.$inferSelect;
type Me = Pick<ServerRow, 'id' | 'address' | 'version'>;
/** How full a server is. */
export type Load = Pick<ServerRow, 'players' | 'rooms' | 'busy'>;

/**
 * The servers that players may be sent to. Not one that is stopping; and once one of a
 * version is stopping, none of that version if there is another: they all go within the same
 * minute, and nobody should be moved twice.
 */
export function openServers<T extends Pick<ServerRow, 'leaving' | 'version'>>(
  all: readonly T[],
): T[] {
  const going = new Set(all.filter(({ leaving }) => leaving).map(({ version }) => version));
  const open = all.filter(({ leaving }) => !leaving);
  const staying = open.filter(({ version }) => !going.has(version));
  return staying.length > 0 ? staying : open;
}

/** Which of them opens the next room: the one with the fewest players, then the fewest rooms. */
export const emptiest = <T extends Pick<ServerRow, 'id' | 'players' | 'rooms'>>(
  open: readonly T[],
): T | undefined =>
  [...open].sort((a, b) => a.players - b.players || a.rooms - b.rooms || (a.id < b.id ? -1 : 1))[0];

const isHeard = sql`${servers.seenAt} > now() - ${SILENT_SECONDS}::integer * interval '1 second'`;

/** The list of game servers in the database, by the database's own clock. */
export class Roster {
  private readonly db: Database;
  private readonly load: () => Load;
  private me: Me | undefined;
  private leaving = false;

  constructor(db: Database, load: () => Load) {
    this.db = db;
    this.load = load;
  }

  /** This server, once it is on the list. */
  get id(): string | undefined {
    return this.me?.id;
  }

  /** Puts this server on the list, once it can take players. */
  async join(me: Me): Promise<void> {
    this.me = me;
    this.leaving = false;
    await this.beat();
  }

  /** Says that this server is there. True if the others did not know, or had forgotten it. */
  async beat(): Promise<boolean> {
    const { me } = this;
    if (!me) return false;
    const said = { ...this.load(), leaving: this.leaving, seenAt: sql`now()` };
    const known = await this.db
      .update(servers)
      .set(said)
      .where(eq(servers.id, me.id))
      .returning({ id: servers.id });
    if (known.length > 0) return false;
    await this.db
      .insert(servers)
      .values({ ...me, ...said })
      .onConflictDoNothing();
    return true;
  }

  /** From now on nobody is sent here. */
  async leave(): Promise<void> {
    this.leaving = true;
    await this.beat();
  }

  async gone(): Promise<void> {
    const { me } = this;
    if (!me) return;
    this.me = undefined;
    await this.db.delete(serverRooms).where(eq(serverRooms.processId, me.id));
    await this.db.delete(servers).where(eq(servers.id, me.id));
  }

  /** Forgets servers that fell over long ago. */
  async tidy(): Promise<void> {
    const old = sql`now() - ${FORGOTTEN_SECONDS}::integer * interval '1 second'`;
    await this.db.delete(servers).where(lt(servers.seenAt, old));
    await this.db
      .delete(serverRooms)
      .where(
        and(
          lt(serverRooms.createdAt, old),
          sql`not exists (select 1 from ${servers} where ${servers.id} = ${serverRooms.processId})`,
        ),
      );
  }

  /** All that can be heard, those that are stopping too. */
  all(): Promise<ServerRow[]> {
    return this.db.select().from(servers).where(isHeard).orderBy(asc(servers.startedAt));
  }

  async open(): Promise<ServerRow[]> {
    return openServers(await this.all());
  }

  /**
   * Where the next room opens. Counted from the rooms as they stand and not from what each
   * server last said of itself: when many come at once, two seconds are long ago.
   */
  async forNextRoom(): Promise<string | undefined> {
    const open = await this.open();
    const counts = await this.db
      .select({
        id: serverRooms.processId,
        players: sql<number>`sum(${serverRooms.clients})::integer`,
        rooms: sql<number>`count(*)::integer`,
      })
      .from(serverRooms)
      .groupBy(serverRooms.processId);
    const now = new Map(counts.map((one) => [one.id, one]));
    return emptiest(open.map(({ id }) => now.get(id) ?? { id, players: 0, rooms: 0 }))?.id;
  }

  /** One that does not answer goes from the list at once. If it was only stuck, it puts itself back. */
  async drop(id: string): Promise<void> {
    await this.db.delete(servers).where(eq(servers.id, id));
  }

  async addressOf(id: string): Promise<string | undefined> {
    const [row] = await this.db
      .select({ address: servers.address })
      .from(servers)
      .where(and(eq(servers.id, id), isHeard));
    return row?.address;
  }
}
