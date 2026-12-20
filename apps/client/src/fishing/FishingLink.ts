import type { ClientMessage, ServerMessage } from '@fishly/shared';

/** Told to the stand-in server only: the demo's clock, which the game room will keep itself. */
export interface WorldNote {
  type: 'world';
  hour: number;
}

/**
 * The line to whatever decides the fishing. The game never decides a catch
 * itself: it sends what the player did and draws what comes back.
 */
export interface FishingLink {
  /** False when nothing is there to answer. */
  readonly available: boolean;
  send(message: ClientMessage | WorldNote): void;
  /** Called with everything the server says. */
  onMessage: ((message: ServerMessage) => void) | undefined;
}

/**
 * The link to the stand-in server that runs inside the development server.
 * It rides on the channel the development server already keeps open to the
 * page. A built copy of the game has no such server, so there the link is
 * not available; the game room replaces this in task 1.6.
 */
export function connectStandIn(): FishingLink {
  const hot = import.meta.hot;
  const link: FishingLink = {
    available: hot !== undefined,
    send: (message) => hot?.send('fishly:client', message),
    onMessage: undefined,
  };
  if (hot) {
    hot.on('fishly:server', (message: ServerMessage) => link.onMessage?.(message));
    hot.send('fishly:hello', {});
  }
  return link;
}
