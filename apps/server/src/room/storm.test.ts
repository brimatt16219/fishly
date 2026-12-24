import { STORM } from '@fishly/content';
import { ROOM, type StormMessage, splinterOf, stormAt, treeOf } from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Water } from '../fishing/FishingHost.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** The seventh wave, the bell and the glass of the Stormcrown Isles through a real room. */
const pages = new TestPages();
beforeAll(() => pages.open(), 30_000);
afterAll(() => pages.close());

const { clock, basins, bell } = STORM;
const goTo = async (page: Page, hour: number, weather = 'clear'): Promise<void> => {
  page.room.send(ROOM.clock, { hour, weather, paused: true });
  const { state } = page.server;
  await until(() => Math.abs(state.hour - hour) < 0.01 && state.weather === weather, `${hour}`);
};
/** Goes past the start of a set, or past its strike, as a clock does that runs. */
const pass = async (page: Page, hour: number, weather?: string): Promise<void> => {
  await goTo(page, hour - 0.05, weather);
  // The room looks once a second.
  await new Promise((done) => setTimeout(done, 1200));
  await goTo(page, hour + 0.02, weather);
};
const own = (page: Page, ...gear: string[]): void => {
  (page.seat.bag as unknown as { ownsMade: (kind: string, id: string) => boolean }).ownsMade = (
    _,
    id,
  ) => gear.includes(id);
};
const ask = (page: Page, type: 'toll' | 'glass', answer: string): Promise<StormMessage> =>
  page.ask<StormMessage>(ROOM.storm, { type }, answer, 'refused');
const low = basins.find(({ high }) => !high) ?? basins[0];
const high = basins.find((one) => one.high) ?? basins[0];

describe('the seventh wave', () => {
  it('carries off whoever has no oilskins, and nobody who does', async () => {
    const [bare, coated, above] = [
      await pages.join('bare'),
      await pages.join('coated'),
      await pages.join('above'),
    ];
    if (!low || !high) throw new Error('No basins');
    own(coated, 'oilskins');
    // The better gear holds by itself.
    own(above, 'glass-clogs');
    bare.stand(low.x + 6, low.z);
    coated.stand(low.x + 6, low.z + 1);
    above.stand(high.x + 7, high.z);
    await pass(bare, clock.every * 2);
    await until(() => bare.count(ROOM.storm, 'washed') === 1, 'the wave');
    await until(() => coated.count(ROOM.storm, 'stood') === 1, 'the other to stand');
    const { x, z } = bare.seat.placed;
    expect(Math.min(...STORM.to.map((one) => Math.hypot(one.x - x, one.z - z)))).toBeLessThan(0.1);
    expect(coated.count(ROOM.storm, 'washed')).toBe(0);
    // On a day without a storm it does not come up so far.
    expect(above.count(ROOM.storm, 'stood')).toBe(0);
    await pass(bare, clock.every * 3, 'storm');
    await until(() => above.count(ROOM.storm, 'stood') === 1, 'the great wave');
  }, 20_000);

  it('fills the basins for everybody', async () => {
    const page = await pages.join('angler');
    if (!low) throw new Error('No basin');
    const { host } = page.seat as unknown as {
      host: { options: { waterAt: (x: number, z: number, from: object) => Water | undefined } };
    };
    const water = () => host.options.waterAt(low.x, low.z, { x: low.x + 5, z: low.z });
    await goTo(page, clock.every * 4 + clock.holds + 0.05);
    expect(water()?.habitat).toBe('slate-basin');
    const { wait: before = 1 } = water() ?? {};
    await goTo(page, clock.every * 5 + 0.1);
    expect(['seventh-basin', 'bright-basin']).toContain(water()?.habitat);
    expect(water()?.wait ?? 1).toBeLessThan(before);
  });
});

describe('the bell', () => {
  it('counts once for each seventh, however often it is rung', async () => {
    const page = await pages.join('ringer');
    const far = await pages.join('far-ringer');
    page.stand(bell.x + 1, bell.z);
    const did: string[] = [];
    const room = page.server as unknown as { quest: (seat: object, event: object) => void };
    const { quest } = room;
    room.quest = (seat, event) => {
      if (seat === page.seat) did.push((event as { what: string }).what);
      quest.call(room, seat, event);
    };
    await goTo(page, clock.every * 6 - 0.3);
    expect(await ask(page, 'toll', 'tolled')).toMatchObject({ right: false, own: true });
    await goTo(page, clock.every * 6 - 0.03);
    expect(await ask(page, 'toll', 'tolled')).toMatchObject({ right: true });
    await goTo(page, clock.every * 6 + 0.03);
    await ask(page, 'toll', 'tolled');
    expect(did.filter((what) => what === 'toll')).toHaveLength(1);
    await goTo(page, clock.every * 7 + 0.01);
    await ask(page, 'toll', 'tolled');
    expect(did.filter((what) => what === 'toll')).toHaveLength(2);
    expect(await ask(far, 'toll', 'tolled')).toMatchObject({ type: 'refused', problem: 'away' });
    room.quest = quest;
  });
});

describe('lightning', () => {
  it('leaves each player one splinter, while it is warm', async () => {
    const page = await pages.join('glazier');
    const hour = clock.every * (8 + clock.strikes) + 0.05;
    const splinter = splinterOf(STORM, stormAt(STORM, hour));
    if (!splinter) throw new Error('No splinter');
    own(page, 'oilskins', 'glass-clogs');
    await goTo(page, hour);
    page.stand(splinter.x + 0.5, splinter.z);
    expect(await ask(page, 'glass', 'glass')).toEqual({ type: 'glass' });
    expect(await ask(page, 'glass', 'glass')).toMatchObject({ problem: 'taken' });
    await goTo(page, hour + clock.wakes);
    expect(await ask(page, 'glass', 'glass')).toMatchObject({ problem: 'none' });
    await goTo(page, hour + clock.every);
    expect(await ask(page, 'glass', 'glass')).toMatchObject({ problem: 'away' });
  });

  it('is felt under the tree that it finds, and under no other', async () => {
    const [near, off] = [await pages.join('tall'), await pages.join('elsewhere')];
    const hour = clock.every * (9 + clock.strikes);
    const tree = treeOf(STORM, stormAt(STORM, hour + 0.02));
    const other = STORM.trees.find((one) => one !== tree);
    if (!tree || !other) throw new Error('No trees');
    own(near, 'oilskins', 'glass-clogs');
    own(off, 'oilskins', 'glass-clogs');
    near.stand(tree.x + 2, tree.z);
    off.stand(other.x + 2, other.z);
    await pass(near, hour);
    await until(() => near.count(ROOM.storm, 'struck') === 1, 'the bolt');
    expect(off.count(ROOM.storm, 'struck')).toBe(0);
  }, 10_000);
});
