import { connect } from 'node:net';
import { Client } from '@colyseus/sdk';
import { LOOKS } from '@fishly/content';
import { ROOM_NAME } from '@fishly/shared';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ACCOUNT_PATH } from './auth/accountRoutes.ts';
import { AUTH_PATH } from './auth/auth.ts';
import { ErrorLog } from './db/ErrorLog.ts';
import { give } from './db/moderation.ts';
import { authUser, players } from './db/schema.ts';
import { ERRORS_PATH } from './errorRoutes.ts';
import { PAGE, TestOwner } from './owner/testOwner.ts';

/**
 * What anybody on the web can send to the public server, signed in or not
 * (task 5.38, `docs/security.md`). Each test was first seen to fail.
 */
const world = new TestOwner();
beforeAll(() => world.open((db) => ({ devTools: false, errors: new ErrorLog(db) })), 60_000);
afterAll(() => world.close());

const post = (path: string, body: string, headers: Record<string, string> = {}) =>
  fetch(`${world.game.endpoint}${path}`, {
    method: 'POST',
    headers: { origin: PAGE, 'content-type': 'application/json', ...headers },
    body,
  });
const SEAT = `/matchmake/joinOrCreate/${ROOM_NAME}`;

async function player(email: string, name: string) {
  const page = world.browser();
  await page.signIn(email);
  expect((await page.setUp(name)).status).toBe(200);
  await page.request(`${ACCOUNT_PATH}/look`, { look: LOOKS.starting });
  const { db } = world.game.database;
  const [row] = await db.select().from(players).where(eq(players.name, name));
  return { page, id: row?.id ?? '' };
}

describe('the account', () => {
  it('is set up once: the first name is no way round the wait for another', async () => {
    const { page } = await player('twice@example.test', 'First_Name');
    const again = await page.setUp('Second_Name');
    expect(again).toMatchObject({ status: 409, data: { problem: 'set-up' } });
    expect((await page.request(`${ACCOUNT_PATH}/me`)).data).toMatchObject({ name: 'First_Name' });
  });

  it('is not renamed, nor forgotten, through the first screen by somebody who is banned', async () => {
    const { page, id } = await player('banned@example.test', 'Rude_No_More');
    const { db } = world.game.database;
    await give(db, 'owner', {
      do: 'give',
      id: crypto.randomUUID(),
      playerId: id,
      kind: 'ban',
      why: 'rude',
      said: '',
      reports: [],
      typed: 'Rude_No_More',
    });
    expect((await page.setUp('Back_Again')).status).toBe(409);
    const young = { birthDate: '2024-01-01', name: 'Back_Again' };
    expect((await page.request(`${ACCOUNT_PATH}/setup`, young)).status).toBe(409);
    expect((await page.request(`${ACCOUNT_PATH}/me`)).data).toMatchObject({ setUp: true });
  });

  it('gives the one free change of name once, however fast it is asked for', async () => {
    const { page } = await player('quick@example.test', 'Quick_One');
    const names = ['Quick_Two', 'Quick_Three', 'Quick_Four', 'Quick_Five'];
    const all = await Promise.all(
      names.map((name) => page.request(`${ACCOUNT_PATH}/name`, { name })),
    );
    expect(all.filter(({ status }) => status === 200)).toHaveLength(1);
  });

  it('says nothing of the server when what was sent is no JSON', async () => {
    const answer = await post(`${ACCOUNT_PATH}/name`, '{"name":');
    expect(answer.status).toBe(400);
    expect(await answer.text()).not.toMatch(/node_modules| at |SyntaxError/);
  });
});

describe('sign-in', () => {
  it('sends an address only so many codes', async () => {
    const send = () =>
      post(
        `${AUTH_PATH}/email-otp/send-verification-otp`,
        JSON.stringify({ email: 'Flooded@example.test', type: 'sign-in' }),
      );
    const answers: number[] = [];
    for (let i = 0; i < 12; i++) answers.push((await send()).status);
    expect(answers[0]).toBe(200);
    expect(answers.at(-1)).toBe(429);
    expect(answers.filter((status) => status === 200).length).toBeLessThanOrEqual(5);
  });

  it('answers only what the game asks of it', async () => {
    const page = world.browser();
    await page.signIn('closed@example.test');
    // Neither a name nor a picture is kept of anybody, whoever sends one.
    await page.request(`${AUTH_PATH}/update-user`, {
      name: 'A Real Name',
      image: 'https://example.test/face.png',
    });
    const { db } = world.game.database;
    const [user] = await db
      .select()
      .from(authUser)
      .where(eq(authUser.email, 'closed@example.test'));
    expect(user).toMatchObject({ name: 'player', image: null });
    for (const path of [
      'update-user',
      'link-social',
      'unlink-account',
      'change-email',
      'delete-user',
      'email-otp/check-verification-otp',
      'email-otp/request-password-reset',
      'email-otp/reset-password',
      'email-otp/verify-email',
      'sign-in/email',
      'sign-up/email',
    ]) {
      expect((await page.request(`${AUTH_PATH}/${path}`, {})).status, path).toBe(404);
    }
    expect((await page.request(`${AUTH_PATH}/get-session`)).status).toBe(200);
  });
});

