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

describe('two players in the same rooms at once', () => {
  /** Two stand-ins who are asked for something else in every room: who somebody is, is drawn too. */
  const pair = async (): Promise<[Page, Page]> => {
    const first = templeAnswers(TEMPLE, await pages.player('twin-0'));
    for (let i = 1; i < 60; i++) {
      const other = templeAnswers(TEMPLE, await pages.player(`twin-${i}`));
      const isApart = (['rings', 'marks', 'plates', 'hangs'] as const).every(
        (what) => `${first[what]}` !== `${other[what]}`,
      );
      if (isApart) return [await pages.join('twin-0'), await pages.join(`twin-${i}`)];
    }
    throw new Error('Nobody is asked for anything else');
  };
  const { drizzle, downpour, steam, dew, dry } = TEMPLE;
  const heard = (page: Page) => page.heard[ROOM.temple] ?? [];
  const pause = () => new Promise((resolve) => setTimeout(resolve, 60));
  /** Whatever one does, the other is told nothing on the temple's channel, and stands where they stood. */
  const alone = async (other: Page, act: () => Promise<void> | void) => {
    await pause();
    const [before, at] = [heard(other).length, { ...other.seat.placed }];
    await act();
    await pause();
    expect(heard(other).slice(before)).toEqual([]);
    expect(other.seat.placed).toMatchObject({ x: at.x, z: at.z });
  };
  const middle = (stone: number) => ({
    x: drizzle.first.x + (stone % drizzle.columns) * drizzle.size,
    z: drizzle.first.z - Math.floor(stone / drizzle.columns) * drizzle.size,
  });
  /** Every list in something, however deep it lies. */
  const listsIn = (thing: unknown): unknown[][] => {
    if (typeof thing !== 'object' || thing === null) return [];
    // How a page's own threads hang while it turns them passes through many a pattern, and may
    // by chance be the other's answer: the messages of the threads are looked at by themselves.
    const inner = Object.entries(thing).flatMap(([key, one]) =>
      key === 'tilts' ? [] : listsIn(one),
    );
    return Array.isArray(thing) ? [thing, ...inner] : inner;
  };

  it('has an answer for each, which the other can neither change nor hear', async () => {
    const [one, two] = await pair();
    expect(one.room.roomId).toBe(two.room.roomId);
    const both = [
      [one, two],
      [two, one],
    ] as const;
    const back = (page: Page) => inside(page).temple.back(page.seat);

    // The stones: each hears their own ring, and one who is set back sets nobody else back.
    for (const page of [one, two]) {
      step(page, drizzle.back);
      await until(() => told(page, 'drizzle') !== undefined, 'the stones');
      expect(told(page, 'drizzle')?.rings).toEqual(answersOf(page).rings);
    }
    const quiet = (page: Page, row: number) =>
      middle(answersOf(page).rings.indexOf(false, row * drizzle.columns));
    step(two, quiet(two, 0));
    await until(() => told(two, 'drizzle')?.rows === 1, 'a row');
    await alone(two, () => step(one, middle(answersOf(one).rings.indexOf(true))));
    expect(told(one, 'drizzle')).toMatchObject({ rang: true, rows: 0 });
    // A stone that rings for one of them only.
    const apart = answersOf(one).rings.findIndex(
      (rings, i) => rings && answersOf(two).rings[i] === false,
    );
    expect(apart).toBeGreaterThanOrEqual(0);
    await alone(one, () => step(two, middle(apart)));
    expect(two.seat.placed).toMatchObject(middle(apart));
    await alone(two, () => step(one, middle(apart)));
    expect(one.seat.placed).toMatchObject({ x: drizzle.back.x, z: drizzle.back.z });
    const over = { x: drizzle.back.x, z: drizzle.over - 0.5 };
    await alone(two, async () => {
      for (let row = 0; row < drizzle.rows; row++) step(one, quiet(one, row));
      step(one, over);
      await isBack(one, 'drizzle');
    });
    expect(back(two)).toEqual([]);
    for (let row = 0; row < drizzle.rows; row++) step(two, quiet(two, row));
    step(two, over);
    await isBack(two, 'drizzle');

    // The downpour: each floats at a height of their own, and reads their own figures.
    for (const page of [one, two]) step(page, downpour.chain);
    for (let level = 1; level <= downpour.marks; level++) {
      for (const [page, other] of both) {
        step(page, { x: downpour.chain.x + 0.7, z: downpour.chain.z });
        await alone(other, () => touch(page, downpour.chain, { type: 'chain', up: true }));
        const mark = answersOf(page).marks[level - 1];
        expect(told(page, 'downpour')).toMatchObject({ level, mark });
      }
    }
    const strike = (page: Page, figure: number) =>
      touch(page, at(downpour.stones, figure), { type: 'stone', at: figure });
    // One has three right as the other gets one wrong.
    for (const mark of answersOf(two).marks.slice(0, -1)) await strike(two, mark);
    const struck = answersOf(two).marks.slice(0, -1);
    expect(told(two, 'downpour')?.struck).toEqual(struck);
    const wrong = TEMPLE.figures.findIndex((_, i) => !answersOf(one).marks.includes(i));
    await alone(two, () => strike(one, wrong));
    expect(told(one, 'downpour')?.wrong).toBe(true);
    await alone(two, async () => {
      for (const mark of answersOf(one).marks) await strike(one, mark);
      await isBack(one, 'downpour');
    });
    expect(back(two)).toEqual(['drizzle']);
    // What they had right still stands, and the last of theirs opens it for them.
    await strike(two, at(answersOf(two).marks, downpour.marks - 1));
    await isBack(two, 'downpour');

    // The steam: a vent that one opens leaves the other's shut, and so with the dials.
    for (const page of [one, two]) {
      step(page, { x: at(steam.dials, 0).x + 0.7, z: at(steam.dials, 0).z });
      await until(() => told(page, 'steam') !== undefined, 'the vents');
    }
    await alone(two, () => touch(one, at(steam.vents, 0), { type: 'vent', at: 0 }));
    expect(told(one, 'steam')?.open[0]).toBe(true);
    await touch(two, at(steam.vents, 1), { type: 'vent', at: 1 });
    expect(told(two, 'steam')?.open.slice(0, 2)).toEqual([false, true]);
    for (const page of [one, two]) {
      for (const [i, figure] of (told(page, 'steam')?.reads ?? []).entries()) {
        if (figure !== null) expect(figure).toBe(answersOf(page).plates[i]);
      }
    }
    const dial = async (page: Page) => {
      for (const [i, figure] of answersOf(page).plates.entries()) {
        for (let turn = 0; turn < figure; turn++) {
          await touch(page, at(steam.dials, i), { type: 'dial', at: i });
        }
      }
      await isBack(page, 'steam');
    };
    await alone(two, () => dial(one));
    expect(told(two, 'steam')?.dials.every((shows) => shows === 0)).toBe(true);
    expect(back(two)).toEqual(['drizzle', 'downpour']);
    await dial(two);

    // The threads, which hang for each as they are drawn for them.
    for (const page of [one, two]) {
      step(page, { x: at(dew.pegs, 0).x, z: at(dew.pegs, 0).z - 0.7 });
      await until(() => told(page, 'dew') !== undefined, 'the threads');
      const { hangs, tilts } = answersOf(page);
      expect(told(page, 'dew')).toMatchObject({ hangs, tilts });
    }
    const thread = async (page: Page) => {
      for (const [i, end] of answersOf(page).hangs.entries()) {
        step(page, { x: at(dew.pegs, i).x, z: at(dew.pegs, i).z - 0.7 });
        await pause();
        const now = told(page, 'dew')?.tilts[i];
        if (now === end) continue;
        page.room.send(ROOM.temple, { type: 'thread', at: i });
        await until(
          () => told(page, 'dew')?.tilts[i] !== now || back(page).includes('dew'),
          'a thread',
        );
      }
      await isBack(page, 'dew');
    };
    await alone(two, () => thread(one));
    expect(told(two, 'dew')?.tilts).toEqual(answersOf(two).tilts);
    expect(back(two)).not.toContain('dew');
    await thread(two);

    // The dry room: only who kept still has it back, with the other beside them.
    for (const page of [one, two]) step(page, dry);
    one.seat.stillSince = performance.now() - (dry.seconds + 1) * 1000;
    two.seat.stillSince = performance.now();
    await alone(two, async () => {
      for (const page of [one, two]) inside(page).temple.moved(page.seat);
      await isBack(one, 'dry');
    });
    expect(back(two)).not.toContain('dry');

    // Nothing that the room ever sent to one, on any channel or for all to see, has an answer of the other's.
    for (const [page, other] of both) {
      const { rings, marks, plates, hangs } = answersOf(other);
      const lists = listsIn([page.heard, page.room.state.toJSON()]).map((list) => `${list}`);
      expect(lists).toContain(`${answersOf(page).rings}`);
      for (const theirs of [rings, marks, plates, hangs]) expect(lists).not.toContain(`${theirs}`);
      for (const message of heard(page) as unknown as TempleMessage[]) {
        const own = answersOf(page);
        if (message.type === 'drizzle') expect(message.rings).toEqual(own.rings);
        if (message.type === 'dew') expect(message.hangs).toEqual(own.hangs);
        if (message.type === 'downpour' && message.mark !== null) {
          expect(message.mark).toBe(own.marks[message.level - 1]);
        }
        if (message.type === 'steam') {
          for (const [i, figure] of message.reads.entries()) {
            if (figure !== null) expect(figure).toBe(own.plates[i]);
          }
        }
      }
    }
    await one.leave();
    await two.leave();
  }, 60_000);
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
