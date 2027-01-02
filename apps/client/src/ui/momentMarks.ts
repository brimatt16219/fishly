import {
  ballOn,
  bombOn,
  bombReady,
  COLOURS,
  crossLeft,
  darkLeft,
  dodgeOn,
  fallOn,
  fooledBy,
  gratesOn,
  isFull,
  isSkyFull,
  kickOn,
  lampsLit,
  lungesOf,
  type MomentStep,
  middleOf,
  notesOn,
  parryOn,
  type ReelSetup,
  type ReelState,
  readyOf,
  ringOn,
  seamOn,
  signsOn,
  sleepyOf,
  spellOn,
  starOn,
  steamLeft,
  tapsIn,
  threeOn,
  upsideOn,
  waveOn,
  whirlOn,
} from '@fishly/shared';
import { drawLooks, type LookPicture, lookPicture } from './lookMarks';
import { BLUE, CREAM, DARK, GOLD, GREEN, LIFT, ORANGE, PINK, SHADE, VIOLET } from './palette';
import { blank, fill, overlay, type Sprite, stamp } from './pixelArt';

/*
 * What a rod does at the reel that one can see (`packages/shared/src/moments.ts`), drawn on the
 * track. Each has a shape of its own and a dark edge, so that it reads without colour and on
 * every bar. Places are shares of the track, as in `ReelState`.
 */

export interface MomentPicture {
  /** What an older rod does (`lookMarks.ts`). */
  looks?: LookPicture[];
  /** A front that crosses, and which way it runs. */
  wave?: { at: number; way: 1 | -1; isLeaves?: true };
  /** What falls: how high it still is, 1 to 0, and whether it is about to go. */
  fall?: {
    at: number;
    high: number;
    isGoing: boolean;
    of: 'dumpling' | 'crumb' | 'petal' | 'parcel';
  };
  /** What comes down and is to be dodged. */
  conker?: { at: number; high: number };
  /** The bar was hit just now. */
  isHit?: boolean;
  /** Whoever fishes goes on tiptoe: which foot is down. */
  tiptoe?: 0 | 1;
  /** It is ice that one goes over. */
  isIce?: true;
  /** Signs to be touched in their order: where each lies, how many have been, and whether they are about to go. */
  signs?: { at: number[]; lit: number; isGoing: boolean };
  /** The moon before the sun: how near it is, and while it is dark what is left of that. */
  eclipse?: { share: number; left: number };
  /** Lightning that comes again: how near, and how many forks the last had, of how many. */
  strikes?: { share: number; count: number; of: number };
  /** A bomb: how near the next one is, and the one that lies there with what is left of its fuse. */
  bomb?: { share: number; lies?: { at: number; left: number } };
  /** The middle of the bar that counts: where, how wide, whether the fish is in it, and whether it is grown. */
  middle?: { at: number; wide: number; isIn: boolean; isGrown: boolean };
  /** The fish is about to kick, or has: to which side. */
  kick?: { way: 1 | -1; isGone: boolean };
  /** Two gates: how near they are, and while they are shut where, and what is left of that. */
  grates?: { share: number; shut?: { from: number; to: number; left: number } };
  /** What is left of a rod's temper, 1 to 0. */
  cross?: number;
  /** A spell that lies on the track, good or cursed. */
  spell?: { at: number; isGood: boolean; isReady: boolean; isGoing: boolean };
  /** Northern lights: how many hang there and of how many, how near the next is, and whether that is all. */
  aurora?: { lit: number; of: number; share: number; isFull: boolean };
  /** A page: how many lines are on it, of how many, and how near the next is. */
  lines?: { done: number; of: number; share: number };
  /** Where the fish was a moment ago, and whether the bar has both. */
  echo?: { at: number; isBoth: boolean };
  /** Three lit places, which of them is safe, and how near the stroke is. */
  three?: { at: readonly number[]; safe: number; near: number };
  /** Stars: how near the next is, how many were had of how many, and the one that falls or lies there. */
  stars?: {
    share: number;
    count: number;
    of: number;
    star?: { at: number; high: number; left: number };
  };
  /** The second fish, how near the pocket it is, and whether it is in there. */
  second?: { at: number; share: number; isIn: boolean };
  /** A dark fish that is not real: where it is, how near it is to having fooled one, and how long the light one was held. */
  decoy?: { at: number; fooled: number; share: number; isOver: boolean };
  /** A blade over the fish: how far it is drawn back, and while it lunges how many times it has, and of how many. */
  blade?: { share: number; lunges?: number; of: number };
  /** Notes that run to the fish, in shares of how far off they are first seen, and how sleepy it is. */
  tune?: { notes: number[]; isNow: boolean; sleepy: number; isHit: boolean };
  /** Lamps along the track, and how many burn. */
  lamps?: { lit: number; of: number };
  /** A whirlpool: where its eye is, how far it has turned, which picture of it, and how far it draws. */
  whirl?: { at: number; share: number; turn: number };
  /** A hole: where it is, how far it has run, and which picture of it. */
  hole?: { at: number; share: number; turn: number };
  /** Everything is upside down, and how near it is to coming down again. */
  upside?: number;
  /** A seam that gapes with its stitches, and how many were sewn of how many. */
  seams?: {
    count: number;
    of: number;
    seam?: { stitches: readonly { at: number; isSewn: boolean }[]; left: number };
  };
  /** The seven colours: how many have come, and how near the next is. */
  colours?: { count: number; share: number };
  /** How near a charge, a lid or a hand is, in steps of a share, and what it is. */
  ready?: {
    kind: 'charge' | 'slam' | 'hand' | 'grapnel' | 'drapes' | 'whirl' | 'hole' | 'shots' | 'breaks';
    share: number;
    /** The curtains are those of the day, and open instead. */
    isDay?: true;
    /** It is a building stone and not a lid. */
    isBrick?: true;
  };
  /** Suds: how many taps have counted, whether the next would, and whether one just has. */
  taps?: { done: number; of: number; isReady: boolean; isHit: boolean };
  /** A ring that closes round the fish: how far it still is, 1 to 0, whether a press is good, and hits in a row. */
  ring?: { away: number; isNow: boolean; row: number };
  /** A piece of the rod that lies on the track, and how high it still is. */
  piece?: { at: number; high: number; isGoing: boolean };
  /** What flies at a mark: where that is, from which side it comes, and how far it still is, 1 to 0. */
  parry?: { at: number; from: 1 | -1; away: number; isNow: boolean };
  /** A stone in the air: where it comes down, where it is, how high, whether it is about to land, and bounces in a row. */
  ball?: { lands: number; at: number; high: number; isNear: boolean; row: number };
  /** A small storm: where it is, how near its thunder, and whether the fish is under it. */
  storm?: { at: number; share: number; isOver: boolean; puff: 0 | 1 };
  /** The tank: full and waiting for the hand, or what is left of the steam, 1 to 0, and which of two pictures. */
  steam?: { isFull: boolean; left: number; puff: 0 | 1 };
  /** The fish smoulders: which of two pictures of it. */
  burns?: 0 | 1;
  /** Just struck: how far the ring round the fish has gone, 0 to 1. */
  burst?: {
    share: number;
    by:
      | 'charge'
      | 'lamps'
      | 'slam'
      | 'hand'
      | 'grapnel'
      | 'drapes'
      | 'taps'
      | 'whirl'
      | 'shots'
      | 'ring'
      | 'breaks'
      | 'parry'
      | 'steam'
      | 'bounce'
      | 'bolt'
      | 'stabs'
      | 'decoy'
      | 'brick'
      | 'day'
      | 'signs'
      | 'eclipse'
      | 'strikes'
      | 'bombs'
      | 'middle'
      | 'kicks'
      | 'grates'
      | 'temper'
      | 'spells'
      | 'aurora'
      | 'lines'
      | 'echo'
      | 'three'
      | 'stars'
      | 'hole'
      | 'upside'
      | 'seams'
      | 'colours';
  };
}

/** Seconds that a burst is seen. */
const BURST = 0.45;
/** Steps in which a share is shown, so that the picture is not drawn anew each frame. */
const FINE = 20;
type OfOldRods = Extract<
  MomentStep,
  {
    kind:
      | 'works'
      | 'closes'
      | 'stairs'
      | 'ribbons'
      | 'pours'
      | 'stains'
      | 'wisps'
      | 'poles'
      | 'pricks'
      | 'foresees'
      | 'masks';
  }
>;
/** Kinds that only the older rods have: every one of them has a look, and is drawn by it. */
const isOfOldRods = (moment: MomentStep): moment is OfOldRods => moment.look !== undefined;

/** Seconds before a note that it is first seen, and that a blow is. */
const AHEAD = 1.15;
const HIT = 0.3;

