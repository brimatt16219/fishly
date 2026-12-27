import { CONTENT } from '@fishly/content/secret';
import {
  FROM_BOAT,
  type GrabMessage,
  type GrabRecord,
  type GrabWon,
  newHaul,
  type QuestRecord,
  ROOM,
  readGrabRecord,
} from '@fishly/shared';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import type { Around } from './around.ts';
import { Grab } from './Grab.ts';
import type { Seat } from './IslandRoom.ts';
import { type Page, TestPages } from './testPages.ts';

const { grab: RULES } = CONTENT;
const [small, great] = RULES.cranes;
if (!small || !great) throw new Error('No cranes');
const landMark = RULES.marks.find(({ island }) => island !== undefined);
const seaMark = RULES.marks.find(({ island }) => island === undefined);
if (!landMark || !seaMark) throw new Error('No marks');
const [ground] = RULES.grounds.at;
if (!ground) throw new Error('No ground');

type Told<T extends GrabMessage['type']> = Extract<GrabMessage, { type: T }>;

/** A room with nothing in it but the cranes, and one player who stands where they are put. */
function world(record: Partial<GrabRecord> = {}) {
  const clock = { now: 100, wall: Date.UTC(2026, 11, 27) };
  const said: GrabMessage[] = [];
  const paid: { record: QuestRecord; won: GrabWon }[] = [];
  const acts: string[] = [];
  const state = {
    rod: { strength: 60, hauls: 1 },
    boat: undefined as { x: number; z: number } | undefined,
    line: 'stowed',
  };
  const seat = {
    id: 'a',
    placed: { x: small?.x ?? 0, z: small?.z ?? 0 },
    host: { busy: false },
    visited: ['lashings'],
  } as unknown as Seat;
  const around = {
    content: CONTENT,
    seat: () => seat,
    player: () => ({ line: state.line }),
    send: (_: Seat, __: string, message: GrabMessage) => said.push(message),
    stands: ({ placed }: Seat, { x, z }: { x: number; z: number }, reach: number) =>
      Math.hypot(placed.x - x, placed.z - z) <= reach,
    isHeld: () => false,
    isTrading: () => false,
    isAtHelm: () => state.boat !== undefined,
  } as unknown as Around;
  let seed = 40;
  const grab = new Grab(around, () => clock.now, {
    seed: () => seed++,
    wall: () => clock.wall,
    hour: () => ({ coins: 6_000, xp: 600 }),
    rod: () => state.rod,
    boatOf: () => state.boat,
    pay: (_, kept, won, stock) => {
      paid.push({ record: kept, won });
      return { coins: won.coins, bait: won.bait, stock, fish: [] };
    },
    keep: (_, kept) => paid.push({ record: kept, won: {} as GrabWon }),
    did: (_, act) => acts.push(act),
  });
  const { records } = grab as unknown as { records: Map<string, GrabRecord> };
  records.set('a', { ...readGrabRecord(undefined), ...record });
  const ask = (request: object): GrabMessage | undefined => {
    grab.receive(seat, request);
    return said.at(-1);
  };
  const last = <T extends GrabMessage['type']>(type: T): Told<T> | undefined =>
    said.filter((one): one is Told<T> => one.type === type).at(-1);
  /** Hauls as a page with a calm hand does, and gives how it ended. */
  const haul = (at: string): Told<'end'> => {
    const told = ask({ type: 'haul', at });
    if (told?.type !== 'haul') throw new Error(`Refused: ${JSON.stringify(told)}`);
    const from = clock.now + told.ready;
    const page = newHaul(RULES, told);
    const grips: { hand: 0; held: boolean; step: number }[] = [];
    let held = false;
    let tray = page.at(0);
    while (!tray.isOver) {
      const swing = Math.abs(tray.tilt) + Math.abs(tray.turn) / 4;
      const wants: boolean = held ? swing < 0.12 : swing < 0.06;
      if (wants !== held) {
        held = wants;
        const grip = { hand: 0 as const, held, step: tray.step };
        grips.push(grip);
        clock.now = from + tray.step / RULES.tray.steps + 0.1;
        grab.receive(seat, { type: 'grip', ...grip });
        page.set(grips);
      }
      tray = page.at(tray.step + 1);
    }
    clock.now = from + tray.step / RULES.tray.steps + 1.2;
    grab.tick();
    const end = last('end');
    if (!end) throw new Error('It never ended');
    return end;
  };
  return { clock, said, paid, acts, state, seat, grab, ask, last, haul };
}

