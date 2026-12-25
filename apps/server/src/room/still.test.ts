import { STILL_ON_LINE } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { atBed, BOT_SKILLS, BossBot, type BossMessage, ROOM, stream } from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Boss } from './Boss.ts';
import { islandSettings } from './IslandRoom.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** The One Still on the Line through real connections, in a fight of seconds instead of minutes. */
const pages = new TestPages();
const usual = islandSettings.content;
const secret = CONTENT.bossSecrets['still-on-line'];
if (!secret) throw new Error('It has no secret half');
const QUICK = {
  ...STILL_ON_LINE,
  line: { ...STILL_ON_LINE.line, recastSeconds: 0.2 },
  breath: { in: [1.2, 1.2, 1.2, 1.2], out: 1.2, looks: 0.4 },
  marks: { circle: { size: 1.9, warning: 1 }, hush: { size: 40, warning: 0.6 } },
  haul: { ...STILL_ON_LINE.haul, breaths: 1 },
  hook: { ...STILL_ON_LINE.hook, seconds: 1.5 },
  seconds: {
    ...STILL_ON_LINE.seconds,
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
      'still-on-line': {
        ...secret,
        phases: secret.phases.map((face) => ({ ...face, pullSeconds: 0.9, count: 2 })),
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

const stillOf = (page: Page) => (page.server as unknown as { still: Boss }).still;
const mood = (page: Page): string => page.room.state.still.mood;
const heard = (page: Page) => (page.heard[ROOM.still] ?? []) as unknown as BossMessage[];
const over = (page: Page) => heard(page).find((message) => message.type === 'over');
const FLOOR = atBed(STILL_ON_LINE, [2, 19]);
const CHIN = atBed(STILL_ON_LINE, [0, -6]);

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
      for (const act of bot.tick(now / 1000, (now - last) / 1000)) page.room.send(ROOM.still, act);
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

describe('the One Still on the Line in a room', () => {
  it('is called by the fish of the Godsdeep alone, and lets all fish until it has come', async () => {
    const page = await pages.join('still-stir');
    const still = stillOf(page);
    still.caught(page.id, 'sunken-choir', 1);
    expect(still.stir.share).toBe(0);
    still.caught(page.id, 'godsdeep', 1);
    expect(still.stir.share).toBeCloseTo(1 / secret.stir.catches);
    expect(still.gifts).toBe(0);
    page.room.send(ROOM.clock, { still: 'call' });
    await until(() => mood(page) === 'called', 'the call');
    expect(still.holds(FLOOR.x, FLOOR.z)).toBeUndefined();
    page.room.send(ROOM.clock, { still: 'sleep' });
    await until(() => mood(page) === 'asleep', 'its sleep');
    await page.leave();
  }, 20_000);

  it('is landed by whoever is at it while others fish by his chin, and pays each once', async () => {
    const one = await pages.join('still-one');
    const two = await pages.join('still-two');
    const angler = await pages.join('still-by');
    for (const page of [one, two, angler]) own(page, 'pressure-suit');
    angler.room.send(ROOM.clock, { at: CHIN });
    two.room.send(ROOM.clock, { at: FLOOR });
    one.room.send(ROOM.clock, { still: 'rise', at: FLOOR });
    await until(() => one.count(ROOM.still, 'bed') > 0, 'it to come');
    const still = stillOf(one);
    expect(still.holds(CHIN.x, CHIN.z)).toBeUndefined();
    expect(still.holds(FLOOR.x, FLOOR.z)).toBeDefined();
    await Promise.all([play(one, 3), play(two, 4)]);
    for (const page of [one, two]) {
      const said = over(page);
      if (said?.type !== 'over') throw new Error('Not over');
      expect(said).toMatchObject({ won: true, helped: true, fighters: 2, shards: 2, first: true });
      expect(said.coins).toBe(STILL_ON_LINE.prizes.won.coins);
      expect(heard(page).filter(({ type }) => type === 'over')).toHaveLength(1);
    }
    // Whoever only fished was never struck, held, or told of a prize.
    expect(over(angler)).toBeUndefined();
    expect(angler.count(ROOM.still, 'struck')).toBe(0);
    expect(angler.room.state.still.fighters.has(angler.id)).toBe(false);
    await until(() => mood(one) === 'asleep', 'its sleep');
    for (const page of [one, two, angler]) await page.leave();
  }, 100_000);
});
