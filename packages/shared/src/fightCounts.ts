import type { FightRules, FishSecret } from '@fishly/content/secret';
import { type FightSign, roughly } from './fightSigns.ts';

/**
 * What the later ways to fight and the Mythics' own moves make of the player's bar. Played
 * by the browser and by the server's replay alike, so only adding, multiplying, dividing,
 * comparing and rounding.
 */

/** The numbers a fish's ways play by, worked out for one step. Only those that it has. */
export interface WaySteps {
  frost?: { after: number; melts: number; slow: number };
  /** How far a gust carries the bar in a step. */
  gust?: number;
  /** The share of the bar's half that holds a swaller at its smallest. */
  swell?: number;
  shoulder?: { edge: number; speed: number; rests: number };
  /** The most steps it listens. */
  listen?: number;
  /** Times that the catch fills faster during a bow. */
  bow?: number;
  shy?: { quick: number; jump: number; steps: number; rests: number; back: number };
  slip?: number;
  own?: {
    fill: number;
    drain: number;
    holds: number;
    bar: number;
    current: number;
    toFish: number;
    gentle?: number;
    gift?: { adds: number; parts: number };
  };
}

/** What a fight remembers of them. */
export interface WayKept {
  /** For each stretch of the track, the step at which the frost on it is gone. */
  rime: number[];
  /** Steps that the marker has been in the stretch it is in. */
  lingers: number;
  cell: number;
  shovedAt: number;
  startledAt: number;
  /** Which way it was startled, and how far the marker is from where its path has it. */
  side: number;
  shift: number;
  /** Which part of a gift's move is under way, and whether the marker was off the bar in it. */
  part: number;
  missed: boolean;
  /** The step at which something was given last. */
  givenAt: number;
}

/** Stretches of the track that frost over one by one. */
export const RIME_CELLS = 24;
/** As the path itself, the marker is never nearer an end than this. */
const EDGE = 0.04;

export const startWays = (): WayKept => ({
  rime: Array.from({ length: RIME_CELLS }, () => 0),
  lingers: 0,
  cell: -1,
  shovedAt: Number.NEGATIVE_INFINITY,
  startledAt: Number.NEGATIVE_INFINITY,
  side: 0,
  shift: 0,
  part: 0,
  missed: false,
  givenAt: Number.NEGATIVE_INFINITY,
});

/** The numbers for one fish's ways, or nothing if it has none but the first eight. */
export function waySteps(
  { behaviours, own }: FishSecret['fight'],
  { ways, own: owns }: FightRules,
  rate: number,
  fill: number,
): WaySteps | undefined {
  const steps = (seconds: number): number => Math.round(seconds * rate);
  const found: WaySteps = {};
  if (behaviours.includes('froster')) {
    const { after, melts, slow } = ways.frost;
    found.frost = { after: steps(after), melts: steps(melts), slow };
  }
  if (behaviours.includes('rider')) found.gust = ways.gust.speed / rate;
  if (behaviours.includes('swaller')) found.swell = ways.swell.least;
  if (behaviours.includes('shoulderer')) {
    const { edge, speed, rests } = ways.shoulder;
    found.shoulder = { edge, speed: speed / rate, rests: steps(rests) };
  }
  if (behaviours.includes('listener')) found.listen = steps(ways.listen.most);
  if (behaviours.includes('bower')) found.bow = ways.bow.fill;
  if (behaviours.includes('shier')) {
    const { quick, jump, seconds, rests, back } = ways.shy;
    const over = steps(seconds);
    found.shy = {
      quick: quick / rate,
      jump: jump / over,
      steps: over,
      rests: steps(rests),
      back: back / rate,
    };
  }
  if (behaviours.includes('slipper')) found.slip = ways.slip.speed / rate;
  if (own) {
    const rules = owns[own];
    found.own = {
      fill: rules.fill ?? 1,
      drain: rules.drain ?? 1,
      holds: rules.holds ?? 1,
      bar: rules.bar ?? 1,
      current: (rules.current ?? 0) / rate,
      toFish: (rules.toFish ?? 0) / rate,
      ...(rules.gentle !== undefined && { gentle: rules.gentle / rate }),
      ...(rules.gift && {
        gift: { adds: fill * rate * rules.gift.seconds, parts: rules.gift.parts },
      }),
    };
  }
  // It has none of them if the fish keeps to the first eight.
  return Object.keys(found).length > 0 || behaviours.some((way) => SHOWN_ONLY.includes(way))
    ? found
    : undefined;
}

/** Those that ask nothing of the bar but to be read. */
const SHOWN_ONLY: readonly string[] = ['skater', 'burrower', 'bolter', 'pair', 'doubler', 'singer'];

const cellOf = (place: number): number =>
  Math.min(RIME_CELLS - 1, Math.max(0, Math.floor(place * RIME_CELLS)));

/** Whether there is frost under the middle of the bar. */
export const isOnRime = (kept: WayKept, bar: number, step: number): boolean =>
  (kept.rime[cellOf(bar)] ?? 0) > step;

/** Where the marker is, with what a startled or a slippery fish has made of its path. */
export const shifted = (kept: WayKept | undefined, place: number): number =>
  !kept || kept.shift === 0 ? place : Math.min(1 - EDGE, Math.max(EDGE, place + kept.shift));

/** A Mythic's move that has begun: the word before it counts for nothing yet. */
const isOn = (sign: FightSign): boolean => sign.isOwn && sign.share > 0;

