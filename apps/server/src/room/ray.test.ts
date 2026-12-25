import { WEATHERBACK, WORLD_RULES } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import {
  BOT_SKILLS,
  BossBot,
  type BossMessage,
  onItsWay,
  ROOM,
  type Sailing,
  stream,
} from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Boss } from './Boss.ts';
import { islandSettings } from './IslandRoom.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** The Weatherback through real connections, in a fight of seconds instead of minutes. */
const pages = new TestPages();
const usual = islandSettings.content;
const secret = CONTENT.bossSecrets.weatherback;
if (!secret) throw new Error('The Weatherback has no secret half');
const QUICK = {
  ...WEATHERBACK,
  line: {
    ...WEATHERBACK.line,
    grip: { ...WEATHERBACK.line.grip, drainSeconds: 1.2, graceSeconds: 0.3 },
    recastSeconds: 0.2,
  },
  seconds: {
    ...WEATHERBACK.seconds,
    called: 20,
    ready: 0.3,
    entrance: 0.3,
    alone: 3,
    down: 0.4,
    shatter: 0.3,
    end: 0.5,
  },
};
beforeAll(async () => {
  islandSettings.content = {
    ...CONTENT,
    bosses: CONTENT.bosses.map((boss) => (boss.id === QUICK.id ? QUICK : boss)),
    bossSecrets: {
      ...CONTENT.bossSecrets,
      weatherback: {
        ...secret,
        phases: secret.phases.map((face) => ({
          ...face,
          pullSeconds: 0.9,
          count: 1,
          waves: ['bolts' as const],
        })),
        helped: { pulling: 0.2, there: 60 },
        firstStrike: 0.2,
      },
    },
  };
  await pages.open();
}, 30_000);
afterAll(async () => {
  await pages.close();
  islandSettings.content = usual;
});

const rayOf = (page: Page) => (page.server as unknown as { ray: Boss }).ray;
const mood = (page: Page): string => page.room.state.ray.mood;
const heard = (page: Page) => (page.heard[ROOM.ray] ?? []) as unknown as BossMessage[];
const over = (page: Page) => heard(page).find((message) => message.type === 'over');
const { bell } = WEATHERBACK;
const ON_WALL = { x: bell.x, z: bell.z - 1.2 };

/** Lets a stand-in play a page's side until the fight is over: from a boat, or on the wall. */
async function play(page: Page, seed: number, fromBoat: boolean): Promise<void> {
  const boat = CONTENT.boats.find(({ id }) => id === 'fishing-boat');
  if (!boat) throw new Error('No boat');
  const bot = new BossBot(
    QUICK,
    BOT_SKILLS.sharp,
    stream(seed, 'bot'),
    WORLD_RULES.walkSpeed,
    fromBoat ? { id: page.id, boat } : undefined,
  );
  let read = 0;
  let last = performance.now();
  await until(
    async () => {
      await new Promise((resolve) => setTimeout(resolve, 15));
      const now = performance.now();
      const all = heard(page);
      for (; read < all.length; read++) {
        const message = all[read];
        if (!message || message.type === 'over' || message.type === 'records') continue;
        bot.hear(message, now / 1000);
      }
      if (mood(page) !== 'line') bot.loose();
      for (const act of bot.tick(now / 1000, (now - last) / 1000)) page.room.send(ROOM.ray, act);
      last = now;
      const { aboard } = bot;
      if (aboard) page.room.send(ROOM.boat, { type: 'sail', ...aboard.at });
      else page.seat.placed = { x: bot.x, z: bot.z, facing: 0, at: now };
      return over(page) !== undefined;
    },
    'the end of the fight',
    60_000,
  );
}

