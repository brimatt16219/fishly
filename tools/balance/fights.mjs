// Reel fights, played by a stand-in player, each kind once and no more often than it needs.
//
// A fight is decided by how the fish fights, by the rod's Control and Calm and by what the
// gear does at the reel. Luck, lure, weight and price have no part in it, so most rods with
// most baits share their fights, and two fish that fight alike share theirs. Every kind of
// fight is therefore played once for a whole run and kept.
//
// Playing is the only thing in the balance scripts that is left to chance; the rest is
// worked out exactly (`play.mjs`). So how sure a number is follows from the spread of the
// fights behind it, and `playUntilSure` plays more of just those that a number hangs on.
// It does so in worker threads, on no more than half of the computer's processors.

import { availableParallelism } from 'node:os';
import { isMainThread, parentPort, Worker } from 'node:worker_threads';
import { CONTENT } from '../../packages/content/src/secret.ts';
import { startFight } from '../../packages/shared/src/fight.ts';
import { movementLeft } from '../../packages/shared/src/fishPath.ts';
import { barWidth, NO_HELP } from '../../packages/shared/src/reel.ts';
import { playReel, playWithoutSteering } from '../../packages/shared/src/reelBot.ts';

/** Fights to begin with, from which the spread is judged, and the most of one kind. */
const LEAST = 48;
const MOST = 4000;
/** Another number here plays other fights, to see whether the numbers are as sure as they say. */
const SEEDS = Number(process.env.SEEDS ?? 0) * 10_000_000;
/** Fights sent to a worker at a time. */
const BATCH = 250;
const WORKERS = Math.max(
  1,
  Math.min(Number(process.env.WORKERS ?? 99), Math.floor(availableParallelism() / 2)),
);

const newSums = () => ({
  fights: 0,
  landed: 0,
  clean: 0,
  frosted: 0,
  pocketed: 0,
  seconds: 0,
  ls: 0,
  cs: 0,
  ss: 0,
});

/**
 * Plays fights `from` to `from + count` of a kind. `hands` is how late the player sees the
 * fish, or that they never steer. Each fish has seeds of its own, the same with every rod:
 * so what is said of two fish is not wrong in the same way, and two rods are compared over
 * the very same fights.
 */
function playSome({ fishId, first, stats, help, hands }, from, count) {
  const sums = newSums();
  for (let number = from; number < from + count; number++) {
    const { setup, path } = startFight(CONTENT, fishId, stats, first + number, help);
    const { outcome, clean, seconds, frosted, pocketed } =
      typeof hands === 'number'
        ? playReel(setup, path, hands)
        : playWithoutSteering(setup, path, hands === 'held');
    const landed = outcome === 'landed';
    sums.fights++;
    sums.seconds += seconds;
    sums.ss += seconds * seconds;
    if (landed) sums.landed++;
    if (landed) sums.ls += seconds;
    if (clean) sums.clean++;
    if (frosted) sums.frosted++;
    if (pocketed) sums.pocketed++;
    if (clean) sums.cs += seconds;
  }
  return sums;
}

if (!isMainThread) {
  parentPort.on('message', ({ kind, from, count }) => {
    parentPort.postMessage(playSome(kind, from, count));
  });
}

// ---------------------------------------------------------------------------
// The kinds of fight met so far in this run.

const kinds = new Map();
const fightIds = new Map();
/** Fish that fight alike have the same id here. */
const fightId = (() => {
  const seen = new Map();
  return (fishId) => {
    if (!fightIds.has(fishId)) {
      const said = JSON.stringify(CONTENT.secrets[fishId].fight);
      if (!seen.has(said)) seen.set(said, seen.size);
      fightIds.set(fishId, seen.get(said));
    }
    return fightIds.get(fishId);
  };
})();

/** What of the gear a fight is decided by. Worked out once for a cast's gear and used for every fish. */
export function heldAs(stats, help = { reel: NO_HELP, path: {} }) {
  const { reel, path } = help;
  return {
    stats: { control: stats.control, calm: stats.calm },
    help: { reel, path },
    said: `${barWidth(stats.control, CONTENT.reel)} ${movementLeft(stats.calm, CONTENT.fight)} ${JSON.stringify([reel, path])}`,
  };
}

/** The kind of fight a fish gives a player with this gear. */
export function kindOf(fishId, held, hands) {
  const key = `${fightId(fishId)} ${hands} ${held.said}`;
  if (!kinds.has(key)) {
    const { stats, help } = held;
    const first = SEEDS + fightId(fishId) * 10_000;
    kinds.set(key, { fishId, first, stats, help, hands, sums: newSums(), wanted: 0 });
  }
  return kinds.get(key);
}

function add(kind, sums) {
  for (const name of Object.keys(sums)) kind.sums[name] += sums[name];
}

