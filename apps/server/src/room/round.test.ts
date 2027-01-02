import { JOBS, QUESTS, ROUND, TOWNS } from '@fishly/content';
import {
  newQuest,
  newRound,
  parcelPay,
  parcelsOf,
  ROOM,
  type RoundMessage,
  type RoundParcel,
  takeParcel,
  weekAt,
  writeRound,
} from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { audit } from '../db/audit.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** The parcel round and the rods of the town tales, through a real room and a database in memory. */
const game = new TestPages();
beforeAll(() => game.open(), 30_000);
afterAll(() => game.close());

const facts = { round: ROUND, towns: TOWNS, jobs: JOBS };
const ENOUGH = { xp: 5_000_000, visited: TOWNS.map(({ id }) => id) };

const standAt = (page: Page, town: string): void => {
  const mailbox = TOWNS.find(({ id }) => id === town)?.mailbox;
  if (!mailbox) throw new Error(town);
  page.stand(mailbox.x, mailbox.z);
};

const round = (page: Page) =>
  page.last<Extract<RoundMessage, { type: 'round' }>>(ROOM.round, 'round');

const refused = (page: Page, request: object) => page.ask(ROOM.round, request, 'refused');

describe('the parcel round', () => {
  it('is taken at one mailbox and paid at the other, once', async () => {
    const id = await game.player('round-player-a', 'Rowan', ENOUGH);
    const page = await game.join('round-player-a');
    await until(() => round(page) !== undefined, 'the round to be told');
    const { week } = weekAt(Date.now());
    const [parcel] = parcelsOf(facts, week);
    if (!parcel) throw new Error('No parcel');
    const take = { type: 'take', week, slot: parcel.slot };
    const deliver = { ...take, type: 'deliver' };
    page.stand(0, 20);
    expect(await refused(page, take)).toMatchObject({ problem: 'away' });
    standAt(page, parcel.from);
    expect(await refused(page, { ...take, week: week - 1 })).toMatchObject({ problem: 'gone' });
    page.room.send(ROOM.round, take);
    await until(() => round(page)?.hands.length === 1, 'a parcel in hand');
    expect(round(page)?.hands).toEqual([parcel]);
    expect(await refused(page, take)).toMatchObject({ problem: 'gone' });
    expect(await refused(page, deliver)).toMatchObject({ problem: 'away' });

    await page.seat.saving;
    const before = await game.store.load(id);
    standAt(page, parcel.to);
    const pay = parcelPay(facts, parcel);
    expect(await page.ask(ROOM.round, deliver, 'done')).toMatchObject(pay);
    expect(await refused(page, deliver)).toMatchObject({ problem: 'gone' });
    await page.seat.saving;
    const after = await game.store.load(id);
    expect(after.coins - before.coins).toBe(pay.coins);
    expect(after.xp - before.xp).toBe(pay.xp);
    standAt(page, parcel.from);
    expect(await refused(page, take)).toMatchObject({ problem: 'gone' });
    await page.leave();
    // It is known the next time.
    const again = await game.join('round-player-a');
    await until(() => round(again) !== undefined, 'the round to be told');
    const done = { week, slots: [parcel.slot] };
    expect(round(again)).toMatchObject({ delivered: 1, hands: [], done });
    expect(await audit(game.database.db)).toEqual([]);
  }, 60_000);

  it('never loses a parcel of another week', async () => {
    const id = await game.player('round-old', 'Sorrel', ENOUGH);
    const old: RoundParcel = {
      week: 7,
      slot: 1,
      from: 'coral-steps',
      to: 'lanternquay',
      thing: 'jam',
    };
    await game.store.setQuest(id, writeRound(takeParcel(newRound(), old)));
    const page = await game.join('round-old');
    await until(() => round(page)?.hands.length === 1, 'the old parcel');
    standAt(page, 'lanternquay');
    await page.ask(ROOM.round, { type: 'deliver', week: 7, slot: 1 }, 'done');
    await until(() => round(page)?.hands.length === 0, 'empty hands');
  }, 60_000);

  it('is not for whoever is new, or has not been there', async () => {
    const { week } = weekAt(Date.now());
    const take = { type: 'take', week, slot: 0 };
    await game.player('round-new', 'Clover');
    const fresh = await game.join('round-new');
    standAt(fresh, 'lanternquay');
    expect(await refused(fresh, take)).toMatchObject({ problem: 'level' });
    await game.player('round-far', 'Teasel', { ...ENOUGH, visited: ['lanternquay'] });
    const far = await game.join('round-far');
    standAt(far, 'lanternquay');
    expect(await refused(far, take)).toMatchObject({ problem: 'place' });
  }, 60_000);
});

describe('the rods that went from the trials to the tales', () => {
  const stepsOf = (id: string): number =>
    QUESTS.find((quest) => quest.id === id)?.steps.length ?? 0;
  const doneOf = (id: string) => ({ ...newQuest(id), step: stepsOf(id), done: true });

  it('are given to whoever finished the tale before it had one, and once', async () => {
    const id = await game.player('rod-owed-player', 'Yarrow', ENOUGH);
    await game.store.setQuest(id, doneOf('the-one-who-is-not-there'));
    const page = await game.join('rod-owed-player');
    expect(page.seat.bag.owns('borrowed-reed-rod')).toBe(true);
    await page.seat.saving;
    await page.leave();
    const again = await game.join('rod-owed-player');
    await again.seat.saving;
    const { rods } = await game.store.load(id);
    expect(rods.filter((rod) => rod === 'borrowed-reed-rod')).toHaveLength(1);
  }, 60_000);

  it('stay with whoever has one from a trial, who is paid for the tale all the same', async () => {
    const id = await game.player('rod-had-player', 'Bryony', ENOUGH);
    await game.store.pay(id, { coins: 0, xp: 0, rod: 'latelight-rod' }, 'test');
    await game.store.setQuest(id, doneOf('hands-in-your-pockets'));
    await game.store.setQuest(id, { ...newQuest('one-notch'), step: stepsOf('one-notch') - 1 });
    const before = await game.store.load(id);
    const page = await game.join('rod-had-player');
    page.stand(41.4, 3);
    await page.ask(ROOM.quest, { type: 'tell', quest: 'one-notch' }, 'quests');
    await page.seat.saving;
    const after = await game.store.load(id);
    expect(after.quests.find(({ quest }) => quest === 'one-notch')?.done).toBe(true);
    const tale = QUESTS.find(({ id: one }) => one === 'one-notch');
    expect(after.coins - before.coins).toBe(tale?.prize.coins);
    expect(after.rods.filter((rod) => rod === 'latelight-rod')).toHaveLength(1);
  }, 60_000);

  it('are not given for the trial alone', async () => {
    const id = await game.player('rod-trial-player', 'Tansy', ENOUGH);
    await game.store.setQuest(id, doneOf('hands-in-your-pockets'));
    const page = await game.join('rod-trial-player');
    expect(page.seat.bag.owns('latelight-rod')).toBe(false);
  }, 60_000);
});
