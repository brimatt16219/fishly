import { CASES, HIDDEN_PLACES, inRoom, QUESTS, TOWNSFOLK, UNPAID_BILL } from '@fishly/content';
import {
  type BillMessage,
  culpritOf,
  type DoorMessage,
  type QuestMessage,
  ROOM,
} from '@fishly/shared';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { type Page, SPRAT, TestPages, until } from './testPages.ts';
import { spotNear } from './testWalk.ts';

/** The Unpaid Bill, the Strongroom, its tale and the case, through a real room (tasks 5.67.4 and 5.117.7). */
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

interface Crews {
  crews: { trust: (seat: Page['seat'], crew: string, trust: number) => void };
}
const trust = (page: Page, crew: string, much: number): void =>
  (page.server as unknown as Crews).crews.trust(page.seat, crew, much);
const roomOf = (page: Page): string | undefined => {
  const { insides } = page.server as unknown as {
    insides: { roomOf: (seat: Page['seat']) => string | undefined };
  };
  return insides.roomOf(page.seat);
};
const standNear = (page: Page, at: { x: number; z: number }, reach = 1.2): void => {
  const { x, z } = spotNear(at, reach);
  page.stand(x, z);
};
const standBy = (page: Page, person: string): void => {
  const at = TOWNSFOLK.people.find(({ id }) => id === person);
  if (!at) throw new Error(`No ${person}`);
  standNear(page, at, at.reach);
};
const quest = (page: Page, request: object, ...types: string[]) =>
  page.ask<QuestMessage>(ROOM.quest, request, ...types);
const at = (page: Page, id: string, step: number): void => page.seat.quests.putAt(id, step);
const stepOf = (page: Page, id: string) => page.seat.quests.stepOf(id)?.record.step;
const doorTo = (door: string, side: 'a' | 'b') => ({ type: 'through', door, side });

const BAR = UNPAID_BILL.bar;

describe('the gangway and the vault', () => {
  it('lets up only whoever has the last rank with both the living crews', async () => {
    const page = await join('climber');
    const { insides } = page.server as unknown as {
      insides: { doors: { door: { id: string }; side: string; x: number; z: number }[] };
    };
    const gangway = insides.doors.find(
      ({ door, side }) => door.id === 'third-gangway' && side === 'a',
    );
    if (!gangway) throw new Error('No gangway');
    standNear(page, gangway, 1);
    const shut = await page.ask<DoorMessage>(ROOM.door, doorTo('third-gangway', 'a'), 'refused');
    expect(shut).toMatchObject({ problem: 'shut' });
    trust(page, 'bailers', 200);
    page.room.send(ROOM.door, doorTo('third-gangway', 'a'));
    await new Promise((resolve) => setTimeout(resolve, 80));
    expect(roomOf(page)).toBeUndefined();
    trust(page, 'searchers', 200);
    page.room.send(ROOM.door, doorTo('third-gangway', 'a'));
    await until(() => roomOf(page) === 'unpaid-bill', 'the tavern');
  });

  it('has a lock look at a fish and give it back, and no lock take one from elsewhere', async () => {
    const page = await join('shower');
    at(page, 'owing', 3);
    const item = { id: 'sprat-to-show' };
    page.seat.bag.add(item.id, SPRAT);
    standBy(page, 'lock-maybury');
    const ask = { type: 'show', quest: 'owing', item: item.id };
    expect(await quest(page, { ...ask, part: 'lock-maybury' }, 'refused')).toMatchObject({
      problem: 'other',
    });
    // From where one stands no other lock can be shown anything.
    expect(await quest(page, { ...ask, part: 'lock-brack' }, 'refused')).toMatchObject({
      problem: 'away',
    });
    standBy(page, 'lock-brack');
    expect(await quest(page, { ...ask, part: 'lock-brack' }, 'step')).toMatchObject({
      part: 'lock-brack',
    });
    expect(page.seat.bag.fishOf(item.id)).toBeDefined();
    expect(stepOf(page, 'owing')).toBe(3);
  });

  it('pays for the six debts once, at the end, and for good', async () => {
    const page = await join('payer');
    at(page, 'owing', 5);
    const step = QUESTS.find(({ id }) => id === 'owing')?.steps[5];
    if (step?.task.by !== 'find') throw new Error('No debts');
    for (const spot of step.task.spots) {
      standNear(page, spot, step.task.reach);
      page.room.send(ROOM.quest, { type: 'use', quest: 'owing', spot: spot.id });
      await until(
        () =>
          stepOf(page, 'owing') === 6 ||
          page.seat.quests.stepOf('owing')?.record.found.includes(spot.id) === true,
        spot.id,
      );
    }
    expect(stepOf(page, 'owing')).toBe(6);
    const before = page.seat.bag.view().coins;
    standBy(page, 'dot');
    const paid = await quest(page, { type: 'tell', quest: 'owing' }, 'done');
    const { coins = 0 } = paid as { coins?: number };
    expect(coins).toBeGreaterThan(0);
    expect(page.seat.bag.view().coins).toBe(before + coins);
    expect(await quest(page, { type: 'tell', quest: 'owing' }, 'refused')).toMatchObject({
      problem: 'unknown',
    });
    expect(page.seat.bag.view().coins).toBe(before + coins);
    expect(page.seat.bag.view().bobbers).toContain('paper-promise');
  });
});

