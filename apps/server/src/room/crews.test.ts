import { CREW_RULES, type CrewId, HAGGLE, PARROT, TOWNSFOLK } from '@fishly/content';
import {
  type CrewMessage,
  type CrewState,
  crewRecord,
  HAGGLE_RECORD,
  type Haggled,
  newCrewState,
  ROOM,
} from '@fishly/shared';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import type { Around } from './around.ts';
import { type Page, TestPages, until } from './testPages.ts';
import { spotNear } from './testWalk.ts';

/** The three crews of Lashings, the barrow and the parrot, through a real room (tasks 5.67.3 and 5.116.3). */
const pages = new TestPages();
beforeAll(() => pages.open(), 30_000);
afterAll(() => pages.close());
const here: Page[] = [];
const join = async (key: string): Promise<Page> => {
  const page = await pages.join(key);
  here.push(page);
  return page;
};
const leave = async (page: Page): Promise<void> => {
  here.splice(here.indexOf(page), 1);
  await page.leave();
};
afterEach(async () => {
  for (const page of here.splice(0)) await page.leave();
});

type Listed = Extract<CrewMessage, { type: 'crews' }>;
type Barrowed = Extract<CrewMessage, { type: 'barrow' }>;
interface Inner {
  states: Map<CrewId, CrewState>;
  barrow?: { visit: number; patience: number; wares: Haggled[] };
}
/** What the room keeps, which a page never sees. */
const inner = (page: Page): Inner => {
  const { crews } = page.server as unknown as { crews: { members: Map<string, Inner> } };
  const own = crews.members.get(page.id);
  if (!own) throw new Error('No member');
  return own;
};
const ask = (page: Page, request: object, ...types: string[]) =>
  page.ask<CrewMessage>(ROOM.crews, request, ...types);
const standBy = (page: Page, person: string): void => {
  const at = TOWNSFOLK.people.find(({ id }) => id === person);
  if (!at) throw new Error(`No ${person}`);
  const { x, z } = spotNear(at, at.reach);
  page.stand(x, z);
};
const crewIn = (message: CrewMessage | undefined, crew: CrewId) =>
  (message as Listed | undefined)?.crews.find((one) => one.crew === crew);
/** Coins in the purse and in the save. */
const enrich = async (page: Page, coins: number): Promise<void> => {
  const { around } = page.server as unknown as { around: Around };
  page.seat.bag.paid({ coins });
  await around.writing(
    page.seat,
    async (store, who) => {
      await store.changeCoins(who, coins, 'test');
    },
    () => false,
  );
};
const coinsOf = (page: Page): number => page.seat.bag.view().coins;
const boardOf = (crew: CrewId) => {
  const board = CREW_RULES.crews.find(({ id }) => id === crew)?.board;
  if (!board) throw new Error('No board');
  return board;
};
/** Lays these jobs open with a crew, at so much trust. */
const lay = (page: Page, crew: CrewId, trust: number, ...ids: string[]): void => {
  const open = ids.map((id) => ({ id, taken: false }));
  inner(page).states.set(crew, { ...newCrewState(), trust, open });
};
const LEAKS = 'bailers-leaks-1';
const stopLeaks = async (page: Page, job = LEAKS): Promise<void> => {
  const task = CREW_RULES.jobs.find(({ quest }) => quest.id === job)?.quest.steps[0]?.task;
  if (task?.by !== 'find') throw new Error('No leaks');
  for (const spot of task.spots) {
    const { x, z } = spotNear(spot, task.reach);
    page.stand(x, z);
    await page.ask(ROOM.quest, { type: 'use', quest: job, spot: spot.id }, 'quests');
  }
};

