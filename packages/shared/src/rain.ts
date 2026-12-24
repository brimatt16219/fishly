import type { RainClock, Weather } from '@fishly/content';

/**
 * Rain that goes by the clock over one place (`RainClock`). It follows from the
 * hour and the weather of the sea, which the room and every page know, so it
 * falls the same for everybody and needs no message.
 */

export interface RainNow {
  /** Dry, about to fall, falling, or running off. */
  state: 'dry' | 'comes' | 'falls' | 'dries';
  /** How far through that it is, from 0 to 1, and how many hours of it are left. */
  share: number;
  left: number;
  /** Hours until the next rain begins; 0 while it falls. */
  next: number;
  /** How high the water stands, from 0 to 1: it comes up in a quarter of an hour and goes down as it dries. */
  level: number;
}

/** Hours the water takes to come up. */
const RISES = 0.25;

const wrap = (hour: number, every: number): number => ((hour % every) + every) % every;

export function rainAt(clock: RainClock, hour: number, weather?: Weather): RainNow {
  const every = weather === 'storm' ? clock.storm : clock.every;
  const since = wrap(hour - clock.from, every);
  const left = every - since;
  // Rain over the whole sea holds the water up between two of its own.
  const held = weather === 'storm' ? clock.under.storm : weather === 'rain' ? clock.under.rain : 0;
  if (since < clock.falls) {
    return {
      state: 'falls',
      share: since / clock.falls,
      left: clock.falls - since,
      next: 0,
      level: Math.max(held, Math.min(1, since / RISES)),
    };
  }
  const dry = (since - clock.falls) / clock.dries;
  const level = Math.max(held, 1 - dry, 0);
  if (left <= clock.warns) {
    return { state: 'comes', share: 1 - left / clock.warns, left, next: left, level };
  }
  if (dry < 1) {
    return { state: 'dries', share: dry, left: clock.dries * (1 - dry), next: left, level };
  }
  return { state: 'dry', share: 0, left: left - clock.warns, next: left, level };
}
