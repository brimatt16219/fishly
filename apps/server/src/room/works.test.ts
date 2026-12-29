import { onQuay, SEA, STOPCLOCK, WEIGHHOUSE } from '@fishly/content';
import { type HandsMessage, ROOM, type ScalesMessage, stoneGrams } from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Water } from '../fishing/FishingHost.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** Stopclock and the Weighhouse through a real room: whose hour and whose water it is, and what is taken for it. */
const pages = new TestPages();
beforeAll(() => pages.open(), 30_000);
afterAll(() => pages.close());

type Spot = { x: number; z: number };
const on = (id: string, x: number, z: number): Spot => {
  const place = SEA.places.find((one) => one.id === id);
  if (!place) throw new Error(`No ${id}`);
  return { x: place.x + x, z: place.z + z };
};
const water = (page: Page, spot: Spot, from: Spot): Water | undefined => {
  const { host } = page.seat as unknown as {
    host: { options: { waterAt: (x: number, z: number, from: Spot) => Water | undefined } };
  };
  return host.options.waterAt(spot.x, spot.z, from);
};
const kept = async (key: string, quest: string): Promise<string[] | undefined> => {
  const saved = await pages.store.devPlayer(key, 'driftwood-rod');
  return saved.quests.find((record) => record.quest === quest)?.found;
};

describe('the clock of Stopclock', () => {
  const [face, ring] = [on('stopclock', 3, 0), on('stopclock', 7, 0)];
  const { crank, quest } = STOPCLOCK;

  it('is set by whoever has brought back its hands, for them alone, and stays so', async () => {
    const [minder, guest] = [await pages.join('clock-minder'), await pages.join('clock-guest')];
    minder.room.send(ROOM.clock, { hour: 12, paused: true });
    await until(() => Math.abs(minder.server.state.hour - 12) < 0.01, 'noon');
    expect(water(minder, face, ring)).toMatchObject({ habitat: 'still-hour', time: 'day' });
    expect(water(minder, face, ring)?.borrowed?.time).toBeUndefined();

    const set = (hour: number | null) =>
      minder.ask<HandsMessage>(ROOM.hands, { hour }, 'hands', 'refused');
    minder.stand(ring.x, ring.z);
    expect(await set(6)).toEqual({ type: 'refused', problem: 'away' });
    minder.stand(crank.x, crank.z);
    expect(await set(6)).toEqual({ type: 'refused', problem: 'lost' });
    minder.room.send(ROOM.clock, { quest });
    expect(await set(6)).toEqual({ type: 'hands', hour: 6 });

    // The real hour is the hour still: only what is lent has changed.
    expect(water(minder, face, ring)).toMatchObject({ time: 'day', borrowed: { time: 'dawn' } });
    expect(water(guest, face, ring)?.borrowed?.time).toBeUndefined();
    expect(water(minder, onQuay('pier', 0, 26), onQuay('pier', 0, 18.6))?.borrowed).toEqual({});
    await until(
      async () => (await kept('clock-minder', 'stopclock-hands'))?.[0] === '6',
      'the save',
    );

    await minder.leave();
    const again = await pages.join('clock-minder');
    expect(again.last<HandsMessage>(ROOM.hands, 'hands')).toEqual({ type: 'hands', hour: 6 });
    again.stand(crank.x, crank.z);
    again.room.send(ROOM.clock, { quest });
    await again.ask(ROOM.hands, { hour: null }, 'hands');
    expect(water(again, face, ring)?.borrowed?.time).toBeUndefined();
  });
});

describe('the scales of the Weighhouse', () => {
  const basin = on('weighhouse', 2.3, 2.3);
  const edge = on('weighhouse', 7, 5);
  const { bowl } = WEIGHHOUSE;
  const lay = (page: Page, fish: string[]) =>
    page.ask<ScalesMessage>(ROOM.scales, { fish }, 'basin', 'refused');

  it('take fish that match the stone, once, and fill the basin for that player', async () => {
    const [weigher, guest] = [await pages.join('fair-weigher'), await pages.join('weigh-guest')];
    expect(water(weigher, basin, edge)).toBeUndefined();
    // Four kilograms is the best they have, and so what the stone goes by.
    const big = weigher.land({ fishId: 'lantern-bream', grams: 4000 });
    const stone = stoneGrams(WEIGHHOUSE, 4000);
    expect(stone).toBe(6000);
    const rest = weigher.land({ fishId: 'lantern-bream', grams: stone - 4000 });
    const small = weigher.land({ fishId: 'dock-sprat', grams: 60 });
    const shiny = weigher.land({ fishId: 'dock-sprat', grams: 60, shiny: true });

    weigher.stand(edge.x, edge.z);
    expect(await lay(weigher, [big, rest])).toMatchObject({ problem: 'away' });
    weigher.stand(bowl.x, bowl.z);
    expect(await lay(weigher, [big])).toMatchObject({ problem: 'uneven' });
    expect(await lay(weigher, [big, rest, shiny])).toMatchObject({ problem: 'fish' });
    expect(await lay(weigher, [big, rest, 'nobodys-fish'])).toMatchObject({ problem: 'fish' });
    expect(weigher.seat.bag.fishCount).toBe(4);

    const answer = await lay(weigher, [big, rest]);
    expect(answer).toMatchObject({ type: 'basin', filled: true });
    expect(weigher.seat.bag.view().fish.map(({ id }) => id)).toEqual([small, shiny]);
    expect(water(weigher, basin, edge)).toMatchObject({
      area: 'far-isles',
      habitat: 'level-water',
    });
    expect(water(guest, basin, edge)).toBeUndefined();
    // Full already: nothing more is taken for it.
    expect(await lay(weigher, [small])).toMatchObject({ problem: 'open' });

    // The fish and the water are saved together, and it is still full after a break.
    await until(
      async () => (await kept('fair-weigher', 'weighhouse-basin')) !== undefined,
      'the save',
    );
    expect((await pages.store.devPlayer('fair-weigher', 'driftwood-rod')).fish).toHaveLength(2);
    await weigher.leave();
    const again = await pages.join('fair-weigher');
    const told = again.last<Extract<ScalesMessage, { type: 'basin' }>>(ROOM.scales, 'basin');
    expect(told?.left).toBeGreaterThan((WEIGHHOUSE.lasts - 30) * 1000);
    expect(water(again, basin, edge)?.habitat).toBe('level-water');
    again.room.send(ROOM.clock, { basin: 0 });
    await until(() => water(again, basin, edge) === undefined, 'the basin to run dry');
  });
});
