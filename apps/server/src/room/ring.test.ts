import { ARCHES, RING, SEA } from '@fishly/content';
import { type CourseMessage, gateAt, RING_RECORD, ROOM } from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type Page, TestPages, until } from './testPages.ts';

/** The round of the crown of Stormcrown, through real connections. */
const pages = new TestPages();
beforeAll(() => pages.open(), 30_000);
afterAll(() => pages.close());

type Finished = Extract<CourseMessage, { type: 'finished' }>;
interface Inside {
  fleet: {
    boats: Map<
      string,
      { at: { x: number; z: number; facing: number }; saved: number; heardAt: number }
    >;
  };
  ring: { sailors: Map<string, { run?: { next: number; from: number } }> };
}
const inside = (page: Page): Inside => page.server as unknown as Inside;

/** Sails through a gate in one report, from a little before it to a little past it. */
async function through(page: Page, gate: number): Promise<void> {
  const { x, z, ux, uz } = gateAt(RING, gate);
  const afloat = inside(page).fleet.boats.get(page.id);
  if (!afloat) throw new Error('No boat');
  const facing = Math.atan2(-uz, ux);
  Object.assign(afloat, { at: { x: x + uz, z: z - ux, facing }, saved: 6 });
  afloat.heardAt = performance.now();
  const to = { x: x - uz, z: z + ux };
  page.room.send(ROOM.boat, { type: 'sail', ...to, facing });
  await until(() => Math.hypot(afloat.at.x - to.x, afloat.at.z - to.z) < 0.2, `gate ${gate}`);
}

describe('the round of the crown', () => {
  it('is timed by the room, kept when it is better, and moves a quest on', async () => {
    const id = await pages.player('ring-sailor');
    await pages.store.give(id, [{ kind: 'boat', id: 'rowboat' }]);
    const page = await pages.join('ring-sailor');
    // From the dock of the Whistling Arches, as the test of the arches does.
    const place = SEA.places.find((one) => one.id === ARCHES.place);
    page.stand((place?.x ?? 0) - 5.8, (place?.z ?? 0) + 11.4);
    await page.ask(ROOM.boat, { type: 'call', boatId: 'rowboat' }, 'called');
    page.room.send(ROOM.boat, { type: 'board', ownerId: page.id });
    await until(() => page.seat.aboard?.ownerId === page.id, 'to board');
    const seat = page.seat as unknown as {
      quests: { take: (id: string, s: object) => unknown };
    };
    seat.quests.take('against-the-letter', { level: 200, visited: ['stormcrown-isles'] });

    for (let gate = 0; gate < RING.gates.length; gate++) await through(page, gate);
    expect(page.count(ROOM.ring, 'finished')).toBe(0);
    // The time of the run is the room's: so late, and it is no longer a fair one.
    const run = inside(page).ring.sailors.get(page.id)?.run;
    if (!run) throw new Error('No run');
    run.from -= 500;
    await through(page, 0);
    await until(() => page.count(ROOM.ring, 'finished') === 1, 'a slow time');
    const slow = page.last<Finished>(ROOM.ring, 'finished');
    expect(slow).toMatchObject({ boat: 'rowboat' });
    expect(slow?.mark).toBeUndefined();
    expect(page.count(ROOM.quest, 'step')).toBe(0);

    for (let gate = 0; gate <= RING.gates.length; gate++) await through(page, gate);
    await until(() => page.count(ROOM.ring, 'finished') === 2, 'a quick one');
    const quick = page.last<Finished>(ROOM.ring, 'finished');
    expect(quick).toMatchObject({ mark: 'swift', before: slow?.milliseconds });
    await until(() => page.count(ROOM.quest, 'step') === 1, 'the quest to go on');
    await (page.server as unknown as { saved(): Promise<void> }).saved();
    const saved = await pages.store.load(page.playerId);
    expect(saved.quests.find(({ quest }) => quest === RING_RECORD)?.found).toEqual([
      `rowboat:${quick?.milliseconds}`,
    ]);

    // Drawn along by the Weatherback nobody makes a time, not even with a run begun before.
    const { ray } = page.server as unknown as { ray: { tows(boat: string): boolean } };
    const sailor = inside(page).ring.sailors.get(page.id);
    await through(page, 0);
    expect(sailor?.run).toBeDefined();
    ray.tows = () => true;
    for (let gate = 1; gate <= RING.gates.length; gate++) await through(page, gate);
    expect(sailor?.run).toBeUndefined();
    expect(page.count(ROOM.ring, 'finished')).toBe(2);
  }, 30_000);
});
