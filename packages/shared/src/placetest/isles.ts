import type { IsleDisc, SkyRules, SkyWay } from '@fishly/content';
import {
  type PlaceNews,
  type PlaceRequest,
  type PlaceRun,
  type PlaceView,
  type Someone,
  STAND_IN,
  type StandsAt,
  smooth,
} from './messages.ts';

/**
 * Isles on lines, for the Dangles. A cloud holds each by a line that swings.
 * Tug in time with it and the cloud thinks that it has a bite: the whole isle
 * goes up one height, with everybody on it, and hangs there for a while.
 * Bridges hold only between isles that hang level, and the water of a higher
 * one falls into the pond of a lower one.
 */

/** Where an isle hangs: it is on its way from one height to another, or was. */
export interface Hang {
  from: number;
  to: number;
  /** When it sets out, which is told before, and why. */
  at: number;
  /** When the cloud loses interest and lets it down again. */
  until?: number;
}

export interface IslesView {
  test: 'isles';
  way: SkyWay;
  hangs: Readonly<Record<string, Hang>>;
  /** When the lines began to swing: they are at the end of it at every whole swing from there. */
  swung: number;
  /** What has been tugged at each post, from 0 to 1, and as of when, with how many hands on it. */
  tugged: Readonly<Record<string, { share: number; at: number; hands: number }>>;
  /** What has been done of the three things that there are to do. */
  done: { rose: boolean; crossed: boolean; fell: boolean };
  alone: boolean;
}

/** The first camera looks from a corner: what is right and away for it, in the world. */
const DIAGONAL = Math.SQRT1_2;
export const fromView = (right: number, away: number): { x: number; z: number } => ({
  x: (right - away) * DIAGONAL,
  z: (-right - away) * DIAGONAL,
});

export const isleOf = (rules: SkyRules, id: string): IsleDisc | undefined =>
  rules.isles.find((isle) => isle.id === id);

/** How high an isle hangs at a moment, in heights. */
export function hangsAt(
  rules: SkyRules,
  isle: IsleDisc,
  hang: Hang | undefined,
  now: number,
): number {
  if (isle.fixed !== undefined) return isle.fixed;
  if (!hang) return 0;
  return hang.from + (hang.to - hang.from) * smooth((now - hang.at) / rules.rises);
}

export interface Bridge {
  id: string;
  a: IsleDisc;
  b: IsleDisc;
  from: { x: number; z: number };
  to: { x: number; z: number };
  isStair: boolean;
}

/** Every bridge there can be, from rim to rim. */
export function bridgesOf(rules: SkyRules): Bridge[] {
  return rules.bridges.flatMap(({ a: aId, b: bId, aside = 0, stair }) => {
    const [a, b] = [isleOf(rules, aId), isleOf(rules, bId)];
    if (!a || !b) return [];
    const [right, away] = [b.right - a.right, b.away - a.away];
    const far = Math.hypot(right, away);
    const [ur, ua] = [right / far, away / far];
    const end = (isle: IsleDisc, along: number) => {
      const reach = Math.sqrt(isle.radius * isle.radius - aside * aside) - 0.5;
      return fromView(
        isle.right + ur * reach * along - ua * aside,
        isle.away + ua * reach * along + ur * aside,
      );
    };
    return [
      { id: `${aId}|${bId}`, a, b, from: end(a, 1), to: end(b, -1), isStair: stair === true },
    ];
  });
}

export type Heights = (id: string) => { height: number; isStill: boolean };

export const heightsOf =
  (rules: SkyRules, hangs: IslesView['hangs'], now: number): Heights =>
  (id) => {
    const isle = isleOf(rules, id);
    if (!isle) return { height: 0, isStill: true };
    const hang = hangs[id];
    const isStill = !hang || now < hang.at || now >= hang.at + rules.rises;
    return { height: hangsAt(rules, isle, hang, now), isStill };
  };

/** Whether a bridge holds: both ends still, and level unless it is a stair. */
export function isBridgeOpen(bridge: Bridge, heights: Heights): boolean {
  if (bridge.isStair) return true;
  const [a, b] = [heights(bridge.a.id), heights(bridge.b.id)];
  return a.isStill && b.isStill && Math.abs(a.height - b.height) < 0.01;
}

const EDGE = 0.45;

/** Where on a bridge a spot is: metres along it and to the side. */
function along({ from, to }: Bridge, at: { x: number; z: number }) {
  const [dx, dz] = [to.x - from.x, to.z - from.z];
  const long = Math.hypot(dx, dz);
  const [ux, uz] = [dx / long, dz / long];
  const [px, pz] = [at.x - from.x, at.z - from.z];
  return { gone: px * ux + pz * uz, aside: px * uz - pz * ux, long, ux, uz };
}

