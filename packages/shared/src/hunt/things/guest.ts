import type { GuestStop, HuntThing } from '@fishly/content';
import type { HuntPlayer } from '../run.ts';
import { Thing, type ThingSight } from './thing.ts';

type Rules = Extract<HuntThing, { kind: 'guest' }>;

/** The place in its way of the first spot of a stop. A visit's number may be any: they come by turns. */
export function firstSpot({ stops }: Pick<Rules, 'stops'>, turn: number): number {
  const stop = turn % stops.length;
  return stops.slice(0, stop).reduce((sum, { spots }) => sum + spots.length, 0);
}

/** The stop that a corner of its way belongs to. */
export function guestStop({ stops }: Pick<Rules, 'stops'>, corner: number): GuestStop | undefined {
  let left = corner;
  return stops.find(({ spots }) => {
    left -= spots.length;
    return left < 0;
  });
}

/**
 * The Odd Guest: at each isle it does as things are done there, and can be
 * hooked only if one goes along with that. There is one for everybody.
 */
export class Guest extends Thing<Rules> {
  private readonly first = firstSpot(this.rules, this.run.turn);
  private readonly stop = guestStop(this.rules, this.first);
  private spot = 0;

  begin(now: number): void {
    const { run } = this;
    run.place(run.way.stop(this.first), 0, now);
    const { as } = this.stop ?? {};
    run.enter(as === 'dozes' ? 'sleeps' : as === 'lid' ? 'shuts' : 'up', now);
  }

  tick(now: number): void {
    const { run, rules } = this;
    const since = now - run.moodAt;
    switch (this.stop?.as) {
      case 'lid':
        if (run.mood === 'shuts' && since >= rules.shuts) run.enter('up', now);
        else if (run.mood === 'up' && since >= rules.lifts) run.enter('shuts', now);
        break;
      case 'dozes':
        if (run.mood === 'up' && since >= rules.wakes) run.enter('sleeps', now);
        break;
      case 'hops':
        if (run.mood === 'up' && since >= rules.stands) run.enter('under', now);
        else if (run.mood === 'under' && since >= rules.moves) {
          this.spot = (this.spot + 1) % this.stop.spots.length;
          run.place(run.way.stop(this.first + this.spot), 0, now);
          run.enter('up', now);
        }
        break;
    }
  }

  override hold(x: number, z: number, _now: number): number | undefined {
    const { run, stop } = this;
    if (run.isOver || run.mood !== 'up' || !stop) return undefined;
    // In the mirror one sees it where it is not.
    const [atX, atZ] = stop.spots[stop.as === 'mirror' ? 1 : this.spot] ?? [0, 0];
    return Math.hypot(atX - x, atZ - z) <= run.hunt.reach ? 0 : undefined;
  }

  override work({ x, z }: HuntPlayer, now: number): boolean | undefined {
    const { run, rules } = this;
    if (this.stop?.as !== 'dozes' || run.mood !== 'sleeps') return undefined;
    const at = run.at(now);
    if (Math.hypot(at.x - x, at.z - z) > rules.near + 1) return undefined;
    run.enter('up', now);
    return true;
  }

  override get sight(): ThingSight {
    return { count: 0, taken: [], next: 0 };
  }
}
