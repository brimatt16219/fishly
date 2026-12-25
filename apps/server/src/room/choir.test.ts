import { CHOIR, INSIDE_ROOMS } from '@fishly/content';
import { insideAt, ROOM, songPoolAt } from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Water } from '../fishing/FishingHost.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** The whirlpools and the song of the Sunken Choir through a real room. */
const pages = new TestPages();
beforeAll(() => pages.open(), 30_000);
afterAll(() => pages.close());

const { every, changes, lifts, pools, loud } = CHOIR.song;
const wait = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms));
const goTo = async (page: Page, hour: number): Promise<void> => {
  page.room.send(ROOM.clock, { hour, weather: 'clear', paused: true });
  await until(() => Math.abs(page.server.state.hour - hour) < 0.01, `${hour}`);
};
const own = (page: Page, ...gear: string[]): void => {
  (page.seat.bag as unknown as { ownsMade: (kind: string, id: string) => boolean }).ownsMade = (
    _,
    id,
  ) => gear.includes(id);
};
const poolOf = (name: string) => {
  const found = pools.find(({ pool }) => pool === name);
  if (!found) throw new Error(name);
  const n = found.outline.length;
  const [x, z] = found.outline.reduce(([a, b], [c, d]) => [a + c / n, b + d / n], [0, 0]);
  return { ...found, x, z };
};
const roomOf = ({ x, z }: { x: number; z: number }) => insideAt(INSIDE_ROOMS, x, z)?.room.id;

const [west = { id: '', x: 0, z: 0 }] = CHOIR.whirl.homes;
/** A boat under a player by the western whirlpool, and where the middle of that one is. */
const afloat = async (page: Page, off: number) => {
  page.room.send(ROOM.clock, { afloat: { boat: 'fishing-boat', x: west.x, z: west.z + off } });
  await until(() => page.seat.aboard?.ownerId === page.id, 'a boat');
  await until(() => page.count(ROOM.choir, 'whirls') > 0, 'the whirlpools');
  const { choir } = page.server as unknown as {
    choir: { whirls: { water: { course: { at: (t: number) => { x: number; z: number } } } }[] };
  };
  return () => {
    const mid = choir.whirls[0]?.water.course.at(performance.now() / 1000);
    if (!mid) throw new Error('No whirlpool');
    return mid;
  };
};
/** Into the dark of it, as a page sails that lets it have the boat. */
const goIn = async (page: Page, mid: () => { x: number; z: number }): Promise<void> => {
  const { x, z } = mid();
  const { fleet } = page.server as unknown as {
    fleet: { carry: (id: string, at: object, now: number) => void };
  };
  page.room.send(ROOM.choir, { type: 'here', idle: 0 });
  fleet.carry(page.id, { x, z: z + 3, facing: 0 }, performance.now());
  page.room.send(ROOM.boat, { type: 'sail', x, z: z + 3, facing: 0 });
};

describe('the whirlpool', () => {
  it('takes whoever has a suit down, and lets whoever has none wake at the Spire', async () => {
    const [suited, bare] = [await pages.join('suited'), await pages.join('bare')];
    own(suited, 'canvas-suit');
    own(bare);
    for (const page of [suited, bare]) {
      const { coins } = page.seat.bag.view();
      const fish = page.land();
      await goIn(page, await afloat(page, 80));
      await until(() => page.count(ROOM.choir, 'taken') > 0, 'to be taken');
      await until(() => page.count(ROOM.choir, 'landed') > 0, 'to come down', 9000);
      expect(page.seat.aboard).toBeUndefined();
      expect(page.server.state.boats.has(page.id)).toBe(false);
      // Nothing is lost on the way.
      expect(page.seat.bag.view().coins).toBe(coins);
      expect(page.seat.bag.view().fish.some(({ id }) => id === fish)).toBe(true);
    }
    expect(roomOf(suited.seat.placed)).toBe('choir-dock');
    const { x, z } = bare.seat.placed;
    expect(Math.hypot(x + 230, z - 790)).toBeLessThan(30);
    expect(suited.last(ROOM.choir, 'landed')).toMatchObject({ suit: true });
    expect(bare.last(ROOM.choir, 'landed')).toMatchObject({ suit: false });
    expect(suited.last<{ boats: string[] }>(ROOM.choir, 'cradles')?.boats[0]).toBe('fishing-boat');
  }, 40_000);

  it('does not believe a page that is suddenly in the middle of it', async () => {
    const page = await pages.join('liar');
    const { x, z } = (await afloat(page, 100))();
    page.room.send(ROOM.boat, { type: 'sail', x, z, facing: 0 });
    await wait(400);
    expect(page.count(ROOM.choir, 'taken')).toBe(0);
  }, 20_000);
});

describe('the song', () => {
  it('shuts the water that has gone across, and hurries the loudest voice', async () => {
    const page = await pages.join('listener');
    const { host } = page.seat as unknown as {
      host: { options: { waterAt: (x: number, z: number, from: object) => Water | undefined } };
    };
    const [tenor, treble] = [poolOf('tenor'), poolOf('treble')];
    const waterOf = ({ x, z, lifts: [side = { x, z }] }: typeof tenor) =>
      host.options.waterAt(x, z, side);
    await goTo(page, every * 2 + 0.5);
    expect(waterOf(tenor)).toMatchObject({ habitat: 'tenor-pool', wait: loud.wait });
    expect(waterOf(tenor)?.shut).toBeUndefined();
    expect(waterOf(treble)?.shut).toBe(CHOIR.song.words.dry);
    await goTo(page, every * 2 + 1.5);
    expect(waterOf(tenor)?.wait ?? 1).toBe(1);
    await goTo(page, every * 3 + 0.5);
    expect(waterOf(tenor)?.shut).toBe(CHOIR.song.words.dry);
    expect(waterOf(treble)?.shut).toBeUndefined();
  }, 20_000);

  it('sets whoever it rises under down on the step, and counts for whoever heard it', async () => {
    const [page, other] = [await pages.join('walker'), await pages.join('elsewhere')];
    const tenor = poolOf('tenor');
    own(page, 'canvas-suit');
    const heard: string[] = [];
    const room = page.server as unknown as { quest: (seat: object, event: object) => void };
    const { quest } = room;
    room.quest = (seat, event) => {
      const { type, room: where } = event as { type: string; room: string };
      if (type === 'songChanged') heard.push(seat === page.seat ? where : 'nobody');
      quest.call(room, seat, event);
    };
    await goTo(page, every * 4 - 0.05);
    page.stand(tenor.x, tenor.z);
    await wait(600);
    // Its floor is dry through the high song, and for the first of the change.
    expect(page.count(ROOM.choir, 'lifted')).toBe(0);
    await goTo(page, every * 4 + lifts * 0.5);
    await until(() => heard.length > 0, 'the change');
    expect(page.count(ROOM.choir, 'lifted')).toBe(0);
    await goTo(page, every * 4 + lifts + (changes - lifts) / 2);
    await until(() => page.count(ROOM.choir, 'lifted') === 1, 'the water');
    const { x, z } = page.seat.placed;
    expect(songPoolAt(CHOIR, x, z)).toBeUndefined();
    expect(roomOf({ x, z })).toBe('choir-nave');
    await wait(600);
    expect(heard).toEqual(['choir-nave']);
    expect(other.count(ROOM.choir, 'lifted')).toBe(0);
    room.quest = quest;
  }, 20_000);
});