/** `fish`: where the marker is now. `ahead`: where it will be in so many steps, if the page knows. */
export function momentPicture(
  state: ReelState,
  setup: ReelSetup,
  fish = state.bar,
  ahead?: (steps: number) => number | undefined,
): MomentPicture | undefined {
  const { moments, stepsPerSecond } = setup;
  const kept = state.moments;
  if (!moments || !kept) return undefined;
  const { step } = state;
  const picture: MomentPicture = {};
  moments.forEach((moment, i) => {
    const own = kept.each[i];
    if (!own) return;
    if (moment.look) {
      const will = moment.kind === 'foresees' ? ahead?.(moment.ahead) : undefined;
      const look = lookPicture(moment, own, state, stepsPerSecond, will);
      if (look) picture.looks = [...(picture.looks ?? []), look];
      return;
    }
    if (isOfOldRods(moment)) return;
    const since = (step - own.at) / (BURST * stepsPerSecond);
    if (moment.kind === 'wave') {
      const front = waveOn(moment, step);
      if (front) {
        picture.wave = {
          at: front.at,
          way: front.way,
          ...(moment.of && { isLeaves: true as const }),
        };
      }
      return;
    }
    if (moment.kind === 'falls') {
      const thing = fallOn(moment, own, step);
      if (thing) {
        const high = Math.ceil(thing.high * FINE) / FINE;
        picture.fall = { at: thing.at, high, isGoing: thing.left < 0.35, of: moment.of };
      }
      return;
    }
    if (moment.kind === 'dodge') {
      const thing = dodgeOn(moment, own, step);
      if (thing) picture.conker = { at: thing.at, high: Math.ceil(thing.high * FINE) / FINE };
      if (step - own.at < HIT * stepsPerSecond) picture.isHit = true;
      return;
    }
    if (moment.kind === 'tiptoe') {
      if (step - own.near <= 2) {
        if (moment.of) picture.isIce = true;
        picture.tiptoe = Math.floor((step / stepsPerSecond) * 2.5) % 2 === 0 ? 0 : 1;
      }
      return;
    }
    if (moment.kind === 'pair') {
      const share = Math.floor(readyOf(moment, own) * FINE) / FINE;
      picture.second = { at: own.spot, share, isIn: own.done > 0 };
      return;
    }
    if (moment.kind === 'tune') {
      const ahead = AHEAD * stepsPerSecond;
      const coming = notesOn(moment, own, step, ahead).filter(({ isDone }) => !isDone);
      picture.tune = {
        notes: coming.map((note) => Math.max(0, note.in) / ahead),
        isNow: coming.some((note) => Math.abs(note.in) <= moment.window),
        sleepy: Math.floor(sleepyOf(moment, own) * FINE) / FINE,
        isHit: step - own.at < HIT * stepsPerSecond,
      };
      return;
    }
    if (moment.kind === 'taps') {
      const done = tapsIn(moment, own);
      // The suds stand all along the track for as long as the wringing is seen.
      const isWrung = own.done > 0 && done === 0 && since < 1;
      if (isWrung) picture.burst = { share: Math.floor(since * 8) / 8, by: 'taps' };
      picture.taps = {
        done: isWrung ? moment.round : done,
        of: moment.round,
        isReady: step - own.at >= moment.apart,
        isHit: own.done > 0 && step - own.at < HIT * stepsPerSecond,
      };
      return;
    }
    if (moment.kind === 'parry') {
      const thing = parryOn(moment, own, step);
      if (thing) {
        const { at, from, isNow } = thing;
        picture.parry = { at, from, isNow, away: Math.ceil(thing.away * 40) / 40 };
      }
      if (own.count === 0) {
        if (step - own.at < HIT * stepsPerSecond) picture.isHit = true;
        return;
      }
    }
    if (moment.kind === 'bounce') {
      const ball = ballOn(moment, own, step);
      if (ball) {
        picture.ball = {
          lands: ball.lands,
          at: Math.round(ball.at * 100) / 100,
          high: Math.ceil(ball.high * FINE) / FINE,
          isNear: ball.until < 0.45 * stepsPerSecond,
          row: own.count,
        };
      }
    }
    if (moment.kind === 'decoy') {
      const isOver = Math.abs(own.spot - state.bar) <= setup.barWidth / 2;
      picture.decoy = {
        at: Math.round(own.spot * 200) / 200,
        fooled: Math.ceil(fooledBy(moment, own) * 9) / 9,
        share: Math.floor(readyOf(moment, own) * FINE) / FINE,
        isOver,
      };
      // Fooled: the track is jolted, and nothing shines.
      if (own.near === own.at) {
        if (step - own.at < HIT * stepsPerSecond) picture.isHit = true;
        return;
      }
    }
    if (since >= 0 && since < 1) {
      const by =
        moment.kind === 'drapes' && moment.of === 'day'
          ? 'day'
          : moment.kind === 'slam' && moment.of
            ? 'brick'
            : moment.kind;
      picture.burst = { share: Math.floor(since * 8) / 8, by };
    }
    if (moment.kind === 'bounce' || moment.kind === 'decoy') return;
    if (moment.kind === 'signs') {
      const lie = signsOn(moment, own, step);
      if (lie) {
        const at = lie.at.map((one) => Math.round(one * 200) / 200);
        picture.signs = { at, lit: lie.lit, isGoing: lie.left < 0.25 };
      }
      return;
    }
    if (moment.kind === 'eclipse') {
      picture.eclipse = {
        share: Math.floor(readyOf(moment, own) * FINE) / FINE,
        left: Math.ceil(darkLeft(moment, own, step) * FINE) / FINE,
      };
      return;
    }
    if (moment.kind === 'grates') {
      const shut = gratesOn(moment, own, step);
      const fine = (at: number): number => Math.round(at * 200) / 200;
      picture.grates = {
        share: Math.floor(readyOf(moment, own) * FINE) / FINE,
        ...(shut && {
          shut: {
            from: fine(shut.from),
            to: fine(shut.to),
            left: Math.ceil(shut.left * FINE) / FINE,
          },
        }),
      };
      return;
    }
    if (moment.kind === 'temper') {
      const left = crossLeft(moment, own, step);
      if (left > 0) picture.cross = Math.ceil(left * FINE) / FINE;
      return;
    }
    if (moment.kind === 'spells') {
      const spell = spellOn(moment, own, step);
      if (spell) {
        const { at, isGood, isReady, left } = spell;
        picture.spell = {
          ...{ at: Math.round(at * 200) / 200, isGood, isReady, isGoing: left < 0.25 },
        };
      }
      return;
    }
    if (moment.kind === 'aurora') {
      picture.aurora = {
        ...{ lit: own.count, of: moment.count, isFull: isSkyFull(moment, own, step) },
        share: Math.floor(readyOf(moment, own) * FINE) / FINE,
      };
      return;
    }
    if (moment.kind === 'strikes') {
      const share = Math.floor(readyOf(moment, own) * FINE) / FINE;
      picture.strikes = { share, count: own.count, of: moment.count };
      return;
    }
    if (moment.kind === 'bombs') {
      const lies = bombOn(moment, own, step);
      picture.bomb = {
        share: Math.floor(bombReady(moment, own, step) * FINE) / FINE,
        ...(lies && {
          lies: { at: Math.round(lies.at * 200) / 200, left: Math.ceil(lies.left * 12) / 12 },
        }),
      };
      return;
    }
    if (moment.kind === 'middle') {
      const share = middleOf(moment, own);
      picture.middle = {
        at: Math.round(state.bar * 200) / 200,
        wide: Math.round(setup.barWidth * share * 200) / 200,
        isIn: Math.abs(fish - state.bar) <= (setup.barWidth * share) / 2,
        isGrown: own.count > 0,
      };
      return;
    }
    if (moment.kind === 'kicks') {
      const kick = kickOn(moment, own, step);
      if (kick && kick.phase !== 'back') {
        picture.kick = { way: kick.way, isGone: kick.phase === 'gone' };
      }
      return;
    }
    if (moment.kind === 'lines') {
      const share = Math.floor(readyOf(moment, own) * FINE) / FINE;
      picture.lines = { done: own.count, of: moment.count, share };
      return;
    }
    if (moment.kind === 'echo') {
      picture.echo = { at: Math.round(own.spot * 200) / 200, isBoth: own.count > 0 };
      return;
    }
    if (moment.kind === 'three') {
      const lit = threeOn(moment, own, step);
      if (lit) picture.three = { ...lit, near: Math.floor(lit.near * FINE) / FINE };
      return;
    }
    if (moment.kind === 'stars') {
      const star = starOn(moment, own, step);
      picture.stars = {
        share: Math.floor(readyOf(moment, own) * FINE) / FINE,
        count: own.count,
        of: moment.count,
        ...(star && {
          star: {
            at: Math.round(star.at * 200) / 200,
            high: Math.ceil(star.high * 12) / 12,
            left: Math.ceil(star.left * 12) / 12,
          },
        }),
      };
      return;
    }
    if (moment.kind === 'upside') {
      const over = upsideOn(moment, step);
      if (over !== undefined) picture.upside = Math.floor(over * FINE) / FINE;
      return;
    }
    if (moment.kind === 'seams') {
      const seam = seamOn(moment, own, step);
      picture.seams = {
        count: own.count,
        of: moment.count,
        ...(seam && {
          seam: {
            stitches: seam.stitches.map(({ at, isSewn }) => ({
              at: Math.round(at * 200) / 200,
              isSewn,
            })),
            left: Math.ceil(seam.left * 12) / 12,
          },
        }),
      };
      return;
    }
    if (moment.kind === 'colours') {
      picture.colours = {
        count: own.count,
        share: Math.floor(readyOf(moment, own) * FINE) / FINE,
      };
      return;
    }
    if (moment.kind === 'stabs') {
      const lunges = lungesOf(moment, own);
      const share = Math.floor(readyOf(moment, own) * FINE) / FINE;
      picture.blade = { share, of: moment.count, ...(lunges !== undefined && { lunges }) };
      return;
    }
    if (moment.kind === 'bolt') {
      picture.storm = {
        at: Math.round(own.spot * 100) / 100,
        share: Math.floor(readyOf(moment, own) * FINE) / FINE,
        isOver: state.inside && Math.abs(state.bar - own.spot) <= moment.reach,
        puff: Math.floor((step / stepsPerSecond) * 3) % 2 === 0 ? 0 : 1,
      };
      return;
    }
    if (moment.kind === 'parry') return;
    if (moment.kind === 'ring') {
      const ring = ringOn(moment, own, step);
      if (ring) {
        const away = Math.max(0, Math.ceil(ring.away * 24) / 24);
        picture.ring = { away, isNow: ring.isNow, row: own.count };
      }
      return;
    }
    if (moment.kind === 'steam') {
      const left = steamLeft(moment, own, step) / moment.lasts;
      const puff = Math.floor((step / stepsPerSecond) * 4) % 2 === 0 ? 0 : 1;
      if (left > 0 || isFull(moment, own)) {
        picture.steam = { isFull: left <= 0, left: Math.ceil(left * FINE) / FINE, puff };
      }
      return;
    }
    if (moment.kind === 'breaks' && own.count > 0) {
      const lies = (step - own.near) / moment.stays;
      const high = Math.max(0, 1 - lies / 0.16);
      picture.piece = { at: own.spot, high: Math.ceil(high * 10) / 10, isGoing: lies > 0.75 };
      return;
    }
    if (moment.kind === 'whirl' || moment.kind === 'hole') {
      const share = whirlOn(moment, own, step);
      if (share !== undefined && share < 1) {
        const turn = Math.floor((step / stepsPerSecond) * 10) % 4;
        picture[moment.kind] = { at: own.spot, share: Math.floor(share * FINE) / FINE, turn };
        return;
      }
    }
    // The last one is gone.
    if (moment.kind === 'shots' && own.done >= moment.most) return;
    if (moment.kind === 'lamps') {
      // All of them burn for as long as the burst is seen.
      const lit = picture.burst ? moment.count : lampsLit(moment, own);
      picture.lamps = { lit, of: moment.count };
    } else {
      const share = Math.floor(readyOf(moment, own) * FINE) / FINE;
      picture.ready = {
        kind: moment.kind,
        share,
        ...(moment.kind === 'drapes' && moment.of && { isDay: true as const }),
        ...(moment.kind === 'slam' && moment.of && { isBrick: true as const }),
      };
    }
  });
  if (step < kept.burnsUntil) {
    picture.burns = Math.floor((step / stepsPerSecond) * 6) % 2 === 0 ? 0 : 1;
  }
  return picture;
}

