import { AQUARIUM, FISH, LOOKS } from '@fishly/content';
import {
  type HallMessage,
  type HallProblem,
  type HallView,
  type PieceSpot,
  ROOM,
  type WardrobeAnswer,
} from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type Page, TestPages, until } from './testPages.ts';

/** Furniture in the aquarium halls and what the wardrobe sells, through a real room and a real database. */
const pages = new TestPages();
beforeAll(() => pages.open(), 30_000);
afterAll(() => pages.close());

const HALL = { x: 0, z: -2000 };
/** Comes to the sea with so many coins, at a level that opens the halls. */
async function join(key: string, coins = 1_000_000): Promise<Page> {
  await pages.player(key, key);
  const page = await pages.join(key);
  page.room.send(ROOM.clock, { give: { level: 20, coins } });
  await until(() => page.seat.bag.coins >= coins, 'the coins');
  return page;
}
const viewOf = (page: Page): HallView => {
  const last = page.last<Extract<HallMessage, { type: 'hall' }>>(ROOM.hall, 'hall');
  if (!last) throw new Error('Not in a hall');
  return last.hall;
};
const problem = async (page: Page, request: object): Promise<HallProblem | undefined> => {
  const said = await page.ask<{ type: string; problem?: HallProblem }>(
    ROOM.hall,
    request,
    'refused',
    'hall',
  );
  return said.problem;
};
/** Buys a piece, and gives its id. */
const buy = async (page: Page, kind: string): Promise<string> => {
  const { id } = await page.ask<{ id: string }>(ROOM.hall, { type: 'buyPiece', kind }, 'bought');
  await until(() => viewOf(page).stored?.some((one) => one.id === id) === true, 'the piece');
  return id;
};
const set = (page: Page, id: string, at: PieceSpot, paint = 0) =>
  problem(page, { type: 'setPiece', id, paint, at });

/** Into their own hall, past the doors. */
async function home(key: string): Promise<Page> {
  const page = await join(key);
  page.stand(AQUARIUM.doors.x, AQUARIUM.doors.z);
  await page.ask(ROOM.hall, { type: 'enter' }, 'hall');
  return page;
}

