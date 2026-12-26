import { BONES, LOST_BUTTON } from '@fishly/content';
import { BONES_RECORD, type MidwayMessage, newQuest, type QuestRecord } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import type { Around } from './around.ts';
import { Digs } from './Digs.ts';
import type { Seat } from './IslandRoom.ts';
import { LostButton } from './LostButton.ts';

const DAY = 24 * 3600 * 1000;

/** As much of a player as these parts of the room ask for. */
function player(id: string) {
  const held: Record<string, number> = {};
  const pouch = {
    count: (part: string) => held[part] ?? 0,
    add: (gained: Record<string, number>) => {
      for (const [part, n] of Object.entries(gained)) held[part] = (held[part] ?? 0) + n;
      return gained;
    },
    take: (gone: Record<string, number>) => {
      for (const [part, n] of Object.entries(gone)) held[part] = (held[part] ?? 0) - n;
    },
  };
  const got = { coins: 0, xp: 0, decor: [] as string[] };
  const placed = { x: 0, z: 0 };
  const refund = (coins: number) => {
    got.coins += coins;
  };
  const gainXp = (xp: number) => {
    got.xp += xp;
  };
  const seat = { id, placed, bag: { pouch, refund }, host: { gainXp } } as unknown as Seat;
  const stand = (x: number, z: number) => Object.assign(placed, { x, z });
  return { seat, held, got, stand };
}

interface Write {
  record: QuestRecord;
  options: { counted?: boolean; pay?: object; stock?: object; things?: object[] };
}

function room() {
  const said: { id: string; message: MidwayMessage }[] = [];
  const writes: Write[] = [];
  const time = { now: 0, clock: Date.UTC(2026, 11, 26, 12) };
  const [a, b] = [player('a'), player('b')];
  const store = {
    setQuest: (_who: string, record: QuestRecord, options: Write['options'] = {}) =>
      writes.push({ record, options }),
  };
  const around = {
    seats: () => [a.seat, b.seat],
    player: (id: string) => ({ name: `Player ${id}` }),
    isTrading: () => false,
    bagChanged: () => undefined,
    send: (seat: Seat, _: string, message: MidwayMessage) => said.push({ id: seat.id, message }),
    write: (_: Seat, run: (to: typeof store, who: string) => void) => run(store, 'who'),
  } as unknown as Around;
  const button = new LostButton(around, { now: () => time.now, roll: () => 0 });
  const digs = new Digs(around, {
    clock: () => time.clock,
    addDecor: (seat, id) => (seat === a.seat ? a : b).got.decor.push(id),
  });
  for (const one of [button, digs]) {
    one.arrived(a.seat);
    one.arrived(b.seat);
  }
  const last = (id: string) => said.filter((one) => one.id === id).at(-1)?.message;
  return { button, digs, a, b, time, writes, last };
}

describe('the button of a giant', () => {
  it('helps everybody for five minutes, and pays whoever found it once', () => {
    const { button, a, b, time, writes, last } = room();
    expect(button.wait()).toBeUndefined();
    button.tick();
    const [spot] = LOST_BUTTON.spots;
    if (!spot) throw new Error('No spot');
    expect(last('b')).toEqual({ type: 'button', spot: spot.id, fell: true });
    button.pickUp(b.seat);
    expect(last('b')).toEqual({ type: 'refused', problem: 'away' });
    a.stand(spot.x, spot.z);
    b.stand(spot.x, spot.z);
    button.pickUp(a.seat);
    expect(last('a')).toMatchObject({ lasts: LOST_BUTTON.lasts, paid: LOST_BUTTON.prize });
    expect(last('b')).toEqual({ type: 'button', lasts: LOST_BUTTON.lasts, by: 'Player a' });
    expect(button.wait()).toBe(LOST_BUTTON.wait);
    // A second hand on it, or the same one again, gets nothing.
    button.pickUp(b.seat);
    button.pickUp(a.seat);
    expect(last('b')).toEqual({ type: 'refused', problem: 'away' });
    expect(writes).toHaveLength(1);
    expect(a.got).toMatchObject(LOST_BUTTON.prize);
    expect(b.got.coins).toBe(0);
    time.now = LOST_BUTTON.lasts;
    expect(button.wait()).toBeUndefined();
    button.tick();
    expect(last('b')).toEqual({ type: 'button', over: true });
    time.now = LOST_BUTTON.every - 1;
    button.tick();
    expect(last('b')).toEqual({ type: 'button', over: true });
    time.now = LOST_BUTTON.every;
    button.tick();
    expect(last('b')).toMatchObject({ fell: true });
    expect(last('b')).not.toMatchObject({ spot: spot.id });
  });
});