/** A cogwheel, for a piece of a rod. */
const COG = ['..#.#..', '.#####.', '###.###', '.#...#.', '###.###', '.#####.', '..#.#..'];
/** A great hammer, head down. */
const HAMMER = [
  '....#....',
  '....#....',
  '....#....',
  '#########',
  '#########',
  '#########',
  '.#######.',
];
/** A parcel with a string round it. */
const PARCEL = ['#######', '###.###', '###.###', '.......', '###.###', '###.###', '#######'];
const PUFFS = [
  ['..##...', '.####..', '######.', '.######', '..###..'],
  ['...##..', '..####.', '.######', '######.', '..###..'],
] as const;

interface Track {
  left: number;
  top: number;
  room: number;
  tall: number;
}
interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** A crest that leans the way it runs, foam before it. */
const WAVE = [
  '..###...',
  '.#####..',
  '####.##.',
  '###...#.',
  '###.....',
  '####....',
  '#####...',
  '######..',
  '########',
];
const FOAM = [
  '..###...',
  '.....#..',
  '......#.',
  '......#.',
  '........',
  '........',
  '........',
  '......#.',
  '.....###',
];
/** Leaves that a gust rolls along. */
const GUST = [
  '..##....',
  '.####.#.',
  '..##.###',
  '#..#..#.',
  '##...#..',
  '.#..###.',
  '..#..##.',
  '.###..#.',
  '..#..##.',
];
const BLOSSOM = ['..#.#..', '.#####.', '#######', '.#####.', '#######', '.##.##.'];
/** A lamp with one, two or three pips under it. */
const SIGNAL = ['...#...', '..###..', '.#####.', '.#####.', '.#####.', '.#####.'];
/** One fork of lightning, and a bomb with its fuse. */
const FORK = ['..##.', '.##..', '.###.', '..##.', '.##..', '.#...', '#....'];
const BOMB = ['....#', '...#.', '.###.', '#####', '#####', '#####', '.###.'];
/** A good spell, round as a flower, and a cursed one, all points. */
const FLOWER = [
  '..##.##..',
  '.#######.',
  '#########',
  '#########',
  '.#######.',
  '#########',
  '#########',
  '.#######.',
  '..##.##..',
];
const THORNS = [
  '#...#...#',
  '.#..#..#.',
  '..#####..',
  '..#...#..',
  '###...###',
  '..#...#..',
  '..#####..',
  '.#..#..#.',
  '#...#...#',
];
const BROWS = ['#.......#', '##.....##', '.##...##.'];
/** A place that is safe, and a line of writing. */
const RING = ['.###.', '#...#', '#...#', '#...#', '.###.'];
const CROSS = ['#...#', '.#.#.', '..#..', '.#.#.', '#...#'];
/** A hat on its crown, and a button with two holes. */
const WRONG_HAT = ['#########', '.#######.', '..#####..', '..#####..', '..#####..'];
const BUTTON = ['.###.', '#.#.#', '.###.'];
/** Which way a fish is about to go. */
const CHEVRON = ['#..', '##.', '###', '##.', '#..'];
const MOON = ['.#####.', '#######', '#######', '#######', '#######', '#######', '.#####.'];
const RAYS = [
  '.....#.....',
  '.#...#...#.',
  '..#.....#..',
  '...........',
  '...........',
  '##.......##',
  '...........',
  '...........',
  '..#.....#..',
  '.#...#...#.',
  '.....#.....',
];
const DUMPLING = ['...#...', '..#.#..', '.#####.', '#######', '#######', '.#####.'];
const PLEATS = ['.......', '...#...', '..#.#..', '.#.#.#.', '.......', '.......'];
const FLAMES = [
  ['..#...#..', '.##..##..', '.##.###.#'],
  ['...#...#.', '#..##..#.', '#.###.##.'],
] as const;
const CRUMB = ['...#...', '.#.#.#.', '..###..', '#######', '..###..', '.#.#.#.', '...#...'];
/** Prickles all round, and a dark eye where it has come open. */
const CONKER = ['#..#..#', '.#.#.#.', '..###..', '#######', '..###..', '.#.#.#.', '#..#..#'];
const NUT = ['.......', '.......', '.......', '..###..', '...#...', '.......', '.......'];
/** One foot, heel down and toes up. */
const FOOT = ['.##', '.##', '##.', '##.'];
const SECOND = ['..###...#', '.#####.##', '#########', '.#####.##', '..###...#'];
/** A pocket with a tail that looks out of it. */
const POCKET = ['.........', '.........', '.........', '#########', '#########', '.#######.'];
const TAIL = ['.##...##.', '..##.##..', '...###...', '.........', '.........', '.........'];
const HOOKS = [
  '....#....',
  '....#....',
  '#...#...#',
  '#...#...#',
  '##.###.##',
  '.#######.',
  '...###...',
];
/** The head of a note, as a pillow with a feather on it. */
const NOTE = ['.###.', '#####', '#####', '#####', '.###.'];
const ZED = ['###', '..#', '.#.', '#..', '###'];
const SUD = ['.##.', '#..#', '#..#', '.##.'];
const STAR = ['..#..', '..#..', '#####', '.###.', '.#.#.'];
/** Up and down: where a tap would count now. */
const TAP = ['..#..', '.###.', '.....', '.###.', '..#..'];
const SPRAT = ['#.#..', '.#...', '###..', '###..', '###..', '.#...'];
/** A foil, point down. */
const FOIL = ['..#..', '..#..', '.###.', '#####', '..#..', '..#..', '..#..', '..#..'];
/** The outline of a fish and nothing in it. */
const HOLLOW = ['..###...#', '.#...#.##', '#.....#.#', '.#...#.##', '..###...#'];
const BRICK = [
  '###########',
  '#...#.....#',
  '#...#.....#',
  '###########',
  '#.....#...#',
  '#.....#...#',
  '###########',
];
const LID = ['.....#.....', '....###....', '..#######..', '.#########.', '###########'];

