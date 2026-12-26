import { type ChildProcess, spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import { BossFightBot, type LoadBoss } from './bossBot.ts';
import { Bot, type Tally } from './bot.ts';
import { startDelayProxy } from './delayProxy.ts';
import { HuntLoadBot } from './huntBot.ts';
import { many } from './many.ts';
import { WalkBot } from './walkBot.ts';

/**
 * `pnpm load`: the load test of task 1.17. It starts a game server in a
 * process of its own and plays bots against it, then prints what happened.
 *
 *   pnpm load               20 bots fill one room for 5 minutes: the server's cost
 *   pnpm load 60            the same for 60 seconds
 *   pnpm load boats         20 bots sail a boat each for a minute, all in sight of one another
 *   pnpm load walk          20 bots only walk for a minute, on the quay and then all over
 *                           the proving ground, 400 by 200 m (docs/results.md, section 6)
 *   pnpm load parts         what each thing costs that the room does by its clock, for a minute
 *   pnpm load boss          20 bots fight Ithmere in one room, from its call to its end
 *   pnpm load boss orrowen  the same against Orrowen, on the ice
 *   pnpm load hunt          20 bots at Yawnshell in one room, from its coming to its end
 *   pnpm load many          40 bots on two servers over one database; one falls over, one is drained
 *   pnpm load slow          the reel on slow connections: a few bots at each delay
 *   pnpm load slow 1600     the same at one round trip, in milliseconds
 *
 * Write the numbers up in docs/results.md.
 */

interface Sample {
  busyPercent: number;
  cpuPercent: number;
  rssMB: number;
  heapMB: number;
  loopP50Ms: number;
  loopP99Ms: number;
  loopMaxMs: number;
  /** Stand-ins that the watch for scripts has flagged so far. */
  flagged: number;
}

const SERVER = fileURLToPath(new URL('./loadServer.ts', import.meta.url));
const PORT = 2610;
const run = Date.now().toString(36);
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** One part of what a room does by its clock: milliseconds and calls a second, and its longest call. */
interface Part {
  part: string;
  ms: number;
  calls: number;
  most: number;
}

async function startServer(
  mode?: 'boats' | 'parts' | 'walk',
): Promise<{ child: ChildProcess; samples: Sample[]; parts: Part[][] }> {
  const child = spawn(process.execPath, [SERVER, String(PORT), ...(mode ? [mode] : [])], {
    stdio: ['ignore', 'pipe', 'inherit'],
    // Those who walk do so on the proving ground, which nobody else ever sees.
    env: { ...process.env, FISHLY_PROVING: mode === 'walk' ? '1' : '' },
  });
  const samples: Sample[] = [];
  const parts: Part[][] = [];
  const lines = createInterface({ input: child.stdout as NodeJS.ReadableStream });
  await new Promise<void>((ready, failed) => {
    child.once('exit', () => failed(new Error('The load server stopped before it was ready')));
    lines.on('line', (line) => {
      try {
        const data = JSON.parse(line) as Sample & { ready?: boolean; parts?: Part[] };
        if (data.ready) ready();
        else if (data.parts) parts.push(data.parts);
        else samples.push(data);
      } catch {
        console.log(line);
      }
    });
  });
  return { child, samples, parts };
}

function add(tallies: Tally[]): Tally {
  const total: Tally = {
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
  for (const tally of tallies) {
    for (const key of Object.keys(total) as (keyof Tally)[]) {
      if (key === 'hookSeconds') total.hookSeconds.push(...tally.hookSeconds);
      else total[key] += tally[key];
    }
  }
  return total;
}

const percent = (part: number, whole: number) =>
  whole === 0 ? '-' : `${Math.round((part / whole) * 100)}%`;

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)] ?? 0;
}

/** Plays `count` bots through a proxy with this delay for `seconds`, and gives their tallies. */
async function play(
  count: number,
  seconds: number,
  oneWayMs: number,
  jitterMs: number,
  boat = false,
) {
  const proxy = await startDelayProxy({
    target: { host: '127.0.0.1', port: PORT },
    oneWayMs,
    jitterMs,
  });
  const bots: Bot[] = [];
  for (let index = 0; index < count; index++) {
    const bot = new Bot({ endpoint: proxy.endpoint, index, run: `${run}-${oneWayMs}`, boat });
    bots.push(bot);
    await bot
      .start()
      .catch((error: unknown) => console.error(`Bot ${index} could not join:`, error));
    await pause(300);
  }
  await Promise.all(bots.map((bot) => bot.afloat));
  const joining = { ...proxy.bytes };
  const started = Date.now();
  await pause(seconds * 1000);
  const elapsed = (Date.now() - started) / 1000;
  // Let fights already started finish before counting.
  await Promise.all(bots.map((bot) => bot.stop()));
  // Sailing is counted from when every boat is out; fishing from the start, as it always was.
  const bytes = boat
    ? { down: proxy.bytes.down - joining.down, up: proxy.bytes.up - joining.up }
    : { ...proxy.bytes };
  await proxy.close();
  return { tally: add(bots.map((bot) => bot.tally)), bytes, elapsed };
}

