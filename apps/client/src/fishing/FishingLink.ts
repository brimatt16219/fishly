import type { ClientMessage, ServerMessage } from '@fishly/shared';

/**
 * The line to whatever decides the fishing: the game room. The game never
 * decides a catch itself: it sends what the player did and draws what comes
 * back. `Connection` in src/online is the one the game uses; tests use their own.
 */
export interface FishingLink {
  /** False when nothing is there to answer. */
  readonly available: boolean;
  send(message: ClientMessage): void;
  /** Called with everything the server says. */
  onMessage: ((message: ServerMessage) => void) | undefined;
}
