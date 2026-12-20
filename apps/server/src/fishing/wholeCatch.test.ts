import { CAST_RULES } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import type { CaughtFish, ClientMessage, ServerMessage } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import { type FishingEvents, FishingLoop } from '../../../client/src/fishing/FishingLoop.ts';
import { FishingHost } from './FishingHost.ts';

/**
 * The browser's fishing loop and the server's fishing host, joined directly
 * and played through whole catches. This is the test that the two agree: the
 * browser's own fight and the server's replay of it must end the same way.
 */
function play(seed: number, steer: (fish: number, bar: number) => boolean) {
  let now = 0;
  let tasks: { at: number; run: () => void }[] = [];
  const toBrowser: ServerMessage[] = [];
  const toServer: ClientMessage[] = [];
  const seen: string[] = [];
  let landed: CaughtFish | undefined;

  const host = new FishingHost({
    content: CONTENT,
    send: (message) => toBrowser.push(message),
    later: (run, ms) => {
      const task = { at: now + ms, run };
      tasks.push(task);
      return () => {
        tasks = tasks.filter((entry) => entry !== task);
      };
    },
    now: () => now,
    seed: () => seed,
    waterAt: () => ({
      area: 'lanternquay',
      habitat: 'harbour',
      time: 'day',
      weather: 'clear',
      season: 'summer',
    }),
  });
  const events: FishingEvents = {
    canLand: () => true,
    windUp: () => {},
    lower: () => {},
    throwLine: () => {},
    nibble: () => seen.push('nibble'),
    bite: () => seen.push('bite'),
    hooked: () => seen.push('hooked'),
    pullIn: () => seen.push('pullIn'),
    land: (fish) => {
      landed = fish;
      seen.push('land');
    },
    note: (text) => seen.push(text),
    standing: () => {},
  };
  const loop = new FishingLoop(
    (message) => toServer.push(message),
    () => true,
    CAST_RULES,
    events,
  );

  /** Moves time on by a frame: the server's timers, then the messages each way, then the browser. */
  const frame = (seconds: number): void => {
    const end = now + seconds * 1000;
    for (;;) {
      const due = tasks.filter((task) => task.at <= end).sort((a, b) => a.at - b.at)[0];
      if (!due) break;
      tasks = tasks.filter((task) => task !== due);
      now = due.at;
      due.run();
    }
    now = end;
    for (const message of toBrowser.splice(0)) {
      // Everything crosses as text, as it does on a real connection.
      loop.receive(JSON.parse(JSON.stringify(message)));
    }
    loop.update(seconds);
    for (const message of toServer.splice(0)) host.receive(JSON.parse(JSON.stringify(message)));
  };

  // Cast: hold half a second, throw, half a second and more in the air.
  loop.press();
  frame(0.5);
  loop.release();
  loop.lineLeft(2, 12, 0);
  frame(CAST_RULES.flightSeconds);
  loop.lineLanded();

  for (let i = 0; i < 60 * 40 && loop.stage === 'waiting'; i++) frame(1 / 60);
  expect(loop.stage).toBe('bite');
  // A third of a second to notice, then the press.
  for (let i = 0; i < 20; i++) frame(1 / 60);
  loop.press();
  frame(1 / 60);
  loop.release();
  frame(1 / 60);
  expect(loop.stage).toBe('fighting');

  let steps = 0;
  for (let i = 0; i < 60 * 130 && (loop.stage === 'fighting' || loop.stage === 'finishing'); i++) {
    const reel = loop.reel;
    if (reel && loop.stage === 'fighting') {
      if (steer(reel.fish, reel.state.bar)) loop.press();
      else loop.release();
      steps = reel.state.step;
    }
    frame(1 / 60);
  }
  // One more frame for the result to cross.
  frame(1 / 60);
  return { loop, seen, landed, steps, waiting: tasks.length };
}

describe('a whole catch, browser and server together', () => {
  const chase = (fish: number, bar: number): boolean => fish > bar;

  it('lands the fish the server rolled, and the browser hears its name only at the end', () => {
    const { loop, seen, landed } = play(7, chase);
    expect(seen.at(-1)).toBe('land');
    expect(loop.stage).toBe('returning');
    expect(landed?.fishId).toMatch(/^[a-z-]+$/);
    expect(landed?.isNew).toBe(true);
  });

  it('ends the same way on both sides for every one of forty casts', () => {
    const outcomes = new Set<string>();
    const fish = new Set<string>();
    for (let seed = 1; seed <= 40; seed++) {
      const { seen, landed, waiting } = play(seed, chase);
      const end = seen.at(-1);
      // The browser's bar said landed or lost, and the server's replay agreed:
      // a landed fish always comes with its reveal, and nothing is left running.
      expect(['land', 'pullIn']).toContain(end);
      if (end === 'land') {
        expect(landed).toBeDefined();
        fish.add(landed?.fishId ?? '');
      } else {
        expect(seen).toContain('It got away.');
      }
      expect(waiting).toBe(0);
      outcomes.add(end ?? '');
    }
    expect(outcomes.has('land')).toBe(true);
    expect(fish.size).toBeGreaterThan(2);
  });

  it('loses the fish for a player who does not steer', () => {
    const { seen } = play(7, () => false);
    expect(seen).toContain('It got away.');
    expect(seen).not.toContain('land');
  });
});