describe('the cranes', () => {
  it('pay for what is still on the tray, once', () => {
    const { haul, paid, acts, last, grab, clock } = world();
    const end = haul('small');
    expect(end.up).toBe(true);
    expect(end.kept.length).toBeGreaterThan(1);
    expect(paid).toHaveLength(1);
    expect(paid[0]?.record.count).toBe(1);
    expect(acts).toEqual(['haul']);
    expect(last('standing')?.hauls).toBe(1);
    expect(last('grips')).toBeUndefined();
    clock.now += 60;
    grab.tick();
    expect(paid).toHaveLength(1);
  });

  it('bring all four corners within twelve hauls, and none after them', () => {
    const { haul, last } = world();
    for (let i = 0; i < 12; i++) haul('small');
    expect([...(last('standing')?.corners ?? [])].sort()).toEqual([0, 1, 2, 3]);
    expect(haul('small').corner).toBeUndefined();
  });

  it('want the player beside them with free hands, and a strong rod for the great one', () => {
    const { ask, seat, state } = world();
    expect(ask({ type: 'haul', at: 'nowhere' })).toEqual({ type: 'refused', problem: 'unknown' });
    state.line = 'waiting';
    expect(ask({ type: 'haul', at: 'small' })).toEqual({ type: 'refused', problem: 'busy' });
    state.line = 'stowed';
    seat.placed = { ...seat.placed, x: great.x, z: great.z };
    expect(ask({ type: 'haul', at: 'great' })).toEqual({ type: 'refused', problem: 'weak' });
    state.rod = { strength: 2_000, hauls: 2 };
    expect(ask({ type: 'haul', at: 'great' })).toMatchObject({ type: 'haul', at: 'great' });
    expect(ask({ type: 'haul', at: 'great' })).toEqual({ type: 'refused', problem: 'busy' });
    seat.placed = { ...seat.placed, x: 0, z: 0 };
    expect(ask({ type: 'haul', at: 'small' })).toEqual({ type: 'refused', problem: 'busy' });
  });

  it('tell a page that stood still where the tray is, so that it is behind only once', () => {
    const { ask, grab, seat, said, clock } = world();
    ask({ type: 'haul', at: 'small' });
    const { steps } = RULES.tray;
    // The page began three seconds late.
    let behind = 3 * steps;
    const from = clock.now + RULES.tray.ready;
    const corrections = () => said.filter(({ type }) => type === 'grips');
    for (let i = 1; i <= 6; i++) {
      clock.now = from + 3 + i;
      const step = Math.round((3 + i) * steps) - behind;
      grab.receive(seat, { type: 'grip', hand: 0, held: i % 2 === 1, step });
      const told = corrections().at(-1);
      if (told?.type === 'grips' && i === 1) behind -= told.step - step;
    }
    expect(corrections()).toHaveLength(1);
    expect(behind).toBe(0);
  });

  it('let go of a tray whose player went away, and pay nothing', () => {
    const { ask, seat, grab, last, paid, clock } = world();
    ask({ type: 'haul', at: 'small' });
    seat.placed = { ...seat.placed, x: 0, z: 0 };
    clock.now += 1;
    grab.tick();
    expect(last('refused')?.problem).toBe('away');
    clock.now += 200;
    grab.tick();
    expect(paid).toEqual([]);
  });

  it('pay nothing for a tray that nobody winds', () => {
    const { ask, grab, last, paid, clock, acts } = world();
    ask({ type: 'haul', at: 'small' });
    clock.now += RULES.tray.most + 5;
    grab.tick();
    expect(last('end')).toMatchObject({ up: false, kept: [], coins: 0 });
    expect(paid).toEqual([]);
    expect(acts).toEqual([]);
  });

  it('go down from a boat over the grounds alone', () => {
    const { ask, state, haul } = world();
    expect(ask({ type: 'haul', at: FROM_BOAT })).toEqual({ type: 'refused', problem: 'away' });
    state.boat = { x: ground.x + 40, z: ground.z };
    expect(ask({ type: 'haul', at: FROM_BOAT })).toEqual({ type: 'refused', problem: 'away' });
    state.boat = { ...ground };
    expect(haul(FROM_BOAT).up).toBe(true);
  });
});

