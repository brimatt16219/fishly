import type { FishPath } from './fishPath.ts';
import {
  ballOn,
  bombReady,
  dodgeOn,
  fallOn,
  isFull,
  noteAfter,
  noteAt,
  parryOn,
  seamOn,
  signsOn,
  spellOn,
  starOn,
} from './moments.ts';
import {
  fishNext,
  hasSecond,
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

/**
 * How far to the side of the fish it keeps its bar, to have something that lies there as well:
 * only as far as the fish is still well inside, and only for what can be reached that way.
 */
function leansTo(state: ReelState, setup: ReelSetup, fish: number): number {
  for (const [i, moment] of (setup.moments ?? []).entries()) {
    const kept = state.moments?.each[i];
    // Out from under what comes down on it, if the fish still fits.
    const danger = moment.kind === 'dodge' && kept && dodgeOn(moment, kept, state.step);
    if (danger && danger.high < 0.5) {
      const off = danger.at - fish;
      if (Math.abs(off) < setup.barWidth * 0.85) return setup.barWidth * (off > 0 ? -0.36 : 0.36);
    }
    // And between two fish, while both of them fit.
    if (moment.kind === 'pair' && kept && kept.done === 0) {
      const off = kept.spot - fish;
      if (Math.abs(off) < setup.barWidth * 0.85) return off / 2;
    }
    // And between a fish and what is remembered of it.
    if (moment.kind === 'echo' && kept) {
      const off = kept.spot - fish;
      if (Math.abs(off) < setup.barWidth * 0.85) return off / 2;
    }
    // Off a dark fish that is not real, as far as the real one lets it, once it has been on it for a while.
    if (moment.kind === 'decoy' && kept && kept.count > moment.fools * 0.3) {
      const off = kept.spot - fish;
      if (Math.abs(off) < setup.barWidth) return (off > 0 ? -1 : 1) * setup.barWidth * 0.16;
    }
    // To a good spell, and off a cursed one, as far as the fish lets it.
    const spell = moment.kind === 'spells' && kept && spellOn(moment, kept, state.step);
    if (spell && spell.left < 0.8) {
      const off = spell.at - fish;
      const most = setup.barWidth * 0.34;
      if (spell.isGood && Math.abs(off) < most + setup.barWidth / 2) {
        return Math.min(most, Math.max(-most, off));
      }
      if (!spell.isGood && Math.abs(off) < setup.barWidth) return off > 0 ? -most : most;
    }
    // To a piece of the rod that lies there, or to the mark that something flies at.
    const mark =
      kept && moment.kind === 'breaks' && kept.count > 0
        ? kept.spot
        : kept && moment.kind === 'parry'
          ? parryOn(moment, kept, state.step)?.at
          : kept && moment.kind === 'bounce'
            ? ballOn(moment, kept, state.step)?.lands
            : kept && moment.kind === 'signs'
              ? signsOn(moment, kept, state.step)?.at[kept.count]
              : kept && moment.kind === 'stars'
                ? starOn(moment, kept, state.step)?.at
                : kept && moment.kind === 'seams'
                  ? seamOn(moment, kept, state.step)?.stitches.find(({ isSewn }) => !isSewn)?.at
                  : undefined;
    if (mark !== undefined) {
      const off = mark - fish;
      const most = setup.barWidth * 0.3;
      if (Math.abs(off) < most + setup.barWidth / 2) return Math.min(most, Math.max(-most, off));
    }
    const thing = moment.kind === 'falls' && kept && fallOn(moment, kept, state.step);
    if (!thing) continue;
    const off = thing.at - fish;
    const most = setup.barWidth * 0.3;
    if (Math.abs(off) < most + setup.barWidth / 2) return Math.min(most, Math.max(-most, off));
  }
  return 0;
}

/** Whether a charge has been full for as long as it takes the stand-in to see it. */
const fires = (state: ReelState, setup: ReelSetup, reactionSteps: number): boolean =>
  setup.moments?.some((moment, i) => {
    const kept = state.moments?.each[i];
    // A bomb as soon as there is one, and with the fish on the bar.
    if (moment.kind === 'bombs') {
      return (
        kept !== undefined &&
        state.inside &&
        state.step > reactionSteps * 2 &&
        bombReady(moment, kept, state.step - reactionSteps) >= 1
      );
    }
    return (
      (moment.kind === 'charge' || (moment.kind === 'shots' && (kept?.done ?? 0) < moment.most)) &&
      kept !== undefined &&
      kept.held >= moment.holds &&
      state.step - kept.near > reactionSteps
    );
  }) ?? false;

/** Whether it presses for a ring that meets, for what flies at a mark, or to let go of a full tank. */
const meets = (state: ReelState, setup: ReelSetup, reactionSteps: number): boolean =>
  setup.moments?.some((moment, i) => {
    const kept = state.moments?.each[i];
    if (!kept) return false;
    if (moment.kind === 'steam') return isFull(moment, kept) && state.step > 60 + reactionSteps;
    if (moment.kind !== 'ring' && moment.kind !== 'parry') return false;
    const after = moment.kind === 'parry' ? moment.flies : 0;
    const near = Math.round((state.step - after) / moment.every);
    return [near - 1, near, near + 1].some(
      (n) =>
        n > kept.done && state.step === n * moment.every + after + beatMissedBy(n, reactionSteps),
    );
  }) ?? false;

/** Whether the stand-in presses for a note on this step: near it, but as far off as for any beat. */
const plucks = (state: ReelState, setup: ReelSetup, reactionSteps: number): boolean =>
  setup.moments?.some((moment) => {
    if (moment.kind !== 'tune') return false;
    const next = noteAfter(moment, state.step);
    return [next - 1, next, next + 1].some(
      (n) => n > 0 && state.step === noteAt(moment, n) + beatMissedBy(n, reactionSteps),
    );
  }) ?? false;

/** Whether a lamp shows where the fish is going. */
const foresees = (state: ReelState, setup: ReelSetup): boolean =>
  setup.moments?.some(
    (moment, i) => moment.kind === 'foresees' && (state.moments?.each[i]?.count ?? 0) > 0,
  ) ?? false;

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
    // Whoever is shown where the fish will be is half as late.
    const late = foresees(state, setup) ? Math.round(reactionSteps / 2) : reactionSteps;
    const saw = seen[Math.max(0, seen.length - 1 - late)] ?? place;
    const aim = setup.moments ? saw + leansTo(state, setup, saw) : saw;

    // Where the bar would come to rest if the input changed now.
    const braking = state.barSpeed >= 0 ? setup.drift : setup.push;
    const coast = (state.barSpeed * Math.abs(state.barSpeed)) / (2 * braking);
    const want = setup.swaps ? wantsSwap(state, setup, aim) : aim > state.bar + coast;
    if (want !== holding) {
      holding = want;
      toggles.push(state.step);
    }
    const { beat } = setup;
    // Which beat it has in mind, and whether this is the step it takes for it.
    const near = beat ? Math.round(state.step / beat.every) : 0;
    const beaten =
      fires(state, setup, reactionSteps) ||
      plucks(state, setup, reactionSteps) ||
      meets(state, setup, reactionSteps) ||
      (beat !== undefined &&
        near > 0 &&
        !(beat.once && near > 1) &&
        state.step === near * beat.every + beatMissedBy(near, reactionSteps));
    if (beaten) beats.push(state.step);
    stepReel(state, setup, fish, holding, beaten);
  }
  return { ...reelResult(state, setup), toggles, ...(hasSecond(setup) && { beats }) };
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
