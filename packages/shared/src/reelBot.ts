import type { FishPath } from './fishPath.ts';
import {
  fishNext,
  placeOf,
  type ReelResult,
  type ReelSetup,
  type ReelState,
  reelResult,
  startReel,
  stepReel,
} from './reel.ts';

/**
 * A stand-in player for tests and the balance tools. It is not part of the
 * game and nothing in the game may depend on how well it plays.
 *
 * It steers the bar's middle toward the fish, allowing for the distance the
 * bar needs to stop. `reactionSteps` is how old its view of the fish is: 0
 * sees the fish as it is, 15 at 60 steps a second sees it a quarter of a
 * second late, about what an attentive person manages.
 */
export interface BotRun extends ReelResult {
  /** The steps at which the bot pressed or released, as a browser would send them. */
  toggles: number[];
  /** And those of the second button, with a rod that has a beat. */
  beats?: number[];
}

/** How many steps off the beat it presses: always near it if it is quick, and often too far if it is slow. */
function beatMissedBy(beat: number, reactionSteps: number): number {
  return Math.round((((beat * 37) % 21) - 10) * (reactionSteps / 15));
}

/**
 * With a bar that stays where it is let go, the stand-in holds until it is where the fish
 * is, and presses again once the fish has left the middle of it. If that press would take
 * it the wrong way it lets go at once and presses once more.
 */
function wantsSwap({ bar, way, holding }: ReelState, setup: ReelSetup, fish: number): boolean {
  const off = fish - bar;
  if (holding) return off * way > 0;
  return Math.abs(off) > setup.barWidth / 6;
}

export function playReel(setup: ReelSetup, path: FishPath, reactionSteps: number): BotRun {
  const state = startReel(setup);
  const seen: number[] = [];
  const toggles: number[] = [];
  const beats: number[] = [];
  let holding = false;
  let fish = 0.5;
  while (state.outcome === 'fighting') {
    fish = fishNext(state, path, fish);
    const place = placeOf(state, fish);
    seen.push(place);
    const late = seen[Math.max(0, seen.length - 1 - reactionSteps)] ?? place;

    // Where the bar would come to rest if the input changed now.
    const braking = state.barSpeed >= 0 ? setup.drift : setup.push;
    const coast = (state.barSpeed * Math.abs(state.barSpeed)) / (2 * braking);
    const want = setup.swaps ? wantsSwap(state, setup, late) : late > state.bar + coast;
    if (want !== holding) {
      holding = want;
      toggles.push(state.step);
    }
    const { beat } = setup;
    // Which beat it has in mind, and whether this is the step it takes for it.
    const near = beat ? Math.round(state.step / beat.every) : 0;
    const beaten =
      beat !== undefined &&
      near > 0 &&
      !(beat.once && near > 1) &&
      state.step === near * beat.every + beatMissedBy(near, reactionSteps);
    if (beaten) beats.push(state.step);
    stepReel(state, setup, fish, holding, beaten);
  }
  return { ...reelResult(state, setup), toggles, ...(setup.beat && { beats }) };
}

/** A player who never touches the input, or never lets go of it. */
export function playWithoutSteering(
  setup: ReelSetup,
  path: FishPath,
  holding: boolean,
): ReelResult {
  const state = startReel(setup);
  let fish = 0.5;
  while (state.outcome === 'fighting') {
    fish = fishNext(state, path, fish);
    stepReel(state, setup, fish, holding);
  }
  return reelResult(state, setup);
}
