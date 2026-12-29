import { Client, type Room } from '@colyseus/sdk';
import { LOOKS, SOCIAL } from '@fishly/content';
import { type ChatMessage, CLOSE_REPLACED, ROOM, ROOM_NAME } from '@fishly/shared';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { acceptFriend, askFriend, listFriends } from '../db/friends.ts';
import { players } from '../db/schema.ts';
import { type Browser, OWNER, TestOwner } from '../owner/testOwner.ts';
import { until } from '../room/testPages.ts';
import { ACCOUNT_PATH, type Me } from './accountRoutes.ts';

/** Choosing, making and deleting characters, as the page asks for it (task 5.130). */
const world = new TestOwner();
beforeAll(() => world.open(() => ({ devTools: false })), 60_000);
afterAll(() => world.close());

type Known = Extract<Me, { setUp: true }>;
const meOf = async (page: Browser) => (await page.request(`${ACCOUNT_PATH}/me`)).data as Known;
const post = (page: Browser, path: string, body: object) =>
  page.request(`${ACCOUNT_PATH}/${path}`, body);
const problem = ({ data }: { data: unknown }) => (data as { problem?: string }).problem;
const look = (page: Browser) => post(page, 'look', { look: LOOKS.starting });

/** Somebody with two characters, the second of whom is played. */
async function two(word: string) {
  const page = world.browser();
  await page.signIn(`${word.toLowerCase()}@example.test`);
  await page.setUp(`${word}_One`);
  await look(page);
  const { data } = await post(page, 'character', { name: `${word}_Two` });
  await look(page);
  const [one] = (await meOf(page)).characters;
  return { page, one: one?.id ?? '', two: (data as { id: string }).id };
}

async function join(page: Browser) {
  const room: Room = await new Client(world.game.endpoint, {
    headers: { cookie: page.cookie() },
  }).joinOrCreate(ROOM_NAME, {});
  const seen = {
    room,
    closed: undefined as number | undefined,
    said: [] as string[],
    problems: [] as string[],
  };
  room.reconnection.enabled = false;
  room.onMessage('*', () => {});
  room.onMessage(ROOM.chat, (message: ChatMessage) => {
    if (message.type === 'line') seen.said.push(message.line.text);
    if (message.type === 'refused') seen.problems.push(message.problem);
  });
  room.onLeave((code) => {
    seen.closed = code;
  });
  await until(() => room.state?.players?.size > 0, 'the room');
  return seen;
}
const nameIn = ({ room }: Awaited<ReturnType<typeof join>>): string =>
  room.state.players.get(room.sessionId)?.name ?? '';

describe('who is played', () => {
  it('is chosen, and is who sits down in the room', async () => {
    const { page, one, two: second } = await two('Chooser');
    expect(await meOf(page)).toMatchObject({ playing: second, name: 'Chooser_Two' });
    expect((await post(page, 'choose', { id: one })).status).toBe(200);
    expect(await meOf(page)).toMatchObject({ playing: one, name: 'Chooser_One' });
    const seated = await join(page);
    expect(nameIn(seated)).toBe('Chooser_One');
    await seated.room.leave();
  });

  it('is one at a time: another choice closes the page of the first', async () => {
    const { page, one } = await two('Switcher');
    const first = await join(page);
    await post(page, 'choose', { id: one });
    await until(() => first.closed !== undefined, 'the page to close');
    expect(first.closed).toBe(CLOSE_REPLACED);
    const next = await join(page);
    expect(nameIn(next)).toBe('Switcher_One');
    expect(next.closed).toBeUndefined();
    await next.room.leave();
  });

  it('can only be one’s own, and not from another site', async () => {
    const [me, other] = [await two('Thief'), await two('Victim')];
    for (const id of [other.one, 'x', 7, undefined]) {
      expect(problem(await post(me.page, 'choose', { id }))).toBe('gone');
      expect(problem(await post(me.page, 'character/leave', { id, name: 'Victim_One' }))).toBe(
        'gone',
      );
      await post(me.page, 'character/stay', { id });
    }
    const elsewhere = { origin: 'https://elsewhere.example' };
    for (const path of ['choose', 'character', 'character/leave', 'character/stay']) {
      const { status } = await me.page.request(
        `${ACCOUNT_PATH}/${path}`,
        { id: me.one },
        elsewhere,
      );
      expect(status, path).toBe(403);
      expect((await world.browser().request(`${ACCOUNT_PATH}/${path}`, {})).status, path).toBe(401);
    }
  });

  it('is told to friends, who have one friend and not two', async () => {
    const [me, friend] = [await two('Known'), await two('Knower')];
    const { db } = world.game.database;
    await askFriend(db, me.two, friend.two, SOCIAL.friends);
    const [ask] = await listFriends(db, friend.two, SOCIAL.friends);
    await acceptFriend(db, ask?.id ?? '', friend.two, SOCIAL.friends);
    const seated = await join(friend.page);
    let names: string[] = [];
    seated.room.onMessage(
      ROOM.people,
      (message: { type: string; friends?: { name: string }[] }) => {
        if (message.type === 'people') names = (message.friends ?? []).map(({ name }) => name);
      },
    );
    seated.room.send(ROOM.people, { type: 'look' });
    await until(() => names[0] === 'Known_Two', 'the friend');
    await post(me.page, 'choose', { id: me.one });
    await until(() => names[0] === 'Known_One', 'the other name');
    expect(names).toHaveLength(1);
    await seated.room.leave();
  });
});

