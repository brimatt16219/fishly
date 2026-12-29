import { PETS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { type PetMessage, type PetRequest, type PetView, petText, ROOM } from '@fishly/shared';
import { and, eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { bait, items, pets } from '../db/schema.ts';
import { type Page, TestPages, until } from './testPages.ts';

const pages = new TestPages();
beforeAll(() => pages.open(), 60_000);
afterAll(() => pages.close());

type Inner = {
  changeClock: (client: object, raw: object) => void;
  clients: { getById: (id: string) => object };
};
const develop = (page: Page, raw: object): void => {
  const room = page.server as unknown as Inner;
  room.changeClock(room.clients.getById(page.id), raw);
};
const send = (page: Page, request: PetRequest): void => page.room.send(ROOM.pets, request);
const mine = (page: Page, kind: string): PetView | undefined =>
  page
    .last<Extract<PetMessage, { type: 'pets' }>>(ROOM.pets, 'pets')
    ?.pets.find((pet) => pet.kind === kind);
const refusal = async (page: Page, request: PetRequest): Promise<string | undefined> =>
  (await page.ask<{ type: string; problem?: string }>(ROOM.pets, request, 'refused')).problem;
const rowsOf = (page: Page) =>
  pages.database.db.select().from(pets).where(eq(pets.playerId, page.playerId));

const CAT = PETS.kinds.find(({ id }) => id === 'cat');
const DAY_SPOT = CAT?.meets.spots[1] ?? { x: 0, z: 0 };

/** Somebody who stands still beside the cat at noon until it lets them. */
async function meets(name: string): Promise<Page> {
  const page = await pages.join(name);
  develop(page, { hour: 12, paused: true });
  page.stand(DAY_SPOT.x + 1, DAY_SPOT.z);
  await until(() => mine(page, 'cat') !== undefined, 'the cat to come round', 9000);
  return page;
}

describe('the animals of the room', () => {
  it('are won by several visits with the right food, once each', async () => {
    const page = await meets('animals-kind');
    expect(page.count(ROOM.pets, 'met')).toBe(1);
    expect(mine(page, 'cat')).toMatchObject({ visits: 0, won: false });

    // What it does not eat stays in the bag, and so does a fish marked to keep.
    const tuna = page.land({ fishId: 'longhaul-tuna', grams: 20_000 });
    expect(await refusal(page, { type: 'feed', kind: 'cat', itemId: tuna })).toBe('food');
    const sprat = page.land();
    page.seat.bag.favourite(sprat, true);
    expect(await refusal(page, { type: 'feed', kind: 'cat', itemId: sprat })).toBe('kept');
    page.seat.bag.favourite(sprat, false);
    expect(page.seat.bag.fishOf(sprat)).toBeDefined();

    // Nobody dresses or takes along what is not theirs.
    expect(await refusal(page, { type: 'along', kind: 'cat' })).toBe('unknown');
    expect(await refusal(page, { type: 'hat', kind: 'cat', hat: 'paper' })).toBe('unknown');

    // From across the island it is not fed.
    page.stand(0, 50.6);
    expect(await refusal(page, { type: 'feed', kind: 'cat', itemId: sprat })).toBe('away');
    page.stand(DAY_SPOT.x + 1, DAY_SPOT.z);

    const visits = CAT?.visits ?? 0;
    for (let visit = 1; visit <= visits; visit++) {
      const itemId = visit === 1 ? sprat : page.land();
      const fed = await page.ask<{ won: boolean }>(
        ROOM.pets,
        { type: 'feed', kind: 'cat', itemId },
        'fed',
      );
      expect(fed.won).toBe(visit === visits);
      expect(page.seat.bag.fishOf(itemId)).toBeUndefined();
      // A second meal on the same visit counts for nothing, and is not taken.
      const more = page.land();
      expect(await refusal(page, { type: 'feed', kind: 'cat', itemId: more })).toBe('full');
      expect(page.seat.bag.fishOf(more)).toBeDefined();
      develop(page, { pet: 'hungry' });
    }
    expect(mine(page, 'cat')).toMatchObject({ won: true, along: true, grown: 0 });
    expect(page.server.state.players.get(page.id)?.pet).toBe(
      petText({ kind: 'cat', hat: '', name: '' }),
    );
    await page.seat.saving;
    expect(await rowsOf(page)).toMatchObject([{ kindId: 'cat', visits, along: true }]);
    const left = await pages.database.db
      .select()
      .from(items)
      .where(and(eq(items.playerId, page.playerId), eq(items.id, sprat)));
    expect(left).toHaveLength(0);
  }, 60_000);

  it('eat bait out of the box, and there has to be some', async () => {
    const page = await pages.join('animals-ducks');
    develop(page, { hour: 12, paused: true, pet: 'duck' });
    await until(() => mine(page, 'duck')?.won === true, 'the duck');
    expect(await refusal(page, { type: 'feed', kind: 'duck', baitId: 'bread-crust' })).toBe(
      'unknown',
    );
    expect(await refusal(page, { type: 'feed', kind: 'duck', baitId: 'lugworm' })).toBe('food');
    page.seat.bag.keep({ coins: 0, bait: { id: 'bread-crust', count: 2 } });
    await page.seat.saving;
    await pages.database.db
      .insert(bait)
      .values({ playerId: page.playerId, baitId: 'bread-crust', count: 2 });
    await page.ask(ROOM.pets, { type: 'feed', kind: 'duck', baitId: 'bread-crust' }, 'fed');
    expect(page.seat.bag.baitCount('bread-crust')).toBe(1);
    expect(mine(page, 'duck')?.grown).toBe(PETS.grows.meal);
    await page.seat.saving;
    const [row] = await pages.database.db
      .select()
      .from(bait)
      .where(eq(bait.playerId, page.playerId));
    expect(row?.count).toBe(1);
  }, 30_000);

  it('grow beside whoever lands fish, and give what their level says', async () => {
    const page = await pages.join('animals-grows');
    develop(page, { pet: 'cat' });
    await until(() => mine(page, 'cat')?.along === true, 'the cat');
    const { host } = page.seat;
    const lure = () =>
      host.gearIn({ area: 'lanternquay', time: 'day', weather: 'clear' }).stats.lure;
    const with1 = lure();
    const need = PETS.levels[1] ?? 0;
    for (let i = 0; i < need; i++) page.land();
    await until(() => page.count(ROOM.pets, 'grew') === 1, 'its second level');
    expect(lure()).toBeGreaterThan(with1);
    send(page, { type: 'along', kind: null });
    await until(() => mine(page, 'cat')?.along === false, 'it to stay aboard');
    expect(lure()).toBe(with1 - (CAT?.gives.first.stats?.lure ?? 0));
    expect(page.server.state.players.get(page.id)).toMatchObject({
      pet: '',
      pets: petText({ kind: 'cat', hat: '', name: '' }),
    });
    // Left aboard it grows no more.
    page.land();
    await page.leave();
    const again = await pages.join('animals-grows');
    await until(() => mine(again, 'cat') !== undefined, 'it to be there again');
    expect(mine(again, 'cat')).toMatchObject({ grown: need, won: true, along: false });
  }, 30_000);

  it('are named past the word filter, and wear only what is earned', async () => {
    const page = await pages.join('animals-names');
    develop(page, { pet: { goat: 3 } });
    await until(() => mine(page, 'goat') !== undefined, 'the goat');
    send(page, { type: 'name', kind: 'goat', name: ' Biscuit ' });
    await until(() => mine(page, 'goat')?.name === 'Biscuit', 'the name');
    for (const name of ['shithead', 'www.a.com', 'a|b', 'far too long a name']) {
      expect(await refusal(page, { type: 'name', kind: 'goat', name }), name).toBe('name');
    }
    expect(await refusal(page, { type: 'hat', kind: 'goat', hat: 'crown' })).toBe('unknown');
    expect(await refusal(page, { type: 'hat', kind: 'goat', hat: 'nonsense' })).toBe('unknown');
    send(page, { type: 'hat', kind: 'goat', hat: 'paper' });
    await until(() => mine(page, 'goat')?.hat === 'paper', 'the hat');
    expect(page.server.state.players.get(page.id)?.pet).toBe('goat|paper|Biscuit');
    await page.seat.saving;
    expect(await rowsOf(page)).toMatchObject([{ name: 'Biscuit', hat: 'paper' }]);
  }, 30_000);

  it('are stroked by anybody near, seen by all and counted once a hand', async () => {
    const [owner, other] = [await pages.join('animals-owner'), await pages.join('animals-other')];
    develop(owner, { pet: 'dog' });
    await until(() => mine(owner, 'dog') !== undefined, 'the dog');
    owner.stand(0, 44);
    other.stand(0, 45);
    const stroke: PetRequest = { type: 'stroke', of: owner.id, kind: 'dog' };
    send(other, stroke);
    await until(() => owner.count(ROOM.pets, 'stroked') === 1, 'the stroke');
    await until(() => mine(owner, 'dog')?.strokes === 1, 'it to count');
    send(other, stroke);
    send(owner, stroke);
    await until(() => other.count(ROOM.pets, 'stroked') === 3, 'two more');
    expect(mine(owner, 'dog')?.strokes).toBe(1);
    other.stand(0, 36.6);
    expect(await refusal(other, stroke)).toBe('away');
    expect(await refusal(other, { type: 'stroke', of: owner.id, kind: 'cat' })).toBe('unknown');
  }, 30_000);

  it('lead on from spot to spot, for that player alone', async () => {
    const goat = CONTENT.pets.kinds.find(({ id }) => id === 'goat');
    const page = await pages.join('animals-climbs');
    for (const [i, spot] of (goat?.meets.spots ?? []).entries()) {
      expect(page.count(ROOM.pets, 'leads')).toBe(i);
      expect(mine(page, 'goat')).toBeUndefined();
      page.stand(spot.x + 0.8, spot.z);
      const last = i === (goat?.meets.spots.length ?? 0) - 1;
      await until(
        () => (last ? page.count(ROOM.pets, 'met') === 1 : page.count(ROOM.pets, 'leads') > i),
        `spot ${i}`,
      );
    }
    expect(mine(page, 'goat')).toMatchObject({ visits: 0 });
  }, 30_000);
});
