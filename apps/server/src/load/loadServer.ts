import './proving.ts';

import { monitorEventLoopDelay } from 'node:perf_hooks';
import { HAZARDS, LEVELS } from '@fishly/content';
import { xpToReach } from '@fishly/shared';
import { openDatabase } from '../db/database.ts';
import { PlayerStore } from '../db/PlayerStore.ts';
import { listWatched } from '../db/watch.ts';
import { startGameServer } from '../gameServer.ts';
import { islandSettings, MAX_PLAYERS } from '../room/IslandRoom.ts';
import { readParts, scatter, timeParts } from './parts.ts';

/**
 * The game server for the load test, in a process of its own so the bots'
 * work is not counted as the server's. It is the development server's setup
 * (stand-ins allowed, so bots need no sign-in) with players saved to a
 * database in memory, so saving costs what it does. Every few seconds it
 * prints a line of JSON with what it is costing: how late its event loop
 * runs (the delay every message waits behind), processor time and memory.
 * With `boats` after the port, every stand-in owns a rowboat, and with `walk` all the
 * gear against cold, storm and depth. With `parts`, most of them stand about the sea, and
 * it says what each thing costs that the room does by its clock.
 */
const port = Number(process.argv[2] ?? 2610);
const EVERY_MS = 5000;

/** Everybody is far enough on that a catch writes all it can: every part and relic has its count, and four traps lie out. */
class Grown extends PlayerStore {
  override async devPlayer(...asked: Parameters<PlayerStore['devPlayer']>) {
    const saved = await super.devPlayer(...asked);
    if (saved.trapsOut.length > 0) return saved;
    const { id } = saved;
    await this.pay(id, { coins: 0, xp: xpToReach(46, LEVELS) }, 'load test');
    for (const place of [1, 2, 3, 4]) {
      await this.setTrap(id, {
        place,
        kindId: 'wicker-pot',
        area: 'lanternquay',
        habitat: 'harbour',
        x: 6 + place * 2,
        z: 14 + Math.random() * 10,
        seed: place,
        since: Date.now(),
        left: [],
        taken: 0,
        baitId: null,
        baitLeft: 0,
      });
    }
    return super.devPlayer(...asked);
  }
}

class BoatOwners extends PlayerStore {
  override async devPlayer(...asked: Parameters<PlayerStore['devPlayer']>) {
    const { id } = await super.devPlayer(...asked);
    await this.give(id, [{ kind: 'boat', id: 'rowboat' }]);
    return super.devPlayer(...asked);
  }
}

/** Dressed for every weather, so that they walk all over the proving ground. */
class Walkers extends PlayerStore {
  override async devPlayer(...asked: Parameters<PlayerStore['devPlayer']>) {
    const saved = await super.devPlayer(...asked);
    if (saved.keys.length > 0) return saved;
    await this.give(
      saved.id,
      HAZARDS.gear.map(({ id }) => ({ kind: 'key', id })),
    );
    return super.devPlayer(...asked);
  }
}

const STORES = { boats: BoatOwners, walk: Walkers } as const;
const kind = process.argv[3];
const parts = kind === 'parts';
if (parts) timeParts();
const database = await openDatabase();
const store = new (kind === 'boats' || kind === 'walk' ? STORES[kind] : Grown)(database.db);
// All twenty in one room, though none of them is a friend.
islandSettings.strangers = MAX_PLAYERS;
const server = await startGameServer({ port, devTools: true, store, fishSwim: true });
const delay = monitorEventLoopDelay({ resolution: 10 });
delay.enable();
let cpu = process.cpuUsage();
let at = performance.now();
let utilisation = performance.eventLoopUtilization();
console.log(JSON.stringify({ ready: true, port: server.port }));

/** Stand-ins the watch has flagged as they left (task 3.19): they are scripts, and known ones. */
let flagged = 0;

setInterval(() => {
  listWatched(database.db).then(
    (all) => {
      flagged = all.length;
    },
    () => {},
  );
  const now = performance.now();
  const used = process.cpuUsage(cpu);
  const wall = (now - at) * 1000;
  const memory = process.memoryUsage();
  console.log(
    JSON.stringify({
      // The share of the time the server was busy rather than waiting: the steadiest measure on Windows.
      busyPercent:
        Math.round(performance.eventLoopUtilization(utilisation).utilization * 1000) / 10,
      cpuPercent: Math.round(((used.user + used.system) / wall) * 1000) / 10,
      flagged,
      rssMB: Math.round(memory.rss / 1e6),
      heapMB: Math.round(memory.heapUsed / 1e6),
      loopP50Ms: Math.round(delay.percentile(50) / 1e4) / 100,
      loopP99Ms: Math.round(delay.percentile(99) / 1e4) / 100,
      loopMaxMs: Math.round(delay.max / 1e4) / 100,
    }),
  );
  if (parts) {
    console.log(JSON.stringify({ parts: readParts((now - at) / 1000) }));
    scatter();
  }
  delay.reset();
  utilisation = performance.eventLoopUtilization();
  cpu = process.cpuUsage();
  at = now;
}, EVERY_MS);

const stop = async (): Promise<void> => {
  await server.close();
  await database.close();
  process.exit(0);
};
process.on('SIGINT', () => void stop());
process.on('SIGTERM', () => void stop());
