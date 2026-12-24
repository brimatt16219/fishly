import { PLACE_TESTS } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { type Grip, Haul, Tray, TrayRun, type TrayView } from './tray.ts';

const RULES = PLACE_TESTS.tray;

/** Plays a haul with one hand that decides every fourth step, and sees things `late` steps late. */
function play(
  way: 'level' | 'wind',
  decide: (tray: { tilt: number; turn: number }, held: boolean) => boolean,
  { haul = 1, seed = 5, late = 14 } = {},
) {
  const tray = new Tray(RULES, way, seed, haul);
  const past: { tilt: number; turn: number }[] = [];
  let held = false;
  while (!tray.isOver) {
    past.push({ tilt: tray.tilt, turn: tray.turn });
    const seen = past[Math.max(0, past.length - 1 - late)];
    if (tray.step % 4 === 0 && seen) held = decide(seen, held);
    tray.advance([held, false]);
  }
  return tray;
}
const over = (seeds: number, one: (seed: number) => Tray): number =>
  Array.from({ length: seeds }, (_, i) => one(i * 977 + 5))
    .map((tray) => (tray.up >= 1 ? tray.kept.length / tray.load.length : 0))
    .reduce((sum, share) => sum + share / seeds, 0);

describe('the swinging tray', () => {
  it('comes to the same end from the same seed and the same hands', () => {
    const grips: Grip[] = Array.from({ length: 40 }, (_, i) => ({
      ...{ step: 20 + i * 23, hand: 0 as const },
      held: i % 2 === 0,
    }));
    const [one, two] = [0, 1].map(() => new Haul(RULES, 'level', 99, 0));
    one?.set(grips);
    // The other hears of them a few at a time, as a page does, and some of them late.
    for (let i = 0; i < 40; i++) {
      two?.set(grips.slice(0, i).filter((_, at) => at !== i - 3));
      two?.at(20 + i * 23);
    }
    two?.set(grips);
    const [a, b] = [one?.at(1000), two?.at(1000)];
    expect(b?.tilt).toBe(a?.tilt);
    expect(b?.load).toEqual(a?.load);
  });

  it('keeps nearly all for a steady hand, and nothing for one that does nothing', () => {
    const steady = over(12, (seed) =>
      play('level', ({ tilt, turn }) => tilt + turn * 0.55 < 0, { seed }),
    );
    const idle = over(12, (seed) => play('level', () => false, { seed }));
    expect(steady).toBeGreaterThan(0.9);
    expect(idle).toBe(0);
  });

  it('swings more the more it is wound, so that greed costs and patience does not', () => {
    const swings = ({ tilt, turn }: { tilt: number; turn: number }): number =>
      Math.hypot(tilt, turn / Math.sqrt(RULES.wind.back));
    const greedy = over(12, (seed) => play('wind', () => true, { seed }));
    const careful = over(12, (seed) =>
      play('wind', (seen, held) => (held ? swings(seen) < 0.11 : swings(seen) < 0.06), { seed }),
    );
    expect(greedy).toBeLessThan(0.75);
    expect(careful).toBeGreaterThan(0.95);
  });

  it('never lets one thing through another, nor keeps one that is over the edge', () => {
    for (let seed = 0; seed < 20; seed++) {
      const tray = new Tray(RULES, 'level', seed, 2);
      while (!tray.isOver) {
        tray.advance([Math.floor(tray.step / 37) % 2 === 0, false]);
        const { kept } = tray;
        kept.forEach((thing, i) => {
          expect(Math.abs(thing.x)).toBeLessThanOrEqual(RULES.half);
          const next = kept[i + 1];
          if (next) expect(next.x).toBeGreaterThan(thing.x);
        });
      }
    }
  });

  it('is decided by the room: a hand counts only in what is not settled yet', () => {
    const run = new TrayRun(RULES, 'level', true, 3, 0);
    run.join('me');
    const view = (): TrayView => run.view() as TrayView;
    const now = view().from + 2;
    run.tick(now);
    // Said of the very beginning, two seconds later.
    run.hear('me', { type: 'grip', haul: 0, step: 1, held: true, n: 1 }, now);
    expect(view().grips[0]?.step).toBeGreaterThan(60);
    expect(view().heard.me).toBe(1);
    // And of a haul that is not this one.
    run.hear('me', { type: 'grip', haul: 7, step: 200, held: false, n: 2 }, now);
    expect(view().grips).toHaveLength(1);
  });

  it('goes on to the next haul by itself, and a second player takes turns', () => {
    const run = new TrayRun(RULES, 'level', false, 3, 0);
    run.join('one');
    run.join('two');
    const view = (): TrayView => run.view() as TrayView;
    expect(view().hands).toEqual(['one']);
    for (let now = 0; now < 40 && view().haul === 0; now += 0.05) run.tick(now);
    expect(view().haul).toBe(1);
    expect(view().hands).toEqual(['two']);
  });

  it('has somebody at the other rope who can be kept up with', () => {
    const run = new TrayRun(RULES, 'two', false, 8, 0);
    run.join('me');
    const view = (): TrayView => run.view() as TrayView;
    const haul = new Haul(RULES, 'two', view().seed, 0);
    let held = false;
    let n = 0;
    for (let now = 0; now < 75 && !view().end; now += 0.05) {
      run.tick(now);
      const step = Math.round((now - view().from) * RULES.steps);
      if (step <= 0) continue;
      haul.set(view().grips);
      const [left, right] = haul.at(step).ends;
      const wants = left - right < 0.3;
      if (wants !== held) {
        held = wants;
        run.hear('me', { type: 'grip', haul: 0, step, held, n: ++n }, now);
      }
    }
    expect(view().end?.up).toBe(true);
    expect(view().end?.kept).toBeGreaterThanOrEqual(2);
  });
});