const isOn = (isle: IsleDisc, at: { x: number; z: number }): boolean => {
  const middle = fromView(isle.right, isle.away);
  return Math.hypot(at.x - middle.x, at.z - middle.z) <= isle.radius - EDGE;
};

/** A step on foot. Edges stop whoever comes to them, so that nobody can fall. */
export function islesStep(
  rules: SkyRules,
  bridges: readonly Bridge[],
  heights: Heights,
  at: { on: string; x: number; z: number },
  to: { x: number; z: number },
): { on: string; x: number; z: number } {
  const bridge = bridges.find(({ id }) => id === at.on);
  if (bridge) {
    for (const end of [bridge.a, bridge.b]) if (isOn(end, to)) return { on: end.id, ...to };
    // Along its edge, whichever way they push: keys know eight ways only, and a bridge may lie in another.
    const { gone, aside, long, ux, uz } = along(bridge, to);
    const most = rules.bridge / 2 - 0.25;
    const side = Math.max(-most, Math.min(most, aside));
    const far = Math.max(-0.6, Math.min(long + 0.6, gone));
    return {
      on: bridge.id,
      x: bridge.from.x + ux * far + uz * side,
      z: bridge.from.z + uz * far - ux * side,
    };
  }
  for (const spot of [to, { x: to.x, z: at.z }, { x: at.x, z: to.z }]) {
    const isle = isleOf(rules, at.on);
    if (isle && isOn(isle, spot)) return { on: isle.id, ...spot };
    const way = bridges.find((one) => {
      if ((one.a.id !== at.on && one.b.id !== at.on) || !isBridgeOpen(one, heights)) return false;
      const { gone, aside, long } = along(one, spot);
      return gone > -0.6 && gone < long + 0.6 && Math.abs(aside) <= rules.bridge / 2 - 0.1;
    });
    if (way) return { on: way.id, ...spot };
  }
  // Along the rim of a round isle, instead of standing still at it.
  const isle = isleOf(rules, at.on);
  if (isle) {
    const middle = fromView(isle.right, isle.away);
    const [dx, dz] = [to.x - middle.x, to.z - middle.z];
    const share = (isle.radius - EDGE) / Math.max(0.01, Math.hypot(dx, dz));
    if (share < 1) return { on: at.on, x: middle.x + dx * share, z: middle.z + dz * share };
  }
  return { ...at };
}

/** How high somebody stands, in heights: that of the isle, or along a stair between two. */
export function standsUp(
  bridges: readonly Bridge[],
  heights: Heights,
  at: { on: string; x: number; z: number },
): number {
  const bridge = bridges.find(({ id }) => id === at.on);
  if (!bridge) return heights(at.on).height;
  const [a, b] = [heights(bridge.a.id).height, heights(bridge.b.id).height];
  const { gone, long } = along(bridge, at);
  return a + (b - a) * Math.max(0, Math.min(1, gone / long));
}

/** Where the post of a movable isle stands. */
export const postOf = (rules: SkyRules, isle: IsleDisc): { x: number; z: number } =>
  fromView(isle.right + rules.post.right, isle.away + rules.post.away);

/** How far through a swing the line is, from 0 at one end to 1 at the same end again. */
export const swingAt = (rules: SkyRules, swung: number, now: number): number => {
  const share = (now - swung) / rules.swings;
  return share - Math.floor(share);
};

/** Whether a tug at this moment comes as the line is at the end of its swing. */
export function isInTime(rules: SkyRules, swung: number, at: number): boolean {
  const share = swingAt(rules, swung, at);
  return Math.min(share, 1 - share) * rules.swings <= rules.window;
}

interface Walker extends StandsAt {
  id: string;
  heardAt: number;
  holds: boolean;
  /** The swing they last tugged in: once is enough for each. */
  swing: number;
}

const LATE = 0.8;

export class IslesRun implements PlaceRun {
  version = 0;
  private readonly walkers = new Map<string, Walker>();
  private readonly hangs: Record<string, Hang> = {};
  private readonly tugged: Record<string, { share: number; at: number; hands: number }> = {};
  private readonly done = { rose: false, crossed: false, fell: false };
  private readonly swung: number;
  private readonly bridges: readonly Bridge[];
  private news: { news: PlaceNews; to?: string }[] = [];
  private last: number;

  private readonly rules: SkyRules;
  private readonly way: SkyWay;
  private readonly isAlone: boolean;