describe('a map', () => {
  const ALL = { corners: [0, 1, 2, 3] };

  it('is laid at the table with all of its corners, and leads somewhere known', () => {
    const { ask, seat, last, acts } = world(ALL);
    expect(ask({ type: 'lay' })).toEqual({ type: 'refused', problem: 'away' });
    seat.placed = { ...seat.placed, x: RULES.table.x, z: RULES.table.z };
    ask({ type: 'lay' });
    expect(last('standing')).toMatchObject({ corners: [], map: { atSea: true } });
    expect(acts).toEqual(['map']);
    expect(ask({ type: 'lay' })).toEqual({ type: 'refused', problem: 'corners' });
    const few = world({ corners: [0, 2, 3] });
    few.seat.placed = seat.placed;
    expect(few.ask({ type: 'lay' })).toEqual({ type: 'refused', problem: 'corners' });
  });

  it('gives one chest where its cross is on an island', () => {
    const { ask, seat, last, paid, acts } = world({ map: landMark.id, hauls: 7 });
    expect(ask({ type: 'dig' })).toEqual({ type: 'refused', problem: 'away' });
    seat.placed = { ...seat.placed, x: landMark.x, z: landMark.z };
    ask({ type: 'dig' });
    expect(last('end')).toMatchObject({ kept: ['chest'], coins: (6_000 * 12) / 60 });
    expect(paid[0]?.record.count).toBe(8);
    expect(acts).toEqual(['chest']);
    expect(last('standing')).toMatchObject({ chests: 1, rest: RULES.rests * 60 });
    expect(ask({ type: 'dig' })).toEqual({ type: 'refused', problem: 'nothing' });
    expect(paid).toHaveLength(1);
  });

  it('gives it on a tray from the boat where its cross is at sea', () => {
    const { haul, state, seat, ask, acts } = world({ map: seaMark.id });
    state.boat = { x: seaMark.x + 5, z: seaMark.z };
    seat.placed = { ...seat.placed, x: seaMark.x, z: seaMark.z };
    expect(ask({ type: 'dig' })).toEqual({ type: 'refused', problem: 'busy' });
    expect(haul(FROM_BOAT).kept).toContain('chest');
    expect(acts).toEqual(['chest']);
    expect(ask({ type: 'haul', at: FROM_BOAT })).toEqual({ type: 'refused', problem: 'away' });
  });
});

describe('in a real room', () => {
  const pages = new TestPages();
  beforeAll(() => pages.open(), 30_000);
  afterAll(() => pages.close());
  const here: Page[] = [];
  afterEach(async () => {
    for (const page of here.splice(0)) await page.leave();
  });

  it('puts what a chest holds into the bag, and has it all after the player comes back', async () => {
    const page = await pages.join('digs-a-chest');
    here.push(page);
    const { grab } = page.server as unknown as { grab: { records: Map<string, GrabRecord> } };
    grab.records.set(page.id, { ...readGrabRecord(undefined), hauls: 3, map: landMark.id });
    page.stand(landMark.x, landMark.z);
    const before = page.seat.bag.view().coins;
    const end = await page.ask<Told<'end'>>(ROOM.grab, { type: 'dig' }, 'end', 'refused');
    expect(end.type).toBe('end');
    expect(end.coins).toBeGreaterThan(50);
    expect(page.seat.bag.view().coins).toBe(before + end.coins);
    const parts = Object.values(end.stock).reduce((sum, one) => sum + one, 0);
    expect(parts).toBe(RULES.chest.parts);
    here.pop();
    await page.leave();
    const again = await pages.join('digs-a-chest');
    here.push(again);
    expect(again.seat.bag.view().coins).toBe(before + end.coins);
    expect(again.last<Told<'standing'>>(ROOM.grab, 'standing')).toMatchObject({
      ...{ hauls: 4, chests: 1 },
    });
  });

  it('puts the fish of a teapot into the bag and the book', async () => {
    const page = await pages.join('opens-a-teapot');
    here.push(page);
    type Pay = { payGrab: (...all: unknown[]) => { fish: string[]; coins: number } };
    const room = page.server as unknown as Pay;
    const won = { coins: 5, xp: 3, bait: { 'ships-biscuit': 2 }, parts: 0, fish: 2 };
    const record = { quest: 'lashings-grab', step: 0, count: 1, found: [], done: false };
    const paid = room.payGrab(page.seat, record, won, {}, 9);
    expect(paid.fish).toHaveLength(2);
    expect(page.seat.bag.view().fish).toHaveLength(2);
    for (const id of paid.fish) expect(page.seat.book.has(id)).toBe(true);
  });
});
