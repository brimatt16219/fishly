import { PGlite } from '@electric-sql/pglite';
import { isNotNull, sql } from 'drizzle-orm';
import { openPostgres } from '../db/database.ts';
import { items, players, serverRooms } from '../db/schema.ts';
import { Bot, type Tally } from './bot.ts';
import { ManyServers, type OneServer } from './manyServers.ts';
import { shareDatabase } from './sharedDatabase.ts';

/**
 * `pnpm load many`: two game servers in two processes over one database, two
 * full seas of bots behind one address that hands connections out in turn.
 * After a while one server falls over, and later the other is drained as for a
 * new version. Every bot comes back as a page does. It says what the
 * second server costs the database, how long nobody could play, and whether
 * every fish that was landed is still there.
 */
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const COUNT = 40;
/** As the page waits before it joins again. */
const AGAIN_MS = 1_000;

/** A player who joins again whenever their server goes. */
class Regular {
  readonly tallies: Tally[] = [];
  bot: Bot | undefined;
  private isDone = false;
  private readonly make: () => Bot;
  /** How long anybody was away, in seconds, as they come back. */
  private readonly away: number[];

  constructor(make: () => Bot, away: number[]) {
    this.make = make;
    this.away = away;
  }

  async start(): Promise<void> {
    const bot = this.make();
    this.tallies.push(bot.tally);
    await bot.start();
    this.bot = bot;
    void bot.over.then(async () => {
      if (this.isDone) return;
      const since = performance.now();
      while (!this.isDone) {
        await pause(AGAIN_MS);
        const isBack = await this.start().then(
          () => true,
          () => false,
        );
        if (isBack) break;
      }
      this.away.push((performance.now() - since) / 1000);
    });
  }

  async stop(): Promise<void> {
    this.isDone = true;
    await this.bot?.stop();
  }
}

const middle = (all: readonly number[]): number =>
  [...all].sort((a, b) => a - b)[Math.floor(all.length / 2)] ?? 0;
const round = (value: number): number => Math.round(value * 10) / 10;

export async function many(seconds: number): Promise<void> {
  // Colyseus's client tells of every try of every bot to come back.
  for (const kind of ['log', 'info', 'warn'] as const) {
    const print = console[kind].bind(console);
    console[kind] = (...words: unknown[]) => {
      if (!String(words[0]).startsWith('[Colyseus')) print(...words);
    };
  }
  const pg = new PGlite();
  await pg.waitReady;
  const shared = await shareDatabase(pg);
  const { db, close } = await openPostgres(shared.url);
  const game = new ManyServers(shared.url);
  await game.open();
  const [a, b] = await Promise.all([game.start(), game.start()]);
  const run = Date.now().toString(36);
  const away: number[] = [];
  const regulars = Array.from(
    { length: COUNT },
    (_, index) =>
      new Regular(
        () => new Bot({ endpoint: game.endpoint, index: index % 20, run: `${run}-${index}` }),
        away,
      ),
  );
  const seas = async (): Promise<string> => {
    const rows = await db.select().from(serverRooms);
    return rows
      .map(({ processId, clients }) => `${clients} on ${processId.slice(0, 4)}`)
      .sort()
      .join(', ');
  };
  const say = (words: string): void => console.log(words);
  const cost = (one: OneServer, since: number): string => {
    const lately = one.costs.slice(since);
    return `busy ${round(middle(lately.map(({ busyPercent }) => busyPercent)))}%, processor ${round(middle(lately.map(({ cpuPercent }) => cpuPercent)))}%, memory ${Math.round(Math.max(...lately.map(({ rssMB }) => rssMB)))} MB`;
  };
  /** Everybody back, and how long each was away. */
  const back = async (before: number): Promise<number[]> => {
    let last = -1;
    // Until nobody else has come back for a while.
    for (let still = 0; still < 6; ) {
      await pause(1000);
      still = away.length === last && last > before ? still + 1 : 0;
      last = away.length;
    }
    return away.slice(before);
  };
  try {
    for (const one of regulars) {
      await one.start();
      await pause(100);
    }
    say(`${COUNT} bots joined through one address: ${await seas()}`);
    await pause(5000);
    const [ofA, ofB] = [a.costs.length, b.costs.length];
    const before = { ...shared.counts };
    await pause(seconds * 1000);
    say(`One server: ${cost(a, ofA)}. The other: ${cost(b, ofB)}`);
    const rate = (key: keyof typeof before) => round((shared.counts[key] - before[key]) / seconds);
    say(
      `The database: ${rate('statements')} statements and ${rate('notices')} notices a second, for both`,
    );

    const crowd = away.length;
    say('One server falls over');
    await a.kill();
    const c = await game.start();
    const fell = await back(crowd);
    say(
      `${fell.length} came back, after ${round(middle(fell))} s typical and ${round(Math.max(...fell))} s at most: ${await seas()}`,
    );

    say('The other is drained, with a new version beside it');
    await game.start('two');
    const from = crowd + fell.length;
    // Both of the old version go, as they do.
    const began = performance.now();
    await Promise.all([b.drain(), c.drain()]);
    const [held] = await db
      .select({ count: sql<number>`count(*)::integer` })
      .from(players)
      .where(isNotNull(players.seatKey));
    say(
      `They were gone after ${round((performance.now() - began) / 1000)} s, with ${held?.count} players not let go`,
    );
    const moved = await back(from);
    say(
      `${moved.length} came back, after ${round(middle(moved))} s typical and ${round(Math.max(...moved))} s at most: ${await seas()}`,
    );
    await pause(5000);
  } finally {
    await Promise.all(regulars.map((one) => one.stop()));
    await pause(1000);
  }
  const landed = regulars.reduce(
    (sum, { tallies }) => sum + tallies.reduce((all, one) => all + one.landed, 0),
    0,
  );
  const [kept] = await db
    .select({ fish: sql<number>`count(*)::integer` })
    .from(items)
    .where(sql`kind = 'fish'`);
  say(`Fish the bots were told they landed: ${landed}. In the database: ${kept?.fish}`);
  await game.close();
  await close();
  await shared.close();
}
