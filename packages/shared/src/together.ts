import type { CompanyRules } from '@fishly/content';
import type { QuestRecord } from './quests.ts';

/**
 * What two or more do together (`packages/content/src/together.ts`): how much of it a
 * player has done, the ball on the beach and the castle of sand. The room decides by it,
 * and the page draws by it.
 */

/**
 * Kept as one more quest without an end. `found` is what is done. `count` is the seconds
 * sat in company and a thousand for each thing done: it is saved only when it has grown.
 */
export const TOGETHER_RECORD = 'together';
const FOR_EACH = 1000;

export const togetherCount = (seconds: number, done: number): number =>
  Math.floor(seconds) + FOR_EACH * done;

export const TOGETHER_DEEDS = ['bench', 'raft', 'rope', 'wave'] as const;
export type TogetherDeed = (typeof TOGETHER_DEEDS)[number];

export interface TogetherDone {
  seconds: number;
  done: readonly TogetherDeed[];
}

export function togetherOf(quests: readonly QuestRecord[] | undefined): TogetherDone {
  const record = quests?.find(({ quest }) => quest === TOGETHER_RECORD);
  return {
    seconds: Math.max(0, record?.count ?? 0) % FOR_EACH,
    done: TOGETHER_DEEDS.filter((deed) => record?.found.includes(deed)),
  };
}

/** Whether somebody has done what a thing is earned by: the errands are two. */
export function didTogether(
  done: readonly string[],
  did: 'bench' | 'raft' | 'errands',
): { have: number; need: number } {
  const wanted = did === 'errands' ? ['rope', 'wave'] : [did];
  return { have: wanted.filter((one) => done.includes(one)).length, need: wanted.length };
}

/** Whether it is night on the late bench. */
export const benchHour = ({ bench }: CompanyRules, hour: number): boolean =>
  hour >= bench.from || hour < bench.to;

/** Which of them sit in enough company: `people` of them, each near enough to that one. */
export function inCompany<Of extends { x: number; z: number }>(
  sitting: readonly Of[],
  { people, near }: CompanyRules['raft'],
): Of[] {
  return sitting.filter(
    (one) =>
      sitting.filter((other) => Math.hypot(other.x - one.x, other.z - one.z) <= near).length >=
      people,
  );
}

// ---------------------------------------------------------------- the ball

interface Spot {
  x: number;
  z: number;
}

/** The ball as it is: lying, or on its way from one spot to another. Times are the room's seconds. */
export interface BallState {
  from: Spot;
  to: Spot;
  /** When it was knocked up, and for how long it is in the air. 0 when it lies at `to`. */
  at: number;
  flight: number;
  touches: number;
  /** Who touched it last. */
  last: string;
}

export const ballAtRest = (spot: Spot): BallState => ({
  from: spot,
  to: spot,
  at: 0,
  flight: 0,
  touches: 0,
  last: '',
});

export type BallProblem = 'far' | 'early' | 'twice';

/** Why somebody who stands here cannot knock it up now, if they cannot. */
export function ballProblem(
  { ball }: CompanyRules,
  state: BallState,
  by: { id: string } & Spot,
  now: number,
  slack = 0,
): BallProblem | undefined {
  if (Math.hypot(by.x - state.to.x, by.z - state.to.z) > ball.reach + slack) return 'far';
  if (state.flight === 0) return undefined;
  // Alone one could keep it up for ever. It takes two.
  if (state.last === by.id) return 'twice';
  return now < state.at + state.flight - ball.early ? 'early' : undefined;
}

/** Whether nobody was there in time, and it lies in the sand. */
export const ballFell = ({ ball }: CompanyRules, state: BallState, now: number): boolean =>
  state.flight > 0 && now > state.at + state.flight + ball.late;

/** Knocked up: towards one of the others, a little beside them, or anywhere on the sand. */
export function knockBall(
  { ball }: CompanyRules,
  state: BallState,
  by: string,
  others: readonly Spot[],
  now: number,
  draw: () => number,
): BallState {
  const near = others[Math.min(others.length - 1, Math.floor(draw() * others.length))];
  const spread = near ? 2.6 : ball.radius;
  const middle = near ?? ball;
  let x = middle.x + (draw() * 2 - 1) * spread - ball.x;
  let z = middle.z + (draw() * 2 - 1) * spread - ball.z;
  const out = Math.hypot(x, z);
  if (out > ball.radius) {
    x *= ball.radius / out;
    z *= ball.radius / out;
  }
  return {
    from: state.to,
    to: { x: ball.x + x, z: ball.z + z },
    at: now,
    flight: Math.max(ball.least, ball.flight - ball.quicker * state.touches),
    touches: state.touches + 1,
    last: by,
  };
}

/** How high the ball is over the sand, `share` of the way through its flight, in metres. */
export const ballHeight = (flight: number, share: number): number => {
  const t = Math.min(1, Math.max(0, share));
  // From the hands to the hands again.
  return 1.3 + flight * flight * 1.1 * t * (1 - t) * 1.6;
};

// ---------------------------------------------------------------- the castle

/** A castle to build after: the heights of its towers, never all the same. */
export function planCastle({ castle }: CompanyRules, draw: () => number): number[] {
  const towers = Array.from({ length: castle.towers }, () =>
    Math.min(castle.highest, 1 + Math.floor(draw() * castle.highest)),
  );
  if (towers.every((tall) => tall === towers[0])) {
    towers[0] = towers[0] === castle.highest ? 1 : castle.highest;
  }
  return towers;
}

export const rightTowers = (plan: readonly number[], built: readonly number[]): number =>
  plan.filter((tall, i) => built[i] === tall).length;

// ---------------------------------------------------------------- what is said

export type TogetherRequest =
  /** Knocks the ball up. */
  | { type: 'ball' }
  /** Asks to see a castle; then builds what they remember of it. */
  | { type: 'look' }
  | { type: 'build'; towers: number[] };

export type TogetherMessage =
  | {
      type: 'done';
      done: TogetherDeed[];
      seconds: number;
      /** What was done just now, and with whom. */
      now?: TogetherDeed;
      with?: string;
    }
  /** The ball, `passed` seconds after it was knocked up. `fell`: it came down after so many touches. */
  | { type: 'ball'; ball: BallState; passed: number; best: number; fell?: number }
  /** The ball could not be knocked up. */
  | { type: 'missed'; problem: BallProblem }
  /** What to build, to be seen for so long. */
  | { type: 'plan'; towers: number[]; seconds: number }
  /** How many towers were right, for whoever built. */
  | { type: 'built'; right: number; plan: number[] }
  /** The castle on the beach, for everybody, or none. */
  | { type: 'castle'; towers: number[]; by: string };

export function readTogetherRequest(
  value: unknown,
  { castle }: CompanyRules,
): TogetherRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, towers } = value as Record<string, unknown>;
  if (type === 'ball' || type === 'look') return { type };
  if (type !== 'build' || !Array.isArray(towers) || towers.length !== castle.towers)
    return undefined;
  const isTall = (one: unknown): one is number =>
    typeof one === 'number' && Number.isInteger(one) && one >= 0 && one <= castle.highest;
  return towers.every(isTall) ? { type, towers: [...towers] } : undefined;
}