describe('furniture', () => {
  it('is bought, stood somewhere, painted, put away, and there again after coming back', async () => {
    const page = await home('settler-of-halls');
    const coins = page.seat.bag.coins;
    const id = await buy(page, 'wing-chair');
    const price = AQUARIUM.pieces.kinds.find((one) => one.id === 'wing-chair')?.price ?? 0;
    expect(page.seat.bag.coins).toBe(coins - price);
    expect(await set(page, id, { x: 3, z: 1, turn: 3 }, 5)).toBeUndefined();
    expect(viewOf(page).pieces).toEqual([
      { id, kind: 'wing-chair', paint: 5, at: { x: 3, z: 1, turn: 3 } },
    ]);
    // Now it is in the way of whoever walks.
    expect(page.seat.hall.walk.fits(HALL.x + 3, HALL.z + 1)).toBe(false);
    const stool = await buy(page, 'keg-stool');
    await page.seat.saving;
    await page.leave();

    const again = await pages.join('settler-of-halls');
    again.stand(AQUARIUM.doors.x, AQUARIUM.doors.z);
    await again.ask(ROOM.hall, { type: 'enter' }, 'hall');
    expect(viewOf(again).pieces).toEqual([
      { id, kind: 'wing-chair', paint: 5, at: { x: 3, z: 1, turn: 3 } },
    ]);
    expect(viewOf(again).stored?.map((one) => one.id)).toEqual([stool]);
    expect(await problem(again, { type: 'stowPiece', id })).toBeUndefined();
    expect(viewOf(again).pieces).toEqual([]);
    expect(again.seat.hall.walk.fits(HALL.x + 3, HALL.z + 1)).toBe(true);
  });

  it('stays where it was for a page that lies', async () => {
    const page = await home('liar-of-halls');
    const id = await buy(page, 'mess-table');
    const put = (at: object, more: object = {}) =>
      page.room.send(ROOM.hall, { type: 'setPiece', id, paint: 0, at, ...more });
    // Nothing that is no request at all is even answered.
    const heard = page.heard[ROOM.hall]?.length;
    put({ x: Number.NaN, z: 0, turn: 0 });
    put({ x: 1e9, z: 0, turn: 0 });
    put({ x: '3', z: 0, turn: 0 });
    put({ x: 3, z: 0, turn: 0 }, { paint: -1 });
    put({ x: 3, z: 0, turn: 0 }, { id: 'mine' });
    // Off the net, turned by something else, in a room that is still shut, or out in the dark.
    expect(await set(page, id, { x: 3.1, z: 1, turn: 0 })).toBe('outside');
    expect(page.heard[ROOM.hall]?.length).toBe((heard ?? 0) + 1);
    expect(await set(page, id, { x: 3, z: 1, turn: 9 })).toBe('outside');
    expect(await set(page, id, { x: -17, z: 0, turn: 0 })).toBe('outside');
    expect(await set(page, id, { x: 7.75, z: 0, turn: 0 })).toBe('outside');
    expect(await set(page, id, { x: 3, z: 1, turn: 0 }, 99)).toBe('unknown');
    // Into a tank, before a door, and with a piece that is somebody else's or nobody's.
    expect(await set(page, id, { x: -4.5, z: -4, turn: 0 })).toBe('taken');
    expect(await set(page, id, { x: 6.75, z: 0, turn: 0 })).toBe('way');
    expect(await set(page, crypto.randomUUID(), { x: 3, z: 1, turn: 0 })).toBe('unknown');
    expect(await problem(page, { type: 'buyPiece', kind: 'throne' })).toBe('unknown');
    expect(viewOf(page).pieces).toEqual([]);

    // Nor does anybody else move it, from in there or from their own hall.
    expect(await set(page, id, { x: 3, z: 1, turn: 0 })).toBeUndefined();
    const other = await home('meddler-of-halls');
    expect(await problem(other, { type: 'stowPiece', id })).toBe('unknown');
    // Nobody without the coins has one.
    const poor = await join('pauper-of-halls', 10);
    poor.stand(AQUARIUM.doors.x, AQUARIUM.doors.z);
    await poor.ask(ROOM.hall, { type: 'enter' }, 'hall');
    expect(await problem(poor, { type: 'buyPiece', kind: 'keg-stool' })).toBe('coins');
  });

  it('is sat on by a visitor, is not taken from under them, and never stands on anybody', async () => {
    const host = await home('host-of-halls');
    const id = await buy(host, 'settle');
    const table = await buy(host, 'mess-table');
    expect(await set(host, id, { x: 3, z: 1, turn: 0 })).toBeUndefined();
    host.land();
    await problem(host, {
      type: 'put',
      tankId: 'first-light',
      itemId: host.seat.bag.view().fish[0]?.id,
    });

    const guest = await join('guest-of-halls');
    guest.stand(AQUARIUM.doors.x, AQUARIUM.doors.z);
    const { halls } = await guest.ask<Extract<HallMessage, { type: 'halls' }>>(
      ROOM.hall,
      { type: 'halls', name: 'host-of-halls' },
      'halls',
    );
    await guest.ask(ROOM.hall, { type: 'visit', ref: halls[0]?.ref }, 'hall');
    expect(viewOf(guest).pieces.map((one) => one.id)).toEqual([id]);
    expect(viewOf(guest).stored).toBeUndefined();

    const pose = (page: Page): string =>
      (page.server.state as { players: Map<string, { pose: string }> }).players.get(page.id)
        ?.pose ?? '';
    guest.stand(HALL.x + 3, HALL.z + 2);
    guest.room.send(ROOM.act, { type: 'emote', id: 'sit' });
    await until(() => pose(guest).startsWith(`sit:piece-${id}-`), 'the guest to sit');
    expect(await problem(host, { type: 'stowPiece', id })).toBe('sat');
    expect(await set(host, id, { x: 3, z: 2, turn: 0 })).toBe('sat');
    // The next one takes another seat of the three.
    host.stand(HALL.x + 3, HALL.z + 2);
    host.room.send(ROOM.act, { type: 'emote', id: 'sit' });
    await until(() => pose(host).startsWith(`sit:piece-${id}-`), 'the host to sit');
    expect(pose(host)).not.toBe(pose(guest));
    // Nothing is put down on the guest.
    expect(await set(host, table, { x: 3, z: 2.25, turn: 0 })).toBe('stood');

    guest.room.send(ROOM.act, { type: 'stop' });
    await until(() => pose(guest) === '', 'the guest to get up');
    expect(await problem(host, { type: 'stowPiece', id })).toBeUndefined();
    expect(pose(host)).toBe('');
    await until(() => viewOf(guest).pieces.length === 0, 'the guest to see it go');
  });

  it('shows a cast of a fish out of the book on the wall, and gives a prize to nobody yet', async () => {
    const page = await home('hanger-of-halls');
    const id = await buy(page, 'trophy-board');
    const chair = await buy(page, 'wing-chair');
    const at = { x: 4.5, z: -5.75, turn: 0 };
    expect(await set(page, id, at)).toBeUndefined();
    expect(await problem(page, { type: 'mount', id, fishId: 'last-years-snow' })).toBe('unknown');
    page.land();
    const caught = page.seat.bag.view().fish[0];
    if (!caught) throw new Error('No fish');
    await until(() => page.seat.book.has(caught.fishId), 'the book');
    const fish = {
      id: caught.fishId,
      grams: page.seat.book.get(caught.fishId)?.heaviestGrams ?? 0,
    };
    expect(await problem(page, { type: 'mount', id, fishId: fish.id })).toBeUndefined();
    expect(await problem(page, { type: 'mount', id: chair, fishId: fish.id })).toBe('unknown');
    expect(viewOf(page).pieces[0]).toMatchObject({ id, at, fish });
    // The fish itself stays in the bag, and painting the board leaves the cast on it.
    expect(page.seat.bag.view().fish).toHaveLength(1);
    expect(await set(page, id, at, 3)).toBeUndefined();
    expect(await problem(page, { type: 'buyPiece', kind: 'last-page' })).toBe('unearned');
    await page.seat.saving;
    await page.leave();

    const again = await pages.join('hanger-of-halls');
    again.stand(AQUARIUM.doors.x, AQUARIUM.doors.z);
    await again.ask(ROOM.hall, { type: 'enter' }, 'hall');
    expect(viewOf(again).pieces[0]).toMatchObject({ id, paint: 3, fish });
    expect(await problem(again, { type: 'mount', id, fishId: null })).toBeUndefined();
    expect(viewOf(again).pieces[0]?.fish).toBeUndefined();
  });

  it('gives the last page to whoever has caught every fish, for nothing', async () => {
    const page = await home('reader-of-it-all');
    page.land();
    await until(() => page.seat.book.size > 0, 'the book');
    const [record] = page.seat.book.values();
    if (!record) throw new Error('No record');
    for (const { id } of FISH) page.seat.book.set(id, { ...record, fishId: id });
    const { coins } = page.seat.bag.view();
    expect(await problem(page, { type: 'buyPiece', kind: 'last-page' })).toBeUndefined();
    expect(page.seat.bag.view().coins).toBe(coins);
    expect(viewOf(page).stored?.map(({ kind }) => kind)).toContain('last-page');
  });

  it('is had only so often', async () => {
    const page = await home('hoarder-of-halls');
    const { hall } = page.seat;
    while (hall.offerPiece('keg-stool').ok) hall.addPiece('keg-stool');
    expect(await problem(page, { type: 'buyPiece', kind: 'keg-stool' })).toBe('plenty');
  });
});