  constructor(rules: SkyRules, way: SkyWay, isAlone: boolean, now: number) {
    this.rules = rules;
    this.way = way;
    this.isAlone = isAlone;
    this.swung = now;
    this.last = now;
    this.bridges = bridgesOf(rules);
    for (const { id, fixed } of rules.isles) {
      if (fixed !== undefined) continue;
      this.hangs[id] = { from: 0, to: 0, at: now - 100 };
      this.tugged[id] = { share: 0, at: now, hands: 0 };
    }
  }

  readonly hasRoom = true;

  join(id: string, now: number): void {
    const start = isleOf(this.rules, 'near');
    if (!start) return;
    const count = this.walkers.size;
    const at = { on: start.id, ...fromView(start.right - 1 + count, start.away - 3), facing: 0.8 };
    this.enter(id, at, now);
    if (!this.isAlone && count === 0) {
      const { x, z } = postOf(this.rules, start);
      this.enter(STAND_IN, { on: start.id, x: x + 1.2, z: z - 0.4, facing: -2 }, now);
    } else if (count > 1) this.walkers.delete(STAND_IN);
    this.version += 1;
  }

  private enter(id: string, at: StandsAt, now: number): void {
    this.walkers.set(id, { id, ...at, heardAt: now, holds: false, swing: -1 });
    this.news.push({ news: { type: 'put', at }, to: id });
  }

  leave(id: string): void {
    this.walkers.delete(id);
    this.version += 1;
  }

  /** The isle whose post somebody has a hand on. */
  private atPost({ on, x, z }: StandsAt): string | undefined {
    const isle = isleOf(this.rules, on);
    if (!isle || isle.fixed !== undefined) return undefined;
    const post = postOf(this.rules, isle);
    return Math.hypot(x - post.x, z - post.z) <= this.rules.post.reach ? on : undefined;
  }

  private heights(now: number): Heights {
    return heightsOf(this.rules, this.hangs, now);
  }

  hear(id: string, request: PlaceRequest, now: number): void {
    const who = this.walkers.get(id);
    if (!who) return;
    if (request.type === 'at') this.walked(who, request, now);
    else if (request.type === 'hold') who.holds = request.held;
    else if (request.type === 'tug' && this.way === 'tug') {
      this.tugs(who, Math.min(now, Math.max(now - LATE, request.t)), now);
    }
  }

  private walked(who: Walker, to: StandsAt, now: number): void {
    const seconds = Math.max(0.05, now - who.heardAt);
    const gone = Math.hypot(to.x - who.x, to.z - who.z);
    // Whatever way they went, they must be on something, and something that they could get to.
    const isle = isleOf(this.rules, to.on);
    const bridge = this.bridges.find((one) => one.id === to.on);
    const heights = this.heights(now);
    const before = this.heights(now - 0.6);
    const holds = (one: Bridge): boolean => isBridgeOpen(one, heights) || isBridgeOpen(one, before);
    const isThere = isle
      ? isOn({ ...isle, radius: isle.radius + 0.1 }, to)
      : bridge !== undefined && Math.abs(along(bridge, to).aside) <= this.rules.bridge;
    const joins = (one: Bridge | undefined, id: string): boolean =>
      one !== undefined && (one.a.id === id || one.b.id === id) && holds(one);
    const from = this.bridges.find((one) => one.id === who.on);
    const isNext =
      to.on === who.on ||
      joins(bridge, who.on) ||
      joins(from, to.on) ||
      // Over a whole short bridge between two words of it.
      this.bridges.some((one) => joins(one, to.on) && joins(one, who.on));
    if (gone > 9 * seconds + 1.5 || !isThere || !isNext) {
      const { on, x, z, facing } = who;
      this.news.push({ news: { type: 'put', at: { on, x, z, facing } }, to: who.id });
      return;
    }
    const { on, x, z, facing } = to;
    Object.assign(who, { on, x, z, facing, heardAt: now });
    if (who.id !== STAND_IN && on === 'far' && !this.done.crossed) {
      this.done.crossed = true;
      this.version += 1;
    }
  }

  private tugs(who: Walker, at: number, now: number): void {
    const isle = this.atPost(who);
    const post = isle && this.tugged[isle];
    if (!isle || !post || !this.canRise(isle, now)) return;
    const swing = Math.round((at - this.swung) / this.rules.swings);
    const isGood = isInTime(this.rules, this.swung, at) && who.swing !== swing;
    // One hand has to do it in a row; a slip costs one of its own.
    const share = Math.max(0, post.share + (isGood ? 1 : -1) / this.rules.tugs);
    if (isGood) who.swing = swing;
    this.tugged[isle] = { share, at: now, hands: 1 };
    this.news.push({ news: { type: isGood ? 'tugged' : 'missed', id: who.id } });
    this.version += 1;
    if (share >= 0.99) this.bite(isle, now);
  }