async function crowd(seconds: number, boats = false): Promise<void> {
  const { child, samples } = await startServer(boats ? 'boats' : undefined);
  try {
    const before = samples.length;
    const { tally, bytes, elapsed } = await play(20, seconds, 0, 0, boats);
    // While every boat is out, or, fishing, from the first player's joining on.
    const busy = boats ? samples.slice(-Math.floor(seconds / 5)) : samples.slice(before + 1);
    const most = (key: keyof Sample) => Math.max(...busy.map((sample) => sample[key]));
    const middle = (key: keyof Sample) => median(busy.map((sample) => sample[key]));
    console.log(`\n20 bots ${boats ? 'sailing ' : ''}for ${Math.round(elapsed)} s in one room`);
    console.log(
      `Server: processor ${middle('cpuPercent')}% typical, ${most('cpuPercent')}% at most; memory ${middle('rssMB')} MB, at most ${most('rssMB')} MB`,
    );
    console.log(
      `Busy: ${middle('busyPercent')}% of the time typical, ${most('busyPercent')}% at most`,
    );
    console.log(
      `Event loop delay (Windows timers tick every 15.6 ms, so read this loosely): ${middle('loopP50Ms')} ms typical, ${middle('loopP99Ms')} ms at the 99th percentile, ${most('loopMaxMs')} ms at worst`,
    );
    console.log(
      `Traffic: ${Math.round(bytes.down / 20 / elapsed / 100) / 10} kB/s down and ${Math.round(bytes.up / 20 / elapsed / 100) / 10} kB/s up per player`,
    );
    if (boats)
      console.log(
        `Sailed ${Math.round(tally.sailed / 20)} m a boat on average; put back by the room ${tally.corrected} times`,
      );
    else {
      report(tally);
      // The server says it with its next sample, once the last of them has left.
      await pause(11_000);
      console.log(
        `The watch for scripts flagged ${samples.at(-1)?.flagged ?? 0} of the 20; it needs 50 strikes of each before it says anything`,
      );
    }
  } finally {
    child.kill();
  }
}

/** Twenty stand-ins walk to and fro: what it costs the room to look where each of them may stand. */
async function walk(seconds: number, far: boolean): Promise<void> {
  const { child, samples } = await startServer('walk');
  const target = { host: '127.0.0.1', port: PORT };
  const proxy = await startDelayProxy({ target, oneWayMs: 0, jitterMs: 0 });
  try {
    const bots = Array.from(
      { length: 20 },
      (_, index) => new WalkBot(proxy.endpoint, index, run, far),
    );
    for (const bot of bots) await bot.start();
    await pause(6000);
    const before = samples.length;
    const down = proxy.bytes.down;
    for (const { tally } of bots) Object.assign(tally, { walked: 0, corrected: 0 });
    await pause(seconds * 1000);
    const busy = samples.slice(before);
    const most = (key: keyof Sample) => Math.max(...busy.map((sample) => sample[key]));
    const middle = (key: keyof Sample) => median(busy.map((sample) => sample[key]));
    const sum = (of: (bot: WalkBot) => number) => bots.reduce((all, bot) => all + of(bot), 0);
    console.log(
      `20 walking ${far ? 'all over the proving ground' : 'on the quay'} for ${seconds} s: busy ${middle('busyPercent')}% typical, ${most('busyPercent')}% at most; processor ${middle('cpuPercent')}%, at most ${most('cpuPercent')}%; memory at most ${most('rssMB')} MB; event loop ${middle('loopP99Ms')} ms at the 99th percentile, ${most('loopMaxMs')} ms at worst; ${Math.round((proxy.bytes.down - down) / 20 / seconds / 100) / 10} kB/s down each; ${Math.round(sum(({ tally }) => tally.walked) / 20)} m each, put back ${sum(({ tally }) => tally.corrected)} times`,
    );
    await Promise.all(bots.map((bot) => bot.stop()));
  } finally {
    await proxy.close();
    child.kill();
  }
}