function put(
  sprite: Sprite,
  rows: readonly string[],
  colour: number,
  [left, top]: readonly [number, number],
  flip = false,
): void {
  const picture = stamp(blank(rows[0]?.length ?? 0, rows.length), rows, colour, flip);
  overlay(sprite, picture, left, top);
}

/** The same with a dark line round it. */
function edged(
  sprite: Sprite,
  rows: readonly string[],
  colour: number,
  [left, top]: readonly [number, number],
  flip = false,
): void {
  for (const [x, y] of [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ] as const) {
    put(sprite, rows, DARK, [left + x, top + y], flip);
  }
  put(sprite, rows, colour, [left, top], flip);
}

/** Arms of water that run in to the eye from both sides, one step nearer in each picture. */
function drawWhirl(
  sprite: Sprite,
  { at, share, turn }: NonNullable<MomentPicture['whirl']>,
  { left, top, room, tall }: Track,
): void {
  const eye = left + Math.round(at * (room - 1));
  const wide = Math.round(Math.min(1, share * 6 + 0.3) * 44);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const away = 5 + i * 8 - turn * 2;
      const x = eye + side * away;
      if (away < 4 || away > wide || x < left + 1 || x >= left + room - 1) continue;
      // A hook of foam, taller the farther out it is, so that the whole reads as a funnel.
      const tallest = Math.min(tall, 3 + i * 2);
      const y = top + Math.floor((tall - tallest) / 2);
      fill(sprite, x - 1, y, 3, tallest, DARK);
      fill(sprite, x, y, 1, tallest, i % 2 === 0 ? CREAM : BLUE);
      const lean = x - side;
      if (lean > left) fill(sprite, lean, y, 1, 1, CREAM);
    }
  }
  const middle = top + Math.floor(tall / 2);
  fill(sprite, eye - 3, middle - 2, 7, 5, DARK);
  fill(sprite, eye - 2, middle - 1, 5, 3, BLUE);
  fill(sprite, eye - 1, middle, 3, 1, DARK);
}

/** A hole with a ring of light about it. All along the track things lean towards it, and come nearer. */
function drawHole(
  sprite: Sprite,
  { at, share, turn }: NonNullable<MomentPicture['hole']>,
  { left, top, room, tall }: Track,
): void {
  const eye = left + Math.round(at * (room - 1));
  const middle = top + Math.floor(tall / 2);
  const wide = Math.round(Math.min(1, share * 6 + 0.3) * 60);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const away = 9 + i * 8 - turn * 2;
      const x = eye + side * away;
      if (away > wide || x < left + 2 || x >= left + room - 2) continue;
      // Long near the hole and short far from it, high and low by turns.
      const long = away < 20 ? 4 : 2;
      const y = middle + (i % 2 === 0 ? -2 : 2);
      fill(sprite, Math.max(left, x - 1), y - 1, long + 2, 3, DARK);
      fill(sprite, x, y, long, 1, i % 3 === 0 ? CREAM : i % 3 === 1 ? VIOLET : GOLD);
    }
  }
  const half = share < 0.9 ? 6 : 4;
  const from = Math.min(left + room - half * 2 - 1, Math.max(left, eye - half));
  fill(sprite, from + 1, top, half * 2 - 1, tall, GOLD);
  fill(sprite, from, top + 2, half * 2 + 1, tall - 4, GOLD);
  fill(sprite, from + 2, top + 1, half * 2 - 3, tall - 2, DARK);
  fill(sprite, from + 1, top + 2, half * 2 - 1, tall - 4, DARK);
}

/** A seam along the track: a gap for each stitch that is missing, and a cross where it is sewn. */
function drawSeam(
  sprite: Sprite,
  { stitches, left: time }: NonNullable<NonNullable<MomentPicture['seams']>['seam']>,
  { left, top, room, tall }: Track,
): void {
  const places = stitches.map(({ at }) => left + Math.round(at * room));
  const from = Math.max(left, (places[0] ?? left) - 5);
  const to = Math.min(left + room, (places[places.length - 1] ?? left) + 6);
  const y = top + Math.floor((tall - 5) / 2);
  fill(sprite, from, y - 1, to - from, 7, DARK);
  for (const edge of [y - 1, y + 5]) {
    fill(sprite, from, edge, Math.round((to - from) * time), 1, PINK);
  }
  stitches.forEach(({ isSewn }, i) => {
    const x = (places[i] ?? left) - 2;
    put(sprite, isSewn ? CROSS : RING, isSewn ? GOLD : CREAM, [x, y]);
  });
}

/** Over the bar and under the fish. */
export function drawMomentsUnder(
  sprite: Sprite,
  {
    wave,
    lamps,
    second,
    isHit,
    taps,
    ready,
    whirl,
    steam,
    decoy,
    middle,
    aurora,
    cross,
    three,
    echo,
    hole,
    seams,
    upside,
    looks,
  }: MomentPicture,
  { left, top, room, tall }: Track,
  fish: Box,
): void {
  if (looks) drawLooks(sprite, looks, 'under', { left, top, room, tall }, fish);
  if (whirl) drawWhirl(sprite, whirl, { left, top, room, tall });
  if (hole) drawHole(sprite, hole, { left, top, room, tall });
  if (upside !== undefined) {
    // Turf hangs from above, with its blades down, and what is left of it runs along the edge.
    fill(sprite, left, top, room, 2, DARK);
    fill(sprite, left, top, Math.round(room * (1 - upside)), 1, GREEN);
    for (let x = left + 2; x < left + room - 2; x += 5) fill(sprite, x, top + 1, 1, 2, GREEN);
  }
  if (seams?.seam) drawSeam(sprite, seams.seam, { left, top, room, tall });
  if (aurora) drawAurora(sprite, aurora, { left, top, room, tall });
  if (cross) {
    // The whole track is hot, for as long as there is an edge to it.
    const half = Math.round((cross * room) / 2);
    for (const y of [top, top + tall - 1]) {
      fill(sprite, left, y, room, 1, DARK);
      fill(sprite, left + Math.floor(room / 2) - half, y, half * 2, 1, ORANGE);
    }
  }
  if (lamps) {
    // Nine little lanterns that hang from the upper edge of the track.
    const step = room / lamps.of;
    for (let i = 0; i < lamps.of; i++) {
      const x = left + Math.round((i + 0.5) * step) - 1;
      const isLit = i < lamps.lit;
      fill(sprite, x - 1, top, 5, 5, DARK);
      fill(sprite, x, top + 1, 3, 3, isLit ? GOLD : LIFT);
      if (isLit) fill(sprite, x + 1, top + 1, 1, 3, CREAM);
      else fill(sprite, x + 1, top + 2, 1, 1, DARK);
    }
  }
  if (steam && !steam.isFull) {
    // Clouds out of both ends of the track, and what is left of it along the upper edge.
    const rows = PUFFS[steam.puff];
    for (const [i, off] of [1, 8].entries()) {
      put(sprite, rows, i === steam.puff ? CREAM : LIFT, [left + off, top + 1 + i]);
      put(
        sprite,
        rows,
        i === steam.puff ? CREAM : LIFT,
        [left + room - off - 7, top + 1 + i],
        true,
      );
    }
    const half = Math.round((steam.left * room) / 2);
    fill(sprite, left, top, room, 1, DARK);
    fill(sprite, left + Math.floor(room / 2) - half, top, half * 2, 1, ORANGE);
  }
  if (ready?.kind === 'drapes') drawCurtains(sprite, ready, { left, top, room, tall });
  if (taps) {
    // Suds along the upper edge, one for each tap.
    const step = room / taps.of;
    for (let i = 0; i < taps.done; i++) {
      edged(sprite, SUD, CREAM, [left + Math.round((i + 0.5) * step) - 2, top + (i % 2)]);
    }
  }
  if (isHit) {
    // The whole track is jolted.
    for (const y of [top, top + tall - 1]) fill(sprite, left, y, room, 1, ORANGE);
  }
  if (second) {
    if (second.isIn) {
      // In the pocket, at the end of the track, with its tail out.
      edged(sprite, POCKET, PINK, [left + 1, top + tall - POCKET.length]);
      edged(sprite, TAIL, CREAM, [left + 1, top + tall - POCKET.length - 1]);
      fill(sprite, left + 2, top + tall - 3, 7, 1, DARK);
    } else {
      const x = Math.min(
        left + room - 9,
        Math.max(left, left + Math.round(second.at * (room - 1)) - 4),
      );
      edged(sprite, SECOND, CREAM, [x, top + 3]);
      fill(sprite, x + 2, top + 4, 1, 1, DARK);
      // Its own meter, over it.
      fill(sprite, x - 1, top - 1, 11, 3, DARK);
      fill(sprite, x, top, Math.round(second.share * 9), 1, CREAM);
    }
  }
  if (decoy) {
    const x = Math.min(
      left + room - 9,
      Math.max(left, left + Math.round(decoy.at * (room - 1)) - 4),
    );
    // Dark through and through, with a pale edge: a fish that is only the shape of one.
    edged(sprite, SECOND, decoy.isOver ? ORANGE : LIFT, [x, top + 3]);
    put(sprite, HOLLOW, decoy.isOver ? ORANGE : LIFT, [x, top + 3]);
    fill(sprite, x + 2, top + 4, 3, 3, DARK);
    fill(sprite, x + 1, top + 5, 5, 1, DARK);
    if (decoy.fooled > 0) {
      fill(sprite, x - 1, top - 1, 11, 3, DARK);
      fill(sprite, x, top, Math.round(decoy.fooled * 9), 1, ORANGE);
    }
  }
  if (three) {
    // Two fill up from the top until they strike. The third only has a ring in it.
    three.at.forEach((at, i) => {
      const wide = 13;
      const x = left + Math.round(at * room) - 6;
      const isSafe = i === three.safe;
      fill(sprite, x, top, wide, tall, SHADE);
      if (!isSafe) fill(sprite, x, top, wide, Math.round(three.near * tall), ORANGE);
      for (const end of [x, x + wide - 1]) fill(sprite, end, top, 1, tall, isSafe ? CREAM : ORANGE);
      const y = top + Math.floor((tall - 5) / 2);
      put(sprite, isSafe ? RING : CROSS, isSafe ? CREAM : DARK, [x + 4, y]);
    });
  }
  if (echo) {
    const x = Math.min(left + room - 9, Math.max(left, left + Math.round(echo.at * room) - 4));
    put(sprite, HOLLOW, echo.isBoth ? GOLD : LIFT, [x, top + Math.floor((tall - 5) / 2)]);
  }
  if (middle) {
    // Gold on the bar, with a bright edge where it ends.
    const wide = Math.max(3, Math.round(middle.wide * room));
    const x = Math.max(left, left + Math.round((middle.at - middle.wide / 2) * room));
    const long = Math.min(wide, left + room - x);
    fill(sprite, x, top, long, tall, middle.isIn ? GOLD : SHADE);
    for (const end of [x, x + long - 1]) fill(sprite, end, top, 1, tall, DARK);
    if (middle.isGrown) {
      for (const y of [top, top + tall - 1]) fill(sprite, x + 1, y, long - 2, 1, CREAM);
    }
  }
  if (wave) {
    const x = left + Math.round(wave.at * room) - 4;
    const y = top + tall - WAVE.length;
    if (wave.isLeaves) edged(sprite, GUST, ORANGE, [x, y], wave.way < 0);
    else {
      edged(sprite, WAVE, BLUE, [x, y], wave.way < 0);
      put(sprite, FOAM, CREAM, [x, y], wave.way < 0);
    }
  }
}