describe('another character', () => {
  it('needs a proper name and a place, and makes its look before it plays', async () => {
    const page = world.browser();
    await page.signIn('more@example.test');
    expect(problem(await post(page, 'character', { name: 'Too_Early' }))).toBe('not-set-up');
    await page.setUp('More_One');
    await look(page);
    expect(problem(await post(page, 'character', { name: 'a' }))).toBe('length');
    expect(problem(await post(page, 'character', { name: 'MORE_one' }))).toBe('taken');
    expect((await post(page, 'character', { name: 'More_Two' })).status).toBe(200);
    expect(await meOf(page)).toMatchObject({ name: 'More_Two', look: null });
    await expect(join(page)).rejects.toMatchObject({ code: 403 });
    expect((await look(page)).status).toBe(200);
    expect((await post(page, 'character', { name: 'More_Three' })).status).toBe(200);
    expect(problem(await post(page, 'character', { name: 'More_Four' }))).toBe('most');
    // The age is not asked again, and cannot be answered again.
    expect(problem(await page.setUp('More_Five'))).toBe('set-up');
  });
});

describe('deleting one', () => {
  it('stays signed in, closes its page, and plays nobody until somebody is chosen', async () => {
    const { page, one, two: second } = await two('Going');
    const seated = await join(page);
    expect(problem(await post(page, 'character/leave', { id: second, name: 'Going_One' }))).toBe(
      'typed',
    );
    expect(seated.closed).toBeUndefined();
    const asked = await post(page, 'character/leave', { id: second, name: 'going_two' });
    const { leaves } = asked.data as { leaves: string };
    await until(() => seated.closed !== undefined, 'the page to close');
    const me = await meOf(page);
    expect(me).toMatchObject({ signedIn: true, playing: null, leaves: null });
    expect(me.characters.map((each) => each.leaves)).toEqual([null, leaves]);
    await expect(join(page)).rejects.toMatchObject({ code: 403 });
    expect(problem(await post(page, 'choose', { id: second }))).toBe('gone');
    await post(page, 'character/stay', { id: second });
    expect(await meOf(page)).toMatchObject({ playing: second });
    await post(page, 'choose', { id: one });
    await (await join(page)).room.leave();
  });
});

describe('what the owner says of one', () => {
  it('mutes and bans the others too', async () => {
    const owner = world.browser();
    await owner.signIn(OWNER);
    const { page, one, two: second } = await two('Rowdy');
    const reports: string[] = [];
    const give = { do: 'give', playerId: second, why: 'rude', said: '', reports } as const;
    expect(await owner.do({ ...give, kind: 'mute', hours: 5 })).toBe('done');
    await post(page, 'choose', { id: one });
    const seated = await join(page);
    await until(() => {
      if (seated.problems.length === 0) seated.room.send(ROOM.chat, { type: 'say', text: 'Hello' });
      return seated.problems.includes('muted');
    }, 'the mute');
    // Said of the one that is not played, it reaches the page of the one that is.
    expect(await owner.do({ ...give, kind: 'ban', typed: 'Rowdy_Two' })).toBe('done');
    await until(() => seated.closed !== undefined, 'the page to close');
    for (const id of [one, second]) {
      await post(page, 'choose', { id });
      await expect(join(page)).rejects.toThrow(/"held"/);
    }
    expect(problem(await post(page, 'character', { name: 'Rowdy_New' }))).toBe('held');
    expect(problem(await post(page, 'name', { name: 'Rowdy_New' }))).toBe('held');
    const file = await owner.ask({ ask: 'player', id: one });
    expect(file).toMatchObject({ others: [{ playerId: second, name: 'Rowdy_Two' }] });
    expect(file.given.map(({ kind }) => kind).sort()).toEqual(['ban', 'mute']);
    const { db } = world.game.database;
    expect(await db.$count(players, eq(players.id, second))).toBe(1);
  });
});
