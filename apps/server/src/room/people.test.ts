import { Client, type Room } from '@colyseus/sdk';
import { SEA } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import {
  CLOSE_REPLACED,
  type Move,
  type PeopleMessage,
  placeAt,
  ROOM,
  type Shown,
} from '@fishly/shared';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { islandSettings, MAX_PLAYERS } from './IslandRoom.ts';
import { type Page, TestPages, until } from './testPages.ts';

const game = new TestPages();
beforeAll(() => game.open(), 30_000);
afterAll(() => game.close());

const { strangers } = islandSettings;
let open: Page[] = [];
afterEach(async () => {
  await Promise.all(open.map((page) => page.leave()));
  open = [];
  islandSettings.strangers = strangers;
});

type People = Extract<PeopleMessage, { type: 'people' }>;
const people = (page: Page) => page.last<People>(ROOM.people, 'people');

let made = 0;
/** Two pages of named players, in one sea or each in a sea of their own. */
async function two(apart = false): Promise<[Page, Page]> {
  const n = ++made;
  const keys = [`people-a-${n}`, `people-b-${n}`] as const;
  await game.player(keys[0], `Amber${n}`);
  await game.player(keys[1], `Birch${n}`);
  if (apart) islandSettings.strangers = 1;
  const a = await game.join(keys[0]);
  const b = await game.join(keys[1]);
  open.push(a, b);
  expect(a.room.roomId === b.room.roomId).toBe(!apart);
  return [a, b];
}

async function befriend(a: Page, b: Page): Promise<string> {
  const name = (page: Page) => page.server.state.players.get(page.id)?.name;
  a.room.send(ROOM.people, { type: 'askName', name: name(b) });
  await until(() => b.last(ROOM.people, 'asked') !== undefined, 'the ask');
  const { id } = b.last<{ id: string }>(ROOM.people, 'asked') ?? { id: '' };
  b.room.send(ROOM.people, { type: 'answer', id, yes: true });
  await until(() => people(a)?.friends.length === 1 && people(b)?.friends.length === 1, 'friends');
  return id;
}

/** Goes to a friend's sea with a ticket, as the page does: out of the old room first, unless told not to. */
async function follow(page: Page, id: string, leaves = true): Promise<Room> {
  const old = page.room;
  const seat = await page.ask<{ type: 'seat'; reservation: never }>(
    ROOM.people,
    { type: 'join', id },
    'seat',
    'refused',
  );
  if (seat.type !== 'seat') throw new Error(`Refused: ${JSON.stringify(seat)}`);
  if (leaves) await old.leave();
  page.heard[ROOM.people] = [];
  const room = await new Client(game.endpoint).consumeSeatReservation(seat.reservation);
  page.listen(room);
  await until(() => people(page) !== undefined, 'the friend’s sea');
  return old;
}