/** Over the fish. `lies` is where the track is, `fish` where its marker. */
export function drawMomentsOver(
  sprite: Sprite,
  {
    fall,
    ready,
    burns,
    burst,
    conker,
    tiptoe,
    tune,
    taps,
    ring,
    piece,
    parry,
    steam,
    ball,
    storm,
    blade,
    decoy,
    isIce,
    signs,
    eclipse,
    strikes,
    grates,
    cross,
    spell,
    bomb,
    kick,
    lines,
    stars,
    upside,
    seams,
    colours,
    looks,
  }: MomentPicture,
  lies: Track,
  fish: Box,
): void {
  if (looks) drawLooks(sprite, looks, 'over', lies, fish);
  const { left, top, room, tall } = lies;
  const middle = fish.left + Math.floor(fish.width / 2);
  if (burns !== undefined) {
    const rows = FLAMES[burns];
    put(sprite, rows, ORANGE, [middle - 4, Math.max(top, fish.top - 2)]);
    fill(sprite, middle - 2 + burns * 3, fish.top + fish.height, 2, 1, ORANGE);
  }
  if (ready?.kind === 'hand') drawFingers(sprite, ready.share, lies, fish);
  if (ready?.kind === 'slam' && ready.share > 0) {
    // It hangs over the meter, and comes nearer to the track the longer the fish is held.
    const y = Math.round(ready.share * (top - LID.length));
    if (ready.share >= 0.4) {
      const [rows, colour] = ready.isBrick ? ([BRICK, CREAM] as const) : ([LID, ORANGE] as const);
      edged(sprite, rows, colour, [middle - 5, y]);
    }
    drawGauge(sprite, ready.share, lies);
  }
  if (ready?.kind === 'grapnel') {
    // It is let down over the fish, hooks first.
    const y = Math.round(ready.share * (top - HOOKS.length + 1));
    if (ready.share >= 0.4) edged(sprite, HOOKS, CREAM, [middle - 4, y]);
    drawGauge(sprite, ready.share, lies);
  }
  if (ready?.kind === 'drapes') drawGauge(sprite, ready.share, lies);
  if (taps && !burst) {
    // Beside the fish, and gone while it is too soon for another.
    for (const side of [-1, 1]) {
      const x = side < 0 ? fish.left - 7 : fish.left + fish.width + 2;
      if (x < left || x + 5 > left + room || !(taps.isReady || taps.isHit)) continue;
      edged(sprite, TAP, taps.isHit ? GREEN : CREAM, [x, top + Math.floor((tall - 5) / 2)]);
    }
  }
  if (tune) drawTune(sprite, tune, lies, fish);
  if (tiptoe !== undefined) {
    // Feet to both sides of the fish, one down and one up.
    for (const side of [0, 1] as const) {
      const x = side === 0 ? fish.left - 6 : fish.left + fish.width + 3;
      if (x < left || x + 3 > left + room) continue;
      const up = side === tiptoe ? 3 : 0;
      edged(sprite, FOOT, CREAM, [x, top + tall - FOOT.length - 1 - up], side === 1);
    }
    // Ice, all along the lower edge, with a crack here and there.
    if (isIce) {
      fill(sprite, left, top + tall - 1, room, 1, BLUE);
      for (let x = left + 5; x < left + room - 2; x += 13) {
        fill(sprite, x, top + tall - 1, 2, 1, CREAM);
      }
    }
  }
  if (ready?.kind === 'whirl' || ready?.kind === 'hole') drawGauge(sprite, ready.share, lies);
  if (ready?.kind === 'shots') {
    drawGauge(sprite, ready.share, lies);
    // One of the small ones over the fish, nose down, once it may be fired.
    if (ready.share >= 1) edged(sprite, SPRAT, CREAM, [middle - 2, Math.max(1, top - 6)]);
  }
  if (ready?.kind === 'charge') drawGauge(sprite, ready.share, lies);
  if (ready?.kind === 'breaks') {
    // The hammer comes nearer the longer the fish is held.
    if (ready.share >= 0.4) {
      edged(sprite, HAMMER, GOLD, [middle - 4, Math.round(ready.share * (top - HAMMER.length))]);
    }
    drawGauge(sprite, ready.share, lies);
  }
  if (decoy) drawGauge(sprite, decoy.share, lies);
  if (signs) drawSigns(sprite, signs, lies);
  if (eclipse) drawEclipse(sprite, eclipse, lies, fish);
  if (strikes) drawStrikes(sprite, strikes, lies, fish);
  if (grates) drawGrates(sprite, grates, lies);
  // Two brows, drawn together.
  if (cross) edged(sprite, BROWS, ORANGE, [middle - 4, Math.max(1, top - 5)]);
  if (spell) {
    const x = Math.min(left + room - 9, Math.max(left, left + Math.round(spell.at * room) - 4));
    const colour = spell.isGoing || !spell.isReady ? LIFT : spell.isGood ? GREEN : PINK;
    const y = top + Math.max(0, Math.floor((tall - 9) / 2));
    edged(sprite, spell.isGood ? FLOWER : THORNS, colour, [x, y]);
    // The good one has a bright heart, and the cursed one a hole.
    fill(sprite, x + 3, y + 3, 3, 3, spell.isGood && spell.isReady ? CREAM : DARK);
  }
  if (bomb) drawBomb(sprite, bomb, lies, fish);
  if (lines) drawLines(sprite, lines, lies, fish);
  if (stars) drawStars(sprite, stars, lies, fish);
  if (colours) drawColours(sprite, colours, lies);
  if (upside !== undefined) {
    // A hat over the fish, on its crown.
    edged(sprite, WRONG_HAT, CREAM, [middle - 4, Math.max(1, top - 6)]);
  }
  if (seams) {
    // A button for each that is sewn.
    const from = Math.min(left + room - 15, Math.max(left, middle - 7));
    for (let i = 0; i < seams.of; i++) {
      const isSewn = i < seams.count;
      edged(sprite, BUTTON, isSewn ? GOLD : LIFT, [from + i * 6, Math.max(1, top - 5)]);
    }
  }
  if (kick) {
    // Two chevrons before its nose, or behind it once it is off.
    const colour = kick.isGone ? CREAM : ORANGE;
    for (const i of [0, 1]) {
      const x = kick.way > 0 ? fish.left + fish.width + 2 + i * 4 : fish.left - 5 - i * 4;
      if (x < left || x + 3 > left + room) continue;
      edged(sprite, CHEVRON, colour, [x, top + Math.floor((tall - 5) / 2)], kick.way < 0);
    }
  }
  if (blade) {
    // Drawn back over the fish, and down on it with each lunge; one notch is lit for each.
    const isLunging = blade.lunges !== undefined;
    const y = isLunging ? Math.max(0, top - FOIL.length + 3) : Math.round((1 - blade.share) * 3);
    if (blade.share >= 0.4) edged(sprite, FOIL, CREAM, [middle - 2, y]);
    if (blade.lunges !== undefined) {
      for (let i = 0; i < blade.of; i++) {
        const x = middle - blade.of * 2 + i * 4;
        fill(sprite, x, top + tall - 3, 3, 3, DARK);
        fill(sprite, x + 1, top + tall - 2, 1, 1, i < blade.lunges ? GOLD : LIFT);
      }
    }
    drawGauge(sprite, blade.share, lies);
  }
  if (steam?.isFull) {
    // Full, and a cloud over the fish that asks to be let out.
    drawGauge(sprite, 1, lies);
    edged(sprite, PUFFS[steam.puff], CREAM, [middle - 3, Math.max(1, top - 6)]);
  }
  if (storm) drawStorm(sprite, storm, lies);
  if (ball) drawBall(sprite, ball, lies);
  if (ring) drawRing(sprite, ring, lies, fish);
  if (parry) drawParry(sprite, parry, lies);
  if (piece) {
    const x = Math.min(left + room - 7, Math.max(left, left + Math.round(piece.at * room) - 3));
    const y = Math.round((top + tall - COG.length) * (1 - piece.high));
    if (piece.high > 0) {
      fill(sprite, x, top + tall - 2, 7, 2, DARK);
      fill(sprite, x + 1, top + tall - 1, 5, 1, CREAM);
    }
    edged(sprite, COG, piece.isGoing ? ORANGE : GOLD, [x, y]);
  }
  if (burst) drawBurst(sprite, burst, lies, fish);
  if (conker) {
    const x = Math.min(left + room - 7, Math.max(left, left + Math.round(conker.at * room) - 3));
    // Two posts and a line, where it will come down: out from between them.
    fill(sprite, x - 2, top + tall - 3, 11, 3, DARK);
    fill(sprite, x - 1, top + tall - 2, 9, 1, ORANGE);
    for (const post of [x - 1, x + 7]) fill(sprite, post, top + tall - 3, 1, 2, ORANGE);
    const y = Math.round((top + tall - CONKER.length) * (1 - conker.high));
    edged(sprite, CONKER, GREEN, [x, y]);
    put(sprite, NUT, DARK, [x, y]);
  }
  if (fall?.of === 'crumb') {
    const x = Math.min(left + room - 7, Math.max(left, left + Math.round(fall.at * room) - 3));
    const y = Math.round((top + tall - CRUMB.length - 1) * (1 - fall.high));
    if (fall.high > 0) {
      fill(sprite, x, top + tall - 2, 7, 2, DARK);
      fill(sprite, x + 1, top + tall - 1, 5, 1, CREAM);
    }
    edged(sprite, CRUMB, fall.isGoing ? ORANGE : GOLD, [x, y]);
    fill(sprite, x + 2, y + 3, 3, 1, CREAM);
  } else if (fall && fall.of !== 'dumpling') {
    const isPetal = fall.of === 'petal';
    const rows = isPetal ? BLOSSOM : PARCEL;
    // A petal goes to and fro on its way down, and a parcel hangs from a sheet of paper.
    const sways = isPetal && fall.high > 0 ? Math.round(Math.sin(fall.high * 14) * 3) : 0;
    const spot = left + Math.round(fall.at * room) - 3;
    const x = Math.min(left + room - 7, Math.max(left, spot));
    const y = Math.round((top + tall - rows.length) * (1 - fall.high));
    if (fall.high > 0) {
      fill(sprite, x, top + tall - 2, 7, 2, DARK);
      fill(sprite, x + 1, top + tall - 1, 5, 1, CREAM);
      if (!isPetal && y >= 4) edged(sprite, ['.#####.', '#######'], CREAM, [x, y - 4]);
    }
    const colour = fall.isGoing ? SHADE : isPetal ? PINK : ORANGE;
    edged(sprite, rows, colour, [Math.min(left + room - 7, Math.max(left, x + sways)), y]);
    if (isPetal) fill(sprite, Math.max(left, x + sways) + 2, y + 2, 3, 2, GOLD);
  } else if (fall) {
    const x = Math.min(left + room - 7, Math.max(left, left + Math.round(fall.at * room) - 3));
    const rests = top + tall - DUMPLING.length;
    const y = Math.round(rests * (1 - fall.high));
    if (fall.high > 0) {
      // Where it will lie.
      fill(sprite, x, top + tall - 2, 7, 2, DARK);
      fill(sprite, x + 1, top + tall - 1, 5, 1, CREAM);
    }
    edged(sprite, DUMPLING, fall.isGoing ? SHADE : CREAM, [x, y]);
    put(sprite, PLEATS, fall.isGoing ? CREAM : ORANGE, [x, y]);
  }
}

