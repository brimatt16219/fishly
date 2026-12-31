import { onQuarterholm, placeNamed, QUARTERS, SEA, type Season } from '@fishly/content';
import { ODD_DAY_WAIT } from '@fishly/content/secret';
import { type QuestRequest, ROOM, type YearMessage } from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Water } from '../fishing/FishingHost.ts';
import { type Page, SPRAT, TestPages, until } from './testPages.ts';

/** The round of Quarterholm through real room connections. */
const pages = new TestPages();
beforeAll(() => pages.open(), 60_000);
afterAll(() => pages.close());

const middle = placeNamed(SEA, QUARTERS.place) ?? { x: 0, z: 0 };
const on = (x: number, z: number) => ({ x: middle.x + x, z: middle.z + z });
const STAND: Record<Season, { x: number; z: number }> = {
  summer: on(27.3, 28.8),
  spring: on(27, -34.9),
  winter: on(-50.8, -22.8),
  autumn: on(-27, 32.2),
};
/** The middle of each pond, in the quarter of its season. */
const POND: Record<Season, { x: number; z: number }> = {
  summer: on(33.4, 33.4),
  spring: on(33.4, -33.4),
  winter: on(-55.4, -23.4),
  autumn: on(-33.4, 33.4),
};

const waterAt = (page: Page, spot: { x: number; z: number }): Water | undefined => {
  const { host } = page.seat as unknown as {
    host: {
      options: { waterAt: (x: number, z: number, from: object) => Water | undefined };
    };
  };
  return host.options.waterAt(spot.x, spot.z, page.seat.placed);
};

/** Lands a fish out of a season's pond, standing where the player stands. */
const landFrom = (page: Page, season: Season, fishId = 'workaday-roach'): void => {
  const { save } = page.server as unknown as { save: (id: string, change: object) => void };
  save.call(page.server, page.id, {
    type: 'catch',
    fish: { ...SPRAT, fishId },
    water: { area: QUARTERS.area, habitat: QUARTERS.ponds[season], time: 'day', weather: 'clear' },
  });
};
const year = (page: Page) => page.last<YearMessage>(ROOM.year, 'year');

describe('Quarterholm', () => {
  it('opens the basin to whoever fishes round the year, and to nobody else', async () => {
    const [ann, bob] = [await pages.join('year-ann'), await pages.join('year-bob')];
    await until(() => year(ann) !== undefined, 'the first word of the year');
    expect(year(ann)).toEqual({ type: 'year', lit: [] });

    ann.stand(on(3.4, 2.4).x, on(3.4, 2.4).z);
    expect(waterAt(ann, on(0.6, 0.4))).toMatchObject({
      habitat: QUARTERS.odd.habitat,
      shut: QUARTERS.shut,
    });

    const order = ['autumn', 'winter', 'spring', 'summer'] as const;
    for (const [i, season] of order.entries()) {
      // From over the line it does not count.
      const before = ann.count(ROOM.year, 'year');
      const wrong = STAND[order[(i + 1) % 4] as Season];
      ann.stand(wrong.x, wrong.z);
      landFrom(ann, season);
      ann.stand(STAND[season].x, STAND[season].z);
      landFrom(ann, season);
      await until(() => ann.count(ROOM.year, 'year') > before, `${season} to count`);
      expect(ann.count(ROOM.year, 'year')).toBe(before + 1);
      if (i < 3) expect(year(ann)?.lit).toEqual(order.slice(0, i + 1));
    }
    expect(year(ann)?.lit).toEqual([]);
    expect(year(ann)?.left).toBeGreaterThan(QUARTERS.odd.lasts - 5);

    ann.stand(on(3.4, 2.4).x, on(3.4, 2.4).z);
    const open = waterAt(ann, on(0.6, 0.4));
    expect(open).toMatchObject({ habitat: QUARTERS.odd.habitat, wait: ODD_DAY_WAIT });
    expect(open?.shut).toBeUndefined();
    bob.stand(on(3.4, 2.4).x, on(3.4, 2.4).z);
    expect(waterAt(bob, on(0.6, 0.4))?.shut).toBe(QUARTERS.shut);
  });

  it('lends each quarter its season, and keeps the real one beside it', async () => {
    const page = await pages.join('year-lent');
    for (const season of QUARTERS.order) {
      page.stand(STAND[season].x, STAND[season].z);
      const water = waterAt(page, POND[season]);
      expect(water?.habitat).toBe(QUARTERS.ponds[season]);
      expect(water?.borrowed).toEqual({ season });
      expect(QUARTERS.order).toContain(water?.season);
    }
  });

  it('refuses a cast onto the shut lid in words that say what to do', async () => {
    const page = await pages.join('year-lid');
    page.stand(on(0.2, 5).x, on(0.2, 5).z);
    const answer = await page.ask<{ type: string; reason?: string }>(
      ROOM.fishing,
      { type: 'cast', ...on(0.2, 5), facing: Math.PI, power: 0.4 },
      'refused',
      'fishing',
    );
    expect(answer).toMatchObject({ type: 'refused', reason: QUARTERS.shut });
    page.room.send(ROOM.clock, { oddDay: true });
    await until(() => (year(page)?.left ?? 0) > 0, 'the lid');
    const cast = await page.ask(
      ROOM.fishing,
      { type: 'cast', ...on(0.2, 5), facing: Math.PI, power: 0.4 },
      'refused',
      'fishing',
    );
    expect(cast).toMatchObject({ type: 'fishing', habitat: QUARTERS.odd.habitat });
  });

  it('has a gate with four riddles, a fifth, and a rod', async () => {
    // It keeps its questions for level 20.
    await pages.player('year-gate', undefined, { xp: 60_000 });
    const page = await pages.join('year-gate');
    const quest = 'five-good-questions';
    const ask = (request: QuestRequest, ...types: string[]) =>
      page.ask(ROOM.quest, request, ...types);
    const gate = () => page.stand(on(0, -5.4).x, on(0, -5.4).z);
    gate();
    await ask({ type: 'take', quest }, 'quests');
    for (const [spot, x, z] of [
      ['odd-nest', 15.2, -2.8],
      ['odd-hive', 16.6, 7.6],
      ['odd-hat', -12.0, 5.4],
      ['odd-hand', -4.8, -12],
    ] as const) {
      const at = onQuarterholm(x, z);
      page.stand(at.x, at.z);
      await ask({ type: 'use', quest, spot }, 'step');
    }
    gate();
    await ask({ type: 'tell', quest }, 'step');
    const step = () => [...page.seat.quests.taken].find((one) => one.quest === quest)?.step;
    await until(() => step() === 5, 'the fifth question');
    const { quest: happened } = page.server as unknown as {
      quest: (seat: Page['seat'], event: object) => void;
    };
    const water = { area: QUARTERS.area, habitat: 'odd-day', time: 'day', weather: 'clear' };
    const fish = { ...SPRAT, fishId: 'yesterfin' };
    happened.call(page.server, page.seat, { type: 'landed', fish, water });
    await until(() => step() === 6, 'the answer');
    await ask({ type: 'tell', quest }, 'done');
    expect(page.seat.bag.owns('contrary-rod')).toBe(true);
  });
});
