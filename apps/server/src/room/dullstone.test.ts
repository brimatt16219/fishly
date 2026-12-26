import { GEMS, GEODE } from '@fishly/content';
import { arrivesAfter, GEMS_RECORD, type MidwayMessage, newQuest } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import type { Around } from './around.ts';
import { Dullstone } from './Dullstone.ts';
import type { Seat } from './IslandRoom.ts';

const DAY = 24 * 3600 * 1000;
const pool = { area: GEODE.area, habitat: GEODE.habitat };

/** As much of a player as this part of the room asks for. */
function player(id: string) {
  const held: Record<string, number> = {};
  const add = (gained: Record<string, number>) => {
    for (const [part, n] of Object.entries(gained)) held[part] = (held[part] ?? 0) + n;
    return held;
  };
  const placed = { x: 0, z: 0 };
  const done: string[] = [];
  const seat = { id, placed, quests: { done }, bag: { pouch: { add } } } as unknown as Seat;
  const stand = (at: { x: number; z: number } | undefined) =>
    Object.assign(placed, { x: at?.x, z: at?.z });
  return { seat, held, done, stand };
}

function room() {
  const said: { id: string; message: MidwayMessage }[] = [];
  const paid: object[] = [];
  const time = { now: 0, clock: Date.UTC(2026, 11, 26, 12) };
  const [a, b] = [player('a'), player('b')];
  const store = { setQuest: (_who: string, record: object) => paid.push(record) };
  const around = {
    seats: () => [a.seat, b.seat],
    isTrading: () => false,
    bagChanged: () => undefined,
    send: (seat: Seat, _: string, message: MidwayMessage) => said.push({ id: seat.id, message }),
    write: (_: Seat, run: (to: typeof store, who: string) => void) => run(store, 'who'),
  };
  const dullstone = new Dullstone(around as unknown as Around, {
    now: () => time.now,
    clock: () => time.clock,
  });
  dullstone.arrived(a.seat);
  dullstone.arrived(b.seat);
  const last = (id: string) => said.filter((one) => one.id === id).at(-1)?.message;
  return { dullstone, a, b, time, paid, last };
}

describe('the light in Dullstone', () => {
  it('turns the pool for everybody, for as long as it lasts, and only when it is there', () => {
    const { dullstone, a, b, time, last } = room();
    dullstone.tap(a.seat);
    expect(last('a')).toEqual({ type: 'refused', problem: 'away' });
    a.stand(GEODE.crystals[0]);
    dullstone.tap(a.seat);
    const told = last('b');
    if (told?.type !== 'geode' || !told.run) throw new Error('The other was not told');
    const { run } = told;
    expect(dullstone.water(pool)).toBe(pool);
    dullstone.tap(a.seat);
    expect(last('a')).toEqual({ type: 'refused', problem: 'runs' });
    time.now = arrivesAfter(GEODE, run) + 1;
    const habitat = GEODE.points.find(({ id }) => id === run.end)?.habitat;
    expect(dullstone.water(pool).habitat).toBe(habitat);
    // Nobody else may put it out, but whoever sent it may send another.
    b.stand(GEODE.crystals[5]);
    dullstone.tap(b.seat);
    expect(last('b')).toEqual({ type: 'refused', problem: 'lies' });
    dullstone.tap(a.seat);
    expect(last('a')?.type).toBe('geode');
    time.now += 1000;
    expect(dullstone.water(pool)).toBe(pool);
    dullstone.tap(b.seat);
    expect(last('b')?.type).toBe('geode');
  });

  it('is for anybody to change once whoever sent it has left', () => {
    const { dullstone, a, b, time, last } = room();
    a.stand(GEODE.crystals[0]);
    b.stand(GEODE.crystals[1]);
    dullstone.tap(a.seat);
    time.now = 5;
    dullstone.left(a.seat);
    dullstone.tap(b.seat);
    expect(last('b')?.type).toBe('geode');
  });
});

describe('the seams of gems', () => {
  it('give nothing without the hammer, and one a day with it, paid once', () => {
    const { dullstone, a, b, time, paid, last } = room();
    const [seam] = GEMS.seams;
    if (!seam) throw new Error('No seams');
    a.stand(seam);
    dullstone.chip(a.seat);
    expect(last('a')).toEqual({ type: 'refused', problem: 'hammer' });
    a.done.push(GEMS.quest);
    dullstone.chip(a.seat);
    expect(last('a')).toEqual({ type: 'gem', seam: seam.id, gem: seam.gem, first: true });
    dullstone.chip(a.seat);
    expect(last('a')).toEqual({ type: 'refused', problem: 'chipped' });
    expect(a.held).toEqual({ [seam.gem]: 1 });
    expect(paid).toHaveLength(1);
    expect(paid[0]).toMatchObject({ quest: GEMS_RECORD, count: 1 });
    // The other's is still full.
    b.stand(seam);
    b.done.push(GEMS.quest);
    dullstone.chip(b.seat);
    expect(b.held).toEqual({ [seam.gem]: 1 });
    time.clock += DAY;
    dullstone.chip(a.seat);
    expect(a.held).toEqual({ [seam.gem]: 2 });
    expect(last('a')).toEqual({ type: 'gem', seam: seam.id, gem: seam.gem });
  });

  it('are as bare after a reload as before', () => {
    const { dullstone, a, last } = room();
    const saved = { ...newQuest(GEMS_RECORD), count: 3, found: ['2026-12-26', 'geode-plum'] };
    dullstone.arrived(a.seat, [saved]);
    expect(last('a')).toEqual({ type: 'seams', bare: ['geode-plum'] });
  });
});
