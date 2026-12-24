import { type GatherPart, QUESTS, type Quest, TOWNSFOLK } from '@fishly/content';
import { type QuestRecord, type QuestRequest, ROOM } from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Seat } from './IslandRoom.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** The people who came to the three far towns, and what they ask, through real rooms. */
const pages = new TestPages();
beforeAll(() => pages.open(), 30_000);
afterAll(() => pages.close());

/** One to a town, of talking and looking and nothing else. */
const PLAYED = ['say-it-was-the-damp', 'a-hill-with-labels', 'one-toe-over'];

const personOf = (id: string) => {
  const person = TOWNSFOLK.people.find((one) => one.id === id);
  if (!person) throw new Error(`Nobody is called ${id}`);
  return person;
};
const goTo = (page: Page, id: string): void => {
  const { x, z } = personOf(id);
  page.stand(x + 0.8, z);
};

/** Does everything one step asks, where it asks it. */
async function play(page: Page, quest: Quest, at: number): Promise<void> {
  const task = quest.steps[at]?.task;
  const ask = (request: QuestRequest) => page.room.send(ROOM.quest, request);
  const talk = (person: string, part?: string): void => {
    goTo(page, person);
    ask({ type: 'tell', quest: quest.id, ...(part !== undefined && { part }) });
  };
  if (task?.by === 'talk') talk(task.person);
  else if (task?.by === 'find') {
    for (const { id, x, z } of task.spots) {
      page.stand(x, z);
      ask({ type: 'use', quest: quest.id, spot: id });
      await until(() => foundIn(page, quest.id, at).includes(id), `${id} to be found`);
    }
  } else if (task?.by === 'gather') {
    for (const part of task.parts as readonly GatherPart[]) {
      if (part.task.by !== 'talk') throw new Error('Only talked to here');
      talk(part.task.person, part.id);
      await until(() => foundIn(page, quest.id, at).includes(part.id), `${part.id} to be told`);
    }
  } else throw new Error(`Nobody here can ${task?.by}`);
}

const recordOf = (page: Page, quest: string): QuestRecord | undefined =>
  page
    .last<{ quests: QuestRecord[] }>(ROOM.quest, 'quests')
    ?.quests.find((record) => record.quest === quest);
/** What is ticked off of a step; all of it once the quest has moved on. */
const foundIn = (page: Page, quest: string, at: number): readonly string[] => {
  const record = recordOf(page, quest);
  if (!record || record.step === at) return record?.found ?? [];
  const task = QUESTS.find(({ id }) => id === quest)?.steps[at]?.task;
  if (task?.by === 'find') return task.spots.map(({ id }) => id);
  return task?.by === 'gather' ? task.parts.map(({ id }) => id) : [];
};

describe('the errands of the far towns', () => {
  it.each(PLAYED)(
    'plays %s from its start to its reward, and pays it once',
    async (id) => {
      const quest = QUESTS.find((one) => one.id === id);
      if (!quest) throw new Error(`No errand ${id}`);
      const { needs, giver } = quest;
      await pages.player(id, undefined, {
        xp: 50_000_000,
        visited: needs?.visited ? [needs.visited] : [],
      });
      const page = await pages.join(id);
      // Not from across the sea.
      page.stand(0, 0);
      await page.ask(ROOM.quest, { type: 'take', quest: id }, 'refused');
      goTo(page, giver);
      page.room.send(ROOM.quest, { type: 'take', quest: id });
      await until(() => recordOf(page, id) !== undefined, 'it to be taken');
      const { coins } = page.seat.bag;
      for (let at = 0; at < quest.steps.length; at++) {
        await play(page, quest, at);
        await until(() => {
          const record = recordOf(page, id);
          return record?.done === true || (record?.step ?? 0) > at;
        }, `step ${at} of ${id} to be done`);
      }
      await until(() => page.seat.bag.coins > coins, 'the reward');
      expect(page.seat.bag.coins).toBe(coins + (quest.prize?.coins ?? 0));
      goTo(page, giver);
      await page.ask(ROOM.quest, { type: 'tell', quest: id }, 'refused');
      await page.ask(ROOM.quest, { type: 'take', quest: id }, 'refused');
      expect(page.seat.bag.coins).toBe(coins + (quest.prize?.coins ?? 0));
      await page.leave();
    },
    60_000,
  );
});

describe('somebody who is not always there', () => {
  it('can be spoken to at dusk or in fog, and at no other time', async () => {
    await pages.player('meets-lally');
    const page = await pages.join('meets-lally');
    goTo(page, 'lally');
    const room = page.server as unknown as {
      state: { hour: number; weather: string };
      standsBy: (seat: Seat, person: string) => boolean;
    };
    const isThere = (hour: number, weather: string): boolean => {
      Object.assign(room.state, { hour, weather });
      return room.standsBy(page.seat, 'lally');
    };
    expect(isThere(12, 'clear')).toBe(false);
    expect(isThere(12, 'fog')).toBe(true);
    expect(isThere(19, 'clear')).toBe(true);
    expect(isThere(1, 'rain')).toBe(false);
    await page.leave();
  }, 30_000);
});
