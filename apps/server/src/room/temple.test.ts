import { inRoom, POUR, RAIN_IDS, type RainId, TEMPLE } from '@fishly/content';
import {
  type PourMessage,
  ROOM,
  type TempleMessage,
  type TempleRequest,
  templeAnswers,
} from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Water } from '../fishing/FishingHost.ts';
import type { Temple } from './Temple.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** The five rooms of the temple of Swelter through a real room, and the pour that its rod asks for. */
const pages = new TestPages();
beforeAll(() => pages.open(), 30_000);
afterAll(() => pages.close());

type Told<T extends TempleMessage['type']> = Extract<TempleMessage, { type: T }>;
const told = <T extends TempleMessage['type']>(page: Page, type: T) =>
  page.last<Told<T>>(ROOM.temple, type);
const inside = (page: Page) => page.server as unknown as { temple: Temple };
/** Walks a page to a spot at once: the room looks where they are, as after any step. */
const step = (page: Page, { x, z }: { x: number; z: number }): void => {
  page.stand(x, z);
  inside(page).temple.moved(page.seat);
};
const touch = async (page: Page, spot: { x: number; z: number }, request: TempleRequest) => {
  step(page, { x: spot.x + 0.7, z: spot.z });
  // What they are shown on coming in is no answer.
  await new Promise((resolve) => setTimeout(resolve, 40));
  const before = page.heard[ROOM.temple]?.length ?? 0;
  page.room.send(ROOM.temple, request);
  await until(
    () => (page.heard[ROOM.temple]?.length ?? 0) > before,
    `an answer to ${request.type}`,
  );
};
const answersOf = (page: Page) => templeAnswers(TEMPLE, page.seat.quests.owner);
const at = <T>(list: readonly T[], i: number): T => {
  const one = list[i];
  if (one === undefined) throw new Error(`Nothing at ${i}`);
  return one;
};
const waterIn = (page: Page): Water | undefined => {
  const { x, z } = inRoom(TEMPLE.cave, 0, -1);
  const from = inRoom(TEMPLE.cave, 0, 3);
  const { host } = page.seat as unknown as {
    host: { options: { waterAt: (x: number, z: number, from: object) => Water | undefined } };
  };
  return host.options.waterAt(x, z, from);
};
const isBack = (page: Page, rain: RainId) =>
  until(() => told(page, 'rains')?.back.includes(rain) === true, `${rain} to be back`);

describe('the rooms of the temple', () => {
  it('sets whoever steps on a stone that rings back at the door, and lets the quiet ones over', async () => {
    const page = await pages.join('quiet-one');
    const { drizzle } = TEMPLE;
    step(page, drizzle.back);
    await until(() => told(page, 'drizzle') !== undefined, 'the stones');
    const { rings } = answersOf(page);
    expect(told(page, 'drizzle')?.rings).toEqual(rings);
    const middle = (stone: number) => ({
      x: drizzle.first.x + (stone % drizzle.columns) * drizzle.size,
      z: drizzle.first.z - Math.floor(stone / drizzle.columns) * drizzle.size,
    });
    step(page, middle(rings.indexOf(true)));
    expect(page.seat.placed).toMatchObject({ x: drizzle.back.x, z: drizzle.back.z });
    // The far ledge alone is no crossing.
    step(page, { x: drizzle.back.x, z: drizzle.over - 0.5 });
    expect(inside(page).temple.back(page.seat)).toEqual([]);
    for (let row = 0; row < drizzle.rows; row++) {
      const quiet = rings.indexOf(false, row * drizzle.columns);
      step(page, middle(quiet));
    }
    const before = page.seat.bag.view().coins;
    step(page, { x: drizzle.back.x, z: drizzle.over - 0.5 });
    await isBack(page, 'drizzle');
    expect(told(page, 'back')).toMatchObject({ rain: 'drizzle', coins: 2_500, xp: 3_000 });
    expect(page.seat.bag.view().coins).toBe(before + 2_500);
    // It is paid once: whoever walks over it again gets nothing, and nothing rings.
    step(page, middle(rings.indexOf(true)));
    step(page, { x: drizzle.back.x, z: drizzle.over - 0.5 });
    expect(page.seat.bag.view().coins).toBe(before + 2_500);
    await page.leave();
  });

  it('shows the downpour and the steam a piece at a time, and never the whole answer', async () => {
    const page = await pages.join('wet-one');
    const { downpour, steam } = TEMPLE;
    const { marks, plates } = answersOf(page);
    for (let level = 1; level <= downpour.marks; level++) {
      await touch(page, downpour.chain, { type: 'chain', up: true });
      expect(told(page, 'downpour')).toMatchObject({ level, mark: marks[level - 1] });
    }
    const other = TEMPLE.figures.findIndex((_, i) => !marks.includes(i));
    await touch(page, at(downpour.stones, other), { type: 'stone', at: other });
    expect(told(page, 'downpour')?.wrong).toBe(true);
    for (const mark of marks) {
      await touch(page, at(downpour.stones, mark), { type: 'stone', at: mark });
    }
    await isBack(page, 'downpour');

    await touch(page, at(steam.vents, 0), { type: 'vent', at: 0 });
    await until(() => told(page, 'steam')?.open[0] === true, 'the vent');
    const reads = told(page, 'steam')?.reads ?? [];
    expect(reads.filter((figure) => figure !== null)).toHaveLength(2);
    for (const [i, figure] of plates.entries()) {
      for (let turn = 0; turn < figure; turn++) {
        await touch(page, at(steam.dials, i), { type: 'dial', at: i });
      }
    }
    await isBack(page, 'steam');
    // From across the room nothing is touched.
    page.stand(steam.dials[0]?.x ?? 0, (steam.dials[0]?.z ?? 0) - 6);
    page.room.send(ROOM.temple, { type: 'dial', at: 0 });
    await until(() => told(page, 'refused')?.problem === 'away', 'a refusal');
    await page.leave();
  });

  it('has the threads run together, and the dry room wait for whoever keeps still', async () => {
    const page = await pages.join('still-one');
    const { dew, dry } = TEMPLE;
    for (const [i, end] of answersOf(page).hangs.entries()) {
      step(page, { x: at(dew.pegs, i).x, z: at(dew.pegs, i).z - 0.7 });
      await until(() => told(page, 'dew') !== undefined, 'the threads');
      if (told(page, 'dew')?.tilts[i] === end) continue;
      const before = told(page, 'dew')?.tilts[i];
      page.room.send(ROOM.temple, { type: 'thread', at: i });
      await until(() => told(page, 'dew')?.tilts[i] !== before || told(page, 'back') !== undefined);
    }
    await isBack(page, 'dew');

    step(page, dry);
    page.seat.stillSince = performance.now() - (dry.seconds - 5) * 1000;
    inside(page).temple.moved(page.seat);
    expect(inside(page).temple.back(page.seat)).toEqual(['dew']);
    page.seat.stillSince = performance.now() - (dry.seconds + 1) * 1000;
    inside(page).temple.moved(page.seat);
    await isBack(page, 'dry');
    await page.leave();
  });
});