/** Three lamps on the track with one, two and three pips. The next one is bright, and what was touched burns. */
function drawSigns(
  sprite: Sprite,
  { at, lit, isGoing }: NonNullable<MomentPicture['signs']>,
  { left, top, room, tall }: Track,
): void {
  at.forEach((place, i) => {
    const x = Math.min(left + room - 7, Math.max(left, left + Math.round(place * room) - 3));
    const isLit = i < lit;
    const isNext = i === lit;
    const colour = isLit ? GOLD : isNext ? (isGoing ? ORANGE : CREAM) : LIFT;
    edged(sprite, SIGNAL, colour, [x, top]);
    if (!isLit) fill(sprite, x + 2, top + 2, 3, 3, DARK);
    fill(sprite, x - 1, top + tall - 4, 9, 4, DARK);
    for (let pip = 0; pip <= i; pip++) {
      fill(sprite, x + 3 - i + pip * 2, top + tall - 3, 1, 2, isLit ? GOLD : CREAM);
    }
  });
}

/** The sky over the fish: a fork for each that the next stroke will have, and the gauge until it comes. */
function drawStrikes(
  sprite: Sprite,
  { share, count, of }: NonNullable<MomentPicture['strikes']>,
  lies: Track,
  fish: Box,
): void {
  drawGauge(sprite, share, lies);
  const next = (count % of) + 1;
  const middle = fish.left + Math.floor(fish.width / 2);
  const { left, top, room } = lies;
  const wide = of * 6 - 1;
  const from = Math.min(left + room - wide, Math.max(left, middle - Math.floor(wide / 2)));
  for (let i = 0; i < of; i++) {
    const isLit = i < next && share >= 0.4;
    edged(sprite, FORK, isLit ? GOLD : LIFT, [from + i * 6, Math.max(1, top - 7)]);
  }
}

/** Two gates over the track, and what is left of their time between them. */
function drawGrates(
  sprite: Sprite,
  { share, shut }: NonNullable<MomentPicture['grates']>,
  lies: Track,
): void {
  const { left, top, room, tall } = lies;
  if (!shut) {
    drawGauge(sprite, share, lies);
    return;
  }
  // They stand clear of the fish that is between them.
  const [from, to] = [
    Math.max(left + 1, left + Math.round(shut.from * room) - 8),
    Math.min(left + room - 4, left + Math.round(shut.to * room) + 6),
  ];
  for (const x of [from, to]) {
    fill(sprite, x - 1, top - 3, 5, tall + 4, DARK);
    for (const bar of [x, x + 2]) fill(sprite, bar, top - 2, 1, tall + 2, GOLD);
    for (const y of [top, top + tall - 3]) fill(sprite, x, y, 3, 1, CREAM);
  }
  const room2 = to - from - 5;
  fill(sprite, from + 4, top - 1, room2, 1, DARK);
  fill(sprite, from + 4, top - 1, Math.max(1, Math.round(shut.left * room2)), 1, GOLD);
}

/** Folds of light that hang from the upper edge, a stretch of the track for each. */
function drawAurora(
  sprite: Sprite,
  { lit, of, share, isFull }: NonNullable<MomentPicture['aurora']>,
  lies: Track,
): void {
  const { left, top, room } = lies;
  const wide = Math.floor(room / of);
  for (let i = 0; i < of; i++) {
    const from = left + i * wide;
    const colour = [GREEN, BLUE, VIOLET][i % 3] ?? GREEN;
    if (i >= lit) {
      // The next one comes along the edge.
      if (i === lit) fill(sprite, from, top, Math.round(share * wide), 1, colour);
      continue;
    }
    for (let x = 0; x < wide - 1; x++) {
      const long = [4, 5, 3, 4, 2, 3][(x + i * 2) % 6] ?? 3;
      fill(sprite, from + x, top, 1, long, colour);
      if (isFull) fill(sprite, from + x, top + long, 1, 1, CREAM);
    }
  }
}

