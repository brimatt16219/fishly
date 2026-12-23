import { Client, type Room } from '@colyseus/sdk';
import { ITHMERE, LOOKS, SEA_MAP, WORLD_RULES } from '@fishly/content';
import {
  BOT_SKILLS,
  BossBot,
  type BossMessage,
  type Move,
  outAlong,
  ROOM,
  ROOM_NAME,
  stream,
  WalkMap,
} from '@fishly/shared';

/**
 * A stand-in that fights the great boss in the load test: it joins as a
 * browser does, is stood in the lair by the development tools, and from then
 * on does all a page does, on its own feet and its own line.
 */

export interface BossTally {
  won: boolean;
  helped: boolean;
  hits: number;
  shards: number;
  /** Seconds the fight took. */
  seconds: number;
  /** Times the room said that its line stood elsewhere, or put it back on its way. */
  fixed: number;
  corrected: number;
  falls: number;
}

const FRAME_MS = 1000 / 30;
const MOVE_EVERY_MS = 100;
const SKILLS = ['sharp', 'steady', 'steady', 'slow', 'careless'] as const;
const open = new WalkMap(SEA_MAP).with([ITHMERE.arena.gate]);
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export class BossFightBot {
  readonly tally: BossTally = {
    won: false,
    helped: false,
    hits: 0,
    shards: 0,
    seconds: 0,
    fixed: 0,
    corrected: 0,
    falls: 0,
  };
  private room: Room | undefined;
  private over = false;
  private readonly bot: BossBot;
  private readonly endpoint: string;
  private readonly index: number;
  private readonly run: string;

  constructor(endpoint: string, index: number, run: string) {
    this.endpoint = endpoint;
    this.index = index;
    this.run = run;
    const skill = SKILLS[index % SKILLS.length] ?? 'steady';
    const random = stream(index + 1, 'load boss');
    this.bot = new BossBot(ITHMERE, BOT_SKILLS[skill], random, WORLD_RULES.walkSpeed * 0.98);
  }

  async start(): Promise<void> {
    const room = await new Client(this.endpoint).joinOrCreate(ROOM_NAME, {
      look: LOOKS.starting,
      devKey: `load-boss-${this.run}-${this.index}`,
    });
    this.room = room;
    const { bot, tally } = this;
    room.onMessage(ROOM.move, ({ x, z }: Move) => {
      if (Math.hypot(x - bot.x, z - bot.z) > 0.05) tally.corrected++;
      Object.assign(bot, { x, z });
      // Woken at the shrine: back by the way a player would walk.
      const from = Math.hypot(x - ITHMERE.arena.x, z - ITHMERE.arena.z);
      if (from < 25) return;
      const back = outAlong(ITHMERE, ITHMERE.arena.way.angle, 13);
      bot.way = [...(open.route({ x, z }, back) ?? [back])];
    });
    room.onMessage(ROOM.boss, (message: BossMessage) => {
      const now = performance.now() / 1000;
      if (message.type === 'over') {
        Object.assign(tally, message, { type: undefined });
        this.over = true;
      } else if (message.type !== 'records') {
        if (message.type === 'fix') tally.fixed++;
        if (message.type === 'wakes') tally.falls++;
        if (message.type === 'marks') {
          room.send(ROOM.boss, { type: 'seen', id: message.marks.at(-1)?.id ?? 0 });
        }
        const { way } = bot;
        bot.hear(message, now);
        if (message.type === 'wakes') bot.way = way;
      }
    });
    room.onLeave((code) => {
      if (!this.over) console.log(`Bot ${this.index} was cut off (${code})`);
    });
    // Every other kind of message a page listens to as well.
    room.onMessage('*', () => {});
    room.send(ROOM.clock, { at: { x: bot.x, z: bot.z } });
    await pause(200);
  }

  /** Development: calls the boss up at once. */
  call(): void {
    this.room?.send(ROOM.clock, { boss: 'rise' });
  }

  /** Fights until it is over, or for `most` seconds. */
  async fight(most: number): Promise<void> {
    const { room, bot } = this;
    if (!room) return;
    const until = performance.now() + most * 1000;
    let last = performance.now();
    let moved = 0;
    let told = { x: 0, z: 0 };
    const mood = (): string => (room.state as { boss?: { mood?: string } }).boss?.mood ?? '';
    while (!this.over && room.connection.isOpen && performance.now() < until) {
      await pause(FRAME_MS);
      const now = performance.now();
      if (mood() !== 'line') bot.loose();
      for (const act of bot.tick(now / 1000, (now - last) / 1000)) room.send(ROOM.boss, act);
      last = now;
      if (now - moved < MOVE_EVERY_MS || (bot.x === told.x && bot.z === told.z)) continue;
      moved = now;
      told = { x: bot.x, z: bot.z };
      room.send(ROOM.move, { ...told, facing: 0 });
    }
    await room.leave();
  }
}