/** Puts a page at the helm of a boat where a stand-in begins. */
async function afloat(page: Page, seed: number): Promise<void> {
  const boat = CONTENT.boats.find(({ id }) => id === 'fishing-boat');
  if (!boat) throw new Error('No boat');
  const bot = new BossBot(QUICK, BOT_SKILLS.sharp, stream(seed, 'bot'), 5, { id: page.id, boat });
  const at = bot.aboard?.at as Pick<Sailing, 'x' | 'z' | 'facing'>;
  page.room.send(ROOM.clock, { afloat: { boat: 'fishing-boat', ...at } });
  await until(() => page.seat.aboard?.ownerId === page.id, 'the boat');
}

describe('the Weatherback in a room', () => {
  it('is called by the fish of the Isles, and by none of anywhere else', async () => {
    const page = await pages.join('ray-stir');
    const ray = rayOf(page);
    ray.caught(page.id, 'frostspire-reach', 1);
    expect(ray.stir.share).toBe(0);
    ray.caught(page.id, 'stormcrown-isles', 1);
    expect(ray.stir.share).toBeCloseTo(1 / secret.stir.catches);
    page.room.send(ROOM.clock, { ray: 1 });
    await until(() => mood(page) === 'called', 'the call');
    expect(page.room.state.boss.mood).toBe('asleep');
    expect(page.room.state.hart.mood).toBe('asleep');
    page.room.send(ROOM.clock, { ray: 'sleep' });
    await until(() => mood(page) === 'asleep', 'its sleep');
    await page.leave();
  }, 20_000);

  it('does not begin for somebody who stands on the shore, and does for one on the wall', async () => {
    const page = await pages.join('ray-wall');
    page.room.send(ROOM.clock, { ray: 'rise', at: { x: ON_WALL.x, z: ON_WALL.z - 45 } });
    await until(() => mood(page) === 'called', 'the call');
    await new Promise((resolve) => setTimeout(resolve, 400));
    expect(mood(page)).toBe('called');
    page.room.send(ROOM.clock, { at: ON_WALL });
    await until(() => mood(page) !== 'called', 'it to come');
    page.room.send(ROOM.clock, { ray: 'sleep' });
    await until(() => mood(page) === 'asleep', 'its sleep');
    await page.leave();
  }, 20_000);

  it('is fought from a boat and from the wall together, and pays each of them once', async () => {
    const [sailor, walker] = [await pages.join('ray-boat'), await pages.join('ray-foot')];
    expect(walker.server).toBe(sailor.server);
    await afloat(sailor, 3);
    walker.room.send(ROOM.clock, { ray: 'rise', at: ON_WALL });
    await Promise.all([play(sailor, 3, true), play(walker, 4, false)]);
    for (const page of [sailor, walker]) {
      const said = over(page);
      if (said?.type !== 'over') throw new Error('Not over');
      expect(said).toMatchObject({ won: true, helped: true, fighters: 2, shards: 2 });
      expect(said.coins).toBe(WEATHERBACK.prizes.won.coins);
      expect(heard(page).filter(({ type }) => type === 'over')).toHaveLength(1);
    }
    // Its boat went faster than it can by itself, and the room let it.
    expect(sailor.count(ROOM.ray, 'tows')).toBeGreaterThan(0);
    await until(() => mood(sailor) === 'asleep', 'its sleep');
    expect(rayOf(sailor).stir.share).toBe(0);
    await sailor.leave();
    await walker.leave();
  }, 90_000);

  it('takes no word of a page for a boat that is not drawn, or that lies still', async () => {
    const page = await pages.join('ray-fast');
    const at = onItsWay(WEATHERBACK, 0);
    page.room.send(ROOM.clock, { afloat: { boat: 'rowboat', ...at } });
    await until(() => page.seat.aboard?.ownerId === page.id, 'the boat');
    page.room.send(ROOM.boat, { type: 'sail', x: at.x + 60, z: at.z, facing: 0 });
    await until(() => page.count(ROOM.boat, 'sail') > 0, 'to be put right');
    expect(page.last<{ x: number } & BossMessage>(ROOM.boat, 'sail')?.x ?? 0).toBeLessThan(
      at.x + 30,
    );
    await page.leave();
  }, 20_000);
});