/** The averages of a kind of fight, playing it here if nobody has yet. */
export function averagesOf(kind) {
  if (kind.sums.fights === 0) add(kind, playSome(kind, 0, LEAST));
  const { fights, landed, clean, seconds, frosted, pocketed } = kind.sums;
  return {
    landed: landed / fights,
    clean: clean / fights,
    seconds: seconds / fights,
    frosted: frosted / fights,
    pocketed: pocketed / fights,
  };
}

/** How far one fight strays, squared, in `landed × a + clean × b + seconds × c`. */
export function spreadOf(kind, a, b, c) {
  averagesOf(kind);
  const { fights: n, landed, clean, seconds, ls, cs, ss } = kind.sums;
  // Whoever is clean has landed, so that together they are as often as clean alone.
  const squares = a * a * landed + b * b * clean + c * c * ss;
  const mixed = 2 * (a * b * clean + a * c * ls + b * c * cs);
  const mean = (a * landed + b * clean + c * seconds) / n;
  return Math.max(0, ((squares + mixed) / n - mean * mean) * (n / Math.max(1, n - 1)));
}

let pool;
/** Plays what each kind still wants, in worker threads. */
async function playWanted(all) {
  const jobs = [];
  for (const kind of all) {
    for (let from = kind.sums.fights; from < kind.wanted; from += BATCH) {
      jobs.push({ kind, from, count: Math.min(BATCH, kind.wanted - from) });
    }
  }
  if (jobs.length === 0) return;
  if (!pool) {
    pool = Array.from({ length: WORKERS }, () => new Worker(new URL(import.meta.url)));
  }
  await Promise.all(pool.map((worker) => work(worker, jobs)));
}

/** Has one worker play from the front of the list until it is empty. */
function work(worker, jobs) {
  return new Promise((resolve, reject) => {
    let job;
    const give = () => {
      job = jobs.shift();
      if (!job) {
        worker.off('message', done);
        worker.off('error', reject);
        // An idle worker does not keep the script from ending.
        worker.unref();
        resolve();
        return;
      }
      const { sums, wanted, ...kind } = job.kind;
      worker.postMessage({ kind, from: job.from, count: job.count });
    };
    const done = (sums) => {
      add(job.kind, sums);
      give();
    };
    worker.ref();
    worker.on('message', done);
    worker.on('error', reject);
    give();
  });
}

/** Plays each of these kinds of fight at least so often. */
export async function playAtLeast(all, fights = LEAST) {
  for (const kind of all) kind.wanted = Math.max(kind.wanted, fights);
  await playWanted(new Set(all));
}

/**
 * Plays on until every number is as sure as `sure` says: twice its standard error, as a share
 * of it. `numbers` gives, for each number, the fights it hangs on with how much of it one
 * fight moves: `{ kind, a, b, c }` for landed, clean and seconds, all as shares of the number.
 */
export async function playUntilSure(numbers, sure) {
  const all = new Set(numbers.flatMap((parts) => parts.map(({ kind }) => kind)));
  for (let round = 0; round < 4; round++) {
    let more = false;
    for (const parts of numbers) {
      const strays = parts.map(({ kind, a, b, c }) => Math.sqrt(spreadOf(kind, a, b, c)));
      const allowed = (sure / 2) ** 2;
      const times = errorOf(parts) / allowed;
      if (times <= 1) continue;
      // Shared out so that the fewest fights do it: the more a kind strays, the more of it.
      const whole = strays.reduce((sum, stray) => sum + stray, 0);
      const apart = parts.reduce((sum, { kind }, i) => sum + strays[i] ** 2 / kind.sums.fights, 0);
      parts.forEach(({ kind }, i) => {
        const wanted = Math.min(MOST, Math.ceil((1.1 * times * strays[i] * whole) / apart));
        if (wanted <= Math.max(kind.wanted, kind.sums.fights)) return;
        kind.wanted = wanted;
        more = true;
      });
    }
    if (!more) return;
    await playWanted(all);
  }
}

/**
 * The standard error of a number, squared. Fights of one fish under a calm sky and a wild
 * one have the same seeds and stray together, so theirs add up before they are squared.
 */
function errorOf(parts) {
  const each = new Map();
  for (const { kind, a, b, c } of parts) {
    const error = Math.sqrt(spreadOf(kind, a, b, c) / kind.sums.fights);
    each.set(kind.first, (each.get(kind.first) ?? 0) + error);
  }
  return [...each.values()].reduce((sum, error) => sum + error ** 2, 0);
}

/** What twice the standard error of a number comes to, as a share of it. */
export const sureness = (parts) => 2 * Math.sqrt(errorOf(parts));

/** How many fights have been played, for whoever wonders where the time went. */
export const fightsPlayed = () =>
  [...kinds.values()].reduce((sum, { sums }) => sum + sums.fights, 0);