describe('friends in the room', () => {
  it('are made by an ask and a yes, and both hear of it', async () => {
    const [a, b] = await two();
    expect(
      (await a.ask(ROOM.people, { type: 'ask', playerId: b.id }, 'sent', 'refused')).type,
    ).toBe('sent');
    await until(() => b.count(ROOM.people, 'asked') === 1);
    const { id } = b.last<{ id: string }>(ROOM.people, 'asked') ?? { id: '' };
    b.room.send(ROOM.people, { type: 'answer', id, yes: true });
    await until(
      () => a.count(ROOM.people, 'friends') === 1 && b.count(ROOM.people, 'friends') === 1,
    );
    expect(people(a)?.friends).toEqual([
      { id, name: `Birch${made}`, where: 'here', joins: false, playerId: b.id },
    ]);
  });

  it('gives one and the same answer whether a name exists, has blocked them or says no', async () => {
    const [a, b] = await two();
    const ask = (name: string) =>
      a.ask(ROOM.people, { type: 'askName', name }, 'sent', 'refused').then(({ type }) => type);
    expect(await ask('NobodyOfThatName')).toBe('sent');
    b.room.send(ROOM.people, { type: 'privacy', privacy: { asks: 'nobody' } });
    await until(() => people(b)?.privacy.asks === 'nobody');
    expect(await ask(`Birch${made}`)).toBe('sent');
    b.room.send(ROOM.people, { type: 'privacy', privacy: {} });
    b.room.send(ROOM.chat, { type: 'block', playerId: a.id });
    await until(() => b.seat.blocks.length === 1);
    await b.server.saved();
    expect(await ask(`Birch${made}`)).toBe('sent');
    expect(b.count(ROOM.people, 'asked')).toBe(0);
    expect(people(a)?.sent).toEqual([]);
    expect(await a.ask(ROOM.people, { type: 'askName', name: `amber${made}` }, 'refused')).toEqual({
      type: 'refused',
      problem: 'self',
    });
  });

  it('stop being friends by a block, with nothing told to the other', async () => {
    const [a, b] = await two();
    const id = await befriend(a, b);
    b.room.send(ROOM.chat, { type: 'block', playerId: a.id });
    await until(() => people(a)?.friends.length === 0 && people(b)?.friends.length === 0);
    expect(await a.ask(ROOM.people, { type: 'join', id }, 'refused', 'seat')).toMatchObject({
      problem: 'left',
    });
  });

  it('asks at most ten a day, also when each ask is taken back', async () => {
    const [a] = await two();
    for (let i = 0; i < CONTENT.social.friends.aDay; i++) {
      expect(
        (await a.ask(ROOM.people, { type: 'askName', name: `Who${i}` }, 'sent', 'refused')).type,
      ).toBe('sent');
    }
    expect(await a.ask(ROOM.people, { type: 'askName', name: 'Who' }, 'sent', 'refused')).toEqual({
      type: 'refused',
      problem: 'day',
    });
  });

  it('keeps reports of a name and of how somebody plays, up to ten an hour', async () => {
    const [a, b] = await two();
    const report = (kind: string) =>
      a.ask<{ type: string; problem?: string }>(
        ROOM.people,
        { type: 'report', playerId: b.id, kind, reason: 'cheating' },
        'reported',
        'refused',
      );
    for (let i = 0; i < 10; i++)
      expect((await report(i % 2 ? 'name' : 'play')).type).toBe('reported');
    expect(await report('name')).toEqual({ type: 'refused', problem: 'reports' });
    const saved = await game.database.db.query.reports.findMany();
    expect(saved.filter(({ reportedId }) => reportedId === b.playerId)).toHaveLength(10);
    expect(saved[0]).toMatchObject({ kind: 'play', reason: 'cheating', shown: `Birch${made}` });
  });
});