  private canRise(isle: string, now: number): boolean {
    const hang = this.hangs[isle];
    return hang !== undefined && now > hang.at + this.rules.rises && hang.to < this.rules.heights;
  }

  /** The cloud has a bite: up one height, once everybody has been warned. */
  private bite(isle: string, now: number): void {
    const hang = this.hangs[isle];
    if (!hang) return;
    this.sends(isle, hang.to + 1, now);
    const next = this.hangs[isle];
    if (next) next.until = next.at + this.rules.rises + this.rules.hangs;
    this.tugged[isle] = { share: 0, at: now, hands: 0 };
  }

  private sends(isle: string, to: number, now: number): void {
    const from = this.hangs[isle]?.to ?? 0;
    this.hangs[isle] = { from, to, at: now + this.rules.warns };
    this.news.push({ news: { type: 'goes', id: isle } });
    this.version += 1;
  }

  tick(now: number): readonly { news: PlaceNews; to?: string }[] {
    const seconds = Math.min(0.2, now - this.last);
    this.last = now;
    this.standIn(now);
    for (const id of Object.keys(this.hangs)) {
      if (this.way === 'pull') this.pulls(id, now, seconds);
      const hang = this.hangs[id];
      if (!hang) continue;
      // It never sets out while somebody is on one of its bridges.
      const isMoving = now >= hang.at && now < hang.at + this.rules.rises;
      if (!isMoving && now < hang.at && now > hang.at - 0.3 && this.isBridged(id)) {
        hang.at = now + 0.6;
        this.version += 1;
      }
      if (hang.until !== undefined && now > hang.until) this.sends(id, 0, now);
      if (!this.done.rose && hang.to > 0 && now > hang.at + this.rules.rises) {
        this.done.rose = true;
        this.version += 1;
      }
    }
    const heights = this.heights(now);
    const [high, low] = [heights(this.rules.fall.from), heights(this.rules.fall.to)];
    if (!this.done.fell && high.isStill && low.isStill && high.height > low.height + 0.5) {
      this.done.fell = true;
      this.version += 1;
    }
    const { news } = this;
    this.news = [];
    return news;
  }

  private isBridged(isle: string): boolean {
    return [...this.walkers.values()].some(({ on }) =>
      this.bridges.some(({ id, a, b }) => id === on && (a.id === isle || b.id === isle)),
    );
  }

  /** Holding on: every hand at the post brings the line in. */
  private pulls(isle: string, now: number, seconds: number): void {
    const post = this.tugged[isle];
    if (!post) return;
    const hands = this.canRise(isle, now)
      ? [...this.walkers.values()].filter((who) => who.holds && this.atPost(who) === isle).length
      : 0;
    const rate = hands > 0 ? hands / this.rules.pulls : -0.35;
    const share = Math.max(0, Math.min(1, post.share + rate * seconds));
    if (share === post.share && hands === post.hands) return;
    this.tugged[isle] = { share, at: now, hands };
    if (hands !== post.hands || now - this.toldAt > 0.2) {
      this.toldAt = now;
      this.version += 1;
    }
    if (share >= 1) this.bite(isle, now);
  }

  private toldAt = 0;

  /**
   * The one who stands in is at the post of the first isle, and tugs along as
   * soon as somebody has begun: every second swing, so that a player notices
   * that two are quicker. Once it hangs high they let it be.
   */
  private standIn(now: number): void {
    const bot = this.walkers.get(STAND_IN);
    if (!bot) return;
    const isle = this.atPost(bot);
    const post = isle ? this.tugged[isle] : undefined;
    const helps =
      isle !== undefined &&
      [...this.walkers.values()].some((who) => who !== bot && this.atPost(who) === isle);
    if (!post || !helps) {
      bot.holds = false;
      return;
    }
    if (this.way === 'pull') {
      bot.holds = post.share > 0.08 && (post.hands > 1 || !bot.holds);
      return;
    }
    const swing = Math.floor((now - this.swung) / this.rules.swings);
    const share = swingAt(this.rules, this.swung, now);
    if (post.share > 0 && share < 0.06 && swing % 2 === 0 && bot.swing !== swing) {
      this.tugs(bot, now, now);
      bot.swing = swing;
    }
  }

  view(): PlaceView {
    const { way, hangs, swung, tugged, done, isAlone } = this;
    return {
      ...{ test: 'isles', way, swung, alone: isAlone },
      ...{ hangs: { ...hangs }, tugged: { ...tugged }, done: { ...done } },
    };
  }

  people(): readonly Someone[] {
    return [...this.walkers.values()].map(({ id, on, x, z, facing }) => ({ id, on, x, z, facing }));
  }
}