describe('the server', () => {
  it('reads no more than a little of anything', async () => {
    const large = JSON.stringify({ look: 'x'.repeat(2_000_000) });
    for (const path of [
      SEAT,
      `${AUTH_PATH}/sign-in/email-otp`,
      `${ACCOUNT_PATH}/name`,
      ERRORS_PATH,
    ]) {
      const status = await post(path, large).then(
        (answer) => answer.status,
        () => 413,
      );
      expect(status, path).toBe(413);
    }
    // Nor of something that does not say how long it is.
    const pieces = new ReadableStream({
      start(controller) {
        for (let i = 0; i < 40; i++)
          controller.enqueue(new TextEncoder().encode('x'.repeat(50_000)));
        controller.close();
      },
    });
    const cut = await fetch(`${world.game.endpoint}${SEAT}`, {
      method: 'POST',
      headers: { origin: PAGE, 'content-type': 'application/json' },
      body: pieces,
      duplex: 'half',
    } as RequestInit).then(
      (answer) => answer.status,
      () => 413,
    );
    expect(cut).toBe(413);
  });

  it('answers what makes no sense, and stays up', async () => {
    const { hostname, port } = new URL(world.game.endpoint);
    const say = (lines: string[]): Promise<string> =>
      new Promise((resolve) => {
        let heard = '';
        const socket = connect(Number(port), hostname, () =>
          socket.write(`${lines.join('\r\n')}\r\n\r\n`),
        );
        socket.on('data', (data) => {
          heard += data.toString();
        });
        socket.on('error', () => resolve(heard));
        socket.on('close', () => resolve(heard));
        setTimeout(() => socket.destroy(), 1500);
      });
    const asks = [
      [`POST ${SEAT} HTTP/1.1`, 'Host: a b[', 'Content-Length: 0'],
      ['POST /matchmake/%zz/%zz HTTP/1.1', 'Host: x', 'Content-Length: 0'],
      [`GET ${AUTH_PATH}/get-session HTTP/1.1`, 'Host: a b[', 'Cookie: a=b; =;;%zz'],
      [`GET ${AUTH_PATH}/%zz HTTP/1.1`, 'Host: x'],
      ['GET //x/../..//matchmake HTTP/1.1', 'Host: x'],
      ['GET @[ HTTP/1.1', 'Host: x'],
    ];
    for (const lines of asks) expect(await say(lines), lines[0]).toMatch(/^HTTP\/1\.1 [2-4]\d\d /);
    const live = ['Connection: Upgrade', 'Upgrade: websocket', 'Sec-WebSocket-Version: 13'];
    const key = 'Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==';
    expect(await say(['GET @[ HTTP/1.1', 'Host: x', ...live, key])).not.toContain('101');
    expect((await fetch(`${world.game.endpoint}/health`)).status).toBe(200);
  });

  it('lets no other site read an answer', async () => {
    const other = { origin: 'https://elsewhere.example' };
    for (const path of [`${ACCOUNT_PATH}/me`, `${AUTH_PATH}/get-session`, '/health']) {
      const answer = await fetch(`${world.game.endpoint}${path}`, { headers: other });
      expect(answer.headers.get('access-control-allow-origin'), path).toBeNull();
      expect(answer.headers.get('access-control-allow-credentials'), path).toBeNull();
    }
    const before = await fetch(`${world.game.endpoint}${SEAT}`, {
      method: 'OPTIONS',
      headers: other,
    });
    expect(before.headers.get('access-control-allow-origin')).toBeNull();
  });

  it('gives no seat to another site that uses this browser’s sign-in', async () => {
    const { page } = await player('elsewhere@example.test', 'Else_Where');
    const cookie = page.cookie();
    const ask = (origin: string) =>
      post(SEAT, '{}', { origin, cookie }).then(({ status }) => status);
    expect(await ask('https://elsewhere.example')).toBe(403);
    expect(await ask(PAGE)).toBe(200);
  });

  it('keeps only so many seats for one player at once', async () => {
    const { page } = await player('greedy@example.test', 'Greedy_One');
    const cookie = page.cookie();
    const answers = await Promise.all(
      Array.from({ length: 30 }, () => post(SEAT, '{}', { cookie }).then(({ status }) => status)),
    );
    expect(answers.filter((status) => status === 200).length).toBeLessThanOrEqual(8);
    expect(answers).toContain(429);
  });

  it('has no development tools', async () => {
    const { page, id } = await player('plain@example.test', 'Plain_One');
    const room = await new Client(world.game.endpoint, {
      headers: { cookie: page.cookie() },
    }).joinOrCreate(ROOM_NAME, { devKey: 'some-other-key', look: LOOKS.starting });
    room.onMessage('*', () => {});
    room.send('clock', { give: { level: 100, coins: 1_000_000, parts: 99 }, hour: 3 });
    await new Promise((resolve) => setTimeout(resolve, 400));
    await room.leave();
    const { db } = world.game.database;
    const [row] = await db.select().from(players).where(eq(players.id, id));
    expect(row).toMatchObject({ coins: 0, xp: 0 });
    // A stand-in has no way in.
    await expect(
      new Client(world.game.endpoint).joinOrCreate(ROOM_NAME, { devKey: 'some-other-key' }),
    ).rejects.toThrow();
  });
});