describe('joining a friend', () => {
  it('takes a player to their sea, by the landing nearest them, and tells only them', async () => {
    const [a, b] = await two(true);
    const id = await befriend(a, b);
    expect(people(a)?.friends[0]).toMatchObject({ where: 'elsewhere', joins: true });
    // The friend is on an islet that is on the player's chart, and by another that is not.
    const isle = SEA.places.find((place) => place.id === 'pedlars-stack');
    if (!isle) throw new Error('No such islet');
    b.stand(isle.x, isle.z);
    a.seat.visited = [...a.seat.visited, isle.id];
    a.land();
    await game.store.setVisited(a.playerId, [isle.id]);
    const other = await follow(a, id);
    expect(other.connection.isOpen).toBe(false);
    expect(a.room.roomId).toBe(b.room.roomId);
    expect(a.seat.bag.view().fish).toHaveLength(1);
    expect(placeAt(SEA, a.seat.placed.x, a.seat.placed.z)?.id).toBe(isle.id);
    // The page is told where it is.
    await until(() => (a.heard[ROOM.move]?.length ?? 0) > 0);
    const move = a.heard[ROOM.move]?.at(-1) as unknown as Move;
    expect(Math.hypot(move.x - isle.x, move.z - isle.z)).toBeLessThan(isle.radius);
    await until(() => b.count(ROOM.people, 'came') === 1);
    expect(b.last(ROOM.people, 'came')).toMatchObject({ name: `Amber${made}` });
    // Still a stand-in, whose clothes may change anywhere.
    expect(a.seat.standIn).toBe(true);
  });

  it('shows in an open panel that a friend has gone and come again', async () => {
    const [a, b] = await two(true);
    await befriend(a, b);
    a.room.send(ROOM.people, { type: 'look' });
    await b.leave();
    await until(() => people(a)?.friends[0]?.where === 'away', 'them to go', 9000);
    open.push(await game.join(b.key));
    await until(() => people(a)?.friends[0]?.where === 'elsewhere', 'them to come', 9000);
  });

  it('puts them at home if the friend is somewhere they have never been', async () => {
    const [a, b] = await two(true);
    const id = await befriend(a, b);
    b.stand(96, 186);
    await follow(a, id);
    expect(placeAt(SEA, a.seat.placed.x, a.seat.placed.z)?.id).toBe('lanternquay');
  });

  it('counts a friend indoors as standing at the doors', async () => {
    const [a, b] = await two(true);
    const id = await befriend(a, b);
    b.seat.inside = {
      hall: b.seat.hall,
      owner: 'b',
      about: { title: null, species: 0, best: null },
    };
    b.stand(2000, 2000);
    await follow(a, id);
    const { doors } = CONTENT.aquarium;
    const docks = CONTENT.boatDocks.filter(({ x, z }) => placeAt(SEA, x, z)?.id === 'lanternquay');
    const nearest = Math.min(...docks.map(({ x, z }) => Math.hypot(x - doors.x, z - doors.z)));
    const { x, z } = a.seat.placed;
    expect(Math.hypot(x - doors.x, z - doors.z)).toBeCloseTo(nearest);
  });

  it('closes the old room’s page with 4100 when it was still open, and keeps the new', async () => {
    const [a, b] = await two(true);
    const id = await befriend(a, b);
    let closed: number | undefined;
    a.room.onLeave((code) => {
      closed = code;
    });
    await follow(a, id, false);
    await until(() => closed !== undefined);
    expect(closed).toBe(CLOSE_REPLACED);
    expect(a.closed).toBeUndefined();
    expect(b.server.state.players.size).toBe(2);
  });

  it('says why it cannot be done', async () => {
    const [a, b] = await two(true);
    const id = await befriend(a, b);
    const refused = async () =>
      (
        await a.ask<{ type: string; problem: string }>(
          ROOM.people,
          { type: 'join', id },
          'refused',
          'seat',
        )
      ).problem;
    b.server.maxClients = 1;
    expect(await refused()).toBe('full');
    b.server.maxClients = MAX_PLAYERS;
    b.room.send(ROOM.people, { type: 'privacy', privacy: { joins: 'nobody' } });
    await until(() => people(b)?.privacy.joins === 'nobody');
    await b.server.saved();
    expect(await refused()).toBe('shut');
    b.room.send(ROOM.people, { type: 'privacy', privacy: { online: false } });
    await until(() => people(b)?.privacy.online === false);
    await b.server.saved();
    expect(await refused()).toBe('left');
    await until(() => people(a)?.friends[0]?.where === 'away');
    b.room.send(ROOM.people, { type: 'privacy', privacy: {} });
    await until(() => people(b)?.privacy.online === true);
    await b.server.saved();
    await b.leave();
    await until(async () => (await refused()) === 'left');
  });

  it('refuses a ticket that is used twice, or by somebody who came too late', async () => {
    const [a, b] = await two(true);
    const id = await befriend(a, b);
    b.server.seatReservationTimeout = 0.05;
    const seat = await a.ask<{ type: string; reservation: never }>(
      ROOM.people,
      { type: 'join', id },
      'seat',
    );
    await new Promise((resolve) => setTimeout(resolve, 200));
    await expect(
      new Client(game.endpoint).consumeSeatReservation(seat.reservation),
    ).rejects.toThrow();
    // The player is where they were, with all they had.
    expect(a.closed).toBeUndefined();
    // And so soon after the last ticket there is no other.
    expect(await a.ask(ROOM.people, { type: 'join', id }, 'refused')).toMatchObject({
      problem: 'wait',
    });
  });

  it('keeps the last places of a sea for friends', async () => {
    const [a, b] = await two(true);
    islandSettings.strangers = 1;
    const id = await befriend(a, b);
    const stranger = await game.join('people-stranger');
    open.push(stranger);
    expect([a.room.roomId, b.room.roomId]).not.toContain(stranger.room.roomId);
    await follow(a, id);
    expect(a.room.roomId).toBe(b.room.roomId);
  });
});