describe('work for a crew', () => {
  it('hangs at their board, is taken there, and pays once, wherever it ends', async () => {
    const page = await join('damp-one');
    expect(await ask(page, { type: 'look', crew: 'bailers' }, 'refused')).toMatchObject({
      problem: 'away',
    });
    const board = boardOf('bailers');
    const { x, z } = spotNear(board, board.reach);
    page.stand(x, z);
    const seen = crewIn(await ask(page, { type: 'look', crew: 'bailers' }, 'crews'), 'bailers');
    expect(seen).toMatchObject({ trust: 0, isOpen: true, swapsLeft: 1 });
    expect(seen?.jobs).toHaveLength(3);
    // The same three on another day, and to whoever comes back.
    const ids = seen?.jobs.map(({ id }) => id);
    await leave(page);
    const again = await join('damp-one');
    again.stand(x, z);
    const list = await ask(again, { type: 'look', crew: 'bailers' }, 'crews');
    expect(crewIn(list, 'bailers')?.jobs.map(({ id }) => id)).toEqual(ids);

    lay(again, 'bailers', 0, LEAKS, 'bailers-lamps-1', 'bailers-buckets-1');
    await ask(again, { type: 'take', crew: 'bailers', job: LEAKS }, 'crews');
    expect(again.seat.quests.jobs).toEqual([LEAKS]);
    // It is not taken twice.
    expect(
      await ask(again, { type: 'take', crew: 'bailers', job: LEAKS }, 'refused'),
    ).toMatchObject({ problem: 'unknown' });
    const coins = coinsOf(again);
    await stopLeaks(again);
    await until(() => again.count(ROOM.crews, 'done') === 1, 'the job to be done');
    const done = again.last<Extract<CrewMessage, { type: 'done' }>>(ROOM.crews, 'done');
    expect(done).toMatchObject({ crew: 'bailers', job: LEAKS, trust: 1, rank: 1 });
    expect(coinsOf(again)).toBe(coins + (done?.coins ?? 0));
    expect(done?.coins).toBeGreaterThan(0);
    const { open, trust } = inner(again).states.get('bailers') ?? newCrewState();
    expect(trust).toBe(1);
    expect(open).toHaveLength(3);
    expect(open.map(({ id }) => id)).not.toContain(LEAKS);
    expect(again.seat.quests.jobs).toEqual([]);

    // Trust and coins are there at the next visit, and the job is not in hand again.
    const purse = coinsOf(again);
    await leave(again);
    const third = await join('damp-one');
    expect(coinsOf(third)).toBe(purse);
    expect(crewIn(third.last(ROOM.crews, 'crews'), 'bailers')?.trust).toBe(1);
    expect(third.seat.quests.jobs).toEqual([]);
  });

  it('is changed for another once a day, and lies open again when given up', async () => {
    const page = await join('swapper-one');
    standBy(page, 'brack');
    lay(page, 'bailers', 0, LEAKS, 'bailers-lamps-1', 'bailers-buckets-1');
    await ask(page, { type: 'take', crew: 'bailers', job: LEAKS }, 'crews');
    await page.ask(ROOM.quest, { type: 'giveUp', quest: LEAKS }, 'gaveUp');
    await until(() => inner(page).states.get('bailers')?.open[0]?.taken === false, 'it to lie');
    expect(page.seat.quests.jobs).toEqual([]);

    await ask(page, { type: 'take', crew: 'bailers', job: LEAKS }, 'crews');
    const list = await ask(page, { type: 'swap', crew: 'bailers', job: LEAKS }, 'crews');
    const now = crewIn(list, 'bailers');
    expect(now?.jobs).toHaveLength(3);
    expect(now?.jobs.map(({ id }) => id)).not.toContain(LEAKS);
    expect(now?.swapsLeft).toBe(0);
    expect(page.seat.quests.jobs).toEqual([]);
    expect(
      await ask(page, { type: 'swap', crew: 'bailers', job: 'bailers-lamps-1' }, 'refused'),
    ).toMatchObject({ problem: 'swaps' });
  });

  it('gives what a rank gives, for good: a hat, a flag, a tool, and at last a ship', async () => {
    const page = await join('stopper-one');
    const { crews } = page.server as unknown as {
      crews: { trust: (seat: object, crew: CrewId, trust: number) => void };
    };
    standBy(page, 'brack');
    // With no tool in their hands they do nothing.
    page.room.send(ROOM.act, { type: 'emote', id: 'bail' });
    expect(await ask(page, { type: 'fly', crew: 'bailers' }, 'refused')).toMatchObject({
      problem: 'rank',
    });
    expect(page.server.state.players.get(page.id)?.pose).toBe('');
    crews.trust(page.seat, 'bailers', 55);
    await ask(page, { type: 'fly', crew: 'bailers' }, 'crews');
    page.room.send(ROOM.act, { type: 'emote', id: 'bail' });
    await until(() => page.server.state.players.get(page.id)?.pose === 'bail', 'the bucket');

    lay(page, 'bailers', 55, 'bailers-leaks-4');
    await ask(page, { type: 'take', crew: 'bailers', job: 'bailers-leaks-4' }, 'crews');
    await stopLeaks(page, 'bailers-leaks-4');
    await until(() => page.count(ROOM.crews, 'done') === 1, 'the job to be done');
    expect(page.last(ROOM.crews, 'done')).toMatchObject({ rank: 5 });
    expect(page.seat.bag.view().boats).toContain('bailers-tub');
    await leave(page);
    const again = await join('stopper-one');
    expect(again.seat.bag.view().boats).toContain('bailers-tub');
  });

  it('is shut with the third crew until both others swear by a player', async () => {
    const page = await join('early-one');
    standBy(page, 'dot');
    expect(await ask(page, { type: 'look', crew: 'overdue' }, 'refused')).toMatchObject({
      problem: 'shut',
    });
    lay(page, 'bailers', 56);
    lay(page, 'searchers', 90);
    const list = await ask(page, { type: 'look', crew: 'overdue' }, 'crews');
    expect(crewIn(list, 'overdue')).toMatchObject({ isOpen: true });
    expect(crewIn(list, 'overdue')?.jobs).toHaveLength(3);
    // Nothing is taken away by it.
    expect(crewIn(list, 'bailers')?.trust).toBe(56);
  });
});