describe('the wheel of the rains', () => {
  it('turns for whoever has all five back, for them alone, and stays as it was left', async () => {
    const page = await pages.join('wheel-turner');
    const other = await pages.join('no-wheeler');
    const turn = (rain: RainId) => touch(page, TEMPLE.wheel, { type: 'wheel', rain });
    await turn('dew');
    expect(told(page, 'refused')?.problem).toBe('shut');
    expect(waterIn(page)?.habitat).toBe('cistern');
    page.room.send(ROOM.clock, { rains: 5 });
    await until(() => told(page, 'rains')?.back.length === RAIN_IDS.length, 'the rains');
    await turn('dew');
    await until(() => told(page, 'rains')?.wheel === 'dew', 'the wheel');
    expect(waterIn(page)?.habitat).toBe('cistern-dew');
    expect(waterIn(other)?.habitat).toBe('cistern');
    await page.leave();
    const again = await pages.join('wheel-turner');
    await until(() => told(again, 'rains') !== undefined, 'what was kept');
    expect(told(again, 'rains')).toMatchObject({ wheel: 'dew', back: [...RAIN_IDS] });
    await again.leave();
    await other.leave();
  });
});

describe('a pour by one hand', () => {
  const road = (): number[] => {
    const way = [0];
    for (let jug = POUR.jugs[0]; jug?.to; jug = POUR.jugs[way.at(-1) ?? 0]) way.push(jug.to[0]);
    return way;
  };
  const tip = async (page: Page, jug: number) => {
    const { x, z } = at(POUR.jugs, jug);
    page.stand(x + 1.7, z - 0.4);
    const answer = await page.ask<PourMessage>(
      ROOM.pour,
      { type: 'tip', jug, side: 0 },
      'poured',
      'refused',
    );
    expect(answer.type).toBe('poured');
    await new Promise((resolve) => setTimeout(resolve, POUR.flight * 1000 + 100));
  };
  const stepOf = (page: Page) =>
    [...page.seat.quests.taken].find(({ quest }) => quest === 'what-falls-out-last')?.step;

  it('counts for the Rainstick from the highest shelf to the Basin, and not with a friend', async () => {
    const one = await pages.join('solo-pourer');
    const other = await pages.join('duet-pourer');
    one.room.send(ROOM.clock, { hour: 1, weather: 'clear', paused: true });
    one.room.send(ROOM.clock, { quest: 'what-falls-out-last', step: 0 });
    await until(() => stepOf(one) === 0, 'the deed');
    // The way is a player's own for a while: past that anybody may put a hand in.
    const way = road();
    expect(way).toHaveLength(5);
    for (const jug of way.slice(0, 2)) await tip(one, jug);
    const { jugs } = one.server as unknown as {
      jugs: { state: { loads: Map<number, { own: number }> } };
    };
    for (const jug of way.slice(2)) {
      for (const load of jugs.state.loads.values()) load.own = 0;
      await tip(jug === way[2] ? other : one, jug);
    }
    expect(stepOf(one)).toBe(0);
    // Filled again, and by one hand.
    one.room.send(ROOM.clock, { pour: 0 });
    await until(
      () => one.last<{ spent: number } & PourMessage>(ROOM.pour, 'jugs')?.spent === 0,
      'full jugs',
    );
    for (const jug of way) await tip(one, jug);
    await until(() => stepOf(one) === 1, 'the pour to count');
    await one.leave();
    await other.leave();
  }, 40_000);
});
