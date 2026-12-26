import { ROD_JOBS, RODS, TACKLE } from '@fishly/content';
import {
  type CaughtFish,
  JOBS_RECORD,
  type LandedOn,
  ROOM,
  readJobs,
  readTackle,
  TACKLE_RECORD,
  type TackleMessage,
} from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { companyAt, watersNear } from './company.ts';
import type { Tackle } from './Tackle.ts';
import { type Page, SPRAT, TestPages, until } from './testPages.ts';

/** The drawers, the marks, the jobs and the gilding, in a real room with a real database. */

const pages = new TestPages();
beforeAll(() => pages.open(), 60_000);
afterAll(() => pages.close());

const tackleOf = (page: Page) => (page.server as unknown as { tackle: Tackle }).tackle;
const ask = (page: Page, request: object) =>
  page.ask<TackleMessage>(ROOM.tackle, request, 'all', 'refused');
const recordOf = async (playerId: string, record: string) => {
  const { quests } = await pages.store.load(playerId);
  return quests.find(({ quest }) => quest === record)?.found ?? [];
};
const MANY_XP = 60_000_000;

describe('the drawers', () => {
  it('open with the levels, hold a whole set, and put it to use again', async () => {
    const low = await pages.player('drawer-low');
    expect(low).toBeTruthy();
    const first = await pages.join('drawer-low');
    expect(await ask(first, { type: 'keep', drawer: 0 })).toMatchObject({ problem: 'level' });
    await first.leave();

    const playerId = await pages.player('tackle-drawers-page', undefined, {
      xp: MANY_XP,
      coins: 100,
    });
    await pages.store.give(playerId, [{ kind: 'rod', id: 'quayside-rod' }]);
    await pages.store.buyBait(playerId, 'lugworm', 3, 3);
    const page = await pages.join('tackle-drawers-page');
    const { bag, host } = page.seat;
    expect(host.level).toBeGreaterThan(TACKLE.drawers[1] ?? 0);
    host.receive({ type: 'equip', rodId: 'quayside-rod' });
    expect(bag.useBait('lugworm').ok).toBe(true);
    expect(await ask(page, { type: 'keep', drawer: 1 })).toMatchObject({
      type: 'all',
      tackle: { drawers: [null, { rod: 'quayside-rod', bait: 'lugworm' }] },
    });
    host.receive({ type: 'equip', rodId: 'driftwood-rod' });
    bag.useBait(null);
    await ask(page, { type: 'take', drawer: 1 });
    expect(host.rodInHand.id).toBe('quayside-rod');
    expect(bag.gear.bait).toBe('lugworm');
    expect(page.last(ROOM.tackle, 'taken')).toMatchObject({ drawer: 1, missing: 0 });

    // What is used up is left out, and the page hears of it. A rod that was given away stops it.
    bag.takeBait('lugworm', 99);
    await ask(page, { type: 'take', drawer: 1 });
    expect(bag.gear.bait).toBeNull();
    expect(page.last(ROOM.tackle, 'taken')).toMatchObject({ missing: 1 });
    expect(await ask(page, { type: 'take', drawer: 0 })).toMatchObject({ problem: 'gone' });
    await page.server.saved();
    await page.leave();
    expect(readTackle(await recordOf(playerId, TACKLE_RECORD)).drawers[1]?.rod).toBe(
      'quayside-rod',
    );
  }, 60_000);
});

describe('the marks on the chart', () => {
  it('are saved, taken away, and no more than the level allows', async () => {
    const playerId = await pages.player('tackle-marks-page', undefined, { xp: MANY_XP });
    const page = await pages.join('tackle-marks-page');
    const mark = { type: 'mark', mark: 0, picture: 'star', x: -120, z: 300 };
    expect(await ask(page, mark)).toMatchObject({
      tackle: { marks: [{ picture: 'star', x: -120, z: 300 }] },
    });
    expect(await ask(page, { ...mark, mark: 9 })).toMatchObject({ problem: 'level' });
    await page.server.saved();
    expect(readTackle(await recordOf(playerId, TACKLE_RECORD)).marks).toHaveLength(1);
    await ask(page, { type: 'unmark', mark: 0 });
    await page.server.saved();
    await page.leave();
    expect(await recordOf(playerId, TACKLE_RECORD)).toEqual([]);
  }, 60_000);
});

