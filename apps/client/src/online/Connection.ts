import { Callbacks, Client, type Room } from '@colyseus/sdk';
import {
  type CharacterLook,
  type ClientMessage,
  type ClockChange,
  type LineSight,
  type Move,
  ROOM,
  ROOM_NAME,
  type ServerMessage,
  type Shown,
} from '@fishly/shared';
import type { FishingLink } from '../fishing/FishingLink';

/** Where the page finds the game server: on its own address, passed on by the dev server. */
export const GAME_PATH = '/game';
/** How long to wait before trying again after the game server could not be reached. */
const RETRY_SECONDS = [1, 2, 4, 8, 15] as const;

/** One player, as the room's shared state gives it. */
export interface PlayerView {
  name: string;
  /** JSON of a CharacterLook. */
  look: string;
  x: number;
  z: number;
  facing: number;
  line: LineSight;
  casts: number;
  bobberX: number;
  bobberZ: number;
  splash: number;
  motion: string;
}

/** The room's shared state. */
export interface IslandView {
  players: Map<string, PlayerView> & {
    forEach(callback: (player: PlayerView, id: string) => void): void;
  };
  hour: number;
  paused: boolean;
  speed: number;
}

/** What the game hears from the room, besides fishing. */
export interface RoomEvents {
  /** Joined, with the player's own id and name. Called again after each rejoin. */
  joined(id: string, name: string, state: IslandView): void;
  /** The connection is gone. The game will try to join again by itself. */
  left(): void;
  arrived(id: string, player: PlayerView): void;
  /** Called with the changed player, for any change to where they are or what they do. */
  changed(id: string, player: PlayerView): void;
  departed(id: string): void;
  /** The room put this player somewhere other than where they walked. */
  corrected(move: Move): void;
  shown(shown: Shown): void;
}

/**
 * The page's link to the game room. It joins as soon as it is made and joins
 * again whenever the connection drops, so the game can start before the room
 * answers and carry on through a restarted server.
 *
 * Fishing travels through it unchanged: it is the FishingLink the fishing
 * loop talks to.
 */
export class Connection implements FishingLink {
  onMessage: ((message: ServerMessage) => void) | undefined;
  private room: Room | undefined;
  private closed = false;
  private attempts = 0;
  private look: CharacterLook;
  private readonly events: RoomEvents;
  private readonly client: Client;

  constructor(look: CharacterLook, events: RoomEvents) {
    this.look = look;
    this.events = events;
    this.client = new Client(`${window.location.origin}${GAME_PATH}`);
    void this.join();
  }

  get available(): boolean {
    return this.room !== undefined;
  }

  /** The player's own id in the room, once joined. */
  get id(): string | undefined {
    return this.room?.sessionId;
  }

  send(message: ClientMessage): void {
    this.room?.send(ROOM.fishing, message);
  }

  move(move: Move): void {
    this.room?.send(ROOM.move, move);
  }

  setLook(look: CharacterLook): void {
    this.look = look;
    this.room?.send(ROOM.look, look);
  }

  /** Development only: the room refuses this on a public server. */
  changeClock(change: ClockChange): void {
    this.room?.send(ROOM.clock, change);
  }

  close(): void {
    this.closed = true;
    void this.room?.leave();
  }

  private async join(): Promise<void> {
    if (this.closed) return;
    let room: Room;
    try {
      room = await this.client.joinOrCreate(ROOM_NAME, { look: this.look });
    } catch {
      this.retry();
      return;
    }
    this.attempts = 0;
    this.room = room;
    const state = room.state as unknown as IslandView;
    const $ = Callbacks.get(room) as unknown as RoomCallbacks;

    room.onMessage(ROOM.fishing, (message: ServerMessage) => this.onMessage?.(message));
    room.onMessage(ROOM.move, (move: Move) => this.events.corrected(move));
    room.onMessage(ROOM.shown, (shown: Shown) => this.events.shown(shown));
    $.onAdd('players', (player, id) => {
      if (id === room.sessionId) {
        this.events.joined(id, player.name, state);
        return;
      }
      this.events.arrived(id, player);
      $.onChange(player, () => this.events.changed(id, player));
    });
    $.onRemove('players', (_player, id) => {
      if (id !== room.sessionId) this.events.departed(id);
    });
    room.onLeave(() => {
      if (this.room !== room) return;
      this.room = undefined;
      this.events.left();
      this.retry();
    });
  }

  private retry(): void {
    if (this.closed) return;
    const wait = RETRY_SECONDS[Math.min(this.attempts, RETRY_SECONDS.length - 1)] ?? 15;
    this.attempts++;
    setTimeout(() => void this.join(), wait * 1000);
  }
}

/** The parts of Colyseus's state callbacks used here. */
interface RoomCallbacks {
  onAdd(
    property: 'players',
    handler: (player: PlayerView, id: string) => void,
    immediate?: boolean,
  ): () => void;
  onRemove(property: 'players', handler: (player: PlayerView, id: string) => void): () => void;
  onChange(instance: PlayerView, handler: () => void): () => void;
}
