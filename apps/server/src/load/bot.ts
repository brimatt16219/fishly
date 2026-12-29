import { Client, type Room } from '@colyseus/sdk';
import { BOATS, CAST_RULES, LOOKS, onQuay, SEA_MAP, WORLD_RULES } from '@fishly/content';
import {
  type BoatMessage,
  type ClientMessage,
  type Move,
  oneTurn,
  ROOM,
  ROOM_NAME,
  type Sailing,
  SeaMap,
  type ServerMessage,
  sail,
  WalkMap,
} from '@fishly/shared';
import { type FishingEvents, FishingLoop } from '../../../client/src/fishing/FishingLoop.ts';
import { SPAWN } from '../room/movement.ts';
import { spotNear, walkSteps } from '../room/testWalk.ts';

/**
 * A stand-in player for the load test: it joins the island as a browser
 * does, walks onto the pier, and fishes with the browser's own fishing loop,
 * so every message is the one a real page sends. It strikes at a bite after
 * a human's reaction time and steers the reel bar from what it sees on its
 * own screen, as a player does; it never knows the server's clock. Now and
 * then it says something in chat. With a boat, it calls it to the old quay,
 * boards, and sails rounds off the dock instead of fishing.
 */

/** What one bot saw happen, counted. */
export interface Tally {
  casts: number;
  refused: number;
  bites: number;
  missed: number;
  fights: number;
  landed: number;
  escaped: number;
  late: number;
  chats: number;
  /** Joins that failed and were tried again, as the page does. */
  joinRetries: number;
  /** Times the room put this bot's boat somewhere else than it said. */
  corrected: number;
  /** Metres this bot's boat has come, as the room shows it. */
  sailed: number;
  /** Seconds from the bite on this bot's screen to the fight starting, for each hooked fish. */
  hookSeconds: number[];
}

export interface BotOptions {
  /** The game server, such as http://127.0.0.1:2567 (or a delaying proxy in front of it). */
  endpoint: string;
  /** Which bot this is: it picks the spot on the pier and the dev key. */
  index: number;
  /** A word kept in the dev key, so each run starts with fresh stand-ins. */
  run: string;
  /** Seconds a human takes to see the bite and press, roughly. */
  reaction?: number;
  /** Whether to chat now and then. */
  chat?: boolean;
  /** Sail a boat instead of fishing. */
  boat?: boolean;
}

const FRAME_MS = 1000 / 30;
const MOVE_EVERY_MS = 100;
const CHAT_LINES = ['Anything biting?', 'Nice one!', 'The tide is good today', 'Off to sell soon'];

/** Where a bot calls its boat: the end of the pier. */
const QUAY = onQuay('pier', 0, 17);
const sea = new SeaMap(SEA_MAP, new WalkMap(SEA_MAP));

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const between = (low: number, high: number) => low + Math.random() * (high - low);

/** The bot's spot: along both sides of the pier's long arm, facing out over the water. */
function spotFor(index: number): { x: number; z: number; facing: number } {
  const side = index % 2 === 0 ? 1 : -1;
  const wanted = onQuay('pier', side * 0.6, 2.4 + Math.floor(index / 2) * 1.1);
  // The nearest place a player can really stand.
  return { ...spotNear(wanted, 1.5), facing: (side * Math.PI) / 2 };
}

/** The bot's own boat, as the room shows it to everyone. */
function boatInRoom(room: Room): { x: number; z: number; facing: number } | undefined {
  const { boats } = room.state as {
    boats?: { get(id: string): { x: number; z: number; facing: number } | undefined };
  };
  return boats?.get(room.sessionId);
}

export class Bot {
  readonly tally: Tally = {
    casts: 0,
    refused: 0,
    bites: 0,
    missed: 0,
    fights: 0,
    landed: 0,
    escaped: 0,
    late: 0,
    chats: 0,
    joinRetries: 0,
    corrected: 0,
    sailed: 0,
    hookSeconds: [],
  };
  /** Done once a bot with a boat is sailing it; at once for one that fishes. */
  afloat: Promise<void> = Promise.resolve();
  /** Once its connection is closed for good, by whichever side. */
  readonly over: Promise<void>;
  private isOver: () => void = () => {};
  private room: Room | undefined;
  private loop: FishingLoop | undefined;
  private running = false;
  private biteSeenAt = 0;
  private spot = SPAWN;
  private readonly options: BotOptions;

  constructor(options: BotOptions) {
    this.options = options;
    this.over = new Promise((done) => {
      this.isOver = done;
    });
  }

