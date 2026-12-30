import { RODS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { givesNow } from './gear.ts';
import { ballOn } from './moments.ts';
import {
  NO_HELP,
  type ReelSetup,
  type ReelState,
  reelSetup,
  startReel,
  stepReel as step,
} from './reel.ts';

const stepReel = (...all: Parameters<typeof step>): void => {
  const before = all[0].step;
  step(...all);
  if (all[0].step === before) throw new Error(`over at step ${before}`);
};
const rodOf = (id: string) => {
  const rod = RODS.find((one) => one.id === id);
  if (!rod) throw new Error(`No rod ${id}`);
  return rod;
};
const setupOf = (id: string, moments = rodOf(id).gives?.moments ?? []) =>
  reelSetup(1, rodOf('quayside-rod').stats, CONTENT.reel, { ...NO_HELP, moments });
const own = (state: ReelState) => {
  const kept = state.moments?.each[0];
  if (!kept) throw new Error('nothing kept');
  return kept;
};

/** Plays so many steps with the bar where `bar` says, and the fish `off` from it. */
function plays(
  setup: ReelSetup,
  steps: number,
  bar: (state: ReelState) => number | undefined,
  off = 0,
  each?: (state: ReelState) => void,
): ReelState {
  const state = startReel(setup);
  while (state.step < steps) {
    state.progress = 0.4;
    state.bar = bar(state) ?? state.bar;
    stepReel(state, setup, state.bar + off, state.step % 2 === 0, false);
    each?.(state);
  }
  return state;
}

describe("the stone of Stone's Throw", () => {
  const setup = setupOf('stones-throw-rod');
  const [ball] = setup.moments ?? [];
  if (ball?.kind !== 'bounce') throw new Error('no stone');
  const under = (state: ReelState) => ballOn(ball, own(state), state.step)?.lands;

  it('comes down after its time, where one was told', () => {
    let told: number | undefined;
    plays(setup, ball.rests + ball.flies, under, 0, (state) => {
      const now = ballOn(ball, own(state), state.step);
      if (!now) return;
      if (own(state).count === 0) told ??= now.lands;
      if (own(state).count === 0) expect(now.lands).toBe(told);
      expect(now.high).toBeGreaterThanOrEqual(0);
      expect(now.high).toBeLessThanOrEqual(1);
    });
    expect(told).toBeDefined();
  });

  it('bounces for as long as the bar is under it, and is worth more each time up to its most', () => {
    const counts = new Set<number>();
    const state = plays(setup, ball.rests + ball.flies * 9 + 5, under, 0, (now) =>
      counts.add(own(now).count),
    );
    expect(own(state).done).toBe(9);
    expect(own(state).count).toBe(ball.most);
    expect([...counts]).toEqual(Array.from({ length: ball.most + 1 }, (_, i) => i));
  });

  it('is gone if nobody is there, costs nothing, and another comes', () => {
    const away = (state: ReelState) => {
      const lands = under(state);
      return lands === undefined ? undefined : lands > 0.5 ? 0.1 : 0.9;
    };
    const state = plays(setup, ball.rests + ball.flies + 2, away);
    expect(own(state).count).toBe(0);
    expect(own(state).done).toBe(1);
    expect(ballOn(ball, own(state), state.step)).toBeUndefined();
    const next = plays(setup, (ball.rests + ball.flies) * 2 + 8, (now) =>
      own(now).done === 0 ? away(now) : under(now),
    );
    expect(own(next).count).toBe(1);
  });
});

describe('the storm of Weather Permitting', () => {
  const setup = setupOf('weather-permitting-rod');
  const [storm] = setup.moments ?? [];
  if (storm?.kind !== 'bolt') throw new Error('no storm');

  it('strikes once it has been over a held fish for long enough, and starts back', () => {
    const at: number[] = [];
    let before = 0;
    plays(
      setup,
      storm.holds * 4,
      () => 0.5,
      0,
      (state) => {
        const { done, spot } = own(state);
        if (done > before) at.push(Math.abs(spot - 0.5));
        before = done;
      },
    );
    expect(at.length).toBeGreaterThanOrEqual(2);
    for (const away of at) expect(away).toBeGreaterThan(storm.reach);
  });

  it('does nothing while the fish is off the bar', () => {
    const state = plays(setup, storm.holds * 3, () => 0.1, 0.8);
    expect(own(state).done).toBe(0);
  });
});

describe('what the four rods of Highlorn are for', () => {
  it('Far Answer has more only after a perfect cast', () => {
    const { gives } = rodOf('far-answer-rod');
    if (!gives) throw new Error('gives nothing');
    const all = (perfect?: true) =>
      givesNow(gives, undefined, 0, false, undefined, undefined, undefined, perfect);
    expect(all()).not.toContain(gives.perfect);
    expect(all(true)).toContain(gives.perfect);
  });

  it('Wide Awake is the day of the pair whose night is Curtains Drawn', () => {
    const [day, night] = [rodOf('wide-awake-rod'), rodOf('curtains-drawn-rod')].map(
      ({ gives }) => gives?.half,
    );
    expect([day?.of, night?.of]).toEqual(['day', 'night']);
    expect(day?.pair).toBe(night?.pair);
    expect([day?.near, day?.whole, day?.radius]).toEqual([
      night?.near,
      night?.whole,
      night?.radius,
    ]);
  });

  it('opens its curtains by day, and is told apart from the pair that shuts', () => {
    const curtainOf = (id: string) => setupOf(id).moments?.[0];
    expect(curtainOf('wide-awake-rod')).toMatchObject({ kind: 'drapes', of: 'day' });
    expect(curtainOf('curtains-drawn-rod')).not.toHaveProperty('of');
  });
});
