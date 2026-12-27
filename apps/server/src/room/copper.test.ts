import { COPPERWOOD } from '@fishly/content';
import type { MidwayMessage } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import type { Around } from './around.ts';
import { Copper } from './Copper.ts';
import type { Seat } from './IslandRoom.ts';

const { trees, clock } = COPPERWOOD;
const pool = { area: COPPERWOOD.area, habitat: COPPERWOOD.quiet };
type Told = Extract<MidwayMessage, { type: 'copper' }>;

function room() {
  const said: { id: string; message: MidwayMessage }[] = [];
  const did: string[] = [];
  const time = { hour: 8.1 };
  const seat = (id: string) =>
    ({ id, placed: { x: COPPERWOOD.x, z: COPPERWOOD.z } }) as unknown as Seat;
  const seats = [seat('a'), seat('b')];
  const [a, b] = seats as [Seat, Seat];
  let seed = 11;
  const copper = new Copper(
    {
      seats: () => seats,
      send: ({ id }: Seat, _: string, message: MidwayMessage) => said.push({ id, message }),
    } as unknown as Around,
    {
      hour: () => time.hour,
      roll: () => {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647;
      },
      did: ({ id }, act) => did.push(`${id} ${act}`),
    },
  );
  copper.tick();
  const go = (hour: number) => {
    time.hour = hour;
    copper.tick();
  };
  const stand = ({ placed }: Seat, tree: number) => {
    const { x, z } = trees[tree] ?? { x: 0, z: 0 };
    Object.assign(placed, { x: x + 1.5, z });
  };
  const last = (id: string) =>
    said.filter((one) => one.id === id && one.message.type === 'copper').at(-1)?.message as Told;
  const habitat = (who: Seat | undefined, tree: number) =>
    copper.water(who, pool, trees[tree]?.pool ?? { x: 0, z: 0 }).habitat;
  return { copper, a, b, go, stand, last, habitat, did, said };
}

const NEXT = clock.every * 7 + 0.01;

describe('the lightning of Copperwood in the room', () => {
  it('names the next tree to nobody until it hums', () => {
    const { copper, go, last, said } = room();
    expect(last('a')).toEqual({ type: 'copper', struck: copper.struck });
    go(9);
    expect(said).toHaveLength(2);
    go(NEXT - 0.1);
    expect(last('a')).toEqual({
      type: 'copper',
      struck: copper.struck,
      next: copper.next,
      did: 'hums',
    });
  });

  it('keeps the pool awake for whoever said it rightly, and shortly for others', () => {
    const { copper, a, b, go, stand, last, habitat, did } = room();
    const { next } = copper;
    stand(a, next);
    expect(copper.guess(a)).toBeUndefined();
    expect(last('a')).toMatchObject({ guess: next, did: 'guess' });
    stand(b, (next + 1) % 6);
    copper.guess(b);
    go(NEXT);
    expect(copper.struck).toBe(next);
    expect(last('a')).toMatchObject({ did: 'strikes', right: true, called: true });
    expect(last('b')).toMatchObject({ did: 'strikes', right: false });
    expect(last('b').called).toBeUndefined();
    expect(did).toEqual(['a guess', 'a struck']);
    expect(habitat(a, next)).toBe(COPPERWOOD.called);
    expect(habitat(b, next)).toBe(COPPERWOOD.woken);
    go(NEXT + clock.wakes + 0.05);
    expect(habitat(a, next)).toBe(COPPERWOOD.called);
    expect(habitat(b, next)).toBe(COPPERWOOD.quiet);
    expect(habitat(undefined, next)).toBe(COPPERWOOD.quiet);
    go(NEXT + clock.every);
    expect(habitat(a, next)).toBe(COPPERWOOD.quiet);
  });

  it('takes no guess from afar, nor once a tree hums, and the last of several counts', () => {
    const { copper, a, go, stand, last } = room();
    expect(copper.guess(a)).toBe('away');
    expect(copper.listen(a)).toBe('away');
    stand(a, copper.next);
    copper.guess(a);
    stand(a, (copper.next + 2) % 6);
    copper.guess(a);
    go(NEXT - 0.1);
    stand(a, copper.next);
    expect(copper.guess(a)).toBe('hums');
    go(NEXT);
    expect(last('a').right).toBe(false);
  });

  it('is heard at each tree, which counts once between two strikes', () => {
    const { copper, a, go, stand, did, said } = room();
    stand(a, copper.next);
    copper.listen(a);
    copper.listen(a);
    expect(said.at(-1)?.message).toEqual({ type: 'copper-heard', tree: copper.next, how: 0 });
    stand(a, copper.struck);
    copper.listen(a);
    expect(said.at(-1)?.message).toEqual({ type: 'copper-heard', tree: copper.struck, how: 2 });
    expect(did).toEqual(['a listen', 'a listen']);
    go(NEXT);
    copper.listen(a);
    expect(did.filter((one) => one === 'a listen')).toHaveLength(3);
  });

  it('has another order from midnight on, and is heard over it', () => {
    const { copper, a, go, stand, last, said } = room();
    go(23.9);
    const { next, struck } = copper;
    expect(next).not.toBe(struck);
    stand(a, next);
    copper.listen(a);
    expect(said.at(-1)?.message).toMatchObject({ how: 0 });
    go(0.01);
    expect(copper.struck).toBe(next);
    expect(last('a').midnight).toBe(true);
  });

  it('forgets what was said when the clock leaps', () => {
    const { copper, a, go, stand, habitat } = room();
    stand(a, copper.next);
    copper.guess(a);
    go(15);
    go(15 + clock.every);
    expect(habitat(a, copper.struck)).toBe(COPPERWOOD.woken);
  });
});
