import { FORTS } from '@fishly/content';
import { fortMark, fortRing, type MidwayMessage } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import type { Around } from './around.ts';
import { Forts } from './Forts.ts';
import type { Seat } from './IslandRoom.ts';

const { cannons, flight, reload, hit, heat, tea } = FORTS;
type Told = Extract<MidwayMessage, { type: 'forts' }>;

/** With `roll` at 0.99 the children never hit anything. */
function room(roll = 0.99) {
  const said: { id: string; message: MidwayMessage }[] = [];
  const did: string[] = [];
  const time = { now: 1000 };
  const due: { at: number; then: () => void }[] = [];
  const seat = (id: string, side: number) =>
    ({ id, placed: { x: cannons[side]?.x, z: cannons[side]?.z } }) as unknown as Seat;
  const [a, b] = [seat('a', 0), seat('b', 1)];
  const forts = new Forts(
    {
      seats: () => [a, b],
      send: ({ id }: Seat, _: string, message: MidwayMessage) => said.push({ id, message }),
    } as unknown as Around,
    {
      now: () => time.now,
      roll: () => roll,
      after: (wait, then) => due.push({ at: time.now + wait, then }),
      did: ({ id }, act) => did.push(`${id} ${act}`),
    },
  );
  const last = (id: string) =>
    said.filter((one) => one.id === id && one.message.type === 'forts').at(-1)?.message as Told;
  const go = (now: number) => {
    time.now = now;
    for (const one of due.splice(0)) {
      if (one.at <= now + 1e-9) one.then();
      else due.push(one);
    }
  };
  /** Waits until the mark of a cannon is over a ring that is up, or clear of them all, and fires. */
  const aim = (who: Seat, side: number, isGood = true) => {
    for (let now = time.now + reload; now < time.now + 500; now += 0.05) {
      const mark = fortMark(FORTS, side, now);
      const told = last('a');
      const far = FORTS.rings.map((_, i) => {
        const { x, z } = fortRing(FORTS, i, now + flight);
        const under = told.dazed[i];
        const isUp = !under || told.now + under.left < now;
        return isUp || !isGood ? Math.hypot(x - mark.x, z - mark.z) : 99;
      });
      if (isGood ? Math.min(...far) > hit - 0.3 : Math.min(...far) < hit + 1) continue;
      go(now);
      forts.fire(who, now);
      go(now + flight);
      return;
    }
  };
  forts.tick();
  return { forts, a, b, go, aim, last, did, said, time };
}

describe('Fort Pretend in the room', () => {
  it('counts a hit for whoever fired, and tells everybody there', () => {
    const { a, aim, last, did } = room();
    expect(last('a')).toMatchObject({ heat: 0, dazed: [null, null, null] });
    aim(a, 0);
    expect(did).toEqual(['a ring-hit']);
    expect(last('a').hit?.mine).toBe(true);
    expect(last('b').hit).toBeDefined();
    expect(last('b').hit?.mine).toBeUndefined();
    expect(last('b').heat).toBe(1);
  });

  it('gives nothing for water', () => {
    const { a, aim, did, said } = room();
    aim(a, 0, false);
    expect(did).toEqual([]);
    expect(said.at(-1)).toEqual({ id: 'a', message: { type: 'shot-missed' } });
  });

  it('fires only from beside a cannon, and no sooner than it is loaded', () => {
    const { forts, a, said, time } = room();
    const shots = () => said.filter(({ message }) => message.type === 'shot').length;
    forts.fire(a, time.now);
    forts.fire(a, time.now);
    // One ball, that both of them see.
    expect(shots()).toBe(2);
    Object.assign(a.placed, { x: FORTS.x, z: FORTS.z + 12 });
    expect(forts.fire(a, time.now + 60)).toBe('away');
  });

  it('takes no aim from another time', () => {
    const { forts, a, said, time } = room();
    forts.fire(a, time.now + 500);
    const { x, z } = fortMark(FORTS, 0, time.now);
    expect(said.at(-1)?.message).toMatchObject({ type: 'shot', x, z });
  });

  it('boils for two at both cannons in fewer hits, and for everybody there', () => {
    const { forts, a, b, aim, go, last, did, time } = room();
    for (let i = 0; i < 40 && last('a').tea === undefined; i++) aim(i % 2 ? b : a, i % 2);
    expect(did.filter((one) => one.endsWith('ring-hit')).length).toBeLessThan(heat.full);
    expect(did.slice(-2)).toEqual(['a tea', 'b tea']);
    expect(forts.fire(a, time.now)).toBe('tea');
    const water = { area: FORTS.area, habitat: FORTS.quiet };
    expect(forts.water(water, FORTS.kettle).habitat).toBe(FORTS.truce);
    forts.tick();
    go(time.now + tea);
    forts.tick();
    expect(last('b')).toMatchObject({ over: true, heat: 0 });
    expect(forts.water(water, FORTS.kettle).habitat).toBe(FORTS.quiet);
  });

  it('has the children shoot too, for nobody', () => {
    const { forts, go, said, did } = room(0);
    for (let now = 1000; now < 1040; now++) {
      go(now);
      forts.tick();
    }
    expect(said.some(({ message }) => message.type === 'shot')).toBe(true);
    expect(said.some(({ message }) => message.type === 'forts' && message.heat > 0)).toBe(true);
    expect(did).toEqual([]);
  });
});
