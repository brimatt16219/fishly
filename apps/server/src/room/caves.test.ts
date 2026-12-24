import { CAST_RULES, CAVES, INSIDE_ROOMS, INSIDES } from '@fishly/content';
import {
  type CaveMessage,
  castLanding,
  insideAt,
  pieceOf,
  ROOM,
  type ServerMessage,
  thresholdsOf,
} from '@fishly/shared';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { type Page, TestPages, until } from './testPages.ts';

/** The caves under the old islands, through a real room. */
const pages = new TestPages();
beforeAll(() => pages.open(), 30_000);
afterAll(() => pages.close());
const here: Page[] = [];
const join = async (key: string): Promise<Page> => {
  const page = await pages.join(key);
  here.push(page);
  return page;
};
afterEach(async () => {
  for (const page of here.splice(0)) await page.leave();
});

const doors = thresholdsOf(INSIDES, INSIDE_ROOMS);
const roomOf = (page: Page): string | undefined =>
  insideAt(INSIDE_ROOMS, page.seat.placed.x, page.seat.placed.z)?.room.id;
/** Stands before a door out in the world and asks it to open. */
const knock = (page: Page, id: string): void => {
  const out = doors.find((one) => one.door.id === id && one.side === 'b')?.to;
  if (!out) throw new Error(id);
  page.stand(out.x, out.z);
  page.room.send(ROOM.door, { type: 'through', door: id, side: 'a' });
};
/** A fish is theirs, as the room hears of it once one has been landed. */
const landIn = (page: Page, habitat: string): void => {
  const { caves } = page.server as unknown as {
    caves: { landed(seat: unknown, water: object): void };
  };
  caves.landed(page.seat, { area: CAVES.area, habitat });
};
const standAt = (page: Page, id: string): void => {
  const piece = pieceOf(CAVES, id);
  if (!piece) throw new Error(id);
  page.stand(piece.x, piece.z);
};

describe('the First Rods', () => {
  it('opens to the rod everybody has, and says so once', async () => {
    const page = await join('cave-first');
    knock(page, 'rods-door');
    await until(() => page.count(ROOM.caves, 'shown') === 1, 'the door');
    expect(roomOf(page)).toBe('first-rods');
    expect(page.last(ROOM.caves, 'shown')).toMatchObject({ rod: 'driftwood-rod' });
    knock(page, 'rods-door');
    await until(() => roomOf(page) === 'first-rods', 'the cave again');
    expect(page.count(ROOM.caves, 'shown')).toBe(1);
  });

  it('takes a first rod and no other', async () => {
    const page = await join('cave-rods');
    page.room.send(ROOM.clock, { give: { rod: 'quayside-rod' } });
    await until(() => page.seat.bag.owns('quayside-rod'), 'the rod');
    knock(page, 'rods-door');
    await until(() => roomOf(page) === 'first-rods', 'the cave');
    const { x, z } = page.seat.placed;
    const throwIt = async (rodId: string) => {
      page.room.send(ROOM.fishing, { type: 'equip', rodId });
      // Far enough to come down in the pool, wherever the door is.
      for (const power of [0, 0.2, 0.4, 0.6]) {
        const spot = castLanding(x, z, Math.PI, power, CAST_RULES);
        const { walk } = page.server as unknown as {
          walk: { waterAt(x: number, z: number): unknown };
        };
        if (!walk.waterAt(spot.x, spot.z)) continue;
        return page.ask<ServerMessage>(
          ROOM.fishing,
          { type: 'cast', x, z, facing: Math.PI, power },
          'refused',
          'fishing',
        );
      }
      throw new Error('no cast from the door reaches the water');
    };
    expect(await throwIt('quayside-rod')).toMatchObject({ type: 'refused' });
    expect(await throwIt('driftwood-rod')).toMatchObject({
      type: 'fishing',
      habitat: 'first-water',
    });
  });

  it('gives the stern lamp up after five fish, and pays for it once', async () => {
    const page = await join('cave-lamp');
    standAt(page, 'stern-lamp');
    const pull = { type: 'pull', piece: 'stern-lamp' };
    expect(await page.ask<CaveMessage>(ROOM.caves, pull, 'refused')).toMatchObject({
      problem: 'held',
    });
    for (let i = 0; i < CAVES.first.tugs; i++) landIn(page, 'first-water');
    const before = page.seat.bag.view().coins;
    const freed = await page.ask<CaveMessage>(ROOM.caves, pull, 'freed');
    const pay = pieceOf(CAVES, 'stern-lamp')?.pay;
    expect(freed).toMatchObject({ piece: 'stern-lamp', ...pay });
    expect(page.seat.bag.view().coins).toBe(before + (pay?.coins ?? 0));
    expect(await page.ask<CaveMessage>(ROOM.caves, pull, 'refused')).toMatchObject({
      problem: 'free',
    });
    // It is kept, and so are the coins.
    await page.leave();
    const again = await join('cave-lamp');
    expect(again.last(ROOM.caves, 'deeds')).toMatchObject({ freed: ['stern-lamp'], tugs: 5 });
    expect(again.seat.bag.view().coins).toBe(before + (pay?.coins ?? 0));
    standAt(again, 'stern-lamp');
    expect(await again.ask<CaveMessage>(ROOM.caves, pull, 'refused')).toMatchObject({
      problem: 'free',
    });
  });

  it('gives nothing to somebody who is not there', async () => {
    const page = await join('cave-away');
    for (let i = 0; i < CAVES.first.tugs; i++) landIn(page, 'first-water');
    const pull = { type: 'pull', piece: 'stern-lamp' };
    expect(await page.ask<CaveMessage>(ROOM.caves, pull, 'refused')).toMatchObject({
      problem: 'away',
    });
  });
});

