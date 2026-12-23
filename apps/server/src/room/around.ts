import type { Content } from '@fishly/content/secret';
import type { Privacy, WalkMap } from '@fishly/shared';
import type { SeatKey } from '../db/moving.ts';
import type { PlayerStore } from '../db/PlayerStore.ts';
import type { SwitchName } from '../db/switches.ts';
import type { Social } from '../social/Social.ts';
import type { Fleet } from './Fleet.ts';
import type { Seat } from './IslandRoom.ts';
import type { PlayerState } from './IslandState.ts';

/**
 * The room, as the parts of it that deal with several players at once see it:
 * people, emotes and trades. Each is a module of its own beside the room,
 * and changes players' things only through `write`.
 */
export interface Around {
  readonly roomId: string;
  readonly content: Content;
  /** Nothing where nothing is saved, as in some tests. */
  readonly store: PlayerStore | undefined;
  readonly social: Social;
  /** Development tools are on: stand-ins need not be three days old. */
  readonly devTools: boolean;
  readonly fleet: Fleet;
  readonly walk: WalkMap;
  /** Whether the owner has turned something off. */
  isOff(name: SwitchName): boolean;
  seats(): Iterable<Seat>;
  seat(id: string): Seat | undefined;
  player(id: string): PlayerState | undefined;
  /** Sends to a player's page, whichever connection it has now. */
  send(seat: Seat, channel: string, message: object): void;
  /** Queues a write for a player, after the ones before it. */
  write(seat: Seat, run: (store: PlayerStore, who: SeatKey) => Promise<void>): void;
  /** Whether one of two has blocked the other. */
  apart(a: Seat, b: Seat): boolean;
  /** Whether they are in the middle of a trade. */
  isTrading(seat: Seat): boolean;
  /** Whether the watch has paused trading and the boards for them, and that counts. */
  isLimited(seat: Seat): boolean;
  isAtHelm(seat: Seat): boolean;
  /** Whether they stand where the great boss fights now. */
  inFight(seat: Seat): boolean;
  privacyOf(seat: Seat): Privacy;
  areFriends(seat: Seat, other: Seat): boolean;
  /**
   * Queues one write for two players, after those of both. Says whether it was
   * run: not if either had not finished saving in `most` milliseconds, or has left.
   */
  writeBoth(
    seats: readonly [Seat, Seat],
    run: (store: PlayerStore, keys: readonly [SeatKey, SeatKey]) => Promise<void>,
    most: number,
  ): Promise<boolean>;
  /** What a player carries changed by a trade: saves the gear if a bait in use is gone, and shows it. */
  traded(seat: Seat, bare: boolean): void;
  /** Closes a page to start again from the save, or because another server has its player. */
  reload(seat: Seat): void;
  lost(seat: Seat): void;
  report(error: unknown, what: string): void;
  /** Counts a report by a player, with those of chat. Says whether they may make one more. */
  mayReport(seat: Seat): boolean;
  /** Does something that takes a while, whose failure is only noted. */
  run(what: string, task: () => Promise<void>): void;
}