  async start(): Promise<void> {
    const { endpoint, index, run } = this.options;
    const room = await this.join(endpoint, `load-${run}-${index}`);
    this.room = room;
    // As the page has it (`online/Connection.ts`).
    room.reconnection.maxDelay = 2000;
    room.reconnection.maxRetries = 12;
    room.onLeave(() => {
      this.running = false;
      this.isOver();
    });
    const events: FishingEvents = {
      canLand: () => true,
      windUp: () => {},
      lower: () => {},
      throwLine: () => {},
      nibble: () => {},
      bite: () => {
        this.biteSeenAt = performance.now();
      },
      hooked: () => {
        this.tally.hookSeconds.push((performance.now() - this.biteSeenAt) / 1000);
      },
      pullIn: () => {},
      land: () => {},
      note: () => {},
      standing: () => {},
    };
    const loop = new FishingLoop(
      (message: ClientMessage) => room.send(ROOM.fishing, message),
      () => true,
      CAST_RULES,
      events,
    );
    this.loop = loop;
    // Taken as a page takes it, so its cost is counted; a stand-in has no chart to draw.
    room.onMessage(ROOM.chart, () => {});
    room.onMessage(ROOM.finds, () => {});
    room.onMessage(ROOM.hall, () => {});
    room.onMessage(ROOM.fishing, (message: ServerMessage) => {
      this.count(message);
      loop.receive(message);
    });
    // And everything else the room says, now and in features to come.
    room.onMessage('*', () => {});
    this.running = true;
    if (this.options.boat) {
      this.afloat = this.embark(room);
      return;
    }
    void this.frames();
    await this.walkToSpot();
    void this.fish();
    if (this.options.chat !== false) void this.chatter();
  }

  /**
   * Joins the island, trying again after a failure as the page does. On a
   * slow connection a request can go out on a connection the server has
   * already closed, before word of that arrives.
   */
  private async join(endpoint: string, devKey: string): Promise<Room> {
    for (let attempt = 1; ; attempt++) {
      try {
        return await new Client(endpoint).joinOrCreate(ROOM_NAME, { look: LOOKS.starting, devKey });
      } catch (error) {
        if (attempt >= 4) throw error;
        this.tally.joinRetries++;
        await pause(1000);
      }
    }
  }

  async stop(): Promise<void> {
    this.running = false;
    await this.room?.leave().catch(() => {});
  }

  private count(message: ServerMessage): void {
    const tally = this.tally;
    if (message.type === 'refused') tally.refused++;
    else if (message.type === 'bite') tally.bites++;
    else if (message.type === 'missed') tally.missed++;
    else if (message.type === 'fight') tally.fights++;
    else if (message.type === 'result') {
      if (message.outcome === 'landed') tally.landed++;
      else if (message.late) tally.late++;
      else tally.escaped++;
    }
  }

  /** The browser's frame loop: the fishing loop moves on, and the reel bar is steered. */
  private async frames(): Promise<void> {
    let last = performance.now();
    while (this.running) {
      await pause(FRAME_MS);
      const now = performance.now();
      const loop = this.loop;
      if (!loop) continue;
      if (loop.stage === 'fighting' && loop.reel) {
        // Chase the fish with the bar, as a fair player does with what is on screen.
        const { bar, barSpeed } = loop.reel.state;
        if (bar + barSpeed * 0.25 < loop.reel.fish) loop.press();
        else loop.release();
      }
      loop.update((now - last) / 1000);
      last = now;
    }
  }

  private async walkToSpot(): Promise<void> {
    const target = spotFor(this.options.index);
    const steps = walkSteps(SPAWN, target, (WORLD_RULES.walkSpeed * MOVE_EVERY_MS) / 1000);
    for (const step of steps) {
      if (!this.running) return;
      this.room?.send(ROOM.move, { x: step.x, z: step.z, facing: target.facing });
      await pause(MOVE_EVERY_MS);
    }
    this.spot = target;
    this.room?.send(ROOM.move, { x: target.x, z: target.z, facing: target.facing });
  }

  /** Walks to the quay, calls the boat, boards, and sails until stopped. */
  private async embark(room: Room): Promise<void> {
    let at: Sailing | undefined;
    let aboard = false;
    let answered = false;
    room.onMessage(ROOM.boat, (message: BoatMessage) => {
      answered = true;
      if (message.type === 'refused' || message.type === 'cleared') return;
      if (message.type === 'sail') this.tally.corrected++;
      const facing = message.type === 'sail' ? message.facing : 0;
      at = { x: message.x, z: message.z, facing, vx: 0, vz: 0, spin: 0 };
    });
    room.onMessage(ROOM.move, (message: Move) => {
      answered = true;
      aboard = message.aboard !== undefined;
    });
    const ask = async (request: object): Promise<void> => {
      answered = false;
      room.send(ROOM.boat, request);
      for (let i = 0; i < 40 && !answered; i++) await pause(50);
    };
    const boat = BOATS.find(({ id }) => id === 'rowboat');
    if (!boat) throw new Error('No rowboat');
    let stand = { x: SPAWN.x, z: SPAWN.z };
    const walkTo = async (to: { x: number; z: number }): Promise<void> => {
      for (const step of walkSteps(stand, to, (WORLD_RULES.walkSpeed * MOVE_EVERY_MS) / 1000)) {
        stand = step;
        room.send(ROOM.move, { ...step, facing: 0 });
        await pause(MOVE_EVERY_MS);
      }
    };
    // Another bot's boat may lie in the berth, so it is tried until one is free.
    while (this.running && !aboard) {
      await walkTo(spotNear(QUAY, 1.5));
      at = undefined;
      await ask({ type: 'call', boatId: boat.id });
      const lies = at as Sailing | undefined;
      if (lies) {
        await walkTo(spotNear(lies, 5));
        await ask({ type: 'board', ownerId: room.sessionId });
      }
      if (!aboard) await pause(1000);
    }
    // The berth's heading is in the room's state, which the message leaves out.
    const lying = boatInRoom(room);
    if (at && lying) (at as Sailing).facing = lying.facing;
    void this.sailRounds(
      room,
      boat,
      () => at,
      (there) => {
        at = there;
      },
    );
  }

