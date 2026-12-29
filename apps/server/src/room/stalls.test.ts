import { CONTENT } from '@fishly/content/secret';
import {
  ROOM,
  type StallMessage,
  type StallProblem,
  type TradeThing,
  type WardrobeAnswer,
  wardrobeDistance,
  xpToReach,
} from '@fishly/shared';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { audit } from '../db/audit.ts';
import { accountOf } from '../db/characters.ts';
import { blocks } from '../db/schema.ts';
import { readCountries, shutsCrates } from '../edge/country.ts';
import { type Page, TestPages, until } from './testPages.ts';

const game = new TestPages();
beforeAll(() => game.open(), 30_000);
afterAll(() => game.close());
let open: Page[] = [];
afterEach(async () => {
  await Promise.all(open.map((page) => page.leave()));
  open = [];
  expect(await audit(game.database.db)).toEqual([]);
});

type Shown = Extract<StallMessage, { type: 'stalls' }>;
const RAFTS = CONTENT.raftmarket.id;
const [TABLE] = CONTENT.stalls.tables;
const goTo = (page: Page): void => {
  const { x, z } = TABLE ?? { x: 0, z: 0 };
  page.seat.aboard = {
    ownerId: RAFTS,
    on: { x, z: z + 1.2, facing: 0, at: performance.now() },
  };
};

let made = 0;
async function player(coins = 5000, level = 20): Promise<Page> {
  const key = `stalls-${++made}`;
  const id = await game.player(key, `Stall${made}`, { xp: xpToReach(level, CONTENT.levels) });
  await game.store.changeCoins(id, coins, 'test');
  const page = await game.join(key);
  open.push(page);
  goTo(page);
  return page;
}
const ask = async (page: Page, request: object): Promise<StallMessage> =>
  page.ask<StallMessage>(ROOM.stalls, request, 'put', 'taken', 'bought', 'refused');
const look = (page: Page): Promise<Shown> =>
  page.ask<Shown>(ROOM.stalls, { type: 'look' }, 'stalls');
const refusal = async (page: Page, request: object): Promise<StallProblem | undefined> => {
  const answer = await ask(page, request);
  return answer.type === 'refused' ? answer.problem : undefined;
};
const putFish = async (page: Page, price = 40): Promise<string> => {
  const thing: TradeThing = { kind: 'fish', id: page.land({ shiny: true }) };
  const answer = await ask(page, { type: 'put', thing, price });
  if (answer.type !== 'put') throw new Error(JSON.stringify(answer));
  return answer.id;
};
const fishIn = (page: Page): number => page.seat.bag.view().fish.length;

describe('a stall in the room', () => {
  it('sells while its owner is away, and pays and tells them as they come back', async () => {
    const seller = await player();
    const { key, playerId } = seller;
    const id = await putFish(seller, 100);
    expect(fishIn(seller)).toBe(0);
    expect((await look(seller)).mine).toMatchObject([{ id, price: 100, fish: { shiny: true } }]);
    await seller.leave();

    const buyer = await player();
    const seen = await look(buyer);
    const stall = seen.stalls.find(({ goods }) => goods.some((good) => good.id === id));
    expect(stall?.name).toBe(`Stall${made - 1}`);
    expect(seen.tables).toContain(stall ? seen.stalls.indexOf(stall) : 0);
    // Nothing in it says whose it is but the name they go by.
    expect(JSON.stringify(seen)).not.toContain(playerId);
    expect(await ask(buyer, { type: 'buy', id, price: 100 })).toMatchObject({
      type: 'bought',
      name: stall?.name,
      good: { fish: { catcher: stall?.name } },
    });
    expect([buyer.seat.bag.coins, fishIn(buyer)]).toEqual([4900, 1]);
    expect(await refusal(buyer, { type: 'buy', id, price: 100 })).toBe('gone');

    const back = await game.join(key);
    open.push(back);
    await until(() => back.count(ROOM.stalls, 'sold') === 1, 'the sale');
    expect(back.last(ROOM.stalls, 'sold')).toMatchObject({
      coins: 90,
      sales: [{ price: 100, got: 90, name: `Stall${made}` }],
    });
    expect(back.seat.bag.coins).toBe(5090);
    expect((await game.store.load(playerId)).coins).toBe(5090);
    expect((await look(back)).lately).toHaveLength(1);

    // A page that never said it heard is told again, without a second coin; one that did is not.
    await back.leave();
    const again = await game.join(key);
    await until(() => again.count(ROOM.stalls, 'sold') === 1, 'the sale once more');
    expect(again.seat.bag.coins).toBe(5090);
    again.room.send(ROOM.stalls, { type: 'heard' });
    await look(again);
    await again.leave();
    const last = await game.join(key);
    open.push(last);
    await look(last);
    expect(last.count(ROOM.stalls, 'sold')).toBe(0);
  });

  it('pays a seller who is there at once, and takes a thing back from anywhere', async () => {
    const [seller, buyer] = [await player(), await player()];
    const [sold, kept] = [await putFish(seller), await putFish(seller)];
    await ask(buyer, { type: 'buy', id: sold, price: 40 });
    await until(() => seller.count(ROOM.stalls, 'sold') === 1, 'the coins');
    expect(seller.seat.bag.coins).toBe(5036);
    delete seller.seat.aboard;
    expect(await refusal(seller, { type: 'take', id: sold })).toBe('gone');
    expect(await refusal(seller, { type: 'take', id: kept })).toBeUndefined();
    expect(fishIn(seller)).toBe(1);
  });

  it('has one of two pages that buy at once, and memory is as the save', async () => {
    const [seller, one, two] = [await player(), await player(), await player()];
    const id = await putFish(seller);
    const buy = { type: 'buy', id, price: 40 };
    const said = await Promise.all([refusal(one, buy), refusal(two, buy)]);
    expect(said.map(String).sort()).toEqual(['gone', 'undefined']);
    for (const page of [one, two]) {
      const saved = await game.store.load(page.playerId);
      expect([saved.coins, saved.fish.length]).toEqual([page.seat.bag.coins, fishIn(page)]);
    }
  });

  it('refuses what may not be, and changes nothing by it', async () => {
    const seller = await player();
    const thing: TradeThing = { kind: 'fish', id: seller.land() };
    const put = { type: 'put', thing, price: 40 };
    delete seller.seat.aboard;
    expect(await refusal(seller, put)).toBe('away');
    goTo(seller);
    expect(await refusal(seller, { ...put, price: 9 })).toBe('price');
    expect(await refusal(seller, { ...put, price: CONTENT.stalls.most + 1 })).toBe('price');
    expect(
      await refusal(seller, { ...put, thing: { kind: 'part', id: 'nothing', count: 1 } }),
    ).toBe('unknown');
    expect(fishIn(seller)).toBe(1);
    // The same thing twice at once stands there once.
    for (const _ of [1, 2]) seller.room.send(ROOM.stalls, put);
    await until(() => seller.count(ROOM.stalls, 'refused') === 5, 'the second to be refused');
    expect((await look(seller)).mine).toHaveLength(1);

    const low = await player(100, 19);
    expect(await refusal(low, { type: 'buy', id: crypto.randomUUID(), price: 10 })).toBe('level');
    expect((await look(low)).why).toBe('level');
    const server = seller.server as unknown as { off: ReadonlySet<string> };
    const was = server.off;
    server.off = new Set([...was, 'trading']);
    const shut = await look(seller);
    expect([shut.why, shut.stalls]).toEqual(['shut', []]);
    expect(await refusal(seller, { type: 'take', id: shut.mine[0]?.id })).toBeUndefined();
    server.off = was;
  });

  it('is not shown to whoever its owner blocked', async () => {
    const [seller, buyer] = [await player(), await player()];
    const id = await putFish(seller);
    await game.database.db
      .insert(blocks)
      .values({ blockerId: accountOf(seller.playerId), blockedId: accountOf(buyer.playerId) });
    const { stalls } = await look(buyer);
    expect(stalls.flatMap(({ goods }) => goods).some((good) => good.id === id)).toBe(false);
    expect(await refusal(buyer, { type: 'buy', id, price: 40 })).toBe('gone');
  });
});

