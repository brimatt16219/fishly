import { randomInt } from 'node:crypto';
import { type Client, Room } from '@colyseus/core';
import { CONTENT, type Content } from '@fishly/content/secret';
import {
  type CharacterLook,
  DEFAULT_LOOK,
  ROOM,
  readLook,
  type ServerMessage,
  type Shown,
  timeOfDay,
} from '@fishly/shared';
import { FishingHost, type Sight } from '../fishing/FishingHost.ts';
import { demoHabitat } from './demoWater.ts';
import { IslandState, PlayerState } from './IslandState.ts';
import { acceptMove, type Placed, readMove, SPAWN } from './movement.ts';
import { pickName } from './names.ts';

/** One room is one game server, as the design bible sets it. */
export const MAX_PLAYERS = 20;
/**
 * A browser that sends more than this in a second is cut off. Walking sends
 * about ten a second and a fight about as many again; this leaves room.
 */
export const MOST_MESSAGES_PER_SECOND = 60;
/** How often the room writes the hour into the shared state. */
const CLOCK_WRITE_MS = 1000;
/** How fast the clock runs while a developer holds the fast-forward key. */
export const FAST_CLOCK = 60;
/**
 * Seconds a dropped player's place is kept, with their name and look, for
 * their browser to come back to. Whatever was on their line is lost at once.
 */
export const RECONNECT_SECONDS = 20;

/** Settings for every island room in this process, set once at start-up. */
export const islandSettings = {
  /** Lets browsers change the room's clock, for testing. Never on a public server. */
  devTools: false,
  content: CONTENT as Content,
};

interface Seat {
  host: FishingHost;
  placed: Placed;
}

/**
 * The island and everyone on it: about 20 players who see each other walk,
 * cast and land fish, under one clock. Each player's fishing is decided here
 * by their own FishingHost, and the browser is told the fish only at the
 * reveal; other players hear of it after that.
 */
export class IslandRoom extends Room<{ state: IslandState }> {
  override maxClients = MAX_PLAYERS;
  override maxMessagesPerSecond = MOST_MESSAGES_PER_SECOND;
  override state = new IslandState();
  private readonly seats = new Map<string, Seat>();

  override onCreate(): void {
    this.clock.setInterval(() => this.turnClock(CLOCK_WRITE_MS / 1000), CLOCK_WRITE_MS);
    this.onMessage(ROOM.fishing, (client, message: unknown) =>
      this.seats.get(client.sessionId)?.host.receive(message),
    );
    this.onMessage(ROOM.move, (client, message: unknown) => this.move(client, message));
    this.onMessage(ROOM.look, (client, message: unknown) => this.setLook(client, message));
    this.onMessage(ROOM.clock, (_client, message: unknown) => this.changeClock(message));
  }

  override onJoin(client: Client, options?: { look?: unknown }): void {
    const taken = new Set<string>();
    for (const player of this.state.players.values()) taken.add(player.name);
    const look: CharacterLook = readLook(options?.look) ?? DEFAULT_LOOK;
    const player = new PlayerState();
    player.name = pickName((below) => randomInt(0, below), taken);
    player.look = JSON.stringify(look);
    player.x = SPAWN.x;
    player.z = SPAWN.z;
    player.facing = SPAWN.facing;
    this.state.players.set(client.sessionId, player);

    // Messages go to whichever connection the player has now: after a
    // reconnection it is a new one. While dropped there is none, and nothing is sent.
    const id = client.sessionId;
    const host = new FishingHost({
      content: islandSettings.content,
      send: (message: ServerMessage) => this.clients.getById(id)?.send(ROOM.fishing, message),
      later: (task, ms) => {
        const timer = setTimeout(task, ms);
        return () => clearTimeout(timer);
      },
      now: () => performance.now(),
      seed: () => randomInt(0, 2 ** 32),
      waterAt: (x, z) => ({
        area: 'lanternquay',
        habitat: demoHabitat(x, z),
        time: timeOfDay(this.state.hour),
        weather: 'clear',
        season: 'summer',
      }),
      show: (sight) => this.show(id, sight),
    });
    this.seats.set(id, {
      host,
      placed: { ...SPAWN, at: performance.now() },
    });
    host.start();
  }