/** What the room does by its clock, part by part, with twenty in it of whom most stand about the sea. */
async function clockwork(seconds: number): Promise<void> {
  const { child, samples, parts } = await startServer('parts');
  try {
    await play(20, seconds, 0, 0);
    const counted = parts.slice(-Math.max(1, Math.floor(seconds / 5) - 1));
    const names = counted[0]?.map(({ part }) => part) ?? [];
    const rows = names.map((name) => {
      const each = counted.flatMap((all) => all.filter(({ part }) => part === name));
      const average = (of: (one: Part) => number) =>
        each.reduce((sum, one) => sum + of(one), 0) / each.length;
      return {
        part: name,
        ms: average(({ ms }) => ms),
        calls: average(({ calls }) => calls),
        most: Math.max(...each.map(({ most }) => most)),
      };
    });
    console.log('\nWhat the room does by its clock, for each second, with 20 in it');
    console.table(
      rows
        .sort((a, b) => b.ms - a.ms)
        .map(({ part, ms, calls, most }) => ({
          part,
          'ms a second': ms.toFixed(3),
          'calls a second': calls.toFixed(1),
          'longest, ms': most.toFixed(1),
        })),
    );
    const all = rows.reduce((sum, { ms }) => sum + ms, 0);
    console.log(
      `Together ${all.toFixed(1)} ms of every second. The server was busy ${median(samples.slice(-counted.length).map(({ busyPercent }) => busyPercent))}% of the time.`,
    );
  } finally {
    child.kill();
  }
}

/** Twenty stand-ins fight the great boss in one room, each through a round trip of 100 ms. */
async function boss(count: number, foe: LoadBoss): Promise<void> {
  const { child, samples } = await startServer();
  const target = { host: '127.0.0.1', port: PORT };
  const proxy = await startDelayProxy({ target, oneWayMs: 50, jitterMs: 15 });
  try {
    const bots = Array.from(
      { length: count },
      (_, index) => new BossFightBot(proxy.endpoint, index, run, foe),
    );
    for (const bot of bots) await bot.start();
    const before = samples.length;
    const joining = { ...proxy.bytes };
    const started = Date.now();
    bots[0]?.call();
    await Promise.all(bots.map((bot) => bot.fight(600)));
    const elapsed = (Date.now() - started) / 1000;
    const busy = samples.slice(before + 1);
    const most = (key: keyof Sample) => Math.max(...busy.map((sample) => sample[key]));
    const middle = (key: keyof Sample) => median(busy.map((sample) => sample[key]));
    const each = (of: (tally: (typeof bots)[number]['tally']) => number) =>
      Math.round((bots.reduce((sum, { tally }) => sum + of(tally), 0) / count) * 10) / 10;
    const all = bots.filter(({ tally }) => tally.helped).length;
    console.log(
      `\n${count} bots fought ${foe === 'orrowen' ? 'Orrowen' : 'Ithmere'} in one room for ${Math.round(elapsed)} s`,
    );
    console.log(
      `${bots.filter(({ tally }) => tally.won).length} won, ${all} were paid, in ${each(({ seconds }) => seconds)} s; hits ${each(({ hits }) => hits)}, falls ${each(({ falls }) => falls)} and shards ${each(({ shards }) => shards)} each`,
    );
    console.log(
      `Lines the room set right ${each(({ fixed }) => fixed)} times each; put back on their way ${each(({ corrected }) => corrected)} times each`,
    );
    console.log(
      `Server: busy ${middle('busyPercent')}% of the time typical, ${most('busyPercent')}% at most; processor ${middle('cpuPercent')}%, at most ${most('cpuPercent')}%; memory at most ${most('rssMB')} MB; event loop ${middle('loopP99Ms')} ms at the 99th percentile`,
    );
    const rate = (bytes: number) => Math.round(bytes / count / elapsed / 100) / 10;
    console.log(
      `Traffic: ${rate(proxy.bytes.down - joining.down)} kB/s down and ${rate(proxy.bytes.up - joining.up)} kB/s up per player`,
    );
  } finally {
    await proxy.close();
    child.kill();
  }
}

