import { SEA } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { aheadOf, chestWithKey, HOLD_AT, insideOf, ROOM, shadowKind } from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Water } from '../fishing/FishingHost.ts';
import type { Shadows } from './Shadows.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** Skyglass Flats and the Low Hold, through a real room. */
const pages = new TestPages();
beforeAll(() => pages.open(), 30_000);
afterAll(() => pages.close());

const { hold, shadows: rules, shadowOdds: odds } = CONTENT;
const flats = SEA.places.find(({ id }) => id === rules.place) ?? { x: 0, z: 0 };
const rest = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const now = (): number => performance.now() / 1000;
const shadowsOf = (page: Page): Shadows => (page.server as unknown as { shadows: Shadows }).shadows;
const water = (page: Page, x: number, z: number): Water | undefined => {
  const { host } = page.seat as unknown as {
    host: {
      options: {
        waterAt: (x: number, z: number, from: { x: number; z: number }) => Water | undefined;
      };
    };
  };
  return host.options.waterAt(x, z, page.seat.placed);
};
/** Puts one shadow on the flats with no other there, so that a cast can only have that one. */
const alone = (page: Page, ...one: Parameters<Shadows['put']>): number => {
  const all = shadowsOf(page);
  (all as unknown as { shadows: Map<number, unknown> }).shadows.clear();
  return all.put(...one);
};
/** Throws a line from where the player stands so that it lands at a spot. */
const castAt = (page: Page, x: number, z: number): void => {
  const { x: fromX, z: fromZ } = page.seat.placed;
  const { least, most } = CONTENT.cast.distance;
  const power = (Math.hypot(x - fromX, z - fromZ) - least) / (most - least);
  const facing = Math.atan2(x - fromX, z - fromZ);
  page.room.send(ROOM.fishing, { type: 'cast', x: fromX, z: fromZ, facing, power });
};

describe('Skyglass Flats', () => {
  it('tells only who is near of its shadows, and gives a cast ahead of one that water', async () => {
    const [page, away] = [await pages.join('flat-one'), await pages.join('flat-two')];
    // On the boards, looking over the water to the +x side.
    page.stand(flats.x + 2, flats.z + 14);
    await until(() => page.last(ROOM.isle, 'shadows') !== undefined, 'word of the shadows');
    expect(page.last(ROOM.isle, 'shadows')).toMatchObject({ type: 'shadows', all: true });
    expect(away.count(ROOM.isle, 'shadows')).toBe(0);

    const all = shadowsOf(page);
    const at = { x: flats.x + 6, z: flats.z + 10.5, heading: 0.2 };
    const id = alone(page, 'leaf', at.x, at.z, at.heading, now(), 60);
    const spot = aheadOf(shadowKind(rules, 'leaf'), at);
    castAt(page, spot.x, spot.z);
    await until(() => page.last(ROOM.fishing, 'fishing') !== undefined, 'the cast');
    expect(page.last(ROOM.fishing, 'fishing')).toEqual({
      type: 'fishing',
      habitat: 'leaf-shadow',
    });
    // It is that player's now: the same cast by another finds no shadow, or not this one.
    away.stand(flats.x + 2.2, flats.z + 14);
    await until(() => all.seen(now()).find((one) => one.id === id)?.does === 'comes', 'its turn');
    // Reeled in before the bite, it takes fright.
    page.room.send(ROOM.fishing, { type: 'cancel' });
    await until(() => {
      const does = all.seen(now()).find((one) => one.id === id)?.does;
      return does === undefined || does === 'flees';
    }, 'its fright');
  }, 15_000);

  it('bites in a few seconds once a shadow has turned, and the shadow is gone', async () => {
    const page = await pages.join('flat-three');
    page.stand(flats.x + 2, flats.z + 14);
    const all = shadowsOf(page);
    const at = { x: flats.x + 6, z: flats.z + 17.5, heading: 2.2 };
    // Standing still by the time it is there.
    await rest(900);
    const id = alone(page, 'dart', at.x, at.z, at.heading, now(), 60);
    const spot = aheadOf(shadowKind(rules, 'dart'), at);
    castAt(page, spot.x, spot.z);
    await until(() => page.last(ROOM.fishing, 'bite') !== undefined, 'the bite', 9000);
    expect(page.last(ROOM.fishing, 'fishing')).toMatchObject({ habitat: 'dart-shadow' });
    expect(all.seen(now()).some((one) => one.id === id)).toBe(false);
    // Nothing the page has heard by now names what is on the hook.
    const heard = JSON.stringify([page.heard[ROOM.fishing], page.heard[ROOM.isle]]);
    for (const { id: fish, area } of CONTENT.fish) {
      if (area === rules.area) expect(heard).not.toContain(fish);
    }
  }, 20_000);

  it('has slower bites where no shadow turns', async () => {
    const page = await pages.join('flat-four');
    page.stand(flats.x + 2, flats.z + 14);
    // Far from every shadow there could be: in a corner none of them swims to.
    const found = water(page, flats.x + 5, flats.z + 28.9);
    expect(found).toMatchObject({ habitat: 'skyglass', wait: odds.blind });
  });
});

