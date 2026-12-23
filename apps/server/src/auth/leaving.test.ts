import { Client, type Room } from '@colyseus/sdk';
import { LOOKS } from '@fishly/content';
import { ROOM_NAME } from '@fishly/shared';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { players } from '../db/schema.ts';
import { TestOwner } from '../owner/testOwner.ts';
import { until } from '../room/testPages.ts';
import { ACCOUNT_PATH, type Me } from './accountRoutes.ts';

/** Leaving for good and getting one's data, as the page asks for them (task 5.39). */
const world = new TestOwner();
beforeAll(() => world.open(() => ({ devTools: false })), 60_000);
afterAll(() => world.close());

async function player(email: string, name: string) {
  const page = world.browser();
  await page.signIn(email);
  await page.setUp(name);
  await page.request(`${ACCOUNT_PATH}/look`, { look: LOOKS.starting });
  return page;
}
const join = (cookie: string): Promise<Room> =>
  new Client(world.game.endpoint, { headers: { cookie } }).joinOrCreate(ROOM_NAME, {});

describe('leaving for good', () => {
  it('takes the name, closes the page that plays, and keeps the door shut until it is taken back', async () => {
    const page = await player('goer@example.test', 'Goer_One');
    const other = world.browser();
    await other.signIn('goer@example.test');
    const room = await join(page.cookie());
    room.onMessage('*', () => {});
    room.reconnection.enabled = false;
    let closed = false;
    room.onLeave(() => {
      closed = true;
    });

    const leave = (name?: string) => page.request(`${ACCOUNT_PATH}/leave`, { name });
    expect(await leave()).toMatchObject({ status: 409, data: { problem: 'typed' } });
    expect(await leave('Goer_Two')).toMatchObject({ status: 409, data: { problem: 'typed' } });
    const elsewhere = await page.request(
      `${ACCOUNT_PATH}/leave`,
      { name: 'Goer_One' },
      { origin: 'https://elsewhere.example' },
    );
    expect(elsewhere.status).toBe(403);
    expect(closed).toBe(false);

    const asked = await leave('goer_one');
    expect(asked.status).toBe(200);
    const { leaves } = asked.data as { leaves: string };
    await until(() => closed, 'the page to close');
    for (const one of [page, other]) {
      expect((await one.request(`${ACCOUNT_PATH}/me`)).data).toMatchObject({ signedIn: false });
    }

    // Signed in again they are told, and nothing else opens.
    await page.signIn('goer@example.test');
    const me = (await page.request(`${ACCOUNT_PATH}/me`)).data as Me;
    expect(me).toMatchObject({ signedIn: true, setUp: true, leaves });
    await expect(join(page.cookie())).rejects.toMatchObject({ code: 403 });
    expect((await page.request(`${ACCOUNT_PATH}/data`)).status).toBe(200);

    expect((await page.request(`${ACCOUNT_PATH}/stay`, {})).status).toBe(200);
    expect((await page.request(`${ACCOUNT_PATH}/me`)).data).toMatchObject({ leaves: null });
    await (await join(page.cookie())).leave();
  });

  it('opens nobody to visitors who is about to go', async () => {
    const page = await player('shut@example.test', 'Shut_Hall');
    const { db } = world.game.database;
    const [row] = await db.select().from(players).where(eq(players.name, 'Shut_Hall'));
    expect((await world.game.store.load(row?.id ?? '')).hall.open).toBe(true);
    await page.request(`${ACCOUNT_PATH}/leave`, { name: 'Shut_Hall' });
    expect((await world.game.store.load(row?.id ?? '')).hall.open).toBe(false);
  });
});

describe('one’s own data', () => {
  it('comes as a file to read, or as data, to whoever is signed in and nobody else', async () => {
    expect((await world.browser().request(`${ACCOUNT_PATH}/data`)).status).toBe(401);
    const page = await player('reader@example.test', 'Reader_One');
    const text = await page.request(`${ACCOUNT_PATH}/data`);
    expect(text.headers.get('content-type')).toContain('text/plain');
    expect(text.headers.get('content-disposition')).toMatch(
      /^attachment; filename="fishly-[\d-]+\.txt"$/,
    );
    expect(text.headers.get('cache-control')).toBe('no-store');
    expect(text.text).toContain('email: reader@example.test');
    expect(text.text).toContain('name: Reader_One');
    const data = await page.request(`${ACCOUNT_PATH}/data?as=data`);
    expect(data.data).toMatchObject({ held: expect.any(Array) });
    for (let i = 0; i < 4; i++) await page.request(`${ACCOUNT_PATH}/data`);
    expect((await page.request(`${ACCOUNT_PATH}/data`)).status).toBe(429);
  });

  it('is there for somebody who has only signed in', async () => {
    const page = world.browser();
    await page.signIn('half@example.test');
    const { text, status } = await page.request(`${ACCOUNT_PATH}/data`);
    expect(status).toBe(200);
    expect(text).toContain('half@example.test');
    expect((await page.request(`${ACCOUNT_PATH}/leave`, { name: '' })).status).toBe(409);
  });
});
