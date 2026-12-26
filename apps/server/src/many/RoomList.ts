import type { IRoomCache, MatchMakerDriver, SortOptions } from '@colyseus/core';
import { and, asc, eq, inArray, type SQL, sql } from 'drizzle-orm';
import type { Database } from '../db/database.ts';
import { serverRooms } from '../db/schema.ts';
import { sayFault } from '../edge/faults.ts';
import type { Roster } from './Roster.ts';

/** What rooms are looked for by. Anything else would be a filter nobody has written. */
const ASKED = {
  roomId: serverRooms.roomId,
  processId: serverRooms.processId,
  name: serverRooms.name,
  locked: serverRooms.locked,
  private: serverRooms.private,
} as const;

/**
 * Colyseus's list of rooms, in the game's own database, so that matchmaking on
 * any server sees the rooms of all. A room is found only while its server can
 * be heard. A search that names no room is for a place for somebody: it leaves
 * out servers that are stopping, and gives the oldest room first, so that
 * rooms fill before another opens.
 */
export class RoomList implements MatchMakerDriver {
  private readonly db: Database;
  private readonly roster: Roster;
  /** The rooms of this server, as it holds them: the truth that the rows are written from. */
  private readonly mine = new Map<string, IRoomCache>();
  private readonly dirty = new Set<string>();
  private writing: Promise<void> | undefined;

  constructor(db: Database, roster: Roster) {
    this.db = db;
    this.roster = roster;
  }

  async has(roomId: string): Promise<boolean> {
    return (await this.query({ roomId })).length > 0;
  }

  // Colyseus's types carry each kind of room's own metadata; ours has none.
  // biome-ignore lint/suspicious/noExplicitAny: the interface is written with it
  async query(asked: Partial<IRoomCache> = {}, sort?: SortOptions): Promise<IRoomCache<any>[]> {
    const wheres: SQL[] = [];
    for (const [name, value] of Object.entries(asked)) {
      const column = ASKED[name as keyof typeof ASKED];
      if (!column) throw new Error(`Rooms are not looked for by ${name}`);
      wheres.push(eq(column, value as string));
    }
    if (sort && Object.keys(sort).length > 0) throw new Error('Rooms have one order only');
    const isNamed = asked.roomId !== undefined || asked.processId !== undefined;
    const from = isNamed ? await this.roster.all() : await this.roster.open();
    if (from.length === 0) return [];
    const ids = from.map(({ id }) => id);
    const rows = await this.db
      .select()
      .from(serverRooms)
      .where(and(...wheres, inArray(serverRooms.processId, ids)))
      .orderBy(asc(serverRooms.createdAt), asc(serverRooms.roomId));
    return rows.map(asListed);
  }

  // biome-ignore lint/suspicious/noExplicitAny: as above
  async findOne(asked: Partial<IRoomCache>, sort?: SortOptions): Promise<IRoomCache<any>> {
    // Colyseus takes nothing for "no such room", though its type does not say so.
    return (await this.query(asked, sort))[0] as IRoomCache;
  }

  async findByIds(roomIds: string[]): Promise<Map<string, IRoomCache>> {
    if (roomIds.length === 0) return new Map();
    const rows = await this.db
      .select()
      .from(serverRooms)
      .where(inArray(serverRooms.roomId, roomIds));
    return new Map(rows.map((row) => [row.roomId, asListed(row)]));
  }

  /** Says whether the room is this server's: another may have made it under the same id. */
  async insert(room: IRoomCache): Promise<boolean> {
    const made = await this.db
      .insert(serverRooms)
      .values(asRow(room))
      .onConflictDoNothing()
      .returning({ roomId: serverRooms.roomId });
    if (made.length === 0) return false;
    this.mine.set(room.roomId, room);
    return true;
  }

  async persist(room: IRoomCache, create = false): Promise<boolean> {
    if (create) this.mine.set(room.roomId, room);
    await this.keep(room);
    return true;
  }

