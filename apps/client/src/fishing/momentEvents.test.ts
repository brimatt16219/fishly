import { RODS } from '@fishly/content';
import type { MomentKept } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import { momentEvents } from './momentEvents';

const momentOf = (id: string, over: object) => {
  const moment = RODS.find((one) => one.id === id)?.gives?.moments?.[0];
  if (!moment) throw new Error(`No moment on ${id}`);
  return { ...moment, ...over } as never;
};
const kept = (over: Partial<MomentKept>): MomentKept =>
  ({ held: 0, at: -1, near: -1, ...over }) as MomentKept;
/** What is told of one step, from how it stood before and after it. */
const told = (moment: never, was: Partial<MomentKept>, is: Partial<MomentKept>, step: number) =>
  momentEvents([moment], [kept(was)], { each: [kept(is)] } as never, step);

describe('what a rod is seen to do', () => {
  it('tells of a lid as it comes up, and as it strikes', () => {
    const lid = momentOf('kettle-lid-rod', { holds: 300 });
    expect(told(lid, { held: 119 }, { held: 120 }, 500)).toEqual([{ kind: 'slam', n: 0 }]);
    expect(told(lid, { held: 120 }, { held: 121 }, 501)).toEqual([]);
    expect(told(lid, { held: 299 }, { held: 0, at: 680 }, 680)).toEqual([{ kind: 'slam', n: 1 }]);
  });

  it('tells a charge that is full from one that is fired', () => {
    const gun = momentOf('last-round-rod', { holds: 210 });
    expect(told(gun, { held: 209 }, { held: 210, near: 400 }, 400)).toEqual([
      { kind: 'charge', n: 0 },
    ]);
    expect(told(gun, { held: 210 }, { held: 0, at: 420 }, 420)).toEqual([{ kind: 'charge', n: 1 }]);
  });

  it('has no words for a rod without a moment', () => {
    expect(momentEvents(undefined, [], undefined, 60)).toEqual([]);
  });
});
