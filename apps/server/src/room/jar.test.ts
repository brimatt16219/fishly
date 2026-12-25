import { JAR, STORM } from '@fishly/content';
import { type JarMessage, ROOM } from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type Page, TestPages, until } from './testPages.ts';

/** The great jar of Lee Harbour, and the door that only the seventh wave lays dry. */
const pages = new TestPages();
beforeAll(() => pages.open(), 30_000);
afterAll(() => pages.close());

const goTo = async (page: Page, hour: number): Promise<void> => {
  page.room.send(ROOM.clock, { hour, weather: 'clear', paused: true });
  await until(() => Math.abs(page.server.state.hour - hour) < 0.01, `${hour}`);
};
const fork = (page: Page, post: number): Promise<JarMessage> =>
  page.ask<JarMessage>(ROOM.jar, { type: 'fork', post }, 'jar', 'refused');

describe('the great jar', () => {
  it('takes one fork from each, one at a post, and lets them go with the lightning', async () => {
    const [one, two] = [await pages.join('one'), await pages.join('two')];
    const [first, second] = JAR.posts;
    const [run = 4] = JAR.runs;
    if (!first || !second) throw new Error('No posts');
    await goTo(one, run - 1);
    // The room looks once a second, and has to have seen this hour.
    await new Promise((done) => setTimeout(done, 1200));
    expect(await fork(one, 0)).toEqual({ type: 'refused', problem: 'away' });
    one.stand(first.x, first.z);
    two.stand(first.x, first.z);
    expect(await fork(one, 0)).toMatchObject({ type: 'jar', forks: [0], own: 0 });
    expect(await fork(two, 0)).toEqual({ type: 'refused', problem: 'taken' });
    one.stand(second.x, second.z);
    expect(await fork(one, 1)).toEqual({ type: 'refused', problem: 'once' });
    two.stand(second.x, second.z);
    expect(await fork(two, 1)).toMatchObject({ forks: [0, 1], own: 1 });
    await goTo(one, run + 0.1);
    await until(() => one.count(ROOM.jar, 'ran') === 1, 'the lightning');
    expect(one.last<JarMessage>(ROOM.jar, 'ran')).toEqual({ type: 'ran', lit: 2 });
    expect(await fork(two, 1)).toMatchObject({ forks: [1], lit: 2, own: 1 });
  }, 20_000);
});

describe('the door under the breakwater', () => {
  it('is dry for a few seconds after a seventh, and not before', async () => {
    const page = await pages.join('diver');
    const { storm } = page.server as unknown as { storm: { dry(): boolean } };
    await goTo(page, STORM.clock.every * 2 - 0.05);
    await new Promise((done) => setTimeout(done, 1200));
    expect(storm.dry()).toBe(false);
    await goTo(page, STORM.clock.every * 2 + 0.02);
    await until(() => storm.dry(), 'the sea to draw back');
  }, 20_000);
});
