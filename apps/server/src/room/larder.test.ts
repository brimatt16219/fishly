import { CAVES, HIDDEN_PLACES, INSIDE_ROOMS, INSIDES } from '@fishly/content';
import { type CaveMessage, insideAt, isOnHull, ROOM, thresholdsOf } from '@fishly/shared';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { type Page, TestPages, until } from './testPages.ts';

/** The Ice Larder and Turnturtle, through a real room. */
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

interface Deeds {
  freed: string[];
  opened: string[];
  warm: string[];
  thawed: string[];
  rod: boolean;
  mended: boolean;
  turnedAt: number;
}
interface Inner {
  caves: {
    of(seat: unknown): Deeds;
    keep(seat: unknown, deeds: Deeds): void;
    larder: { tick(): void };
    turtle: { tick(): void; at: { isUp: boolean }; isThere(habitat: string): boolean };
  };
}
const inner = (page: Page) => (page.server as unknown as Inner).caves;
/** Writes down what a player has done before, as the caves do. */
const did = (page: Page, deeds: Partial<Deeds>): void =>
  inner(page).keep(page.seat, { ...inner(page).of(page.seat), ...deeds });
const ask = (page: Page, request: object, answer: string) =>
  page.ask<CaveMessage>(ROOM.caves, request, answer);

const { larder, turtle, pieces } = CAVES;
const [kettle, wax] = larder.things;
if (!kettle || !wax) throw new Error('No warm things');
const ids = larder.things.map(({ id }) => id);
const standAt = (page: Page, { x, z }: { x: number; z: number }): void => page.stand(x, z);
const atBlock = { x: larder.block.x + 1.4, z: larder.block.z };
const wait = () => new Promise((resolve) => setTimeout(resolve, 400));

describe('the Ice Larder', () => {
  it('opens to a warm coat, and to nobody without one', async () => {
    const page = await join('larder-door');
    const out = thresholdsOf(INSIDES, INSIDE_ROOMS).find(
      ({ door, side }) => door.id === larder.door && side === 'b',
    )?.to;
    if (!out) throw new Error('No door');
    const knock = () => {
      page.stand(out.x, out.z);
      page.room.send(ROOM.door, { type: 'through', door: larder.door, side: 'a' });
    };
    const roomNow = () => insideAt(INSIDE_ROOMS, page.seat.placed.x, page.seat.placed.z)?.room.id;
    knock();
    await wait();
    expect(roomNow()).toBeUndefined();
    page.seat.bag.made('key', 'felted-coat', 1);
    knock();
    await until(() => roomNow() === larder.room, 'the larder');
    await until(() => inner(page).of(page.seat).opened.includes(larder.door), 'the record');
  });

  it('lends its warm things only to whoever has seen the ice, and each once', async () => {
    const page = await join('larder-things');
    const take = { type: 'warm', thing: kettle.id };
    expect(await ask(page, take, 'refused')).toMatchObject({ problem: 'away' });
    standAt(page, kettle);
    expect(await ask(page, take, 'refused')).toMatchObject({ problem: 'unasked' });
    did(page, { opened: [larder.door] });
    expect(await ask(page, take, 'took')).toMatchObject({ thing: kettle.id });
    expect(await ask(page, take, 'refused')).toMatchObject({ problem: 'free' });
    const other = { type: 'warm', thing: wax.id };
    expect(await ask(page, other, 'refused')).toMatchObject({ problem: 'away' });
  });

  it('gives no soup to whoever is not in that dream', async () => {
    const soup = larder.things.find(({ dream }) => dream !== undefined);
    if (!soup) throw new Error('No soup');
    const page = await join('larder-soup');
    did(page, { opened: [larder.door] });
    standAt(page, soup);
    const take = { type: 'warm', thing: soup.id };
    expect(await ask(page, take, 'refused')).toMatchObject({ problem: 'away' });
  });

  it('thaws a thing at a time, sooner in company, and begins again for whoever lets go', async () => {
    const page = await join('larder-thaw');
    did(page, { opened: [larder.door] });
    standAt(page, atBlock);
    const hold = { type: 'thaw', on: true };
    expect(await ask(page, hold, 'refused')).toMatchObject({ problem: 'nothing' });
    did(page, { warm: [wax.id, kettle.id] });
    expect(await ask(page, hold, 'thaw')).toMatchObject({ thing: kettle.id });
    const { larder: ice } = inner(page);
    for (let i = 0; i < 4; i++) ice.tick();
    await ask(page, { type: 'thaw', on: false }, 'thaw');
    await ask(page, hold, 'thaw');
    for (let i = 0; i < larder.seconds - 5; i++) ice.tick();
    expect(inner(page).of(page.seat).thawed).toEqual([]);
    const friend = await join('larder-friend');
    standAt(friend, atBlock);
    for (let i = 0; i < 3; i++) ice.tick();
    expect(inner(page).of(page.seat).thawed).toEqual([kettle.id]);
    // The next goes on by itself, and is not held by somebody who has walked off.
    page.stand(atBlock.x + 6, atBlock.z);
    for (let i = 0; i < larder.seconds; i++) ice.tick();
    expect(inner(page).of(page.seat).thawed).toEqual([kettle.id]);
  });

  it('gives the rod up once all of the ice is gone, once, and for good', async () => {
    const page = await join('larder-rod');
    did(page, { opened: [larder.door], warm: ids, thawed: ids.slice(1) });
    expect(await ask(page, { type: 'rod' }, 'refused')).toMatchObject({ problem: 'away' });
    standAt(page, atBlock);
    expect(await ask(page, { type: 'rod' }, 'refused')).toMatchObject({ problem: 'ice' });
    const pull = { type: 'pull', piece: larder.piece };
    const bow = pieces.find(({ id }) => id === larder.piece);
    if (!bow) throw new Error('No bow');
    standAt(page, bow);
    expect(await ask(page, pull, 'refused')).toMatchObject({ problem: 'held' });
    did(page, { thawed: ids });
    expect(await ask(page, pull, 'freed')).toMatchObject({ piece: larder.piece });
    standAt(page, atBlock);
    expect(await ask(page, { type: 'rod' }, 'rod')).toMatchObject({ rod: larder.rod });
    expect(await ask(page, { type: 'rod' }, 'refused')).toMatchObject({ problem: 'free' });
    await until(() => page.seat.bag.owns(larder.rod), 'the rod');
    await page.leave();
    const again = await join('larder-rod');
    expect(again.seat.bag.owns(larder.rod)).toBe(true);
    expect(again.last(ROOM.caves, 'deeds')).toMatchObject({ rod: true, thawed: ids });
  });
});

