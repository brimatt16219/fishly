import { HOMES, INSIDE_ROOMS, inRoom } from '@fishly/content';
import { type HomeMessage, insideAt, ROOM } from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Water } from '../fishing/FishingHost.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** The lost folk of Mistmere Fen and the kitchen that the bell empties, through a real room. */
const pages = new TestPages();
beforeAll(() => pages.open(), 30_000);
afterAll(() => pages.close());

type Lost = { stray: { id: string }; home: (typeof HOMES.houses)[number] };
interface Insides {
  bell: { rungAt: number; ready(): void };
  homes: { lost: Map<string, Lost>; tick(): void };
  endPast(): void;
}
const inside = (page: Page) => page.server as unknown as Insides;
const waterAt = (page: Page, x: number, z: number): Water | undefined =>
  (
    page.seat as unknown as {
      host: {
        options: {
          waterAt: (x: number, z: number, from: { x: number; z: number }) => Water | undefined;
        };
      };
    }
  ).host.options.waterAt(x, z, page.seat.placed);
const lostOf = (page: Page): Lost => {
  const lost = inside(page).homes.lost.get(page.seat.id);
  if (!lost) throw new Error('Nobody is lost');
  return lost;
};
const told = <T extends HomeMessage['type']>(page: Page, type: T) =>
  page.last(ROOM.within, type) as Extract<HomeMessage, { type: T }> | undefined;
/** Rings the bell, whatever it did before, and has it over at once. */
const ring = async (page: Page): Promise<void> => {
  inside(page).bell.ready();
  const at = { x: -316 + 16.4, z: -236 + 11.9 };
  page.stand(at.x, at.z);
  page.room.send(ROOM.bell, { type: 'ring' });
  await until(() => inside(page).bell.rungAt > 0, 'the bell');
};
const still = (page: Page): void => {
  inside(page).bell.rungAt -= 122;
  inside(page).homes.tick();
  inside(page).endPast();
};

describe('seeing somebody home', () => {
  it('takes a hand, a wrong door and the right one, and lights its window', async () => {
    const page = await pages.join('walker-home');
    const other = await pages.join('walker-other');
    await ring(page);
    await until(() => told(page, 'lost') !== undefined, 'somebody who is lost');
    const { home, stray } = lostOf(page);
    expect(told(page, 'lost')).toEqual({ type: 'lost', stray: stray.id });
    // The page is never told which house it is.
    expect(JSON.stringify(told(page, 'lost'))).not.toContain(home.house);

    page.room.send(ROOM.within, { type: 'knock', house: home.house });
    await until(() => told(page, 'refused') !== undefined, 'a word on empty hands');
    expect(told(page, 'refused')?.problem).toBe('gone');
    const spot = HOMES.strays.find(({ id }) => id === stray.id);
    if (!spot) throw new Error(stray.id);
    page.stand(spot.x, spot.z);
    page.room.send(ROOM.within, { type: 'hand' });
    await until(() => told(page, 'with') !== undefined, 'the hand');
    expect(told(page, 'with')).toMatchObject({ says: home.hints[0], tried: [] });
    expect(JSON.stringify(told(page, 'with'))).not.toContain(`"${home.house}"`);
    await until(() => told(other, 'walks') !== undefined, 'the sight of them');
    expect(told(other, 'walks')).toMatchObject({ by: page.seat.id });

    const wrong = HOMES.houses.find(({ house }) => house !== home.house);
    if (!wrong) throw new Error('One house');
    page.stand(wrong.x, wrong.z);
    page.room.send(ROOM.within, { type: 'knock', house: wrong.house });
    await until(() => told(page, 'with')?.tried.length === 1, 'the wrong door');
    expect(told(page, 'with')).toMatchObject({ says: home.hints[1], tried: [wrong.house] });

    expect(waterAt(page, home.light.x, home.light.z)?.habitat).not.toBe('homelight');
    page.stand(home.x, home.z);
    page.room.send(ROOM.within, { type: 'knock', house: home.house });
    await until(() => told(page, 'home') !== undefined, 'home');
    expect(told(page, 'home')).toMatchObject({ house: home.house, count: 1 });
    await until(() => told(page, 'homes')?.houses.length === 1, 'the lamp');
    // The light is the player's own, and outlasts the bell.
    still(page);
    expect(waterAt(page, home.light.x, home.light.z)).toMatchObject({
      area: 'mistmere-within',
      habitat: 'homelight',
      wait: HOMES.lit.wait,
    });
    expect(waterAt(other, home.light.x, home.light.z)?.habitat).not.toBe('homelight');
    await page.leave();
    await other.leave();
    // It is kept.
    const again = await pages.join('walker-home');
    await until(() => told(again, 'homes') !== undefined, 'what was kept');
    expect(told(again, 'homes')).toMatchObject({ houses: [home.house], best: 1 });
    await again.leave();
  });

  it('ends with the bell, and nobody is seen home after it', async () => {
    const page = await pages.join('too-late');
    await ring(page);
    await until(() => told(page, 'lost') !== undefined, 'somebody who is lost');
    const { home, stray } = lostOf(page);
    const spot = HOMES.strays.find(({ id }) => id === stray.id);
    page.stand(spot?.x ?? 0, spot?.z ?? 0);
    page.room.send(ROOM.within, { type: 'hand' });
    await until(() => told(page, 'with') !== undefined, 'the hand');
    still(page);
    await until(() => told(page, 'gone') !== undefined, 'the end of it');
    expect(told(page, 'gone')).toMatchObject({ wasWith: true });
    page.stand(home.x, home.z);
    page.room.send(ROOM.within, { type: 'knock', house: home.house });
    await until(() => told(page, 'refused')?.problem === 'gone', 'a word');
    await page.leave();
  });
});

describe('the kitchen under the kettle', () => {
  it('is water, then a floor, and lifts whoever stands on it as it fills', async () => {
    const page = await pages.join('dry-feet');
    const water = inRoom('drowned-kitchen', 1, 3);
    const landing = inRoom('drowned-kitchen', 4.6, -3.9);
    inside(page).bell.ready();
    page.stand(landing.x, landing.z);
    expect(waterAt(page, water.x, water.z)).toMatchObject({ habitat: 'flooded-kitchen' });
    await ring(page);
    expect(waterAt(page, water.x, water.z)).toBeUndefined();
    page.stand(water.x, water.z);
    page.room.send(ROOM.move, { x: water.x + 0.1, z: water.z, facing: 0 });
    await until(() => Math.abs(page.seat.placed.x - water.x - 0.1) < 0.02, 'a step on the floor');
    still(page);
    expect(Math.hypot(page.seat.placed.x - water.x, page.seat.placed.z - water.z)).toBeGreaterThan(
      2,
    );
    expect(insideAt(INSIDE_ROOMS, page.seat.placed.x, page.seat.placed.z)?.room.id).toBe(
      'drowned-kitchen',
    );
    await page.leave();
  });
});
