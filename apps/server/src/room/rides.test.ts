import { BOATS, onQuay, QUESTS, type RideTask } from '@fishly/content';
import { type QuestMessage, type QuestRecord, ROOM } from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Fleet } from './Fleet.ts';
import type { Seat } from './IslandRoom.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** Beside the shipwright, where boats are called. */
const YARD_DOCK = onQuay('boatDock', 0, -0.8);

/** People taken along by boat, through real rooms and a database in memory. */
const pages = new TestPages();
beforeAll(() => pages.open(), 30_000);
afterAll(() => pages.close());

const inner = (page: Page) =>
  page.server as unknown as {
    fleet: Fleet;
    showPlace(seat: Seat): void;
    rides: { tick(seat: Seat): void };
    handleBoat(seat: Seat, request: object): string | undefined;
    handleQuest(seat: Seat, request: object): string | undefined;
    standsBy(seat: Seat, person: string): boolean;
    putAway(ownerId: string): void;
  };
const QUEST = 'softly-please';
const rideOf = (quest: string): RideTask => {
  const task = QUESTS.find(({ id }) => id === quest)?.steps[0]?.task;
  if (task?.by !== 'ride') throw new Error(`${quest} begins with no ride`);
  return task;
};
const RIDE = rideOf(QUEST);
const recordOf = (page: Page, quest = QUEST): QuestRecord | undefined =>
  [...page.seat.quests.taken].find((one) => one.quest === quest);
const isAboard = (page: Page): boolean => recordOf(page)?.found.includes('aboard') === true;
const riderOf = (page: Page) => page.server.state.boats.get(page.id)?.rider;

/** Somebody with these boats, asked to take the gentleman along, and standing beside him. */
const host = async (key: string, ...boats: string[]): Promise<Page> => {
  const id = await pages.player(key, undefined, { visited: [] });
  await pages.store.give(
    id,
    boats.map((boat) => ({ kind: 'boat' as const, id: boat })),
  );
  const page = await pages.join(key);
  page.seat.quests.putAt(QUEST, 0);
  page.stand(RIDE.from.x + 1, RIDE.from.z);
  return page;
};
const ride = (page: Page, quest = QUEST) =>
  inner(page).handleQuest(page.seat, { type: 'ride', quest });
const call = (page: Page, boatId: string) => {
  page.stand(YARD_DOCK.x, YARD_DOCK.z);
  const problem = inner(page).handleBoat(page.seat, { type: 'call', boatId });
  page.stand(RIDE.from.x + 1, RIDE.from.z);
  return problem;
};
/** Has their boat lie somewhere, and nothing move. */
const lieAt = (page: Page, at: { x: number; z: number }): void => {
  const afloat = inner(page).fleet.of(page.id);
  if (!afloat) throw new Error('No boat out');
  afloat.at = { x: at.x, z: at.z, facing: 1 };
};

describe('somebody taken along by boat', () => {
  it('gets into a boat that lies there, and out where they wanted to go', async () => {
    const page = await host('rides-along', 'rowboat');
    expect(ride(page)).toBe('boat');
    expect(call(page, 'rowboat')).toBeUndefined();
    page.stand(0, 0);
    expect(ride(page)).toBe('away');
    page.stand(RIDE.from.x + 1, RIDE.from.z);
    expect(inner(page).standsBy(page.seat, 'gentleman')).toBe(true);
    expect(ride(page)).toBeUndefined();
    expect(isAboard(page)).toBe(true);
    expect(riderOf(page)).toBe('gentleman');
    expect(inner(page).standsBy(page.seat, 'gentleman')).toBe(false);
    // Not before they are there.
    inner(page).rides.tick(page.seat);
    expect(recordOf(page)?.step).toBe(0);
    lieAt(page, RIDE.to);
    inner(page).rides.tick(page.seat);
    expect(recordOf(page)).toMatchObject({ step: 1, found: [] });
    expect(riderOf(page)).toBe('');
    await until(
      () =>
        page
          .last<Extract<QuestMessage, { type: 'quests' }>>(ROOM.quest, 'quests')
          ?.quests.some((one) => one.quest === QUEST && one.step === 1) === true,
      'the page to hear of it',
    );
  });

  it('works on every boat there is, also one with a single place', async () => {
    const page = await host('rides-on-all', ...BOATS.map(({ id }) => id));
    for (const { id } of BOATS) {
      page.seat.quests.putAt(QUEST, 0);
      expect(call(page, id), id).toBeUndefined();
      inner(page).rides.tick(page.seat);
      expect(ride(page), id).toBeUndefined();
      expect(riderOf(page), id).toBe('gentleman');
      const { x = 0, z = 0 } = inner(page).fleet.of(page.id)?.at ?? {};
      page.stand(x, z);
      const problem = inner(page).handleBoat(page.seat, { type: 'board', ownerId: page.id });
      expect(problem, id).toBeUndefined();
      delete page.seat.aboard;
    }
  });

  it('is back at the landing when the boat is called, changed or put away', async () => {
    const page = await host('rides-back', 'rowboat', 'bathtub');
    const lost: [string, () => void][] = [
      ['called again', () => call(page, 'rowboat')],
      ['another boat', () => call(page, 'bathtub')],
      ['put away', () => inner(page).putAway(page.id)],
    ];
    for (const [how, happens] of lost) {
      call(page, 'rowboat');
      inner(page).rides.tick(page.seat);
      expect(ride(page), how).toBeUndefined();
      happens();
      inner(page).rides.tick(page.seat);
      expect(isAboard(page), how).toBe(false);
      expect(riderOf(page) ?? '', how).toBe('');
      expect(inner(page).standsBy(page.seat, 'gentleman'), how).toBe(true);
    }
  });

  it('is one at a time, and gets out when the quest is given up', async () => {
    const page = await host('rides-one', 'rowboat');
    page.seat.quests.putAt('no-in-person', 0);
    call(page, 'rowboat');
    expect(ride(page)).toBeUndefined();
    expect(ride(page)).toBe('unknown');
    expect(ride(page, 'no-in-person')).toBe('taken');
    expect(inner(page).handleQuest(page.seat, { type: 'giveUp', quest: QUEST })).toBeUndefined();
    inner(page).rides.tick(page.seat);
    expect(riderOf(page)).toBe('');
    expect(ride(page, 'no-in-person')).toBeUndefined();
    expect(riderOf(page)).toBe('cuthbert');
  });

  it('still sits there after a short break at sea, and is back ashore after one without the boat', async () => {
    const page = await host('rides-break', 'rowboat');
    call(page, 'rowboat');
    expect(ride(page)).toBeUndefined();
    inner(page).handleBoat(page.seat, { type: 'board', ownerId: page.id });
    lieAt(page, { x: -100, z: 120 });
    inner(page).showPlace(page.seat);
    await page.leave();
    const back = await pages.join(page.key);
    expect(isAboard(back)).toBe(true);
    expect(riderOf(back)).toBe('gentleman');
    inner(back).putAway(back.id);
    await back.leave();
    const later = await pages.join(page.key);
    expect(isAboard(later)).toBe(false);
  });
});