  /**
   * The connection dropped without the player leaving. Their fish is lost,
   * as the owner chose; their place is held while the browser tries again.
   */
  override async onDrop(client: Client): Promise<void> {
    this.seats.get(client.sessionId)?.host.drop();
    try {
      await this.allowReconnection(client, RECONNECT_SECONDS);
    } catch {
      // Not back in time: Colyseus calls onLeave next.
    }
  }

  /** Back after a drop: the browser is greeted again, with its rod and standing. */
  override onReconnect(client: Client): void {
    this.seats.get(client.sessionId)?.host.start();
  }

  override onLeave(client: Client): void {
    const seat = this.seats.get(client.sessionId);
    this.seats.delete(client.sessionId);
    seat?.host.close();
    this.state.players.delete(client.sessionId);
  }

  override onDispose(): void {
    for (const seat of this.seats.values()) seat.host.close();
    this.seats.clear();
  }

  private move(client: Client, raw: unknown): void {
    const seat = this.seats.get(client.sessionId);
    const player = this.state.players.get(client.sessionId);
    const move = readMove(raw);
    if (!seat || !player || !move) return;
    const { placed, corrected } = acceptMove(
      seat.placed,
      move,
      performance.now(),
      islandSettings.content.world.walkSpeed,
    );
    seat.placed = placed;
    player.x = placed.x;
    player.z = placed.z;
    player.facing = placed.facing;
    if (corrected) client.send(ROOM.move, { x: placed.x, z: placed.z, facing: placed.facing });
  }

  private setLook(client: Client, raw: unknown): void {
    const player = this.state.players.get(client.sessionId);
    const look = readLook(raw);
    if (player && look) player.look = JSON.stringify(look);
  }

  /** What others see of one player's fishing. */
  private show(id: string, sight: Sight): void {
    const player = this.state.players.get(id);
    if (!player) return;
    switch (sight.type) {
      case 'out':
        player.line = 'out';
        player.bobberX = sight.x;
        player.bobberZ = sight.z;
        player.casts = (player.casts + 1) % 65536;
        break;
      case 'bite':
        player.line = 'bite';
        player.splash = sight.tell.splash;
        player.motion = sight.tell.motion;
        break;
      case 'fight':
        player.line = 'fight';
        break;
      case 'stowed':
        player.line = 'stowed';
        break;
      case 'landed': {
        // The fisher has already been sent the reveal; everyone else hears now.
        const shown: Shown = {
          playerId: id,
          fishId: sight.fish.fishId,
          grams: sight.fish.grams,
          size: sight.fish.size,
        };
        const fisher = this.clients.getById(id);
        this.broadcast(ROOM.shown, shown, fisher ? { except: fisher } : undefined);
        break;
      }
    }
  }

  private turnClock(seconds: number): void {
    if (this.state.paused) return;
    const hours = (seconds * this.state.speed * 24) / islandSettings.content.world.dayLengthSeconds;
    this.state.hour = wrapHour(this.state.hour + hours);
  }

  private changeClock(raw: unknown): void {
    if (!islandSettings.devTools) return;
    if (typeof raw !== 'object' || raw === null) return;
    const { hour, paused, fast } = raw as Record<string, unknown>;
    if (typeof hour === 'number' && Number.isFinite(hour)) this.state.hour = wrapHour(hour);
    if (typeof paused === 'boolean') this.state.paused = paused;
    if (typeof fast === 'boolean') this.state.speed = fast ? FAST_CLOCK : 1;
  }
}

function wrapHour(hour: number): number {
  return ((hour % 24) + 24) % 24;
}