describe('talking somebody round', () => {
  const say = (page: Page, id: string, answer: string, ...types: string[]) =>
    quest(page, { type: 'persuade', quest: id, answer }, ...types);

  it('has Captain Trewe give up the key to whoever has found him out', async () => {
    const page = await join('accuser');
    at(page, 'owing', 2);
    expect(await say(page, 'owing', 'it-was-you', 'refused')).toMatchObject({ problem: 'away' });
    standBy(page, 'trewe');
    expect(await say(page, 'owing', 'please', 'persuaded')).toMatchObject({ as: 'no' });
    expect(await say(page, 'owing', 'it-was-you', 'persuaded')).toMatchObject({ as: 'on' });
    // Known only to whoever has found his glasses, whatever the page says.
    expect(await say(page, 'owing', 'read-it', 'refused')).toMatchObject({ problem: 'now' });
    const glasses = HIDDEN_PLACES.find(({ id }) => id === 'trewes-glasses');
    if (!glasses) throw new Error('No glasses');
    page.seat.quests.find(glasses);
    expect(await say(page, 'owing', 'read-it', 'persuaded')).toMatchObject({ as: 'won' });
    await until(() => stepOf(page, 'owing') === 3, 'the key');
  });

  it('takes the thirteenth guest from evidence, and tells no page who it was', async () => {
    const page = await join('listener');
    const [rules] = CASES;
    const culprit = rules && culpritOf(rules, page.seat.quests.owner);
    if (!rules || !culprit) throw new Error('No case');
    at(page, 'thirteen-plates', 2);
    // One door listened at is one thing known, and no other.
    const door = rules.clues.find(({ spot }) => spot === 'clock-cabin');
    standNear(page, inRoom('lash-hold', -5.2, -4), 1);
    page.room.send(ROOM.quest, { type: 'use', quest: rules.id, spot: door?.spot });
    await until(() => {
      const told = page.last(ROOM.quest, 'cases') as Extract<QuestMessage, { type: 'cases' }>;
      return told?.cases[0]?.seen.some(({ spot }) => spot === 'clock-cabin') === true;
    }, 'what the door lets out');
    const told = page.last(ROOM.quest, 'cases') as Extract<QuestMessage, { type: 'cases' }>;
    const spots = told.cases[0]?.seen.map(({ spot }) => spot);
    expect(spots).not.toContain('rope-locker');
    expect(spots).toContain('plate-spoon');

    at(page, 'thirteen-plates', 3);
    standBy(page, 'nettie');
    const wrong = rules.suspects.find((one) => one !== culprit);
    if (!wrong) throw new Error('Only one suspect');
    expect(await say(page, rules.id, wrong.person, 'persuaded')).toMatchObject({ as: 'on' });
    expect(await say(page, rules.id, wrong.alibi, 'persuaded')).toMatchObject({ as: 'no' });
    expect(await say(page, rules.id, culprit.person, 'persuaded')).toMatchObject({ as: 'on' });
    expect(await say(page, rules.id, culprit.alibi, 'done')).toMatchObject({ quest: rules.id });
    expect(page.seat.quests.done).toContain(rules.id);
  });
});

