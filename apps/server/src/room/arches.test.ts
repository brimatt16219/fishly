import { ARCHES, placeNamed, SEA } from '@fishly/content';
import { COURSE_RECORD, type CourseMessage, type QuestMessage, ROOM } from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type Page, TestPages, until } from './testPages.ts';

/** The course through the Whistling Arches and the water under the one that hums, through real connections. */
const pages = new TestPages();
beforeAll(() => pages.open(), 30_000);
afterAll(() => pages.close());

const place = placeNamed(SEA, ARCHES.place);
if (!place) throw new Error('No arches');

type Finished = Extract<CourseMessage, { type: 'finished' }>;
type WaterAt = (
  x: number,
  z: number,
  from: { x: number; z: number },
) => { habitat: string } | undefined;
interface Inside {
  fleet: {
    boats: Map<
      string,
      { at: { x: number; z: number; facing: number }; saved: number; heardAt: number }
    >;
  };
  arches: { sailors: Map<string, { run?: { next: number; from: number } }> };
  state: { weather: string; hour: number; paused: boolean };
}
const inside = (page: Page): Inside => page.server as unknown as Inside;

/** A page of a player who owns a rowboat. */
async function sailor(key: string, xp = 0): Promise<Page> {
  const id = await pages.player(key, undefined, { xp });
  await pages.store.give(id, [{ kind: 'boat', id: 'rowboat' }]);
  return pages.join(key);
}

/** Puts a player at the helm of their boat by the arches. */
async function atHelm(page: Page, boatId: string): Promise<void> {
  const dock = { x: place?.x ?? 0, z: (place?.z ?? 0) + 11.4 };
  page.stand(dock.x - 5.8, dock.z);
  await page.ask(ROOM.boat, { type: 'call', boatId }, 'called');
  page.room.send(ROOM.boat, { type: 'board', ownerId: page.id });
  await until(() => page.seat.aboard?.ownerId === page.id, 'to board');
}

/** Sails through a gate of the course in one report, from a little before it to a little past it. */
async function through(page: Page, gate: number): Promise<void> {
  const { arch: index, way } = ARCHES.course[gate] ?? { arch: 0, way: 1 };
  const arch = ARCHES.arches[index];
  const afloat = inside(page).fleet.boats.get(page.id);
  if (!arch || !afloat) throw new Error('No arch or no boat');
  const x = (arch.left + arch.right) / 2;
  const facing = way < 0 ? Math.PI : 0;
  Object.assign(afloat, { at: { x, z: arch.z - way, facing }, saved: 6 });
  afloat.heardAt = performance.now();
  page.room.send(ROOM.boat, { type: 'sail', x, z: arch.z + way, facing });
  await until(() => (afloat.at.z - arch.z) * way > 0, `gate ${gate}`);
}

describe('the course through the Whistling Arches', () => {
  it('is timed by the room, kept when it is better, and counts for Bryony', async () => {
    const page = await sailor('arch-sailor');
    expect(page.last<CourseMessage>(ROOM.course, 'bests')).toEqual({ type: 'bests', bests: {} });
    await atHelm(page, 'rowboat');
    const seat = page.seat as unknown as { quests: { take: (id: string, s: object) => unknown } };
    seat.quests.take('all-in-one-breath', { level: 20, visited: [] });

    // Not the next gate: nothing comes of it.
    await through(page, 1);
    expect(page.count(ROOM.course, 'gate')).toBe(0);
    for (let gate = 0; gate < ARCHES.course.length; gate++) await through(page, gate);
    await until(() => page.count(ROOM.course, 'finished') === 1, 'a time');
    const first = page.last<Finished>(ROOM.course, 'finished');
    expect(first).toMatchObject({ boat: 'rowboat', mark: 'swift' });
    expect(first?.before).toBeUndefined();
    expect(page.count(ROOM.course, 'gate')).toBe(ARCHES.course.length - 1);
    await until(() => page.count(ROOM.quest, 'step') === 1, 'the quest to go on');

    // A slower one is told, and the best stays as it was.
    await through(page, 0);
    const run = inside(page).arches.sailors.get(page.id)?.run;
    if (!run) throw new Error('No run');
    run.from -= 60;
    for (let gate = 1; gate < ARCHES.course.length; gate++) await through(page, gate);
    await until(() => page.count(ROOM.course, 'finished') === 2, 'a second time');
    const second = page.last<Finished>(ROOM.course, 'finished');
    expect(second?.mark).toBeUndefined();
    expect(second?.before).toBe(first?.milliseconds);
    await (page.server as unknown as { saved(): Promise<void> }).saved();
    const saved = await pages.store.load(page.playerId);
    expect(saved.quests.find(({ quest }) => quest === COURSE_RECORD)?.found).toEqual([
      `rowboat:${first?.milliseconds}`,
    ]);
    await page.leave();

    const again = await pages.join('arch-sailor');
    expect(again.last<CourseMessage>(ROOM.course, 'bests')).toEqual({
      type: 'bests',
      bests: { rowboat: first?.milliseconds },
    });
    await again.leave();
  }, 30_000);

  it('is over for whoever steps off their boat', async () => {
    const page = await sailor('arch-jumper');
    await atHelm(page, 'rowboat');
    await through(page, 0);
    await until(() => page.count(ROOM.course, 'gate') === 1, 'the first gate');
    page.room.send(ROOM.clock, { at: { x: (place?.x ?? 0) - 8, z: (place?.z ?? 0) + 8 } });
    await until(() => page.count(ROOM.course, 'off') === 1, 'the run to end');
    await page.leave();
  }, 20_000);

  it('takes a time already on the slate when the errand is taken after it', async () => {
    // Far enough for the errand.
    const page = await sailor('arch-early', 5_000_000);
    await atHelm(page, 'rowboat');
    for (let gate = 0; gate < ARCHES.course.length; gate++) await through(page, gate);
    await until(() => page.count(ROOM.course, 'finished') === 1, 'a time');
    page.room.send(ROOM.clock, { at: { x: (place?.x ?? 0) - 7.2, z: (place?.z ?? 0) + 4.4 } });
    await until(() => page.seat.aboard === undefined, 'to step off');
    await page.ask<QuestMessage>(ROOM.quest, { type: 'take', quest: 'all-in-one-breath' }, 'step');
    await page.leave();
  }, 20_000);
});

describe('the water under the arches', () => {
  it('is another one under whichever hums, by the wind and the hour', async () => {
    await pages.player('arch-listener');
    const page = await pages.join('arch-listener');
    const room = inside(page);
    const { waterAt } = (page.seat.host as unknown as { options: { waterAt: WaterAt } }).options;
    const under = (index: number): string | undefined => {
      const arch = ARCHES.arches[index];
      if (!arch) return undefined;
      return waterAt((arch.left + arch.right) / 2, arch.z, { x: arch.left, z: arch.z + 6 })
        ?.habitat;
    };
    const waters = () => [0, 1, 2].map(under);
    Object.assign(room.state, { weather: 'clear', hour: 12 });
    expect(waters()).toEqual(['arch-water', 'humming-water', 'arch-water']);
    room.state.hour = 1;
    expect(waters()).toEqual(['humming-water', 'arch-water', 'arch-water']);
    room.state.weather = 'storm';
    expect(waters()).toEqual(['arch-water', 'arch-water', 'humming-water']);
    await page.leave();
  }, 20_000);
});