describe('the pits and the slab of Old Daylight', () => {
  const [pit] = BONES.pits;
  if (!pit) throw new Error('No pit');
  /** Digs over a pit until its bone is up. */
  const clear = ({ digs, a, last }: ReturnType<typeof room>) => {
    for (let i = 0; i < 40; i++) {
      const [far, way] = [i % 2 ? 2.4 : 1.2, i * 0.9];
      a.stand(pit.x + far * Math.sin(way), pit.z + far * Math.cos(way));
      digs.dig(a.seat);
      const told = last('a');
      if (told?.type === 'dug' && told.near === 3) return told.bones ?? 0;
    }
    throw new Error('Nothing came up');
  };

  it('gives one find a day in each pit, saved with every hole', () => {
    const all = room();
    const { digs, a, b, time, writes, last } = all;
    digs.dig(a.seat);
    expect(last('a')).toEqual({ type: 'refused', problem: 'away' });
    const bones = clear(all);
    expect(a.held[pit.bone]).toBe(bones);
    expect(writes.length).toBeLessThanOrEqual(BONES.holes);
    expect(writes.at(-1)?.options.pay).toMatchObject({ stock: { [pit.bone]: bones } });
    expect(writes.slice(0, -1).every(({ options }) => options.pay === undefined)).toBe(true);
    digs.dig(a.seat);
    expect(last('a')).toEqual({ type: 'refused', problem: 'emptied' });
    // Whoever loads the page again finds the pit as it was.
    digs.left(a.seat);
    digs.arrived(a.seat, [writes.at(-1)?.record ?? newQuest(BONES_RECORD)]);
    digs.dig(a.seat);
    expect(last('a')).toEqual({ type: 'refused', problem: 'emptied' });
    // It is another player's own pit.
    b.stand(pit.x, pit.z);
    digs.dig(b.seat);
    expect(last('b')?.type).toBe('dug');
    digs.tick();
    time.clock += DAY;
    digs.tick();
    expect(clear(all)).toBeGreaterThan(0);
  });

  it('lays the beast piece by piece for its bones, and pays for the whole of it once', () => {
    const { digs, a, writes, last } = room();
    const { slab, beast, prize } = BONES;
    a.stand(slab.x, slab.z + 1.5);
    digs.lay(a.seat);
    expect(last('a')).toEqual({ type: 'refused', problem: 'few' });
    for (const { bone } of BONES.pits) a.held[bone] = 20;
    for (const [i, { id }] of beast.entries()) {
      expect(a.got.coins).toBe(0);
      digs.lay(a.seat);
      expect(last('a')).toMatchObject({ type: 'beast', laid: i + 1, piece: id });
    }
    expect(a.got).toEqual({ coins: prize.coins, xp: prize.xp, decor: [prize.decor] });
    const spent = beast.reduce((sum, { count }) => sum + count, 0);
    expect(Object.values(a.held).reduce((sum, n) => sum + n, 0)).toBe(60 - spent);
    expect(writes.every(({ options }) => options.counted && options.stock)).toBe(true);
    expect(writes.filter(({ options }) => options.pay)).toHaveLength(1);
    digs.lay(a.seat);
    expect(last('a')).toEqual({ type: 'refused', problem: 'whole' });
    expect(writes).toHaveLength(beast.length);
  });
});