/** Twenty stand-ins at Yawnshell in one room, each through a round trip of 100 ms. */
async function hunt(count: number): Promise<void> {
  const { child, samples } = await startServer();
  const target = { host: '127.0.0.1', port: PORT };
  const proxy = await startDelayProxy({ target, oneWayMs: 50, jitterMs: 15 });
  try {
    const bots = Array.from(
      { length: count },
      (_, index) => new HuntLoadBot(proxy.endpoint, index, run),
    );
    for (const bot of bots) await bot.start();
    const before = samples.length;
    const joining = { ...proxy.bytes };
    const started = Date.now();
    bots[0]?.call();
    await Promise.all(bots.map((bot) => bot.hunt(500)));
    const elapsed = (Date.now() - started) / 1000;
    const busy = samples.slice(before + 1);
    const most = (key: keyof Sample) => Math.max(...busy.map((sample) => sample[key]));
    const middle = (key: keyof Sample) => median(busy.map((sample) => sample[key]));
    const sum = (key: 'fish' | 'fixed' | 'refused' | 'coins' | 'xp') =>
      bots.reduce((total, { tally }) => total + tally[key], 0);
    const had = (part: string) => bots.filter(({ tally }) => tally.part === part).length;
    console.log(`\n${count} bots at Yawnshell in one room for ${Math.round(elapsed)} s`);
    console.log(
      `${had('lands')} landed one and ${sum('fish')} fish came, ${had('helped')} were paid for helping, ${had('gone')} for having been there; ${sum('coins')} coins and ${sum('xp')} XP besides the fish`,
    );
    console.log(
      `Lines the room set right ${sum('fixed')} times in all; turned down ${sum('refused')} times`,
    );
    console.log(
      `Server: busy ${middle('busyPercent')}% of the time typical, ${most('busyPercent')}% at most; processor ${middle('cpuPercent')}%, at most ${most('cpuPercent')}%; memory at most ${most('rssMB')} MB; event loop ${middle('loopP99Ms')} ms at the 99th percentile`,
    );
    const rate = (bytes: number) => Math.round(bytes / count / elapsed / 100) / 10;
    console.log(
      `Traffic: ${rate(proxy.bytes.down - joining.down)} kB/s down and ${rate(proxy.bytes.up - joining.up)} kB/s up per player`,
    );
  } finally {
    await proxy.close();
    child.kill();
  }
}

/** Round trips tried, in milliseconds: a good connection, a typical one, a poor phone, and worse. */
const DELAYS = [0, 100, 250, 500, 800, 1200];

async function slow(delays: readonly number[]): Promise<void> {
  const { child } = await startServer();
  try {
    console.log('\nThe reel on slow connections: 6 bots for 2 minutes at each round trip');
    console.log(
      'Round trip | Fights | Landed | Escaped | Lost as late | Bites missed | Hooked after | Joins retried',
    );
    for (const oneWay of delays) {
      const { tally } = await play(6, 120, oneWay, oneWay * 0.2);
      console.log(
        `${String(oneWay * 2).padStart(7)} ms | ${String(tally.fights).padStart(6)} | ${percent(tally.landed, tally.fights).padStart(6)} | ${percent(tally.escaped, tally.fights).padStart(7)} | ${percent(tally.late, tally.fights).padStart(12)} | ${`${tally.missed} of ${tally.bites}`.padStart(12)} | ${median(tally.hookSeconds).toFixed(2)} s | ${tally.joinRetries}`,
      );
    }
  } finally {
    child.kill();
  }
}

function report(tally: Tally): void {
  console.log(
    `Casts ${tally.casts} (refused ${tally.refused}), bites ${tally.bites} (missed ${tally.missed}), fights ${tally.fights}: landed ${tally.landed} (${percent(tally.landed, tally.fights)}), escaped ${tally.escaped}, lost as late ${tally.late}, still on the line at the end ${tally.fights - tally.landed - tally.escaped - tally.late}; chat lines ${tally.chats}; joins tried again ${tally.joinRetries}`,
  );
}

const mode = process.argv[2];
if (mode === 'slow')
  await slow(Number(process.argv[3]) > 0 ? [Number(process.argv[3]) / 2] : DELAYS);
else if (mode === 'boss') {
  const [foe, count] =
    process.argv[3] === 'orrowen' ? ['orrowen' as const, 4] : ['ithmere' as const, 3];
  await boss(Number(process.argv[count] ?? 20) || 20, foe);
} else if (mode === 'hunt') await hunt(Number(process.argv[3] ?? 20) || 20);
else if (mode === 'walk') {
  await walk(Number(process.argv[3] ?? 60) || 60, false);
  await walk(Number(process.argv[3] ?? 60) || 60, true);
} else if (mode === 'parts') await clockwork(Number(process.argv[3] ?? 60) || 60);
else if (mode === 'many') await many(Number(process.argv[3] ?? 30) || 30);
else if (mode === 'boats') await crowd(Number(process.argv[3] ?? 60) || 60, true);
else await crowd(Number(mode ?? 300) || 300);
process.exit(0);
