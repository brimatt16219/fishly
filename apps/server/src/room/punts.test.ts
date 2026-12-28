import '../../../../packages/shared/src/proving.ts';

import { PUNTS } from '@fishly/content';
import { newQuest, type PuntMessage, puntId, ROOM } from '@fishly/shared';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import type { Fleet } from './Fleet.ts';
import type { Insides } from './Insides.ts';
import type { Seat } from './IslandRoom.ts';
import type { Punts } from './Punts.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** The punts of the sea of clouds in a real room: who gets in, who has the pole, and that all come back. */
const pages = new TestPages();
afterAll(() => pages.close());

type Said<K extends PuntMessage['type']> = Extract<PuntMessage, { type: K }>;
const inner = (page: Page) =>
  page.server as unknown as {
    fleet: Fleet;
    insides: Insides;
    punts: Punts;
    handleBoat(seat: Seat, request: object): string | undefined;
  };
const punts = (page: Page) => inner(page).punts;
const ask = (page: Page, request: object): void => punts(page).receive(page.seat, request);
const heard = async <K extends PuntMessage['type']>(page: Page, type: K, after = 0) => {
  await until(() => page.count(ROOM.punt, type) > after, `${page.key} to hear ${type}`);
  return page.last(ROOM.punt, type) as unknown as Said<K>;
};
const refusal = async (page: Page, request: object) => {
  const before = page.count(ROOM.punt, 'refused');
  ask(page, request);
  return (await heard(page, 'refused', before)).problem;
};
const inPunt = (page: Page) => page.seat.aboard?.ownerId;
const out = (page: Page) => (page.last(ROOM.punt, 'out') as Said<'out'> | undefined)?.punts.length;
/** One tick of theirs, with the room's clock so many seconds on. */
const later = (page: Page, seconds: number) => {
  const { host } = punts(page) as unknown as { host: { now(): number } };
  const { now } = host;
  host.now = () => now() + seconds;
  punts(page).tick();
  host.now = now;
};

let here: Page[] = [];
let count = 0;
/** Somebody by the ladder. */
async function join(key = `punts-${count++}`): Promise<Page> {
  await pages.player(key);
  const page = await pages.join(key);
  here.push(page);
  page.stand(PUNTS.board.x, PUNTS.board.z);
  return page;
}
const helm = (page: Page, x: number, z: number) =>
  ask(page, { type: 'helm', x, z, vx: 0, vz: 0, facing: 0 });
const from = ({ x, z }: { x: number; z: number }): [number, number] => [
  x - PUNTS.middle.x,
  z - PUNTS.middle.z,
];
const [FIRST, SECOND] = PUNTS.sheets.spots;
if (!FIRST || !SECOND) throw new Error('no sheets');

beforeAll(async () => {
  await pages.open();
}, 30_000);
afterEach(async () => {
  for (const page of here) await page.leave();
  here = [];
});

describe('down the ladder and up again', () => {
  it('is for anybody who stands at it, a punt for each while there are some, and two to a punt', async () => {
    const [a, b, c, d] = [await join(), await join(), await join(), await join()];
    const more = [];
    while (more.length < PUNTS.moors.length - 3) more.push(await join());
    a.stand(PUNTS.board.x + 30, PUNTS.board.z);
    expect(await refusal(a, { type: 'in' })).toBe('away');
    a.stand(PUNTS.board.x, PUNTS.board.z);
    for (const page of [a, b, c]) ask(page, { type: 'in' });
    expect([a, b, c].map(inPunt)).toEqual([0, 1, 2].map((i) => puntId(PUNTS, i)));
    for (const page of more) ask(page, { type: 'in' });
    expect(await refusal(d, { type: 'in' })).toBe('none');
    // In with somebody whose punt lies there still.
    ask(d, { type: 'in', punt: 1 });
    expect(inPunt(d)).toBe(inPunt(b));
    ask(a, { type: 'out' });
    expect(inPunt(a)).toBeUndefined();
    expect(a.seat.placed).toMatchObject(PUNTS.off);
    a.stand(PUNTS.board.x, PUNTS.board.z);
    expect(await refusal(a, { type: 'in', punt: 1 })).toBe('full');
    // Nobody jumps off one into the sea far below.
    expect(inner(b).handleBoat(b.seat, { type: 'ashore' })).toBe('away');
    expect(inPunt(b)).toBeDefined();
  });

  it('is told to whoever is near, and an empty one is back at once', async () => {
    const [a, b] = [await join(), await join()];
    ask(a, { type: 'in' });
    await until(() => out(b) === 1, 'b to hear of it');
    await a.leave();
    await until(() => out(b) === 0, 'b to hear that it is back');
  });
});

