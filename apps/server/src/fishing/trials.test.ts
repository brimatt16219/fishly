import type { TrialTask } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { type ServerMessage, startReel, startTrial, stepReel, type TrialEnd } from '@fishly/shared';
import { describe, expect, it, vi } from 'vitest';
import { FishingHost, LATE_SECONDS } from './FishingHost.ts';

/** Trials at the reel as the room judges them: by its own replay, whatever the page says. */

const RATE = CONTENT.reel.stepsPerSecond;
const task: Pick<TrialTask, 'rule' | 'lands' | 'path'> = {
  rule: { by: 'handsOff', seconds: 2 },
  lands: 8,
  path: [
    [0.16, 1, 2],
    [0.6, 2, 1],
    [0.3, 2, 1],
  ],
};

function world() {
  let now = 0;
  let tasks: { at: number; run: () => void }[] = [];
  const sent: ServerMessage[] = [];
  const save = vi.fn();
  const host = new FishingHost({
    content: CONTENT,
    send: (message) => sent.push(message),
    show: () => undefined,
    save,
    later: (run, ms) => {
      const one = { at: now + ms, run };
      tasks.push(one);
      return () => {
        tasks = tasks.filter((entry) => entry !== one);
      };
    },
    now: () => now,
    seed: () => 7,
    waterAt: () => ({
      area: 'lanternquay',
      habitat: 'harbour',
      time: 'day',
      weather: 'clear',
      season: 'summer',
    }),
  });
  const advance = (ms: number): void => {
    const end = now + ms;
    for (;;) {
      const due = tasks.filter((one) => one.at <= end).sort((a, b) => a.at - b.at)[0];
      if (!due) break;
      tasks = tasks.filter((one) => one !== due);
      now = due.at;
      due.run();
    }
    now = end;
  };
  const ended = vi.fn<(as: TrialEnd) => void>();
  const begin = () => host.trial('some-quest', () => startTrial(CONTENT, task), ended);
  const cast = () => host.receive({ type: 'cast', x: 2, z: 12, facing: 0, power: 0.5 });
  return { host, sent, save, advance, ended, begin, cast };
}

/** The presses that bring it in, and how many steps it takes. */
function winning(): { toggles: number[]; steps: number } {
  const { setup, path } = startTrial(CONTENT, task);
  const state = startReel(setup);
  const toggles: number[] = [];
  let holding = false;
  while (state.outcome === 'fighting') {
    const fish = path.next();
    const want = state.step >= 2 * RATE && fish > state.bar + state.barSpeed * 6;
    if (want !== holding) {
      holding = want;
      toggles.push(state.step);
    }
    stepReel(state, setup, fish, holding);
  }
  if (state.outcome !== 'landed') throw new Error('The stand-in lost it');
  return { toggles, steps: state.step };
}

/** Sends each press as it falls due. */
function play(game: ReturnType<typeof world>, toggles: readonly number[], steps: number): void {
  for (let step = 0; step < steps; step++) {
    game.advance(1000 / RATE);
    if (toggles.includes(step)) game.host.receive({ type: 'input', step });
  }
}

describe('a trial at the reel', () => {
  it('begins with no line out, and is passed by the presses that bring it in', () => {
    const game = world();
    expect(game.begin()).toBe(true);
    expect(game.sent[0]).toMatchObject({ type: 'fight', trial: 'some-quest' });
    const { toggles, steps } = winning();
    play(game, toggles, steps);
    game.host.receive({ type: 'done' });
    expect(game.sent.at(-1)).toEqual({ type: 'trial', quest: 'some-quest', as: 'passed' });
    expect(game.ended).toHaveBeenCalledExactlyOnceWith('passed');
    // Nothing comes of it here: no fish, no XP, no bait.
    expect(game.save).not.toHaveBeenCalled();
    expect(game.sent.some(({ type }) => type === 'result')).toBe(false);
    // Said twice, it is judged once.
    game.host.receive({ type: 'done' });
    game.advance(300_000);
    expect(game.ended).toHaveBeenCalledTimes(1);
  });

  it('believes no page that says it is done before there was time for it', () => {
    const game = world();
    game.begin();
    const { toggles } = winning();
    for (const step of toggles) game.host.receive({ type: 'input', step });
    game.advance(500);
    game.host.receive({ type: 'done' });
    game.advance(300_000);
    expect(game.ended.mock.calls.flat()).not.toContain('passed');
    expect(game.ended).toHaveBeenCalledTimes(1);
  });

  it('is lost by a page that waits, presses nothing and says that it is done', () => {
    const game = world();
    game.begin();
    game.advance(winning().steps * (1000 / RATE));
    game.host.receive({ type: 'done' });
    expect(game.ended.mock.calls.flat()).not.toContain('passed');
  });

  it('is over with a press that the rule forbids, though the rest is perfect', () => {
    const game = world();
    game.begin();
    const { toggles, steps } = winning();
    play(game, [20, 24, ...toggles], steps);
    game.host.receive({ type: 'done' });
    expect(game.ended).toHaveBeenCalledExactlyOnceWith('broke');
  });

  it('takes no press for a step that is long past, or in the wrong order', () => {
    const game = world();
    game.begin();
    const { toggles, steps } = winning();
    game.advance((steps * 1000) / RATE + (LATE_SECONDS + 1) * 1000);
    for (const step of [...toggles].reverse()) game.host.receive({ type: 'input', step });
    game.host.receive({ type: 'done' });
    expect(game.ended.mock.calls.flat()).not.toContain('passed');
  });

  it('is judged late when all of it came in one go afterwards', () => {
    const game = world();
    game.begin();
    const { toggles, steps } = winning();
    game.advance((steps * 1000) / RATE + (LATE_SECONDS + 5) * 1000);
    for (const step of toggles) game.host.receive({ type: 'input', step });
    game.host.receive({ type: 'done' });
    expect(game.ended.mock.calls.flat()).not.toContain('passed');
  });

  it('does not begin with a line in the water, and is lost by a cast', () => {
    const casting = world();
    casting.cast();
    expect(casting.begin()).toBe(false);
    const trying = world();
    trying.begin();
    trying.cast();
    expect(trying.sent.map(({ type }) => type)).toEqual(['fight', 'trial', 'fishing']);
    expect(trying.ended).toHaveBeenCalledExactlyOnceWith('lost');
  });

  it('ends as lost for a page that goes quiet, and can be tried again', () => {
    const game = world();
    game.begin();
    game.advance(300_000);
    expect(game.ended).toHaveBeenCalledExactlyOnceWith('lost');
    expect(game.begin()).toBe(true);
    game.host.receive({ type: 'cancel' });
    expect(game.ended).toHaveBeenCalledTimes(2);
    expect(game.save).not.toHaveBeenCalled();
    expect(game.begin()).toBe(true);
  });
});
