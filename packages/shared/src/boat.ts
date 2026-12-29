/**
 * What the browser and the room say about boats. Where each boat is, and who
 * is aboard which, is in the room's shared state; walking about on a deck is
 * a `Move` that names the boat.
 */

/** From the browser. */
export type BoatRequest =
  /** Bring one of the player's boats round to the dock they stand at. */
  | { type: 'call'; boatId: string }
  /** Step onto a boat, named by its owner's id in the room. */
  | { type: 'board'; ownerId: string }
  | { type: 'ashore' }
  /** From a landing out at sea, for a player who owns no boat: be taken back to the boatyard. */
  | { type: 'home' }
  /** Take the helm of the player's own boat, standing near it. Boarding their own puts them there too. */
  | { type: 'helm' }
  /** Where the player's own boat has sailed to, with them aboard. */
  | { type: 'sail'; x: number; z: number; facing: number };

/**
 * Why a request was turned down. `away`: not at a dock, or too far from the
 * boat or the shore. `full`: no place left aboard. `aboard`: step ashore
 * first. `fishing`: someone aboard has a fish on. `apart`: one of the two has
 * blocked the other. `friends`, `alone`: the owner takes only friends aboard,
 * or nobody. `gone`: no such boat out. `unknown`: not the player's.
 */
export type BoatProblem =
  | 'away'
  | 'full'
  | 'aboard'
  | 'fishing'
  | 'apart'
  | 'friends'
  | 'alone'
  | 'gone'
  | 'unknown'
  /** It would not go through the slit of Candlemouth, where the dock is. */
  | 'large';

/** From the room. Boarding and stepping ashore are answered with a `Move`. */
export type BoatMessage =
  /** The boat asked for lies here now. */
  | { type: 'called'; boatId: string; x: number; z: number }
  /** The room has the player's boat somewhere else than it was told. */
  | { type: 'sail'; x: number; z: number; facing: number }
  /** The player's boat lay empty at a busy dock and was put away. It can be called again. */
  | { type: 'cleared' }
  | { type: 'refused'; problem: BoatProblem };

const CONTENT_ID = /^[a-z0-9-]{1,40}$/;
const ROOM_ID = /^[A-Za-z0-9_-]{1,40}$/;

/** A request from a browser, or nothing if it is not one. */
export function readBoatRequest(value: unknown): BoatRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const message = value as Record<string, unknown>;
  switch (message.type) {
    case 'call':
      return typeof message.boatId === 'string' && CONTENT_ID.test(message.boatId)
        ? { type: 'call', boatId: message.boatId }
        : undefined;
    case 'board':
      return typeof message.ownerId === 'string' && ROOM_ID.test(message.ownerId)
        ? { type: 'board', ownerId: message.ownerId }
        : undefined;
    case 'ashore':
    case 'home':
    case 'helm':
      return { type: message.type };
    case 'sail': {
      const { x, z, facing } = message;
      const fine = [x, z, facing].every((n) => typeof n === 'number' && Number.isFinite(n));
      return fine
        ? { type: 'sail', x: x as number, z: z as number, facing: facing as number }
        : undefined;
    }
    default:
      return undefined;
  }
}
