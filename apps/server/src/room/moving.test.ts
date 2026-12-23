import { LOOKS } from '@fishly/content';
import { type PeopleMessage, ROOM, type ServerMessage } from '@fishly/shared';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { Connection, type RoomEvents } from '../../../client/src/online/Connection.ts';
import { islandSettings } from './IslandRoom.ts';
import { type Page, TestPages, until } from './testPages.ts';

/**
 * The page's own connection, going to a friend's sea against a real server.
 * What it must never do is take the old room's goodbye for the game having
 * been opened in another window.
 */
const game = new TestPages();
beforeAll(async () => {
  await game.open();
  islandSettings.strangers = 1;
}, 30_000);
const { strangers } = islandSettings;
afterAll(async () => {
  islandSettings.strangers = strangers;
  await game.close();
});
let connection: Connection | undefined;
let friend: Page | undefined;
afterEach(async () => {
  connection?.close();
  await friend?.leave();
});

type People = Extract<PeopleMessage, { type: 'people' }>;

/** A page with only its connection, and all it hears, by name. */
async function open(key: string) {
  const heard: { event: string; about: unknown[] }[] = [];
  const events = new Proxy({} as RoomEvents, {
    get:
      (_events, event: string) =>
      (...about: unknown[]) => {
        heard.push({ event, about });
      },
  });
  const made = new Connection(LOOKS.starting, events, game.endpoint);
  connection = made;
  const species: number[] = [];
  made.onMessage = (message: ServerMessage) => {
    if (message.type === 'welcome') species.push(message.standing.species);
  };
  made.start(key);
  const count = (event: string) => heard.filter((one) => one.event === event).length;
  const people = () =>
    heard.filter(({ event }) => event === 'people').map(({ about }) => about[0] as PeopleMessage);
  await until(() => people().length > 0, 'the page to join');
  return { link: made, heard, count, people, species };
}

async function befriended(n: number) {
  await game.player(`moving-a-${n}`, `Mover${n}`);
  await game.player(`moving-b-${n}`, `Friend${n}`);
  await game.store.recordCatch(
    await game.player(`moving-a-${n}`),
    { fishId: 'dock-sprat', grams: 5, size: 'normal', value: 1, xp: 1, clean: true, isNew: true },
    crypto.randomUUID(),
  );
  const there = await game.join(`moving-b-${n}`);
  friend = there;
  const page = await open(`moving-a-${n}`);
  page.link.askPeople({ type: 'askName', name: `Friend${n}` });
  await until(() => there.count(ROOM.people, 'asked') > 0);
  const { id } = there.last<{ id: string }>(ROOM.people, 'asked') ?? { id: '' };
  there.room.send(ROOM.people, { type: 'answer', id, yes: true });
  const list = () =>
    page
      .people()
      .filter(({ type }) => type === 'people')
      .at(-1) as People | undefined;
  await until(() => list()?.friends[0]?.where === 'elsewhere', 'the friend');
  page.link.askPeople({ type: 'join', id });
  const seat = () => page.people().find(({ type }) => type === 'seat');
  await until(() => seat() !== undefined, 'the ticket');
  const ticket = (seat() as { reservation: unknown }).reservation;
  return { ...page, there, ticket };
}

describe('moving to a friend’s sea', () => {
  it('ends there, with all the player has, and nobody says it was opened elsewhere', async () => {
    const { link, count, there, ticket, species, heard } = await befriended(1);
    const before = link.id;
    await link.moveTo(ticket);
    await until(() => count('joined') === 2 && count('corrected') > 0, 'the new sea');
    expect(link.id).not.toBe(before);
    expect(there.server.state.players.has(link.id ?? '')).toBe(true);
    expect(there.server.state.players.size).toBe(2);
    expect(species).toEqual([1, 1]);
    expect(count('replaced')).toBe(0);
    expect(link.moving).toBe(false);
    // The old sea was cleared away before the first word of the new one.
    const order = heard.map(({ event }) => event);
    expect(order.indexOf('left')).toBeLessThan(order.lastIndexOf('joined'));
    await until(() => there.count(ROOM.people, 'came') === 1);
  });

  it('is back in some sea, with everything, when the ticket was too old', async () => {
    const { link, count, ticket, species, there } = await befriended(2);
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    // As the room does fifteen seconds after it gave the ticket.
    const room = there.server as unknown as { _reservedSeats: Record<string, unknown> };
    for (const id of Object.keys(room._reservedSeats)) delete room._reservedSeats[id];
    await link.moveTo(ticket);
    await until(() => count('joined') === 2, 'another sea', 20_000);
    expect(link.available).toBe(true);
    expect(link.moving).toBe(false);
    expect(species).toEqual([1, 1]);
    expect(count('replaced')).toBe(0);
  }, 30_000);
});
