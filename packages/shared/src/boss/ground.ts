import type { Boss, MarkKind } from '@fishly/content';
import type { BossPhaseSecret, BossSecret } from '@fishly/content/secret';
import type { Random } from '../random.ts';
import type { BossEvent, BossFighter, Place } from './fight.ts';
import { onFloor } from './iceFloor.ts';
import { inLair, type Laid, type Mark, type Spot } from './marks.ts';
import { onSeaGround, onSeaWall, onSeaWater } from './seaWay.ts';

/**
 * What a great boss is fought on. `BossFight` is the frame that is the same for
 * all of them: the turns, the lines and the strength everybody shares, flames,
 * and when a mark lands. The ground knows where the fight is, what is struck
 * and in which order, and what a blow leaves behind.
 */
export interface BossGround {
  /** Whether a spot is in the fight at all. */
  holds(spot: Place): boolean;
  /** Whether somebody standing at a spot is struck by a mark. */
  isHit(mark: Mark, spot: Place): boolean;
  /** Somebody in the fight, on their feet, on every tick. */
  keep(one: BossFighter, now: number): void;
  /** Whether a player's line can get to it from where they stand. */
  mayCast(one: BossFighter): boolean;
  /** Where it lies while it is on the line, for lines thrown at it. */
  headAt(): Spot;
  /** A turn on the line begins, or it breaks loose. */
  hook(): void;
  breakLoose(now: number): void;
  /** Its strikes while it is loose. True once it lies still and can be hooked again. */
  strike(now: number): boolean;
  /** A mark has come down. */
  landed?(mark: Mark, now: number): void;
  /** Marks strike while it is on the line as well. */
  readonly strikesOnLine?: true;
  /**
   * Seconds after a mark has landed that it gets to somebody, for one that goes over the
   * ground; before that, less than nothing. Without anybody, the last it can be.
   */
  later?(mark: Mark, one?: BossFighter): number;
  /** A mark that strikes somebody costs them no flame: it was not theirs to be out of. */
  spares?(one: BossFighter): boolean;
  /** Whether it draws a boat along now, by its owner's id. */
  tows?(boat: string): boolean;
  /** Somebody's line has taken hold. */
  took?(one: BossFighter, now: number): void;
  /** Its next phase begins, and it is not yet to be fought. */
  phase?(now: number): void;
  /** Time goes by, in every stage. */
  tick?(now: number): void;
  /** What a player asks for that only this ground has. */
  saw?(one: BossFighter, facing: number, now: number): void;
  /** Somebody on the wall holds up a fork, or rings the bell. */
  work?(one: BossFighter, what: 'fork' | 'ring', now: number): void;
  /** Everything about the ground that a page has to know, for somebody who comes to see it. */
  news?(): BossEvent[];
  /** The fight is over. */
  end?(): void;
}

/** Whether a spot is where a boss is fought, whether or not it is awake. */
export const isOnGround = (boss: Boss, spot: Spot): boolean =>
  boss.ground === 'ring'
    ? inLair(boss, spot)
    : boss.ground === 'ice'
      ? onFloor(boss, spot)
      : onSeaGround(boss, spot);

/** Whether somebody there can take part in a fight: on their own feet, or at sea aboard a boat or up on the wall. */
export function takesPart(boss: Boss, spot: Spot, stands: 'foot' | 'boat'): boolean {
  if (boss.ground !== 'sea') return stands === 'foot' && isOnGround(boss, spot);
  return stands === 'boat' ? onSeaWater(boss, spot) : onSeaWall(boss, spot);
}

/** What the frame gives its ground to work with. */
export interface GroundTools<B extends Boss = Boss> {
  boss: B;
  secret: BossSecret;
  random: Random;
  phase(): BossPhaseSecret;
  /** Which phase it is, from 0. */
  number(): number;
  standing(): readonly BossFighter[];
  /** The players its strength is measured by. */
  counted(): number;
  /** Seconds that a kind of mark shows before it lands, now. */
  warning(kind: MarkKind): number;
  lay(now: number, laid: readonly Laid[]): readonly Mark[];
  say(event: BossEvent): void;
  /** The way it faces. */
  facing: number;
  /** Takes a share of the strength that is left of this phase off it, and never the last of it. */
  weaken(share: number): void;
  /** A flame goes out, as for a mark that struck. */
  hurt(one: BossFighter, now: number): void;
  /** Whether somebody has a line on it, and a line that comes off by itself, which costs nothing. */
  hasLine(id: string): boolean;
  letGo(id: string): void;
}