/** A small page over the fish, with a line on it for each that is written. */
function drawLines(
  sprite: Sprite,
  { done, of, share }: NonNullable<MomentPicture['lines']>,
  lies: Track,
  fish: Box,
): void {
  const { left, top, room } = lies;
  drawGauge(sprite, share, lies);
  const wide = 13;
  const long = of * 2 + 1;
  const middle = fish.left + Math.floor(fish.width / 2);
  const x = Math.min(left + room - wide, Math.max(left, middle - 6));
  const y = Math.max(1, top - long - 1);
  fill(sprite, x - 1, y - 1, wide + 2, long + 2, DARK);
  fill(sprite, x, y, wide, long, CREAM);
  for (let i = 0; i < of; i++) {
    const words = i < done ? 9 - (i % 2) * 2 : i === done ? Math.round(share * 8) : 0;
    if (words > 0) fill(sprite, x + 2, y + 1 + i * 2, words, 1, i < done ? DARK : ORANGE);
  }
}

/** Seven fields along the upper edge, and the next of them fills. Each colour has its own height too. */
function drawColours(
  sprite: Sprite,
  { count, share }: NonNullable<MomentPicture['colours']>,
  { left, top, room }: Track,
): void {
  const inks = [PINK, ORANGE, GOLD, GREEN, BLUE, CREAM, VIOLET];
  const wide = Math.floor(room / COLOURS);
  fill(sprite, left, top, room, 3, DARK);
  for (let i = 0; i < COLOURS; i++) {
    const x = left + i * wide;
    const ink = inks[i] ?? CREAM;
    if (i < count) fill(sprite, x, top, wide - 1, 2, ink);
    else if (i === count % COLOURS) fill(sprite, x, top, Math.round((wide - 1) * share), 1, ink);
  }
}

/** The stars that were had, over the fish, and the one that comes down on the track with what is left of its time. */
function drawStars(
  sprite: Sprite,
  { share, count, of, star }: NonNullable<MomentPicture['stars']>,
  lies: Track,
  fish: Box,
): void {
  const { left, top, room, tall } = lies;
  drawGauge(sprite, share, lies);
  const wide = of * 6 - 1;
  const middle = fish.left + Math.floor(fish.width / 2);
  const from = Math.min(left + room - wide, Math.max(left, middle - Math.floor(wide / 2)));
  for (let i = 0; i < of; i++) {
    edged(sprite, STAR, i < count % of ? GOLD : LIFT, [from + i * 6, Math.max(1, top - 6)]);
  }
  if (!star) return;
  const x = Math.min(left + room - 5, Math.max(left, left + Math.round(star.at * room) - 2));
  const down = top + tall - 6;
  const y = Math.max(1, down - Math.round(star.high * (down - 1)));
  edged(sprite, STAR, GOLD, [x, y]);
  if (star.high === 0)
    fill(sprite, x, top + tall - 1, Math.max(1, Math.round(star.left * 5)), 1, CREAM);
}

/** The bomb where it lies, with its fuse burning down, or the next one over the fish once it is there. */
function drawBomb(
  sprite: Sprite,
  { share, lies: bomb }: NonNullable<MomentPicture['bomb']>,
  lies: Track,
  fish: Box,
): void {
  const { left, top, room, tall } = lies;
  if (!bomb) {
    drawGauge(sprite, share, lies);
    if (share >= 1) {
      edged(sprite, BOMB, ORANGE, [
        fish.left + Math.floor(fish.width / 2) - 2,
        Math.max(1, top - 7),
      ]);
    }
    return;
  }
  const x = Math.min(left + room - 5, Math.max(left, left + Math.round(bomb.at * room) - 2));
  edged(sprite, BOMB, bomb.left < 0.34 ? ORANGE : CREAM, [x, top + tall - BOMB.length]);
  fill(sprite, x + 1, top + tall - 4, 2, 1, DARK);
  // What is left of the fuse, over it.
  const long = Math.max(1, Math.round(bomb.left * 7));
  fill(sprite, x - 1, top - 1, 9, 3, DARK);
  fill(sprite, x, top, long, 1, ORANGE);
  fill(sprite, x + long - 1, top, 1, 1, CREAM);
}

/** The moon slides over the sun above the fish, and while it is dark the whole track has a rim of fire. */
function drawEclipse(
  sprite: Sprite,
  { share, left: dark }: NonNullable<MomentPicture['eclipse']>,
  lies: Track,
  fish: Box,
): void {
  const { left, top, room, tall } = lies;
  const middle = fish.left + Math.floor(fish.width / 2);
  const y = Math.max(2, top - 7);
  if (dark > 0) {
    const half = Math.round((dark * room) / 2);
    for (const edge of [top, top + tall - 1]) {
      fill(sprite, left, edge, room, 1, DARK);
      fill(sprite, left + Math.floor(room / 2) - half, edge, half * 2, 1, ORANGE);
    }
    edged(sprite, RAYS, GOLD, [middle - 5, y - 2]);
    edged(sprite, MOON, CREAM, [middle - 3, y]);
    put(sprite, ['.###.', '#####', '#####', '#####', '.###.'], DARK, [middle - 2, y + 1]);
    return;
  }
  drawGauge(sprite, share, lies);
  if (share < 0.3) return;
  edged(sprite, MOON, GOLD, [middle - 3, y]);
  // So much of it the moon has covered, from the right.
  const covered = Math.min(6, Math.round(share * 6));
  fill(sprite, middle + 4 - covered, y + 1, covered, 5, DARK);
}

/** How far out a ring is first seen, in pixels. */
const OPENS = 26;
/** A ring with its corners cut that closes round the fish. It is thick and pale while a press is good. */
function drawRing(
  sprite: Sprite,
  { away, isNow }: NonNullable<MomentPicture['ring']>,
  { left, top, room, tall }: Track,
  fish: Box,
): void {
  const apart = Math.round(away * OPENS) + 1;
  const [from, to] = [fish.left - 1 - apart, fish.left + fish.width + apart];
  const colour = isNow ? CREAM : GOLD;
  // Where it is to be: two short marks above and below the fish.
  for (const y of [top, top + tall - 1]) fill(sprite, fish.left, y, fish.width, 1, LIFT);
  for (const [x, inwards] of [
    [from, 1],
    [to, -1],
  ] as const) {
    if (x < left || x >= left + room) continue;
    fill(sprite, x - 1, top, 3, tall, DARK);
    fill(sprite, x, top + 2, 1, tall - 4, colour);
    // The bend at both ends of each side.
    for (const y of [top + 1, top + tall - 2]) fill(sprite, x + inwards, y, 1, 1, colour);
    for (const y of [top, top + tall - 1]) {
      fill(sprite, inwards > 0 ? x + 2 : x - 4, y, 3, 1, colour);
    }
    if (isNow) fill(sprite, x + inwards, top + 2, 1, tall - 4, colour);
  }
}

/** The mark, and a parcel that flies at it from the far end. Both light up while a press is good. */
function drawParry(
  sprite: Sprite,
  { at, from, away, isNow }: NonNullable<MomentPicture['parry']>,
  { left, top, room, tall }: Track,
): void {
  const inside = (x: number, wide: number) => Math.min(left + room - wide, Math.max(left, x));
  const mark = inside(left + Math.round(at * room) - 5, 11);
  const colour = isNow ? GREEN : CREAM;
  // Four corners round the spot.
  for (const x of [mark, mark + 8]) {
    for (const y of [top, top + tall - 1]) {
      fill(sprite, x - 1, y === top ? y : y - 1, 5, 2, DARK);
      fill(sprite, x, y, 3, 1, colour);
    }
  }
  for (const x of [mark, mark + 10]) {
    fill(sprite, x, top + 1, 1, 2, colour);
    fill(sprite, x, top + tall - 3, 1, 2, colour);
  }
  const end = from > 0 ? left + room : left - 7;
  const x = inside(Math.round(mark + 2 + (end - mark - 2) * away), 7);
  const y = top + Math.floor((tall - PARCEL.length) / 2);
  edged(sprite, PARCEL, isNow ? CREAM : ORANGE, [x, y]);
  // Lines behind it say which way it goes.
  if (away > 0.05) {
    for (const [i, row] of [1, 5].entries()) {
      const tail = from > 0 ? x + 9 + i : x - 5 - i;
      if (tail >= left && tail + 3 <= left + room) fill(sprite, tail, y + row, 3, 1, CREAM);
    }
  }
}

