import type { GuildBoardId } from '@fishly/content';
import {
  type BoardRow,
  type BoardsMessage,
  type BoardsRequest,
  calendarDay,
  type FishVariant,
  monthOf,
  ROOM,
  readBoardsRequest,
  readPrivacy,
} from '@fishly/shared';
import {
  FARTHEST,
  type PlayerBoard,
  readFirst,
  readNear,
  type Standing,
  tagsOf,
} from '../db/boards.ts';
import { blockedEitherWay } from '../db/friends.ts';
import { boardRows, lastWinners, resultsOf } from '../db/guildMonth.ts';
import type { PlayerStore } from '../db/PlayerStore.ts';
import { fishOfDay } from '../db/seaGoals.ts';
import { Often } from '../social/Often.ts';
import type { Around } from './around.ts';
import type { Guilds } from './Guilds.ts';
import type { Seat } from './IslandRoom.ts';

/** How long the first fifty of a board are kept, for all rooms of this server together. */
const FRESH_MS = 60_000;
/** What stands on a board in place of a name that is not to be shown. */
const QUIET = 'A quiet angler';

const asked = new Often(1, 1000);

interface First {
  at: number;
  rows: Promise<{
    standings: Standing[];
    tags: ReadonlyMap<string, string>;
    /** On the day's board: what each of them landed. */
    fish: ReadonlyMap<string, string>;
  }>;
}
/** By the database they are of, so that two of them in one process, as in tests, do not mix. */
const kept = new WeakMap<object, Map<string, First>>();

const keyOf = (board: PlayerBoard): string => {
  if (board === 'books') return board;
  // Yesterday's board is never read again, so all days share one place.
  return 'day' in board ? 'day' : `fish ${board.fishId}`;
};

/** What the players on the day's board landed. On the others it is known, or there is none. */
const fishOn = async (
  store: PlayerStore,
  board: PlayerBoard,
  who: readonly { playerId: string }[],
): Promise<ReadonlyMap<string, string>> =>
  board !== 'books' && 'day' in board
    ? fishOfDay(
        store.db,
        board.day,
        who.map(({ playerId }) => playerId),
      )
    : new Map();

function firstOf(store: PlayerStore, board: PlayerBoard): First['rows'] {
  const boards = kept.get(store.db) ?? new Map<string, First>();
  kept.set(store.db, boards);
  const key = keyOf(board);
  const known = boards.get(key);
  if (known && Date.now() - known.at < FRESH_MS) return known.rows;
  const rows = (async () => {
    const standings = await readFirst(store.db, board);
    const fish = await fishOn(store, board, standings);
    return { standings, tags: await tagsOf(store.db, standings), fish };
  })();
  boards.set(key, { at: Date.now(), rows });
  // One that failed is not kept.
  rows.catch(() => boards.delete(key));
  return rows;
}

/** Has the boards of a database read afresh, after the owner put somebody off them or back on. */
export function forgetBoards(db: object): void {
  kept.delete(db);
}

/** The boards: a player asks for one, and is sent it with nobody's id in it. */
export class Boards {
  private readonly room: Around;
  private readonly guilds: Guilds;

  constructor(room: Around, guilds: Guilds) {
    this.room = room;
    this.guilds = guilds;
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readBoardsRequest(raw);
    const { store } = this.room;
    const { playerId } = seat;
    if (!request) return;
    if (!store || !playerId) {
      this.refuse(seat, 'unknown');
      return;
    }
    if (!asked.did(playerId)) {
      this.refuse(seat, 'wait');
      return;
    }
    this.room.run('reading a board', async () => {
      const message = await this.read(seat, playerId, store, request);
      if (message) this.room.send(seat, ROOM.boards, message);
      else this.refuse(seat, 'unknown');
    });
  }

  private refuse(seat: Seat, problem: 'unknown' | 'wait'): void {
    const message: BoardsMessage = { type: 'refused', problem };
    this.room.send(seat, ROOM.boards, message);
  }

  private read(
    seat: Seat,
    me: string,
    store: PlayerStore,
    request: BoardsRequest,
  ): Promise<BoardsMessage | undefined> {
    if (request.type === 'guilds') return this.ofGuilds(seat, store, request);
    if (request.type === 'books') return this.ofPlayers(seat, me, store, request, 'books');
    if (request.type === 'day') {
      return this.ofPlayers(seat, me, store, request, { day: calendarDay(Date.now()) });
    }
    // The board of a fish still dark in the book would give its name away.
    if ((seat.book.get(request.fishId)?.catches ?? 0) === 0) return Promise.resolve(undefined);
    return this.ofPlayers(seat, me, store, request, { fishId: request.fishId });
  }