  async update(
    room: IRoomCache,
    { $set, $inc }: Partial<{ $set: Partial<IRoomCache>; $inc: Partial<IRoomCache> }>,
  ): Promise<boolean> {
    Object.assign(room, $set);
    const counts = room as unknown as Record<string, number>;
    for (const [name, by] of Object.entries($inc ?? {})) {
      counts[name] = (counts[name] ?? 0) + (by as number);
    }
    await this.keep(room);
    return true;
  }

  async remove(roomId: string): Promise<boolean> {
    if (!roomId) return false;
    this.mine.delete(roomId);
    this.dirty.delete(roomId);
    // After a write under way, which would otherwise bring it back.
    await this.writing;
    try {
      await this.db.delete(serverRooms).where(eq(serverRooms.roomId, roomId));
    } catch (error) {
      // Forgotten with its server at the latest; until then nobody gets a seat in it.
      sayFault('Taking a room off the list failed:', error);
    }
    return true;
  }

  /** Forgets the rooms of a server that does not answer. */
  async cleanup(processId: string): Promise<void> {
    if (processId !== this.roster.id) await this.roster.drop(processId);
    await this.db.delete(serverRooms).where(eq(serverRooms.processId, processId));
  }

  /** Writes all rooms of this server again, after the others had forgotten them. */
  async renew(): Promise<void> {
    for (const roomId of this.mine.keys()) this.dirty.add(roomId);
    await this.retry();
  }

  /** Writes what is still to be written. */
  async retry(): Promise<void> {
    if (this.dirty.size > 0) this.writing ??= this.write();
    await this.writing;
  }

  clear(): void {
    this.mine.clear();
    this.dirty.clear();
  }

  shutdown(): void {}

  /** Writes a room as it is now. What fails is tried again with the next beat, and never stops a player. */
  private async keep({ roomId }: IRoomCache): Promise<void> {
    if (!this.mine.has(roomId)) return;
    this.dirty.add(roomId);
    await this.retry();
  }

  private async write(): Promise<void> {
    // What changes in the same breath goes together.
    await Promise.resolve();
    while (this.dirty.size > 0) {
      const rooms = [...this.dirty].sort().flatMap((id) => this.mine.get(id) ?? []);
      this.dirty.clear();
      try {
        if (rooms.length > 0) await this.put(rooms);
      } catch (error) {
        for (const { roomId } of rooms) if (this.mine.has(roomId)) this.dirty.add(roomId);
        sayFault('Writing the list of rooms failed:', error);
        break;
      }
    }
    this.writing = undefined;
  }

  private async put(rooms: readonly IRoomCache[]): Promise<void> {
    await this.db
      .insert(serverRooms)
      .values(rooms.map(asRow))
      .onConflictDoUpdate({
        target: serverRooms.roomId,
        set: {
          clients: sql`excluded.clients`,
          maxClients: sql`excluded.max_clients`,
          locked: sql`excluded.locked`,
          private: sql`excluded.private`,
          unlisted: sql`excluded.unlisted`,
          metadata: sql`excluded.metadata`,
        },
      });
  }
}

/** For a room without a limit: the most the column holds. */
const NO_LIMIT = 2 ** 31 - 1;

function asRow(room: IRoomCache): typeof serverRooms.$inferInsert {
  const { roomId, processId, name, clients, maxClients, publicAddress, metadata } = room;
  return {
    ...{ roomId, processId, name, clients },
    maxClients: Number.isFinite(maxClients) ? maxClients : NO_LIMIT,
    locked: room.locked === true,
    private: room.private === true,
    unlisted: room.unlisted === true,
    publicAddress: publicAddress ?? null,
    metadata: metadata ?? null,
    createdAt: room.createdAt ?? new Date(),
  };
}

function asListed({
  publicAddress,
  metadata,
  ...rest
}: typeof serverRooms.$inferSelect): IRoomCache {
  return {
    ...rest,
    ...(publicAddress !== null && { publicAddress }),
    ...(metadata !== null && { metadata }),
  };
}