describe('the pole', () => {
  it('moves it as fast as it goes, not through a jetty, and only for who has it', async () => {
    const [a, b] = [await join(), await join()];
    ask(a, { type: 'in' });
    ask(b, { type: 'in', punt: 0 });
    const { x, z, facing } = PUNTS.moors[0] ?? { x: 0, z: 0, facing: 0 };
    const to = { x: x + Math.sin(facing) * 0.6, z: z + Math.cos(facing) * 0.6 };
    const where = () => punts(a).backs[0]?.at;
    helm(a, to.x, to.z);
    expect(where()).toMatchObject(to);
    helm(b, x, z);
    expect(where()).toMatchObject(to);
    // Too far at once, and on to the jetty.
    helm(a, to.x + 20, to.z);
    expect(await heard(a, 'put')).toMatchObject(to);
    helm(a, PUNTS.off.x, PUNTS.off.z);
    await heard(a, 'put', 1);
    expect(where()).toMatchObject(to);
    // Whoever is in it goes along, and with the first gone the next has the pole.
    punts(a).tick();
    expect(Math.hypot(b.seat.placed.x - to.x, b.seat.placed.z - to.z)).toBeLessThan(1.5);
    ask(a, { type: 'out' });
    helm(b, x, z);
    expect(where()).toMatchObject({ x, z });
  });
});

describe('nobody is stranded', () => {
  it('for the cloud takes back whoever asks, from anywhere', async () => {
    const page = await join();
    punts(page).put(page.seat, from(FIRST));
    expect(inPunt(page)).toBeDefined();
    expect(await refusal(page, { type: 'out' })).toBe('away');
    ask(page, { type: 'home' });
    expect(inPunt(page)).toBeUndefined();
    expect(page.seat.placed).toMatchObject(PUNTS.off);
    expect(inner(page).insides.roomOf(page.seat)).toBe(PUNTS.room);
  });

  it('and whoever has gone away from the page, or lost the connection', async () => {
    const [a, b] = [await join(), await join()];
    for (const page of [a, b]) punts(page).put(page.seat, from(FIRST));
    later(a, PUNTS.idle - 5);
    expect(inPunt(a)).toBeDefined();
    later(a, PUNTS.idle + 5);
    expect(inPunt(a)).toBeUndefined();
    expect((await heard(a, 'back')).why).toBe('idle');

    punts(b).put(b.seat, from(FIRST));
    b.seat.held = {} as NonNullable<Seat['held']>;
    punts(b).tick();
    later(b, PUNTS.held - 5);
    expect(inPunt(b)).toBeDefined();
    later(b, PUNTS.held + 5);
    expect(inPunt(b)).toBeUndefined();
    delete b.seat.held;
  });

  it('and whoever was put somewhere else is its crew no more', async () => {
    const [a, b] = [await join(), await join()];
    punts(a).put(a.seat, from(FIRST));
    delete a.seat.aboard;
    punts(a).tick();
    ask(b, { type: 'in' });
    expect(inPunt(b)).toBe(puntId(PUNTS, 0));
  });
});

describe('what is out there', () => {
  it('is cloud to fish in, and no isle', async () => {
    const page = await join();
    expect(punts(page).water(page.seat, FIRST.x, FIRST.z)).toBeUndefined();
    punts(page).put(page.seat, from(FIRST));
    expect(punts(page).water(page.seat, FIRST.x, FIRST.z)).toMatchObject({
      habitat: PUNTS.habitat,
    });
    expect(punts(page).water(page.seat, PUNTS.off.x, PUNTS.off.z)).toBeNull();
  });

  it('is one sheet after another, only with the errand', async () => {
    const page = await join();
    punts(page).put(page.seat, from(FIRST));
    expect(await refusal(page, { type: 'sheet' })).toBe('away');
    const { quest } = PUNTS.sheets;
    const { records } = page.seat.quests as unknown as { records: Map<string, object> };
    records.set(quest, newQuest(quest));
    const brought = () => [...page.seat.quests.taken].find((one) => one.quest === quest)?.count;
    ask(page, { type: 'sheet' });
    expect(brought()).toBe(1);
    // The same one is not there twice.
    expect(await refusal(page, { type: 'sheet' })).toBe('away');
    punts(page).put(page.seat, from(SECOND));
    ask(page, { type: 'sheet' });
    expect(brought()).toBe(2);
  });

  it('is a chimney, found from within one', async () => {
    const page = await join();
    const { x, z } = PUNTS.chimney;
    punts(page).put(page.seat, from({ x, z: z + 3 }));
    await until(() => page.seat.quests.places.includes('mind-the-chimney'), 'the chimney found');
  });
});
