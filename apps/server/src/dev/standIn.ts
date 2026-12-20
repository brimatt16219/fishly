import { randomInt } from 'node:crypto';
import { CONTENT } from '@fishly/content/secret';
import { type ServerMessage, timeOfDay } from '@fishly/shared';
import { FishingHost, type Water } from '../fishing/FishingHost.ts';

/**
 * The stand-in server used while there is no game room. It runs inside the
 * development server, outside the browser, so the fish stays secret from the
 * page exactly as it will with the real server. One of these is made for
 * each browser tab, and what it knows is forgotten when the tab reloads.
 */
export interface StandIn {
  /** Takes whatever the page sent. */
  receive: (raw: unknown) => void;
  close: () => void;
}

/**
 * Which water a spot is in on the demo island, until Lanternquay's fishing
 * spots are laid out (task 1.12). The dock runs out to sea along x = 2: the
 * water beside it is the harbour, east of it lie the rocks under the
 * lighthouse, and the rest is the shallows off the beach.
 */
export function demoHabitat(x: number, z: number): string {
  if (x > 9) return 'rocks';
  if (z >= 6 && Math.abs(x - 2) <= 7) return 'harbour';
  return 'shallows';
}

export function createStandIn(send: (message: ServerMessage) => void): StandIn {
  // The page keeps the demo's clock, so it says what hour it is. The game
  // room will keep the clock itself and never ask.
  let hour = 12;
  const waterAt = (x: number, z: number): Water => ({
    area: 'lanternquay',
    habitat: demoHabitat(x, z),
    time: timeOfDay(hour),
    weather: 'clear',
    season: 'summer',
  });
  const host = new FishingHost({
    content: CONTENT,
    send,
    later: (task, ms) => {
      const timer = setTimeout(task, ms);
      return () => clearTimeout(timer);
    },
    now: () => performance.now(),
    seed: () => randomInt(0, 2 ** 32),
    waterAt,
  });
  host.start();
  return {
    receive: (raw) => {
      if (isWorld(raw)) hour = raw.hour;
      else host.receive(raw);
    },
    close: () => host.close(),
  };
}

function isWorld(raw: unknown): raw is { type: 'world'; hour: number } {
  if (typeof raw !== 'object' || raw === null) return false;
  const { type, hour } = raw as Record<string, unknown>;
  return type === 'world' && typeof hour === 'number' && Number.isFinite(hour);
}
