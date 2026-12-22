import { type FishPath, markOf } from './fishPath.ts';
import { type ReelResult, type ReelSetup, reelResult, startReel, stepReel } from './reel.ts';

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
}

export function playReel(setup: ReelSetup, path: FishPath, reactionSteps: number): BotRun {
  const state = startReel(setup);
  const seen: number[] = [];
  const toggles: number[] = [];
  let holding = false;
  while (state.outcome === 'fighting') {
    const fish = path.next();
    seen.push(markOf(fish));
    const late = seen[Math.max(0, seen.length - 1 - reactionSteps)] ?? markOf(fish);

    // Where the bar would come to rest if the input changed now.
    const braking = state.barSpeed >= 0 ? setup.drift : setup.push;
    const coast = (state.barSpeed * Math.abs(state.barSpeed)) / (2 * braking);
    const want = late > state.bar + coast;
    if (want !== holding) {
      holding = want;
      toggles.push(state.step);
    }
    stepReel(state, setup, fish, holding);
  }
  return { ...reelResult(state, setup), toggles };
}

/** A player who never touches the input, or never lets go of it. */
export function playWithoutSteering(
  setup: ReelSetup,
  path: FishPath,
  holding: boolean,
): ReelResult {
  const state = startReel(setup);
  while (state.outcome === 'fighting') stepReel(state, setup, path.next(), holding);
  return reelResult(state, setup);
}