describe('crates at the wardrobe', () => {
  const [crate] = CONTENT.crates;
  if (!crate) throw new Error('No crate');
  const { looks } = CONTENT;
  const near = (page: Page): void => {
    delete page.seat.aboard;
    const [at] = looks.wardrobes.filter(
      ({ x, z }) => wardrobeDistance(looks, 'lanternquay', x, z) < 1,
    );
    page.stand(at?.x ?? 0, at?.z ?? 0);
  };
  const wardrobe = (page: Page, request: object): Promise<WardrobeAnswer> =>
    page.ask<WardrobeAnswer>(ROOM.wardrobe, request, 'crates', 'opened', 'bought', 'refused');

  it('opens one for coins, and the look is theirs to wear', async () => {
    const page = await player(crate.price + 10);
    near(page);
    expect(await wardrobe(page, { type: 'crates' })).toEqual({
      type: 'crates',
      sold: true,
      opened: {},
    });
    const open = { type: 'open', crate: crate.id, opened: 0 };
    const answer = await wardrobe(page, open);
    expect(answer).toMatchObject({ type: 'opened', opened: 1 });
    const thing = answer.type === 'opened' ? answer.thing : '';
    expect(page.seat.guildThings.has(thing)).toBe(true);
    expect(page.seat.bag.coins).toBe(10);
    expect(await wardrobe(page, { ...open, opened: 1 })).toMatchObject({ problem: 'coins' });
    expect(await wardrobe(page, { type: 'buy', thing })).toMatchObject({ problem: 'owned' });
  });

  it('is shut where the law says so, or with the switch, and its looks are still sold', async () => {
    const page = await player(1_000_000);
    near(page);
    page.seat.noCrates = true;
    const open = { type: 'open', crate: crate.id, opened: 0 };
    expect(await wardrobe(page, { type: 'crates' })).toMatchObject({ sold: false });
    expect(await wardrobe(page, open)).toMatchObject({ problem: 'shut' });
    const thing = crate.holds[0]?.thing;
    expect(await wardrobe(page, { type: 'buy', thing })).toMatchObject({ type: 'bought', thing });
    page.seat.noCrates = false;
    const server = page.server as unknown as { off: ReadonlySet<string> };
    const was = server.off;
    server.off = new Set([...was, 'crates']);
    expect(await wardrobe(page, open)).toMatchObject({ problem: 'shut' });
    server.off = was;
  });

  it('knows the countries of a list, and counts one that nobody can tell as on it', () => {
    const list = readCountries(' be, NL,x,');
    expect(list).toEqual(['BE', 'NL']);
    const from = (country?: string): Headers =>
      new Headers(country === undefined ? {} : { 'x-vercel-ip-country': country });
    expect(['BE', 'nl', 'FR'].map((one) => shutsCrates(list, from(one)))).toEqual([
      true,
      true,
      false,
    ]);
    expect(shutsCrates(list, from())).toBe(true);
    expect(shutsCrates([], from('BE'))).toBe(false);
  });
});