describe('a round in the Unpaid Bill', () => {
  const bill = (page: Page, request: object, ...types: string[]) =>
    page.ask<BillMessage>(ROOM.bill, request, ...types);
  const serve = async (page: Page, id: string, ...types: string[]) => {
    const guest = UNPAID_BILL.guests.find((one) => one.id === id);
    if (!guest) throw new Error(`No ${id}`);
    standNear(page, guest, UNPAID_BILL.reach);
    return bill(page, { type: 'serve', guest: id }, ...types);
  };
  const callsOf = (message: BillMessage | undefined): readonly string[] =>
    message?.type === 'calls' ? message.order : [];

  it('is begun at the bar alone, pays once in a while, and quietens the room', async () => {
    const page = await join('waiter');
    page.stand(2, 20);
    expect(await bill(page, { type: 'tray' }, 'refused')).toMatchObject({ problem: 'busy' });
    standNear(page, inRoom('unpaid-bill', 0, 0), 1);
    expect(await bill(page, { type: 'tray' }, 'refused')).toMatchObject({ problem: 'away' });

    const round = async (): Promise<Extract<BillMessage, { type: 'whole' }>> => {
      standNear(page, BAR, BAR.reach);
      let order = callsOf(await bill(page, { type: 'tray' }, 'calls'));
      for (let serving = 0; serving < UNPAID_BILL.servings.length; serving++) {
        expect(order).toHaveLength(UNPAID_BILL.servings[serving] ?? 0);
        const isLast = serving === UNPAID_BILL.servings.length - 1;
        for (const id of order.slice(0, -1)) await serve(page, id, 'served');
        const came = await serve(page, order.at(-1) ?? '', isLast ? 'whole' : 'calls');
        if (came?.type === 'whole') return came;
        order = callsOf(came);
      }
      throw new Error('The round never ended');
    };
    const { coins, xp } = UNPAID_BILL.pay;
    const before = page.seat.bag.view().coins;
    expect(await round()).toMatchObject({ rounds: 1, coins, xp });
    expect(page.seat.bag.view().coins).toBe(before + coins);
    expect(await round()).toMatchObject({ rounds: 2, coins: 0, xp: 0 });
    expect(page.seat.bag.view().coins).toBe(before + coins);
    const { soonerAt } = page.server as unknown as {
      soonerAt: (x: number, z: number, water: object) => { wait?: number };
    };
    const water = { area: 'unpaid-bill', habitat: 'long-drop' };
    expect(soonerAt.call(page.server, 0, 3000, water).wait).toBe(UNPAID_BILL.quiet.wait);
  });

  it('has the tray taken back after too many wrong glasses', async () => {
    const page = await join('dropper');
    standNear(page, BAR, BAR.reach);
    const order = callsOf(await bill(page, { type: 'tray' }, 'calls'));
    const other = UNPAID_BILL.guests.find(({ id }) => !order.includes(id))?.id ?? '';
    for (let slip = 1; slip < UNPAID_BILL.slips; slip++) {
      expect(await serve(page, other, 'calls')).toMatchObject({ slip: true, served: 0 });
    }
    expect(await serve(page, other, 'over')).toMatchObject({ why: 'slips' });
    expect(await serve(page, order[0] ?? '', 'refused')).toMatchObject({ problem: 'none' });
  });
});
