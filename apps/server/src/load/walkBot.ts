import { Client, type Room } from '@colyseus/sdk';
import { LOOKS, WORLD_RULES } from '@fishly/content';
import { type Move, ROOM, ROOM_NAME } from '@fishly/shared';

/**
 * Stand-ins that only walk, for what walking costs the room: `far` on the
 * proving ground, each to and fro along one of its five bands, or else at home
 * on the beach, where the same walk was always possible.
 */

const MOVE_EVERY_MS = 100;
/** Where they walk: five lines along x with nothing in the way, the middle of each, and how far to either side. */
const FAR = { x: -60, z: [-881, -920.5, -960, -999, -1039], reach: 185 };
const HOME = { x: 2, z: [12.2], reach: 1.2 };

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export class WalkBot {
  /** Metres walked, and times the room had this one somewhere else than it said. */
  readonly tally = { walked: 0, corrected: 0 };
  private room: Room | undefined;
  private running = true;
  private at = { x: 0, z: 0 };

  private readonly endpoint: string;
  private readonly index: number;
  private readonly run: string;
  private readonly far: boolean;

  constructor(endpoint: string, index: number, run: string, far: boolean) {
    this.endpoint = endpoint;
    this.index = index;
    this.run = run;
    this.far = far;
  }

  async start(): Promise<void> {
    const devKey = `walk-${this.run}-${this.index}`;
    const room = await new Client(this.endpoint).joinOrCreate(ROOM_NAME, {
      look: LOOKS.starting,
      devKey,
    });
    this.room = room;
    const quiet = Object.values(ROOM).filter((type) => type !== ROOM.move);
    for (const type of quiet) room.onMessage(type, () => {});
    room.onMessage(ROOM.move, (move: Move) => {
      this.at = { x: move.x, z: move.z };
      this.tally.corrected++;
    });
    if (this.far) {
      const { x, z, reach } = FAR;
      const from = x + ((this.index * 37) % (2 * reach)) - reach;
      room.send(ROOM.clock, { at: { x: from, z: z[this.index % z.length] ?? 0 } });
    } else room.send(ROOM.clock, { at: { x: HOME.x, z: 12.2 } });
    await pause(1500);
    this.tally.corrected = 0;
    void this.walk(room);
  }

  private async walk(room: Room): Promise<void> {
    const { x, reach } = this.far ? FAR : HOME;
    let way = this.index % 2 === 0 ? 1 : -1;
    let last = performance.now();
    while (this.running) {
      await pause(MOVE_EVERY_MS);
      const now = performance.now();
      const step = Math.min(0.5, ((now - last) / 1000) * WORLD_RULES.walkSpeed);
      last = now;
      if (Math.abs(this.at.x + way * step - x) > reach) way = -way;
      this.at.x += way * step;
      this.tally.walked += step;
      room.send(ROOM.move, { x: this.at.x, z: this.at.z, facing: (way * Math.PI) / 2 });
    }
  }

  async stop(): Promise<void> {
    this.running = false;
    await this.room?.leave().catch(() => {});
  }
}