describe('the jobs of a rod', () => {
  it('count what is landed on it, and let it be gilded once all are done', async () => {
    const playerId = await pages.player('tackle-gilder');
    const page = await pages.join('tackle-gilder');
    const tackle = tackleOf(page);
    const where: Pick<LandedOn, 'area' | 'time' | 'weather' | 'baited' | 'shoal' | 'lava'> = {
      area: 'lanternquay',
      time: 'day',
      weather: 'clear',
      baited: false,
      shoal: false,
      lava: false,
    };
    const fish: CaughtFish = { ...SPRAT, clean: true };
    const gilt = () => page.server.state.players.get(page.id)?.gilt;
    const gild = { type: 'gild', rod: 'driftwood-rod', on: true };
    expect(await ask(page, gild)).toMatchObject({ problem: 'jobs' });
    const goals = ROD_JOBS['driftwood-rod']?.map(({ goal }) => goal) ?? [];
    for (let i = 0; i < Math.max(...goals); i += 1) {
      tackle.landed(page.seat, 'driftwood-rod', [fish], where);
    }
    await until(() => page.count(ROOM.tackle, 'jobs') === Math.max(...goals), 'the jobs');
    expect(page.last(ROOM.tackle, 'jobs')).toMatchObject({ done: { counts: goals }, gilds: true });
    expect(gilt()).toBe(false);
    await ask(page, gild);
    expect(gilt()).toBe(true);
    await page.server.saved();
    await page.leave();
    const saved = readJobs(await recordOf(playerId, JOBS_RECORD));
    expect(saved.get('driftwood-rod')).toEqual({ counts: goals, gilded: true });

    // Only the rod that did them is gilded.
    await pages.store.give(playerId, [{ kind: 'rod', id: 'quayside-rod' }]);
    const again = await pages.join('tackle-gilder');
    expect(again.server.state.players.get(again.id)?.gilt).toBe(true);
    again.seat.host.receive({ type: 'equip', rodId: 'quayside-rod' });
    expect(again.server.state.players.get(again.id)?.gilt).toBe(false);
    await again.leave();
  }, 60_000);
});

describe('the rod that borrows', () => {
  it('does what the rod it is shown does, and remembers it in its place', async () => {
    const playerId = await pages.player('tackle-borrower');
    await pages.store.give(playerId, [
      { kind: 'rod', id: 'any-old-rod' },
      { kind: 'rod', id: 'count-of-seven-rod' },
      { kind: 'rod', id: 'same-old-stick-rod' },
    ]);
    const page = await pages.join('tackle-borrower');
    const { host } = page.seat;
    host.receive({ type: 'equip', rodId: 'any-old-rod' });
    expect(host.working.id).toBe('any-old-rod');
    for (const rod of ['wick-rod', 'same-old-stick-rod', 'any-old-rod', 'no-rod']) {
      expect(await ask(page, { type: 'lend', rod }), rod).toMatchObject({ problem: 'rod' });
    }
    await ask(page, { type: 'lend', rod: 'count-of-seven-rod' });
    expect(host.working.id).toBe('count-of-seven-rod');
    expect(host.rodInHand.id).toBe('any-old-rod');
    host.receive({ type: 'equip', rodId: 'count-of-seven-rod' });
    expect(host.working.id).toBe('count-of-seven-rod');
    await ask(page, { type: 'lend', rod: null });
    host.receive({ type: 'equip', rodId: 'any-old-rod' });
    expect(host.working.id).toBe('any-old-rod');
    await page.server.saved();
    await page.leave();
  }, 60_000);
});

describe('the bare hook', () => {
  it('counts a clean catch twice in the saved book, and finds every tier on the way', async () => {
    const playerId = await pages.player('bare-hook');
    const fish: CaughtFish = { ...SPRAT, clean: true, counts: 2 };
    for (let i = 0; i < 3; i += 1) {
      await pages.store.recordCatch(playerId, fish, crypto.randomUUID());
    }
    await pages.store.recordCatch(playerId, SPRAT, crypto.randomUUID());
    const { book } = await pages.store.load(playerId);
    expect(book.find(({ fishId }) => fishId === SPRAT.fishId)?.catches).toBe(7);
  }, 60_000);
});

