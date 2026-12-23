import { describe, expect, it } from 'vitest';
import { shoreOf } from '../ui/SeaMarks';
import { type HelmFacts, HelmView } from './helm';

const AT_SEA: HelmFacts = {
  atHelm: true,
  isSailedAlong: false,
  isSteering: false,
  pace: 0,
  landing: 120,
  canStepOff: false,
  isFishing: false,
  isHeld: false,
};

/** Plays facts one after another, each held for a time, and gives the view at the end of each. */
function play(...parts: [facts: Partial<HelmFacts>, seconds: number][]): boolean[] {
  const view = new HelmView();
  let now = 0;
  return parts.map(([facts, seconds]) => {
    let wide = false;
    for (const until = now + seconds; now < until; now += 1 / 30) {
      wide = view.update(now, { ...AT_SEA, ...facts });
    }
    return wide;
  });
}

describe('the view at the helm', () => {
  it('opens as the helm is taken out at sea, and goes back as it is let go', () => {
    expect(play([{ atHelm: false }, 1], [{}, 0.1], [{ atHelm: false }, 0.05])).toEqual([
      false,
      true,
      false,
    ]);
  });

  it('waits at the landing until the boat has left it', () => {
    expect(
      play(
        [{ landing: 3 }, 2],
        [{ landing: 8, pace: 1, isSteering: true }, 1],
        [{ landing: 10, pace: 1, isSteering: true }, 1],
      ),
    ).toEqual([false, false, true]);
    // Crept away from it, it opens farther off.
    const crept = { pace: 0.3, isSteering: true };
    expect(play([{ landing: 18, ...crept }, 2], [{ landing: 23, ...crept }, 1])).toEqual([
      false,
      true,
    ]);
  });

  it('goes back as the boat comes alongside, and not as it sails past', () => {
    const sails = { pace: 1, isSteering: true };
    expect(
      play(
        [sails, 2],
        [{ ...sails, landing: 10 }, 2],
        [{ landing: 10, pace: 0.3 }, 1],
        // Drifting about where it was, it does not flip to and fro.
        [{ landing: 17, pace: 0.3 }, 1],
      ),
    ).toEqual([true, true, false, false]);
    expect(play([sails, 2], [{ ...sails, landing: 5 }, 1])).toEqual([true, true]);
    // A beach will do for a landing, wherever one can step ashore.
    expect(play([{}, 2], [{ canStepOff: true }, 1])).toEqual([true, false]);
  });

  it('goes back at once for a cast, and opens again as the boat sails on, not between two casts', () => {
    expect(
      play(
        [{}, 0.1],
        [{ isFishing: true }, 0.05],
        [{}, 5],
        [{ isFishing: true }, 5],
        [{ isSteering: true, pace: 0.5 }, 1],
      ),
    ).toEqual([true, false, false, false, true]);
  });

  it('opens for guests while the boat is under way, and shuts once it lies still', () => {
    const guest = { atHelm: false, isSailedAlong: true };
    expect(
      play([guest, 0.5], [guest, 1], [{ atHelm: false }, 0.5], [{ atHelm: false }, 1.5]),
    ).toEqual([false, true, true, false]);
  });

  it('is never wide where the camera is held close', () => {
    expect(play([{}, 1], [{ isHeld: true }, 0.05])).toEqual([true, false]);
  });
});

describe('the arrows to places', () => {
  it('leave out a place whose shore is in the picture, by where it begins to show', () => {
    // Twenty metres off, with a middle at fifty: six metres in from its edge.
    expect(shoreOf({ x: 0, z: 0 }, { x: 50, z: 0, away: 20 })).toEqual({ x: 26, z: 0 });
    // Never past its middle.
    expect(shoreOf({ x: 0, z: 0 }, { x: 0, z: 10, away: 8 })).toEqual({ x: 0, z: 10 });
  });
});