  private async ofPlayers(
    seat: Seat,
    me: string,
    store: PlayerStore,
    request: BoardsRequest,
    board: PlayerBoard,
  ): Promise<BoardsMessage> {
    const { standings, tags, fish } = await firstOf(store, board);
    // Somebody the owner put off the boards was told so: they have no place to be shown.
    const near = this.room.isOffBoards(seat) ? undefined : await readNear(store.db, board, me);
    const apart = await blockedEitherWay(store.db, me);
    const row = (
      { playerId, name, privacy, a, b }: Standing,
      place: number,
      known: ReadonlyMap<string, string>,
      landed: ReadonlyMap<string, string>,
    ): BoardRow => {
      const fishId = landed.get(playerId);
      // A fish still dark in the reader's book is not named to them.
      const met = fishId !== undefined && (seat.book.get(fishId)?.catches ?? 0) > 0;
      const mine = playerId === me;
      const shows = mine || (readPrivacy(privacy).boards && !apart.has(playerId));
      const tag = shows ? known.get(playerId) : undefined;
      return {
        place,
        name: shows ? (name ?? QUIET) : QUIET,
        value: a,
        ...(tag && { tag }),
        ...(board === 'books' && { tiers: b }),
        ...(met && { fish: { fishId } }),
        ...(mine && { mine: true }),
      };
    };
    const rows = standings.map((one, index) => row(one, index + 1, tags, fish));
    const beyond = near !== undefined && near.above >= FARTHEST;
    if (near && !beyond && !rows.some(({ mine }) => mine)) {
      const own = near.above + 1;
      const { before, after } = near;
      const about = await tagsOf(store.db, [...before, ...after, { playerId: me }]);
      const caught = await fishOn(store, board, [...before, ...after, { playerId: me }]);
      const mine = { playerId: me, name: this.nameOf(me), privacy: null, ...near.mine };
      const around = [
        ...before.map((one, index) => row(one, own - before.length + index, about, caught)),
        row(mine, own, about, caught),
        ...after.map((one, index) => row(one, own + 1 + index, about, caught)),
      ];
      // Those already among the first fifty are not said twice.
      rows.push(...around.filter(({ place }) => place > standings.length));
    }
    return { type: 'board', asked: request, rows, beyond, checking: false };
  }

  private nameOf(playerId: string): string | null {
    const seat = [...this.room.seats()].find((one) => one.playerId === playerId);
    return (seat && this.room.player(seat.id)?.name) ?? null;
  }

  private async ofGuilds(
    seat: Seat,
    store: PlayerStore,
    request: Extract<BoardsRequest, { type: 'guilds' }>,
  ): Promise<BoardsMessage | undefined> {
    const { board, month } = request;
    const last = await lastWinners(store.db);
    const now = Date.now();
    const own = this.guilds.guildOf(seat);
    const rules = this.room.content.guilds;
    const found =
      month === undefined
        ? await boardRows(store.db, monthOf(now), board, rules.counted)
        : await resultsOf(store.db, month, board);
    if (month !== undefined && found.length === 0) return undefined;
    // On the 1st the month before is over and not closed yet.
    const checking = monthOf(now - 24 * 60 * 60_000) !== monthOf(now);
    return {
      type: 'board',
      asked: request,
      rows: found.map(({ guildId, name, tag, crest, value, fish }, index) => ({
        place: index + 1,
        name,
        tag,
        crest,
        ...worthOf(board, value, fish),
        ...(guildId !== null && guildId === own && { mine: true as const }),
      })),
      beyond: false,
      checking,
      ...(last && { closed: last.month }),
    };
  }
}

/** What a row of a guild board says besides the guild. The rarest catch is shown as the fish, and never as a number. */
function worthOf(
  board: GuildBoardId,
  value: number,
  fish: unknown,
): Pick<BoardRow, 'value' | 'fish'> {
  // Whose it was is kept with it by an id, which stays here.
  const { by: _by, grams: _grams, ...told } = (fish ?? {}) as Record<string, unknown>;
  return {
    ...(board !== 'rarest' && { value: Number(value) }),
    ...(typeof told.fishId === 'string' && {
      fish: told as unknown as { fishId: string } & FishVariant,
    }),
  };
}