describe("the rod that takes a flower, and a reel bar of one's own", () => {
  it('wears only what its player has landed the caller of, and everybody sees it', async () => {
    const early = await pages.join('cutting-none');
    expect(await ask(early, { type: 'head', flower: 'wickbell' })).toMatchObject({
      problem: 'rod',
    });
    const playerId = await pages.player('tackle-cutting');
    await pages.store.give(playerId, [{ kind: 'rod', id: 'cutting-rod' }]);
    // What was landed long before the rod counts at once.
    const caller = { ...SPRAT, fishId: 'cinder-petticoat' };
    await pages.store.recordCatch(playerId, caller, crypto.randomUUID());
    const page = await pages.join('tackle-cutting');
    await until(() => page.count(ROOM.tackle, 'all') > 0, 'the drawers');
    const { host } = page.seat;
    const shown = () => page.server.state.players.get(page.id)?.head;
    host.receive({ type: 'equip', rodId: 'cutting-rod' });
    expect(await ask(page, { type: 'head', flower: 'sootpoppy' })).toMatchObject({
      problem: 'flower',
    });
    expect(await ask(page, { type: 'head', flower: 'wickbell' })).toMatchObject({ type: 'all' });
    expect(host.working.gives?.lends).toEqual({ time: 'night' });
    expect(shown()).toBe('wickbell');
    // Another rod in hand wears no flower.
    host.receive({ type: 'equip', rodId: 'driftwood-rod' });
    await until(() => shown() === '', 'the other rod');
    expect(host.working.gives?.lends).toBeUndefined();
    host.receive({ type: 'equip', rodId: 'cutting-rod' });
    await until(() => shown() === 'wickbell', 'the vine again');
    expect(await ask(page, { type: 'head', flower: null })).toMatchObject({ type: 'all' });
    expect(host.working.gives?.lends).toBeUndefined();
  });

  it('keeps the bar of a rod that is theirs, and of no other', async () => {
    const playerId = await pages.player('tackle-own-bar');
    const page = await pages.join('tackle-own-bar');
    await until(() => page.count(ROOM.tackle, 'all') > 0, 'the drawers');
    expect(await ask(page, { type: 'bar', rod: 'sprig-rod' })).toMatchObject({ problem: 'rod' });
    expect(await ask(page, { type: 'bar', rod: 'driftwood-rod' })).toMatchObject({
      tackle: { bar: 'driftwood-rod' },
    });
    await page.leave();
    expect(readTackle(await recordOf(playerId, TACKLE_RECORD)).bar).toBe('driftwood-rod');
  });
});

describe('good company', () => {
  const company = RODS.find(({ id }) => id === 'good-company-rod');
  const plain = RODS[0];
  if (!company || !plain) throw new Error('No rods');
  const at = (id: string, x: number, idle = false, rod = plain) =>
    ({ id, placed: { x, z: 0, at: 0 }, host: { idle, working: rod } }) as never;

  it('counts the lines about one, up to four, for everybody near the rod', () => {
    const others = [1, 2, 3, 4, 5].map((i) => at(`other-${i}`, i));
    expect(companyAt([at('me', 0, false, company)], 'me')).toBe(1);
    expect(companyAt([at('me', 0, false, company), ...others.slice(0, 2)], 'me')).toBeCloseTo(0.92);
    expect(companyAt([at('me', 0, false, company), ...others], 'me')).toBeCloseTo(0.84);
    // For the one beside them too, and for nobody without the rod.
    expect(companyAt([at('holder', 0, false, company), ...others], 'other-1')).toBeCloseTo(0.84);
    expect(companyAt([at('me', 0), ...others], 'me')).toBe(1);
    // Somebody who only stands there is no company, nor is one far off, nor two such rods more.
    expect(companyAt([at('me', 0, false, company), at('idle', 1, true)], 'me')).toBe(1);
    expect(companyAt([at('me', 0, false, company), at('far', 30)], 'me')).toBe(1);
    const two = [at('me', 0, false, company), at('you', 1, false, company)];
    expect(companyAt(two, 'me')).toBeCloseTo(0.96);
  });
});

describe('two waters', () => {
  const walk = {
    waterAt: (x: number) =>
      x < 20
        ? { area: 'coral-steps' as const, habitat: 'one' }
        : { area: 'coral-steps' as const, habitat: x < 40 ? 'two' : 'three' },
    poolAt: (x: number) => (x > 40 ? ({ dreamt: true } as never) : undefined),
  };

  it('finds the ordinary waters near by, and none from a water that is something else now', () => {
    const here = { area: 'coral-steps', habitat: 'one' };
    expect(watersNear(walk, { x: 0, z: 0 }, here, 48)).toEqual(['two']);
    expect(watersNear(walk, { x: 0, z: 0 }, here, 12)).toEqual([]);
    expect(watersNear(walk, { x: 0, z: 0 }, { ...here, habitat: 'frozen' }, 48)).toEqual([]);
    expect(watersNear(walk, { x: 0, z: 0 }, { ...here, liquid: 'lava' }, 48)).toEqual([]);
  });
});