describe('the wardrobe', () => {
  const [spot] = LOOKS.wardrobes;
  const ask = (page: Page, thing: string) =>
    page.ask<WardrobeAnswer>(ROOM.wardrobe, { type: 'buy', thing }, 'bought', 'refused');
  const wear = (page: Page, more: object) => {
    const before = page.heard[ROOM.look]?.length ?? 0;
    page.room.send(ROOM.look, { ...LOOKS.starting, ...more });
    return until(() => (page.heard[ROOM.look]?.length ?? 0) > before, 'an answer').then(
      () => page.heard[ROOM.look]?.at(-1) as unknown as { ok: boolean; problem?: string },
    );
  };

  it('sells a costume once, to whoever stands at it with the coins, and only then is it worn', async () => {
    const page = await join('dresser-of-halls');
    expect(await ask(page, 'haystack')).toMatchObject({ problem: 'away' });
    page.stand(spot?.x ?? 0, spot?.z ?? 0);
    expect(await wear(page, { costume: 'haystack' })).toMatchObject({ problem: 'unearned' });
    // Nor by asking for what is earned otherwise, or for nothing there is.
    for (const thing of ['lobster', 'crown', 'no-such'])
      expect(await ask(page, thing)).toMatchObject({ problem: 'unknown' });
    const { coins } = page.seat.bag;
    page.room.send(ROOM.wardrobe, { type: 'buy', thing: 'haystack' });
    expect(await ask(page, 'haystack')).toMatchObject({ type: 'bought' });
    await until(() => page.count(ROOM.wardrobe, 'refused') === 5, 'the second to be refused');
    expect(page.seat.bag.coins).toBe(coins - 40_000);
    expect(await wear(page, { costume: 'haystack' })).toMatchObject({ ok: true });
    const id = page.playerId;
    await page.seat.saving;
    await page.leave();
    const again = await pages.join('dresser-of-halls');
    expect(again.playerId).toBe(id);
    expect(again.seat.guildThings.has('haystack')).toBe(true);
    expect(again.seat.bag.coins).toBe(coins - 40_000);
    again.stand(spot?.x ?? 0, spot?.z ?? 0);
    expect(await ask(again, 'haystack')).toMatchObject({ problem: 'owned' });
  });

  it('stands at home as well, for its owner, with what is theirs and nothing for sale', async () => {
    const host = await home('presser-of-halls');
    const guest = await join('borrower-of-halls');
    // As those who signed in play: a stand-in may change anywhere.
    for (const page of [host, guest]) Object.assign(page.seat, { standIn: false });
    const id = await buy(host, 'clothes-press');
    expect(await set(host, id, { x: 3, z: 1, turn: 0 })).toBeUndefined();
    const before = { x: HALL.x + 3, z: HALL.z + 1.8 };
    // Somebody has to have a fish in it for others to be shown in.
    host.land();
    const itemId = host.seat.bag.view().fish[0]?.id;
    await problem(host, { type: 'put', tankId: 'first-light', itemId });

    host.stand(HALL.x + 3, HALL.z + 4);
    expect(await wear(host, { hat: 'straw' })).toMatchObject({ problem: 'away' });
    host.stand(before.x, before.z);
    expect(await wear(host, { hat: 'straw' })).toMatchObject({ ok: true });
    expect(await wear(host, { costume: 'haystack' })).toMatchObject({ problem: 'unearned' });
    expect(await ask(host, 'haystack')).toMatchObject({ problem: 'away' });

    // It is nobody else's, nor is it there for a guest.
    guest.stand(AQUARIUM.doors.x, AQUARIUM.doors.z);
    const { halls } = await guest.ask<Extract<HallMessage, { type: 'halls' }>>(
      ROOM.hall,
      { type: 'halls', name: 'presser-of-halls' },
      'halls',
    );
    await guest.ask(ROOM.hall, { type: 'visit', ref: halls[0]?.ref }, 'hall');
    guest.stand(before.x, before.z);
    expect(await wear(guest, { hat: 'straw' })).toMatchObject({ problem: 'away' });
  });

  it('sells nothing to whoever has too little', async () => {
    const page = await join('threadbare-of-halls', 2_999);
    page.stand(spot?.x ?? 0, spot?.z ?? 0);
    expect(await ask(page, 'paperbag')).toMatchObject({ problem: 'coins' });
    expect(page.seat.bag.coins).toBe(2_999);
  });
});
