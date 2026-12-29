import { HUNTS, QUESTS } from '@fishly/content';
import type { QuestRecord } from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Seat } from './IslandRoom.ts';
import type { Leads } from './Leads.ts';
import { type Page, TestPages } from './testPages.ts';

/** Something small walked home, and the shed of tired animals, through real rooms. */
const pages = new TestPages();
beforeAll(() => pages.open(), 30_000);
afterAll(() => pages.close());

const inner = (page: Page) =>
  page.server as unknown as {
    leads: Leads;
    questsAt(seat: Seat): void;
    handleQuest(seat: Seat, request: object): string | undefined;
  };
const QUEST = 'not-quite-dry';
const task = (() => {
  const first = QUESTS.find(({ id }) => id === QUEST)?.steps[0]?.task;
  if (first?.by !== 'lead') throw new Error(`${QUEST} begins with nobody to lead`);
  return first;
})();

const recordOf = (page: Page, quest = QUEST): QuestRecord | undefined =>
  [...page.seat.quests.taken].find((one) => one.quest === quest);
const isLed = (page: Page): boolean => recordOf(page)?.found.includes('aboard') === true;
const ask = (page: Page) => inner(page).handleQuest(page.seat, { type: 'lead', quest: QUEST });
/** Puts them somewhere and lets the room look, as it does with every step and once a second. */
const look = (page: Page, x: number, z: number): void => {
  page.stand(x, z);
  inner(page).leads.moved(page.seat);
  inner(page).questsAt(page.seat);
};
const walkTo = (page: Page, x: number, z: number): void => {
  const from = { x: page.seat.placed.x, z: page.seat.placed.z };
  const steps = Math.ceil(Math.hypot(x - from.x, z - from.z));
  for (let i = 1; i <= steps; i++)
    look(page, from.x + ((x - from.x) * i) / steps, from.z + ((z - from.z) * i) / steps);
};
const host = async (key: string): Promise<Page> => {
  await pages.player(key, undefined, { visited: [] });
  const page = await pages.join(key);
  page.seat.quests.putAt(QUEST, 0);
  page.stand(task.from.x + 1, task.from.z);
  return page;
};

describe('something small walked home', () => {
  it('comes along when asked beside it, and is home by the dry way round the pond', async () => {
    const page = await host('leads-home');
    page.stand(task.from.x + 6, task.from.z);
    expect(ask(page)).toBe('away');
    page.stand(task.from.x + 1, task.from.z);
    expect(ask(page)).toBeUndefined();
    expect(ask(page)).toBe('unknown');
    expect(isLed(page)).toBe(true);
    walkTo(page, -22.6, -16);
    walkTo(page, -30, -19);
    expect(isLed(page)).toBe(true);
    walkTo(page, task.to.x, task.to.z);
    expect(recordOf(page)).toMatchObject({ step: 1, found: [] });
  });

  it('turns back at the first wet foot, and can be asked again', async () => {
    const page = await host('leads-wet');
    expect(ask(page)).toBeUndefined();
    // Straight there, through whatever lies between.
    walkTo(page, task.to.x, task.to.z);
    expect(recordOf(page)).toMatchObject({ step: 0, found: [] });
    page.stand(task.from.x, task.from.z);
    expect(ask(page)).toBeUndefined();
    expect(isLed(page)).toBe(true);
  });

  it('is not carried over by whoever is put before the door', async () => {
    const page = await host('leads-far');
    expect(ask(page)).toBeUndefined();
    look(page, task.to.x, task.to.z);
    expect(recordOf(page)).toMatchObject({ step: 0, found: [] });
  });

  it('still comes along after a reload, and is one player’s and nobody else’s', async () => {
    const [a, b] = [await host('leads-one'), await host('leads-two')];
    expect(ask(a)).toBeUndefined();
    expect(isLed(b)).toBe(false);
    await a.leave();
    expect(isLed(await pages.join('leads-one'))).toBe(true);
  });
});

describe('the Lie-Down', () => {
  it('fills with the hunts a player had a part in, keeps them, and counts none twice', async () => {
    await pages.player('lies-down', undefined, { visited: [] });
    const page = await pages.join('lies-down');
    const quest = 'seven-and-one-snores';
    page.seat.quests.putAt(quest, 0);
    page.seat.hunts = HUNTS.hunts.slice(0, 3).map(({ id }) => ({
      hunt: id,
      met: 5,
      landings: 0,
      firstLanded: 0,
      company: 0,
      lastVisit: 'one',
      scoredWeek: 0,
    }));
    inner(page).questsAt(page.seat);
    inner(page).questsAt(page.seat);
    expect(recordOf(page, quest)).toMatchObject({ step: 0, count: 3 });
    await page.leave();
    const back = await pages.join('lies-down');
    inner(back).questsAt(back.seat);
    expect(recordOf(back, quest)).toMatchObject({ step: 0, count: 3 });
  });
});