describe('the Low Hold', () => {
  const hatch = CONTENT.hidden.find(({ id }) => id === hold.hidden) ?? { x: 0, z: 0 };
  const ask = (page: Page, ...types: string[]) =>
    page.ask(ROOM.quest, { type: 'place', place: hold.hidden }, ...types);
  const withKey = (page: Page): void => {
    (page.seat.finds as unknown as { dug: number }).dug = chestWithKey(hold, page.playerId);
  };
  const goDown = async (page: Page): Promise<void> => {
    withKey(page);
    page.stand(hatch.x, hatch.z + 1.2);
    page.room.send(ROOM.quest, { type: 'place', place: hold.hidden });
    await until(() => page.seat.inside === 'hold', 'the hold');
  };
  const player = (page: Page) => page.server.state.players.get(page.id);

  it('is locked without the key, and opens to whoever dug it up, who is paid once', async () => {
    const page = await pages.join('hold-one');
    page.stand(hatch.x, hatch.z + 1.2);
    (page.seat.finds as unknown as { dug: number }).dug = chestWithKey(hold, page.playerId) - 1;
    expect(await ask(page, 'refused', 'place')).toMatchObject({ problem: 'locked' });
    expect(page.seat.inside).toBeUndefined();
    // With the key, but from the beach.
    withKey(page);
    page.stand(hatch.x + 9, hatch.z + 9);
    expect(await ask(page, 'refused', 'place')).toMatchObject({ problem: 'away' });

    page.stand(hatch.x, hatch.z + 1.2);
    const { coins } = page.seat.bag;
    expect(await ask(page, 'refused', 'place')).toMatchObject({ found: true });
    await until(() => page.seat.inside === 'hold');
    expect(page.seat.bag.coins).toBeGreaterThan(coins);
    expect(player(page)?.inside).toBe('hold');
    expect(insideOf(page.seat.placed.x, page.seat.placed.z)).toBe('hold');
    const paid = page.seat.bag.coins;

    page.room.send(ROOM.isle, { type: 'climb' });
    await until(() => page.seat.inside === undefined, 'the deck');
    expect(page.seat.placed).toMatchObject({ x: hold.out.x, z: hold.out.z });
    const told = page.count(ROOM.quest, 'place');
    await goDown(page);
    expect(page.seat.bag.coins).toBe(paid);
    expect(page.count(ROOM.quest, 'place')).toBe(told);
  });

  it("has other water by each player's own lamp, which others see and which brings the line in", async () => {
    const [one, two] = [await pages.join('hold-two'), await pages.join('hold-three')];
    await goDown(one);
    await goDown(two);
    const spot = { x: HOLD_AT.x, z: HOLD_AT.z - 2 };
    expect(water(one, spot.x, spot.z)?.habitat).toBe(hold.lit);
    one.stand(HOLD_AT.x, HOLD_AT.z + 2.4);
    castAt(one, spot.x, spot.z);
    await until(() => one.last(ROOM.fishing, 'fishing') !== undefined, 'the cast');
    one.room.send(ROOM.isle, { type: 'lamp', lit: false });
    await until(() => player(one)?.dark === true, 'the dark');
    await until(() => one.last(ROOM.fishing, 'refused') !== undefined, 'the line');
    expect(one.last(ROOM.fishing, 'refused')).toMatchObject({ reason: 'You put your lamp out.' });
    expect(water(one, spot.x, spot.z)?.habitat).toBe(hold.dark);
    // The other's burns on, and their fish are their own.
    expect(player(two)?.dark).toBe(false);
    expect(water(two, spot.x, spot.z)?.habitat).toBe(hold.lit);
  });

  it('can be left after the connection dropped, and nobody wakes up in it', async () => {
    const page = await pages.join('hold-four');
    await goDown(page);
    const { server, id } = page;
    const { seats } = server as unknown as { seats: Map<string, typeof page.seat> };
    const heard = page.count(ROOM.isle, 'hold');
    // As the room does once a dropped page is back.
    const back = server.clients.getById(id);
    if (!back) throw new Error('No client');
    server.onReconnect(back);
    await until(() => page.count(ROOM.isle, 'hold') > heard, 'word of where they are');
    expect(page.last(ROOM.isle, 'hold')).toMatchObject({ inside: true, lit: true });
    expect(page.last(ROOM.move, 'move') ?? page.heard[ROOM.move]?.at(-1)).toMatchObject({
      x: seats.get(id)?.placed.x,
    });
    page.room.send(ROOM.isle, { type: 'climb' });
    await until(() => page.seat.inside === undefined, 'the deck');

    // Gone for good and back again, as after a restart of the server: on the deck, before the way in.
    await goDown(page);
    await page.leave();
    const again = await pages.join('hold-four');
    expect(again.seat.inside).toBeUndefined();
    expect(again.seat.placed).toMatchObject({ x: hold.out.x, z: hold.out.z });
    // A page that still thinks it is down there is told again where it is, a while after the first time.
    await rest(1600);
    const { entrance } = hold;
    const before = again.heard[ROOM.move]?.length ?? 0;
    again.room.send(ROOM.move, { x: entrance.x, z: entrance.z, facing: 0 });
    await until(() => (again.heard[ROOM.move]?.length ?? 0) > before, 'word from the room');
    expect(again.seat.inside).toBeUndefined();
  }, 20_000);

  it('lets nobody in from a boat, from a hall, with a trade open or with a fish on', async () => {
    const page = await pages.join('hold-five');
    withKey(page);
    page.stand(hatch.x, hatch.z + 1.2);
    const { seat } = page;
    const refused = async (problem: string) => {
      expect(await ask(page, 'refused', 'place')).toMatchObject({ type: 'refused', problem });
      expect(seat.inside === 'hold').toBe(false);
    };
    seat.aboard = { ownerId: page.id, on: { x: 0, z: 0, facing: 0, at: 0 } };
    await refused('away');
    delete seat.aboard;
    seat.inside = 'grotto';
    await refused('away');
    delete seat.inside;
    const { host } = seat as unknown as { host: { stage: string } };
    host.stage = 'fighting';
    await refused('away');
    host.stage = 'idle';
    const { trades } = page.server as unknown as { trades: { isTrading: () => boolean } };
    const { isTrading } = trades;
    trades.isTrading = () => true;
    await refused('trading');
    trades.isTrading = isTrading;
    await goDown(page);
    // And asking to climb out from anywhere else does nothing.
    page.room.send(ROOM.isle, { type: 'climb' });
    await until(() => seat.inside === undefined);
    page.stand(0, 20);
    page.room.send(ROOM.isle, { type: 'climb' });
    await rest(150);
    expect(seat.placed).toMatchObject({ x: 0, z: 20 });
  });
});