const lender = (id: string) => {
  const coral = CAVES.lent.corals.find((one) => one.id === id);
  if (!coral) throw new Error(id);
  return coral;
};
const waterFor = (page: Page, x: number, z: number) => {
  const { host } = page.seat as unknown as {
    host: {
      options: {
        waterAt(x: number, z: number, from: object, power: number): { habitat: string } | undefined;
      };
    };
  };
  return host.options.waterAt(x, z, page.seat.placed, 0.5)?.habitat;
};

describe('the Borrowed Light', () => {
  const pool = INSIDE_ROOMS.find(({ room }) => room.id === 'borrowed-light')?.sea;
  if (!pool) throw new Error('no such room');

  it('asks for a rod that was made on Coral Steps, and hands it back', async () => {
    const page = await join('light-door');
    const out = doors.find((one) => one.door.id === 'light-door' && one.side === 'b')?.to;
    page.stand(out?.x ?? 0, out?.z ?? 0);
    const ask = { type: 'through', door: 'light-door', side: 'a' };
    expect(await page.ask(ROOM.door, ask, 'refused')).toMatchObject({ problem: 'shut' });
    page.room.send(ROOM.clock, { give: { rod: 'spillway-rod' } });
    await until(() => page.seat.bag.owns('spillway-rod'), 'the rod');
    page.room.send(ROOM.door, ask);
    await until(() => page.count(ROOM.caves, 'shown') === 1, 'the door');
    expect(page.last(ROOM.caves, 'shown')).toMatchObject({ rod: 'spillway-rod' });
    expect(page.seat.bag.owns('spillway-rod')).toBe(true);
  });

  it('makes the pool another water for whoever has borrowed a colour, and for nobody else', async () => {
    const [one, two] = [await join('light-one'), await join('light-two')];
    const rose = lender('rose');
    for (const page of [one, two]) page.stand(rose.x, rose.z);
    const lent = await one.ask(ROOM.caves, { type: 'touch', coral: 'rose' }, 'lent');
    expect(lent).toMatchObject({ colour: 'rose' });
    expect(waterFor(one, pool.x, pool.z)).toBe('rose-light');
    expect(waterFor(two, pool.x, pool.z)).toBe('dull-light');
    expect(one.server.state.players.get(one.id)?.lent).toBe('rose');
    // From the other side of the pool no coral can be reached.
    expect(await one.ask(ROOM.caves, { type: 'touch', coral: 'blue' }, 'refused')).toMatchObject({
      problem: 'away',
    });
    // Out of the cave it goes back.
    one.stand(-13.4, 6.4);
    await until(() => one.server.state.players.get(one.id)?.lent === '', 'the light to go back');
  });

  it('lets go of the bung for a fish in each colour, however many there are of one', async () => {
    const page = await join('light-bung');
    standAt(page, 'bung');
    const pull = { type: 'pull', piece: 'bung' };
    for (let i = 0; i < 6; i++) landIn(page, 'rose-light');
    landIn(page, 'gold-light');
    landIn(page, 'green-light');
    landIn(page, 'dull-light');
    expect(await page.ask(ROOM.caves, pull, 'refused')).toMatchObject({ problem: 'held' });
    landIn(page, 'blue-light');
    expect(await page.ask(ROOM.caves, pull, 'freed')).toMatchObject({ piece: 'bung' });
  });
});