describe('Turnturtle', () => {
  const [oar] = turtle.oars;
  if (!oar) throw new Error('No oars');
  const pull = { type: 'oar', on: true };

  it('is set right only by whoever has all five of her pieces', async () => {
    const page = await join('turtle-mend');
    expect(await ask(page, { type: 'mend' }, 'refused')).toMatchObject({ problem: 'away' });
    standAt(page, oar);
    did(page, { freed: pieces.slice(1).map(({ id }) => id) });
    expect(await ask(page, { type: 'mend' }, 'refused')).toMatchObject({ problem: 'pieces' });
    did(page, { freed: pieces.map(({ id }) => id) });
    await ask(page, { type: 'mend' }, 'mended');
    expect(await ask(page, { type: 'mend' }, 'refused')).toMatchObject({ problem: 'free' });
  });

  it('goes over for everybody, once a day for each, and leaves nobody in the well', async () => {
    const [owner, friend] = [await join('turtle-owner'), await join('turtle-friend')];
    const { turtle: her } = inner(owner);
    for (const page of [owner, friend]) standAt(page, oar);
    // Without an owner she only creaks.
    await ask(friend, pull, 'oars');
    for (let i = 0; i < turtle.seconds + 2; i++) her.tick();
    expect(friend.count(ROOM.caves, 'turned')).toBe(0);
    did(owner, { mended: true });
    await ask(owner, pull, 'oars');
    for (let i = 0; i < turtle.seconds / 2; i++) her.tick();
    await until(() => friend.count(ROOM.caves, 'turned') === 1, 'word of it');
    expect(owner.count(ROOM.caves, 'turned')).toBe(1);
    expect(her.isThere(turtle.habitat)).toBe(false);
    // One of them stands where the well will be.
    const x = turtle.well.reduce((sum, [at]) => sum + at, 0) / turtle.well.length;
    const z = turtle.well.reduce((sum, [, at]) => sum + at, 0) / turtle.well.length;
    friend.stand(x, z);
    await until(() => her.at.isUp, 'her to come up', 12_000);
    expect(her.isThere(turtle.habitat)).toBe(true);
    const moved = () => friend.seat.placed.x !== x || friend.seat.placed.z !== z;
    await until(moved, 'dry feet', 5_000);
    const { placed } = friend.seat;
    expect(isOnHull(turtle, placed.x, placed.z)).toBe(true);
    // Not again today.
    owner.room.send(ROOM.clock, { turtle: 'lies' });
    await until(() => !her.at.isUp, 'her to lie');
    standAt(owner, oar);
    expect(await ask(owner, pull, 'oars')).toMatchObject({ able: false });
    for (let i = 0; i < turtle.seconds + 2; i++) her.tick();
    expect(owner.count(ROOM.caves, 'turned')).toBe(1);
  }, 40_000);

  it('shows what lies in her only while she is up', async () => {
    const page = await join('turtle-finds');
    const stern = HIDDEN_PLACES.find(({ id }) => id === 'name-on-the-stern');
    const bench = HIDDEN_PLACES.find(({ id }) => id === turtle.bench);
    if (!stern || !bench) throw new Error('No finds');
    const look = (id: string) => page.room.send(ROOM.quest, { type: 'place', place: id });
    const found = (id: string) => page.seat.quests.places.includes(id);
    standAt(page, stern);
    look(stern.id);
    await wait();
    expect(found(stern.id)).toBe(false);
    page.room.send(ROOM.clock, { turtle: 'up' });
    await until(() => inner(page).turtle.at.isUp, 'her to come up', 12_000);
    // Until everybody has been stood on her floor.
    await new Promise((resolve) => setTimeout(resolve, 2_500));
    standAt(page, stern);
    look(stern.id);
    await until(() => found(stern.id), 'the name');
    standAt(page, bench);
    look(bench.id);
    await wait();
    expect(found(bench.id)).toBe(false);
    did(page, { mended: true });
    look(bench.id);
    await until(() => found(bench.id), 'the coat');
    page.room.send(ROOM.clock, { turtle: 'lies' });
  }, 40_000);
});
