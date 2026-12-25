import { JOBS, TOWNS, TOWNSFOLK } from '@fishly/content';
import { dayOf, type HungJob, type Job, type LetterView, ROOM, tagOf } from '@fishly/shared';
import { and, eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { audit } from '../db/audit.ts';
import { keepFavours, loadJobs, takeJob } from '../db/jobs.ts';
import {
  keepWelcome,
  leaveLetter,
  letterRows,
  lettersOf,
  openLetter,
  recallLetter,
  takePresents,
} from '../db/letters.ts';
import { Refused } from '../db/moving.ts';
import { items, jobs, ledger, letterReads, players } from '../db/schema.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** The boards of jobs, favours and mailboxes, through a real room and a database in memory. */
const game = new TestPages();
beforeAll(() => game.open(), 30_000);
afterAll(() => game.close());

const [quay, steps] = TOWNS;
if (!quay || !steps) throw new Error('No towns');
const ENOUGH_XP = 5_000;
const today = () => dayOf(Date.now());

type Mine = { type: 'mine'; jobs: Job[]; favours: Job[] };
type Board = { type: 'board'; jobs: HungJob[] };
const mine = (page: Page) => page.last<Mine>(ROOM.jobs, 'mine');
const saved = (page: Page) => page.seat.saving;

const personOf = (person: string) => {
  const found = TOWNSFOLK.people.find(({ id }) => id === person);
  if (!found) throw new Error(person);
  return found;
};

const job = (change: Partial<Job>): Job => ({
  day: today(),
  town: 'lanternquay',
  slot: 0,
  tag: 'lq-water',
  about: 'lanternquay/harbour',
  goal: 1,
  count: 0,
  coins: 40,
  xp: 50,
  ...change,
});

describe('a board of jobs', () => {
  it('hangs there for whoever stands before it, and gives five at the most', async () => {
    await game.player('jobs-player-a', 'Alder', { xp: ENOUGH_XP });
    const page = await game.join('jobs-player-a');
    page.stand(0, 20);
    expect(await page.ask(ROOM.jobs, { type: 'look', at: quay.id }, 'refused')).toMatchObject({
      problem: 'away',
    });
    page.stand(quay.board.x, quay.board.z + 1);
    const board = await page.ask<Board>(ROOM.jobs, { type: 'look', at: quay.id }, 'board');
    expect(board.jobs).toHaveLength(8);
    const open = board.jobs.filter(({ lacks }) => !lacks);
    expect(open.length).toBeGreaterThanOrEqual(5);
    for (const { day, slot } of open.slice(0, 5)) {
      page.room.send(ROOM.jobs, { type: 'take', at: quay.id, day, slot });
    }
    await until(() => mine(page)?.jobs.length === 5, 'five in hand');
    const other = board.jobs.find(({ slot }) => !open.slice(0, 5).some((one) => one.slot === slot));
    const take = { type: 'take', at: quay.id, day: other?.day, slot: other?.slot };
    expect(await page.ask(ROOM.jobs, take, 'refused')).toMatchObject({ problem: 'hands' });
    // One goes back, and hangs there again.
    const [first] = mine(page)?.jobs ?? [];
    await page.ask(ROOM.jobs, { type: 'drop', ...first }, 'mine');
    expect(mine(page)?.jobs).toHaveLength(4);
    await saved(page);
    expect((await loadJobs(game.database.db, page.playerId)).open).toHaveLength(4);
    await page.leave();
  });

  it('will not give a job to somebody without what it takes', async () => {
    const id = await game.player('jobs-player-b', 'Birch', { xp: ENOUGH_XP });
    const page = await game.join('jobs-player-b');
    page.stand(quay.board.x, quay.board.z + 1);
    const board = await page.ask<Board>(ROOM.jobs, { type: 'look', at: quay.id }, 'board');
    const locked = board.jobs.find(({ lacks }) => lacks);
    if (locked) {
      const take = { type: 'take', at: quay.id, day: locked.day, slot: locked.slot };
      expect(await page.ask(ROOM.jobs, take, 'refused')).toMatchObject({ problem: 'lacks' });
    }
    // Nor yesterday's.
    const old = { type: 'take', at: quay.id, day: today() - 1, slot: 0 };
    expect(await page.ask(ROOM.jobs, old, 'refused')).toMatchObject({ problem: 'gone' });
    expect(await game.database.db.$count(jobs, eq(jobs.playerId, id))).toBe(0);
    await page.leave();
  });

  it('says what it takes to go below the Sunken Choir, and counts a song that one was there for', async () => {
    const choir = TOWNS.find(({ id }) => id === 'sunken-choir');
    if (!choir) throw new Error('No Choir');
    await game.player('jobs-player-choir', 'Reed', { xp: 60_000_000 });
    const page = await game.join('jobs-player-choir');
    const hung = [
      job({ town: choir.id, slot: 0, tag: 'ch-song', about: '' }),
      job({ town: choir.id, slot: 1, tag: 'ch-lamp', about: '' }),
    ];
    const { boards } = (page.server as unknown as { jobs: { boards: Map<string, object> } }).jobs;
    const before = boards.get(choir.id);
    boards.set(choir.id, { day: today(), jobs: hung });
    page.stand(choir.board.x, choir.board.z + 1);
    const look = { type: 'look', at: choir.id };
    const lacks = async () =>
      (await page.ask<Board>(ROOM.jobs, look, 'board')).jobs.map((one) => one.lacks?.lacks);
    const take = (slot: number) => ({ type: 'take', at: choir.id, day: today(), slot });
    expect(await lacks()).toEqual(['suit', 'brass']);
    expect(await page.ask(ROOM.jobs, take(0), 'refused')).toMatchObject({ problem: 'lacks' });

    const bag = page.seat.bag as unknown as { ownsMade: (kind: string, id: string) => boolean };
    bag.ownsMade = (kind, id) => kind === 'key' && id === 'canvas-suit';
    expect(await lacks()).toEqual([undefined, 'brass']);
    page.room.send(ROOM.jobs, take(0));
    await until(() => mine(page)?.jobs.length === 1, 'the song in hand');
    const { quest } = page.server as unknown as { quest: (seat: object, event: object) => void };
    quest.call(page.server, page.seat, { type: 'songChanged', room: 'choir-nave' });
    await until(() => mine(page)?.jobs[0]?.count === 1, 'the song to count');
    if (before) boards.set(choir.id, before);
    else boards.delete(choir.id);
    await page.leave();
  });

  it('pays once, at any board, for fish handed over and for parcels at the right one', async () => {
    const id = await game.player('jobs-player-c', 'Cedar', { xp: ENOUGH_XP });
    const { db } = game.database;
    await takeJob(db, id, job({ slot: 1, tag: 'lq-gulls', about: 'dock-sprat', goal: 2 }));
    await takeJob(db, id, job({ slot: 2, tag: 'lq-parcel', about: steps.id }));
    await takeJob(db, id, job({ slot: 3, day: today() - 400 }));
    const page = await game.join('jobs-player-c');
    await until(() => mine(page)?.jobs.length === 3, 'three in hand');
    const hand = (slot: number, day = today()) => ({
      type: 'hand',
      at: steps.id,
      town: quay.id,
      day,
      slot,
    });
    page.stand(steps.board.x, steps.board.z + 1);
    expect(await page.ask(ROOM.jobs, hand(1), 'refused')).toMatchObject({ problem: 'fish' });
    expect(await page.ask(ROOM.jobs, hand(3, today() - 400), 'refused')).toMatchObject({
      problem: 'yet',
    });
    page.land();
    page.land();
    page.land();
    const before = page.seat.bag.coins;
    expect(await page.ask(ROOM.jobs, hand(1), 'done')).toMatchObject({ job: { coins: 40 } });
    expect(page.seat.bag.fishCount).toBe(1);
    expect(await page.ask(ROOM.jobs, hand(2), 'done')).toBeDefined();
    expect(page.seat.bag.coins).toBe(before + 80);
    // A second time there is nothing to hand in.
    expect(await page.ask(ROOM.jobs, hand(1), 'refused')).toMatchObject({ problem: 'gone' });
    await saved(page);
    const lines = await db.select().from(ledger).where(eq(ledger.playerId, id));
    expect(lines.map(({ reason }) => reason)).toEqual(['job', 'job']);
    expect(await audit(db)).toEqual([]);
    await page.leave();
  });

  it('counts what its player does, and keeps the count over a break', async () => {
    const id = await game.player('jobs-player-d', 'Dogwood', { xp: ENOUGH_XP });
    await takeJob(game.database.db, id, job({ tag: 'lq-letter', about: 'bascombe' }));
    await takeJob(game.database.db, id, job({ slot: 4, tag: 'lq-traps', about: null, goal: 5 }));
    const page = await game.join('jobs-player-d');
    const { server } = page as unknown as { server: { weekly: (seat: object, e: object) => void } };
    server.weekly(page.seat, { on: 'trapped', count: 3 });
    const { x, z } = personOf('bascombe');
    page.stand(x + 1, z);
    await page.ask(ROOM.quest, { type: 'greet', person: 'bascombe' }, 'quests').catch(() => {});
    await until(() => page.count(ROOM.jobs, 'ready') === 1, 'word that it is done');
    await saved(page);
    await page.leave();
    const again = await game.join('jobs-player-d');
    await until(() => mine(again) !== undefined, 'the jobs');
    expect(
      mine(again)
        ?.jobs.map(({ count }) => count)
        .sort(),
    ).toEqual([1, 3]);
    await again.leave();
  });
});

describe('favours', () => {
  it('come from people one has met, and pay the moment they are done', async () => {
    const id = await game.player('jobs-player-e', 'Elm', { xp: ENOUGH_XP });
    const page = await game.join('jobs-player-e');
    for (const person of ['petra', 'nell', 'pip']) {
      const { x, z } = personOf(person);
      page.stand(x + 1, z);
      page.room.send(ROOM.quest, { type: 'greet', person });
      await until(() => page.seat.quests.people.has(person), `meeting ${person}`);
    }
    await until(() => mine(page)?.favours.length === 3, 'three favours');
    await saved(page);
    const [one] = mine(page)?.favours ?? [];
    if (!one) throw new Error('None');
    // Finished here as the room would see it done.
    const { jobs: own } = page.server as unknown as {
      jobs: { pay: (seat: object, own: object, job: Job) => void; own: Map<string, object> };
    };
    own.pay(page.seat, own.own.get(page.id) ?? {}, one);
    await saved(page);
    const [line] = await game.database.db.select().from(ledger).where(eq(ledger.playerId, id));
    expect(line).toMatchObject({ reason: 'favour', change: one.coins });
    // There are no more of them today.
    await page.leave();
    const again = await game.join('jobs-player-e');
    await until(() => mine(again) !== undefined, 'the favours');
    expect(mine(again)?.favours).toHaveLength(2);
    expect(tagOf(JOBS, one)).toBeDefined();
    await again.leave();
  });

  it('are not dealt twice for one day, also when one is let go', async () => {
    const id = await game.player('jobs-player-f', 'Fir', { xp: ENOUGH_XP });
    const { db } = game.database;
    const favour = job({ town: 'favour', tag: 'fv-pip-clap', about: null });
    await keepFavours(db, id, [favour, { ...favour, slot: 1, tag: 'fv-nell-still' }]);
    const page = await game.join('jobs-player-f');
    await until(() => mine(page)?.favours.length === 2, 'two favours');
    await page.ask(ROOM.jobs, { type: 'drop', ...favour }, 'mine');
    await saved(page);
    expect((await loadJobs(db, id)).dealt).toBe(today());
    expect((await loadJobs(db, id)).open).toHaveLength(1);
    await page.leave();
  });
});

describe('letters', () => {
  const { mailbox } = quay;
  type Letters = { type: 'letters'; letters: LetterView[] };

  it('to everybody are one row, for those who were there, until opened, ended or taken back', async () => {
    const { db } = game.database;
    const old = await game.player('post-old', 'Oldest', {
      createdAt: new Date('2026-01-01T00:00:00Z'),
    });
    const young = await game.player('post-young', 'Youngest');
    const text = { title: 'Hello', lines: ['One.', 'Two.'], presents: [] };
    const before = new Date('2026-06-01T00:00:00Z');
    const early = (await leaveLetter(db, { ...text, to: { before } })) ?? 0;
    const ended = await leaveLetter(db, { ...text, to: {}, until: new Date(Date.now() - 1000) });
    const back = (await leaveLetter(db, { ...text, to: {} })) ?? 0;
    const ids = async (id: string) => (await lettersOf(db, id)).map((one) => one.id);
    expect(await ids(old)).toContain(early);
    expect(await ids(young)).not.toContain(early);
    expect(await ids(old)).not.toContain(ended);
    // What is in it is told only once it is opened.
    expect((await lettersOf(db, old)).find(({ id }) => id === early)?.lines).toBeUndefined();
    await openLetter(db, old, back);
    expect(await recallLetter(db, back)).toBe(true);
    expect(await recallLetter(db, back)).toBe(false);
    // Whoever opened it keeps it.
    expect(await ids(old)).toContain(back);
    expect(await ids(young)).not.toContain(back);
    await expect(openLetter(db, young, back)).rejects.toThrow(Refused);
    await expect(openLetter(db, young, early)).rejects.toThrow(Refused);
    expect(await db.$count(letterReads, eq(letterReads.letterId, early))).toBe(0);
    expect((await letterRows(db)).find(({ id }) => id === back)).toMatchObject({ opened: 1 });
  });

  it('are opened at a mailbox, and what comes with them is taken out once', async () => {
    const id = await game.player('post-player-a', 'Willow');
    const { db } = game.database;
    await leaveLetter(db, {
      to: { playerId: id },
      title: 'For you',
      lines: ['Sorry.'],
      presents: [
        { give: 'coins', coins: 100 },
        { give: 'bait', id: 'lugworm', count: 5 },
        { give: 'part', id: 'tarred-twine', count: 2 },
        { give: 'look', id: 'postcap' },
        { give: 'fish', id: 'dock-sprat', grams: 80, size: 'normal', shiny: true },
      ],
    });
    const page = await game.join('post-player-a');
    const flag = () => page.last<{ count: number }>(ROOM.post, 'waits')?.count ?? 0;
    // The welcome to somebody new may wait there as well.
    await until(() => flag() > 0, 'the flag');
    const waiting = flag();
    expect(await page.ask(ROOM.post, { type: 'look' }, 'refused')).toMatchObject({
      problem: 'away',
    });
    page.stand(mailbox.x, mailbox.z + 1);
    const { letters } = await page.ask<Letters>(ROOM.post, { type: 'look' }, 'letters');
    const [letter] = letters;
    expect(letter).toMatchObject({ title: 'For you', opened: false });
    expect(letter?.presents).toBeUndefined();
    const opened = await page.ask<Letters>(ROOM.post, { type: 'open', id: letter?.id }, 'letters');
    expect(opened.letters[0]?.presents).toHaveLength(5);
    // With a full bag all of it waits.
    const { capacity } = page.seat.bag;
    for (let i = 0; i < capacity; i++) page.land();
    const take = { type: 'take', id: letter?.id };
    expect(await page.ask(ROOM.post, take, 'refused')).toMatchObject({ problem: 'full' });
    await until(() => page.last<Letters>(ROOM.post, 'letters')?.letters[0]?.taken === false);
    page.seat.bag.release([...page.seat.bag.carried][0]?.id ?? '');
    const coins = page.seat.bag.coins;
    await page.ask(ROOM.post, take, 'taken');
    expect(page.seat.bag.coins).toBe(coins + 100);
    expect(page.seat.bag.baitCount('lugworm')).toBe(5);
    expect(page.seat.guildThings.has('postcap')).toBe(true);
    expect(page.seat.bag.carried.some(({ shiny }) => shiny)).toBe(true);
    await until(() => flag() === waiting - 1, 'one letter less');
    await saved(page);
    await expect(takePresents(db, id, letter?.id ?? 0, 30)).rejects.toThrow(Refused);
    const lines = await db.select().from(ledger).where(eq(ledger.playerId, id));
    expect(lines).toHaveLength(5);
    expect(lines.every(({ reason }) => reason.startsWith('letter '))).toBe(true);
    const shiny = and(eq(items.playerId, id), eq(items.shiny, true));
    expect(await db.$count(items, shiny)).toBe(1);
    expect(await audit(db)).toEqual([]);
    await page.leave();
  });

  it('welcome whoever comes new, and nobody who was here before', async () => {
    const { db } = game.database;
    await keepWelcome(db);
    await keepWelcome(db);
    const id = await game.player('post-new', 'Newt');
    const before = await game.player('post-before', 'Newton', {
      createdAt: new Date('2026-01-01T00:00:00Z'),
    });
    const has = async (one: string) =>
      (await lettersOf(db, one)).filter(({ title }) => title === 'Welcome ashore').length;
    expect(await has(id)).toBe(1);
    expect(await has(before)).toBe(0);
    await db.delete(players).where(eq(players.id, id));
  });
});