  /** Round and round off the quay, each bot on a ring of its own, reporting as a page does. */
  private async sailRounds(
    room: Room,
    boat: (typeof BOATS)[number],
    where: () => Sailing | undefined,
    put: (at: Sailing) => void,
  ): Promise<void> {
    const ring = 5 + (this.options.index % 5) * 2;
    const middle = { x: (this.options.index % 4) * 6 - 6, z: 48 };
    let last = performance.now();
    let sent = 0;
    let shown: { x: number; z: number } | undefined;
    while (this.running) {
      await pause(FRAME_MS);
      const now = performance.now();
      const at = where();
      if (!at) return;
      const from = Math.atan2(at.x - middle.x, at.z - middle.z) + 0.6;
      // Clear of the pier's wide head first, then round and round.
      const clear = at.z > 32;
      const dx = (clear ? middle.x + Math.sin(from) * ring : 14) - at.x;
      const dz = (clear ? middle.z + Math.cos(from) * ring : 34) - at.z;
      const far = Math.max(1e-6, Math.hypot(dx, dz));
      const off = oneTurn(at.facing - Math.atan2(dx, dz));
      const steer = {
        ahead: far > 0.5 && Math.abs(off) < 1.2 ? 1 : 0,
        turn: Math.max(-1, Math.min(1, off * 3)),
      };
      const there = sail(boat, at, steer, (now - last) / 1000, sea);
      last = now;
      put(there);
      if (now - sent < MOVE_EVERY_MS) continue;
      sent = now;
      const mine = boatInRoom(room);
      if (mine && shown) this.tally.sailed += Math.hypot(mine.x - shown.x, mine.z - shown.z);
      if (mine) shown = { x: mine.x, z: mine.z };
      room.send(ROOM.boat, { type: 'sail', x: there.x, z: there.z, facing: there.facing });
    }
  }

  /** Cast, wait, strike, fight, bring the line in, and again. */
  private async fish(): Promise<void> {
    const reaction = this.options.reaction ?? 0.35;
    while (this.running) {
      const loop = this.loop;
      if (!loop) return;
      if (loop.stage !== 'idle') {
        await pause(50);
        continue;
      }
      await pause(between(800, 2500));
      // Hold to charge, let go to throw; the line leaves the rod a moment later.
      loop.press();
      await pause(between(500, 900));
      loop.release();
      // The stage moves on inside the loop, which the type checker cannot see.
      const stage = (): string => loop.stage;
      if (stage() !== 'throwing') continue;
      await pause(200);
      this.tally.casts++;
      loop.lineLeft(this.spot.x, this.spot.z, this.spot.facing);
      await pause(CAST_RULES.flightSeconds * 1000);
      loop.lineLanded();
      // Wait for the bite, then strike after a human's reaction time.
      while (this.running && (stage() === 'waiting' || stage() === 'flying')) await pause(20);
      if (stage() === 'bite') {
        await pause(between(reaction * 0.7, reaction * 1.3) * 1000);
        loop.press();
        await pause(60);
        loop.release();
      }
      // The fight steers itself in the frame loop; wait until the line is coming back.
      while (this.running && loop.busy) await pause(50);
      if (stage() === 'returning' || stage() === 'idle') {
        await pause(1200);
        loop.lineBack();
      } else {
        await pause(500);
        if (stage() !== 'idle') loop.lineBack();
      }
    }
  }

  private async chatter(): Promise<void> {
    while (this.running) {
      await pause(between(30_000, 90_000));
      if (!this.running) return;
      const line = CHAT_LINES[Math.floor(Math.random() * CHAT_LINES.length)] ?? 'Hello';
      this.room?.send(ROOM.chat, { type: 'say', text: line });
      this.tally.chats++;
    }
  }
}
