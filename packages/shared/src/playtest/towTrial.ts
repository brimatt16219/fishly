import type { Boat, TowRules, TowWay } from '@fishly/content';
import { createRandom } from '../random.ts';
import type { Pose } from '../sail.ts';
import type { PlaytestMessage } from './messages.ts';
import { TowBot } from './towBot.ts';
import { type TowEnd, TowFight } from './towFight.ts';
import { TowPage } from './towPage.ts';

/** One boat of a tow played without a screen. */
export interface TrialCrew {
  boat: Boat;
  /** Seconds that word takes each way. */
  delay?: number;
  careless?: number;
  /** Its page stops saying anything after so many seconds. */
  silentFrom?: number;
  /** Holds whatever the thing does, and never touches its wheel. */
  holdsOn?: boolean;
  stiff?: boolean;
}

export interface TrialResult {
  end: TowEnd | undefined;
  seconds: number;
  strength: number;
  tallies: { struck: number; parted: number; work: number }[];
  /** Marks that were struck at any boat. */
  marks: number;
  /** The most by which a page's own strain at a moment ever differed from the room's for it. */
  strainOff: number;
  /** The nearest two hulls' middles ever came, and the fastest a boat went. */
  nearest: number;
  fastest: number;
  /** The share of the time in which each boat's line held. */
  on: number[];
}

/**
 * Plays a whole tow with boats that steer themselves, each behind a delay of
 * its own, at 30 frames a second: for the tests, and for the table in
 * `docs/playtests/tow-and-pull.md`.
 */
export function playTow(
  rules: TowRules,
  way: TowWay,
  crews: readonly TrialCrew[],
  seed: number,
  most = 330,
): TrialResult {
  const frame = 1 / 30;
  const random = createRandom(seed);
  const fight = new TowFight(rules, way, { x: 0, z: 0 }, crews.length, seed, 0, {
    x: 0,
    z: 26,
    facing: 1.5,
  });
  // The pages' clocks have nothing to do with the room's.
  const pages = crews.map((crew, i) => {
    const id = `boat-${i}`;
    const at: Pose = { x: (i - (crews.length - 1) / 2) * 12, z: 0, facing: 0 };
    fight.join(id, crew.boat, at, 0);
    fight.board(id, id);
    const page = new TowPage(rules, way, id, id);
    const bot = new TowBot(page, crew.boat, at, random, crew.careless ?? 0.4);
    bot.isStiff = crew.stiff ?? false;
    return { id, crew, page, bot, ahead: 100 * (i + 1) };
  });
  const due: { at: number; run: () => void }[] = [];
  const post = (at: number, run: () => void): void => {
    due.push({ at, run });
  };
  const tell = (message: PlaytestMessage): void => {
    for (const { crew, page, ahead } of pages) {
      const at = message.now + (crew.delay ?? 0);
      post(at, () => page.hear(message, at + ahead));
    }
  };
  tell({ now: 0, type: 'tow', way, boat: '', stretches: fight.course.all as never, marks: [] });
  let strainOff = 0;
  let marks = 0;
  let nearest = Number.POSITIVE_INFINITY;
  let fastest = 0;
  const on = crews.map(() => 0);
  let frames = 0;
  let now = 0;
  let told = 0;
  for (; now < most && !fight.end; now += frame) {
    frames++;
    due.sort((a, b) => a.at - b.at);
    while (due[0] && due[0].at <= now) due.shift()?.run();
    pages.forEach(({ id, crew, page, bot, ahead }, i) => {
      if (!page.clock.isSet) return;
      const others = pages
        .filter((other) => other.id !== id)
        .map(({ crew: { boat }, bot: { sailing } }) => ({ boat, at: sailing }));
      bot.step(now + ahead, frame, others);
      if (crew.holdsOn) bot.held = true;
      for (const { at } of others) {
        nearest = Math.min(nearest, Math.hypot(at.x - bot.sailing.x, at.z - bot.sailing.z));
      }
      fastest = Math.max(fastest, Math.hypot(bot.sailing.vx, bot.sailing.vz));
      if (page.line?.on) on[i] = (on[i] ?? 0) + 1;
      if (crew.silentFrom !== undefined && now > crew.silentFrom) return;
      // Ten times a second, as pages do.
      if (frames % 3 !== 0) return;
      const { x, z, facing } = bot.sailing;
      const said = { t: page.clock.at(now + ahead), held: bot.held, backs: bot.backs };
      const arrives = now + (crew.delay ?? 0);
      const throws = bot.wantsLine && frames % 15 === 0 && now > 2;
      post(arrives, () => {
        fight.sailed(id, { x, z, facing }, said.t, arrives);
        fight.hand(id, said, arrives);
        if (throws) fight.throw(id, arrives);
      });
    });
    for (const event of fight.tick(now)) {
      if (event.type === 'way') tell({ now, type: 'way', stretches: event.stretches });
      else if (event.type === 'marks') {
        marks += event.marks.length;
        tell({ now, type: 'marks', marks: event.marks });
      }
    }
    if (now - told >= 0.2) {
      told = now;
      const view = fight.view();
      tell({ now, type: 'lines', ...view });
      for (const { id, page } of pages) {
        const hand = view.hands.find((one) => one.id === id);
        const known = page.hand;
        if (way !== 'swing' || !hand?.on || !known?.on) continue;
        const then = page.strain.valueAt(view.at);
        if (then !== undefined) strainOff = Math.max(strainOff, Math.abs(then - hand.strain));
      }
    }
  }
  return {
    end: fight.end,
    seconds: Math.round(now - (fight.begun ?? 0)),
    strength: fight.strength / fight.whole,
    tallies: pages.map(({ id }) => fight.tally(id) ?? { struck: 0, parted: 0, work: 0 }),
    marks,
    strainOff,
    nearest,
    fastest,
    on: on.map((count) => count / Math.max(1, frames)),
  };
}
