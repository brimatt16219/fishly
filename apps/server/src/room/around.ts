import type { GuildGear } from '@fishly/content';
import type { Content } from '@fishly/content/secret';
import type {
  CaughtFish,
  ChatProblem,
  HallProblem,
  Privacy,
  WalkMap,
  WordMessage,
} from '@fishly/shared';
import type { SeatKey } from '../db/moving.ts';
import type { PlayerStore } from '../db/PlayerStore.ts';
import type { SwitchName } from '../db/switches.ts';
import type { Social } from '../social/Social.ts';
import type { Fleet } from './Fleet.ts';
import type { Inside } from './Halls.ts';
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
  /** Where players write if they think the owner was wrong, once that is set. */
  readonly appeals: string | undefined;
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
  /** Whether the owner has put them off the boards, of which they were told. */
  isOffBoards(seat: Seat): boolean;
  isAtHelm(seat: Seat): boolean;
  /** Whether a boss has knocked them down, so that they lie where they fell. */
  isHeld(seat: Seat): boolean;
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
  /** Tells a suspended or banned player why, and closes their page for good. */
  hold(seat: Seat, message: Extract<WordMessage, { type: 'held' }>): void;
  /**
   * Queues a write and gives what came of it. An error that `mild` knows is a
   * rule standing against it: nothing was changed, and the page plays on.
   */
  writing<T>(
    seat: Seat,
    run: (store: PlayerStore, who: SeatKey) => Promise<T>,
    mild: (error: unknown) => boolean,
  ): Promise<T>;
  /** Shows a player what they carry, after it changed. */
  bagChanged(seat: Seat): void;
  /** Whether a player is on their feet within reach of a spot, out of doors. */
  stands(seat: Seat, spot: { x: number; z: number }, reach: number): boolean;
  /** Whether a player stands by one of the townsfolk. */
  standsBy(seat: Seat, person: string): boolean;
  isFriend(seat: Seat, playerId: string): boolean;
  /** Whether a player has blocked somebody, who may be anywhere. */
  hasBlocked(seat: Seat, playerId: string): boolean;
  /** What is shown of a message, or why it is not said, counted with what they say to the sea. */
  screen(seat: Seat, text: string): { text: string } | { problem: ChatProblem };
  /** How rare a landed fish is, for the guilds' board. Never sent. */
  rarenessOf(fish: CaughtFish): number;
  /** A player's guild, or what they have from one, changed: their boat's flag with it. */
  showFlag(seat: Seat): void;
  /** Something of a guild's is a player's now, and saved. */
  gotGuildThing(seat: Seat, thing: { id: string; kind: GuildGear['kind'] }): void;
  /** Why a player cannot go in by the aquarium's doors now, if they cannot. */
  atDoors(seat: Seat): HallProblem | undefined;
  /** Puts a player down in a hall, or with none back outside, as it was shut to them. */
  enterHall(seat: Seat, inside: Inside | undefined): void;
  /** Shows a player the hall they are in, as it is now. */
  showHallTo(seat: Seat): void;
  report(error: unknown, what: string): void;
  /** Counts a report by a player, with those of chat. Says whether they may make one more. */
  mayReport(seat: Seat): boolean;
  /** Does something that takes a while, whose failure is only noted. */
  run(what: string, task: () => Promise<void>): void;
}