describe('a link that brings friends', () => {
  const link = async (page: Page) => {
    page.room.send(ROOM.people, { type: 'link' });
    await until(() => people(page)?.link !== undefined, 'a link');
    return people(page)?.link?.token ?? '';
  };
  const openLink = (page: Page, token: string) =>
    page.ask<{ type: string; problem?: string; stays?: string; reservation: never }>(
      ROOM.people,
      { type: 'follow', token },
      'seat',
      'linked',
      'refused',
    );

  it('makes friends of two at once, and gives a place in the sea of whoever made it', async () => {
    const [a, b] = await two(true);
    const token = await link(a);
    expect(token).toMatch(/^[\w-]{22}$/);
    // Asked for again, it is the same: the first may be on its way to somebody.
    a.room.send(ROOM.people, { type: 'link' });
    a.room.send(ROOM.people, { type: 'look' });
    await until(() => a.count(ROOM.people, 'people') > 2);
    expect(people(a)?.link?.token).toBe(token);
    const seat = await openLink(b, token);
    expect(seat.type).toBe('seat');
    await until(() => people(a)?.friends.length === 1, 'the friend');
    expect(a.last(ROOM.people, 'friends')).toMatchObject({ name: `Birch${made}` });
    await b.room.leave();
    b.listen(await new Client(game.endpoint).consumeSeatReservation(seat.reservation));
    await until(() => a.count(ROOM.people, 'came') === 1, 'them to come');
    expect(b.room.roomId).toBe(a.room.roomId);
  });

  it('makes friends also when they cannot go there, and says why', async () => {
    const [a, b] = await two();
    const token = await link(a);
    expect(await openLink(b, token)).toMatchObject({ type: 'linked', stays: 'here' });
    // Once more it makes nothing new.
    expect(await openLink(b, token)).toMatchObject({ type: 'linked', stays: 'here' });
    const [row] = await game.database.db.query.friendLinks.findMany({
      where: (links, { eq }) => eq(links.token, token),
    });
    expect(row?.used).toBe(1);
    expect(await openLink(a, token)).toMatchObject({ problem: 'own' });
  });

  it('is no good once taken back, and says the same to somebody who is blocked', async () => {
    const [a, b] = await two();
    const token = await link(a);
    const never = await openLink(b, 'A'.repeat(22));
    expect(never).toEqual({ type: 'refused', problem: 'lapsed' });
    a.room.send(ROOM.chat, { type: 'block', playerId: b.id });
    await until(() => a.seat.blocks.length === 1);
    await a.server.saved();
    expect(await openLink(b, token)).toEqual(never);
    expect(people(a)?.friends).toEqual([]);
    a.room.send(ROOM.people, { type: 'unlink' });
    await until(() => people(a)?.link === undefined);
    expect(await openLink(b, token)).toEqual(never);
  });

  it('may be tried only so often in an hour', async () => {
    const [, b] = await two();
    const { tries } = CONTENT.social.friends.link;
    for (let i = 0; i < tries; i++)
      expect((await openLink(b, 'B'.repeat(22))).problem).toBe('lapsed');
    expect((await openLink(b, 'B'.repeat(22))).problem).toBe('links');
  });
});