/** The bar's fastest on this step, as a share of its usual one, and how far it is carried. */
export function wayOfBar(
  ways: WaySteps,
  kept: WayKept,
  sign: FightSign,
  { bar, place, step }: { bar: number; place: number; step: number },
): { fastest: number; carried: number } {
  let fastest = 1;
  let carried = 0;
  if (ways.frost && isOnRime(kept, bar, step)) fastest = ways.frost.slow;
  if (ways.gust && sign.id === 'gusts') carried = sign.share > 0.5 ? ways.gust : -ways.gust;
  if (ways.own && isOn(sign)) {
    fastest *= ways.own.bar;
    carried += ways.own.current;
    const off = place - bar;
    const { toFish } = ways.own;
    // Never past it.
    if (toFish > 0) carried += Math.min(toFish, Math.max(-toFish, off));
  }
  return { fastest, carried };
}

/** How near the marker must be to the middle of the bar to be held by it. */
export function holdOf(ways: WaySteps, sign: FightSign, half: number): number {
  if (sign.id === 'pair') return half - sign.share;
  if (ways.swell !== undefined && sign.id === 'swells') {
    return half * (ways.swell + (1 - ways.swell) * sign.share);
  }
  return ways.own && isOn(sign) ? half * ways.own.holds : half;
}

/** Times on what the bar gains and loses on this step. A gain needs a hand on the line. */
export function wayOfCatch(
  ways: WaySteps,
  sign: FightSign,
  barSpeed: number,
  isHelped: boolean,
): { fill: number; drain: number } {
  if (sign.id === 'bows' && sign.share > 0 && isHelped) return { fill: ways.bow ?? 1, drain: 1 };
  if (!ways.own || !isOn(sign)) return { fill: 1, drain: 1 };
  const { fill, drain, gentle } = ways.own;
  const isGentle = gentle === undefined || Math.abs(barSpeed) <= gentle;
  return {
    fill: isHelped && isGentle ? fill : 1,
    drain: isHelped || drain > 1 ? drain : 1,
  };
}

export interface WayMoment {
  step: number;
  bar: number;
  /** The speed that the bar has now. */
  barSpeed: number;
  half: number;
  /** Where the marker is. */
  place: number;
  inside: boolean;
  isHelped: boolean;
}

/**
 * What comes of the step, for the steps after it. Gives the bar's speed if the fish changed
 * it, and what it gives to the catch.
 */
export function afterWays(
  ways: WaySteps,
  kept: WayKept,
  sign: FightSign,
  { step, bar, barSpeed, half, place, inside, isHelped }: WayMoment,
): { speed?: number; gives?: number } {
  const off = place - bar;
  const side = off < 0 ? -1 : 1;

  if (ways.frost) {
    const cell = cellOf(place);
    kept.lingers = cell === kept.cell && sign.id === 'frosts' ? kept.lingers + 1 : 0;
    kept.cell = cell;
    if (kept.lingers >= ways.frost.after) {
      for (const one of [cell - 1, cell, cell + 1]) {
        if (one >= 0 && one < RIME_CELLS) kept.rime[one] = step + ways.frost.melts;
      }
    }
  }

  const { shy, slip, shoulder, own } = ways;
  if (shy) {
    const since = step - kept.startledAt;
    // How fast the bar comes at it, from whichever side.
    const meets = barSpeed * side;
    if (sign.id === 'shies' && inside && since >= shy.rests && meets > shy.quick) {
      kept.startledAt = step;
      const room = side > 0 ? 1 - EDGE - place : place - EDGE;
      kept.side = room < shy.jump * shy.steps ? -side : side;
    }
    if (step - kept.startledAt < shy.steps) kept.shift += kept.side * shy.jump;
    else kept.shift = eased(kept.shift, shy.back);
  }
  if (slip !== undefined) {
    if (sign.id === 'slips' && inside) kept.shift += side * slip;
    else kept.shift = eased(kept.shift, slip);
  }

  let speed: number | undefined;
  if (shoulder && sign.id === 'shoulders' && step - kept.shovedAt >= shoulder.rests) {
    const far = Math.abs(off);
    // Only from beside: whoever has it near the middle is not to be moved.
    if (far > half * shoulder.edge && far <= half * 1.05) {
      kept.shovedAt = step;
      speed = -side * shoulder.speed;
    }
  }

  let gives: number | undefined;
  if (own?.gift && sign.isOwn) {
    if (sign.share === 0) {
      kept.part = 0;
      kept.missed = false;
    } else {
      const isWhole = sign.share >= 1;
      const part = Math.floor(sign.share * own.gift.parts);
      if (!inside) kept.missed = true;
      if (part > kept.part || isWhole) {
        if (!kept.missed && isHelped && part > kept.part) {
          gives = own.gift.adds;
          kept.givenAt = step;
        }
        kept.missed = !inside;
        kept.part = part;
      }
    }
  }
  return { ...(speed !== undefined && { speed }), ...(gives !== undefined && { gives }) };
}

/** Nearer to nothing by a step. */
const eased = (shift: number, by: number): number =>
  shift > by ? shift - by : shift < -by ? shift + by : 0;

/** Whether the marker is out of sight on a step, and about where it is said to be. */
export function unseenAt(sign: FightSign, place: number): number | undefined {
  const { id, share } = sign;
  if (id === 'hidden') return roughly(place);
  return (id === 'cloud-over' || id === 'new-moon') && share > 0 && share < 1
    ? roughly(place)
    : undefined;
}
