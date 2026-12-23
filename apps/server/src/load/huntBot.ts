import { Client, type Room } from '@colyseus/sdk';
import { HUNTS, type Hunt, LOOKS } from '@fishly/content';
import {
  BOT_SKILLS,
  HuntBot,
  type HuntMessage,
  type HuntMood,
  type HuntPart,
  type Move,
  ROOM,
  ROOM_NAME,
  stream,
  wayOf,
} from '@fishly/shared';
import { spotNear } from '../room/testWalk.ts';

/**
 * A stand-in at Yawnshell in the load test: it joins as a browser does, is stood
 * on the beach beside the lagoon by the development tools, yawns while the shell
 * sleeps and plays its own line while it is open. Every fifth has a rod too weak
 * for it, and only yawns.
 */

export interface HuntTally {
  part: HuntPart | undefined;
  coins: number;
  xp: number;
  /** Whether a fish of its own came with it. */
  fish: number;
  /** Times the room set its line right, and turned something of it down. */
  fixed: number;
  refused: number;
}

const FRAME_MS = 1000 / 30;
const SKILLS = ['sharp', 'steady', 'steady', 'slow', 'careless'] as const;
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const SHELL = HUNTS.hunts.find(({ id }) => id === 'yawnshell') as Hunt;
const LIES = wayOf(SHELL).at(0);

export class HuntLoadBot {
  readonly tally: HuntTally = {
    part: undefined,
    coins: 0,
    xp: 0,
    fish: 0,
    fixed: 0,
    refused: 0,
  };
  private room: Room | undefined;
  private over = false;
  private at = { x: 0, z: 0 };
  private readonly bot: HuntBot;
  private readonly endpoint: string;
  private readonly index: number;
  private readonly run: string;
  private readonly canHold: boolean;

  constructor(endpoint: string, index: number, run: string) {
    this.endpoint = endpoint;
    this.index = index;
    this.run = run;
    this.canHold = index % 5 !== 4;
    this.bot = new HuntBot({
      hunt: SHELL,
      rules: HUNTS,
      skill: BOT_SKILLS[SKILLS[index % SKILLS.length] ?? 'steady'],
      random: stream(index + 1, 'load hunt'),
      canHold: this.canHold,
    });
  }

  async start(): Promise<void> {
    const room = await new Client(this.endpoint).joinOrCreate(ROOM_NAME, {
      look: LOOKS.starting,
      devKey: `load-hunt-${this.run}-${this.index}`,
    });
    this.room = room;
    const { bot, tally } = this;
    room.onMessage(ROOM.move, ({ x, z }: Move) => {
      this.at = { x, z };
    });
    room.onMessage(ROOM.fishing, ({ type }: { type: string }) => {
      if (type === 'great') tally.fish++;
    });
    room.onMessage(ROOM.hunt, (message: HuntMessage) => {
      const now = performance.now() / 1000;
      switch (message.type) {
        case 'fix':
          tally.fixed++;
          bot.hear(message, now);
          break;
        case 'path':
        case 'line':
        case 'snapped':
          bot.hear(message, now);
          break;
        case 'refused':
          tally.refused++;
          break;
        case 'over':
          Object.assign(tally, { part: message.part, coins: message.coins, xp: message.xp });
          this.over = true;
          break;
      }
    });
    room.onLeave((code) => {
      if (!this.over) console.log(`Bot ${this.index} was cut off (${code})`);
    });
    // Every other kind of message a page listens to as well.
    room.onMessage('*', () => {});
    // Along the beach north of the lagoon, a step apart.
    const spot = spotNear({ x: LIES.x - 6 + this.index * 0.6, z: LIES.z - 8 }, 6);
    this.at = spot;
    room.send(ROOM.clock, { at: spot });
    if (this.canHold) {
      room.send(ROOM.clock, { give: { rod: 'lamplighter-rod' } });
      await pause(200);
      room.send(ROOM.fishing, { type: 'equip', rodId: 'lamplighter-rod' });
    }
    await pause(200);
  }

  /** Development: has the shell come up at once. */
  call(): void {
    this.room?.send(ROOM.clock, { hunt: SHELL.id });
  }

  /** Has a part in it until it is over, or for `most` seconds. */
  async hunt(most: number): Promise<void> {
    const { room, bot } = this;
    if (!room) return;
    const until = performance.now() + most * 1000;
    const shown = () =>
      [...(room.state as { hunts: Map<string, { mood: HuntMood }> }).hunts.values()].find(
        ({ mood }) => mood !== 'coming' && mood !== 'leaves',
      );
    let mood: HuntMood | undefined;
    let since = 0;
    while (!this.over && room.connection.isOpen && performance.now() < until) {
      await pause(FRAME_MS);
      const now = performance.now() / 1000;
      const state = shown();
      if (!state) continue;
      if (state.mood !== mood) [mood, since] = [state.mood, now];
      const away = Math.hypot(LIES.x - this.at.x, LIES.z - this.at.z);
      const sees = { mood: state.mood, since: now - since, away, reaches: true };
      for (const act of bot.tick(now, sees)) room.send(ROOM.hunt, act);
    }
    // The fish itself comes a moment behind the word that it is over.
    await pause(1500);
    await room.leave();
  }
}
