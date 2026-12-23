import type { Content } from '@fishly/content/secret';
import {
  dealWeek,
  prizeParts,
  scarcest,
  streamSeed,
  swapTask,
  type WeekEvent,
  type WeekPlayer,
  type WeekPrize,
  type WeekProblem,
  type WeekTask,
  type WeekView,
  weekAfter,
  weekAt,
} from '@fishly/shared';
import type { SavedTask, SavedWeek } from '../db/PlayerStore.ts';

/** What the room must know of a player when a prize is due. */
export interface PrizeFor {
  level: number;
  who: WeekPlayer;
  /** What is in their pouch. */
  held: ReadonlyMap<string, number>;
}

/** Jobs that moved on: what to save, and what those that are done bring. */
export interface WeekStep {
  week: number;
  tasks: (SavedTask & { slot: number })[];
  /** The jobs this finished, and how many of the week are done with each. */
  done: { task: WeekTask; done: number; prize?: WeekPrize }[];
  coins: number;
  xp: number;
  prizes?: number;
  card: boolean;
}

/**
 * One player's Tide Table. It counts what the room tells it they did and says what that
 * brings; the room pays and saves it.
 */
export class Week {
  private readonly content: Content;
  private saved: SavedWeek | null;
  /** Full tables in all. */
  cards: number;

  constructor(content: Content, saved: SavedWeek | null = null, cards = 0) {
    this.content = content;
    this.saved = saved;
    this.cards = cards;
  }

  /** The number of the week whose table is out, or 0. */
  get current(): number {
    return this.saved?.week ?? 0;
  }

  /** Whether this week's table is still to be dealt to a player of this level. A clock set back never deals a week again. */
  isDue(now: number, level: number): boolean {
    if (level < this.content.week.level) return false;
    return !this.saved || this.saved.week < weekAt(now).week;
  }

  /** A new table. What was half done of the last is gone, and what was paid stays. */
  deal(now: number, who: WeekPlayer, seed: number): { week: number; tasks: WeekTask[] } {
    const { week } = weekAt(now);
    const tasks = dealWeek(this.content.week, who, seed);
    this.saved = {
      week,
      swaps: 0,
      prizes: 0,
      tasks: tasks.map((task) => ({ ...task, count: 0, seen: [] })),
    };
    return { week, tasks };
  }

  /** This week's table, or nothing until it is dealt. */
  view(now: number): WeekView | undefined {
    const { saved, cards } = this;
    if (!saved || saved.week < weekAt(now).week) return undefined;
    return {
      secondsLeft: weekAt(now).secondsLeft,
      swapsLeft: Math.max(0, this.content.week.swaps - saved.swaps),
      tasks: saved.tasks.map(({ seen: _seen, ...task }) => task),
      cards,
    };
  }

  /** Puts another job in the place of one. `kindId` is the one the player saw there. */
  swap(
    slot: number,
    kindId: string,
    who: WeekPlayer,
    seed: number,
  ): { ok: true; week: number; task: WeekTask } | { ok: false; problem: WeekProblem } {
    const { saved } = this;
    const { week: rules } = this.content;
    const task = saved?.tasks[slot];
    if (!saved || !task) return { ok: false, problem: 'unknown' };
    if (task.kindId !== kindId) return { ok: false, problem: 'changed' };
    if (task.count >= task.goal) return { ok: false, problem: 'done' };
    if (saved.swaps >= rules.swaps) return { ok: false, problem: 'swaps' };
    const other = swapTask(rules, who, saved.tasks, slot, seed);
    if (!other) return { ok: false, problem: 'none' };
    saved.swaps++;
    saved.tasks[slot] = { ...other, count: 0, seen: [] };
    return { ok: true, week: saved.week, task: other };
  }

  /** Something the player did. Gives what moved on, if anything did. */
  happened(event: WeekEvent, prizeFor: () => PrizeFor, seed: number): WeekStep | undefined {
    const { saved } = this;
    const { week: rules } = this.content;
    if (!saved) return undefined;
    const step: WeekStep = {
      week: saved.week,
      tasks: [],
      done: [],
      coins: 0,
      xp: 0,
      card: false,
    };
    const rarityOf = (fishId: string): string | undefined =>
      this.content.fish.find(({ id }) => id === fishId)?.rarity;
    for (const [slot, task] of saved.tasks.entries()) {
      // A kind that has left the game stays as it is.
      const kind = rules.kinds.find(({ id }) => id === task.kindId);
      const next = kind && weekAfter(kind, task, task, event, rarityOf);
      if (!next) continue;
      const moved = { ...task, count: next.count, seen: [...next.seen] };
      saved.tasks[slot] = moved;
      step.tasks.push({ ...moved, slot });
      if (moved.count < moved.goal) continue;
      step.coins += moved.coins;
      step.xp += moved.xp;
      const done = saved.tasks.filter(({ count, goal }) => count >= goal).length;
      const prize = this.prizeAt(done, prizeFor, streamSeed(seed, `prize ${done}`));
      if (prize) step.prizes = saved.prizes;
      if (prize?.card) step.card = true;
      const { kindId, about, goal, coins, xp } = moved;
      step.done.push({ task: { kindId, about, goal, coins, xp }, done, ...(prize && { prize }) });
    }
    return step.tasks.length > 0 ? step : undefined;
  }

  /** The prize for so many jobs done, if it is one that brings something and was not given yet. */
  private prizeAt(done: number, prizeFor: () => PrizeFor, seed: number): WeekPrize | undefined {
    const { saved, content } = this;
    const { week: rules, parts, stock: stockRules, baits } = content;
    const index = rules.prizes.findIndex(({ tasks }) => tasks === done);
    const rule = rules.prizes[index];
    if (!saved || !rule || saved.prizes > index) return undefined;
    saved.prizes = index + 1;
    const { level, who, held } = prizeFor();
    const prize: WeekPrize = {};
    if (rule.bait) prize.bait = baitWorth(baits, rule.bait, level, seed);
    const stock: Record<string, number> = {};
    if (rule.relic && level >= rule.relic.level) stock[rule.relic.id] = 1;
    if (rule.parts && rule.card) {
      const id = scarcest(parts, stockRules, held);
      if (id) stock[id] = rule.parts;
    } else if (rule.parts) {
      for (const [id, count] of Object.entries(
        prizeParts(parts, stockRules, who, rule.parts, seed),
      )) {
        stock[id] = (stock[id] ?? 0) + count;
      }
    }
    if (Object.keys(stock).length > 0) prize.stock = stock;
    if (rule.card) {
      prize.card = true;
      this.cards++;
    }
    return prize;
  }
}

/** Pieces of one bait worth so many coins, of a kind the player's level can buy. */
function baitWorth(
  baits: Content['baits'],
  coins: number,
  level: number,
  seed: number,
): Record<string, number> {
  const open = baits.filter(
    ({ level: from, price }) => from <= level && price > 0 && price <= coins,
  );
  const one = open[streamSeed(seed, 'bait') % Math.max(1, open.length)];
  return one ? { [one.id]: Math.floor(coins / one.price) } : {};
}