describe("Jethro's barrow", () => {
  it('stands as it was for whoever goes away and comes back, down to the last word', async () => {
    const page = await join('haggler-one');
    await enrich(page, 200_000);
    standBy(page, HAGGLE.seller);
    const first = (await ask(page, { type: 'barrow' }, 'barrow')) as Barrowed;
    expect(first.barrow.wares).toHaveLength(2);
    expect(first.says).toBeTruthy();
    expect(JSON.stringify(first)).not.toMatch(/floor|patience/);
    const [ware] = first.barrow.wares;
    if (!ware) throw new Error('Nothing for sale');
    const offer = { type: 'offer', ware: ware.ware, offer: 'polite', price: ware.price };
    const second = (await ask(page, offer, 'barrow')) as Barrowed;
    const after = second.barrow.wares[0]?.price ?? 0;
    expect(after).toBeLessThan(ware.price);
    // An answer to a price that is no more his is none.
    expect(await ask(page, offer, 'refused')).toMatchObject({ problem: 'changed' });
    const kept = structuredClone(inner(page).barrow);
    await leave(page);
    const again = await join('haggler-one');
    standBy(again, HAGGLE.seller);
    const third = (await ask(again, { type: 'barrow' }, 'barrow')) as Barrowed;
    expect(third.barrow.wares).toEqual(second.barrow.wares);
    expect(inner(again).barrow).toEqual(kept);
  });

  it('sells each thing once, for the price agreed, and is covered by one rude word too many', async () => {
    const page = await join('haggler-two');
    await enrich(page, 100_000);
    standBy(page, HAGGLE.seller);
    const { barrow } = (await ask(page, { type: 'barrow' }, 'barrow')) as Barrowed;
    const [one, two] = barrow.wares;
    if (!one || !two) throw new Error('Too little for sale');
    const good = HAGGLE.goods.find(({ id }) => id === one.ware);
    const id = good?.gives.id ?? '';
    const before = { coins: coinsOf(page), bait: page.seat.bag.baitCount(id) };
    const buy = { type: 'buy', ware: one.ware, price: one.price };
    const sold = (await ask(page, buy, 'barrow')) as Barrowed;
    expect(sold.sold).toEqual({ ware: one.ware, steal: false });
    expect(coinsOf(page)).toBe(before.coins - one.price);
    expect(page.seat.bag.baitCount(id)).toBe(before.bait + (good?.gives.count ?? 0));
    expect(await ask(page, buy, 'refused')).toMatchObject({ problem: 'gone' });

    let { price } = two;
    for (let i = 0; i < 4; i++) {
      const rude = { type: 'offer', ware: two.ware, offer: 'rude', price };
      const { barrow: now } = (await ask(page, rude, 'barrow')) as Barrowed;
      price = now.wares[1]?.price ?? price;
      if (now.mood === 'covered') break;
    }
    expect(await ask(page, { type: 'buy', ware: two.ware, price }, 'refused')).toMatchObject({
      problem: 'covered',
    });
  });

  it('counts a thing had for the least he takes, and keeps the count', async () => {
    const page = await join('ruinous-one');
    await enrich(page, 100_000);
    standBy(page, HAGGLE.seller);
    await ask(page, { type: 'barrow' }, 'barrow');
    const own = inner(page).barrow;
    const [one] = own?.wares ?? [];
    if (!own || !one) throw new Error('Nothing for sale');
    own.wares = own.wares.map((ware) => (ware === one ? { ...ware, price: ware.floor } : ware));
    const buy = { type: 'buy', ware: one.ware, price: one.floor };
    expect(await ask(page, buy, 'barrow')).toMatchObject({ sold: { steal: true } });
    await leave(page);
    const again = await join('ruinous-one');
    expect(again.last<Listed>(ROOM.crews, 'crews')?.bargains).toBe(1);
  });
});

describe('the Purser', () => {
  it('comes along for the part of his tale, is seen by others, and may be asked again after it', async () => {
    const [page, other] = [await join('shoulder'), await join('looks-on')];
    const seen = () =>
      (other.room.state as { players: Map<string, { rider: string }> }).players.get(page.id)?.rider;
    standBy(page, PARROT.person);
    expect(await ask(page, { type: 'parrot', comes: true }, 'refused')).toMatchObject({
      problem: 'unknown',
    });
    page.room.send(ROOM.clock, { quest: PARROT.quest, step: PARROT.from });
    await until(() => seen() === PARROT.person, 'him to come');
    page.room.send(ROOM.clock, { quest: PARROT.quest });
    await until(() => seen() === '', 'him to go home');
    await ask(page, { type: 'parrot', comes: true }, 'parrot');
    await until(() => seen() === PARROT.person, 'him to come again');
    // He can be sent home from anywhere.
    page.stand(2, 20);
    await ask(page, { type: 'parrot', comes: false }, 'parrot');
    await until(() => seen() === '', 'him to go home');
  });
});

it('keeps the crews and the barrow under names that no quest has', () => {
  const names = [...CREW_RULES.crews.map(({ id }) => crewRecord(id)), HAGGLE_RECORD];
  expect(new Set(names).size).toBe(CREW_RULES.crews.length + 1);
});
