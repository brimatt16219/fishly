import { CLAMORNE } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import {
  BOT_SKILLS,
  BossBot,
  type BossMessage,
  inHall,
  isFullIn,
  type NaveFloor,
  ROOM,
  songAt,
  songPoolAt,
  stream,
} from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Boss } from './Boss.ts';
import { islandSettings } from './IslandRoom.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** Clamorne through real connections, in a fight of seconds instead of minutes. */
const pages = new TestPages();
const usual = islandSettings.content;
const secret = CONTENT.bossSecrets.clamorne;
if (!secret) throw new Error('Clamorne has no secret half');
const QUICK = {
  ...CLAMORNE,
  line: { ...CLAMORNE.line, recastSeconds: 0.2 },
  water: { ...CLAMORNE.water, takes: 0.4 },
  seconds: {
    ...CLAMORNE.seconds,
    called: 20,
    ready: 0.3,
    entrance: 0.3,
    alone: 30,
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
      clamorne: {
        ...secret,
        phases: secret.phases.map((face) => ({ ...face, pullSeconds: 0.9, count: 1 })),
        helped: { pulling: 0.2, there: 60 },
        firstStrike: 0.4,
      },
    },
  };
  await pages.open();
}, 30_000);
afterAll(async () => {
  await pages.close();
  islandSettings.content = usual;
});

const crabOf = (page: Page) => (page.server as unknown as { crab: Boss }).crab;
const mood = (page: Page): string => page.room.state.crab.mood;
const heard = (page: Page) => (page.heard[ROOM.crab] ?? []) as unknown as BossMessage[];
const over = (page: Page) => heard(page).find((message) => message.type === 'over');
/** In the middle of the low song: the east is dry. */
const HOUR = 2;
const DRY = inHall(CLAMORNE, 1, [11, -7]);
const QUIET = inHall(CLAMORNE, -1, [9, 5]);
const FULL = inHall(CLAMORNE, -1, [20, 5]);

/** Lets a stand-in play a page's side until the fight is over. */
async function play(page: Page, seed: number): Promise<void> {
  const bot = new BossBot(QUICK, BOT_SKILLS.sharp, stream(seed, 'bot'), 6, undefined, page.id);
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
      for (const act of bot.tick(now / 1000, (now - last) / 1000)) page.room.send(ROOM.crab, act);
      last = now;
      page.seat.placed = { x: bot.x, z: bot.z, facing: 0, at: now };
      return over(page) !== undefined;
    },
    'the end of the fight',
    80_000,
  );
}

const own = (page: Page, ...gear: string[]): void => {
  (page.seat.bag as unknown as { ownsMade: (kind: string, id: string) => boolean }).ownsMade = (
    _,
    id,
  ) => gear.includes(id);
};

describe('Clamorne in a room', () => {
  it('is called by the fish of the city, and lets them fish until it has come', async () => {
    const page = await pages.join('crab-stir');
    const crab = crabOf(page);
    crab.caught(page.id, 'stormcrown-isles', 1);
    expect(crab.stir.share).toBe(0);
    crab.caught(page.id, 'sunken-choir', 1);
    expect(crab.stir.share).toBeCloseTo(1 / secret.stir.catches);
    expect(crab.gifts).toBe(0);
    page.room.send(ROOM.clock, { crab: 'call', hour: HOUR });
    await until(() => mood(page) === 'called', 'the call');
    expect(crab.holds(DRY.x, DRY.z)).toBeUndefined();
    expect(crab.held(performance.now() / 1000)).toBeUndefined();
    page.room.send(ROOM.clock, { crab: 'sleep' });
    await until(() => mood(page) === 'asleep', 'its sleep');
    await page.leave();
  }, 20_000);

  it('is fought in the dry half while the other fishes on, and pays whoever fought, once', async () => {
    const one = await pages.join('crab-one');
    const two = await pages.join('crab-two');
    const angler = await pages.join('crab-by');
    for (const page of [one, two, angler]) own(page, 'canvas-suit');
    angler.room.send(ROOM.clock, { at: QUIET, hour: HOUR });
    two.room.send(ROOM.clock, { at: DRY });
    one.room.send(ROOM.clock, { crab: 'rise', at: DRY });
    await until(() => one.count(ROOM.crab, 'nave') > 0, 'it to come');
    const crab = crabOf(one);
    // Songs come and go outside: here the water is as it was.
    one.room.send(ROOM.clock, { hour: HOUR + 4 });
    const fight = Promise.all([play(one, 3), play(two, 4)]);
    await until(() => crab.held(performance.now() / 1000)?.weight === 1, 'its hold', 20_000);
    expect(crab.holds(QUIET.x, QUIET.z)).toBeUndefined();
    expect(crab.holds(DRY.x, DRY.z)).toBeDefined();
    const pool = songPoolAt(CONTENT.choir, FULL.x, FULL.z);
    if (!pool) throw new Error('No pool');
    const now = songAt(CONTENT.choir, HOUR + 4);
    expect(isFullIn(now, pool)).toBe(false);
    expect(isFullIn(now, pool, crab.held(performance.now() / 1000))).toBe(true);
    expect(angler.last<NaveFloor & BossMessage>(ROOM.crab, 'nave')?.side).toBe(1);
    await fight;
    for (const page of [one, two]) {
      const said = over(page);
      if (said?.type !== 'over') throw new Error('Not over');
      expect(said).toMatchObject({ won: true, helped: true, fighters: 2, shards: 2 });
      expect(said.coins).toBe(CLAMORNE.prizes.won.coins);
      expect(heard(page).filter(({ type }) => type === 'over')).toHaveLength(1);
    }
    // Whoever only fished across the aisle was never struck, moved, or told of a prize.
    expect(over(angler)).toBeUndefined();
    expect(angler.count(ROOM.crab, 'struck')).toBe(0);
    expect(angler.seat.placed.x).toBeCloseTo(QUIET.x, 1);
    expect(angler.room.state.crab.fighters.has(angler.id)).toBe(false);
    await until(() => mood(one) === 'asleep', 'its sleep');
    // It lets go of the water by and by.
    expect(crab.held(performance.now() / 1000 + 30)).toBeUndefined();
    for (const page of [one, two, angler]) await page.leave();
  }, 100_000);

  it('gives the water back when it is sent to sleep in the middle', async () => {
    const page = await pages.join('crab-sleep');
    own(page, 'canvas-suit');
    page.room.send(ROOM.clock, { crab: 'rise', at: DRY, hour: HOUR });
    await until(() => page.count(ROOM.crab, 'nave') > 1, 'its floor');
    page.room.send(ROOM.clock, { crab: 'sleep' });
    await until(() => mood(page) === 'asleep', 'its sleep');
    await until(
      () => page.last<NaveFloor & BossMessage>(ROOM.crab, 'nave')?.holds.ends !== undefined,
      'the word of it',
    );
    await page.leave();
  }, 20_000);
});