describe('who may board a boat', () => {
  it('is for its owner to say, and nobody aboard is put off', async () => {
    const [a, b] = await two();
    a.room.send(ROOM.clock, { afloat: { x: 8, z: 64, boat: 'fishing-boat' } });
    await until(() => a.seat.aboard?.ownerId === a.id, 'the boat');
    const board = () => {
      b.stand(8, 64);
      return b.ask<{ problem?: string; aboard?: string }>(
        ROOM.boat,
        { type: 'board', ownerId: a.id },
        'refused',
      );
    };
    const choose = async (boat: string) => {
      a.room.send(ROOM.people, { type: 'privacy', privacy: { boat } });
      await until(() => people(a)?.privacy.boat === boat);
    };
    await choose('nobody');
    expect((await board()).problem).toBe('alone');
    await choose('friends');
    expect((await board()).problem).toBe('friends');
    await befriend(a, b);
    b.stand(8, 64);
    b.room.send(ROOM.boat, { type: 'board', ownerId: a.id });
    await until(() => b.seat.aboard?.ownerId === a.id, 'a friend aboard');
    await choose('nobody');
    expect(b.seat.aboard?.ownerId).toBe(a.id);
  });
});

describe('emotes, seats and holding up a catch', () => {
  const pose = (page: Page) => page.server.state.players.get(page.id)?.pose;

  it('shows an emote until the player walks, and drops too many', async () => {
    const [a] = await two();
    const player = a.server.state.players.get(a.id);
    for (let i = 0; i < 6; i++) a.room.send(ROOM.act, { type: 'emote', id: 'wave' });
    a.room.send(ROOM.act, { type: 'emote', id: 'moonwalk' });
    await until(() => pose(a) === 'wave');
    await until(() => player?.poses === CONTENT.social.friends.emotes.most);
    const { x, z } = a.seat.placed;
    // Turning on the spot goes on waving; a step does not.
    a.room.send(ROOM.move, { x, z, facing: 1 });
    await until(() => player?.facing === 1);
    expect(pose(a)).toBe('wave');
    a.room.send(ROOM.move, { x: x + 0.2, z, facing: 1 });
    await until(() => pose(a) === '');
  });

  it('gives two players two seats of one bench', async () => {
    const [a, b] = await two();
    const bench = CONTENT.maps[0]?.obstacles.find(({ model }) => model === 'bench');
    if (!bench) throw new Error('No bench');
    a.stand(bench.x, bench.z + 0.6);
    b.stand(bench.x, bench.z + 0.6);
    a.room.send(ROOM.act, { type: 'emote', id: 'sit' });
    b.room.send(ROOM.act, { type: 'emote', id: 'sit' });
    await until(() => pose(a) !== '' && pose(b) !== '');
    expect(pose(a)).toMatch(/^sit:bench-/);
    expect(pose(b)).toMatch(/^sit:bench-/);
    expect(pose(a)).not.toBe(pose(b));
    // With no seat near, the ground will do.
    a.stand(-21.4, 8);
    a.room.send(ROOM.act, { type: 'emote', id: 'sit' });
    await until(() => pose(a) === 'sit');
  });

  it('holds up a fish from the bag for all to see, but not for the blocked', async () => {
    const [a, b] = await two();
    const itemId = a.land({ shiny: true });
    a.room.send(ROOM.act, { type: 'show', itemId });
    await until(() => (b.heard[ROOM.shown]?.length ?? 0) > 0);
    const shown = b.heard[ROOM.shown]?.at(-1) as unknown as Shown;
    expect(shown).toMatchObject({ playerId: a.id, fishId: 'dock-sprat', shiny: true, seconds: 8 });
    expect(shown.news).toBeUndefined();
    // Not again at once, and not a fish that is not theirs.
    a.room.send(ROOM.act, { type: 'show', itemId });
    b.room.send(ROOM.act, { type: 'show', itemId });
    b.room.send(ROOM.act, { type: 'emote', id: 'wave' });
    await until(() => pose(b) === 'wave');
    expect(b.heard[ROOM.shown]).toHaveLength(1);
  });
});

describe('what the page is told', () => {
  it('never holds the id a player has in the database', async () => {
    const [a, b] = await two(true);
    const id = await befriend(a, b);
    await follow(a, id);
    const ids = [a.playerId, b.playerId];
    a.room.send(ROOM.people, { type: 'look' });
    a.room.send(ROOM.act, { type: 'show', itemId: a.land() });
    await until(() => (b.heard[ROOM.shown]?.length ?? 0) > 0);
    const told = JSON.stringify([a.heard, b.heard, a.room.state, b.room.state]);
    for (const one of ids) expect(told).not.toContain(one);
  });
});
