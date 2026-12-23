import type { Content } from '@fishly/content/secret';
import type { WalkMap } from '@fishly/shared';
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
  /** Counts a report by a player, with those of chat. Says whether they may make one more. */
  mayReport(seat: Seat): boolean;
  /** Does something that takes a while, whose failure is only noted. */
  run(what: string, task: () => Promise<void>): void;
}