/** A round stone, and a small cloud in two pictures. */
const STONE = ['.###.', '#####', '#####', '#####', '.###.'];
const CLOUDS = [
  ['...###.....', '.#######...', '###########', '###########', '.#########.'],
  ['....###....', '..#######..', '###########', '###########', '.#########.'],
] as const;
const SPARK = ['..##', '.##.', '####', '.##.', '##..', '#...'];

/** Where the stone comes down, and the stone. Marks beside the spot say how many times it has bounced. */
function drawBall(
  sprite: Sprite,
  { lands, at, high, isNear, row }: NonNullable<MomentPicture['ball']>,
  { left, top, room, tall }: Track,
): void {
  const inside = (share: number, wide: number) =>
    Math.min(left + room - wide, Math.max(left, left + Math.round(share * room) - (wide >> 1)));
  const spot = inside(lands, 11);
  const colour = isNear ? GREEN : CREAM;
  fill(sprite, spot - 1, top + tall - 3, 13, 3, DARK);
  fill(sprite, spot, top + tall - 2, 11, 1, colour);
  for (const x of [spot, spot + 10]) fill(sprite, x, top + tall - 4, 1, 3, colour);
  for (let i = 0; i < Math.min(row, 5); i++)
    fill(sprite, spot + 1 + i * 2, top + tall - 1, 1, 1, GOLD);
  const y = Math.round((top + tall - STONE.length - 1) * (1 - high));
  edged(sprite, STONE, isNear ? GREEN : CREAM, [inside(at, 5), y]);
}

/** The storm over the track, rain under it while the fish is there, and how near its thunder is. */
function drawStorm(
  sprite: Sprite,
  { at, share, isOver, puff }: NonNullable<MomentPicture['storm']>,
  lies: Track,
): void {
  const { left, top, room, tall } = lies;
  const wide = 11;
  const x = Math.min(left + room - wide, Math.max(left, left + Math.round(at * room) - 5));
  drawGauge(sprite, share, lies);
  if (isOver) {
    for (let i = 0; i < 4; i++) {
      const fall = (i * 3 + puff * 2) % Math.max(2, tall - 3);
      fill(sprite, x + 1 + i * 3, top + 1 + fall, 1, 2, BLUE);
    }
  }
  const y = Math.max(1, top - 5);
  if (share >= 0.7) edged(sprite, SPARK, GOLD, [x + 4, y + 4]);
  edged(sprite, CLOUDS[puff], isOver ? CREAM : BLUE, [x, y]);
}

/** How far off a note is first seen, in pixels. */
const RUNS = 40;
/** Notes that run to the fish from both sides, and how near it is to sleep. */
function drawTune(
  sprite: Sprite,
  { notes, isNow, sleepy, isHit }: NonNullable<MomentPicture['tune']>,
  lies: Track,
  fish: Box,
): void {
  const { left, top, room, tall } = lies;
  drawGauge(sprite, sleepy, lies);
  // Two posts by the fish, where a note is to be hit. They light up while a press is good.
  for (const side of [-1, 1]) {
    const x = side < 0 ? fish.left - 3 : fish.left + fish.width + 2;
    if (x < left || x >= left + room) continue;
    fill(sprite, x - 1, top, 3, tall, DARK);
    fill(sprite, x, top, 1, tall, isHit ? GREEN : isNow ? CREAM : LIFT);
  }
  // The nearest is drawn last, and lies over the others.
  for (const share of [...notes].reverse()) {
    const away = Math.round(share * RUNS);
    for (const side of [-1, 1]) {
      const x = side < 0 ? fish.left - 5 - away : fish.left + fish.width + away;
      if (x < left || x + 5 > left + room) continue;
      edged(sprite, NOTE, share < 0.12 ? CREAM : GOLD, [x, top + 2]);
    }
  }
  if (sleepy >= 1) {
    const x = Math.min(left + room - 4, fish.left + fish.width + 1);
    edged(sprite, ZED, CREAM, [x, Math.max(1, top - 4)]);
  }
}

/** Along the lower edge of the track: it fills from both ends and is whole, and bright, when it meets. */
function drawGauge(sprite: Sprite, share: number, { left, top, room, tall }: Track): void {
  const isFull = share >= 1;
  const half = Math.round((share * room) / 2);
  fill(sprite, left, top + tall - 2, room, 2, DARK);
  for (const x of [left, left + room - half]) {
    fill(sprite, x, top + tall - 1, half, 1, isFull ? CREAM : ORANGE);
  }
  if (!isFull) return;
  fill(sprite, left, top, room, 1, GOLD);
  fill(sprite, left, top + tall - 2, room, 1, GOLD);
}

/** Two halves of a curtain that come in from the ends, on rings, with a few stars sewn on. */
function drawCurtains(
  sprite: Sprite,
  { share, isDay }: NonNullable<MomentPicture['ready']>,
  { left, top, room }: Track,
): void {
  // Those of the day are shut at first, and go back to both sides.
  const wide = Math.round(((isDay ? 1 - share : share) * room) / 2);
  const cloth = isDay ? GOLD : BLUE;
  if (wide < 3) return;
  fill(sprite, left, top, room, 1, GOLD);
  for (const side of [0, 1]) {
    for (let i = 0; i < wide; i++) {
      const x = side === 0 ? left + i : left + room - 1 - i;
      const isHem = i === wide - 1;
      // Folds, by their length and their shade, so that it is cloth without colour as well. Short, so that the bar is seen under them.
      const long = 3 + (i % 6 < 3 ? 1 : 0);
      fill(sprite, x, top + 1, 1, long, isHem ? CREAM : i % 6 < 3 ? cloth : isDay ? ORANGE : DARK);
      if (i % 12 === 7) fill(sprite, x, top + 2, 1, 1, GOLD);
    }
  }
}

/** Three fingers to each side of the fish, which close as the hand makes ready. */
function drawFingers(sprite: Sprite, share: number, { left, room, top, tall }: Track, fish: Box) {
  if (share < 0.15) return;
  const apart = Math.round((1 - share) * 12);
  for (const side of [-1, 1]) {
    const x = side < 0 ? fish.left - 3 - apart : fish.left + fish.width + 2 + apart;
    if (x < left + 1 || x > left + room - 2) continue;
    for (const [i, y] of [top, top + Math.floor(tall / 2) - 1, top + tall - 3].entries()) {
      const long = i === 1 ? 5 : 4;
      const from = side < 0 ? x - long + 1 : x;
      fill(sprite, from - 1, y, long + 2, 3, DARK);
      fill(sprite, from, y + 1, long, 1, GREEN);
      fill(sprite, x, y + 1, 1, 1, CREAM);
    }
  }
}

function drawBurst(
  sprite: Sprite,
  { share, by }: NonNullable<MomentPicture['burst']>,
  { left, top, room, tall }: Track,
  fish: Box,
): void {
  const colour =
    by === 'hand'
      ? GREEN
      : by === 'charge'
        ? ORANGE
        : by === 'grapnel' || by === 'taps' || by === 'whirl' || by === 'hole'
          ? BLUE
          : by === 'steam' || by === 'bolt'
            ? CREAM
            : by === 'parry'
              ? GREEN
              : GOLD;
  // The whole track rings.
  if (share < 0.5) {
    for (const y of [top, top + tall - 1]) fill(sprite, left, y, room, 1, colour);
  }
  const reach = Math.round(
    3 + share * (by === 'slam' || by === 'brick' || by === 'breaks' || by === 'steam' ? 34 : 24),
  );
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const away = reach - i * 4;
      if (away < 2) continue;
      const x = side < 0 ? fish.left - away : fish.left + fish.width - 1 + away;
      if (x < left || x >= left + room) continue;
      const short = i + (share > 0.5 ? 2 : 0);
      if (tall - short * 2 < 1) continue;
      fill(sprite, x, top + short, 1, tall - short * 2, i === 0 ? CREAM : colour);
    }
  }
  if (by === 'grapnel') {
    edged(sprite, HOOKS, CREAM, [fish.left + Math.floor(fish.width / 2) - 4, top - 1]);
  }
  if (by === 'drapes') {
    // It is night, all along.
    for (let x = left + 6; x < left + room - 6; x += 18) edged(sprite, STAR, CREAM, [x, top + 1]);
  }
  if (by === 'seams') {
    edged(sprite, BUTTON, CREAM, [fish.left + Math.floor(fish.width / 2) - 2, top - 2]);
  }
  if (by === 'breaks') {
    edged(sprite, HAMMER, GOLD, [fish.left + Math.floor(fish.width / 2) - 4, top - 2]);
  }
  if (by === 'stabs') edged(sprite, FOIL, CREAM, [fish.left + Math.floor(fish.width / 2) - 2, top]);
  if (by === 'brick') {
    edged(sprite, BRICK, CREAM, [fish.left + Math.floor(fish.width / 2) - 5, top - 1]);
  }
  // The lid is down on it.
  if (by === 'slam')
    edged(sprite, LID, ORANGE, [fish.left + Math.floor(fish.width / 2) - 5, top - 3]);
}
