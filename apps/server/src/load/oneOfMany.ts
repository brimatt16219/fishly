import { openPostgres } from '../db/database.ts';
import type { SeatKey } from '../db/moving.ts';
import { PlayerStore } from '../db/PlayerStore.ts';
import { type Deal, makeTrade } from '../db/trade.ts';
import { startGameServer } from '../gameServer.ts';
import { islandSettings } from '../room/IslandRoom.ts';

/**
 * One of several game servers, in a process of its own, for the tests of
 * `many/` and `pnpm load many`: `node oneOfMany.ts <database> <public address>
 * <version> [<strangers in a sea>]`. Stand-ins may join. It says its port once
 * it is up, stops as the public server does when it is told 'stop', and says
 * with every sample what it costs.
 */
const [url = '', publicAddress = '', version = 'one', strangers] = process.argv.slice(2);
const SAMPLE_MS = 1000;

if (strangers) islandSettings.strangers = Number(strangers);
const database = await openPostgres(url);
const store = new PlayerStore(database.db);
const server = await startGameServer({
  port: 0,
  devTools: true,
  store,
  fishSwim: false,
  publicAddress,
  many: { listen: database.listen, version, address: '127.0.0.1' },
});
process.send?.({ port: server.port });

let used = process.cpuUsage();
let utilisation = performance.eventLoopUtilization();
setInterval(() => {
  const { user, system } = process.cpuUsage(used);
  process.send?.({
    busyPercent: performance.eventLoopUtilization(utilisation).utilization * 100,
    cpuPercent: (user + system) / 1000 / (SAMPLE_MS / 100),
    rssMB: process.memoryUsage().rss / 1e6,
  });
  used = process.cpuUsage();
  utilisation = performance.eventLoopUtilization();
}, SAMPLE_MS).unref();

/** For the races: a write of a room, made in this process at the word of a test. */
export type Deed =
  { sell: { who: SeatKey; fish: string[]; coins: number } } | { trade: Deal } | { claim: string };

const done = async (deed: Deed): Promise<unknown> => {
  if ('sell' in deed) return store.sellFish(deed.sell.who, deed.sell.fish, deed.sell.coins);
  if ('trade' in deed) return makeTrade(database.db, deed.trade);
  return store.claim(deed.claim, { patience: 0 });
};

let stopping = false;
process.on('message', (message: 'stop' | { nr: number; deed: Deed }) => {
  if (typeof message === 'object') {
    const { nr, deed } = message;
    void done(deed).then(
      (gave) => process.send?.({ nr, gave }),
      (error: Error) => process.send?.({ nr, refused: error.message }),
    );
    return;
  }
  if (message !== 'stop' || stopping) return;
  stopping = true;
  void (async () => {
    await server.close();
    await database.close();
    process.exit(0);
  })();
});
// Whoever started it is gone.
process.on('disconnect', () => process.exit(0));