describe('the Cuttings', () => {
  const { hooks, knots, habitat } = CAVES.cuttings;
  const waitOf = (page: Page): number | undefined =>
    (page.server as unknown as { caves: { wait(habitat: string): number | undefined } }).caves.wait(
      habitat,
    );

  it('keeps a lamp that somebody leaves for everybody, until dawn', async () => {
    const [one, two] = [await join('lamp-one'), await join('lamp-two')];
    one.room.send(ROOM.clock, { hour: 15, paused: true });
    const [first, second] = hooks;
    if (!first || !second) throw new Error('no hooks');
    one.stand(first.x, first.z + 0.6);
    one.room.send(ROOM.caves, { type: 'hang', hook: 0 });
    await until(() => one.server.state.hooks === 1, 'the lamp');
    two.stand(first.x, first.z + 0.6);
    expect(await two.ask(ROOM.caves, { type: 'hang', hook: 0 }, 'refused')).toMatchObject({
      problem: 'lit',
    });
    expect(await two.ask(ROOM.caves, { type: 'hang', hook: 1 }, 'refused')).toMatchObject({
      problem: 'away',
    });
    expect(waitOf(two)).toBeLessThan(1);
    // Whoever left it may go: it burns on through the night, and is out in the morning.
    await one.leave();
    two.room.send(ROOM.clock, { hour: 23 });
    await new Promise((resolve) => setTimeout(resolve, 1200));
    expect(two.server.state.hooks).toBe(1);
    two.room.send(ROOM.clock, { hour: 7 });
    await until(() => two.server.state.hooks === 0, 'dawn');
    expect(waitOf(two)).toBe(1);
  });

  it('gives up the great rope to whoever has untied it in all three corners', async () => {
    const page = await join('lamp-rope');
    const pull = { type: 'pull', piece: 'great-rope' };
    for (const knot of knots) {
      standAt(page, 'great-rope');
      expect(await page.ask(ROOM.caves, pull, 'refused')).toMatchObject({ problem: 'held' });
      page.stand(knot.x, knot.z);
      page.room.send(ROOM.caves, { type: 'untie', knot: knot.id });
      await until(
        () => (page.last<{ knots: string[] }>(ROOM.caves, 'deeds')?.knots ?? []).includes(knot.id),
        knot.id,
      );
    }
    standAt(page, 'great-rope');
    expect(await page.ask(ROOM.caves, pull, 'freed')).toMatchObject({ piece: 'great-rope' });
  });
});

describe('the Springs', () => {
  const { springs } = CAVES;
  const { chain } = springs;
  const [left, right] = INSIDE_ROOMS.flatMap(({ room, sea }) =>
    room.id === 'the-springs' ? [-6, 6].map((x) => ({ x: sea.x + x, z: sea.z - 1.2 })) : [],
  );
  if (!left || !right) throw new Error('no such room');
  /** Stops the clock at an hour, and waits until the room has had its second. */
  const setHour = async (page: Page, hour: number): Promise<void> => {
    page.room.send(ROOM.clock, { hour, paused: true });
    await until(() => Math.abs(page.server.state.hour - hour) < 0.01, `${hour} o'clock`);
  };
  const haul = (page: Page, on = true): void => page.room.send(ROOM.caves, { type: 'haul', on });
  const freed = (page: Page) => page.count(ROOM.caves, 'freed');

  it('let a line into the pool that is full, and into the other as soon as he has turned', async () => {
    const page = await join('spring-turns');
    page.stand(chain.x, chain.z);
    const { host } = page.seat as unknown as {
      host: { options: { waterAt(x: number, z: number, from: object, power: number): unknown } };
    };
    const shut = ({ x, z }: { x: number; z: number }): unknown =>
      (host.options.waterAt(x, z, { x, z: z + 4 }, 0.5) as { shut?: string } | undefined)?.shut;
    await setHour(page, 1);
    expect([shut(left), shut(right)]).toEqual([undefined, springs.sunk]);
    await setHour(page, 4);
    expect([shut(left), shut(right)]).toEqual([springs.sunk, undefined]);
  });

  it('give up the rudder iron to whoever hauls it out of the dry, two in half the time', async () => {
    const [one, two] = [await join('spring-one'), await join('spring-two')];
    for (const page of [one, two]) page.stand(chain.x, chain.z);
    await setHour(one, 1);
    const ask = { type: 'haul', on: true };
    expect(await one.ask(ROOM.caves, ask, 'refused')).toMatchObject({ problem: 'deep' });
    await setHour(one, 4);
    const before = performance.now();
    haul(one);
    haul(two);
    await until(() => freed(one) === 1 && freed(two) === 1, 'the iron', 20_000);
    expect(performance.now() - before).toBeLessThan((chain.seconds - 3) * 1000);
    expect(await one.ask(ROOM.caves, ask, 'refused')).toMatchObject({ problem: 'free' });
  }, 40_000);

  it('take the chain out of the hands of whoever walks off, or as the pool fills', async () => {
    const page = await join('spring-walks');
    page.stand(chain.x, chain.z);
    await setHour(page, 4);
    haul(page);
    await until(() => (page.last<{ done: number }>(ROOM.caves, 'haul')?.done ?? 0) >= 2, 'a pull');
    page.stand(chain.x + 9, chain.z);
    await until(() => page.last<{ hands: number }>(ROOM.caves, 'haul')?.hands === 0, 'letting go');
    // It has all run out again.
    await new Promise((resolve) => setTimeout(resolve, 1200));
    page.stand(chain.x, chain.z);
    haul(page);
    await until(() => page.last<{ hands: number }>(ROOM.caves, 'haul')?.hands === 1, 'the chain');
    expect(page.last(ROOM.caves, 'haul')).toMatchObject({ done: 0 });
    await setHour(page, 1);
    await until(() => page.last<{ hands: number }>(ROOM.caves, 'haul')?.hands === 0, 'the water');
    expect(freed(page)).toBe(0);
  }, 30_000);
});
