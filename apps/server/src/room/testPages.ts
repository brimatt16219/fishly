import { matchMaker } from '@colyseus/core';
import { Client, type Room } from '@colyseus/sdk';
import { LOOKS } from '@fishly/content';
import { type CaughtFish, ROOM, ROOM_NAME } from '@fishly/shared';
import { eq } from 'drizzle-orm';
import { type Database, type OpenDatabase, openDatabase } from '../db/database.ts';
import { PlayerStore } from '../db/PlayerStore.ts';
import { players } from '../db/schema.ts';
import { type GameServer, startGameServer } from '../gameServer.ts';
import type { IslandRoom, Seat } from './IslandRoom.ts';

/** For tests: a landed fish that nothing is special about. */
export const SPRAT: CaughtFish = {
  fishId: 'dock-sprat',
  grams: 55,
  size: 'normal',
  value: 2,
  xp: 5,
  clean: true,
  isNew: true,
};

export async function until(
  test: () => boolean | Promise<boolean>,
  what = 'it',
  ms = 5000,
): Promise<void> {
  const end = Date.now() + ms;
  while (!(await test())) {
    if (Date.now() > end) throw new Error(`Timed out waiting for ${what}`);
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
}

/** A page of a saved stand-in, with everything the room has told it, by channel. */
export class Page {
  readonly heard: Record<string, { type?: string; [key: string]: unknown }[]> = {};
  closed: number | undefined;
  readonly key: string;
  room: Room;

  constructor(key: string, room: Room) {
    this.key = key;
    this.room = room;
    this.listen(room);
  }

  /** Takes a new room's place, as the page does when it moves. */
  listen(room: Room): void {
    this.room = room;
    this.closed = undefined;
    room.reconnection.enabled = false;
    room.onLeave((code) => {
      if (this.room === room) this.closed = code;
    });
    for (const channel of Object.values(ROOM)) {
      room.onMessage(channel, (message: { type?: string }) => {
        this.heard[channel] ??= [];
        this.heard[channel].push(message);
      });
    }
  }

  get id(): string {
    return this.room.sessionId;
  }

  /** The room this page is in, on the server's side. */
  get server(): IslandRoom {
    return matchMaker.getLocalRoomById(this.room.roomId) as IslandRoom;
  }

  get seat(): Seat {
    const { seats } = this.server as unknown as { seats: Map<string, Seat> };
    const seat = seats.get(this.id);
    if (!seat) throw new Error(`${this.key} has no seat`);
    return seat;
  }

  get playerId(): string {
    return this.seat.playerId ?? '';
  }

  /** The last thing of a type heard on a channel. */
  last<T>(channel: string, type: string): T | undefined {
    const heard = (this.heard[channel] ?? []).filter((message) => message.type === type);
    return heard.at(-1) as T | undefined;
  }

  count(channel: string, type: string): number {
    return (this.heard[channel] ?? []).filter((message) => message.type === type).length;
  }

  /** Sends, and waits for a message of one of these types that was not there before. */
  async ask<T extends object = { type: string }>(
    channel: string,
    request: object,
    ...types: string[]
  ): Promise<T> {
    const before = this.heard[channel]?.length ?? 0;
    this.room.send(channel, request);
    let answer: { type?: string } | undefined;
    await until(
      () => {
        answer = this.heard[channel]
          ?.slice(before)
          .find((message) => types.includes(message.type ?? ''));
        return answer !== undefined;
      },
      `${this.key} to hear ${types.join(' or ')}`,
    );
    return answer as T;
  }

  /** Puts a player somewhere, as walking there would. */
  stand(x: number, z: number): void {
    this.seat.placed = { ...this.seat.placed, x, z };
  }

  /** Hands the room a landed fish, as the player's FishingHost gives one. */
  land(fish: Partial<CaughtFish> = {}): string {
    const before = new Set(this.seat.bag.view().fish.map(({ id }) => id));
    const { save } = this.server as unknown as { save: (id: string, change: object) => void };
    save.call(this.server, this.id, { type: 'catch', fish: { ...SPRAT, ...fish } });
    const added = this.seat.bag.view().fish.find(({ id }) => !before.has(id));
    if (!added) throw new Error('The fish did not reach the bag');
    return added.id;
  }

  async leave(): Promise<void> {
    if (this.room.connection.isOpen) await this.room.leave();
  }
}

/** For tests: a game server with players saved in memory, and pages that join it. */
export class TestPages {
  database!: OpenDatabase;
  store!: PlayerStore;
  endpoint = '';
  private server: GameServer | undefined;
  private readonly pages: Page[] = [];
  private more: (db: Database) => Partial<Parameters<typeof startGameServer>[0]> = () => ({});

  /** `more` gives further settings of the server, once there is a database for them. */
  async open(
    more: (db: Database) => Partial<Parameters<typeof startGameServer>[0]> = () => ({}),
  ): Promise<void> {
    this.database = await openDatabase();
    this.store = new PlayerStore(this.database.db);
    this.more = more;
    await this.start();
  }

  private async start(): Promise<void> {
    this.server = await startGameServer({
      port: 0,
      devTools: true,
      store: this.store,
      ...this.more(this.database.db),
    });
    this.endpoint = `http://127.0.0.1:${this.server.port}`;
  }

  /** Stops the server with everybody on it, and starts another on the same database, as a new version does. */
  async restart(): Promise<void> {
    await this.server?.close();
    await this.start();
  }

  async close(): Promise<void> {
    for (const page of this.pages) await page.leave();
    await this.server?.close();
    await this.database.close();
  }

  /** The saved id of a stand-in, made if there is none, under a name if one is given. */
  async player(
    key: string,
    name?: string,
    set: Partial<typeof players.$inferInsert> = {},
  ): Promise<string> {
    const { id } = await this.store.devPlayer(key, 'driftwood-rod');
    await this.database.db
      .update(players)
      .set({ ...(name && { name }), ...set, lastSeenAt: new Date() })
      .where(eq(players.id, id));
    return id;
  }

  async join(key: string): Promise<Page> {
    const room = await new Client(this.endpoint).joinOrCreate(ROOM_NAME, {
      look: LOOKS.starting,
      devKey: key,
    });
    const page = new Page(key, room);
    this.pages.push(page);
    await until(() => (page.heard[ROOM.people]?.length ?? 0) > 0, `${key} to sit down`);
    return page;
  }
}
